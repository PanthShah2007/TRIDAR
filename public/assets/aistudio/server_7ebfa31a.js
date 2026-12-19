'use strict';
/**
 * TRIDAR backend: zero dependencies, Node >= 18.
 *   npm start            -> http://localhost:3000
 *   PORT=8080 npm start  -> custom port
 *   ADMIN_TOKEN=secret   -> enables GET /api/inquiries (Bearer token)
 *
 * Routes
 *   GET  /                 the site (index.html)
 *   GET  /api/health       liveness + uptime
 *   GET  /api/project      all site content (data.json)
 *   GET  /api/telemetry    Server-Sent Events, simulated drone telemetry @ 1 Hz
 *   POST /api/quote        indicative audit price from the published pricing bands
 *   POST /api/inquiry      contact / demo / partner request, saved to inquiries.json
 *   GET  /api/inquiries    list saved requests (needs ADMIN_TOKEN)
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const INBOX = path.join(ROOT, 'inquiries.json');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data.json'), 'utf8'));
const STARTED = Date.now();

const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join('; ');

const SECURITY = {
  'Content-Security-Policy': CSP,
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

/* ---------- helpers ---------- */
function send(res, code, body, type = 'application/json; charset=utf-8', extra = {}) {
  const payload = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', ...SECURITY, ...extra });
  res.end(payload);
}
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);

