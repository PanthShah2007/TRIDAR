import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

interface DoorGateProps {
  open: boolean;
  apiOnline: boolean | null;
  onEnter: () => void;
}

const HERO_DRONE_IMG = assetUrl('/src/assets/images/tridar_hero_drone_1797675344430.jpg');

export const DoorGate: React.FC<DoorGateProps> = ({ open, apiOnline, onEnter }) => {
  const [opening, setOpening] = useState(false);
  const [gone, setGone] = useState(!open);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) {
      setGone(false);
      setOpening(false);
      setStep(0);
      const timers = [
        window.setTimeout(() => setStep(1), 150),
        window.setTimeout(() => setStep(2), 320),
        window.setTimeout(() => setStep(3), 490),
        window.setTimeout(() => setStep(4), 660),
      ];
      return () => timers.forEach(window.clearTimeout);
    }
  }, [open]);

  useEffect(() => {
    if (!open || opening) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') handleOpen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => {
      setGone(true);
      onEnter();
    }, 920);
  };

  if (gone) return null;

  const checks = [
    { label: 'Holybro X650 V2 · 4.30 kg AUW', state: 'T/W 1.79' },
    { label: 'ArduCopter 4.7 · SITL + Gazebo', state: '31/34 OK' },
    { label: 'Unitree L2 + Pi HQ + Tiny1-C', state: '1-CLOCK' },
    {
      label: 'Live API & telemetry stream',
      state: apiOnline === null ? 'CHECK' : apiOnline ? 'ONLINE' : 'LOCAL',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="TRIDAR hangar entrance door"
      className="fixed inset-0 z-50 flex overflow-hidden bg-[#05070a] text-slate-100 select-none"
    >
      {/* Left sliding blast door panel */}
      <div
        className={`relative h-full w-1/2 overflow-hidden border-r border-slate-800/90 bg-[#080b11] transition-transform duration-[880ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <img
          src={HERO_DRONE_IMG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-[200%] max-w-none object-cover opacity-22 grayscale contrast-115"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070a] via-[#05070a]/88 to-[#05070a]/72" />
        <div className="relative hidden md:flex h-full flex-col justify-between p-10 text-xs font-mono-data text-slate-400">
          <div className="space-y-1.5">
            <p className="text-slate-100 font-semibold tracking-wider">TRIDAR HANGAR · ED. 02</p>
            <p>One clock · One epoch · One truth</p>
          </div>
          <div className="space-y-1">
            <p>Budget ₹2,46,799 / ₹2,50,000</p>
            <p>0.58 mm/px GSD @ 6 m stand-off</p>
          </div>
        </div>
        {/* Crisp Signal Orange scan line */}
        <div className="vault-scan-line pointer-events-none absolute right-0 top-0 h-44 w-[2px] bg-gradient-to-b from-transparent via-[#ff5c1b] to-transparent" />
      </div>

      {/* Right sliding blast door panel */}
      <div
        className={`relative h-full w-1/2 overflow-hidden border-l border-slate-800/90 bg-[#080b11] transition-transform duration-[880ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
          opening ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <img
          src={HERO_DRONE_IMG}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 -left-full h-full w-[200%] max-w-none object-cover opacity-22 grayscale contrast-115"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[#05070a] via-[#05070a]/88 to-[#05070a]/72" />
        <div className="relative hidden md:flex h-full flex-col justify-between items-end p-10 text-right text-xs font-mono-data text-slate-400">
          <div className="space-y-1.5">
            <p className="text-slate-100 font-semibold tracking-wider">AHMEDABAD · INDIA</p>
            <p>Incubation Centre, Nirma University</p>
          </div>
          <div className="space-y-1">
            <p>Pixhawk 6C Mini · Raspberry Pi 5</p>
            <p>MN4014 330KV · P42A 6S3P 12.6 Ah</p>
          </div>
        </div>
      </div>

      {/* Centered interactive door lock seal */}
      <div
        className={`pointer-events-none fixed inset-0 z-10 flex flex-col items-center justify-center px-6 text-center transition-all duration-500 ${
          opening ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}
      >
        <div className="pointer-events-auto flex w-full max-w-md flex-col items-center">
          <p className="font-mono-data text-xs tracking-[0.24em] text-[#ff5c1b] uppercase">
            Hangar access · Seven interactive doors
          </p>

          <h1 className="mt-4 font-display text-6xl sm:text-7xl font-bold tracking-tight text-white">
            TRIDAR
          </h1>

          <p className="mt-2.5 text-sm text-slate-300">
            Bridge-inspection drone team · <span className="font-medium text-white">Incubation Centre, Nirma University</span>
          </p>

          <div className="mt-7 w-full rounded-xl border border-slate-800/90 bg-[#0b0f17]/92 backdrop-blur-md p-4 text-left font-mono-data text-xs">
            <ul className="space-y-2.5">
              {checks.map((item, idx) => {
                const visible = step >= idx + 1;
                return (
                  <li
                    key={item.label}
                    className={`flex items-center justify-between gap-4 transition-all duration-300 ${
                      visible ? 'opacity-100 translate-y-0' : 'opacity-25 translate-y-1'
                    }`}
                  >
                    <span className="text-slate-300 truncate">{item.label}</span>
                    <span
                      className={`shrink-0 font-semibold ${
                        item.state === 'ONLINE' || item.state === '31/34 OK' || item.state === '1-CLOCK' || item.state === 'T/W 1.79'
                          ? 'text-sky-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {visible ? item.state : '...'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            className="mt-6 inline-flex items-center gap-2.5 rounded-lg bg-[#ff5c1b] hover:bg-[#ff7036] px-7 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer shadow-lg shadow-[#ff5c1b]/20"
          >
            Unlock &amp; enter hangar
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-3.5 font-mono-data text-[11px] text-slate-500">
            Press Enter to open · Use keys 1–7 inside to switch doors
          </p>
        </div>
      </div>
    </div>
  );
};
