import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  LayoutGrid,
  Maximize2,
  Rows2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

interface CadDrawingsPageProps {
  onSelectDoor: (num: number) => void;
}

type CadCategory = 'all' | 'sheets' | 'views3d' | 'circuit';

interface CadDrawing {
  id: string;
  ref: string;
  fig: string;
  title: string;
  subtitle: string;
  category: Exclude<CadCategory, 'all'>;
  image: string;
  specs: Array<{ k: string; v: string }>;
  notes: string;
}

const PDF_URL = assetUrl('/assets/aistudio/robofest2026_ideation_final_0d125581.pdf');

const CAD_DRAWINGS: CadDrawing[] = [
  // ---- 11 Official CAD Drawing Sheets (Appendix B, Pages 51-56) ----
  {
    id: 'sheet-01',
    ref: 'SHEET 1 OF 11',
    fig: 'Fig B.7',
    title: 'General Arrangement — Isometric View',
    subtitle: 'Single-deck prototype, Rev. C · Envelope 612 × 460 × 494 mm',
    category: 'sheets',
    image: '/assets/cad/sheet_01_general_arrangement.png',
    specs: [
      { k: 'Envelope', v: '612 × 460 × 494 mm' },
      { k: 'Mass', v: '≈ 8.0 kg' },
      { k: 'Ground clearance', v: '140 mm' },
      { k: 'Wheelbase', v: '380 mm' },
    ],
    notes:
      'Complete callout of 4-DOF stowed manipulator, gripper inside chassis envelope, onboard computer, LiPo battery on deck, rear emergency stop, printed leg & axle brackets, motor drivers, 20×20 extrusion frame, 150 mm 4WD wheels, nodding 2D LiDAR, 4× ultrasonic array, NIR lens, 850 nm IR illuminator, and RGB camera.',
  },
  {
    id: 'sheet-02',
    ref: 'SHEET 2 OF 11',
    fig: 'Fig B.8',
    title: 'Orthographic Views — Plan, Front and Side',
    subtitle: 'Third-angle projection · Single-deck chassis · All dimensions in mm',
    category: 'sheets',
    image: '/assets/cad/sheet_02_orthographic_views.png',
    specs: [
      { k: 'Approach / Departure', v: '55.5° / 51.8° (PASS)' },
      { k: 'Lateral tip-over', v: '45.7° (req 40° PASS)' },
      { k: 'Longitudinal tip-over', v: '44.2° (req 40° PASS)' },
      { k: 'CG height', v: '195 mm (< 226 mm)' },
    ],
    notes:
      'Geometry check against the 40° ramp: centre clearance 140 mm (req 122 mm), required friction coefficient 0.84 (tan 40°, TEST). Clears 4 ft narrow passage with 760 mm spare and 5 ft tunnel height with 1,030 mm spare.',
  },
  {
    id: 'sheet-03',
    ref: 'SHEET 3 OF 11',
    fig: 'Fig B.9',
    title: 'Chassis Frame and Deck',
    subtitle: 'Single-deck 20 × 20 aluminium extrusion frame with 3 mm acrylic deck panel',
    category: 'sheets',
    image: '/assets/cad/sheet_03_chassis_frame.png',
    specs: [
      { k: 'Side rails', v: '2× 600 mm' },
      { k: 'Cross members', v: '3× 300 mm' },
      { k: 'Total extrusion', v: '2.4 m (buy 3 m)' },
      { k: 'Deck panel', v: '600 × 340 × 3 mm' },
    ],
    notes:
      'Extrusion cut list plus 1× 214 mm sensor mast and 4× 85 mm printed legs with axle bosses (PETG, 50% infill). Includes 2× deck lips (600 × 22 mm) and 340 × 52 mm bumper. All joints use M5 T-nuts with gussets.',
  },
  {
    id: 'sheet-04',
    ref: 'SHEET 4 OF 11',
    fig: 'Fig B.10',
    title: 'Drive Module',
    subtitle: 'One of four · Motor, printed mount, metal hub and 150 mm wheel',
    category: 'sheets',
    image: '/assets/cad/sheet_04_drive_module.png',
    specs: [
      { k: 'Motor', v: '12 V, 100 rpm, 30 kg-cm' },
      { k: 'Wheel', v: 'Ø150 × 60 mm, Shore A 40–60' },
      { k: 'Required torque', v: '9.6 kg-cm @ 40° (3.1×)' },
      { k: 'Mount bolts', v: '3× M5 T-nuts, 27 mm pitch' },
    ],
    notes:
      'Drop bracket carries the axle 65 mm below the frame rail so 140 mm ground clearance is maintained while wheels stay outboard. Metal 12 mm hex hub with M4 grub screw prevents rounding out on a 40° climb.',
  },
  {
    id: 'sheet-05',
    ref: 'SHEET 5 OF 11',
    fig: 'Fig B.11',
    title: 'Nodding LiDAR Assembly',
    subtitle: 'Servo-tilted 2D scanner producing pseudo-3D range data',
    category: 'sheets',
    image: '/assets/cad/sheet_05_nodding_lidar.png',
    specs: [
      { k: 'Scanner', v: 'RPLIDAR C1 (12 m DTOF)' },
      { k: 'Tilt sweep', v: '+25° to -25° (50° total)' },
      { k: 'Sweep rate', v: '0.5 Hz (1 sweep / 2 s)' },
      { k: 'Actuator', v: 'MG996R servo, 11 kg-cm' },
    ],
    notes:
      'Converts a 2D LiDAR into pseudo-3D so the 40° ramp reads as a traversable plane rather than a wall, and overhead underpass clearance is measured before committing. Two M3 shoulder screws pivot on brass heat-set inserts.',
  },
  {
    id: 'sheet-06',
    ref: 'SHEET 6 OF 11',
    fig: 'Fig B.12',
    title: 'Sensor Mast',
    subtitle: 'RGB camera, NIR lens and 850 nm illuminator on a single head',
    category: 'sheets',
    image: '/assets/cad/sheet_06_sensor_mast.png',
    specs: [
      { k: 'Overall height', v: '494 mm above ground' },
      { k: 'RGB / NIR height', v: '480 / 405 mm' },
      { k: 'Mast length', v: '214 mm above 163 mm deck' },
      { k: 'Sight-line clear', v: 'RGB 177 mm · NIR 102 mm' },
    ],
    notes:
      'Mounted BEHIND the LiDAR drum (100 mm horizontal separation) so it avoids blocking the forward scan arc while seeing over the drum. RGB tilted 12° down; 850 nm IR illuminator switches via ambient light threshold.',
  },
  {
    id: 'sheet-07',
    ref: 'SHEET 7 OF 11',
    fig: 'Fig B.13',
    title: 'Sensor Coverage',
    subtitle: 'Combined plan-view field of view of all ranging and imaging sensors',
    category: 'sheets',
    image: '/assets/cad/sheet_07_sensor_coverage.png',
    specs: [
      { k: 'LiDAR FOV', v: '360° · 12 m radius' },
      { k: 'RGB / NIR FOV', v: '62° horizontal forward' },
      { k: 'Ultrasonic', v: '4× 30° cones · 2.5 m' },
      { k: 'IR cliff sensors', v: '4× downward · 40 mm' },
    ],
    notes:
      'Documents known blind zones: rear quadrant has LiDAR only (no camera cover), directly beneath chassis, and overhead above 434 mm except during nodding sweep.',
  },
  {
    id: 'sheet-08',
    ref: 'SHEET 8 OF 11',
    fig: 'Fig B.14',
    title: 'Manipulator',
    subtitle: 'Four degrees of freedom, printed links, stowed and deployed',
    category: 'sheets',
    image: '/assets/cad/sheet_08_manipulator.png',
    specs: [
      { k: 'Links', v: 'L1: 106 mm · L2: 186 mm' },
      { k: 'Max reach', v: 'R290–292 mm from shoulder' },
      { k: 'Payload', v: '300–500 g full extension' },
      { k: 'Shoulder drive', v: 'MG996R geared 2:1' },
    ],
    notes:
      '4-DOF: base yaw, shoulder pitch, elbow pitch, wrist pitch (gripper open/close is 5th actuator). Arm folds rearward inside the chassis envelope during tunnel/narrow passage transit. Torque check: 15.4 kg-cm required vs 11 kg-cm MG996R stall.',
  },
  {
    id: 'sheet-09',
    ref: 'SHEET 9 OF 11',
    fig: 'Fig B.15',
    title: 'Gripper',
    subtitle: 'Two-finger V-profile jaw giving form closure without slippage',
    category: 'sheets',
    image: '/assets/cad/sheet_09_gripper.png',
    specs: [
      { k: 'Object range', v: '25–70 mm across' },
      { k: 'Contact points', v: '4 (2 per V-groove jaw)' },
      { k: 'Pad material', v: 'TPU bonded to PETG jaws' },
      { k: 'Actuation', v: 'MG90S rack & pinion' },
    ],
    notes:
      'Combines geometric form closure (V-groove jaws) with friction closure (TPU pads) so cylindrical or prismatic objects (e.g. Ø40 mm cylinder shown) stay self-centred without slipping.',
  },
  {
    id: 'sheet-10',
    ref: 'SHEET 10 OF 11',
    fig: 'Fig B.16',
    title: 'Power Architecture',
    subtitle: 'Single-line diagram from 3S LiPo battery to every load',
    category: 'sheets',
    image: '/assets/cad/sheet_10_power_architecture.png',
    specs: [
      { k: 'Battery', v: '3S 11.1 V 5200 mAh (57.7 Wh)' },
      { k: 'Avg power', v: '52 W total (46.2 Wh usable)' },
      { k: 'Endurance', v: '≈ 53 min (req 3 min)' },
      { k: 'Rails', v: 'Motor 11.1V · 5V/5A · 5V/3A' },
    ],
    notes:
      'Emergency stop contactor interrupts ONLY the motor bus; Orange Pi 5 logic rail (XL4015 5 V/5 A) and sensor rail (MP1584 5 V/3 A) stay powered so logs stay intact and SD card is never corrupted.',
  },
  {
    id: 'sheet-11',
    ref: 'SHEET 11 OF 11',
    fig: 'Fig B.17',
    title: 'Control and Signal Architecture',
    subtitle: 'Data flow from sensors to actuators · All computation on board',
    category: 'sheets',
    image: '/assets/cad/sheet_11_control_architecture.png',
    specs: [
      { k: 'Motor loop', v: '200 Hz (ESP32-S3)' },
      { k: 'Local planner', v: '20 Hz (Orange Pi 5)' },
      { k: 'LiDAR / Camera', v: '10 Hz / 8 Hz NPU' },
      { k: 'Watchdog', v: '300 ms brake timeout' },
    ],
    notes:
      'No remote control link in the control path during competition runs. Real-time loop runs on ESP32-S3 outside Linux so any scheduling stall latches brakes safely after 300 ms.',
  },

  // ---- 5 Colored 3D CAD Model Views (Appendix B, Pages 48-50) ----
  {
    id: 'cad-iso',
    ref: '3D CAD · ISO',
    fig: 'Fig B.6',
    title: 'Isometric 3D CAD View',
    subtitle: 'Full assembled prototype with callouts',
    category: 'views3d',
    image: '/assets/cad/fig_b6_cad_isometric.png',
    specs: [
      { k: 'Format', v: 'Original SKP / DXF model' },
      { k: 'Drive', v: '4WD skid-steer' },
      { k: 'Ground clearance', v: '140 mm' },
    ],
    notes:
      'Coloured isometric render straight from Appendix B showing RGB/NIR/IR mast, stowed 4-DOF arm, nodding LiDAR drum, 4× ultrasonic array, rear E-stop, onboard computer, battery, and motor drop brackets.',
  },
  {
    id: 'cad-top',
    ref: '3D CAD · TOP',
    fig: 'Fig B.4',
    title: 'CAD Top View (Plan)',
    subtitle: 'Deck component layout & footprint',
    category: 'views3d',
    image: '/assets/cad/fig_b4_cad_top.png',
    specs: [
      { k: 'Deck layout', v: '600 × 340 mm' },
      { k: 'E-stop', v: 'Rear-left corner' },
      { k: 'Arm stowed', v: 'Inside envelope' },
    ],
    notes:
      'Shows placement of Orange Pi 5 onboard computer, motor drivers, LiPo battery, nodding 2D LiDAR, 4× forward ultrasonic transducers, and stowed manipulator arm.',
  },
  {
    id: 'cad-front',
    ref: '3D CAD · FRONT',
    fig: 'Fig B.3',
    title: 'CAD Front View',
    subtitle: 'Frontal silhouette & sensor mast alignment',
    category: 'views3d',
    image: '/assets/cad/fig_b3_cad_front.png',
    specs: [
      { k: 'Overall width', v: '460 mm (400 mm track)' },
      { k: 'Overall height', v: '494 mm' },
      { k: 'Tunnel margin', v: '1,030 mm spare (5 ft)' },
    ],
    notes:
      'Demonstrates vertical alignment of the RGB camera, 850 nm IR illuminator, and NIR lens clearing the nodding LiDAR drum below.',
  },
  {
    id: 'cad-right',
    ref: '3D CAD · RIGHT',
    fig: 'Fig B.2',
    title: 'CAD Right Hand Side View (Gripper)',
    subtitle: 'Manipulator reach envelope R292 mm',
    category: 'views3d',
    image: '/assets/cad/fig_b2_cad_right_gripper.png',
    specs: [
      { k: 'Reach envelope', v: 'R292 mm' },
      { k: 'Deck lip', v: '22 mm (2 off)' },
      { k: 'Right rail', v: '20×20 extrusion' },
    ],
    notes:
      'Right elevation highlighting the deployed reach envelope R292 mm, gripper parked inside chassis envelope, camera hood, motor drivers, and 150 mm wheels.',
  },
  {
    id: 'cad-left',
    ref: '3D CAD · LEFT',
    fig: 'Fig B.5',
    title: 'CAD Left Hand Side View',
    subtitle: 'Clear left elevation & wheelbase profile',
    category: 'views3d',
    image: '/assets/cad/fig_b5_cad_left.png',
    specs: [
      { k: 'Wheelbase', v: '380 mm' },
      { k: 'Wheels', v: 'Ø150 mm high-grip' },
      { k: 'E-stop', v: 'Visible rear corner' },
    ],
    notes:
      'Left elevation showing battery on deck, stowed elbow & wrist joints, nodding 2D LiDAR drum, camera mast assembly, and 22 mm deck lip.',
  },

  // ---- Circuit Diagram (Appendix B, Page 48) ----
  {
    id: 'circuit-b1',
    ref: 'WIRING · B.1',
    fig: 'Fig B.1',
    title: 'Full Circuit Diagram',
    subtitle: 'Orange Pi 5 · ESP32-S3 · Sensors · BTS7960 · PCA9685 · Power Rails',
    category: 'circuit',
    image: '/assets/cad/fig_b1_circuit_diagram.png',
    specs: [
      { k: 'Compute', v: 'Orange Pi 5 + ESP32-S3' },
      { k: 'Drivers', v: '2× BTS7960 (43 A) · PCA9685' },
      { k: 'Sensors', v: 'RPLIDAR C1 · OV2710 · OV5647' },
      { k: 'Protection', v: '40 A contactor · 3 fused rails' },
    ],
    notes:
      'Complete electrical wiring schematic including 4× HC-SR04 ultrasonics, BNO055 IMU (0x28), BH1750 light sensor (0x23), IRLZ44N MOSFET IR illuminator driver, INA226 current monitor (0x41), ADS1115 ADC (0x48), XL4015 5 V, AMS1117 3.3 V, and MP1584 5 V-SENS buck converters.',
  },
];

