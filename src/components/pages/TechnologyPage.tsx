import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ProjectData, TelemetrySample } from '../../types';
import { SyncLab } from '../SyncLab';
import { FlightSimulator } from '../FlightSimulator';
import { PointCloudBridge } from '../PointCloudBridge';
import { assetUrl } from '../../utils/assetUrl';

interface TechnologyPageProps {
  data: ProjectData;
  dark: boolean;
  telemetry: TelemetrySample | null;
  streamStatus: 'live' | 'local';
  onSelectSection: (num: number) => void;
}

type ManeuverKey = 'hover' | 'climb' | 'pitch' | 'roll' | 'yaw';

const MANEUVERS: Record<ManeuverKey, { label: string; desc: string; motors: [number, number, number, number] }> = {
  hover: {
    label: 'Hover (4.30 kg)',
    desc: 'All four 330KV motors run near ~4,400 RPM (56% throttle) to hold 42 N weight in steady equilibrium.',
    motors: [56, 56, 56, 56],
  },
  climb: {
    label: 'Climb',
    desc: 'Symmetrical thrust increase across all four rotors lifts the aircraft vertically with zero net tilt.',
    motors: [74, 74, 74, 74],
  },
  pitch: {
    label: 'Pitch forward',
    desc: 'Aft motors (M2, M4) accelerate while forward motors (M1, M3) reduce thrust to tilt the nose forward.',
    motors: [44, 68, 44, 68],
  },
  roll: {
    label: 'Roll right',
    desc: 'Left motors (M2, M3) increase thrust while right motors (M1, M4) slow to translate laterally right.',
    motors: [44, 68, 68, 44],
  },
  yaw: {
    label: 'Yaw right (CW)',
    desc: 'CCW pairs (M1, M2) speed up while CW pairs (M3, M4) slow to rotate heading via reaction torque.',
    motors: [67, 67, 45, 45],
  },
};

const MOTOR_META = [
  { id: 'M1', pos: 'Front right', dir: 'CCW', x: 214, y: 68 },
  { id: 'M2', pos: 'Back left', dir: 'CCW', x: 86, y: 184 },
  { id: 'M3', pos: 'Front left', dir: 'CW', x: 86, y: 68 },
  { id: 'M4', pos: 'Back right', dir: 'CW', x: 214, y: 184 },
];

