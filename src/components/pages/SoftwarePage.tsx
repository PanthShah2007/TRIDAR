import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { FusionStep } from '../../types';
import { ArduPilotDemo } from '../ArduPilotDemo';

interface SoftwarePageProps {
  fusionSteps: FusionStep[];
  onSelectSection: (num: number) => void;
}

const REGISTER_SCHEMA = [
  { field: 'defect_id', desc: 'Sequential identifier for each logged structural observation' },
  { field: 'asset_zone', desc: 'Bridge span, pier, deck, facade panel, or elevation segment' },
  { field: 'modality', desc: 'Primary detection source (LiDAR, RGB, Thermal, or Fused)' },
  { field: 'width_mm', desc: 'Range-corrected physical crack width in millimetres' },
  { field: 'delta_temp_c', desc: 'Radiometric temperature differential relative to ambient face' },
  { field: 'enu_coord_m', desc: 'East-North-Up coordinate anchored inside global reference frame' },
];

export const SoftwarePage: React.FC<SoftwarePageProps> = ({ fusionSteps, onSelectSection }) => {
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = fusionSteps[activeStep] || fusionSteps[0];

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080d18] p-7 sm:p-11 space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
        />
        <p className="relative font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
          05 · Software — ArduPilot, companion computer &amp; data processing
        </p>
        <h1 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05] max-w-3xl">
          Deterministic flight control paired with calibrated sensor fusion.
        </h1>
        <p className="relative text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Real-time flight safety executes exclusively on the ArduCopter 4.7 flight controller, while sensor ingestion, clock discipline, and multi-stage data fusion operate on the companion computer and offline processing pipeline.
        </p>
      </section>

      {/* Interactive ArduPilot Structure + Live Sensing Demo */}
      <ArduPilotDemo />

      {/* Interactive 6-Stage Data Processing Pipeline */}
      {currentStep && (
        <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                Offline sensor-fusion workflow
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Six-stage data processing pipeline
              </h2>
            </div>
            <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
              Validated on synthetic &amp; practice wall datasets
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {fusionSteps.map((s, idx) => {
              const active = idx === activeStep;
              return (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setActiveStep(idx)}
                  className={`rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-500/[0.12]'
                      : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0c1322] hover:border-slate-300 dark:hover:border-white/25'
                  }`}
                >
                  <p className={`font-mono-data text-[11px] font-semibold ${active ? 'text-sky-700 dark:text-sky-400' : 'text-slate-400'}`}>
                    {s.step}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {s.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-[#060a14] text-slate-100 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">
                {currentStep.step}. {currentStep.title}
              </h3>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-data text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {currentStep.verified}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-lg bg-white/[0.04] border border-white/[0.08] p-4">
                <p className="text-[11px] font-medium text-slate-400">Stage input</p>
                <p className="mt-1 text-slate-100">{currentStep.input}</p>
              </div>
              <div className="rounded-lg bg-white/[0.04] border border-white/[0.08] p-4">
                <p className="text-[11px] font-medium text-slate-400">Processing method</p>
                <p className="mt-1 text-sky-300">{currentStep.method}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 text-sm pt-2 border-t border-white/[0.08]">
              <div>
                <p className="text-[11px] font-medium text-slate-400">Purpose</p>
                <p className="mt-1 text-slate-200 leading-relaxed">{currentStep.plain}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">Benchmark verification</p>
                <p className="mt-1 font-mono-data text-xs text-emerald-300 leading-relaxed">{currentStep.result}</p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Note: Public documentation describes conceptual architecture and benchmark outputs only; internal source scripts, network addresses, and flight logs remain private.
          </p>
        </section>
      )}

      {/* Output Defect Register Schema */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] overflow-hidden">
        <div className="border-b border-slate-200 dark:border-white/[0.08] px-6 py-5 sm:px-8">
          <p className="font-mono-data text-[11px] uppercase tracking-wider font-semibold text-sky-700 dark:text-sky-400">
            Structured deliverable format
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Inspection defect register fields
          </h2>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
          {REGISTER_SCHEMA.map((item) => (
            <div key={item.field} className="grid sm:grid-cols-12 gap-2 px-6 py-3.5 sm:px-8 text-sm">
              <span className="sm:col-span-4 font-mono-data text-xs font-semibold text-sky-700 dark:text-sky-400">
                {item.field}
              </span>
              <span className="sm:col-span-8 text-slate-600 dark:text-slate-300">
                {item.desc}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(4)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.14] px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          04 · Engineering
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(6)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
        >
          06 · Development
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
