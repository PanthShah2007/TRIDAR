import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  SlidersHorizontal,
  Thermometer,
  ZoomIn,
} from 'lucide-react';
import { downloadDefectRegisterCsv } from '../utils/reportExports';

export type InspectionSensor = 'rgb' | 'thermal' | 'lidar';
export type ChangeSeverity = 'Monitor' | 'Watch' | 'Action';

export interface StructuralChangePoint {
  id: string;
  xPct: number; // 0..100 inside photo frame
  yPct: number; // 0..100 inside photo frame
  zone: string;
  changeType: string;
  baseline: string;
  current: string;
  delta: string;
  sensor: 'RGB' | 'Thermal' | 'LiDAR';
  severity: ChangeSeverity;
  detail: string;
}

export interface StructureInspectionProfile {
  id: string;
  title: string;
  category: string;
  image: string;
  alt: string;
  standoff: string;
  gsd: string;
  scanPattern: 'raster' | 'vertical' | 'orbit';
  summary: string;
  deliverable: string;
  baselineLabel: string;
  currentLabel: string;
  changes: StructuralChangePoint[];
}

interface LiveStructureInspectorProps {
  structure: StructureInspectionProfile;
  structures: StructureInspectionProfile[];
  onSelectStructure: (item: StructureInspectionProfile) => void;
}

function buildWaypoints(pattern: 'raster' | 'vertical' | 'orbit'): Array<{ x: number; y: number }> {
  if (pattern === 'vertical') {
    return [
      { x: 24, y: 14 },
      { x: 24, y: 84 },
      { x: 42, y: 84 },
      { x: 42, y: 14 },
      { x: 60, y: 14 },
      { x: 60, y: 84 },
      { x: 78, y: 84 },
      { x: 78, y: 14 },
    ];
  }
  if (pattern === 'orbit') {
    return [
      { x: 18, y: 66 },
      { x: 26, y: 28 },
      { x: 46, y: 20 },
      { x: 68, y: 26 },
      { x: 82, y: 52 },
      { x: 70, y: 76 },
      { x: 44, y: 80 },
      { x: 22, y: 50 },
    ];
  }
  // horizontal raster pass (bridges, dams, flyovers, heritage viaducts)
  return [
    { x: 10, y: 24 },
    { x: 90, y: 24 },
    { x: 90, y: 48 },
    { x: 10, y: 48 },
    { x: 10, y: 72 },
    { x: 90, y: 72 },
  ];
}

function samplePath(pts: Array<{ x: number; y: number }>, t: number): { x: number; y: number; angle: number } {
  const clamped = Math.max(0, Math.min(1, t));
  if (pts.length < 2) return { x: 50, y: 50, angle: 0 };

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segLengths.push(len);
    total += len;
  }

  let dist = clamped * total;
  for (let i = 0; i < segLengths.length; i++) {
    const seg = segLengths[i];
    if (dist <= seg || i === segLengths.length - 1) {
      const u = seg > 0 ? Math.min(1, dist / seg) : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return {
        x: a.x + (b.x - a.x) * u,
        y: a.y + (b.y - a.y) * u,
        angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
      };
    }
    dist -= seg;
  }
  const last = pts[pts.length - 1];
  return { x: last.x, y: last.y, angle: 0 };
}

function computeRevealThreshold(
  pts: Array<{ x: number; y: number }>,
  cx: number,
  cy: number
): number {
  let bestT = 0.25;
  let bestDist = Number.POSITIVE_INFINITY;
  const steps = 120;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = samplePath(pts, t);
    const d = Math.hypot(p.x - cx, p.y - cy);
    if (d < bestDist) {
      bestDist = d;
      bestT = t;
    }
  }
  return Math.max(0.06, Math.min(0.95, bestT));
}

const SEVERITY_STYLE: Record<ChangeSeverity, { dot: string; text: string; ring: string; border: string }> = {
  Action: {
    dot: 'bg-rose-500',
    text: 'text-rose-700 dark:text-rose-300',
    ring: 'border-rose-400 bg-rose-500/20 text-rose-100',
    border: 'border-rose-500/40 bg-rose-500/[0.06]',
  },
  Watch: {
    dot: 'bg-amber-400',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'border-amber-300 bg-amber-400/20 text-amber-100',
    border: 'border-amber-400/40 bg-amber-400/[0.06]',
  },
  Monitor: {
    dot: 'bg-sky-400',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'border-sky-300 bg-sky-400/20 text-sky-100',
    border: 'border-sky-400/35 bg-sky-400/[0.06]',
  },
};

