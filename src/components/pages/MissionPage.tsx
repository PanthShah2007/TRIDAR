import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import type { ProjectData } from '../../types';
import { assetUrl } from '../../utils/assetUrl';

interface MissionPageProps {
  data: ProjectData;
  onSelectSection: (num: number) => void;
}

const OBJECTIVES = [
  {
    index: '01',
    title: 'Sub-millimetre optical resolution',
    metric: '0.58 mm/px @ 6 m',
    desc: 'Capture sharp visible imagery of concrete decks, piers, and building facades to support quantitative crack-width assessment.',
  },
  {
    index: '02',
    title: 'Metric 3D structural geometry',
    metric: '±2 cm LiDAR range',
    desc: 'Map decks, soffits, arches, and spalling zones in true metric scale without requiring physical contact or scaffolding.',
  },
  {
    index: '03',
    title: 'Radiometric subsurface screening',
    metric: '< 50 mK NETD LWIR',
    desc: 'Overlay calibrated temperature maps onto 3D geometry to highlight moisture ingress, seepage streaks, and delamination.',
  },
  {
    index: '04',
    title: 'Single-clock data synchronization',
    metric: '≤ 1 ms residual lag',
    desc: 'Stamp every LiDAR scan, optical frame, and thermal reading onto one GPS-locked epoch so all defect coordinates agree.',
  },
  {
    index: '05',
    title: 'Safe DGCA Small-category envelope',
    metric: '4.30 kg · T/W 1.79×',
    desc: 'Maintain comfortable thrust margin, geofenced flight bounds, and automated Return-to-Launch safety reserves.',
  },
  {
    index: '06',
    title: 'Repeatable baseline reporting',
    metric: 'Unified defect register',
    desc: 'Deliver structured, geo-referenced records ready for civil engineers to compare across sequential maintenance cycles.',
  },
];

export const MissionPage: React.FC<MissionPageProps> = ({ data, onSelectSection }) => {
  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Page Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-7 sm:p-10 grid gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-4">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            02 · Mission — Problem, objectives &amp; proposed solution
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
            Replacing risky manual reach with unified aerial evidence.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
            Inspecting bridges, flyovers, dams, and high-rise facades still depends heavily on physical access equipment and disconnected visual notes. TRIDAR proposes a single synchronized aircraft that captures geometry, visible detail, and thermal condition in one flight pass.
          </p>
        </div>
        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 min-h-[240px]">
          <img
            src={assetUrl('/src/assets/images/struct_highway_flyover_1797858673743.jpg')}
            alt="Reinforced concrete highway viaduct representing infrastructure targeted for non-contact aerial inspection"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* The Problem */}
      <section className="grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-3">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            The problem
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {data.missionContext.title}
          </h2>
        </div>
        <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>{data.missionContext.summary}</p>
          <p>{data.missionContext.gap}</p>
          <ul className="space-y-2.5 pt-2">
            {data.missionContext.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-200">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-sky-700 dark:text-sky-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Engineering Objectives */}
      <section className="space-y-6 border-t border-slate-200 dark:border-slate-800 pt-10">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Project objectives
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Six measurable engineering targets
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {OBJECTIVES.map((obj) => (
            <div
              key={obj.index}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 space-y-2.5"
            >
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-mono-data font-semibold text-sky-700 dark:text-sky-400">
                  {obj.index}
                </span>
                <span className="font-mono-data text-slate-500 dark:text-slate-400">
                  {obj.metric}
                </span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {obj.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {obj.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed Solution & Qualitative Comparison */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] overflow-hidden">
        <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-5 sm:px-8 space-y-1">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Proposed solution
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            How TRIDAR compares to conventional workflows
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {data.compare.cols.map((col, idx) => (
                  <th
                    key={col}
                    className={`py-3.5 px-6 whitespace-nowrap ${
                      idx === data.compare.cols.length - 1 ? 'text-sky-700 dark:text-sky-400' : ''
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {data.compare.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, idx) => (
                    <td
                      key={`${row[0]}-${idx}`}
                      className={`py-4 px-6 ${
                        idx === 0
                          ? 'font-semibold text-slate-900 dark:text-white whitespace-nowrap'
                          : idx === row.length - 1
                            ? 'font-medium text-slate-900 dark:text-sky-200 bg-sky-50/40 dark:bg-sky-950/20'
                            : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(1)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          01 · Home
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(3)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          03 · Technology
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
