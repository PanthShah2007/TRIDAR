import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Cpu, Maximize2, X } from 'lucide-react';
import type { HardwareComponent } from '../../types';
import { CadDrawingsPage } from './CadDrawingsPage';
import { DroneMechanismPage } from './DroneMechanismPage';
import { assetUrl } from '../../utils/assetUrl';

interface EngineeringPageProps {
  components: HardwareComponent[];
  dark: boolean;
  onSelectSection: (num: number) => void;
}

type EngTab = 'cad' | 'hardware' | 'electronics' | 'calc-rig';

export const EngineeringPage: React.FC<EngineeringPageProps> = ({
  components,
  dark,
  onSelectSection,
}) => {
  const [tab, setTab] = useState<EngTab>('cad');
  const [selectedPart, setSelectedPart] = useState<HardwareComponent | null>(null);

  // Live engineering calculators
  const [payloadKg, setPayloadKg] = useState(0.70);
  const [packAh, setPackAh] = useState(12.6);
  const [standoffM, setStandoffM] = useState(6.0);
  const [focalMm, setFocalMm] = useState(16);

  const baseAndBatteryKg = 3.60; // 2.00 kg frame/propulsion + 1.30 kg battery + 0.30 kg avionics
  const auwKg = baseAndBatteryKg + payloadKg;
  const maxThrustKg = 7.68; // conservative bench total (4 × 1.92 kg)
  const twRatio = maxThrustKg / auwKg;
  const hoverCurrentA = 18.8 * Math.pow(auwKg / 3.83, 1.5);
  const usableAh = packAh * 0.6; // 40% RTL reserve
  const enduranceMin = (usableAh / hoverCurrentA) * 60;
  const gsdMmPx = (standoffM * 1.55) / focalMm;
  const frameWidthM = (gsdMmPx * 4056) / 1000;
  const frameHeightM = (gsdMmPx * 3040) / 1000;

  return (
    <div className="page-enter space-y-8 pb-8">
      {/* Page Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-7 sm:p-10 space-y-6">
        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            04 · Engineering — CAD, hardware, electronics &amp; calculations
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
            Mechanical blueprints, subsystems, wiring &amp; flight physics.
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Explore the Edition 2 vector CAD package, hardware architecture, isolated power and signal schematic, interactive flight calculations, and full 3D mechanism simulator.
          </p>
        </div>

        {/* Clean segmented tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 w-fit">
          {([
            ['cad', 'CAD Blueprints (10)'],
            ['hardware', 'Hardware & Subsystems'],
            ['electronics', 'Electronics & Wiring'],
            ['calc-rig', 'Calculations & 3D Rig'],
          ] as Array<[EngTab, string]>).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                tab === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      {/* Tab 1: Vector CAD Blueprints */}
      {tab === 'cad' && <CadDrawingsPage embedded />}

      {/* Tab 2: Hardware & Subsystems (zero prices, suppliers, SKUs) */}
      {tab === 'hardware' && (
        <section className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {components.map((comp) => (
              <article
                key={comp.id}
                onClick={() => setSelectedPart(comp)}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] hover:border-sky-600 dark:hover:border-sky-400 transition-all cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                  <img
                    src={assetUrl(comp.image)}
                    alt={`${comp.name} — ${comp.subtitle}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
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
                  <p className="text-xs text-slate-500 dark:text-slate-400">{comp.category}</p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                    {comp.name}
                  </h2>
                  <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mt-0.5">
                    {comp.subtitle}
                  </p>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                    {comp.role}
                  </p>
                  <dl className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    {comp.specs.slice(0, 2).map((spec) => (
                      <div key={spec.k} className="flex items-baseline justify-between gap-3">
                        <dt className="text-slate-500 dark:text-slate-400">{spec.k}</dt>
                        <dd className="font-mono-data text-slate-900 dark:text-slate-100 text-right">{spec.v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Tab 3: Electronics & Power/Data Wiring Schematic */}
      {tab === 'electronics' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Electrical architecture · Isolated power &amp; signal domains
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Power distribution &amp; avionics wiring schematic
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Companion computer powered strictly by isolated 5 V 5 A UBEC
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-[#0b1120] p-4">
            <svg viewBox="0 0 920 340" className="min-w-[680px] w-full h-auto" role="img" aria-label="TRIDAR Edition 2 electronics wiring diagram">
              <rect x="24" y="28" width="170" height="58" rx="8" fill="#131e33" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="109" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">6S3P Li-ion Pack</text>
              <text x="109" y="71" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontFamily="IBM Plex Mono, monospace">22.2 V · 12.6 Ah · 110 A</text>

              <rect x="250" y="28" width="145" height="58" rx="8" fill="#131e33" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="322" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Analog PM02 V3</text>
              <text x="322" y="71" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono, monospace">Voltage + Current</text>

              <rect x="460" y="28" width="160" height="58" rx="8" fill="#131e33" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="540" y="53" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="700">Main Power Board</text>
              <text x="540" y="71" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="IBM Plex Mono, monospace">4× ESC Power Bus</text>

              <line x1="194" y1="57" x2="250" y2="57" stroke="#38bdf8" strokeWidth="3.2" />
              <line x1="395" y1="57" x2="460" y2="57" stroke="#38bdf8" strokeWidth="3.2" />

              {[0, 1, 2, 3].map((i) => {
                const y = 28 + i * 74;
                return (
                  <g key={i}>
                    <rect x="706" y={y} width="112" height="50" rx="7" fill="#131e33" stroke="#64748b" strokeWidth="1.4" />
                    <text x="762" y={y + 22} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="600">45A ESC {i + 1}</text>
                    <text x="762" y={y + 38} textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">DShot / PWM</text>
                    <rect x="844" y={y + 4} width="54" height="42" rx="7" fill="#0f172a" stroke="#7dd3fc" strokeWidth="1.4" />
                    <text x="871" y={y + 29} textAnchor="middle" fill="#7dd3fc" fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">M{i + 1}</text>
                    <line x1="818" y1={y + 25} x2="844" y2={y + 25} stroke="#94a3b8" strokeWidth="1.5" />
                    <path d={`M 620 57 L 664 57 L 664 ${y + 25} L 706 ${y + 25}`} fill="none" stroke="#38bdf8" strokeWidth="2" opacity="0.85" />
                  </g>
                );
              })}

              <rect x="330" y="138" width="215" height="172" rx="10" fill="#0f172a" stroke="#7dd3fc" strokeWidth="2" />
              <text x="437" y="164" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">PIXHAWK 6C MINI</text>
              <text x="437" y="180" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">ArduCopter 4.7 · Dual IMU</text>
              <g fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#cbd5e1">
                <text x="344" y="205">POWER1  ← V/I Sense</text>
                <text x="344" y="227">GPS2    ← SERIAL4</text>
                <text x="344" y="249">TELEM2  ← SERIAL2 (ELRS)</text>
                <text x="344" y="271">TELEM1  ← SERIAL1 (TX/RX)</text>
                <text x="344" y="293">PWM 1-4 → M1..M4 ESC</text>
              </g>

              <path d="M 322 86 L 322 201 L 330 201" fill="none" stroke="#fde047" strokeWidth="1.6" strokeDasharray="4 3" />

              <rect x="24" y="128" width="210" height="46" rx="7" fill="#131e33" stroke="#94a3b8" strokeWidth="1.4" />
              <text x="129" y="148" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">M10 GNSS + Compass</text>
              <text x="129" y="164" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">Elevated mast mount</text>
              <path d="M 234 151 L 282 151 L 282 223 L 330 223" fill="none" stroke="#94a3b8" strokeWidth="1.6" />

              <rect x="24" y="192" width="210" height="46" rx="7" fill="#131e33" stroke="#94a3b8" strokeWidth="1.4" />
              <text x="129" y="212" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="600">2.4 GHz ELRS Receiver</text>
              <text x="129" y="228" textAnchor="middle" fill="#94a3b8" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">CRSF diversity link</text>
              <path d="M 234 215 L 268 215 L 268 245 L 330 245" fill="none" stroke="#94a3b8" strokeWidth="1.6" />

              <rect x="24" y="256" width="210" height="58" rx="7" fill="#131e33" stroke="#34d399" strokeWidth="1.8" />
              <text x="129" y="278" textAnchor="middle" fill="#f8fafc" fontSize="11.5" fontWeight="700">Companion Computer</text>
              <text x="129" y="294" textAnchor="middle" fill="#86efac" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">LiDAR Eth · RGB CSI · IR USB</text>
              <text x="129" y="307" textAnchor="middle" fill="#94a3b8" fontSize="8.8" fontFamily="IBM Plex Mono, monospace">Dedicated 5V 5A UBEC rail</text>
              <path d="M 234 274 L 330 274" fill="none" stroke="#34d399" strokeWidth="1.8" />

              <path d="M 545 289 L 682 289 L 682 53 L 706 53" fill="none" stroke="#7dd3fc" strokeWidth="1.4" strokeDasharray="3 3" />
            </svg>
          </div>

          <div className="grid gap-4 md:grid-cols-3 text-sm pt-2">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white">Power bus separation</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                High-current propulsion feeders are isolated from sensitive sensor logic via a dedicated 5 V 5 A UBEC feeding the companion compute stack.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white">Compass EMI clearance</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                External GNSS and magnetometer sit elevated 145 mm above the upper plate, minimizing magnetic interference from the 22 A hover bus.
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-1">
              <p className="font-semibold text-slate-900 dark:text-white">Hardware failsafe checks</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Analog current monitoring drives a 40% battery Return-to-Launch threshold (20.4 V) paired with diversity RC link-loss protection.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Tab 4: Engineering Calculations + Interactive 3D Mechanism Rig */}
      {tab === 'calc-rig' && (
        <div className="space-y-10">
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                Interactive flight-physics calculator
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Thrust margin, endurance &amp; optical GSD estimator
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <label className="space-y-2 block">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Payload head mass</span>
                  <span className="font-mono-data font-semibold text-slate-900 dark:text-white">{payloadKg.toFixed(2)} kg</span>
                </div>
                <input type="range" min={0.3} max={1.8} step={0.05} value={payloadKg} onChange={(e) => setPayloadKg(Number(e.target.value))} className="precision-slider w-full" />
              </label>

              <label className="space-y-2 block">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Battery capacity (6S)</span>
                  <span className="font-mono-data font-semibold text-slate-900 dark:text-white">{packAh.toFixed(1)} Ah</span>
                </div>
                <input type="range" min={6.0} max={18.0} step={0.6} value={packAh} onChange={(e) => setPackAh(Number(e.target.value))} className="precision-slider w-full" />
              </label>

              <label className="space-y-2 block">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">Stand-off distance</span>
                  <span className="font-mono-data font-semibold text-slate-900 dark:text-white">{standoffM.toFixed(1)} m</span>
                </div>
                <input type="range" min={3.0} max={12.0} step={0.5} value={standoffM} onChange={(e) => setStandoffM(Number(e.target.value))} className="precision-slider w-full" />
              </label>

              <label className="space-y-2 block">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">RGB focal length</span>
                  <span className="font-mono-data font-semibold text-slate-900 dark:text-white">{focalMm} mm</span>
                </div>
                <input type="range" min={8} max={25} step={1} value={focalMm} onChange={(e) => setFocalMm(Number(e.target.value))} className="precision-slider w-full" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              {[
                { label: 'All-up weight (AUW)', value: `${auwKg.toFixed(2)} kg`, note: 'Airframe + pack + head' },
                { label: 'Thrust / Weight ratio', value: `${twRatio.toFixed(2)}×`, note: twRatio >= 1.7 ? 'Comfortable margin' : 'Reduced margin' },
                { label: 'Est. hover current', value: `${hoverCurrentA.toFixed(1)} A`, note: 'P_hover ∝ m^1.5' },
                { label: 'Hover time (40% RTL)', value: `${enduranceMin.toFixed(1)} min`, note: '60% usable capacity' },
                { label: 'RGB pixel detail (GSD)', value: `${gsdMmPx.toFixed(2)} mm`, note: `${frameWidthM.toFixed(2)} × ${frameHeightM.toFixed(2)} m FOV` },
              ].map((m) => (
                <div key={m.label} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</p>
                  <p className="mt-1 font-mono-data text-xl font-bold text-slate-900 dark:text-white">{m.value}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{m.note}</p>
                </div>
              ))}
            </div>
          </section>

          <DroneMechanismPage dark={dark} embedded />
        </div>
      )}

      {/* Hardware Spec Modal */}
      {selectedPart && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedPart.name} specifications`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4"
          onClick={() => setSelectedPart(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] max-h-[300px] w-full bg-slate-900">
              <img
                src={assetUrl(selectedPart.image)}
                alt={selectedPart.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                aria-label="Close specifications"
                className="absolute right-4 top-4 rounded-md bg-slate-950/80 hover:bg-slate-900 p-2 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <div>
                <p className="text-xs font-medium text-sky-700 dark:text-sky-400">{selectedPart.category}</p>
                <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{selectedPart.name}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{selectedPart.subtitle}</p>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{selectedPart.role}</p>
              <dl className="grid gap-3 sm:grid-cols-2 border-t border-slate-200 dark:border-slate-800 pt-5 text-sm">
                {selectedPart.specs.map((spec) => (
                  <div key={spec.k} className="rounded-lg bg-slate-50 dark:bg-slate-900/80 p-3">
                    <dt className="text-xs text-slate-500 dark:text-slate-400">{spec.k}</dt>
                    <dd className="mt-1 font-mono-data font-medium text-slate-900 dark:text-white">{spec.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(3)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          03 · Technology
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(5)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          05 · Software
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
