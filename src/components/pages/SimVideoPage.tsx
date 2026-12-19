import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import type { DemoVideo, FaultDef, TelemetrySample } from '../../types';
import { FlightSimulator } from '../FlightSimulator';
import { PointCloudBridge } from '../PointCloudBridge';

interface SimVideoPageProps {
  dark: boolean;
  videos: DemoVideo[];
  faults: FaultDef[];
  telemetry: TelemetrySample | null;
  streamStatus: 'live' | 'local';
  onSelectDoor: (num: number) => void;
}

type ManeuverKey = 'hover' | 'climb' | 'pitch' | 'roll' | 'yaw';

interface ManeuverDef {
  label: string;
  desc: string;
  // Relative % throttle for [M1 Front-Right CCW, M2 Back-Left CCW, M3 Front-Left CW, M4 Back-Right CW]
  motors: [number, number, number, number];
}

const MANEUVERS: Record<ManeuverKey, ManeuverDef> = {
  hover: {
    label: 'Hover (4.30 kg)',
    desc: 'All four MN4014 330KV motors spin at ~4,400 rpm (56% thrust, 1,075 g each) to hold 42 N weight.',
    motors: [56, 56, 56, 56],
  },
  climb: {
    label: 'Climb',
    desc: 'All four motors speed up together so total upward thrust exceeds weight and the X650 rises.',
    motors: [74, 74, 74, 74],
  },
  pitch: {
    label: 'Pitch forward',
    desc: 'Back motors (M2, M4) speed up while front motors (M1, M3) slow down — nose drops and drone slides forward.',
    motors: [44, 68, 44, 68],
  },
  roll: {
    label: 'Roll right',
    desc: 'Left motors (M2, M3) speed up while right motors (M1, M4) slow down — left side lifts to drift right.',
    motors: [44, 68, 68, 44],
  },
  yaw: {
    label: 'Yaw right (CW)',
    desc: 'CCW motors (M1, M2) speed up and CW motors (M3, M4) slow — torque reaction turns the nose clockwise. Capped at 30 °/s to protect thrust margin.',
    motors: [67, 67, 45, 45],
  },
};

const MOTOR_META = [
  { id: 'M1', pos: 'Front right', dir: 'CCW', x: 214, y: 68 },
  { id: 'M2', pos: 'Back left', dir: 'CCW', x: 86, y: 184 },
  { id: 'M3', pos: 'Front left', dir: 'CW', x: 86, y: 68 },
  { id: 'M4', pos: 'Back right', dir: 'CW', x: 214, y: 184 },
];