function readJson(req, limit = 10 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0, tooBig = false;
    const chunks = [];
    req.on('data', (c) => {
      if (tooBig) return;                      // drain quietly so the 413 can be delivered
      size += c.length;
      if (size > limit) { tooBig = true; chunks.length = 0; reject(Object.assign(new Error('Payload too large'), { status: 413 })); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (tooBig) return;
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch { reject(Object.assign(new Error('Invalid JSON'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

const clientIp = (req) =>
  (TRUST_PROXY && String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()) || req.socket.remoteAddress || 'unknown';

/* ---------- rate limit: 5 inquiries / hour / IP, 120 quotes / min / IP ---------- */
const buckets = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) { buckets.set(key, hits); return true; }
  hits.push(now); buckets.set(key, hits); return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of buckets) if (!v.some((t) => now - t < 3600e3)) buckets.delete(k);
}, 600e3).unref();

/* ---------- quote model (indicative, from the published pricing bands) ---------- */
const TYPE_WEIGHT = { bridge: 1, culvert: 0.55, building: 0.85, tower: 0.9 };
function quote({ type, size, count }) {
  const t = Math.min(1, Math.max(0, (size - 10) / 290)) * TYPE_WEIGHT[type];
  const r500 = (n) => Math.round(n / 500) * 500;
  const est = r500(35000 + 25000 * t);                 // inside Rs 35,000 - 60,000
  const low = Math.max(35000, r500(est * 0.92));
  const high = Math.min(60000, r500(est * 1.08));
  const trad = Math.round((150000 + 250000 * t) / 1000) * 1000; // inside Rs 1.5 - 4 lakh
  return {
    perLow: low, perHigh: high, perEst: est, perTrad: trad,
    totalEst: est * count, totalTrad: trad * count,
    savingPct: Math.round((1 - est / trad) * 100),
    turnaroundDays: 5, count
  };
}

/* ---------- telemetry simulation ---------- */
function sample() {
  const s = (Date.now() - STARTED) / 1000;
  const jitter = (a) => (Math.random() - 0.5) * a;
  return {
    t: Date.now(),
    alt: +(14.2 + Math.sin(s * 0.8) * 0.3 + jitter(0.04)).toFixed(2),
    sats: 19 + Math.round(Math.sin(s * 0.21) * 2),
    pps: 'LOCK',
    thermalC: +(31.5 + Math.sin(s * 0.35) * 2.2 + jitter(0.2)).toFixed(1),
    lidarPps: Math.round(200000 + jitter(900)),
    driftPpb: +(Math.abs(Math.sin(s * 0.17)) * 4 + 0.5).toFixed(1),
    simulated: true
  };
}
let sseClients = 0;

/* ---------- inquiry store (serialised writes, atomic rename) ---------- */
let writeChain = Promise.resolve();
function saveInquiry(entry) {
  writeChain = writeChain.then(async () => {
    let list = [];
    try { list = JSON.parse(await fs.promises.readFile(INBOX, 'utf8')); } catch { /* first run */ }
    list.push(entry);
    const tmp = INBOX + '.tmp';
    await fs.promises.writeFile(tmp, JSON.stringify(list, null, 2));
    await fs.promises.rename(tmp, INBOX);
  });
  return writeChain;
}

const TOPICS = ['Demo', 'Pilot audit', 'Partnership', 'Investor / grant', 'Other'];
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

/* ---------- router ---------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
      return send(res, 200, await fs.promises.readFile(path.join(ROOT, 'index.html')), 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && p === '/api/health') {
      return send(res, 200, { ok: true, service: 'tridar', uptimeSec: Math.round((Date.now() - STARTED) / 1000) });
    }
    if (req.method === 'GET' && p === '/api/project') {
      return send(res, 200, DATA, undefined, { 'Cache-Control': 'public, max-age=60' });
    }
    if (req.method === 'GET' && p === '/api/telemetry') {
      if (sseClients >= 50) return send(res, 503, { error: 'Too many telemetry listeners' });
      sseClients++;
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', ...SECURITY });
      res.write('retry: 3000\n\n');
      const push = () => res.write('data: ' + JSON.stringify(sample()) + '\n\n');
      push();
      const iv = setInterval(push, 1000);
      req.on('close', () => { clearInterval(iv); sseClients--; });
      return;
    }
    if (req.method === 'POST' && p === '/api/quote') {
      if (limited('q:' + clientIp(req), 120, 60e3)) return send(res, 429, { error: 'Slow down a little.' });
      const b = await readJson(req);
      const type = String(b.type || '');
      const size = Number(b.size);
      const count = Math.round(Number(b.count));
      if (!(type in TYPE_WEIGHT)) return send(res, 400, { error: 'Unknown structure type' });
      if (!Number.isFinite(size) || size < 10 || size > 300) return send(res, 400, { error: 'Size must be 10-300 m' });
      if (!Number.isInteger(count) || count < 1 || count > 50) return send(res, 400, { error: 'Count must be 1-50' });
      return send(res, 200, quote({ type, size, count }));
    }
    if (req.method === 'POST' && p === '/api/inquiry') {
      if (limited('i:' + clientIp(req), 5, 3600e3)) return send(res, 429, { error: 'Too many requests from this address. Please try again later.' });
      const b = await readJson(req);
      if (b.website) return send(res, 200, { ok: true, ref: 'TRD-000000' }); // honeypot: pretend success
      const entry = {
        id: 'TRD-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
        ts: new Date().toISOString(),
        name: clean(b.name, 80),
        email: clean(b.email, 200),
        org: clean(b.org, 100),
        topic: TOPICS.includes(b.topic) ? b.topic : 'Other',
        message: clean(b.message, 1000)
      };
      if (entry.name.length < 2) return send(res, 400, { error: 'Please enter your name.' });
      if (!EMAIL_RE.test(entry.email)) return send(res, 400, { error: 'Please enter a valid email.' });
      if (entry.message.length < 5) return send(res, 400, { error: 'Please write a short message.' });
      await saveInquiry(entry);
      console.log(`[inquiry] ${entry.id} ${entry.topic} from ${entry.email}`);
      return send(res, 201, { ok: true, ref: entry.id });
    }
    if (req.method === 'GET' && p === '/api/inquiries') {
      const auth = String(req.headers.authorization || '');
      const given = Buffer.from(auth.replace(/^Bearer\s+/i, ''));
      const want = Buffer.from(ADMIN_TOKEN);
      if (!ADMIN_TOKEN || given.length !== want.length || !crypto.timingSafeEqual(given, want)) {
        return send(res, 401, { error: 'Unauthorized' });
      }
      let list = [];
      try { list = JSON.parse(await fs.promises.readFile(INBOX, 'utf8')); } catch { /* none yet */ }
      return send(res, 200, list);
    }
    return send(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    if (!res.headersSent) send(res, status, { error: status === 500 ? 'Server error' : err.message });
  }
});

server.listen(PORT, () => {
  console.log(`TRIDAR hangar online -> http://localhost:${PORT}`);
  if (!ADMIN_TOKEN) console.log('(set ADMIN_TOKEN to enable GET /api/inquiries)');
});