const APPENDIX_A_BOM = [
  { subsystem: 'Drivetrain', items: 4, cost: '₹7,200', parts: 'Motors, tyres, hubs, drivers' },
  { subsystem: 'Chassis and structure', items: 8, cost: '₹5,000', parts: 'Extrusion, panels, rocker parts, filament' },
  { subsystem: 'Computing', items: 4, cost: '₹11,100', parts: 'Single board computer, microcontroller' },
  { subsystem: 'Perception sensors', items: 11, cost: '₹14,839', parts: 'LiDAR, cameras, illuminator, IMU, light sensor' },
  { subsystem: 'Semiconductors and ICs', items: 12, cost: '₹1,965', parts: 'ADC, level shifters, current monitor, regulators' },
  { subsystem: 'Interface board & passives', items: 9, cost: '₹1,380', parts: 'Perfboard, capacitors, resistors, connectors' },
  { subsystem: 'Power system', items: 8, cost: '₹4,830', parts: 'Battery, charger, fuse, wiring, retention' },
  { subsystem: 'Manipulator', items: 5, cost: '₹3,500', parts: 'Servos, force sensor, TPU, hardware' },
  { subsystem: 'Safety system', items: 4, cost: '₹870', parts: 'Emergency stop, contactor, switch, beacon' },
  { subsystem: 'Hardware & consumables', items: 12, cost: '₹2,340', parts: 'Fasteners, threadlocker, heat shrink, spares' },
];

