import React, { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import type { ProjectData } from '../../types';
import { PointCloudBridge } from '../PointCloudBridge';
import { assetUrl } from '../../utils/assetUrl';

interface HomePageProps {
  data: ProjectData;
  dark: boolean;
  onSelectDoor: (num: number) => void;
}

const HERO_DRONE_IMG = assetUrl('/src/assets/images/tridar_hero_drone_1797675344430.jpg');

const MARQUEE_ITEMS = [
  'Holybro X650 V2 · 4.30 kg AUW (T/W 1.79)',
  'LiDAR · Unitree 4D L2 (64,000 pts/s, ±2 cm)',
  'RGB · Pi HQ IMX477 + 16 mm (0.58 mm/px @ 6 m)',
  'Thermal · InfiRay Tiny1-C (256×192 radiometric)',
  'Flight FC · Pixhawk 6C Mini (ArduCopter 4.7)',
  'Companion · Raspberry Pi 5 + 256 GB NVMe',
  'Power · P42A 6S3P 12.6 Ah (~17 min to RTL)',
  'SITL + Gazebo · 31/34 Safety Checks Passed',
];

const DOOR_PREVIEWS = [
  { num: 2, tag: 'Door 02', title: 'Fly, Quad-X lab & 3D scan', desc: 'Autonomous flight pass, interactive 4-motor physics trainer, 3D bridge cloud, and real field videos.' },
  { num: 3, tag: 'Door 03', title: 'Parts, variants & wiring', desc: 'Studio photos of all 6 Edition 2 parts, look-alike warnings, and the Pixhawk 6C Mini wiring diagram.' },
  { num: 4, tag: 'Door 04', title: '1-Clock Fusion Lab', desc: 'Interactive timing-drift simulator, 6-step Sensor Fusion Workbook, 10-step flight ladder, and DGCA rules.' },
  { num: 5, tag: 'Door 05', title: '₹2.5L budget & flight curves', desc: 'Live payload vs. flight-time curve, ₹82,541 cost cuts, 22-row purchase table, and quote estimator.' },
  { num: 6, tag: 'Door 06', title: '3D Rig & Mechanism Lab', desc: 'Interactive 3D Holybro X650 V2: ON/OFF, ARM, takeoff, Quad-X maneuvers, all-sides views & explode.' },
  { num: 7, tag: 'Door 07', title: 'TRIDAR CAD blueprints', desc: 'Original 10-sheet vector CAD set for the X650 V2 drone: orthographic, payload, wiring & 300% zoom.' },
];

type FusionMode = 'lidar' | 'rgb' | 'thermal';

const FUSION_PREVIEW: Record<
  FusionMode,
  { label: string; metric: string; note: string; badge: string }
> = {
  lidar: {
    label: 'LiDAR · Shape only',
    metric: '310,000 pts · ±2 cm',
    note: 'Raw Unitree L2 point cloud captures exact 3D wall geometry, piers, and mounting target depth without colour.',
    badge: 'Step 01 · PCD/scans.pcd',
  },
  rgb: {
    label: '+ Camera · Colour',
    metric: '139,215 pts coloured (99% match)',
    note: 'Pi HQ IMX477 frames projected onto the 3D wall reveal hairline cracks (24.3 mm measured vs 24.0 mm true).',
    badge: 'Step 02 · coloured.ply',
  },
  thermal: {
    label: '+ Thermal · Heat',
    metric: '±0.03 °C · +4 °C damp patch',
    note: 'InfiRay Tiny1-C overlays radiometric temperature across every 3D point so trapped moisture glows instantly.',
    badge: 'Step 03 · thermal.ply',
  },
};

const FusionLayerPreview: React.FC<{ mode: FusionMode }> = ({ mode }) => {
  // Purely deterministic SVG art inspired by Workbook p.1 showing how one 3D wall transforms across 3 layers
  const dots = React.useMemo(() => {
    const arr: Array<{ x: number; y: number; r: number }> = [];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 240; i++) {
      arr.push({ x: rand() * 320, y: rand() * 116, r: 0.9 + rand() * 1.1 });
    }
    return arr;
  }, []);

  const info = FUSION_PREVIEW[mode];

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-[#070b12]">
        <svg viewBox="0 0 320 116" className="h-32 sm:h-36 w-full block" role="img" aria-label={info.label}>
          {mode === 'lidar' && (
            <>
              <rect width="320" height="116" fill="#071019" />
              {dots.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                  fill={d.x > 64 && d.x < 104 && d.y > 52 && d.y < 92 ? '#22d3ee' : '#38bdf8'}
                  opacity={d.x > 64 && d.x < 104 && d.y > 52 && d.y < 92 ? 0.95 : 0.6}
                />
              ))}
              {/* Calibration board outline in depth */}
              <rect x="64" y="52" width="40" height="40" fill="none" stroke="#38bdf8" strokeDasharray="3 2" strokeWidth="1" opacity="0.8" />
            </>
          )}

          {mode === 'rgb' && (
            <>
              {/* Checkerboard concrete practice wall */}
              {Array.from({ length: 16 }).map((_, c) =>
                Array.from({ length: 6 }).map((__, r) => (
                  <rect
                    key={`${c}-${r}`}
                    x={c * 20}
                    y={r * 20}
                    width="20"
                    height="20"
                    fill={(c + r) % 2 === 0 ? '#cbd5e1' : '#94a3b8'}
                  />
                ))
              )}
              {/* Structural reference band */}
              <rect x="0" y="34" width="320" height="12" fill="#c2410c" />
              {/* Painted crack line */}
              <path
                d="M 188 18 Q 212 24 234 15 T 288 22"
                fill="none"
                stroke="#0f172a"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* 4-hole white calibration board */}
              <rect x="64" y="52" width="40" height="40" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
              <circle cx="75" cy="63" r="4.2" fill="#94a3b8" />
              <circle cx="93" cy="63" r="4.2" fill="#cbd5e1" />
              <circle cx="75" cy="81" r="4.2" fill="#cbd5e1" />
              <circle cx="93" cy="81" r="4.2" fill="#94a3b8" />
              {/* Measured crack marker */}
              <circle cx="234" cy="15" r="5" fill="none" stroke="#ff5c1b" strokeWidth="1.6" />
            </>
          )}

          {mode === 'thermal' && (
            <>
              <defs>
                <linearGradient id="thermWall" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b0764" />
                  <stop offset="35%" stopColor="#701a75" />
                  <stop offset="70%" stopColor="#9a3412" />
                  <stop offset="100%" stopColor="#4c1d95" />
                </linearGradient>
                <radialGradient id="dampHot" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="40%" stopColor="#fb923c" />
                  <stop offset="78%" stopColor="#be123c" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#701a75" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="320" height="116" fill="url(#thermWall)" />
              <ellipse cx="148" cy="56" rx="46" ry="32" fill="url(#dampHot)" />
              <rect x="64" y="52" width="40" height="40" fill="#1e1b4b" stroke="#090d16" strokeWidth="1.5" opacity="0.88" />
              <circle cx="75" cy="63" r="4.2" fill="#a855f7" opacity="0.55" />
              <circle cx="93" cy="63" r="4.2" fill="#a855f7" opacity="0.55" />
              <circle cx="75" cy="81" r="4.2" fill="#a855f7" opacity="0.55" />
              <circle cx="93" cy="81" r="4.2" fill="#a855f7" opacity="0.55" />
              {/* Mini scale legend */}
              <rect x="296" y="14" width="6" height="88" rx="2" fill="url(#thermWall)" stroke="#ffffff40" strokeWidth="0.6" />
            </>
          )}
        </svg>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#0b1019] px-4 py-2 font-mono-data text-[11px]">
          <span className="text-[#ff5c1b] font-semibold">{info.badge}</span>
          <span className="text-slate-300">{info.metric}</span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
        {info.note}
      </p>
    </div>
  );
};

