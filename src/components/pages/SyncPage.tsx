import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { FusionStep, TestLadderStep } from '../../types';
import { SyncLab } from '../SyncLab';

interface SyncPageProps {
  fusionSteps: FusionStep[];
  testLadder: TestLadderStep[];
  onSelectDoor: (num: number) => void;
}

const DGCA_ITEMS = [
  { label: 'Category', value: 'Small (2–25 kg) · TRIDAR is 4.30 kg' },
  { label: 'Registration', value: 'DigitalSky UIN + QR plate on frame' },
  { label: 'Pilot licence', value: 'DGCA Remote Pilot Certificate (RPC)' },
  { label: 'Airspace & fence', value: '30 m ceiling (limit 120 m green zone)' },
  { label: 'Insurance', value: 'Mandatory third-party liability cover' },
  { label: 'Public bridges', value: 'State PWD / NHAI + local police NOC' },
];

export const SyncPage: React.FC<SyncPageProps> = ({
  fusionSteps,
  testLadder,
  onSelectDoor,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = fusionSteps[activeStep] || fusionSteps[0];

  return (
    <div className="page-enter space-y-10 pb-8">
      {/* Opening hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10">
        <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
          Door 04 · Fusion Lab, Flight-Test Ladder &amp; DGCA Rules
        </p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] max-w-3xl">
          One clock in software. Verified end-to-end before hardware flies.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Drag the sync sliders below to see why 5 ms matters at 3 m/s, step through our 6-stage Sensor Fusion Workbook pipeline, and review the 10-step flight-test safety ladder.
        </p>
      </div>

      {/* Interactive 1-Clock Epoch Simulator */}
      <SyncLab />

      {/* Interactive 6-Step Sensor Fusion Workbook Pipeline */}
      {currentStep && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
                Sensor Fusion Workbook · Edition 1 (Dec 2026)
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                6-step tested processing pipeline
              </h2>
            </div>
            <span className="text-xs font-mono-data text-emerald-600 dark:text-emerald-400">
              Practice track tested end-to-end
            </span>
          </div>

          {/* Step selector tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {fusionSteps.map((s, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`rounded-xl border px-3 py-3 text-left transition-all cursor-pointer ${
                    active
                      ? 'border-[#ff5c1b] bg-orange-50/50 dark:bg-orange-950/20'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <p className={`font-mono-data text-[10.5px] font-semibold ${active ? 'text-[#ff5c1b]' : 'text-slate-400'}`}>
                    {s.step}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {s.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Step Detail */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#070b12] text-slate-100 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">
                {currentStep.step} · {currentStep.title}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-data text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {currentStep.verified}
              </span>
            </div>

            <div className="rounded-lg bg-black/50 border border-slate-800 px-4 py-3 font-mono-data text-xs text-sky-300 overflow-x-auto">
              $ {currentStep.command}
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div>
                <p className="font-mono-data text-[10.5px] uppercase text-slate-400">Plain meaning</p>
                <p className="mt-1 text-slate-200 leading-relaxed">{currentStep.plain}</p>
              </div>
              <div>
                <p className="font-mono-data text-[10.5px] uppercase text-slate-400">Observed output</p>
                <p className="mt-1 font-mono-data text-xs text-amber-300 leading-relaxed">
                  {currentStep.result}
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Honest status from Workbook p.17: laptop scripts (Lessons 2–9) and ROS 1/2 bag reader are tested end-to-end. Real Pi 5 scripts (Lesson 10) and Point-LIO Docker (Lesson 11) await hardware arrival in Jan 2027.
          </p>
        </section>
      )}

      {/* 10-Step Flight-Test Ladder (Build Guide Ch. 15) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
              Build Guide Fig. 15.1 · Never skip a step
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              The 10-step flight-test ladder
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Oct 2026 SITL: <strong className="text-slate-900 dark:text-white">31 / 34 passed</strong>
          </span>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {testLadder.map((step) => (
            <li
              key={step.n}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono-data text-xs font-bold text-[#ff5c1b]">
                  STEP {String(step.n).padStart(2, '0')}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                  {step.title}
                </p>
              </div>
              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {step.check}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* DGCA Drone Rules 2021 Compact Strip */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-[#ff5c1b] shrink-0" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            DGCA Drone Rules 2021 (India) compliance
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
          {DGCA_ITEMS.map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-3">
              <p className="font-mono-data text-[11px] uppercase text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
              <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(3)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Door 03
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(5)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Next door: ₹2.5L budget &amp; flight curves
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