const I2C_MAP = [
  { addr: '0x23', dev: 'BH1750FVI', fn: 'Ambient light', strap: 'ADDR pin low (fixed)' },
  { addr: '0x28', dev: 'BNO055', fn: '9-DOF IMU', strap: 'ADR pin low' },
  { addr: '0x40', dev: 'PCA9685', fn: '16-ch Servo PWM', strap: 'All jumpers open' },
  { addr: '0x41', dev: 'INA226', fn: 'Current & voltage', strap: 'A0 strapped (avoids 0x40)' },
  { addr: '0x48', dev: 'ADS1115', fn: '16-bit ADC', strap: 'ADDR to ground' },
  { addr: '0x70', dev: 'TCA9548A', fn: 'Bus multiplexer', strap: 'Optional, held in reserve' },
];

export const CadDrawingsPage: React.FC<CadDrawingsPageProps> = ({ onSelectDoor }) => {
  const [filter, setFilter] = useState<CadCategory>('all');
  const [viewMode, setViewMode] = useState<'large' | 'grid'>('large');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [viewportWidth, setViewportWidth] = useState<number>(1180);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; scrollLeft: number; scrollTop: number }>({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const visible =
    filter === 'all' ? CAD_DRAWINGS : CAD_DRAWINGS.filter((d) => d.category === filter);

  const selected = selectedIdx !== null ? visible[selectedIdx] ?? null : null;

  const clampZoom = (next: number) => Math.min(3, Math.max(1, Number(next.toFixed(2))));

  const applyZoom = (nextZoom: number) => {
    const clamped = clampZoom(nextZoom);
    const el = scrollRef.current;
    if (el && el.scrollWidth > 0 && el.scrollHeight > 0 && clamped !== zoom) {
      const ratioX = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
      const ratioY = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
      setZoom(clamped);
      window.requestAnimationFrame(() => {
        if (!scrollRef.current) return;
        const sc = scrollRef.current;
        if (clamped === 1) {
          sc.scrollLeft = 0;
          sc.scrollTop = 0;
        } else {
          sc.scrollLeft = Math.max(0, ratioX * sc.scrollWidth - sc.clientWidth / 2);
          sc.scrollTop = Math.max(0, ratioY * sc.scrollHeight - sc.clientHeight / 2);
        }
      });
    } else {
      setZoom(clamped);
    }
  };

  useEffect(() => {
    setSelectedIdx(null);
    setZoom(1);
  }, [filter]);

  // Measure lightbox viewport width & lock body scroll while viewer is open
  useEffect(() => {
    if (selectedIdx === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const updateWidth = () => {
      const w = scrollRef.current?.clientWidth || window.innerWidth;
      setViewportWidth(Math.max(320, w));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('resize', updateWidth);
    };
  }, [selectedIdx]);

  // Keyboard shortcuts for full-screen CAD viewer
  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIdx(null);
        setZoom(1);
      } else if (e.key === 'ArrowRight') {
        e.stopPropagation();
        setSelectedIdx((i) => (i === null ? null : (i + 1) % visible.length));
        setZoom(1);
      } else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        setSelectedIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
        setZoom(1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setZoom((z) => clampZoom(z + 0.25));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setZoom((z) => clampZoom(z - 0.25));
      } else if (e.key === '0') {
        e.preventDefault();
        setZoom(1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [selectedIdx, visible.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || e.button !== 0) return;
    const sc = scrollRef.current;
    if (!sc) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: sc.scrollLeft,
      scrollTop: sc.scrollTop,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !scrollRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    scrollRef.current.scrollLeft = dragRef.current.scrollLeft - dx;
    scrollRef.current.scrollTop = dragRef.current.scrollTop - dy;
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoom + delta);
  };

  const baseSheetWidth = Math.max(300, Math.min(viewportWidth - 48, 1320));
  const scaledSheetWidth = Math.round(baseSheetWidth * zoom);

  return (
    <div className="page-enter space-y-10 pb-8">
      {/* Opening hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10 flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            Door 07 · Robofest Gujarat 6.0 · IGVC Senior · Appendix B CAD Package
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
            All 17 original CAD sheets, 3D views &amp; circuit diagram.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Extracted directly at high resolution from the ideation report PDF — displayed identically on crisp drafting paper. Click any sheet to zoom up to 300%, inspect callouts, and step through with arrow keys.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
          >
            Open source PDF
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={PDF_URL}
            download="robofest2026_ideation_final.pdf"
            className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-4 py-2.5 text-xs font-semibold text-white transition-colors whitespace-nowrap"
          >
            Download PDF
            <Download className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Key Vehicle Envelope & 40° Ramp Summary Strip */}
      <section className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { k: 'Envelope (L×W×H)', v: '612×460×494 mm' },
          { k: 'Wheelbase / Track', v: '380 / 400 mm' },
          { k: 'Clearance (req 122)', v: '140 mm · PASS' },
          { k: 'Approach / Depart', v: '55.5° / 51.8°' },
          { k: 'Est. Mass / CG', v: '8.0 kg / 195 mm' },
          { k: 'PoC Budget (77 items)', v: '₹43,535' },
        ].map((item) => (
          <div
            key={item.k}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-4"
          >
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.k}</p>
            <p className="mt-1 font-mono-data text-sm font-bold text-slate-900 dark:text-white">
              {item.v}
            </p>
          </div>
        ))}
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/80 dark:bg-slate-800/90 p-1">
          {([
            ['all', 'All drawings (17)'],
            ['sheets', 'CAD sheets (11)'],
            ['views3d', '3D CAD views (5)'],
            ['circuit', 'Circuit diagram (1)'],
          ] as [CadCategory, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                filter === key
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/80 dark:bg-slate-800/90 p-1">
            <button
              type="button"
              onClick={() => setViewMode('large')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'large'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Rows2 className="h-3.5 w-3.5" />
              Large
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
          <span className="font-mono-data text-xs text-slate-500 dark:text-slate-400">
            Click any drawing to zoom 100%–300%
          </span>
        </div>
      </div>

      {/* CAD Drawing Gallery — Large default view keeps every label sharp and readable */}
      <section className={viewMode === 'large' ? 'grid gap-8 grid-cols-1' : 'grid gap-6 md:grid-cols-2'}>
        {visible.map((drawing, idx) => (
          <article
            key={drawing.id}
            onClick={() => {
              setSelectedIdx(idx);
              setZoom(1);
            }}
            className={`group flex flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 hover:border-[#ff5c1b] transition-all cursor-pointer ${
              viewMode === 'grid' && drawing.category === 'circuit' ? 'md:col-span-2' : ''
            }`}
          >
            {/* Original crisp white CAD paper surface at natural aspect ratio */}
            <div className="relative bg-white border-b border-slate-200 dark:border-slate-800 p-3 sm:p-5 overflow-hidden">
              <div className="w-full overflow-hidden rounded bg-white flex items-center justify-center">
                <img
                  src={assetUrl(drawing.image)}
                  alt={`${drawing.ref} — ${drawing.title}`}
                  referrerPolicy="no-referrer"
                  loading={idx < 3 ? 'eager' : 'lazy'}
                  className={`block w-full h-auto bg-white object-contain ${
                    viewMode === 'large'
                      ? 'max-h-[82vh]'
                      : drawing.category === 'circuit'
                        ? 'max-h-[620px]'
                        : 'max-h-[380px]'
                  }`}
                />
              </div>
              <span className="absolute right-5 top-5 inline-flex items-center gap-1.5 rounded-md bg-slate-950/88 px-3 py-1.5 text-[11px] font-mono-data text-white shadow-sm group-hover:bg-[#ff5c1b] transition-colors">
                <Maximize2 className="h-3.5 w-3.5" />
                Open &amp; zoom 300%
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 font-mono-data text-[11px]">
                  <span className="font-semibold text-[#ea580c] dark:text-[#ff5c1b]">
                    {drawing.ref}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">{drawing.fig}</span>
                </div>
                <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {drawing.title}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {drawing.subtitle}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-2.5 text-xs pt-3 border-t border-slate-200 dark:border-slate-800">
                {drawing.specs.map((s) => (
                  <div key={s.k} className="rounded-lg bg-slate-50 dark:bg-slate-900/70 px-3 py-2">
                    <dt className="text-[10.5px] text-slate-500 dark:text-slate-400">{s.k}</dt>
                    <dd className="mt-0.5 font-mono-data font-semibold text-slate-900 dark:text-slate-100">
                      {s.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        ))}
      </section>

      {/* Supporting PDF Technical Tables: Appendix A Cost Breakdown & Table 4.5 I2C Map */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <p className="font-mono-data text-[11px] text-[#ea580c] dark:text-[#ff5c1b]">
              Appendix A · Bill of Materials
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              Subsystem cost breakdown (77 items · ₹43,535)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 font-mono-data uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-5">Subsystem</th>
                  <th className="py-2.5 px-3 text-right">Items</th>
                  <th className="py-2.5 px-4 text-right">Cost</th>
                  <th className="py-2.5 px-5">Principal items</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {APPENDIX_A_BOM.map((row) => (
                  <tr key={row.subsystem}>
                    <td className="py-2.5 px-5 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.subsystem}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-data text-slate-500 dark:text-slate-400">
                      {row.items}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-data font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.cost}
                    </td>
                    <td className="py-2.5 px-5 text-slate-600 dark:text-slate-400">
                      {row.parts}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 dark:bg-slate-900/60 font-semibold">
                  <td className="py-3 px-5 text-slate-900 dark:text-white">Total, all phases</td>
                  <td className="py-3 px-3 text-right font-mono-data text-slate-900 dark:text-white">77</td>
                  <td className="py-3 px-4 text-right font-mono-data text-[#ff5c1b]">₹43,535</td>
                  <td className="py-3 px-5 text-slate-500 dark:text-slate-400 font-normal">
                    Lab supports filament &amp; charger
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <p className="font-mono-data text-[11px] text-sky-700 dark:text-sky-400">
              Table 4.5 · Electronics Bus
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">
              I2C address allocation
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 font-mono-data uppercase text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-4">Addr</th>
                  <th className="py-2.5 px-3">Device</th>
                  <th className="py-2.5 px-4">Strapping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {I2C_MAP.map((row) => (
                  <tr key={row.addr}>
                    <td className="py-2.5 px-4 font-mono-data font-bold text-[#ff5c1b]">{row.addr}</td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{row.dev}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{row.fn}</p>
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">{row.strap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Full-Screen Zoomable CAD Sheet Lightbox */}
      {selected && selectedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.ref} — ${selected.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/92 backdrop-blur-md"
          onClick={() => {
            setSelectedIdx(null);
            setZoom(1);
          }}
        >
          {/* Top toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#05070a]/95 px-4 sm:px-6 py-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="font-mono-data text-[11px] text-[#ff5c1b]">
                {selected.ref} · {selected.fig} ({selectedIdx + 1} / {visible.length})
              </p>
              <h3 className="text-sm sm:text-base font-bold truncate">{selected.title}</h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => applyZoom(zoom - 0.25)}
                disabled={zoom <= 1}
                aria-label="Zoom out"
                title="Zoom out (-)"
                className="rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed p-2 cursor-pointer"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              {[1, 1.5, 2, 3].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => applyZoom(preset)}
                  className={`rounded-md border px-2.5 py-1.5 font-mono-data text-xs transition-colors cursor-pointer ${
                    Math.abs(zoom - preset) < 0.05
                      ? 'border-[#ff5c1b] bg-[#ff5c1b] text-white font-semibold'
                      : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {Math.round(preset * 100)}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => applyZoom(zoom + 0.25)}
                disabled={zoom >= 3}
                aria-label="Zoom in"
                title="Zoom in (+)"
                className="rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed p-2 cursor-pointer"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <a
                href={assetUrl(selected.image)}
                target="_blank"
                rel="noopener noreferrer"
                title="Open full resolution image"
                className="rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 p-2 ml-1"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href={assetUrl(selected.image)}
                download={`${selected.id}.png`}
                title="Download PNG"
                className="rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 p-2"
              >
                <Download className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSelectedIdx(null);
                  setZoom(1);
                }}
                aria-label="Close viewer"
                className="rounded-md bg-[#ff5c1b] hover:bg-[#e54e10] p-2 ml-1 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* True scrollable & drag-to-pannable CAD canvas (no flexbox shrink or corner clipping) */}
          <div
            ref={scrollRef}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheelZoom}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`flex-1 overflow-auto bg-[#0c111b] p-4 sm:p-6 select-none ${
              zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
          >
            <div
              onDoubleClick={() => applyZoom(zoom < 1.9 ? 2 : zoom < 2.9 ? 3 : 1)}
              className="mx-auto shrink-0 rounded-lg bg-white p-2 sm:p-3 shadow-2xl"
              style={{
                width: `${scaledSheetWidth}px`,
                minWidth: `${scaledSheetWidth}px`,
              }}
            >
              <img
                src={assetUrl(selected.image)}
                alt={`${selected.ref} — ${selected.title}`}
                referrerPolicy="no-referrer"
                draggable={false}
                className="block w-full h-auto bg-white"
              />
            </div>
          </div>

          {/* Bottom navigation & engineering notes bar */}
          <div
            className="border-t border-slate-800 bg-[#05070a]/95 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="max-w-3xl leading-relaxed line-clamp-2">{selected.notes}</p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setSelectedIdx((selectedIdx - 1 + visible.length) % visible.length);
                  setZoom(1);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-white cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedIdx((selectedIdx + 1) % visible.length);
                  setZoom(1);
                }}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-white cursor-pointer"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom door navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(6)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Door 06
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(8)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Next door: Team &amp; contact (Door 08)
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