export const TechnologyPage: React.FC<TechnologyPageProps> = ({
  data,
  dark,
  telemetry,
  streamStatus,
  onSelectSection,
}) => {
  const [maneuver, setManeuver] = useState<ManeuverKey>('hover');
  const sensors = data.components.filter((c) => c.category === 'Sensors');
  const mData = MANEUVERS[maneuver];

  return (
    <div className="page-enter space-y-12 pb-8">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-7 sm:p-10 space-y-4">
        <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
          03 · Technology — Sensors, architecture &amp; working principle
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] max-w-3xl">
          Three complementary sensors locked to one shared time base.
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
          Instead of relying on a single camera, TRIDAR pairs solid-state 3D LiDAR, high-resolution visible optics, and radiometric LWIR thermal imaging on a vibration-isolated carbon plate. Explore the sensing modalities, timing discipline, and flight working principle below.
        </p>
      </section>

      {/* Core Sensor Modalities */}
      <section className="space-y-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Payload architecture · 0.70 kg total sensor head
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Core sensing modalities
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {sensors.map((sensor) => (
            <article
              key={sensor.id}
              className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                <img
                  src={assetUrl(sensor.image)}
                  alt={`${sensor.name} — ${sensor.subtitle}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col gap-3">
                <div>
                  <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    {sensor.subtitle}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                    {sensor.name}
                  </h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed flex-1">
                  {sensor.role}
                </p>
                <dl className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  {sensor.specs.map((spec) => (
                    <div key={spec.k} className="flex items-baseline justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">{spec.k}</dt>
                      <dd className="font-mono-data font-medium text-slate-900 dark:text-slate-100 text-right">
                        {spec.v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Single-Clock Synchronization Simulator */}
      <SyncLab />

      {/* Autonomous Pass Working Principle */}
      <section className="space-y-3">
        <div className="space-y-1">
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Working principle · Interactive simulation
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Autonomous multi-sensor inspection pass
          </h2>
        </div>
        <FlightSimulator
          dark={dark}
          faults={data.faults}
          telemetry={telemetry}
          streamStatus={streamStatus}
        />
      </section>

      {/* Quad-X Flight Working Principle */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Propulsion control · Quad-X mixing
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              How four rotors create every movement
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MANEUVERS) as ManeuverKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setManeuver(key)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  maneuver === key
                    ? 'bg-slate-900 dark:bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {MANEUVERS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1120] p-4 flex items-center justify-center">
            <svg viewBox="0 0 300 248" className="w-full max-w-[340px] h-auto" role="img" aria-label="Quad X rotor mixing diagram">
              <text x="150" y="20" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                FRONT (NOSE) ▲
              </text>
              <line x1="86" y1="68" x2="214" y2="184" stroke={dark ? '#334155' : '#94a3b8'} strokeWidth="8" strokeLinecap="round" />
              <line x1="214" y1="68" x2="86" y2="184" stroke={dark ? '#334155' : '#94a3b8'} strokeWidth="8" strokeLinecap="round" />
              <rect x="128" y="106" width="44" height="40" rx="6" fill="#0f172a" stroke="#0284c7" strokeWidth="1.5" />
              <text x="150" y="129" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                FC H7
              </text>
              {MOTOR_META.map((m, idx) => {
                const thr = mData.motors[idx];
                const fast = thr > 56;
                const slow = thr < 56;
                const ringColor = fast ? '#0284c7' : slow ? '#64748b' : dark ? '#94a3b8' : '#334155';
                const radius = 26 + (thr - 56) * 0.45;
                return (
                  <g key={m.id}>
                    <circle
                      cx={m.x}
                      cy={m.y}
                      r={radius}
                      fill={fast ? 'rgba(2,132,199,0.16)' : slow ? 'rgba(100,116,139,0.12)' : 'rgba(148,163,184,0.1)'}
                      stroke={ringColor}
                      strokeWidth={fast ? 3 : 2}
                      className="transition-all duration-300"
                    />
                    <text x={m.x} y={m.y - 4} textAnchor="middle" fill={dark ? '#ffffff' : '#0f172a'} fontSize="12" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
                      {m.id}
                    </text>
                    <text x={m.x} y={m.y + 9} textAnchor="middle" fill={ringColor} fontSize="9.5" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
                      {m.dir} · {thr}%
                    </text>
                  </g>
                );
              })}
              <text x="150" y="236" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                Blue = speeds up · Slate = reduces thrust
              </text>
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {mData.desc}
            </p>
            <div className="space-y-3">
              {MOTOR_META.map((m, idx) => {
                const thr = mData.motors[idx];
                const fast = thr > 56;
                return (
                  <div key={m.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-data">
                      <span className="text-slate-700 dark:text-slate-200 font-medium">
                        {m.id} · {m.pos} ({m.dir})
                      </span>
                      <span className={fast ? 'text-sky-700 dark:text-sky-400 font-semibold' : 'text-slate-500 dark:text-slate-400'}>
                        {thr}% throttle
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          fast ? 'bg-sky-600 dark:bg-sky-400' : 'bg-slate-500 dark:bg-slate-400'
                        }`}
                        style={{ width: `${thr}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs font-mono-data text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              Frame: Quad-X · Tilt limit: 25° · Yaw rate limit: 30 °/s
            </p>
          </div>
        </div>
      </section>

      {/* Interactive 3D Bridge Point Cloud */}
      <section className="space-y-3">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Interactive 3D structural point cloud
        </h2>
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a]">
          <PointCloudBridge dark={dark} faults={data.faults} />
        </div>
      </section>

      {/* Section Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectSection(2)}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          02 · Mission
        </button>
        <button
          type="button"
          onClick={() => onSelectSection(4)}
          className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          04 · Engineering
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
