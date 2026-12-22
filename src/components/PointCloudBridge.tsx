import React, { useEffect, useRef, useState } from 'react';
import type { FaultDef } from '../types';

type CloudMode = 'lidar' | 'rgb' | 'thermal';

interface Point {
  x: number;
  y: number;
  z: number;
  k: number;
  f: number;
  n: number;
}

const FAULT_POS: [number, number, number][] = [
  [-30, 0, 8],
  [40, -9, -6],
  [-45, -34, 17.5],
];

function createSeededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function buildBridgePoints(): Point[] {
  const pts: Point[] = [];
  const R = createSeededRandom(11);
  const add = (x: number, y: number, z: number, k: number, f = 0) => {
    pts.push({ x, y, z, k, f, n: R() });
  };

  for (let i = 0; i < 2300; i++) add(-120 + R() * 240, 0, -25 + R() * 50, 0);
  for (let i = 0; i < 1100; i++) add(-120 + R() * 240, -9 + R() * 2, [-18, -6, 6, 18][i & 3] + (R() - 0.5) * 3, 1);
  for (let i = 0; i < 640; i++) add(-120 + R() * 240, R() * 6, i & 1 ? 25 : -25, 2);

  for (const px of [-45, 45]) {
    for (const pz of [-14, 14]) {
      for (let i = 0; i < 420; i++) {
        const a = R() * Math.PI * 2;
        add(px + Math.cos(a) * 3.5, -9 - R() * 61, pz + Math.sin(a) * 3.5, 3);
      }
    }
    for (const pz of [-22, 22]) {
      for (let i = 0; i < 380; i++) {
        const a = R() * Math.PI * 2;
        add(px + Math.cos(a) * 2.2, R() * 86, pz + Math.sin(a) * 2.6, 4);
      }
    }
    for (const pz of [-22, 22]) {
      for (let j = 1; j <= 7; j++) {
        for (const sg of [-1, 1]) {
          const ty = 84 - j * 2.2;
          const ex = px + sg * j * 10;
          const ez = pz * 1.13;
          for (let s = 0; s < 22; s++) {
            const u = s / 21;
            add(px + (ex - px) * u, ty * (1 - u), pz + (ez - pz) * u, 5);
          }
        }
      }
    }
  }

  for (let i = 0; i < 520; i++) add(-170 + R() * 340, -70, -70 + R() * 140, 6);
  for (let i = 0; i < 110; i++) add(-38 + (i / 110) * 16, 0, 8 + Math.sin(i * 0.7) * 1.1 + (R() - 0.5) * 0.35, 0, 1);
  for (let i = 0; i < 190; i++) {
    const a = R() * Math.PI * 2;
    const r = Math.sqrt(R()) * 9;
    add(40 + Math.cos(a) * r, -9, -6 + Math.sin(a) * r * 0.7, 1, 2);
  }
  for (let i = 0; i < 160; i++) add(-45 + (R() - 0.5) * 8, -34 + (R() - 0.5) * 10, 17.4 + R() * 0.6, 3, 3);

  return pts;
}

const BRIDGE_POINTS = buildBridgePoints();

function thermalRamp(t: number): string {
  const stops = [
    [0, 30, 27, 75],
    [0.35, 134, 25, 143],
    [0.65, 217, 70, 38],
    [1, 253, 224, 71],
  ];
  const v = Math.min(1, Math.max(0, t));
  for (let i = 1; i < stops.length; i++) {
    if (v <= stops[i][0]) {
      const a = stops[i - 1];
      const b = stops[i];
      const u = (v - a[0]) / (b[0] - a[0]);
      return `rgb(${(a[1] + (b[1] - a[1]) * u) | 0},${(a[2] + (b[2] - a[2]) * u) | 0},${(a[3] + (b[3] - a[3]) * u) | 0})`;
    }
  }
  return 'rgb(253,224,71)';
}

interface PointCloudBridgeProps {
  dark: boolean;
  faults: FaultDef[];
}

