import React, { useEffect, useRef, useState } from 'react';
import type { FaultDef, TelemetrySample } from '../types';
import { formatNumber } from '../data/defaultData';

interface FlightSimulatorProps {
  dark: boolean;
  faults: FaultDef[];
  telemetry: TelemetrySample | null;
  streamStatus: 'live' | 'local';
}

type LayerKey = 'lidar' | 'rgb' | 'thermal';
const SENSOR_OF: LayerKey[] = ['rgb', 'thermal', 'lidar'];

export const FlightSimulator: React.FC<FlightSimulatorProps> = ({
  dark,
  faults,
  telemetry,
  streamStatus,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [layers, setLayers] = useState<Record<LayerKey, boolean>>({
    lidar: true,
    rgb: true,
    thermal: true,
  });
  const [speed, setSpeed] = useState(4.0);
  const [playing, setPlaying] = useState(true);
  const [detected, setDetected] = useState<number[]>([]);
  const [stampHex, setStampHex] = useState('0x00000000');

  const simRef = useRef({
    u: 0.08,
    dir: 1,
    flash: 0,
    nextShot: 0,
    found: new Set<number>(),
    layers,
    speed,
    playing,
    dark,
    faults,
  });

  simRef.current.layers = layers;
  simRef.current.speed = speed;
  simRef.current.playing = playing;
  simRef.current.dark = dark;
  simRef.current.faults = faults;

  const handleReset = () => {
    simRef.current.u = 0.08;
    simRef.current.dir = 1;
    simRef.current.found.clear();
    setDetected([]);
  };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const r = cv.getBoundingClientRect();
      if (!r.width || !r.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = r.width;
      height = r.height;
      cv.width = width * dpr;
      cv.height = height * dpr;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = simRef.current;

      if (width && height) {
        if (st.playing) {
          st.u += (st.dir * dt * st.speed * 8) / 240;
          if (st.u > 0.96 || st.u < 0.04) {
            st.u = Math.min(0.96, Math.max(0.04, st.u));
            st.dir *= -1;
            if (st.found.size === 3) {
              st.found.clear();
              setDetected([]);
            }
          }
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const isDark = st.dark;
        const gridStroke = isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.06)';
        const structColor = isDark ? 'rgba(226,232,240,0.6)' : 'rgba(15,23,42,0.65)';
        const deckColor = isDark ? 'rgba(226,232,240,0.82)' : 'rgba(15,23,42,0.84)';
        const bgDrone = isDark ? '#0d1117' : '#ffffff';
        const blue = isDark ? '#60a5fa' : '#1d4ed8';
        const blueRgba = isDark ? '96,165,250' : '29,78,216';
        const tealRgba = isDark ? '45,212,191' : '15,118,110';
        const amberRgba = isDark ? '245,158,11' : '180,83,9';
        const faultColors = isDark ? ['#60a5fa', '#f59e0b', '#f87171'] : ['#1d4ed8', '#b45309', '#dc2626'];

        const px = (x: number) => width * (0.04 + ((x + 120) / 240) * 0.92);
        const deckY = height * 0.66;
        const topY = height * 0.16;
        const waterY = height * 0.92;

        // Subtle engineering grid
        ctx.strokeStyle = gridStroke;
        ctx.lineWidth = 1;
        for (let y = 32; y < height; y += 36) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Water band
        ctx.fillStyle = `rgba(${blueRgba},0.08)`;
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, waterY);
        for (let x = 0; x <= width; x += 16) {
          ctx.lineTo(x, waterY + Math.sin(x * 0.03 + now / 700) * 2);
        }
        ctx.lineTo(width, height);
        ctx.fill();

        // Bridge piers, pylons, cables, deck
        ctx.fillStyle = structColor;
        ctx.strokeStyle = structColor;
        for (const pPos of [-45, 45]) {
          const x = px(pPos);
          ctx.fillRect(x - 9, deckY + 14, 18, waterY - deckY - 8);
          ctx.fillRect(x - 5, topY, 10, deckY - topY);
          ctx.lineWidth = 1;
          for (let j = 1; j <= 7; j++) {
            for (const sg of [-1, 1]) {
              ctx.beginPath();
              ctx.moveTo(x, topY + 8 + j * 5);
              ctx.lineTo(px(pPos + sg * j * 10), deckY);
              ctx.stroke();
            }
          }
        }
        ctx.fillStyle = deckColor;
        ctx.fillRect(px(-120), deckY, px(120) - px(-120), 14);
        ctx.fillStyle = isDark ? 'rgba(148,163,184,0.35)' : 'rgba(15,23,42,0.3)';
        ctx.fillRect(px(-120), deckY - 4, px(120) - px(-120), 2);

        // Drone position
        const dx = width * (0.04 + st.u * 0.92);
        const dy = height * 0.27 + Math.sin(now / 540) * 4;
        const reach = width * 0.055;
        const fx = [px(-30), px(40), px(-45)];
        const fy = [deckY, deckY + 14, height * 0.8];

        // LiDAR fan cone
        if (st.layers.lidar) {
          const grad = ctx.createLinearGradient(0, dy, 0, deckY);
          grad.addColorStop(0, `rgba(${blueRgba},0.34)`);
          grad.addColorStop(1, `rgba(${blueRgba},0.04)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(dx, dy + 10);
          ctx.lineTo(dx - reach * 1.65, deckY);
          ctx.lineTo(dx + reach * 1.65, deckY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = `rgba(${blueRgba},0.45)`;
          ctx.lineWidth = 1;
          for (let i = -3; i <= 3; i++) {
            ctx.beginPath();
            ctx.moveTo(dx, dy + 10);
            ctx.lineTo(dx + i * reach * 0.48 + Math.sin(now / 320 + i) * 3, deckY);
            ctx.stroke();
          }
        }

        // Camera strobe flash timestamp
        if (st.playing && now > st.nextShot) {
          st.nextShot = now + 750;
          st.flash = 1;
          setStampHex(`0x${((Math.random() * 4294967295) >>> 0).toString(16).toUpperCase().padStart(8, '0')}`);
        }
        st.flash = Math.max(0, st.flash - dt * 3.2);

        if (st.layers.rgb) {
          ctx.strokeStyle = `rgba(${tealRgba},0.72)`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(dx, dy + 10);
          ctx.lineTo(dx - reach * 0.55, deckY);
          ctx.moveTo(dx, dy + 10);
          ctx.lineTo(dx + reach * 0.55, deckY);
          ctx.stroke();
          ctx.fillStyle = `rgba(${tealRgba},${0.18 + st.flash * 0.42})`;
          ctx.fillRect(dx - reach * 0.55, deckY - 3, reach * 1.1, 6);
        }

        if (st.layers.thermal) {
          const gr = ctx.createRadialGradient(dx, deckY + 6, 2, dx, deckY + 6, reach * 1.25);
          gr.addColorStop(0, `rgba(${amberRgba},0.34)`);
          gr.addColorStop(0.6, `rgba(${amberRgba},0.12)`);
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr;
          ctx.fillRect(dx - reach * 1.35, deckY - reach, reach * 2.7, reach * 2);
        }

        // Fault markers
        fx.forEach((x, idx) => {
          const near = Math.abs(dx - x) < reach;
          const active = st.layers[SENSOR_OF[idx]];
          if (near && active && !st.found.has(idx)) {
            st.found.add(idx);
            setDetected(Array.from(st.found).sort());
          }
          const isFound = st.found.has(idx);
          const color = faultColors[idx];
          const pulse = (Math.sin(now / 300 + idx * 2) + 1) / 2;

          ctx.strokeStyle = color;
          ctx.globalAlpha = isFound ? 1 : 0.45;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, fy[idx], 7 + (isFound ? pulse * 4 : 0), 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, fy[idx], 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;

          if (isFound && st.faults[idx]) {
            ctx.font = '600 11px "IBM Plex Mono", monospace';
            ctx.fillStyle = color;
            ctx.fillText(st.faults[idx].id, x + 13, fy[idx] - 9);
          }
        });

        // Drone silhouette
        ctx.strokeStyle = blue;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(dx - 34, dy);
        ctx.lineTo(dx + 34, dy);
        ctx.stroke();

        ctx.fillStyle = bgDrone;
        ctx.fillRect(dx - 15, dy - 6, 30, 14);
        ctx.strokeRect(dx - 15, dy - 6, 30, 14);

        const bladeW = 13 + Math.sin(now / 26) * 4.5;
        ctx.strokeStyle = isDark ? '#e2e8f0' : '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (const ox of [-34, 34]) {
          ctx.moveTo(dx + ox - bladeW, dy - 8);
          ctx.lineTo(dx + ox + bladeW, dy - 8);
        }
        ctx.stroke();

        // Three sensor lenses under payload mount
        [blue, isDark ? '#2dd4bf' : '#0f766e', isDark ? '#f59e0b' : '#b45309'].forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(dx - 9 + idx * 7, dy + 8, 4, 5);
        });
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  const toggleLayer = (key: LayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_310px]">
      <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-[#10151c]">
        <div className="relative aspect-[16/9] min-h-[320px] w-full bg-slate-50 dark:bg-[#0d1117]">
          <canvas
            ref={canvasRef}
            aria-label="Side-view flight simulator showing a TRIDAR drone surveying a cable-stayed bridge"
            className="h-full w-full block"
          />
          <div className="pointer-events-none absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-data">
            <span className="bg-white/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-slate-700 dark:text-slate-200">
              ALT {telemetry ? `${telemetry.alt.toFixed(1)} m` : '14.2 m'}
            </span>
            <span className="bg-white/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-slate-700 dark:text-slate-200">
              STW {stampHex}
            </span>
            <span className="bg-white/90 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded text-slate-900 dark:text-slate-100 font-semibold">
              Detected {detected.length} / {faults.length}
            </span>
          </div>
          <div className="pointer-events-none absolute left-4 bottom-3 flex flex-wrap gap-4 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <span>Blue: LiDAR cone</span>
            <span>Teal: RGB shutter</span>
            <span>Amber: Thermal patch</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {([
              ['lidar', 'LiDAR'],
              ['rgb', 'RGB'],
              ['thermal', 'Thermal'],
            ] as [LayerKey, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => toggleLayer(key)}
                aria-pressed={layers[key]}
                className={`px-3 py-1.5 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  layers[key]
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 dark:border-slate-100'
                    : 'bg-transparent text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                {label}: {layers[key] ? 'On' : 'Off'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <span>Speed</span>
              <input
                type="range"
                min={1}
                max={8}
                step={0.5}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="precision-slider w-24"
              />
              <span className="font-mono-data font-medium text-slate-900 dark:text-slate-100 w-14">
                {speed.toFixed(1)} m/s
              </span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {playing ? 'Pause' : 'Play'}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live telemetry + fault checklist */}
      <aside className="flex flex-col justify-between gap-6 border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-[#10151c] p-5">
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Telemetry feed
            </h4>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono-data text-slate-500 dark:text-slate-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  streamStatus === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {streamStatus === 'live' ? 'SSE simulated' : 'Local simulated'}
            </span>
          </div>

          <dl className="mt-2 divide-y divide-slate-100 dark:divide-slate-800/80 text-xs font-mono-data">
            {[
              ['Altitude', telemetry ? `${telemetry.alt.toFixed(1)} m` : '14.2 m'],
              ['Ground speed', `${speed.toFixed(1)} m/s`],
              ['Satellites', telemetry ? String(telemetry.sats) : '19'],
              ['PPS / Epoch', telemetry ? telemetry.pps : 'LOCK'],
              ['Clock drift', telemetry ? `${telemetry.driftPpb.toFixed(1)} ppb` : '1.4 ppb'],
              ['Thermal core', telemetry ? `${telemetry.thermalC.toFixed(1)} °C` : '31.5 °C'],
              ['Unitree L2', telemetry ? `${formatNumber(telemetry.lidarPps)} pts/s` : '64,000 pts/s'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between py-2">
                <dt className="text-slate-500 dark:text-slate-400 font-sans">{k}</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
            Target demo faults
          </h4>
          <ul className="space-y-2">
            {faults.map((f, idx) => {
              const found = detected.includes(idx);
              return (
                <li
                  key={f.id}
                  className={`flex items-start justify-between gap-2 rounded border p-2.5 text-xs transition-colors ${
                    found
                      ? 'border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60'
                  }`}
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">
                      {f.id}. {f.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {f.size} · Requires {f.sensor}
                    </p>
                  </div>
                  <span
                    className={`font-mono-data text-[10.5px] font-semibold whitespace-nowrap shrink-0 ${
                      found
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {found ? 'Detected' : 'Missed'}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Toggle a sensor off to observe how the matching fault goes undetected during the flight pass.
          </p>
        </div>
      </aside>
    </div>
  );
};
