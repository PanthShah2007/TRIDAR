import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Download,
  Eye,
  Layers,
  OctagonAlert,
  Power,
  PowerOff,
  Radio,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  type CameraPreset,
  type ManeuverMode,
  type PowerState,
  type RigTelemetry,
  Tridar3DRig,
  type Tridar3DRigHandle,
} from '../drone/Tridar3DRig';

interface DroneMechanismPageProps {
  dark: boolean;
  onSelectDoor?: (num: number) => void;
  embedded?: boolean;
}

interface SnapshotItem {
  id: string;
  label: string;
  fileName: string;
  dataUrl: string;
  telemetryLine: string;
  capturedAt: string;
}

const VIEW_BUTTONS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'iso', label: '3D Iso' },
  { id: 'front', label: 'Front' },
  { id: 'rear', label: 'Rear' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'top', label: 'Top' },
  { id: 'bottom', label: 'Bottom' },
  { id: 'payload', label: 'Payload' },
];

const PART_DETAILS: Record<
  string,
  { name: string; mass: string; spec: string; role: string }
> = {
  frame: {
    name: 'Holybro X650 V2 Carbon Frame & Skids',
    mass: 'Included in 2.00 kg kit',
    spec: '650 mm wheelbase · 20 mm folding arms · dual 10×320 mm rails',
    role: 'Full carbon-fibre chassis with aluminium folding clamps and 16 mm / 10 mm landing gear keeping the sensor head clear of the ground.',
  },
  propulsion: {
    name: '4× MN4014 330KV + Tekko32 45A + Gemfan 1555',
    mass: 'Pre-installed XT30 plugs',
    spec: '7.68 kg cautious max thrust · T/W 1.79 @ 4.30 kg · ~4,400 RPM hover',
    role: 'Diagonally opposite motors spin identically (M1/M2 CCW, M3/M4 CW) so torque reaction cancels in hover and creates yaw authority.',
  },
  pixhawk: {
    name: 'Holybro Pixhawk 6C Mini (ArduCopter 4.7)',
    mass: 'Center isolated mount',
    spec: 'STM32H7 · redundant heated IMUs · PWM/DShot outs 1–4',
    role: 'Mounted arrow-forward on orange damping pads. Runs cascaded position, attitude, and 400 Hz+ rate PID loops with EKF3 state estimation.',
  },
  compute: {
    name: 'Raspberry Pi 5 + 256 GB NVMe & ELRS RP3 V2',
    mass: 'Between carbon plates',
    spec: '5 V 5 A UBEC · MAVLink 921,600 baud (TELEM1) · ELRS 420k (TELEM2)',
    role: 'Stamps every LiDAR, RGB, and thermal frame onto one GPS-locked epoch clock. RP3 V2 diversity antennas sit at 90° for link resilience.',
  },
  gps: {
    name: 'Holybro Micro M10 GPS + IST8310 Compass',
    mass: '16 g on folding mast',
    spec: 'u-blox M10 GNSS · external compass on 6-pin JST-GH (GPS2)',
    role: 'Elevated away from 22 A battery cables and motors so compass heading is not distorted during structural bridge inspections.',
  },
  battery: {
    name: '22.2 V 12,600 mAh 6S3P Li-ion Pack',
    mass: '≈1.30 kg',
    spec: '110 A continuous (140 A burst) · 25.2 V full · RTL @ 40% (20.4 V)',
    role: '18 cylindrical 21700 cells positioned on the dual rails to balance center of gravity right under the four motors (~17 min to RTL).',
  },
  sensors: {
    name: '0.70 kg Tri-Sensor Inspection Head',
    mass: '≈0.70 kg total',
    spec: 'Unitree L2 (64k pts/s) · Pi HQ IMX477 16 mm · InfiRay Tiny1-C',
    role: 'Suspended on 4 rubber dampers from a rigid 2 mm carbon plate so LiDAR, 0.58 mm/px RGB, and 256×192 thermal stay rigidly aligned.',
  },
};

