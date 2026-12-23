import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
} from 'lucide-react';
import type { FaqItem } from '../../types';
import { TRIDAR_CAD_SHEETS } from '../cad/tridarCadTypes';
import {
  downloadDefectRegisterCsv,
  downloadSampleInspectionReportHtml,
  downloadTechnicalDatasheetHtml,
  SAMPLE_DEFECT_ROWS,
} from '../../utils/reportExports';

interface ResourcesPageProps {
  faq: FaqItem[];
  onSelectSection: (num: number) => void;
}

const PREFLIGHT_CHECKS = [
  'Flight battery balanced to 25.2 V (4.2 V/cell) and visually inspected',
  'Propellers free of chips; CW/CCW placement matches Quad-X layout',
  'Radio transmitter powered on first, followed by aircraft battery',
  'GNSS 3D lock acquired (10+ satellites, HDOP < 1.2, EKF healthy)',
  'Airspace clearance verified and site safety perimeter marked',
  'Clear props announced aloud prior to arming sequence',
];

const REPORTS = [
  {
    code: 'DOC-01',
    title: 'TRIDAR Platform Architecture Brief',
    category: 'System Overview',
    summary: 'High-level specification of the 4.30 kg multi-sensor airframe, mass allocation, and operational flight envelope.',
    target: 4,
  },
  {
    code: 'DOC-02',
    title: 'Tri-Sensor Vector CAD Package (10 Sheets)',
    category: 'Engineering Drawings',
    summary: 'Third-angle orthographic projections, propulsion margins, sensor head mounting, and electrical block schematics.',
    target: 4,
  },
  {
    code: 'DOC-03',
    title: 'Single-Clock Sensor Fusion Summary',
    category: 'Software & Data',
    summary: 'Verification methodology and benchmark residuals across calibration, time synchronization, RGB, thermal, and ENU alignment.',
    target: 5,
  },
  {
    code: 'DOC-04',
    title: 'Flight Validation & Safety Protocol',
    category: 'Operations & Compliance',
    summary: 'Ten-step progression ladder from software simulation through controlled field sorties under DGCA Small-category rules.',
    target: 6,
  },
];

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ faq, onSelectSection }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [checked, setChecked] = useState<boolean[]>(() => PREFLIGHT_CHECKS.map(() => false));

  const toggleCheck = (i: number) => {
    setChecked((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  };

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080d18] p-7 sm:p-11 space-y-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl"
        />
        <p className="relative font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
          07 · Resources — Reports, diagrams &amp; documentation
        </p>
        <h1 className="relative text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05] max-w-3xl">
          Downloadable datasheets, sample reports &amp; CAD index.
        </h1>
        <p className="relative text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Central directory of public TRIDAR engineering documentation, printable datasheets, sample defect registers, pre-flight checklists, and technical FAQs.
        </p>
      </section>

      {/* Instant Downloads (Printable A4 Reports & Sample CSV) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Downloadable engineering briefs
          </h2>
          <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
            Ready to print as PDF or open in Excel
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300">
                <Printer className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Technical Datasheet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Printable A4 summary of TRIDAR Edition 2 mass, propulsion, tri-sensor specs, software stack, and DGCA compliance.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadTechnicalDatasheetHtml}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download Datasheet (PDF-ready)
            </button>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                <FileText className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Sample Inspection Report
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Printable baseline-vs-current structural inspection report demonstrating how TRIDAR presents flagged changes.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadSampleInspectionReportHtml}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.15] bg-slate-50 dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Download Sample Report
            </button>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6">
            <div className="space-y-2.5">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <FileSpreadsheet className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Defect Register (CSV)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Structured spreadsheet export containing sample multi-sensor crack, seepage, and spalling records across 3 asset types.
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadDefectRegisterCsv('TRIDAR-Sample-Defect-Register.csv', SAMPLE_DEFECT_ROWS)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.15] bg-slate-50 dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] px-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              Download Sample CSV
            </button>
          </div>
        </div>
      </section>

      {/* Reports & Technical Summaries */}
      <section className="space-y-5">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Documentation summaries
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {REPORTS.map((doc) => (
            <button
              key={doc.code}
              type="button"
              onClick={() => onSelectSection(doc.target)}
              className="group text-left rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080d18] p-6 hover:border-sky-600 dark:hover:border-sky-400 transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <FileText className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
                  <span className="font-mono-data font-semibold text-sky-700 dark:text-sky-400">{doc.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.category}</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{doc.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{doc.summary}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                Open section <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Complete CAD Sheet Index */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] overflow-hidden">
        <div className="border-b border-slate-200 dark:border-white/[0.08] px-6 py-5 sm:px-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono-data text-[11px] uppercase tracking-wider font-semibold text-sky-700 dark:text-sky-400">
              Drawing register
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
              Vector CAD sheet index (TRIDAR-01 to TRIDAR-10)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection(4)}
            className="text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
          >
            Inspect &amp; export in Engineering →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0b1120] text-xs font-semibold text-slate-600 dark:text-slate-400">
                <th className="py-3 px-6">Sheet</th>
                <th className="py-3 px-6">Title</th>
                <th className="py-3 px-6">Discipline</th>
                <th className="py-3 px-6 text-right">Scale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {TRIDAR_CAD_SHEETS.map((sheet) => (
                <tr key={sheet.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                  <td className="py-3 px-6 font-mono-data font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap">
                    {sheet.code}
                  </td>
                  <td className="py-3 px-6 font-medium text-slate-900 dark:text-white">{sheet.title}</td>
                  <td className="py-3 px-6 text-slate-600 dark:text-slate-400 whitespace-nowrap">{sheet.category}</td>
                  <td className="py-3 px-6 text-right font-mono-data text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {sheet.scale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Pre-Flight Checklist */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="font-mono-data text-[11px] uppercase tracking-wider font-semibold text-sky-700 dark:text-sky-400">
              Interactive safety tool
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
              Site pre-flight checklist
            </h2>
          </div>
          <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
            {checked.filter(Boolean).length} / {PREFLIGHT_CHECKS.length} verified
          </span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 text-xs sm:text-sm">
          {PREFLIGHT_CHECKS.map((item, idx) => (
            <label
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0c1322] p-3.5 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={checked[idx]}
                onChange={() => toggleCheck(idx)}
                className="mt-0.5 accent-sky-600"
              />
              <span className={checked[idx] ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}>
                {item}
              </span>
            </label>
          ))}
        </div>
      </section>

      {/* Technical FAQ */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6 sm:p-10 space-y-6">
        <div>
          <p className="font-mono-data text-[11px] uppercase tracking-wider font-semibold text-sky-700 dark:text-sky-400">
            Frequently asked questions
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Technical &amp; regulatory overview
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {faq.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-sky-600/50 dark:border-sky-400/50 bg-sky-50/40 dark:bg-sky-500/[0.07]'
                    : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-[#0c1322]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-slate-100 cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-sky-700 dark:text-sky-400' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(6)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.14] px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          06 · Development
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(8)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 px-6 py-3 text-sm font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
        >
          08 · Team &amp; Contact
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