export const HomePage: React.FC<HomePageProps> = ({ data, dark, onSelectDoor }) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroView, setHeroView] = useState<'photo' | 'cloud'>('photo');
  const [fusionMode, setFusionMode] = useState<FusionMode>('lidar');

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Split Bento Hero */}
      <section className="grid gap-6 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between gap-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 backdrop-blur-md p-7 sm:p-10">
          <div className="space-y-5">
            <p className="font-mono-data text-xs tracking-wide text-[#ea580c] dark:text-[#ff5c1b]">
              Door 01 · {data.meta.edition} · {data.meta.category}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.03]">
              Three sensors. One clock. Zero scaffolding.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[52ch]">
              TRIDAR flies a 4.30 kg ArduCopter 4.7 platform carrying LiDAR, 12.3 MP RGB, and thermal imaging—all stamped to one GPS-locked clock on Raspberry Pi 5, with zero separate timing board.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectDoor(2)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Next door: Fly &amp; 3D
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectDoor(5)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                ₹2.5L budget &amp; curves
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
              {data.heroSpecs.map((spec) => (
                <div key={spec.label}>
                  <p className="font-mono-data text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {spec.value}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                    {spec.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Hero visual switcher: Real Photo OR Live 3D Bridge Cloud */}
        <div className="lg:col-span-6 flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3">
            <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
              {heroView === 'photo' ? 'Aircraft & payload view' : 'Live interactive 3D scan'}
            </span>
            <div className="flex items-center gap-1 rounded-md bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setHeroView('photo')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  heroView === 'photo'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Airframe
              </button>
              <button
                type="button"
                onClick={() => setHeroView('cloud')}
                className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                  heroView === 'cloud'
                    ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                3D bridge
              </button>
            </div>
          </div>

          {heroView === 'photo' ? (
            <div className="relative flex-1 min-h-[320px] bg-slate-900">
              <img
                src={HERO_DRONE_IMG}
                alt="TRIDAR Holybro X650 V2 drone carrying Unitree L2 LiDAR, Pi HQ RGB, and InfiRay Tiny1-C thermal payload"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/92 via-slate-950/48 to-transparent p-6 text-white">
                <p className="font-mono-data text-xs text-sky-300">
                  {data.meta.name} · {data.meta.org}
                </p>
                <p className="mt-1 text-sm font-medium text-slate-100">
                  Holybro X650 V2 · Unitree L2 · Pi HQ IMX477 · InfiRay Tiny1-C
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-center">
              <PointCloudBridge dark={dark} faults={data.faults} />
            </div>
          )}
        </div>
      </section>

      {/* Smooth kinetic spec marquee */}
      <div
        aria-hidden="true"
        className="overflow-hidden border-y border-slate-200 dark:border-slate-800/80 py-3.5"
      >
        <div className="animate-marquee gap-12 font-mono-data text-xs text-slate-500 dark:text-slate-400">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="flex items-center gap-12 whitespace-nowrap">
              <span>{item}</span>
              <span className="text-[#ff5c1b]">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* Interactive 3-Layer Sensor Fusion Preview (from Sensor Fusion Workbook p.1) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-9 grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
            Interactive workbook preview · Dec 2026 practice track
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Watch one wall turn from raw dots into colour and heat.
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Our Sensor Fusion Workbook runs end-to-end on practice data before a single rupee of sensor hardware flies. Switch layers to see what each sensor contributes on the same 3D model.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {([
              ['lidar', '1. LiDAR shape'],
              ['rgb', '2. + RGB colour'],
              ['thermal', '3. + Thermal heat'],
            ] as [FusionMode, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFusionMode(key)}
                aria-pressed={fusionMode === key}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  fusionMode === key
                    ? 'bg-[#ff5c1b] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <FusionLayerPreview mode={fusionMode} />
        </div>
      </section>

      {/* Door Preview Portal Cards */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
              Explore inside the hangar
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Choose your next door
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-data">
            Or use arrow keys / 1–8
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DOOR_PREVIEWS.map((card) => (
            <button
              key={card.num}
              type="button"
              onClick={() => onSelectDoor(card.num)}
              className="group flex flex-col justify-between text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white/88 dark:bg-[#0b0f17]/88 p-5 hover:border-[#ff5c1b] transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <div>
                <p className="font-mono-data text-[11px] text-[#ea580c] dark:text-[#ff5c1b]">
                  {card.tag}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-sky-400 group-hover:translate-x-1 transition-transform">
                Open door <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Common Questions (FAQ) right on opening page */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
              Start here · Common questions
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything people ask before the first flight
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click any question to expand
          </span>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {data.faq.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`rounded-xl border transition-colors ${
                  isOpen
                    ? 'border-[#ff5c1b]/60 bg-orange-50/40 dark:bg-orange-950/15'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-700'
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
                      isOpen ? 'rotate-180 text-[#ff5c1b]' : ''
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

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => onSelectDoor(2)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Open Door 02 · Fly, Quad-X Lab &amp; 3D
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
