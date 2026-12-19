import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, Cpu, Maximize2, X } from 'lucide-react';
import type { HardwareComponent, VariantRule } from '../../types';
import { assetUrl } from '../../utils/assetUrl';

interface HardwarePageProps {
  components: HardwareComponent[];
  variantRules: VariantRule[];
  onSelectDoor: (num: number) => void;
}

type CatFilter = 'All' | 'Airframe & Power' | 'Sensors' | 'Compute & Control';

export const HardwarePage: React.FC<HardwarePageProps> = ({
  components,
  variantRules,
  onSelectDoor,
}) => {
  const [filter, setFilter] = useState<CatFilter>('All');
  const [selected, setSelected] = useState<HardwareComponent | null>(null);

  const visible =
    filter === 'All' ? components : components.filter((c) => c.category === filter);

  return (
    <div className="page-enter space-y-10 pb-8">
      {/* Opening hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            Door 03 · Hardware, exact variants &amp; wiring
          </p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
            Edition 2 parts, look-alike traps, and full Pixhawk 6C Mini wiring.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Every component selected to keep AUW at 4.30 kg inside ₹2,50,000. Illustrative studio renders depict the hardware form factors—click any card for verified datasheet specs and suppliers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
          {(['All', 'Airframe & Power', 'Sensors', 'Compute & Control'] as CatFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Hardware Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((comp) => (
          <article
            key={comp.id}
            onClick={() => setSelected(comp)}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 hover:border-[#ff5c1b] transition-all hover:-translate-y-0.5 cursor-pointer"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
              <img
                src={assetUrl(comp.image)}
                alt={`${comp.name} — ${comp.subtitle}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  const img = e.currentTarget;
                  img.style.display = 'none';
                  const fb = img.nextElementSibling as HTMLElement | null;
                  if (fb) fb.style.display = 'flex';
                }}
              />
              <div className="hidden h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                <Cpu className="h-8 w-8" />
                <span className="text-xs">{comp.name}</span>
              </div>
              <span className="absolute right-3 top-3 rounded-md bg-slate-950/75 p-1.5 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{comp.category}</span>
                <span className="font-mono-data font-semibold text-slate-900 dark:text-slate-200">
                  {comp.cost}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-semibold text-slate-900 dark:text-white">
                {comp.name}
              </h2>
              <p className="text-sm font-medium text-[#ea580c] dark:text-[#ff5c1b]">
                {comp.subtitle}
              </p>
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                {comp.role}
              </p>

              <dl className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400 shrink-0">Supplier</dt>
                  <dd className="font-mono-data text-right text-slate-900 dark:text-slate-200 truncate">
                    {comp.supplier}
                  </dd>
                </div>
                {comp.specs.slice(0, 2).map((spec) => (
                  <div key={spec.k} className="flex items-baseline justify-between gap-3">
                    <dt className="text-slate-500 dark:text-slate-400 shrink-0">{spec.k}</dt>
                    <dd className="font-mono-data text-right text-slate-900 dark:text-slate-200 truncate">
                      {spec.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </div>

      {/* Exact Product Variants Table (Build Guide Section 5.4) */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
        <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-5">
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            Build Guide Section 5.4 · Purchasing guardrails
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Exact product variants — avoid look-alikes
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-mono-data uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-6">Part</th>
                <th className="py-3 px-6 text-emerald-700 dark:text-emerald-400">Order exact variant</th>
                <th className="py-3 px-6 text-rose-700 dark:text-rose-400">Do not accept</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {variantRules.map((rule) => (
                <tr key={rule.item}>
                  <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {rule.item}
                  </td>
                  <td className="py-3.5 px-6 font-mono-data text-xs text-slate-800 dark:text-slate-200">
                    {rule.correct}
                  </td>
                  <td className="py-3.5 px-6 text-xs text-rose-700 dark:text-rose-400">
                    {rule.avoid}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pixhawk 6C Mini + Raspberry Pi 5 Wiring Schematic (Build Guide Fig. 7.1 + Workbook Lesson 10.2) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
              Build Guide Fig. 7.1 &amp; Workbook Lesson 10.2
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Power &amp; data wiring diagram
            </h2>
          </div>
          <span className="text-xs font-mono-data text-rose-600 dark:text-rose-400">
            Never power Raspberry Pi 5 from Pixhawk 6C Mini
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-[#070a10] p-4">
          <svg viewBox="0 0 920 340" className="min-w-[680px] w-full h-auto" role="img" aria-label="TRIDAR Edition 2 wiring schematic">
            {/* Power Chain Top */}
            <rect x="24" y="28" width="170" height="58" rx="8" fill="#131924" stroke="#ff5c1b" strokeWidth="2" />
            <text x="109" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">P42A 6S3P Li-ion</text>
            <text x="109" y="71" textAnchor="middle" fill="#fdba74" fontSize="10" fontFamily="IBM Plex Mono, monospace">22.2 V · 12.6 Ah · XT90→XT60</text>

            <rect x="250" y="28" width="145" height="58" rx="8" fill="#131924" stroke="#ff5c1b" strokeWidth="2" />
            <text x="322" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">PM02 V3 Analog</text>
            <text x="322" y="71" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono, monospace">Voltage + Current</text>

            <rect x="460" y="28" width="160" height="58" rx="8" fill="#131924" stroke="#ff5c1b" strokeWidth="2" />
            <text x="540" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">X650 Kit PDB</text>
            <text x="540" y="71" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono, monospace">XT60 in · XT30 out</text>

            {/* Thick power arrows */}
            <line x1="194" y1="57" x2="250" y2="57" stroke="#ff5c1b" strokeWidth="3.5" />
            <line x1="395" y1="57" x2="460" y2="57" stroke="#ff5c1b" strokeWidth="3.5" />

            {/* 4x Tekko32 ESCs */}
            {[0, 1, 2, 3].map((i) => {
              const y = 28 + i * 74;
              return (
                <g key={i}>
                  <rect x="706" y={y} width="112" height="50" rx="7" fill="#131924" stroke="#64748b" strokeWidth="1.5" />
                  <text x="762" y={y + 22} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">Tekko32 F4 {i + 1}</text>
                  <text x="762" y={y + 38} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">45A ESC</text>
                  <rect x="844" y={y + 4} width="54" height="42" rx="7" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.4" />
                  <text x="871" y={y + 29} textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">M{i + 1}</text>
                  <line x1="818" y1={y + 25} x2="844" y2={y + 25} stroke="#94a3b8" strokeWidth="1.5" />
                  {/* PDB power feed */}
                  <path d={`M 620 57 L 664 57 L 664 ${y + 25} L 706 ${y + 25}`} fill="none" stroke="#ff5c1b" strokeWidth="2" opacity="0.85" />
                </g>
              );
            })}

            {/* Center: Pixhawk 6C Mini */}
            <rect x="330" y="138" width="215" height="172" rx="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="437" y="164" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">PIXHAWK 6C MINI</text>
            <text x="437" y="180" textAnchor="middle" fill="#38bdf8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">ArduCopter 4.7 · Model A</text>
            <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#cbd5e1">
              <text x="344" y="205">POWER1  ← 6-pin V/I</text>
              <text x="344" y="227">GPS2    ← SERIAL4</text>
              <text x="344" y="249">TELEM2  ← SERIAL2 (ELRS)</text>
              <text x="344" y="271">TELEM1  ← SERIAL1 (TX/RX)</text>
              <text x="344" y="293">PWM 1-4 → M1..M4 ESC</text>
            </g>

            {/* PM02 -> POWER1 */}
            <path d="M 322 86 L 322 201 L 330 201" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="4 3" />

            {/* Left Peripherals */}
            <rect x="24" y="128" width="210" height="46" rx="7" fill="#131924" stroke="#38bdf8" strokeWidth="1.4" />
            <text x="129" y="148" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">Micro M10 GPS + Compass</text>
            <text x="129" y="164" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">6-pin JST-GH on mast</text>
            <path d="M 234 151 L 282 151 L 282 223 L 330 223" fill="none" stroke="#38bdf8" strokeWidth="1.6" />

            <rect x="24" y="192" width="210" height="46" rx="7" fill="#131924" stroke="#38bdf8" strokeWidth="1.4" />
            <text x="129" y="212" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">RP3 V2 ELRS Receiver</text>
            <text x="129" y="228" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">CRSF 420k baud · 2.4 GHz</text>
            <path d="M 234 215 L 268 215 L 268 245 L 330 245" fill="none" stroke="#38bdf8" strokeWidth="1.6" />

            <rect x="24" y="256" width="210" height="58" rx="7" fill="#131924" stroke="#22c55e" strokeWidth="1.8" />
            <text x="129" y="278" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">Raspberry Pi 5 (4 GB)</text>
            <text x="129" y="294" textAnchor="middle" fill="#86efac" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">L2 Eth · HQ CSI · Tiny1-C USB</text>
            <text x="129" y="307" textAnchor="middle" fill="#fb7185" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">Dedicated 5V 5A UBEC (no 5V pin)</text>
            <path d="M 234 274 L 330 274" fill="none" stroke="#22c55e" strokeWidth="1.8" />

            {/* PWM 1-4 signal bundle */}
            <path d="M 545 289 L 682 289 L 682 53 L 706 53" fill="none" stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="3 3" />
          </svg>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Signal legend: <span className="text-[#ea580c] dark:text-[#ff5c1b] font-medium">solid orange</span> = battery power bus; <span className="text-sky-600 dark:text-sky-400 font-medium">cyan/dashed</span> = telemetry, GPS, and PWM/DShot control signals; <span className="text-emerald-600 dark:text-emerald-400 font-medium">green</span> = MAVLink UART (TX/RX/GND only).
        </p>
      </section>

      {/* Spec Lightbox Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} datasheet`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 backdrop-blur-md p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0b0f17] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] max-h-[320px] w-full bg-slate-900">
              <img
                src={assetUrl(selected.image)}
                alt={selected.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close datasheet modal"
                className="absolute right-4 top-4 rounded-lg bg-slate-950/80 hover:bg-slate-900 p-2 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
                  {selected.category} · {selected.cost} · {selected.supplier}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {selected.name}
                </h3>
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                  {selected.subtitle}
                </p>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {selected.role}
              </p>

              {selected.avoid && (
                <div className="flex items-start gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/25 p-3.5 text-xs text-rose-800 dark:text-rose-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <div>
                    <p className="font-semibold">Avoid look-alike variant</p>
                    <p className="mt-0.5 opacity-90">{selected.avoid}</p>
                  </div>
                </div>
              )}

              <dl className="grid gap-3 sm:grid-cols-2 border-t border-slate-200 dark:border-slate-800 pt-5 text-sm">
                {selected.specs.map((spec) => (
                  <div key={spec.k} className="rounded-lg bg-slate-50 dark:bg-slate-900/80 p-3">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">{spec.k}</dt>
                    <dd className="mt-1 font-mono-data font-medium text-slate-900 dark:text-white">
                      {spec.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(2)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Door 02
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(4)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Next door: 1-Clock Fusion Lab
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
