import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, ShieldAlert } from 'lucide-react';
import type { DemoVideo, RoadmapPhase, TestLadderStep } from '../../types';

interface DevelopmentPageProps {
  roadmap: RoadmapPhase[];
  testLadder: TestLadderStep[];
  videos: DemoVideo[];
  onSelectSection: (num: number) => void;
}

const DGCA_ITEMS = [
  { label: 'Aircraft category', value: 'Small (2–25 kg) · 4.30 kg AUW' },
  { label: 'Registration', value: 'DigitalSky UIN identification' },
  { label: 'Pilot certification', value: 'DGCA Remote Pilot Certificate (RPC)' },
  { label: 'Airspace envelope', value: '30 m operational cap (120 m green zone)' },
  { label: 'Liability coverage', value: 'Third-party insurance mandatory' },
  { label: 'Site clearance', value: 'Asset-owner & local authority approval' },
];

export const DevelopmentPage: React.FC<DevelopmentPageProps> = ({
  roadmap,
  testLadder,
  videos,
  onSelectSection,
}) => {
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const activeVideo = videos[activeVideoIdx] || videos[0];

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-7 sm:p-10 space-y-4">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          06 · Development — Timeline, progress &amp; validation
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] max-w-3xl">
          Staged engineering validation from simulation to field flights.
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          TRIDAR progresses through gated verification stages so flight stability, failsafe behavior, and calibration accuracy are confirmed before attempting full-payload structural surveys.
        </p>
      </section>

      {/* Development Timeline & Status */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Program roadmap · Active development
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Four-phase build &amp; validation timeline
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {roadmap.map((stage) => (
            <article
              key={stage.phase}
              className={`rounded-xl border p-6 space-y-4 bg-white dark:bg-[#0f172a] ${
                stage.status === 'In progress'
                  ? 'border-sky-700 dark:border-sky-400'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono-data font-semibold text-sky-700 dark:text-sky-400">
                  {stage.phase}
                </span>
                <span
                  className={`font-medium ${
                    stage.status === 'Completed'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : stage.status === 'In progress'
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {stage.status}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {stage.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {stage.description}
                </p>
              </div>
              <ul className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                {stage.milestones.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${stage.status === 'Completed' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* 10-Step Flight Validation Ladder */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Validation protocol · Gated progression
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Ten-step flight-test ladder
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Simulation safety suite: <strong className="text-slate-900 dark:text-white">31 / 34 passed</strong>
          </span>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {testLadder.map((step) => (
            <li
              key={step.n}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono-data">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    {String(step.n).padStart(2, '0')}
                  </span>
                  <span
                    className={
                      step.status === 'Passed'
                        ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                        : step.status === 'Next'
                          ? 'text-sky-700 dark:text-sky-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                    }
                  >
                    {step.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                  {step.title}
                </p>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {step.check}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* DGCA Regulatory Compliance */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-4">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-sky-700 dark:text-sky-400 shrink-0" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Regulatory framework — DGCA Drone Rules 2021 (India)
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
          {DGCA_ITEMS.map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-200 dark:border-slate-800 px-4 py-3">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reference Field Videos */}
      {activeVideo && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Reference field inspection footage
            </h2>
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Open on YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3">
              <div className="flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 p-1">
                {videos.map((vid, idx) => (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => setActiveVideoIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      activeVideoIdx === idx
                        ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {idx === 0 ? 'LiDAR bridge scan' : 'Thermal deck test'}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">{activeVideo.source}</span>
            </div>
            <div className="aspect-video w-full bg-slate-950">
              <iframe
                key={activeVideo.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?rel=0&modestbranding=1`}
                title={activeVideo.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="border-t border-slate-200 dark:border-slate-800 px-6 py-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{activeVideo.title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{activeVideo.summary}</p>
            </div>
          </div>
        </section>
      )}

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(5)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          05 · Software
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(7)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          07 · Resources
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