export const SimVideoPage: React.FC<SimVideoPageProps> = ({
  dark,
  videos,
  faults,
  telemetry,
  streamStatus,
  onSelectDoor,
}) => {
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [viewMode, setViewMode] = useState<'both' | 'flight' | 'cloud'>('both');
  const [maneuver, setManeuver] = useState<ManeuverKey>('hover');
  const activeVideo = videos[activeVideoIdx] || videos[0];
  const mData = MANEUVERS[maneuver];

  return (
    <div className="page-enter space-y-10 pb-8">
      {/* Opening hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            Door 02 · Flying, Quad-X physics &amp; real video
          </p>
          <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
            See the flight pass, test the 4 motors, and watch real bridge footage.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Toggle individual sensors off during the flying animation, explore ArduPilot Quad-X motor mixing from Chapter 2 of our Build Guide, spin the 3D point cloud, and play real bridge inspection videos.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 p-1">
          {([
            ['both', 'Show both'],
            ['flight', 'Flying only'],
            ['cloud', '3D structure'],
          ] as ['both' | 'flight' | 'cloud', string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setViewMode(key)}
              className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Flying animation + live telemetry */}
      {(viewMode === 'both' || viewMode === 'flight') && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            01. Autonomous bridge flight animation (ArduCopter 4.7)
          </h2>
          <FlightSimulator
            dark={dark}
            faults={faults}
            telemetry={telemetry}
            streamStatus={streamStatus}
          />
        </section>
      )}

      {/* NEW: Interactive Quad-X Motor Physics Mini-Lab (Build Guide Ch. 2) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
              Interactive physics lab · Build Guide Fig. 2.3 &amp; 2.4
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              02. How four motors create every movement (Quad-X)
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MANEUVERS) as ManeuverKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setManeuver(key)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  maneuver === key
                    ? 'bg-[#ff5c1b] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {MANEUVERS[key].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-center">
          {/* Top-down SVG Quad-X diagram */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070a10] p-4 flex items-center justify-center">
            <svg viewBox="0 0 300 248" className="w-full max-w-[340px] h-auto" role="img" aria-label="ArduPilot Quad X motor numbering diagram">
              {/* Nose arrow */}
              <text x="150" y="20" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                FRONT (NOSE) ▲
              </text>
              {/* X-frame arms */}
              <line x1="86" y1="68" x2="214" y2="184" stroke={dark ? '#334155' : '#94a3b8'} strokeWidth="8" strokeLinecap="round" />
              <line x1="214" y1="68" x2="86" y2="184" stroke={dark ? '#334155' : '#94a3b8'} strokeWidth="8" strokeLinecap="round" />
              {/* Center Pixhawk plate */}
              <rect x="128" y="106" width="44" height="40" rx="6" fill={dark ? '#0f172a' : '#1e293b'} stroke="#ff5c1b" strokeWidth="1.5" />
              <text x="150" y="129" textAnchor="middle" fill="#f8fafc" fontSize="9" fontFamily="IBM Plex Mono, monospace">
                6C MINI
              </text>
              {/* 4 Motors */}
              {MOTOR_META.map((m, idx) => {
                const thr = mData.motors[idx];
                const fast = thr > 56;
                const slow = thr < 56;
                const ringColor = fast ? '#ff5c1b' : slow ? '#38bdf8' : dark ? '#94a3b8' : '#475569';
                const radius = 26 + (thr - 56) * 0.45;
                return (
                  <g key={m.id}>
                    <circle
                      cx={m.x}
                      cy={m.y}
                      r={radius}
                      fill={fast ? 'rgba(255,92,27,0.16)' : slow ? 'rgba(56,189,248,0.14)' : 'rgba(148,163,184,0.1)'}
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
                Orange = speeds up · Cyan = slows down
              </text>
            </svg>
          </div>

          {/* Thrust bars + explanation */}
          <div className="lg:col-span-6 space-y-4">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {mData.desc}
            </p>
            <div className="space-y-3">
              {MOTOR_META.map((m, idx) => {
                const thr = mData.motors[idx];
                const fast = thr > 56;
                const slow = thr < 56;
                return (
                  <div key={m.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-data">
                      <span className="text-slate-700 dark:text-slate-200 font-medium">
                        {m.id} · {m.pos} ({m.dir})
                      </span>
                      <span className={fast ? 'text-[#ff5c1b] font-semibold' : slow ? 'text-sky-500 font-semibold' : 'text-slate-500 dark:text-slate-400'}>
                        {thr}% thrust
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          fast ? 'bg-[#ff5c1b]' : slow ? 'bg-sky-400' : 'bg-slate-500 dark:bg-slate-400'
                        }`}
                        style={{ width: `${thr}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="text-xs font-mono-data text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              FRAME_CLASS=1 · FRAME_TYPE=1 · ATC_ANGLE_MAX=25° · ATC_RATE_Y_MAX=30 °/s
            </p>
          </div>
        </div>
      </section>

      {/* 3D Structure point-cloud animation */}
      {(viewMode === 'both' || viewMode === 'cloud') && (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            03. Interactive 3D bridge structure scan
          </h2>
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f17]">
            <PointCloudBridge dark={dark} faults={faults} />
          </div>
        </section>
      )}

      {/* Real field inspection video switcher */}
      {activeVideo && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              04. Real-world bridge inspection demo video
            </h2>
            <a
              href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#ea580c] dark:text-[#ff5c1b] hover:underline whitespace-nowrap"
            >
              Watch directly on YouTube <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f17]">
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
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {activeVideo.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {activeVideo.summary}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(1)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Door 01
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(3)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Next door: Parts, variants &amp; wiring
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
