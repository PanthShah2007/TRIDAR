import type { ProjectData } from '../types';

export const DEFAULT_PROJECT_DATA: ProjectData = {
  meta: {
    name: 'TRIDAR',
    tagline: 'Multi-sensor structural inspection drone platform',
    status: 'In development',
    edition: 'Edition 2',
    org: 'Incubation Centre, Nirma University',
    location: 'Ahmedabad, Gujarat, India',
    category: 'DGCA Small Category · 4.30 kg AUW',
  },
  heroSpecs: [
    { label: 'Take-off weight', value: '4.30 kg', detail: '0.70 kg sensor head · T/W 1.79' },
    { label: 'Flight endurance', value: '~17 min', detail: 'To 40% RTL · 9–10 min sorties' },
    { label: 'Optical detail', value: '0.58 mm', detail: 'Per pixel at 6 m stand-off' },
    { label: 'Time sync', value: '≤ 1 ms', detail: 'Single GPS-locked software clock' },
  ],
  components: [
    {
      id: 'unitree-l2',
      category: 'Sensors',
      name: '3D Solid-State LiDAR (L2)',
      subtitle: '360° × 96° scanning with integrated IMU',
      image: '/src/assets/images/part_lidar_mid360_1797675344703.jpg',
      role: 'Captures metric 3D geometry of bridge decks, girders, piers, and spalling while its onboard inertial unit supports continuous odometry.',
      specs: [
        { k: 'Field of view', v: '360° H × 96° V' },
        { k: 'Point rate', v: '64,000 pts/s' },
        { k: 'Range accuracy', v: '±2 cm' },
        { k: 'Mass / Link', v: '230 g · Ethernet' },
      ],
    },
    {
      id: 'rpi-hq-cam',
      category: 'Sensors',
      name: '12.3 MP RGB Optical Camera',
      subtitle: 'Sony IMX477 sensor + 16 mm C-mount lens',
      image: '/src/assets/images/part_rgb_camera_1797675342875.jpg',
      role: 'Native CSI capture on the companion computer at 10 fps. Resolves 0.58 mm/pixel at 6 m stand-off (0.39 mm at 4 m) for crack-width quantification.',
      specs: [
        { k: 'Resolution', v: '4,056 × 3,040 px' },
        { k: 'Pixel pitch', v: '1.55 µm · 6.29 × 4.71 mm' },
        { k: 'Ground detail', v: '0.58 mm/px @ 6 m' },
        { k: 'Mass', v: '50 g body + ~60 g lens' },
      ],
    },
    {
      id: 'infiray-tiny1c',
      category: 'Sensors',
      name: 'Radiometric LWIR Thermal Core',
      subtitle: 'Long-wave infrared temperature mapping',
      image: '/src/assets/images/part_thermal_core_1797675347005.jpg',
      role: 'Records calibrated temperature per pixel in radiometric mode to expose trapped moisture, seepage paths, and subsurface concrete delamination.',
      specs: [
        { k: 'Resolution', v: '256 × 192 / 256 × 384 radiometric' },
        { k: 'Sensitivity', v: '< 50 mK NETD (8–14 µm)' },
        { k: 'Thermal accuracy', v: '±0.03 °C map residual' },
        { k: 'Mass / Link', v: '~25 g · USB 3 interface' },
      ],
    },
    {
      id: 'pixhawk-m10',
      category: 'Compute & Control',
      name: 'Pixhawk 6C Mini & GNSS Mast',
      subtitle: 'ArduCopter 4.7 dual-IMU flight controller',
      image: '/src/assets/images/part_gnss_zedf9p_1797675343204.jpg',
      role: 'Executes EKF3 state estimation, cascaded attitude PID loops, geofence failsafes (100 m / 30 m), and broadcasts GPS time to the companion computer.',
      specs: [
        { k: 'Autopilot', v: 'ArduCopter 4.7 · H7 dual-IMU' },
        { k: 'Power monitoring', v: 'Analog voltage & current module' },
        { k: 'GNSS / Compass', v: 'u-blox M10 + external compass' },
        { k: 'RC link', v: '2.4 GHz ELRS diversity' },
      ],
    },
    {
      id: 'rpi5-companion',
      category: 'Compute & Control',
      name: 'Companion Compute & Storage',
      subtitle: 'Embedded Linux recorder & clock master',
      image: '/src/assets/images/part_sync_board_1797675348634.jpg',
      role: 'Runs Ubuntu 24.04 with ROS 2 Jazzy and clock synchronization, logging LiDAR, RGB, and thermal streams onto fast NVMe storage under one epoch.',
      specs: [
        { k: 'Compute', v: '4 GB RAM + active cooling' },
        { k: 'Storage', v: '256 GB NVMe SSD + microSD' },
        { k: 'Power rail', v: 'Isolated 5 V 5 A UBEC' },
        { k: 'Autopilot link', v: 'MAVLink 2 · 921,600 baud' },
      ],
    },
    {
      id: 'holybro-x650',
      category: 'Airframe & Power',
      name: '650 mm Carbon Quad-X Airframe',
      subtitle: 'Folding chassis & high-current 6S3P pack',
      image: '/src/assets/images/tridar_hero_drone_1797675344430.jpg',
      role: 'Rigid carbon-fibre folding airframe with 330KV brushless propulsion, 45A ESCs, and 15.5-inch carbon propellers engineered for high payload stability.',
      specs: [
        { k: 'Wheelbase / Props', v: '650 mm · 15.5″ carbon' },
        { k: 'Propulsion', v: '4× MN4014 330KV · 45A ESC' },
        { k: 'Battery', v: '22.2 V 12.6 Ah 6S3P Li-ion' },
        { k: 'Hover / T/W', v: '22.4 A · 1.79× thrust margin' },
      ],
    },
  ],
  demoVideos: [
    {
      id: 'lidar-bridge',
      youtubeId: 'OrfLViO_rHo',
      title: 'Bridge LiDAR point cloud accuracy demo',
      source: 'Reference field flight',
      summary: 'Real-world bridge girder LiDAR capture illustrating 3D point-cloud registration checked against survey ground control.',
    },
    {
      id: 'thermal-deck',
      youtubeId: 'OWkMUtjSuKE',
      title: 'Infrared bridge deck delamination inspection',
      source: 'Research field test',
      summary: 'Thermographic bridge deck testing showing subsurface concrete delamination invisible to ordinary optical photography.',
    },
  ],
  missionContext: {
    title: 'Why modern highway and structural audits need multi-sensor drones',
    summary:
      'National highway programs increasingly rely on recurring aerial documentation across construction and maintenance lifecycles—creating chronological records for asset oversight and safety auditing.',
    gap:
      'Standard video flights show visible surface condition but cannot measure millimetre crack widths, quantify spalling volumes, or expose hidden moisture. TRIDAR fuses 3D LiDAR, high-resolution RGB, and radiometric thermal into one geo-referenced engineering dataset.',
    highlights: [
      'Eliminates heavy scaffolding and lane closures during preliminary structural sweeps',
      'Combines geometric, visual, and thermal evidence inside one shared coordinate frame',
      'Produces repeatable baseline models for longitudinal defect comparison over time',
    ],
  },
  faq: [
    {
      q: 'What is TRIDAR?',
      a: 'TRIDAR is a 4.30 kg multi-sensor structural inspection drone platform currently in development. Built on a 650 mm carbon Quad-X airframe running ArduCopter 4.7, it integrates 3D LiDAR, 12.3 MP RGB optics, and radiometric thermal imaging synchronized to one GPS-locked clock.',
    },
    {
      q: 'How does the single-clock time synchronization work?',
      a: 'The flight controller broadcasts GPS time over MAVLink to the onboard companion computer, which disciplines its system clock in software. Gyroscope cross-correlation verifies residual inter-sensor lag to within 1 ms during post-processing.',
    },
    {
      q: 'What crack detail can the optical sensor resolve?',
      a: 'With a 16 mm C-mount lens on the 12.3 MP IMX477 sensor, one pixel spans 0.58 mm at a 6 m stand-off and 0.39 mm at 4 m. On validation wall testing, a 24.0 mm reference crack measured 24.3 mm.',
    },
    {
      q: 'How long can the aircraft stay airborne?',
      a: 'With a 0.70 kg sensor head (4.30 kg all-up weight) and 6S3P 12.6 Ah battery pack, estimated hover endurance to the 40% Return-to-Launch reserve is approximately 17 minutes. Inspection sorties are planned in 9–10 minute segments.',
    },
    {
      q: 'How does it comply with Indian UAV regulations?',
      a: 'At 4.30 kg, the platform falls under the DGCA Small category (2–25 kg) of Drone Rules 2021. Operations require DigitalSky UIN registration, a Remote Pilot Certificate (RPC), third-party liability insurance, green-zone clearance, and asset-owner permission.',
    },
    {
      q: 'Why was the payload trimmed to 0.70 kg?',
      a: 'Simulation safety sweeps showed an earlier heavier configuration carried insufficient thrust margin on 330KV motors. Reducing total takeoff weight to 4.30 kg raised the conservative thrust-to-weight ratio to 1.79×, improving wind rejection and emergency recovery margin.',
    },
    {
      q: 'Who performs final structural severity sign-off?',
      a: 'TRIDAR generates calibrated visual, geometric, and thermal evidence inside a structured defect register. Engineering severity classification and structural sign-off remain the responsibility of qualified civil and structural engineers.',
    },
    {
      q: 'What stage is the project currently in?',
      a: 'TRIDAR is actively in development. Flight-control simulations, optical calibration workflows, and offline sensor-fusion verification pipelines are complete on benchmark datasets while physical hardware integration and staged flight testing advance.',
    },
  ],
  compare: {
    cols: ['Criteria', 'Manual & Scaffolding', 'Basic RGB Drones', 'TRIDAR Platform'],
    rows: [
      ['Site Access Requirement', 'Heavy scaffolding, ropes, or cranes', 'Non-contact aerial access', 'Non-contact aerial access'],
      ['Inspection Modalities', 'Visual check & sounding hammer', 'Visible RGB imagery only', '3D LiDAR + RGB + Radiometric Thermal'],
      ['Cross-Sensor Alignment', 'Manual field sketches', 'Uncalibrated separate passes', 'Single GPS-locked coordinate epoch'],
      ['Subsurface Moisture View', 'Limited / localized contact', 'Not available', 'Calibrated LWIR thermal overlay'],
      ['Output Deliverable', 'Written field notes & photos', 'Raw video / photo archive', 'Unified 3D model & defect register'],
    ],
  },
  roadmap: [
    {
      phase: 'Phase 01',
      status: 'Completed',
      title: 'Architecture, Simulation & Fusion Pipeline',
      description:
        'Finalized Edition 2 mass budget (4.30 kg), CAD documentation package, Gazebo + ArduPilot SITL safety suite (31/34 passed), and end-to-end offline calibration and fusion verification.',
      milestones: [
        '10-sheet third-angle vector CAD package',
        'SITL safety validation suite (31/34 checks)',
        'Practice-track lens, sync, RGB, thermal & ENU pipeline',
      ],
    },
    {
      phase: 'Phase 02',
      status: 'In progress',
      title: 'Airframe Integration & Bare-Drone Flight Testing',
      description:
        'Assembly of the 650 mm carbon airframe, power-chain verification, props-off failsafe validation, tethered hover checks, vibration logging, and harmonic notch tuning.',
      milestones: [
        'Bench safety & motor-direction verification',
        'Tethered 2 m hover and current-draw baseline',
        'AltHold/Loiter tuning and geofence checks',
      ],
    },
    {
      phase: 'Phase 03',
      status: 'Planned',
      title: 'Tri-Sensor Payload & Companion Stack',
      description:
        'Rigid mounting of the 0.70 kg LiDAR, RGB, and thermal payload head alongside the embedded ROS 2 Jazzy recorder and dedicated isolated power rail.',
      milestones: [
        'Vibration-isolated sensor plate mounting',
        'Live MAVLink time-sync and NVMe logging verification',
        'Re-tune PID and notch filters under full payload',
      ],
    },
    {
      phase: 'Phase 04',
      status: 'Planned',
      title: 'Controlled Field Validation & Baseline Audits',
      description:
        'Short autonomous survey passes on test concrete structures to validate metric crack measurement, thermal anomaly detection, and repeatable reporting workflows.',
      milestones: [
        'Autonomous waypoint pass with safe RTL',
        'Full fused dataset capture & ENU alignment',
        'Engineering review of defect register output',
      ],
    },
  ],
  fusionSteps: [
    {
      step: '01',
      title: 'Intrinsic Lens Calibration',
      input: 'Multi-angle calibration target frames',
      method: 'Checkerboard camera calibration & distortion modeling',
      result: '0.152 px reprojection error · focal length within 0.05%',
      plain: 'Determines exact focal length and radial distortion so 3D laser points project cleanly onto corresponding image pixels.',
      verified: 'Verified offline',
    },
    {
      step: '02',
      title: 'Inter-Sensor Time Alignment',
      input: 'LiDAR IMU & flight controller gyro streams',
      method: 'Gyroscope cross-correlation residual estimation',
      result: 'Correlation 1.00 · 23.5 ms measured vs 23.0 ms reference',
      plain: 'Detects and compensates small millisecond clock offsets between independent sensors to eliminate motion smear.',
      verified: 'Within 1 ms',
    },
    {
      step: '03',
      title: 'Occlusion-Aware RGB Coloring',
      input: '3D point cloud, trajectory & synchronized photos',
      method: 'Depth-buffered perspective projection with visibility filtering',
      result: '139,215 / 310,000 visible points textured · 99% fit',
      plain: 'Filters hidden background points before applying crisp visible-light texture onto front structural faces.',
      verified: '99% color fit',
    },
    {
      step: '04',
      title: 'Radiometric Thermal Mapping',
      input: 'Calibrated LWIR frames & thermal extrinsics',
      method: 'Per-point floating-point temperature attribute projection',
      result: '118,120 points mapped · ±0.03 °C map residual',
      plain: 'Stores quantitative temperature values on every 3D point so moisture and hollow zones (+4 °C ΔT) stand out clearly.',
      verified: '±0.03 °C',
    },
    {
      step: '05',
      title: 'Global Coordinate Registration',
      input: 'Local LiDAR trajectory & filtered GNSS fixes',
      method: 'Open-sky GNSS rigid alignment to East-North-Up (ENU)',
      result: 'Heading within 0.4° · 1.02 m median residual',
      plain: 'Discards noisy under-deck satellite observations and anchors the rigid 3D model to Earth coordinates.',
      verified: 'Within 0.4°',
    },
    {
      step: '06',
      title: 'Metric Defect Measurement',
      input: 'Registered point cloud & high-res crack frames',
      method: 'Range-corrected pixel-to-millimetre projection',
      result: '24.3 mm measured vs 24.0 mm reference crack width',
      plain: 'Converts annotated visual defects directly into physical millimetre measurements inside a structured CSV register.',
      verified: '0.3 mm delta',
    },
  ],
  testLadder: [
    { n: 1, title: 'Software-in-the-loop simulation', check: 'Gazebo Harmonic + ArduPilot SITL (31/34 passed)', status: 'Passed' },
    { n: 2, title: 'Bench checks (props off)', check: 'Current limiter, motor order, failsafe logic', status: 'Next' },
    { n: 3, title: 'Tethered 2 m hover', check: 'Safety-tethered spool-up & bare hover draw check', status: 'Planned' },
    { n: 4, title: 'Free hover (Stabilize)', check: 'Unloaded 1–2 m hover & thermal touch check', status: 'Planned' },
    { n: 5, title: 'AltHold & Loiter stability', check: 'Vibration RMS verification & throttle learning', status: 'Planned' },
    { n: 6, title: 'Notch filter & AutoTune', check: 'Attenuate ~73 Hz peaks & tune attitude gains', status: 'Planned' },
    { n: 7, title: 'Failsafes & geofence', check: 'RTL switch, 100 m / 30 m fence, low-battery RTL', status: 'Planned' },
    { n: 8, title: 'Dummy-mass to live payload', check: 'Verify 22.4 A hover & thrust margin at 4.30 kg', status: 'Planned' },
    { n: 9, title: 'Short autonomous pass', check: 'Controlled waypoint test with automatic RTL', status: 'Planned' },
    { n: 10, title: 'Full tri-sensor sortie', check: '≤ 10 min flight logging fused 3D dataset', status: 'Planned' },
  ],
  faults: [
    { id: 'F1', label: 'Hairline deck crack', size: '0.58 mm/px', sensor: 'RGB' },
    { id: 'F2', label: 'Damp / hollow girder patch', size: '+4 °C ΔT', sensor: 'Thermal' },
    { id: 'F3', label: 'Spalling on pier P1', size: '±2 cm 3D', sensor: 'LiDAR' },
  ],
  team: [
    {
      name: 'Panth Shah',
      role: 'Airframe & Flight Systems',
      discipline: 'Electronics & Communication',
      focus: '650 mm carbon platform assembly, power distribution, propulsion testing, vibration-isolated payload mount, and flight testing.',
    },
    {
      name: 'Manas Shukla',
      role: 'Hardware & Synchronization',
      discipline: 'Electronics & Communication',
      focus: 'Timing architecture, sensor electrical integration, wiring harnesses, EMI mitigation, and bench diagnostics.',
    },
    {
      name: 'Prem Shah',
      role: 'Autopilot & Embedded Systems',
      discipline: 'Electronics & Communication',
      focus: 'ArduCopter 4.7 configuration, companion computer ROS 2 Jazzy stack, clock discipline, and SITL safety validation.',
    },
    {
      name: 'Tanishk Joshi',
      role: 'Perception & Sensor Fusion',
      discipline: 'AI & Machine Learning',
      focus: '3D LiDAR mapping, RGB/thermal projection, calibration workflows, metric crack measurement, and reporting schema.',
    },
  ],
  mentors: {
    faculty: 'Dr. Bhupendra D. Fataniya · Incubation Centre, Institute of Technology, Nirma University',
    advisors: 'Dr. Jaykumar Shukla & Mr. Ravikiran Vaidya · Structural & Geotechnical Engineering Advisors',
  },
};

export const formatNumber = (n: number, decimals = 0): string =>
  n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