const INITIAL_TELEMETRY: RigTelemetry = {
  altitudeM: 0,
  voltageV: 0,
  currentA: 0,
  pitchDeg: 0,
  rollDeg: 0,
  yawDeg: 0,
  twr: 0,
  statusText: 'Power ON · Pre-arm checks healthy (motors disarmed)',
  motors: [
    { id: 'M1', pos: 'Front Right', dir: 'CCW', rpm: 0, throttlePct: 0 },
    { id: 'M2', pos: 'Back Left', dir: 'CCW', rpm: 0, throttlePct: 0 },
    { id: 'M3', pos: 'Front Left', dir: 'CW', rpm: 0, throttlePct: 0 },
    { id: 'M4', pos: 'Back Right', dir: 'CW', rpm: 0, throttlePct: 0 },
  ],
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'snapshot';
}

function triggerDownload(dataUrl: string, fileName: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export const DroneMechanismPage: React.FC<DroneMechanismPageProps> = ({ dark, onSelectDoor, embedded = false }) => {
  const rigRef = useRef<Tridar3DRigHandle | null>(null);
  const autoSnapTimerRef = useRef<number | null>(null);
  const latestTelemetryRef = useRef<RigTelemetry>(INITIAL_TELEMETRY);

  const [power, setPower] = useState<PowerState>('standby');
  const [maneuver, setManeuver] = useState<ManeuverMode>('idle');
  const [sensorsOn, setSensorsOn] = useState(true);
  const [exploded, setExploded] = useState(0);
  const [slowMo, setSlowMo] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [selectedPart, setSelectedPart] = useState<string>('sensors');
  const [telemetry, setTelemetry] = useState<RigTelemetry>(INITIAL_TELEMETRY);

  // Screenshot feature state
  const [lastActionLabel, setLastActionLabel] = useState<string>('Power ON (Standby)');
  const [autoSnap, setAutoSnap] = useState<boolean>(false);
  const [includeStamp, setIncludeStamp] = useState<boolean>(true);
  const [snapshots, setSnapshots] = useState<SnapshotItem[]>([]);
  const [previewSnap, setPreviewSnap] = useState<SnapshotItem | null>(null);
  const [snapNotice, setSnapNotice] = useState<string | null>(null);

  latestTelemetryRef.current = telemetry;

  const takeScreenshot = useCallback(
    (labelOverride?: string, downloadImmediately = true) => {
      const label = labelOverride || lastActionLabel;
      const t = latestTelemetryRef.current;
      const subtitle =
        power === 'off'
          ? `Power OFF · 0.0 V · Alt ${t.altitudeM.toFixed(1)} m`
          : `Alt ${t.altitudeM.toFixed(1)} m · ${t.voltageV.toFixed(1)} V · ${t.currentA.toFixed(1)} A · Pitch ${t.pitchDeg}° / Roll ${t.rollDeg}° / Yaw ${t.yawDeg}°`;

      const dataUrl = rigRef.current?.captureScreenshot({
        title: label,
        subtitle,
        includeStamp,
      });
      if (!dataUrl) {
        setSnapNotice('Could not capture screenshot.');
        window.setTimeout(() => setSnapNotice(null), 2000);
        return;
      }

      const fileName = `tridar-${slugify(label)}-${cameraPreset}.png`;
      const item: SnapshotItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label,
        fileName,
        dataUrl,
        telemetryLine: subtitle,
        capturedAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };

      setSnapshots((prev) => [item, ...prev].slice(0, 18));
      if (downloadImmediately) {
        triggerDownload(dataUrl, fileName);
      }
      setSnapNotice(`Saved: ${label}`);
      window.setTimeout(() => setSnapNotice(null), 2200);
    },
    [cameraPreset, includeStamp, lastActionLabel, power]
  );

  // Schedule optional auto-screenshot after button animation settles
  const registerAction = useCallback(
    (label: string, delayMs = 650) => {
      setLastActionLabel(label);
      if (autoSnapTimerRef.current) {
        window.clearTimeout(autoSnapTimerRef.current);
        autoSnapTimerRef.current = null;
      }
      if (autoSnap) {
        autoSnapTimerRef.current = window.setTimeout(() => {
          takeScreenshot(label, false);
        }, delayMs);
      }
    },
    [autoSnap, takeScreenshot]
  );

  useEffect(() => {
    return () => {
      if (autoSnapTimerRef.current) {
        window.clearTimeout(autoSnapTimerRef.current);
      }
    };
  }, []);

  // Keyboard shortcut: S takes a screenshot of the current view & state
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        takeScreenshot();
      } else if (e.key === 'Escape' && previewSnap) {
        setPreviewSnap(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewSnap, takeScreenshot]);

  const setView = (preset: CameraPreset) => {
    const label = VIEW_BUTTONS.find((v) => v.id === preset)?.label || preset;
    setCameraPreset(preset);
    setCameraTrigger((n) => n + 1);
    registerAction(`${label} View`, 750);
  };

  const handlePowerOn = () => {
    setPower('standby');
    setManeuver('idle');
    registerAction('Power ON (Standby)', 450);
  };

  const handlePowerOff = () => {
    setPower('off');
    setManeuver('idle');
    registerAction('Power OFF', 450);
  };

  const handleArmToggle = () => {
    if (power === 'off' || power === 'estop') return;
    if (power === 'standby') {
      setPower('armed');
      setManeuver('idle');
      registerAction('ARM (Idle Spool)', 650);
    } else {
      setPower('standby');
      setManeuver('idle');
      registerAction('DISARM (Standby)', 650);
    }
  };

  const handleTakeoff = () => {
    if (power === 'off' || power === 'estop') return;
    setPower('flying');
    setManeuver('hover');
    registerAction('Takeoff / Hover', 900);
  };

  const handleLand = () => {
    if (power === 'off' || power === 'estop') return;
    setPower('armed');
    setManeuver('idle');
    registerAction('Land', 900);
  };

  const handleRtl = () => {
    if (power === 'off' || power === 'estop') return;
    setPower('rtl');
    setManeuver('idle');
    registerAction('RTL (Return Home)', 850);
  };

  const handleEstop = () => {
    setPower('estop');
    setManeuver('idle');
    registerAction('E-STOP (Kill Switch)', 550);
  };

  const handleManeuver = (m: ManeuverMode, label: string) => {
    if (power === 'off' || power === 'estop') return;
    setPower('flying');
    setManeuver(m);
    registerAction(label, 850);
  };

  const handleSensorsToggle = () => {
    setSensorsOn((prev) => {
      const next = !prev;
      registerAction(`LiDAR & Thermal ${next ? 'ON' : 'OFF'}`, 350);
      return next;
    });
  };

  const handleExplodeToggle = () => {
    setExploded((prev) => {
      const next = prev > 0.5 ? 0 : 1;
      registerAction(`Explode View ${next > 0.5 ? 'ON' : 'OFF'}`, 780);
      return next;
    });
  };

  const handleSlowMoToggle = () => {
    setSlowMo((prev) => {
      const next = !prev;
      registerAction(`Slow-Mo ${next ? '0.25x' : '1x'}`, 350);
      return next;
    });
  };

  const activePart = PART_DETAILS[selectedPart] || PART_DETAILS.sensors;

  return (
    <div className="page-enter space-y-6 pb-8">
      {!embedded && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f172a] p-6 sm:p-8 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-3xl space-y-2">
            <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Interactive 3D Mechanism Simulator · Holybro X650 V2
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              Unobstructed 3D rig &amp; state screenshots.
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every control sits cleanly below the 3D viewport so the full aircraft stays visible at all times. Operate the rig and save labeled PNG screenshots for any camera angle or mechanism state.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => takeScreenshot()}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="h-3.5 w-3.5" />
              Screenshot (S)
            </button>
            <button
              type="button"
              onClick={() => {
                setPower('standby');
                setManeuver('idle');
                setExploded(0);
                setSensorsOn(true);
                setSlowMo(false);
                setView('iso');
                registerAction('Reset Rig (3D Iso)', 750);
              }}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset rig
            </button>
          </div>
        </div>
      )}

      {/* Slim Status Strip ABOVE Canvas — Zero Overlay on the Drone */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f17] shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-5 py-2.5 bg-slate-50/90 dark:bg-[#0d131f] text-xs">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span className="font-mono-data font-semibold text-slate-900 dark:text-white truncate">
              {telemetry.statusText}
            </span>
          </div>
          <div className="flex items-center gap-3 font-mono-data text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
            <span className="hidden md:inline">Drag: orbit 360°</span>
            <span className="hidden md:inline" aria-hidden="true">·</span>
            <span className="hidden sm:inline">Scroll: zoom</span>
            <span className="hidden sm:inline" aria-hidden="true">·</span>
            <span>Click part: inspect</span>
          </div>
        </div>

        {/* 100% Unobstructed 3D Visualization Viewport */}
        <div className="relative w-full h-[54vh] min-h-[380px] max-h-[600px] bg-[#dfe6f0] dark:bg-[#060910]">
          <Tridar3DRig
            ref={rigRef}
            rigState={{
              power,
              maneuver,
              sensorsOn,
              exploded,
              slowMo,
              cameraPreset,
              cameraTrigger,
              dark,
              partHighlight: selectedPart,
            }}
            onTelemetry={setTelemetry}
            onPartSelect={(id) => setSelectedPart(id)}
          />
        </div>

        {/* Dedicated Control Deck BELOW the 3D Visualization */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f17] p-4 sm:p-5 space-y-4">
          {/* Row 1: Power, Safety & Flight */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1.5 text-[11px] font-mono-data uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Power &amp; Flight
              </span>
              <button
                type="button"
                onClick={handlePowerOn}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  power !== 'off' && power !== 'estop'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-emerald-600 hover:text-white'
                }`}
              >
                <Power className="h-3.5 w-3.5" />
                ON
              </button>
              <button
                type="button"
                onClick={handlePowerOff}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  power === 'off'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <PowerOff className="h-3.5 w-3.5" />
                OFF
              </button>
              <button
                type="button"
                onClick={handleArmToggle}
                disabled={power === 'off' || power === 'estop'}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  power === 'armed'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-amber-500 hover:text-slate-950'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {power === 'armed' || power === 'flying' || power === 'rtl' ? 'DISARM' : 'ARM'}
              </button>

              <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:inline-block" aria-hidden="true" />

              <button
                type="button"
                onClick={handleTakeoff}
                disabled={power === 'off' || power === 'estop'}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  power === 'flying' && maneuver === 'hover'
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-sky-600 hover:text-white'
                }`}
              >
                Takeoff / Hover
              </button>
              <button
                type="button"
                onClick={handleLand}
                disabled={power === 'off' || power === 'estop'}
                className="rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Land
              </button>
              <button
                type="button"
                onClick={handleRtl}
                disabled={power === 'off' || power === 'estop'}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  power === 'rtl'
                    ? 'bg-[#ff5c1b] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-[#ff5c1b] hover:text-white'
                }`}
              >
                RTL
              </button>
              <button
                type="button"
                onClick={handleEstop}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  power === 'estop'
                    ? 'bg-red-600 text-white ring-2 ring-red-400'
                    : 'bg-red-600/90 hover:bg-red-600 text-white'
                }`}
              >
                <OctagonAlert className="h-3.5 w-3.5" />
                E-STOP
              </button>
            </div>
          </div>

          {/* Row 2: Quad-X Maneuvers & Mechanisms */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <span className="mr-1.5 text-[11px] font-mono-data uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Mechanism
            </span>
            {([
              ['climb', 'Climb'],
              ['pitch_fwd', 'Pitch Fwd'],
              ['roll_right', 'Roll Right'],
              ['yaw_right', 'Yaw Right'],
            ] as Array<[ManeuverMode, string]>).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                disabled={power === 'off' || power === 'estop'}
                onClick={() => handleManeuver(mode, label)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  power === 'flying' && maneuver === mode
                    ? 'bg-[#ff5c1b] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {label}
              </button>
            ))}

            <span className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:inline-block" aria-hidden="true" />

            <button
              type="button"
              onClick={handleSensorsToggle}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                sensorsOn && power !== 'off'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Radio className="h-3.5 w-3.5" />
              LiDAR/Thermal {sensorsOn ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleExplodeToggle}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                exploded > 0.5
                  ? 'bg-[#ff5c1b] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Explode {exploded > 0.5 ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={handleSlowMoToggle}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                slowMo
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Slow-Mo {slowMo ? '0.25×' : '1×'}
            </button>
          </div>

          {/* Row 3: All-Sides Camera Angles */}
          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <span className="inline-flex items-center gap-1 mr-1.5 text-[11px] font-mono-data uppercase tracking-wide text-slate-500 dark:text-slate-400">
              <Eye className="h-3.5 w-3.5" />
              Camera Views
            </span>
            {VIEW_BUTTONS.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setView(btn.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-mono-data font-medium transition-colors cursor-pointer ${
                  cameraPreset === btn.id
                    ? 'bg-slate-900 dark:bg-sky-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Row 4: Screenshot Capture Bar (for the active button or auto-snap on click) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 mr-1 text-[11px] font-mono-data uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <Camera className="h-3.5 w-3.5" />
                Screenshots
              </span>
              <button
                type="button"
                onClick={() => takeScreenshot()}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#ff5c1b] hover:bg-[#e54e10] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5" />
                Snap &amp; download “{lastActionLabel}”
              </button>

              <button
                type="button"
                onClick={() => setAutoSnap((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                  autoSnap
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-slate-300 dark:border-slate-700 bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {autoSnap && <Check className="h-3.5 w-3.5" />}
                Auto-snap each button: {autoSnap ? 'ON' : 'OFF'}
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer select-none ml-1">
                <input
                  type="checkbox"
                  checked={includeStamp}
                  onChange={(e) => setIncludeStamp(e.target.checked)}
                  className="accent-[#ff5c1b]"
                />
                Include telemetry label bar
              </label>
            </div>

            {snapNotice && (
              <span role="status" className="font-mono-data text-xs font-medium text-emerald-600 dark:text-emerald-400">
                {snapNotice}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Captured Button Screenshots Tray */}
      {snapshots.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
                Captured snapshots ({snapshots.length})
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
                Saved screenshots for each button &amp; angle
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSnapshots([])}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear tray
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {snapshots.map((snap) => (
              <div
                key={snap.id}
                className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setPreviewSnap(snap)}
                  className="block w-full overflow-hidden bg-slate-950 cursor-pointer text-left"
                >
                  <img
                    src={snap.dataUrl}
                    alt={`TRIDAR 3D drone screenshot: ${snap.label}`}
                    className="w-full h-44 object-contain bg-[#060910] hover:scale-[1.02] transition-transform"
                  />
                </button>
                <div className="p-3 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-white truncate">{snap.label}</p>
                    <p className="font-mono-data text-[10.5px] text-slate-500 dark:text-slate-400">
                      {snap.capturedAt}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerDownload(snap.dataUrl, snap.fileName)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-900 dark:bg-sky-500 hover:opacity-90 px-2.5 py-1.5 text-[11px] font-semibold text-white shrink-0 cursor-pointer"
                  >
                    <Download className="h-3 w-3" />
                    PNG
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Full-size Snapshot Preview Modal */}
      {previewSnap && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Screenshot preview: ${previewSnap.label}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setPreviewSnap(null)}
        >
          <div
            className="max-w-5xl w-full rounded-2xl border border-slate-700 bg-[#0b0f17] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-5 py-3 text-xs">
              <div>
                <p className="font-mono-data font-bold text-white">{previewSnap.label}</p>
                <p className="font-mono-data text-[11px] text-slate-400">{previewSnap.telemetryLine}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => triggerDownload(previewSnap.dataUrl, previewSnap.fileName)}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#ff5c1b] hover:bg-[#e54e10] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PNG
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSnap(null)}
                  aria-label="Close preview"
                  className="rounded-md border border-slate-700 p-1.5 text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-3 bg-[#05070a] flex justify-center">
              <img
                src={previewSnap.dataUrl}
                alt={`TRIDAR 3D drone screenshot: ${previewSnap.label}`}
                className="max-h-[75vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}

      {/* Live Telemetry & ArduPilot Quad-X Motor Mixer Readout */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <div>
              <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
                ArduPilot Quad-X Mixer · Real-time Motor Output
              </p>
              <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                M1–M4 spinning speed &amp; direction
              </h2>
            </div>
            <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
              {power === 'off' ? 'Motors offline' : 'Max ≈ 7,300 RPM (6S)'}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {telemetry.motors.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-data font-bold text-slate-900 dark:text-white">
                    {m.id} · {m.pos}
                  </span>
                  <span
                    className={`font-mono-data text-[11px] font-semibold ${
                      m.dir === 'CCW' ? 'text-sky-600 dark:text-sky-400' : 'text-[#ea580c] dark:text-[#ff5c1b]'
                    }`}
                  >
                    {m.dir}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-150 ${
                      m.dir === 'CCW' ? 'bg-sky-500' : 'bg-[#ff5c1b]'
                    }`}
                    style={{ width: `${m.throttlePct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono-data text-[11px] text-slate-600 dark:text-slate-400">
                  <span>{m.rpm.toLocaleString()} RPM</span>
                  <span>{m.throttlePct}% throttle</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 space-y-4">
          <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">
            Pack &amp; Attitude Readout
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              { k: 'Battery voltage', v: power === 'off' ? '0.0 V' : `${telemetry.voltageV.toFixed(1)} V` },
              { k: 'Total draw', v: `${telemetry.currentA.toFixed(1)} A` },
              { k: 'Altitude', v: `${telemetry.altitudeM.toFixed(1)} m` },
              { k: 'Pitch / Roll', v: `${telemetry.pitchDeg}° / ${telemetry.rollDeg}°` },
              { k: 'Yaw heading', v: `${telemetry.yawDeg}°` },
              { k: 'T/W margin', v: power === 'off' ? '—' : `${telemetry.twr.toFixed(2)}×` },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3.5 py-3"
              >
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.k}</p>
                <p className="mt-0.5 font-mono-data text-base font-bold text-slate-900 dark:text-white">
                  {item.v}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Use <strong className="text-slate-700 dark:text-slate-200">Slow-Mo (0.25×)</strong> to watch CCW vs. CW blade rotation directly, or turn <strong className="text-slate-700 dark:text-slate-200">Auto-snap each button ON</strong> to automatically capture every button state into your snapshot tray.
          </p>
        </div>
      </section>

      {/* Interactive Sub-Assembly Mechanism Inspector */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
              Click any part in 3D or select below
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
              Sub-assembly breakdown
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(PART_DETAILS).map(([key, p]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedPart(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  selectedPart === key
                    ? 'bg-[#ff5c1b] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {p.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5 text-sm">
          <div>
            <p className="text-[11px] font-mono-data text-slate-500 dark:text-slate-400 uppercase">Component</p>
            <p className="mt-1 font-semibold text-slate-900 dark:text-white">{activePart.name}</p>
            <p className="mt-1 font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">{activePart.mass}</p>
          </div>
          <div>
            <p className="text-[11px] font-mono-data text-slate-500 dark:text-slate-400 uppercase">Key specs</p>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{activePart.spec}</p>
          </div>
          <div>
            <p className="text-[11px] font-mono-data text-slate-500 dark:text-slate-400 uppercase">Role in flight</p>
            <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">{activePart.role}</p>
          </div>
        </div>
      </section>

      {!embedded && onSelectDoor && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={() => onSelectDoor(3)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            03 · Technology
          </button>
          <button
            type="button"
            onClick={() => onSelectDoor(5)}
            className="inline-flex items-center gap-2 rounded-md bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            05 · Software
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
