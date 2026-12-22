import React, { useMemo, useState } from 'react';

type WorkbookMode = 'lidar' | 'rgb' | 'thermal';

const WORKBOOK_INFO: Record<
  WorkbookMode,
  { step: string; metric: string; desc: string; button: string }
> = {
  lidar: {
    step: 'Step 01 · PCD/scans.pcd',
    metric: '310,000 pts · ±2 cm',
    desc: 'Raw Unitree L2 point cloud captures exact 3D wall geometry, surface depth, and target fiducials before visual layers are added.',
    button: '1. LiDAR shape',
  },
  rgb: {
    step: 'Step 03 · RGB/frame_001.png',
    metric: '139,215 pts textured · 99% fit',
    desc: 'Depth-buffered 12.3 MP visible optics project colour onto front-facing points, measuring a 24.3 mm crack vs 24.0 mm reference.',
    button: '2. + RGB colour',
  },
  thermal: {
    step: 'Step 04 · Thermal/radiometric.npy',
    metric: '118,120 pts · ±0.03 °C',
    desc: 'Calibrated radiometric LWIR frames map temperature directly onto 3D points so dampness and hollow zones (+4 °C ΔT) surface clearly.',
    button: '3. + Thermal heat',
  },
};

export const WorkbookPreview: React.FC = () => {
  const [mode, setMode] = useState<WorkbookMode>('lidar');

  const dots = useMemo(() => {
    const arr: Array<{ x: number; y: number; r: number }> = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 320; i++) {
      arr.push({ x: rand() * 440, y: rand() * 165, r: 0.9 + rand() * 1.25 });
    }
    return arr;
  }, []);

  const info = WORKBOOK_INFO[mode];

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6 sm:p-10 grid gap-8 lg:grid-cols-12 items-center">
      <div className="lg:col-span-5 space-y-5">
        <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
          Interactive workbook preview · Dec 2026 practice track
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
          Watch one wall turn from raw dots into colour and heat.
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Our Sensor Fusion Workbook runs end-to-end on practice data before a single rupee of sensor hardware flies. Switch layers to see what each sensor contributes on the same 3D model.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {(['lidar', 'rgb', 'thermal'] as WorkbookMode[]).map((key) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setMode(key)}
                aria-pressed={active}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 dark:bg-sky-400 text-white dark:text-slate-950'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.12]'
                }`}
              >
                {WORKBOOK_INFO[key].button}
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-3">
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.1] bg-[#060a14]">
          <svg
            viewBox="0 0 440 165"
            className="h-48 sm:h-60 w-full block"
            role="img"
            aria-label={info.step}
          >
            {mode === 'lidar' && (
              <>
                <rect width="440" height="165" fill="#07101f" />
                {dots.map((d, i) => (
                  <circle
                    key={i}
                    cx={d.x}
                    cy={d.y}
                    r={d.r}
                    fill={
                      d.x > 88 && d.x < 142 && d.y > 72 && d.y < 126
                        ? '#38bdf8'
                        : '#7dd3fc'
                    }
                    opacity={
                      d.x > 88 && d.x < 142 && d.y > 72 && d.y < 126
                        ? 0.96
                        : 0.56
                    }
                  />
                ))}
                <rect
                  x="88"
                  y="72"
                  width="54"
                  height="54"
                  fill="none"
                  stroke="#38bdf8"
                  strokeDasharray="4 3"
                  strokeWidth="1.2"
                />
                <text
                  x="88"
                  y="64"
                  fill="#7dd3fc"
                  fontSize="9"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  Target wall fiducial
                </text>
              </>
            )}
            {mode === 'rgb' && (
              <>
                {Array.from({ length: 22 }).map((_, c) =>
                  Array.from({ length: 9 }).map((__, r) => (
                    <rect
                      key={`${c}-${r}`}
                      x={c * 20}
                      y={r * 20}
                      width="20"
                      height="20"
                      fill={(c + r) % 2 === 0 ? '#cbd5e1' : '#94a3b8'}
                    />
                  ))
                )}
                <rect x="0" y="48" width="440" height="16" fill="#334155" />
                <path
                  d="M 248 26 Q 282 35 316 22 T 396 32"
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <rect
                  x="88"
                  y="72"
                  width="54"
                  height="54"
                  fill="#f8fafc"
                  stroke="#0f172a"
                  strokeWidth="2.4"
                />
                <circle cx="102" cy="86" r="5.5" fill="#94a3b8" />
                <circle cx="128" cy="86" r="5.5" fill="#cbd5e1" />
                <circle cx="102" cy="112" r="5.5" fill="#cbd5e1" />
                <circle cx="128" cy="112" r="5.5" fill="#94a3b8" />
                <circle cx="316" cy="22" r="7" fill="none" stroke="#0284c7" strokeWidth="2.2" />
                <text
                  x="278"
                  y="14"
                  fill="#0f172a"
                  fontSize="9"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  24.3 mm crack
                </text>
              </>
            )}
            {mode === 'thermal' && (
              <>
                <defs>
                  <linearGradient id="wbTherm" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1e3a8a" />
                    <stop offset="35%" stopColor="#4338ca" />
                    <stop offset="70%" stopColor="#9a3412" />
                    <stop offset="100%" stopColor="#312e81" />
                  </linearGradient>
                  <radialGradient id="wbHot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fef08a" />
                    <stop offset="40%" stopColor="#fb923c" />
                    <stop offset="78%" stopColor="#b91c1c" stopOpacity="0.48" />
                    <stop offset="100%" stopColor="#4338ca" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="440" height="165" fill="url(#wbTherm)" />
                <ellipse cx="222" cy="82" rx="68" ry="44" fill="url(#wbHot)" />
                <rect
                  x="88"
                  y="72"
                  width="54"
                  height="54"
                  fill="#0f172a"
                  stroke="#020617"
                  strokeWidth="1.6"
                  opacity="0.88"
                />
                <rect
                  x="412"
                  y="18"
                  width="8"
                  height="128"
                  rx="3"
                  fill="url(#wbTherm)"
                  stroke="#ffffff55"
                  strokeWidth="0.7"
                />
                <text
                  x="176"
                  y="86"
                  fill="#0f172a"
                  fontSize="10"
                  fontWeight="700"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  +4.0 °C ΔT
                </text>
              </>
            )}
          </svg>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-[#080d18] px-4 py-2.5 font-mono-data text-xs">
            <span className="text-sky-300 font-semibold">{info.step}</span>
            <span className="text-slate-300">{info.metric}</span>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {info.desc}
        </p>
      </div>
    </section>
  );
};
