export type CadCategory =
  | 'All'
  | 'Overview'
  | 'Orthographic'
  | 'Structure'
  | 'Propulsion'
  | 'Payload'
  | 'Avionics'
  | 'Electrical';

export interface CadSheetMeta {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  category: Exclude<CadCategory, 'All'>;
  scale: string;
  revision: string;
  keyDimensions: string[];
  description: string;
  notes: string[];
}

export const CAD_CATEGORIES: CadCategory[] = [
  'All',
  'Overview',
  'Orthographic',
  'Structure',
  'Propulsion',
  'Payload',
  'Avionics',
  'Electrical',
];

export const TRIDAR_CAD_SHEETS: CadSheetMeta[] = [
  {
    id: 1,
    code: 'TRIDAR-01',
    title: 'General Arrangement & Isometric Assembly',
    subtitle: 'Holybro X650 V2 · Tri-Sensor Bridge Inspection Drone · 4.30 kg AUW',
    category: 'Overview',
    scale: '1 : 6',
    revision: 'REV 2.0',
    keyDimensions: ['650 mm Wheelbase', '1,044 mm Tip-to-Tip', '495 mm Height', '4.30 kg AUW'],
    description:
      'Complete isometric assembly showing the carbon Quad-X airframe, dual payload rails, 6S3P P42A battery pack, Pixhawk 6C Mini autopilot, Raspberry Pi 5 stack, Micro M10 GPS mast, and rigid 0.70 kg tri-sensor head with full balloon callouts.',
    notes: [
      'ArduPilot Quad-X motor order: M1 FR CCW, M2 BL CCW, M3 FL CW, M4 BR CW.',
      'Center of gravity balanced on vertical Z axis via battery aft vs. sensor head forward.',
      'All fasteners M3 stainless steel with medium-strength threadlocker (blue).',
    ],
  },
  {
    id: 2,
    code: 'TRIDAR-02',
    title: 'Orthographic Views (Top, Front & Right)',
    subtitle: 'Third-angle projection · Principal envelope & rotor clearance',
    category: 'Orthographic',
    scale: '1 : 8',
    revision: 'REV 2.0',
    keyDimensions: ['Ø650 mm Diagonal', 'Ø394 mm Props (15.5")', '370 mm Skid Track', '440 mm Skid Length'],
    description:
      'Aligned Top, Front, and Right orthographic elevations detailing rotor swept discs, forward nose datum, deck clearance, landing skid stance, Micro M10 mast offset, and sensor head ground clearance.',
    notes: [
      'Minimum clearance between adjacent 15.5" propeller tips: 66 mm.',
      'Sensor head underside sits ≥ 110 mm above ground plane (y = 0 datum).',
      'External compass arrow and Pixhawk 6C Mini arrow both point toward -Z (Nose).',
    ],
  },
  {
    id: 3,
    code: 'TRIDAR-03',
    title: 'Center Plates, Arms & Folding Joint',
    subtitle: '240 mm lower & 220 mm upper carbon plates · Ø20 mm booms',
    category: 'Structure',
    scale: '1 : 4',
    revision: 'REV 2.0',
    keyDimensions: ['240 × 240 mm Lower', '220 × 220 mm Upper', '48 mm Standoffs', 'Ø20 mm Carbon Tubes'],
    description:
      'Fabrication detail of upper and lower matte 3K twill carbon plates with 160 × 160 mm standoff grid, arm clamp folding arcs for field transport, and boom cross-section.',
    notes: [
      'Plate thickness: 2.0 mm 3K twill carbon-fibre sheet, beveled edges.',
      'Folding clamps anodized aluminium with quick-release thumb collar.',
      'Standoffs: 4× M6/M3 CNC aluminium spacers (48 mm internal bay height).',
    ],
  },
  {
    id: 4,
    code: 'TRIDAR-04',
    title: 'Landing Gear & Dual Payload Rail System',
    subtitle: 'Carbon skids & 10 × 320 mm rail mount · CG balance',
    category: 'Structure',
    scale: '1 : 5',
    revision: 'REV 2.0',
    keyDimensions: ['370 mm Track Width', '440 mm Skid Length', '96 mm Rail Spacing', '270 mm Deck Height'],
    description:
      'Front and side structural views of the angled landing legs, horizontal Ø16 mm/Ø10 mm skids with rubber end caps, dual suspended carbon rails, and fore/aft CG balance positioning.',
    notes: [
      'Payload rails allow ±25 mm sliding trim for exact CG centering.',
      'Battery pack mounted aft (+60 mm) counterbalances 0.70 kg sensor head (−145 mm).',
      'Rubber caps absorb touchdown shock and prevent slip on concrete decks.',
    ],
  },
  {
    id: 5,
    code: 'TRIDAR-05',
    title: 'Propulsion Module & Thrust Margin',
    subtitle: 'MN4014 330KV · Tekko32 F4 45A ESC · Gemfan 1555',
    category: 'Propulsion',
    scale: '1 : 2',
    revision: 'REV 2.0',
    keyDimensions: ['330 KV Brushless', '45 A 6S ESC', '1.92 kg/motor Max', 'T/W 1.79 @ 4.30 kg'],
    description:
      'Section view of the T-Motor MN4014 330KV stator/bell assembly, Tekko32 F4 45A arm-mounted ESC pod, Gemfan 1555 airfoil blade planform, and cautious thrust-to-weight chart.',
    notes: [
      'Conservative bench data: 1.92 kg/motor → 7.68 kg total max thrust.',
      'Hover load at 4.30 kg AUW: ~1.075 kg/motor (~4,400 RPM, ~22.4 A total).',
      'Confirm 2 CW + 2 CCW propellers before first spool-up test.',
    ],
  },
  {
    id: 6,
    code: 'TRIDAR-06',
    title: '0.70 kg Tri-Sensor Inspection Head',
    subtitle: 'Unitree L2 · Pi HQ IMX477 16 mm · InfiRay Tiny1-C',
    category: 'Payload',
    scale: '1 : 2',
    revision: 'REV 2.0',
    keyDimensions: ['140 × 90 mm Plate', '52 mm Baselines', '0.70 kg Total', '4× Rubber Dampers'],
    description:
      'Front, bottom, and side mounting drawings for the vibration-isolated 2 mm carbon sensor plate rigidly co-mounting the Unitree 4D LiDAR L2, Raspberry Pi HQ Camera, and InfiRay Tiny1-C thermal core.',
    notes: [
      'Rigid plate preserves factory-calibrated extrinsics across sorties.',
      '4× elastomer dampers tuned to reject ~73 Hz motor/prop harmonics.',
      'RGB lens (left, −52 mm) & thermal core (right, +52 mm) flank L2 datum.',
    ],
  },
  {
    id: 7,
    code: 'TRIDAR-07',
    title: 'Sensor Coverage, FOV & Stand-Off Envelope',
    subtitle: 'Inspection geometry @ 4 m and 6 m bridge wall distance',
    category: 'Payload',
    scale: '1 : 40',
    revision: 'REV 2.0',
    keyDimensions: ['360° × 96° LiDAR', '0.58 mm/px @ 6 m', '0.39 mm/px @ 4 m', '±0.03 °C Thermal'],
    description:
      'Plan and side optical geometry proving full RGB, thermal, and LiDAR overlap on bridge girders and piers with zero propeller occlusion in the forward inspection zone.',
    notes: [
      'IMX477 (16 mm C-mount): 2.35 × 1.76 m frame @ 6 m (4,056 × 3,040 px).',
      'Unitree L2 captures 64,000 pts/s at ±2 cm range accuracy.',
      'Thermal LWIR overlay matches damp/hollow zones inside RGB/LiDAR cloud.',
    ],
  },
  {
    id: 8,
    code: 'TRIDAR-08',
    title: 'Avionics Stack & Vertical Exploded Section',
    subtitle: 'Z-axis stack-up from landing skids to GPS puck',
    category: 'Avionics',
    scale: '1 : 5',
    revision: 'REV 2.0',
    keyDimensions: ['y = 0 Ground Datum', '48 mm Inner Bay', '+185 mm GPS Puck', '256 GB NVMe'],
    description:
      'Exploded vertical cross-section showing layer-by-layer mechanical integration: GPS mast, Pixhawk 6C Mini on damping pads, upper plate, Raspberry Pi 5 + NVMe HAT+ + RP3 V2 ELRS, lower plate, rails, battery, and payload head.',
    notes: [
      'GPS puck elevated 145 mm above upper plate to clear battery magnetic field.',
      'RP3 V2 diversity antennas routed at 90° orthogonal orientation.',
      'Pi 5 active cooler exhausts freely through open side gap between plates.',
    ],
  },
  {
    id: 9,
    code: 'TRIDAR-09',
    title: 'Power Distribution & Battery Harness Schematic',
    subtitle: '6S3P P42A · PM02 V3 · 5 V 5 A UBEC · Smoke Stopper',
    category: 'Electrical',
    scale: 'N.T.S.',
    revision: 'REV 2.0',
    keyDimensions: ['22.2 V Nom (25.2 V Max)', '12,600 mAh / 110 A', '22.4 A Hover', '20.4 V RTL (40%)'],
    description:
      'Complete electrical power distribution diagram from the Pro-Range P42A 6S3P pack through XT90/XT60 adapter, PM02 V3 analog module, 4× Tekko32 45A ESCs, and isolated 5 V 5 A UBEC feeding Raspberry Pi 5.',
    notes: [
      'CRITICAL: Never power Raspberry Pi 5 from Pixhawk 6C Mini 5 V rail.',
      'Use PM02 V3 analog module (BATT_MONITOR = 4); avoid PM02D/PM03D digital.',
      'Inline DIY 12 V bulb smoke stopper used on every post-build power-up.',
    ],
  },
  {
    id: 10,
    code: 'TRIDAR-10',
    title: 'Avionics Wiring & 1-Clock Sync Architecture',
    subtitle: 'Pixhawk 6C Mini pinouts · MAVLink · Ethernet · CSI · USB 3',
    category: 'Electrical',
    scale: 'N.T.S.',
    revision: 'REV 2.0',
    keyDimensions: ['TELEM1 921.6 kbps', 'TELEM2 ELRS 420k', 'Ethernet 192.168.1.2', '≤ 1 ms Sync'],
    description:
      'Full signal interconnection diagram mapping every Pixhawk 6C Mini port (TELEM1/2, GPS2, POWER1, PWM 1–4) and Raspberry Pi 5 sensor interface (Unitree L2 Ethernet, HQ Camera CSI, Tiny1-C USB 3) locked to one GPS epoch clock.',
    notes: [
      'Pixhawk sends GPS time via MAVLink SYSTEM_TIME to Pi 5 chrony daemon.',
      'Cross-correlation check (sync_check.py) verifies delay within 1 ms.',
      'Geofence set to 100 m radius / 30 m ceiling; RTL trigger on RC loss or 40% battery.',
    ],
  },
];

export const TRIDAR_MASS_BUDGET = [
  { subsystem: 'Holybro X650 V2 Frame + Motors/ESCs/Props', mass: '2.00 kg', share: '46.5%', cost: '₹1,03,609' },
  { subsystem: 'Pro-Range P42A 6S3P 12.6 Ah Battery Pack', mass: '1.30 kg', share: '30.2%', cost: '₹12,749' },
  { subsystem: '0.70 kg Tri-Sensor Head (L2 + HQ + Tiny1-C + Mount)', mass: '0.70 kg', share: '16.3%', cost: '₹74,244' },
  { subsystem: 'Avionics (Pixhawk 6C Mini, Pi 5, NVMe, M10, ELRS)', mass: '0.30 kg', share: '7.0%', cost: '₹56,197' },
];
