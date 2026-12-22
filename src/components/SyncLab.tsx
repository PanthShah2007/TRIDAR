import React, { useState } from 'react';
import { formatNumber } from '../data/defaultData';

export const SyncLab: React.FC = () => {
  const [speedMs, setSpeedMs] = useState(3.0);
  const [offsetMs, setOffsetMs] = useState(23.5);
  const [standoffM, setStandoffM] = useState(6.0);

  // Optical math for 12.3 MP IMX477 (1.55 µm pixel pitch, 16 mm lens)
  const gsdMm = (standoffM * 1.55) / 16;
  const rawShiftMm = speedMs * offsetMs;
  const rawShiftPx = rawShiftMm / gsdMm;

  const syncedMs = 1.0;
  const syncedShiftMm = speedMs * syncedMs;
  const syncedShiftPx = syncedShiftMm / gsdMm;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Interactive Timing Simulator · Single-Clock Architecture
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Why millisecond synchronization matters
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            The flight controller broadcasts GPS time over MAVLink, the companion computer disciplines its clock in software, and post-processing cross-correlation resolves residual delay within 1 ms.
          </p>
        </div>
        <span className="font-mono-data text-xs text-slate-600 dark:text-slate-300">
          GSD @ {standoffM.toFixed(1)} m: <strong className="text-slate-900 dark:text-white">{gsdMm.toFixed(2)} mm/px</strong>
        </span>
      </div>

      {/* Sliders */}
      <div className="grid gap-6 md:grid-cols-3">
        <label className="space-y-2 block">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Cruise inspection speed</span>
            <span className="font-mono-data font-semibold text-slate-900 dark:text-white">
              {speedMs.toFixed(1)} m/s
            </span>
          </div>
          <input
            type="range"
            min={1.0}
            max={6.0}
            step={0.5}
            value={speedMs}
            onChange={(e) => setSpeedMs(Number(e.target.value))}
            className="precision-slider w-full"
          />
        </label>

        <label className="space-y-2 block">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Uncorrected clock offset</span>
            <span className="font-mono-data font-semibold text-rose-700 dark:text-rose-400">
              {offsetMs.toFixed(1)} ms
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={50.0}
            step={0.5}
            value={offsetMs}
            onChange={(e) => setOffsetMs(Number(e.target.value))}
            className="precision-slider w-full"
          />
        </label>

        <label className="space-y-2 block">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Stand-off distance</span>
            <span className="font-mono-data font-semibold text-slate-900 dark:text-white">
              {standoffM.toFixed(1)} m
            </span>
          </div>
          <input
            type="range"
            min={3.0}
            max={10.0}
            step={0.5}
            value={standoffM}
            onChange={(e) => setStandoffM(Number(e.target.value))}
            className="precision-slider w-full"
          />
        </label>
      </div>

      {/* Visual comparison */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-rose-800 dark:text-rose-300">
              Without time-offset correction
            </span>
            <span className="font-mono-data text-xs text-rose-700 dark:text-rose-400">
              {offsetMs.toFixed(1)} ms lag
            </span>
          </div>
          <p className="font-mono-data text-3xl font-bold text-slate-900 dark:text-white">
            {rawShiftMm.toFixed(1)} mm{' '}
            <span className="text-base font-medium text-rose-700 dark:text-rose-400">
              (~{formatNumber(Math.round(rawShiftPx))} px smear)
            </span>
          </p>
          <div className="relative h-10 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center px-3">
            <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-sky-500" />
            <div
              className="absolute top-1.5 bottom-1.5 w-3 rounded-sm bg-rose-500/85 transition-all duration-200"
              style={{
                left: `calc(33.3% + ${Math.min(58, rawShiftMm * 0.4)}%)`,
              }}
            />
            <span className="text-[11px] font-mono-data text-slate-500 ml-auto">
              RGB drifts off 3D geometry
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            At 3 m/s with just 5 ms lag, a projected pixel shifts 15 mm (~25 px at 6 m)—misaligning crack edges off the 3D wall surface.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              With single-clock discipline &amp; correction
            </span>
            <span className="font-mono-data text-xs text-emerald-700 dark:text-emerald-400">
              ≤ {syncedMs.toFixed(1)} ms residual
            </span>
          </div>
          <p className="font-mono-data text-3xl font-bold text-slate-900 dark:text-white">
            {syncedShiftMm.toFixed(1)} mm{' '}
            <span className="text-base font-medium text-emerald-700 dark:text-emerald-400">
              (~{syncedShiftPx.toFixed(1)} px)
            </span>
          </p>
          <div className="relative h-10 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center px-3">
            <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-sky-500" />
            <div
              className="absolute top-1.5 bottom-1.5 w-3 rounded-sm bg-emerald-600 transition-all duration-200"
              style={{
                left: `calc(33.3% + ${Math.min(6, syncedShiftMm * 0.4)}%)`,
              }}
            />
            <span className="text-[11px] font-mono-data text-slate-500 ml-auto">
              Aligned to one shared epoch
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            In offline verification, a 23.0 ms injected delay was recovered at 23.5 ms (correlation 1.00), keeping 99% of textured points aligned.
          </p>
        </div>
      </div>

      {/* Architecture flow */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2 text-xs font-mono-data">
        {[
          'GNSS Time (MAVLink)',
          '→',
          'Companion Clock Master',
          '→',
          'LiDAR · RGB · Thermal',
          '→',
          'Cross-Correlation (≤ 1 ms)',
        ].map((tok, i) => (
          <span
            key={i}
            className={
              tok === '→'
                ? 'text-sky-700 dark:text-sky-400 font-bold'
                : 'rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-slate-700 dark:text-slate-200'
            }
          >
            {tok}
          </span>
        ))}
      </div>
    </div>
  );
};