export const LiveStructureInspector: React.FC<LiveStructureInspectorProps> = ({
  structure,
  structures,
  onSelectStructure,
}) => {
  const [sensor, setSensor] = useState<InspectionSensor>('rgb');
  const [viewPass, setViewPass] = useState<'current' | 'baseline' | 'split'>('current');
  const [splitPct, setSplitPct] = useState<number>(50);
  const [playing, setPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [closeZoom, setCloseZoom] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0);
  const [selectedChangeId, setSelectedChangeId] = useState<string | null>(null);
  const [runNonce, setRunNonce] = useState<number>(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const waypoints = useMemo(() => buildWaypoints(structure.scanPattern), [structure.scanPattern]);

  const changeTriggers = useMemo(() => {
    return structure.changes
      .map((chg) => ({
        ...chg,
        triggerT: computeRevealThreshold(waypoints, chg.xPct, chg.yPct),
      }))
      .sort((a, b) => a.triggerT - b.triggerT);
  }, [structure, waypoints]);

  // Reset and auto-launch whenever user selects a new image
  useEffect(() => {
    setProgress(0);
    setSelectedChangeId(null);
    setViewPass('current');
    setPlaying(true);
    lastTsRef.current = null;
    setRunNonce((n) => n + 1);
  }, [structure.id]);

  // Smooth RAF flight sweep
  useEffect(() => {
    if (!playing || progress >= 1) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
      return;
    }

    const durationMs = speed === 2 ? 4800 : 8800;

    const tick = (now: number) => {
      if (lastTsRef.current === null) {
        lastTsRef.current = now;
      }
      const dt = Math.min(80, now - lastTsRef.current);
      lastTsRef.current = now;

      setProgress((prev) => {
        const next = Math.min(1, prev + dt / durationMs);
        if (next >= 1) {
          setPlaying(false);
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, speed, progress, runNonce]);

  const handleSelectPhoto = useCallback(
    (item: StructureInspectionProfile) => {
      onSelectStructure(item);
      if (item.id === structure.id) {
        setProgress(0);
        setSelectedChangeId(null);
        setViewPass('current');
        setPlaying(true);
        lastTsRef.current = null;
        setRunNonce((n) => n + 1);
      }
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
    [onSelectStructure, structure.id]
  );

  const handleRestart = () => {
    setProgress(0);
    setSelectedChangeId(null);
    setViewPass('current');
    setPlaying(true);
    lastTsRef.current = null;
    setRunNonce((n) => n + 1);
  };

  const handlePlayToggle = () => {
    if (progress >= 1) {
      handleRestart();
    } else {
      lastTsRef.current = null;
      setPlaying((p) => !p);
    }
  };

  const dronePos = useMemo(() => samplePath(waypoints, progress), [waypoints, progress]);

  const revealedChanges = useMemo(
    () => changeTriggers.filter((c) => progress >= c.triggerT),
    [changeTriggers, progress]
  );

  const focusedChange = useMemo(
    () =>
      changeTriggers.find((c) => c.id === selectedChangeId) ||
      revealedChanges[revealedChanges.length - 1] ||
      null,
    [changeTriggers, selectedChangeId, revealedChanges]
  );

  const fullPathD = useMemo(
    () => waypoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' '),
    [waypoints]
  );

  const flownPathD = useMemo(() => {
    const steps = 40;
    const parts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const p = samplePath(waypoints, (i / steps) * progress);
      parts.push(`${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    }
    return parts.join(' ');
  }, [waypoints, progress]);

  const pct = Math.round(progress * 100);
  const scanComplete = progress >= 0.999;

  return (
    <div className="space-y-6">
      {/* 6 clickable real structure selector thumbnails */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {structures.map((item) => {
          const active = item.id === structure.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectPhoto(item)}
              className={`group relative overflow-hidden rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? 'border-sky-500 dark:border-sky-400 ring-2 ring-sky-500/25 dark:ring-sky-400/25 shadow-lg shadow-sky-950/20'
                  : 'border-slate-200 dark:border-white/[0.08] opacity-80 hover:opacity-100 hover:border-slate-400 dark:hover:border-white/25'
              }`}
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <img
                  src={item.image}
                  alt={item.alt}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <span
                  className={`absolute top-2 right-2 h-2 w-2 rounded-full transition-colors ${
                    active ? 'bg-sky-400 shadow-[0_0_8px_#38bdf8]' : 'bg-white/40'
                  }`}
                />
                <p className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-semibold leading-tight text-white truncate">
                  {item.title.split(' & ')[0]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Live Inspection Stage + Real-time Change Detection Panel */}
      <div
        ref={stageRef}
        className="grid gap-6 lg:grid-cols-12 items-stretch scroll-mt-24"
      >
        {/* Left: Unobstructed Interactive Photo Stage + Controls BELOW */}
        <div className="lg:col-span-8 flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18]">
          {/* Photo stage — ZERO buttons overlaid on the structure */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950 select-none">
            <div
              className="relative h-full w-full transition-transform duration-300 ease-out"
              style={
                closeZoom && viewPass === 'current' && !scanComplete
                  ? {
                      transform: 'scale(1.22)',
                      transformOrigin: `${dronePos.x}% ${dronePos.y}%`,
                    }
                  : { transform: 'scale(1)', transformOrigin: '50% 50%' }
              }
            >
            <img
              src={structure.image}
              alt={structure.alt}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-all duration-500 ${
                viewPass === 'baseline'
                  ? 'grayscale-[35%] contrast-[0.94] brightness-[0.96]'
                  : sensor === 'thermal'
                  ? 'grayscale brightness-[0.42] contrast-[1.35]'
                  : sensor === 'lidar'
                  ? 'grayscale brightness-[0.34] contrast-[1.15]'
                  : ''
              }`}
            />

            {/* Radiometric Thermal Wash Layer */}
            {sensor === 'thermal' && viewPass === 'current' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at ${changeTriggers[0]?.xPct ?? 35}% ${
                    changeTriggers[0]?.yPct ?? 45
                  }%, rgba(253,224,71,0.85) 0%, rgba(249,115,22,0.62) 10%, rgba(185,28,28,0.34) 20%, transparent 32%),
                  radial-gradient(circle at ${changeTriggers[1]?.xPct ?? 65}% ${
                    changeTriggers[1]?.yPct ?? 55
                  }%, rgba(251,146,60,0.82) 0%, rgba(220,38,38,0.52) 11%, rgba(109,40,217,0.3) 22%, transparent 34%),
                  linear-gradient(125deg, rgba(30,27,75,0.65) 0%, rgba(88,28,135,0.45) 55%, rgba(15,23,42,0.6) 100%)`,
                }}
              />
            )}

            {/* LiDAR Point Grid & Depth Sweep Layer */}
            {sensor === 'lidar' && viewPass === 'current' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(56,189,248,0.58) 1px, transparent 1px), linear-gradient(to right, rgba(56,189,248,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.09) 1px, transparent 1px)',
                  backgroundSize: '18px 18px, 54px 54px, 54px 54px',
                  boxShadow: 'inset 0 0 80px rgba(2,6,23,0.72)',
                }}
              />
            )}

            {/* Baseline comparison tint label */}
            {viewPass === 'baseline' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-slate-950/20"
              />
            )}

            {/* Draggable Before-vs-After Split Comparison Overlay */}
            {viewPass === 'split' && (
              <div className="absolute inset-0 z-30 select-none">
                {/* Left clipped Baseline photo */}
                <div
                  className="absolute inset-0 overflow-hidden pointer-events-none"
                  style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                >
                  <img
                    src={structure.image}
                    alt={`${structure.baselineLabel} reference`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover grayscale-[70%] contrast-[0.92] brightness-[0.92]"
                  />
                  <span className="absolute top-3 left-3 rounded-md bg-slate-950/80 border border-white/20 px-2.5 py-1 font-mono-data text-[10px] font-semibold uppercase tracking-wider text-slate-200">
                    {structure.baselineLabel} (Prev)
                  </span>
                </div>
                <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-slate-950/80 border border-sky-400/50 px-2.5 py-1 font-mono-data text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                  {structure.currentLabel} ({sensor.toUpperCase()})
                </span>
                {/* Vertical divider line & handle */}
                <div
                  aria-hidden="true"
                  style={{ left: `${splitPct}%` }}
                  className="pointer-events-none absolute inset-y-0 -translate-x-1/2 w-[2px] bg-sky-400 shadow-[0_0_12px_#38bdf8]"
                >
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-sky-300 bg-slate-950/90 text-sky-300 shadow-lg">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                  </div>
                </div>
                {/* Accessible range slider spanning entire stage */}
                <input
                  type="range"
                  min={8}
                  max={92}
                  value={splitPct}
                  onChange={(e) => setSplitPct(Number(e.target.value))}
                  aria-label="Drag to compare baseline and current inspection"
                  className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
                />
              </div>
            )}

            {/* SVG Flight Path, Sensor Fan & Drone Reticle */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {/* Planned flight corridor */}
              <path
                d={fullPathD}
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="0.35"
                strokeDasharray="1.2 1.2"
              />
              {/* Completed flight corridor */}
              <path
                d={flownPathD}
                fill="none"
                stroke={
                  sensor === 'thermal'
                    ? '#fb923c'
                    : sensor === 'lidar'
                    ? '#38bdf8'
                    : '#e0f2fe'
                }
                strokeWidth="0.55"
                strokeLinecap="round"
              />

              {/* Live sweeping sensor footprint cone */}
              {!scanComplete && viewPass === 'current' && (
                <ellipse
                  cx={dronePos.x}
                  cy={dronePos.y}
                  rx={sensor === 'lidar' ? 11 : 8.5}
                  ry={sensor === 'lidar' ? 13 : 10}
                  fill={
                    sensor === 'thermal'
                      ? 'rgba(251,146,60,0.16)'
                      : 'rgba(56,189,248,0.18)'
                  }
                  stroke={
                    sensor === 'thermal'
                      ? 'rgba(253,186,116,0.7)'
                      : 'rgba(125,211,252,0.75)'
                  }
                  strokeWidth="0.35"
                  strokeDasharray={sensor === 'rgb' ? 'none' : '1.4 1'}
                />
              )}
            </svg>

            {/* Detected Change Markers on Structure */}
            {viewPass === 'current' &&
              revealedChanges.map((chg) => {
                const isFocused = focusedChange?.id === chg.id;
                const sev = SEVERITY_STYLE[chg.severity];
                return (
                  <button
                    key={chg.id}
                    type="button"
                    onClick={() => setSelectedChangeId(chg.id)}
                    style={{ left: `${chg.xPct}%`, top: `${chg.yPct}%` }}
                    title={`${chg.id} · ${chg.changeType} (${chg.delta})`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform cursor-pointer group ${
                      isFocused ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono-data text-[10px] font-bold backdrop-blur-sm shadow-lg ${sev.ring} ${
                        isFocused ? 'ring-4 ring-white/25' : ''
                      }`}
                    >
                      {chg.id}
                    </span>
                  </button>
                );
              })}

            {/* Moving TRIDAR Quadcopter Icon */}
            {viewPass === 'current' && (
              <div
                aria-hidden="true"
                style={{
                  left: `${dronePos.x}%`,
                  top: `${dronePos.y}%`,
                  transform: `translate(-50%, -50%)`,
                }}
                className="pointer-events-none absolute z-30 transition-[opacity] duration-300"
              >
                <div className="relative flex items-center justify-center">
                  <svg
                    width="34"
                    height="34"
                    viewBox="0 0 34 34"
                    fill="none"
                    style={{ transform: `rotate(${dronePos.angle}deg)` }}
                    className="drop-shadow-[0_4px_12px_rgba(2,6,23,0.9)]"
                  >
                    {/* X arms */}
                    <line x1="6" y1="6" x2="28" y2="28" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
                    <line x1="28" y1="6" x2="6" y2="28" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
                    {/* 4 rotor guards */}
                    <circle cx="6.5" cy="6.5" r="4.5" stroke="#38bdf8" strokeWidth="1.3" fill="rgba(15,23,42,0.55)" />
                    <circle cx="27.5" cy="6.5" r="4.5" stroke="#38bdf8" strokeWidth="1.3" fill="rgba(15,23,42,0.55)" />
                    <circle cx="6.5" cy="27.5" r="4.5" stroke="#38bdf8" strokeWidth="1.3" fill="rgba(15,23,42,0.55)" />
                    <circle cx="27.5" cy="27.5" r="4.5" stroke="#38bdf8" strokeWidth="1.3" fill="rgba(15,23,42,0.55)" />
                    {/* Center fuselage */}
                    <rect x="12.5" y="13.5" width="9" height="7" rx="2" fill="#0f172a" stroke="#f8fafc" strokeWidth="1.2" />
                    <circle cx="19.2" cy="17" r="1.4" fill="#38bdf8" />
                  </svg>
                </div>
              </div>
            )}

            {/* Slim bottom progress edge only */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/15">
              <div
                className={`h-full transition-[width] duration-75 ${
                  sensor === 'thermal' ? 'bg-amber-400' : 'bg-sky-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            </div>
          </div>

          {/* Controls cleanly BELOW the structure image */}
          <div className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0b1120] px-4 sm:px-5 py-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Flight playback */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 px-3.5 py-2 text-xs font-semibold text-white dark:text-slate-950 transition-colors cursor-pointer"
                >
                  {playing && !scanComplete ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      {scanComplete ? 'Inspect again' : 'Resume scan'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  title="Restart drone pass"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-white/15 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                  className="rounded-lg border border-slate-300 dark:border-white/15 px-2.5 py-2 font-mono-data text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
                >
                  {speed}×
                </button>
                <button
                  type="button"
                  onClick={() => setCloseZoom((z) => !z)}
                  title="Toggle close-up drone camera follow"
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    closeZoom
                      ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                  Near-field
                </button>
              </div>

              {/* Sensor view switcher */}
              <div
                className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] p-1"
                role="group"
                aria-label="Inspection sensor layer"
              >
                {([
                  ['rgb', 'RGB', Eye],
                  ['thermal', 'Thermal', Thermometer],
                  ['lidar', 'LiDAR', Layers],
                ] as const).map(([key, label, Icon]) => {
                  const active = sensor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSensor(key)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Baseline vs Current vs Split Slider toggle */}
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-white/[0.06] p-1">
                <button
                  type="button"
                  onClick={() => setViewPass('baseline')}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    viewPass === 'baseline'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {structure.baselineLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setViewPass('current')}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    viewPass === 'current'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {structure.currentLabel}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewPass('split');
                    setPlaying(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    viewPass === 'split'
                      ? 'bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  Split
                </button>
              </div>
            </div>

            {/* Quiet flight metadata row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.06] font-mono-data text-[11px] text-slate-600 dark:text-slate-400">
              <span>
                {structure.category} · {structure.standoff} · {structure.gsd}
              </span>
              <span className={scanComplete ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-sky-700 dark:text-sky-300 font-semibold'}>
                {scanComplete
                  ? `Pass complete · ${revealedChanges.length} changes flagged`
                  : `Inspecting · ${pct}% · ${revealedChanges.length}/${changeTriggers.length} detected`}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Live Baseline-vs-Current Change Log */}
        <div className="lg:col-span-4 flex flex-col rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] overflow-hidden">
          <div className="border-b border-slate-200 dark:border-white/[0.08] px-5 py-4 space-y-3">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono-data text-[11px] uppercase tracking-wider text-sky-700 dark:text-sky-400 font-semibold">
                  <ScanLine className="h-3.5 w-3.5" />
                  Live change detection
                </span>
                <span className="font-mono-data text-[11px] text-slate-500 dark:text-slate-400">
                  2.5× probe
                </span>
              </div>
              <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                {structure.title}
              </h3>
            </div>

            {/* Live 2.5× Close-Up Optical Probe tracking directly beneath the drone */}
            <div className="relative h-28 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-950">
              <div
                aria-hidden="true"
                className="h-full w-full transition-[background-position] duration-75"
                style={{
                  backgroundImage: `url(${structure.image})`,
                  backgroundSize: '280% 280%',
                  backgroundPosition: `${(focusedChange && scanComplete ? focusedChange.xPct : dronePos.x).toFixed(1)}% ${(focusedChange && scanComplete ? focusedChange.yPct : dronePos.y).toFixed(1)}%`,
                  filter:
                    sensor === 'thermal'
                      ? 'grayscale(1) contrast(1.4) sepia(1) hue-rotate(-30deg) saturate(4)'
                      : sensor === 'lidar'
                      ? 'grayscale(1) brightness(0.65) contrast(1.35) sepia(0.5) hue-rotate(165deg) saturate(3)'
                      : 'contrast(1.08)',
                }}
              />
              {/* Precision cross-hair reticle */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-8 w-8 rounded-full border border-sky-400/90 shadow-[0_0_12px_rgba(56,189,248,0.45)] flex items-center justify-center">
                  <div className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-slate-950/75 px-2.5 py-1 font-mono-data text-[10px] text-slate-200">
                <span>{scanComplete && focusedChange ? `Focus ${focusedChange.id}` : `Close-up ${dronePos.x.toFixed(0)}%, ${dronePos.y.toFixed(0)}%`}</span>
                <span className="text-sky-300">{sensor.toUpperCase()} · 4.0 m · 0.39 mm/px</span>
              </div>
            </div>
          </div>

          <div className="flex-1 divide-y divide-slate-100 dark:divide-white/[0.06] overflow-y-auto max-h-[380px]">
            {changeTriggers.map((chg) => {
              const detected = progress >= chg.triggerT;
              const isFocused = focusedChange?.id === chg.id && detected;
              const sev = SEVERITY_STYLE[chg.severity];

              if (!detected) {
                return (
                  <div
                    key={chg.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 opacity-45"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 dark:border-white/15 font-mono-data text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        {chg.id}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        Awaiting drone pass over {chg.zone.toLowerCase()}…
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <button
                  key={chg.id}
                  type="button"
                  onClick={() => {
                    setViewPass('current');
                    setSelectedChangeId(chg.id);
                  }}
                  className={`w-full px-5 py-3.5 text-left transition-colors cursor-pointer ${
                    isFocused
                      ? sev.border
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${sev.dot}`} />
                      <span className="font-mono-data text-[11px] font-bold text-slate-900 dark:text-white">
                        {chg.id}
                      </span>
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {chg.changeType}
                      </span>
                    </div>
                    <span className={`font-mono-data text-[10px] font-semibold shrink-0 ${sev.text}`}>
                      {chg.severity}
                    </span>
                  </div>

                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {chg.zone} · {chg.sensor}
                  </p>

                  <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-slate-100/90 dark:bg-white/[0.04] px-2.5 py-2 font-mono-data text-[10px]">
                    <div>
                      <span className="block text-slate-500 dark:text-slate-500">Prev</span>
                      <span className="text-slate-700 dark:text-slate-300 font-medium">{chg.baseline}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-500">Now</span>
                      <span className="text-slate-900 dark:text-white font-semibold">{chg.current}</span>
                    </div>
                    <div>
                      <span className="block text-slate-500 dark:text-slate-500">Change</span>
                      <span className={`font-bold ${sev.text}`}>{chg.delta}</span>
                    </div>
                  </div>

                  {isFocused && (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                      {chg.detail}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0b1120] px-5 py-3.5 space-y-2.5 text-[11px] text-slate-600 dark:text-slate-400">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-slate-900 dark:text-slate-200 font-semibold">Output:</strong>{' '}
                {structure.deliverable}.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                downloadDefectRegisterCsv(
                  `tridar-defects-${structure.id}.csv`,
                  structure.changes.map((c) => ({
                    id: c.id,
                    structure: structure.title,
                    zone: c.zone,
                    changeType: c.changeType,
                    baseline: c.baseline,
                    current: c.current,
                    delta: c.delta,
                    sensor: c.sensor,
                    severity: c.severity,
                    detail: c.detail,
                  }))
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.09] px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              Export Defect Register (CSV)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
