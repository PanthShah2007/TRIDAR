import React, { useState } from 'react';
import { formatNumber } from '../data/defaultData';

export const SyncLab: React.FC = () => {
  const [speedMs, setSpeedMs] = useState(3.0);
  const [offsetMs, setOffsetMs] = useState(23.5);
  const [standoffM, setStandoffM] = useState(6.0);

  // Camera math from Build Guide Section 16.1 (Pi HQ IMX477 1.55 µm pixel, 16 mm lens)
  const gsdMm = (standoffM * 1.55) / 16; // 6 * 1.55 / 16 = 0.58125 mm/px
  const rawShiftMm = speedMs * offsetMs;
  const rawShiftPx = rawShiftMm / gsdMm;

  // Corrected after sync_check.py (<= 1 ms residual on practice track)
  const syncedMs = 1.0;
  const syncedShiftMm = speedMs * syncedMs;
  const syncedShiftPx = syncedShiftMm / gsdMm;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            Build Guide Section 16.4 &amp; Workbook Lesson 4
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            1-Clock Epoch sync simulator
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            No extra timing board required: Pixhawk sends GPS time over MAVLink <span className="font-mono-data">SYSTEM_TIME</span>, Raspberry Pi 5 disciplines its clock via <span className="font-mono-data">chrony</span>, and <span className="font-mono-data">sync_check.py</span> solves residual delay.
          </p>
        </div>
        <span className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
          GSD @ {standoffM.toFixed(1)} m: {gsdMm.toFixed(2)} mm/px
        </span>
      </div>

      {/* Sliders */}
      <div className="grid gap-6 md:grid-cols-3">
        <label className="space-y-2 block">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">Mission speed</span>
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
            <span className="text-slate-600 dark:text-slate-400">Uncorrected delay</span>
            <span className="font-mono-data font-semibold text-rose-600 dark:text-rose-400">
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
            {rawShiftMm.toFixed(1)} mm <span className="text-base font-medium text-rose-600 dark:text-rose-400">(~{formatNumber(Math.round(rawShiftPx))} px smear)</span>
          </p>
          <div className="relative h-10 rounded-lg bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center px-3">
            {/* Reference LiDAR edge */}
            <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-sky-400" />
            {/* Shifted camera pixel edge */}
            <div
              className="absolute top-1.5 bottom-1.5 w-3 rounded-sm bg-rose-500/80 transition-all duration-200"
              style={{
                left: `calc(33.3% + ${Math.min(58, rawShiftMm * 0.4)}%)`,
              }}
            />
            <span className="text-[10px] font-mono-data text-slate-400 ml-auto">
              RGB drifts off 3D crack
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Example from our Build Guide: at <span className="font-mono-data">3 m/s × 5 ms = 15 mm ≈ 25 px @ 6 m</span> — enough to push colours sideways off a calibration board.
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              After Pi 5 chrony + sync_check.py
            </span>
            <span className="font-mono-data text-xs text-emerald-700 dark:text-emerald-400">
              ≤ {syncedMs.toFixed(1)} ms residual
            </span>
          </div>
          <p className="font-mono-data text-3xl font-bold text-slate-900 dark:text-white">
            {syncedShiftMm.toFixed(1)} mm <span className="text-base font-medium text-emerald-600 dark:text-emerald-400">(~{syncedShiftPx.toFixed(1)} px)</span>
          </p>
          <div className="relative h-10 rounded-lg bg-white/80 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center px-3">
            <div className="absolute left-1/3 top-0 bottom-0 w-0.5 bg-sky-400" />
            <div
              className="absolute top-1.5 bottom-1.5 w-3 rounded-sm bg-emerald-500/85 transition-all duration-200"
              style={{
                left: `calc(33.3% + ${Math.min(6, syncedShiftMm * 0.4)}%)`,
              }}
            />
            <span className="text-[10px] font-mono-data text-slate-400 ml-auto">
              Aligned within 1 epoch
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Practice track result (Dec 2026): hidden 23.0 ms offset detected as <span className="font-mono-data font-medium text-slate-900 dark:text-slate-100">23.5 ms (match quality 1.00)</span>, locking 99% of points to true colour.
          </p>
        </div>
      </div>

      {/* Simple architecture bar */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-2 text-xs font-mono-data">
        {[
          'Pixhawk GPS (SYSTEM_TIME)',
          '→',
          'Pi 5 chrony (master clock)',
          '→',
          'Unitree L2 · Pi HQ · Tiny1-C',
          '→',
          'sync_check.py (≤ 1 ms)',
        ].map((tok, i) => (
          <span
            key={i}
            className={
              tok === '→'
                ? 'text-[#ff5c1b] font-bold'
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