export const PointCloudBridge: React.FC<PointCloudBridgeProps> = ({ dark, faults }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mode, setMode] = useState<CloudMode>('lidar');
  const stateRef = useRef({
    yaw: -0.62,
    pitch: 0.34,
    drag: false,
    lx: 0,
    ly: 0,
    mode: 'lidar' as CloudMode,
    dark,
  });

  stateRef.current.mode = mode;
  stateRef.current.dark = dark;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = cv.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = rect.width;
      height = rect.height;
      cv.width = width * dpr;
      cv.height = height * dpr;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    const onDown = (e: PointerEvent) => {
      stateRef.current.drag = true;
      stateRef.current.lx = e.clientX;
      stateRef.current.ly = e.clientY;
      cv.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!stateRef.current.drag) return;
      stateRef.current.yaw += (e.clientX - stateRef.current.lx) * 0.008;
      stateRef.current.pitch = Math.min(1.15, Math.max(-0.25, stateRef.current.pitch + (e.clientY - stateRef.current.ly) * 0.006));
      stateRef.current.lx = e.clientX;
      stateRef.current.ly = e.clientY;
    };
    const onUp = () => {
      stateRef.current.drag = false;
    };

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);

    let rafId = 0;
    let last = performance.now();

    const project = (
      x: number,
      y: number,
      z: number,
      scale: number,
      cx: number,
      cy: number,
      cyaw: number,
      syaw: number,
      cp: number,
      sp: number
    ): [number, number, number] => {
      const x1 = x * cyaw - z * syaw;
      const z1 = x * syaw + z * cyaw;
      const y2 = y * cp - z1 * sp;
      const z2 = y * sp + z1 * cp;
      const k = 420 / (420 + z2);
      return [cx + x1 * scale * k, cy - y2 * scale * k, k];
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (width && height) {
        const st = stateRef.current;
        if (!st.drag && !reduceMotion) st.yaw += 0.1 * dt;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        const scale = Math.min((width * 0.9) / 275, (height * 0.84) / 175);
        const cx = width / 2;
        const cy = height * 0.58;
        const cyaw = Math.cos(st.yaw);
        const syaw = Math.sin(st.yaw);
        const cp = Math.cos(st.pitch);
        const sp = Math.sin(st.pitch);
        const sweep = ((now / 3600) % 1) * 300 - 150;
        const hi = st.dark ? '#f8fafc' : '#0f172a';

        for (let i = 0; i < BRIDGE_POINTS.length; i++) {
          const p = BRIDGE_POINTS[i];
          const [px, py, k] = project(p.x, p.y, p.z, scale, cx, cy, cyaw, syaw, cp, sp);
          const near = Math.abs(p.x - sweep) < 4.5;
          ctx.globalAlpha = Math.min(1, Math.max(0.18, 0.25 + (k - 0.78) * 2.2)) * (p.k === 6 ? 0.42 : 1);

          if (near) {
            ctx.fillStyle = hi;
          } else if (st.mode === 'lidar') {
            const t = Math.min(1, Math.max(0, (p.y + 70) / 155));
            const light = (st.dark ? 58 : 38) + p.n * 12;
            ctx.fillStyle = p.f
              ? st.dark ? '#f59e0b' : '#b45309'
              : `hsl(${215 - t * 32} 72% ${p.k === 6 ? light - 14 : light}%)`;
          } else if (st.mode === 'thermal') {
            const heat = p.f
              ? [0, 0.74, 0.96, 0.78][p.f] + p.n * 0.06
              : p.k === 6 ? 0.12 + p.n * 0.06 : p.k === 0 ? 0.36 + p.n * 0.1 : p.k === 5 ? 0.2 + p.n * 0.07 : 0.27 + p.n * 0.1;
            ctx.fillStyle = thermalRamp(heat);
          } else {
            const g = st.dark ? 115 + p.n * 65 : 75 + p.n * 65;
            ctx.fillStyle = p.f === 1
              ? '#2563eb'
              : p.f === 2
              ? '#b45309'
              : p.f === 3
              ? '#dc2626'
              : p.k === 5
              ? st.dark ? '#64748b' : '#334155'
              : p.k === 6
              ? st.dark ? '#334155' : '#94a3b8'
              : `rgb(${g | 0},${(g + 3) | 0},${(g + 8) | 0})`;
          }

          const sz = (p.f ? 2.5 : near ? 2.3 : 1.55) * k * (width > 700 ? 1.15 : 1);
          ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
        }

        ctx.globalAlpha = 1;
        const faultColors = st.dark ? ['#60a5fa', '#f59e0b', '#f87171'] : ['#1d4ed8', '#b45309', '#dc2626'];
        FAULT_POS.forEach((fPos, idx) => {
          const [qx, qy] = project(fPos[0], fPos[1], fPos[2], scale, cx, cy, cyaw, syaw, cp, sp);
          const color = faultColors[idx];
          const pulse = (Math.sin(now / 320 + idx) + 1) / 2;
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(qx, qy, 8 + pulse * 3.5, 0, Math.PI * 2);
          ctx.stroke();

          const meta = faults[idx];
          if (meta) {
            ctx.font = '500 11px "IBM Plex Mono", monospace';
            const label = `${meta.id} · ${meta.size}`;
            const tw = ctx.measureText(label).width;
            ctx.fillStyle = st.dark ? 'rgba(9,12,16,0.88)' : 'rgba(255,255,255,0.92)';
            ctx.strokeStyle = st.dark ? 'rgba(148,163,184,0.3)' : 'rgba(15,23,42,0.18)';
            ctx.lineWidth = 1;
            ctx.fillRect(qx + 14, qy - 10, tw + 12, 20);
            ctx.strokeRect(qx + 14, qy - 10, tw + 12, 20);
            ctx.fillStyle = color;
            ctx.fillText(label, qx + 20, qy + 4);
          }
        });
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      cv.removeEventListener('pointerdown', onDown);
      cv.removeEventListener('pointermove', onMove);
      cv.removeEventListener('pointerup', onUp);
      cv.removeEventListener('pointercancel', onUp);
    };
  }, [faults]);

  return (
    <div className="flex flex-col">
      <div className="relative aspect-[16/9] sm:aspect-[21/9] min-h-[340px] max-h-[500px] w-full overflow-hidden bg-slate-100 dark:bg-[#060a14]">
        <canvas
          ref={canvasRef}
          aria-label="Interactive 3D point cloud of a cable-stayed bridge. Drag to rotate."
          className="h-full w-full cursor-grab active:cursor-grabbing touch-pan-y"
        />
        <div className="pointer-events-none absolute left-4 top-4 text-[11px] font-mono-data text-slate-700 dark:text-slate-300 bg-white/85 dark:bg-[#080d18]/85 border border-slate-200 dark:border-white/[0.1] backdrop-blur-md px-3 py-1.5 rounded-lg">
          Drag to orbit · Sweep plane shows LiDAR scan pass
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-white/[0.08] px-5 py-3.5 bg-slate-50 dark:bg-[#0b1120]">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/75 dark:bg-white/[0.06]" role="group" aria-label="Point cloud sensor layer">
          {([
            ['lidar', 'LiDAR depth'],
            ['rgb', 'RGB texture'],
            ['thermal', 'Thermal map'],
          ] as [CloudMode, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === key
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-600 dark:text-slate-400 font-mono-data">
          {BRIDGE_POINTS.length.toLocaleString('en-IN')} rendered returns · Interactive 3D bridge scan
        </span>
      </div>
    </div>
  );
};
