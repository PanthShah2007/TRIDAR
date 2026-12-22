import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Compass,
  Cpu,
  Play,
  Radio,
  ShieldAlert,
  Square,
  Wind,
  Zap,
} from 'lucide-react';

type FlightMode = 'STABILIZE' | 'ALT_HOLD' | 'LOITER' | 'AUTO' | 'RTL';
type FaultScenario = 'nominal' | 'gust' | 'gps_glitch' | 'low_batt';

interface ArchNode {
  id: string;
  tier: 'Ground & Safety' | 'ArduCopter 4.7 Core' | 'Companion & Sensors';
  title: string;
  short: string;
  link: string;
  detail: string;
  metrics: string[];
}

const ARCH_NODES: ArchNode[] = [
  {
    id: 'gcs',
    tier: 'Ground & Safety',
    title: 'Ground Control Station',
    short: 'Mission Planner / QGC',
    link: 'Telemetry · Geofence',
    detail:
      'Plans autonomous lawnmower/orbital inspection passes, monitors live attitude and battery reserve, and enforces the 100 m radius / 30 m ceiling geofence.',
    metrics: ['100 m horizontal fence', '30 m altitude ceiling', 'Live RTL abort switch'],
  },
  {
    id: 'rc',
    tier: 'Ground & Safety',
    title: '2.4 GHz ELRS RC Link',
    short: 'Manual override link',
    link: 'Diversity · Failsafe',
    detail:
      'Low-latency safety-pilot radio link allowing instant takeover from AUTO to LOITER/STABILIZE. Loss of RC triggers automatic Return-to-Launch.',
    metrics: ['Dual-antenna diversity', 'RC-loss RTL failsafe', 'Mode switch channel'],
  },
  {
    id: 'imu',
    tier: 'ArduCopter 4.7 Core',
    title: 'Dual IMU & Harmonic Notch',
    short: '400 Hz attitude sensing',
    link: 'Dynamic ~73 Hz notch',
    detail:
      'Reads two independent gyro/accelerometer pairs inside the Pixhawk 6C Mini while attenuating propeller and motor harmonics (~73 Hz) before control loops.',
    metrics: ['Dual-IMU failover', 'Notch centered ~73 Hz', 'Vib RMS monitoring'],
  },
  {
    id: 'ekf3',
    tier: 'ArduCopter 4.7 Core',
    title: 'EKF3 State Estimator',
    short: '24-state navigation filter',
    link: 'IMU + Baro + M10 GNSS',
    detail:
      'Fuses inertial sensors, barometer, external compass, and u-blox M10 GNSS fixes to estimate 3D position, velocity, heading, and wind drift robustly.',
    metrics: ['Dual-lane EKF3', 'Heading within 0.4°', 'GPS variance gating'],
  },
  {
    id: 'pid',
    tier: 'ArduCopter 4.7 Core',
    title: 'Cascaded PID & Mixer',
    short: 'Position → Attitude → Rate',
    link: 'Quad-X 45A ESC PWM',
    detail:
      'Translates waypoint or pilot commands into precise roll, pitch, yaw, and throttle outputs mixed across four MN4014 330KV brushless motors.',
    metrics: ['1.79× thrust margin', '22.4 A hover baseline', '4× 45A ESCs'],
  },
  {
    id: 'companion',
    tier: 'Companion & Sensors',
    title: 'ROS 2 Jazzy Companion',
    short: 'Ubuntu 24.04 + NVMe',
    link: 'MAVLink 2 · 921,600 baud',
    detail:
      'Receives GPS time pulses over MAVLink 2, disciplines its local clock in software, and records all three sensor streams cleanly onto a 256 GB NVMe SSD.',
    metrics: ['≤ 1 ms software sync', '256 GB NVMe logging', 'Isolated 5 V 5 A rail'],
  },
  {
    id: 'payload',
    tier: 'Companion & Sensors',
    title: 'Tri-Sensor Payload Head',
    short: 'LiDAR + RGB + Thermal',
    link: 'Eth · CSI-2 · USB 3',
    detail:
      'Captures synchronized 64,000 pts/s solid-state LiDAR, 12.3 MP IMX477 optical imagery (0.58 mm/px at 6 m), and radiometric LWIR thermal frames.',
    metrics: ['0.70 kg head mass', '64k pts/s · ±2 cm', '±0.03 °C thermal'],
  },
];

