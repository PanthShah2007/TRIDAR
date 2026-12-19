import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const IS_PROD = process.env.NODE_ENV === 'production' || fs.existsSync(path.join(ROOT, 'dist', 'index.html')) && process.argv[1]?.endsWith('server.js');
const TRUST_PROXY = process.env.TRUST_PROXY === '1';
const INBOX_PATH = path.resolve(ROOT, 'inquiries.json');
const DATA_PATH = path.resolve(ROOT, 'data.json');
const STARTED_AT = Date.now();

const loadProjectData = () => {
  try {
    return JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));
  } catch (err) {
    console.error('Failed to read data.json:', err);
    return null;
  }
};

const app = express();
app.disable('x-powered-by');
if (TRUST_PROXY) {
  app.set('trust proxy', 1);
}

app.use(express.json({ limit: '10kb' }));

// Baseline security headers without breaking iframe hosting or YouTube embeds.
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const clean = (value: unknown, max: number): string =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const isEmailConfigured = (): boolean =>
  Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

async function sendInquiryEmail(entry: Record<string, string>): Promise<boolean> {
  const user = process.env.SMTP_USER || '';
  const pass = process.env.SMTP_PASS || '';
  if (!user || !pass) return false;

  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = port === 465;
  const to = process.env.NOTIFY_EMAIL || user;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const subject = `[TRIDAR ${entry.id}] New ${entry.topic} request from ${entry.name}`;
  const text = [
    `New TRIDAR Demo / Inquiry Request`,
    `Reference: ${entry.id}`,
    `Time (UTC): ${entry.ts}`,
    `Name: ${entry.name}`,
    `Email: ${entry.email}`,
    `Organisation: ${entry.org || 'Not provided'}`,
    `Topic: ${entry.topic}`,
    '',
    'Message:',
    entry.message,
  ].join('\n');

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#0f172a;line-height:1.5;">
      <div style="background:#05070a;color:#ffffff;padding:18px 22px;border-radius:10px 10px 0 0;border-bottom:3px solid #ff5c1b;">
        <div style="font-size:12px;letter-spacing:0.14em;color:#ff5c1b;font-weight:bold;">TRIDAR · NEW INQUIRY</div>
        <h2 style="margin:6px 0 0;font-size:20px;">${escapeHtml(entry.topic)} request — ${escapeHtml(entry.id)}</h2>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:0;padding:20px 22px;border-radius:0 0 10px 10px;background:#ffffff;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:6px 0;color:#64748b;width:120px;">Name</td><td style="padding:6px 0;font-weight:600;">${escapeHtml(entry.name)}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Email</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(entry.email)}" style="color:#ea580c;">${escapeHtml(entry.email)}</a></td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Organisation</td><td style="padding:6px 0;">${escapeHtml(entry.org || 'Not provided')}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Topic</td><td style="padding:6px 0;">${escapeHtml(entry.topic)}</td></tr>
          <tr><td style="padding:6px 0;color:#64748b;">Reference</td><td style="padding:6px 0;font-family:monospace;">${escapeHtml(entry.id)}</td></tr>
        </table>
        <div style="margin-top:16px;padding:14px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#64748b;margin-bottom:6px;">Message</div>
          <div style="white-space:pre-wrap;font-size:14px;color:#0f172a;">${escapeHtml(entry.message)}</div>
        </div>
        <p style="margin-top:16px;font-size:12px;color:#64748b;">Hit Reply to respond directly to ${escapeHtml(entry.name)} (${escapeHtml(entry.email)}).</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"TRIDAR Website" <${user}>`,
    to,
    replyTo: entry.email,
    subject,
    text,
    html,
  });

  return true;
}

const getClientIp = (req: Request): string => {
  if (TRUST_PROXY) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded;
  }
  return req.socket.remoteAddress || 'unknown';
};

// Sliding-window in-memory rate limiting: 5 inquiries / hr / IP, 120 quotes / min / IP
const rateBuckets = new Map<string, number[]>();
function isRateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const hits = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= max) {
    rateBuckets.set(key, hits);
    return true;
  }
  hits.push(now);
  rateBuckets.set(key, hits);
  return false;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets) {
    if (!v.some((t) => now - t < 3600_000)) {
      rateBuckets.delete(k);
    }
  }
}, 600_000).unref();

// Published pricing band estimator
const TYPE_WEIGHT: Record<string, number> = {
  bridge: 1,
  culvert: 0.55,
  building: 0.85,
  tower: 0.9,
};

function calculateQuote(type: string, size: number, count: number) {
  const weight = TYPE_WEIGHT[type] ?? 1;
  const t = Math.min(1, Math.max(0, (size - 10) / 290)) * weight;
  const round500 = (n: number) => Math.round(n / 500) * 500;
  const est = round500(35000 + 25000 * t);
  const low = Math.max(35000, round500(est * 0.92));
  const high = Math.min(60000, round500(est * 1.08));
  const trad = Math.round((150000 + 250000 * t) / 1000) * 1000;
  return {
    perLow: low,
    perHigh: high,
    perEst: est,
    perTrad: trad,
    totalEst: est * count,
    totalTrad: trad * count,
    savingPct: Math.round((1 - est / trad) * 100),
    turnaroundDays: 5,
    count,
  };
}

// Simulated 1 Hz telemetry sample matching TRIDAR hardware nominal figures
function sampleTelemetry() {
  const elapsedSec = (Date.now() - STARTED_AT) / 1000;
  const jitter = (amp: number) => (Math.random() - 0.5) * amp;
  return {
    t: Date.now(),
    alt: Number((14.2 + Math.sin(elapsedSec * 0.8) * 0.3 + jitter(0.04)).toFixed(2)),
    sats: 19 + Math.round(Math.sin(elapsedSec * 0.21) * 2),
    pps: 'LOCK',
    thermalC: Number((31.5 + Math.sin(elapsedSec * 0.35) * 2.2 + jitter(0.2)).toFixed(1)),
    lidarPps: Math.round(64000 + jitter(600)),
    driftPpb: Number((Math.abs(Math.sin(elapsedSec * 0.17)) * 4 + 0.5).toFixed(1)),
    simulated: true,
  };
}

let sseClients = 0;

// Serialized atomic file writes for inquiries.json
let writeChain: Promise<void> = Promise.resolve();
function saveInquiry(entry: Record<string, string>): Promise<void> {
  writeChain = writeChain.then(async () => {
    let list: Array<Record<string, string>> = [];
    try {
      list = JSON.parse(await fs.promises.readFile(INBOX_PATH, 'utf8'));
      if (!Array.isArray(list)) list = [];
    } catch {
      list = [];
    }
    list.push(entry);
    const tmpPath = `${INBOX_PATH}.tmp`;
    await fs.promises.writeFile(tmpPath, JSON.stringify(list, null, 2), 'utf8');
    await fs.promises.rename(tmpPath, INBOX_PATH);
  });
  return writeChain;
}

const VALID_TOPICS = ['Demo', 'Pilot audit', 'Partnership', 'Investor / grant', 'Other'];
const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

/* ---------- API routes ---------- */
app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    ok: true,
    service: 'tridar',
    uptimeSec: Math.round((Date.now() - STARTED_AT) / 1000),
    emailConfigured: isEmailConfigured(),
  });
});

app.get('/api/project', (_req: Request, res: Response) => {
  const data = loadProjectData();
  if (!data) {
    return res.status(500).json({ error: 'Project data unavailable' });
  }
  res.setHeader('Cache-Control', 'public, max-age=60');
  return res.json(data);
});

app.get('/api/telemetry', (req: Request, res: Response) => {
  if (sseClients >= 50) {
    return res.status(503).json({ error: 'Too many telemetry listeners' });
  }
  sseClients++;
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write('retry: 3000\n\n');

  const push = () => {
    res.write(`data: ${JSON.stringify(sampleTelemetry())}\n\n`);
  };
  push();
  const interval = setInterval(push, 1000);

  req.on('close', () => {
    clearInterval(interval);
    sseClients = Math.max(0, sseClients - 1);
  });
});

app.post('/api/quote', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (isRateLimited(`q:${getClientIp(req)}`, 120, 60_000)) {
    return res.status(429).json({ error: 'Too many estimate requests. Please pause briefly.' });
  }
  const type = String(req.body?.type || '');
  const size = Number(req.body?.size);
  const count = Math.round(Number(req.body?.count));
  if (!Object.prototype.hasOwnProperty.call(TYPE_WEIGHT, type)) {
    return res.status(400).json({ error: 'Unknown structure type.' });
  }
  if (!Number.isFinite(size) || size < 10 || size > 300) {
    return res.status(400).json({ error: 'Span or height must be between 10 and 300 m.' });
  }
  if (!Number.isInteger(count) || count < 1 || count > 50) {
    return res.status(400).json({ error: 'Structure count must be between 1 and 50.' });
  }
  return res.json(calculateQuote(type, size, count));
});

app.post('/api/inquiry', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  if (isRateLimited(`i:${getClientIp(req)}`, 5, 3600_000)) {
    return res.status(429).json({ error: 'Too many requests from this address. Please try again later.' });
  }
  // Honeypot field for spam bots
  if (req.body?.website) {
    return res.json({ ok: true, ref: 'TRD-000000' });
  }
  const entry = {
    id: `TRD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    ts: new Date().toISOString(),
    name: clean(req.body?.name, 80),
    email: clean(req.body?.email, 200),
    org: clean(req.body?.org, 100),
    topic: VALID_TOPICS.includes(String(req.body?.topic)) ? String(req.body.topic) : 'Other',
    message: clean(req.body?.message, 1000),
  };
  if (entry.name.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!EMAIL_RE.test(entry.email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (entry.message.length < 5) {
    return res.status(400).json({ error: 'Please include a short message about your structure or request.' });
  }
  try {
    await saveInquiry(entry);
    let emailed = false;
    let emailError = false;
    if (isEmailConfigured()) {
      try {
        emailed = await sendInquiryEmail(entry);
        console.log(`[inquiry] ${entry.id} (${entry.topic}) saved & emailed`);
      } catch (mailErr) {
        emailError = true;
        console.error(`[inquiry] ${entry.id} saved, but email send failed:`, mailErr);
      }
    } else {
      console.log(`[inquiry] ${entry.id} (${entry.topic}) saved (SMTP not configured)`);
    }
    return res.status(201).json({
      ok: true,
      ref: entry.id,
      emailed,
      emailStatus: emailed ? 'sent' : emailError ? 'failed' : 'unconfigured',
    });
  } catch (err) {
    console.error('Failed to save inquiry:', err);
    return res.status(500).json({ error: 'Could not save inquiry right now.' });
  }
});

app.get('/api/inquiries', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const configuredToken = (process.env.ADMIN_TOKEN || '').trim().replace(/^(['"])(.*)\1$/, '$2');
  if (!configuredToken) {
    return res.status(503).json({ error: 'ADMIN_TOKEN is not configured on the server.' });
  }
  const auth = String(req.headers.authorization || '');
  const match = auth.match(/^Bearer\s+(.+)$/i);
  const given = Buffer.from((match ? match[1] : '').trim());
  const expected = Buffer.from(configuredToken);
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return res.status(401).json({ error: 'Invalid admin token.' });
  }
  try {
    const raw = await fs.promises.readFile(INBOX_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return res.json(Array.isArray(parsed) ? parsed : []);
  } catch {
    return res.json([]);
  }
});

// Handle malformed JSON bodies cleanly
app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Payload too large.' });
  }
  if (err?.status === 400 || err instanceof SyntaxError) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  next(err);
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API route not found.' });
      }
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TRIDAR server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TRIDAR server:', err);
  process.exit(1);
});
