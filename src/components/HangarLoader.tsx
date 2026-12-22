import React, { useEffect, useState } from 'react';
import { LockOpen } from 'lucide-react';

interface HangarLoaderProps {
  onEntered: () => void;
}

const BOOT_STEPS = [
  'Initializing airframe profile · 650 mm Quad-X',
  'Synchronizing GNSS clock epoch · <= 1 ms',
  'Loading ArduCopter 4.7 flight parameters',
  'Calibrating LiDAR, RGB & LWIR sensor layers',
  'Hangar systems ready · Clearance granted',
];

export const TridarLogoMark: React.FC<{ className?: string }> = ({ className = 'h-14 w-14' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    {/* Outer precision frame */}
    <polygon
      points="32,4 58,19 58,45 32,60 6,45 6,19"
      stroke="rgba(56,189,248,0.5)"
      strokeWidth="1.6"
      fill="rgba(8,14,26,0.9)"
    />
    {/* Three fused sensor planes (LiDAR / RGB / Thermal) */}
    <polygon
      points="32,12 50,43 14,43"
      stroke="#38bdf8"
      strokeWidth="2.2"
      strokeLinejoin="round"
      fill="rgba(56,189,248,0.12)"
    />
    <polygon
      points="32,20 44,41 20,41"
      stroke="#f8fafc"
      strokeWidth="1.5"
      strokeLinejoin="round"
      fill="none"
      opacity="0.88"
    />
    <circle cx="32" cy="34" r="3.4" fill="#38bdf8" />
    <line x1="32" y1="4" x2="32" y2="12" stroke="rgba(56,189,248,0.65)" strokeWidth="1.4" />
    <line x1="14" y1="43" x2="6" y2="45" stroke="rgba(56,189,248,0.65)" strokeWidth="1.4" />
    <line x1="50" y1="43" x2="58" y2="45" stroke="rgba(56,189,248,0.65)" strokeWidth="1.4" />
  </svg>
);

export const HangarLoader: React.FC<HangarLoaderProps> = ({ onEntered }) => {
  const [pct, setPct] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'ready' | 'opening'>('loading');

  useEffect(() => {
    const start = performance.now();
    const duration = 2100;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Smooth ease-out curve for crisp authentic feel
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const nextPct = Math.min(100, Math.round(eased * 100));
      setPct(nextPct);

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setPct(100);
        setPhase('ready');
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handleUnlock = () => {
    if (phase !== 'ready') return;
    setPhase('opening');
    window.setTimeout(() => {
      onEntered();
    }, 920);
  };

  const stepIndex = Math.min(
    BOOT_STEPS.length - 1,
    Math.floor((pct / 100) * BOOT_STEPS.length)
  );
  const opening = phase === 'opening';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="TRIDAR Hangar Entrance"
    >
      {/* Left metallic blast door */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-1/2 border-r border-sky-400/30 bg-[#050911] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? '-translate-x-full' : 'translate-x-0'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(135deg, rgba(14,24,42,0.95) 0%, rgba(5,9,17,1) 60%, rgba(3,6,12,1) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 48px)',
        }}
      >
        <div className="hidden sm:block absolute bottom-8 left-8 font-mono-data text-[10px] tracking-[0.22em] uppercase text-slate-500/70">
          Bay 01 · Multi-Sensor Hangar
        </div>
        <div className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-sky-400/60 to-transparent" />
      </div>

      {/* Right metallic blast door */}
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 right-0 w-1/2 border-l border-sky-400/30 bg-[#050911] transition-transform duration-[900ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? 'translate-x-full' : 'translate-x-0'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(225deg, rgba(14,24,42,0.95) 0%, rgba(5,9,17,1) 60%, rgba(3,6,12,1) 100%), repeating-linear-gradient(90deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 1px, transparent 1px, transparent 48px)',
        }}
      >
        <div className="hidden sm:block absolute bottom-8 right-8 font-mono-data text-[10px] tracking-[0.22em] uppercase text-slate-500/70">
          TRIDAR · Edition 2
        </div>
        <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-sky-400/60 to-transparent" />
      </div>

      {/* Vertical seam light glow on unlock */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] bg-sky-400 transition-opacity duration-300 ${
          phase === 'ready' ? 'opacity-35 shadow-[0_0_24px_#38bdf8]' : opening ? 'opacity-90 shadow-[0_0_48px_#38bdf8]' : 'opacity-10'
        }`}
      />

      {/* Central Console: Loading 0-100% -> Floating Logo + Welcome + Unlock Button */}
      <div
        className={`relative z-10 w-full max-w-4xl px-6 transition-all duration-300 ${
          opening ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
        }`}
      >
        {phase === 'loading' ? (
          <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-white/[0.1] bg-[#070d19]/90 backdrop-blur-xl p-8 text-center shadow-2xl">
            <div className="flex justify-center">
              <TridarLogoMark className="h-14 w-14 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="font-mono-data text-[11px] uppercase tracking-[0.22em] text-sky-400">
                Initializing TRIDAR
              </p>
              <p className="font-mono-data text-5xl sm:text-6xl font-bold tracking-tight text-white">
                {pct}%
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-[width] duration-75"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="font-mono-data text-[11px] text-slate-400 min-h-[16px]">
                {BOOT_STEPS[stepIndex]}
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 rounded-3xl border border-white/[0.12] bg-[#070d19]/90 backdrop-blur-2xl px-8 py-10 sm:px-12 sm:py-12 shadow-[0_24px_80px_rgba(2,6,23,0.9)]">
            {/* Floating logo + Welcome to TRIDAR */}
            <div className="flex items-center gap-5 sm:gap-6 text-left">
              <div className="tridar-float shrink-0 drop-shadow-[0_0_24px_rgba(56,189,248,0.45)]">
                <TridarLogoMark className="h-16 w-16 sm:h-20 sm:w-20" />
              </div>
              <div className="space-y-1">
                <p className="font-mono-data text-[11px] uppercase tracking-[0.2em] text-emerald-400">
                  100% · Systems online
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  Welcome to <span className="text-sky-400">TRIDAR</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-400">
                  Multi-sensor structural inspection drone platform
                </p>
              </div>
            </div>

            {/* Unlock & Enter the Hangar beside it */}
            <div className="shrink-0 flex flex-col items-center md:items-end gap-2">
              <button
                type="button"
                onClick={handleUnlock}
                className="group inline-flex items-center gap-2.5 rounded-xl bg-white hover:bg-sky-300 text-slate-950 px-6 py-4 text-sm sm:text-[15px] font-bold tracking-tight transition-all shadow-[0_0_32px_rgba(56,189,248,0.3)] cursor-pointer whitespace-nowrap"
              >
                <LockOpen className="h-4 w-4 text-sky-700 group-hover:text-slate-950 transition-colors" />
                Unlock &amp; Enter the Hangar
              </button>
              <span className="font-mono-data text-[10px] text-slate-500">
                No token required · Opens Hangar Doors
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