const FLIGHT_MODES: FlightMode[] = ['STABILIZE', 'ALT_HOLD', 'LOITER', 'AUTO', 'RTL'];

const MODE_NOTES: Record<FlightMode, string> = {
  STABILIZE: 'Pilot directly commands lean angles and throttle; EKF3 keeps attitude level.',
  ALT_HOLD: 'Barometer + accelerometer hold constant altitude while scanning a pier face.',
  LOITER: 'GNSS + EKF3 lock horizontal position and altitude for tight crack photography.',
  AUTO: 'Executes programmed waypoint pass across structure faces at constant stand-off.',
  RTL: 'Climbs to safe clearance, navigates home, and executes controlled descent.',
};

interface LogEntry {
  id: number;
  ts: string;
  level: 'INFO' | 'SYNC' | 'WARN';
  msg: string;
}

function nowStamp(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export const ArduPilotDemo: React.FC = () => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('ekf3');
  const [armed, setArmed] = useState<boolean>(true);
  const [mode, setMode] = useState<FlightMode>('AUTO');
  const [scenario, setScenario] = useState<FaultScenario>('nominal');

  const [telemetry, setTelemetry] = useState({
    roll: 0,
    pitch: 0,
    yaw: 118,
    alt: 12.4,
    speed: 1.6,
    battPct: 78,
    currentA: 22.4,
    ekfHealth: 98,
    sats: 19,
    vibBefore: 16.4,
    vibAfter: 2.8,
    syncMs: 0.42,
    motors: [1520, 1518, 1524, 1522],
    tick: 0,
  });

  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, ts: nowStamp(), level: 'INFO', msg: 'ArduCopter 4.7 initialized · Dual IMU healthy' },
    { id: 2, ts: nowStamp(), level: 'SYNC', msg: 'MAVLink GPS epoch locked · clock residual 0.42 ms' },
    { id: 3, ts: nowStamp(), level: 'INFO', msg: 'AUTO mission active · stand-off 4.0 m · 10 fps RGB + LiDAR' },
  ]);

  const logIdRef = useRef(4);
  const addLog = (level: LogEntry['level'], msg: string) => {
    setLogs((prev) => [{ id: logIdRef.current++, ts: nowStamp(), level, msg }, ...prev].slice(0, 6));
  };

  const handleModeChange = (next: FlightMode) => {
    setMode(next);
    addLog('INFO', `Mode switched -> ${next} (${next === 'RTL' ? 'climbing to return height' : 'EKF3 nominal'})`);
  };

  const handleScenario = (next: FaultScenario) => {
    setScenario(next);
    if (next === 'gust') {
      addLog('WARN', 'Crosswind gust 7.2 m/s · PID correcting attitude & motor PWM');
    } else if (next === 'gps_glitch') {
      addLog('WARN', 'GNSS multipath near pier · EKF3 relying on IMU/LiDAR odometry');
    } else if (next === 'low_batt') {
      setMode('RTL');
      addLog('WARN', 'Battery hit 40% reserve · ArduPilot auto-triggered RTL failsafe');
    } else {
      addLog('SYNC', 'Nominal conditions restored · sync residual <= 0.6 ms');
    }
  };

  const handleArmToggle = () => {
    setArmed((prev) => {
      const next = !prev;
      addLog(next ? 'INFO' : 'WARN', next ? 'Motors ARMED · pre-arm safety checks passed' : 'Motors DISARMED · bench safe state');
      return next;
    });
  };

  // Real-time simulated ArduCopter loop
  useEffect(() => {
    const start = performance.now();
    const id = window.setInterval(() => {
      const s = (performance.now() - start) / 1000;
      const isGust = scenario === 'gust' && armed;
      const isGlitch = scenario === 'gps_glitch';
      const isLowBatt = scenario === 'low_batt';

      const targetRoll = !armed
        ? 0
        : isGust
        ? Math.sin(s * 2.8) * 11 + Math.cos(s * 4.5) * 3.5
        : mode === 'AUTO'
        ? Math.sin(s * 0.9) * 3.6
        : mode === 'RTL'
        ? Math.sin(s * 0.6) * 4.2
        : Math.sin(s * 0.7) * 1.4;

      const targetPitch = !armed
        ? 0
        : isGust
        ? Math.cos(s * 2.2) * 8.5
        : mode === 'AUTO'
        ? -4.8 + Math.sin(s * 1.1) * 1.2
        : mode === 'RTL'
        ? -7.5 + Math.cos(s * 0.8) * 0.9
        : Math.sin(s * 0.5) * 1.1;

      const yaw = (118 + Math.sin(s * 0.25) * (mode === 'AUTO' ? 18 : 6) + 360) % 360;
      const alt = !armed
        ? 0
        : mode === 'RTL'
        ? 18.0 + Math.sin(s * 0.7) * 0.15
        : 12.4 + Math.sin(s * 0.8) * 0.25;
      const speed = !armed ? 0 : mode === 'LOITER' ? 0.1 : mode === 'RTL' ? 3.2 : mode === 'AUTO' ? 1.6 : 0.4;
      const battPct = isLowBatt ? 39 : Math.max(42, 78 - Math.floor((s % 120) / 12));
      const basePwm = armed ? (mode === 'RTL' ? 1565 : isGust ? 1590 : 1520) : 1000;
      const rollDelta = targetRoll * 4.5;
      const pitchDelta = targetPitch * 4.2;

      setTelemetry((prev) => ({
        roll: Number(targetRoll.toFixed(1)),
        pitch: Number(targetPitch.toFixed(1)),
        yaw: Math.round(yaw),
        alt: Number(alt.toFixed(1)),
        speed: Number(speed.toFixed(1)),
        battPct,
        currentA: armed ? Number((isGust ? 28.6 : mode === 'RTL' ? 26.2 : 22.4 + Math.sin(s * 1.4) * 0.6).toFixed(1)) : 0.8,
        ekfHealth: isGlitch ? 74 : isGust ? 91 : 98,
        sats: isGlitch ? 8 : 19 + Math.round(Math.sin(s * 0.4)),
        vibBefore: armed ? Number((isGust ? 22.8 : 16.4 + Math.sin(s * 2.1) * 1.6).toFixed(1)) : 0.4,
        vibAfter: armed ? Number((isGust ? 4.3 : 2.8 + Math.cos(s * 1.8) * 0.4).toFixed(1)) : 0.2,
        syncMs: Number((isGlitch ? 0.86 : 0.42 + Math.abs(Math.sin(s * 1.3)) * 0.22).toFixed(2)),
        motors: [
          Math.round(basePwm + rollDelta + pitchDelta),
          Math.round(basePwm - rollDelta + pitchDelta),
          Math.round(basePwm - rollDelta - pitchDelta),
          Math.round(basePwm + rollDelta - pitchDelta),
        ],
        tick: prev.tick + 1,
      }));
    }, 140);
    return () => window.clearInterval(id);
  }, [armed, mode, scenario]);

  const selectedNode = ARCH_NODES.find((n) => n.id === selectedNodeId) || ARCH_NODES[0];
  const tiers: ArchNode['tier'][] = ['Ground & Safety', 'ArduCopter 4.7 Core', 'Companion & Sensors'];
  const pulseStage = telemetry.tick % 4; // 0 GPS, 1 LiDAR, 2 RGB, 3 Thermal

  return (
    <div className="space-y-8">
      {/* PART A: Interactive ArduPilot System Structure */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              System topology · Click any block to inspect
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              ArduPilot 4.7 flight &amp; sensing architecture
            </h2>
          </div>
          <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
            Safety-critical control isolated on Pixhawk H7
          </span>
        </div>

        {/* 3-Tier Visual Block Diagram */}
        <div className="grid gap-5 lg:grid-cols-3">
          {tiers.map((tier, tIdx) => {
            const nodes = ARCH_NODES.filter((n) => n.tier === tier);
            return (
              <div
                key={tier}
                className="relative flex flex-col gap-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0c1322] p-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-white/[0.07]">
                  <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    0{tIdx + 1} · {tier}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
                </div>

                {nodes.map((node) => {
                  const active = node.id === selectedNodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`w-full rounded-xl border p-4 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-sky-600 dark:border-sky-400 bg-sky-50 dark:bg-sky-500/[0.12] shadow-sm'
                          : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080d18] hover:border-slate-400 dark:hover:border-white/25'
                      }`}
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {node.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {node.short}
                      </p>
                      <p className="mt-2 font-mono-data text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                        {node.link}
                      </p>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Selected Node Technical Detail Bar */}
        <div className="rounded-xl border border-slate-200 dark:border-white/[0.09] bg-[#060a14] text-slate-100 p-5 sm:p-6 grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 space-y-1.5">
            <p className="font-mono-data text-[11px] uppercase tracking-wider text-sky-400">
              {selectedNode.tier} · {selectedNode.link}
            </p>
            <h3 className="text-lg font-bold text-white">{selectedNode.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{selectedNode.detail}</p>
          </div>
          <div className="lg:col-span-4 space-y-2 border-t lg:border-t-0 lg:border-l border-white/[0.09] pt-4 lg:pt-0 lg:pl-5">
            {selectedNode.metrics.map((m) => (
              <div key={m} className="flex items-center gap-2 font-mono-data text-xs text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                <span>{m}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PART B: Live Interactive ArduPilot Flight & Sensing Demo */}
      <section className="rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] overflow-hidden">
        <div className="border-b border-slate-200 dark:border-white/[0.08] px-6 py-5 sm:px-8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 font-mono-data text-[11px] uppercase tracking-wider font-semibold text-sky-700 dark:text-sky-400">
              <Radio className="h-3.5 w-3.5" />
              Interactive flight-controller demo · Simulated telemetry
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Live ArduPilot sensing &amp; failsafe simulator
            </h2>
          </div>

          <button
            type="button"
            onClick={handleArmToggle}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              armed
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            {armed ? <Square className="h-3.5 w-3.5 fill-current" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {armed ? 'ARMED · Click to Disarm' : 'DISARMED · Click to Arm'}
          </button>
        </div>

        {/* Instrument Grid */}
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-12 bg-slate-50/70 dark:bg-[#05080f]">
          {/* Artificial Horizon / Attitude Display */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-[#060a14] p-5 text-white">
            <div className="flex items-center justify-between font-mono-data text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-sky-400 font-semibold">
                <Compass className="h-3.5 w-3.5" />
                {mode}
              </span>
              <span>HDG {String(telemetry.yaw).padStart(3, '0')}°</span>
            </div>

            {/* Clean SVG Artificial Horizon */}
            <div className="relative mx-auto h-44 w-44 overflow-hidden rounded-full border-2 border-white/15 bg-slate-900 shadow-inner">
              <div
                style={{
                  transform: `rotate(${-telemetry.roll}deg) translateY(${telemetry.pitch * 2.2}px)`,
                  transition: 'transform 130ms linear',
                }}
                className="absolute -inset-12 flex flex-col"
              >
                <div className="flex-1 bg-gradient-to-b from-sky-800/90 to-sky-600/80 border-b-2 border-white/80" />
                <div className="flex-1 bg-gradient-to-b from-amber-950/90 to-slate-950" />
              </div>
              {/* Fixed aircraft wings reticle */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-0.5 w-10 bg-amber-400 shadow" />
                <div className="mx-2 h-2.5 w-2.5 rounded-full border-2 border-amber-400" />
                <div className="h-0.5 w-10 bg-amber-400 shadow" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono-data text-[11px] border-t border-white/[0.08] pt-3">
              <div>
                <span className="block text-slate-500">Roll</span>
                <span className="font-bold text-white">{telemetry.roll}°</span>
              </div>
              <div>
                <span className="block text-slate-500">Pitch</span>
                <span className="font-bold text-white">{telemetry.pitch}°</span>
              </div>
              <div>
                <span className="block text-slate-500">Alt</span>
                <span className="font-bold text-sky-300">{telemetry.alt} m</span>
              </div>
            </div>
          </div>

          {/* Middle: Motor Outputs, EKF3 & Harmonic Notch Vibration */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                  <Cpu className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                  Quad-X ESC outputs (PWM)
                </span>
                <span className="font-mono-data text-[11px] text-slate-500 dark:text-slate-400">
                  {telemetry.currentA} A · {telemetry.battPct}%
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2.5 pt-1">
                {telemetry.motors.map((pwm, idx) => {
                  const pct = Math.max(4, Math.min(100, ((pwm - 1000) / 1000) * 100));
                  return (
                    <div key={idx} className="space-y-1.5 text-center">
                      <div className="relative h-20 w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-white/[0.05] flex items-end">
                        <div
                          className={`w-full transition-all duration-150 ${
                            armed ? 'bg-sky-500 dark:bg-sky-400' : 'bg-slate-400/50'
                          }`}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="block font-mono-data text-[10px] font-bold text-slate-800 dark:text-slate-200">
                        M{idx + 1}
                      </span>
                      <span className="block font-mono-data text-[9px] text-slate-500">
                        {pwm}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                  <Activity className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Harmonic notch filter (~73 Hz)
                </span>
                <span className="font-mono-data text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  -{(100 - (telemetry.vibAfter / Math.max(1, telemetry.vibBefore)) * 100).toFixed(0)}% noise
                </span>
              </div>
              <div className="space-y-2 text-[11px] font-mono-data">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <span>Raw motor frame</span>
                  <span>{telemetry.vibBefore} m/s²</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div className="h-full bg-amber-400 transition-all duration-150" style={{ width: `${Math.min(100, telemetry.vibBefore * 3.8)}%` }} />
                </div>
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 pt-1">
                  <span>Post-notch EKF3 input</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{telemetry.vibAfter} m/s²</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-150" style={{ width: `${Math.min(100, telemetry.vibAfter * 3.8)}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clock-Synced Sensor Trigger + MAVLink Console */}
          <div className="lg:col-span-4 space-y-4 flex flex-col">
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#090e1a] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Sensor sync bus (MAVLink → ROS 2)
                </span>
                <span className="font-mono-data text-[11px] text-sky-700 dark:text-sky-300 font-bold">
                  Δ {telemetry.syncMs} ms
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center font-mono-data text-[10px]">
                {[
                  { label: 'GPS', sub: `${telemetry.sats} sats` },
                  { label: 'LiDAR', sub: '64k/s' },
                  { label: 'RGB', sub: '10 fps' },
                  { label: 'LWIR', sub: 'Rad.' },
                ].map((bus, idx) => {
                  const active = armed && pulseStage === idx;
                  return (
                    <div
                      key={bus.label}
                      className={`rounded-lg border px-1.5 py-2.5 transition-colors ${
                        active
                          ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="block font-bold">{bus.label}</span>
                      <span className="block text-[9px] opacity-80 mt-0.5">{bus.sub}</span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-data pt-1 text-slate-500 dark:text-slate-400">
                <span>EKF3 health</span>
                <span className={telemetry.ekfHealth < 85 ? 'text-amber-500 font-bold' : 'text-emerald-600 dark:text-emerald-400 font-bold'}>
                  {telemetry.ekfHealth}% · {telemetry.speed} m/s
                </span>
              </div>
            </div>

            {/* Quiet MAVLink Event Feed */}
            <div className="flex-1 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-[#060a14] p-4 font-mono-data text-[11px] space-y-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-500 pb-1 border-b border-white/[0.06]">
                MAVLink status feed
              </p>
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                {logs.map((entry) => (
                  <p key={entry.id} className="leading-snug">
                    <span className="text-slate-500 mr-2">{entry.ts}</span>
                    <span
                      className={
                        entry.level === 'WARN'
                          ? 'text-amber-400'
                          : entry.level === 'SYNC'
                          ? 'text-sky-400'
                          : 'text-emerald-400'
                      }
                    >
                      [{entry.level}]
                    </span>{' '}
                    <span className="text-slate-200">{entry.msg}</span>
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Controls Bar (Mode Switcher & Scenario Tests) */}
        <div className="border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0b1120] px-6 py-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="ArduCopter flight modes">
              <span className="mr-1 font-mono-data text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Flight Mode:
              </span>
              {FLIGHT_MODES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handleModeChange(m)}
                  className={`rounded-md px-3 py-1.5 font-mono-data text-[11px] font-semibold transition-colors cursor-pointer ${
                    mode === m
                      ? 'bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.12]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono-data text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Test Event:
              </span>
              {([
                ['nominal', 'Nominal', ShieldAlert],
                ['gust', 'Wind Gust', Wind],
                ['gps_glitch', 'GPS Glitch', Radio],
                ['low_batt', 'Low Batt RTL', Zap],
              ] as const).map(([key, label, Icon]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleScenario(key)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    scenario === key
                      ? 'bg-amber-500/20 border border-amber-500/50 text-amber-800 dark:text-amber-200'
                      : 'border border-slate-300 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  {label}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            <strong className="text-slate-900 dark:text-slate-200 font-semibold">{mode}:</strong>{' '}
            {MODE_NOTES[mode]}
          </p>
        </div>
      </section>
    </div>
  );
};
