import React from 'react';
import { type CadPalette, Callout, DimH, DimV, FONT_MONO, ViewTitle } from './cadPrimitives';

export const Sheet06TriSensorHead: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Front view of 140x90 mm Tri-Sensor plate */}
    <g transform="translate(320, 290)">
      <line x1={-200} y1={0} x2={200} y2={0} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
      <line x1={0} y1={-150} x2={0} y2={150} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
      {/* Vibration damper rail bar above */}
      <rect x={-165} y={-110} width={330} height={14} rx={3} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
      {[-112, 112].map((dx) => (
        <g key={dx}>
          <rect x={dx - 16} y={-96} width={32} height={46} rx={8} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.5} />
          <line x1={dx - 12} y1={-80} x2={dx + 12} y2={-80} stroke={p.accent} strokeWidth={1} />
          <line x1={dx - 12} y1={-66} x2={dx + 12} y2={-66} stroke={p.accent} strokeWidth={1} />
        </g>
      ))}
      {/* Main 2 mm carbon cradle plate */}
      <rect x={-188} y={-50} width={376} height={16} rx={3} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />

      {/* Left: Pi HQ Camera + 16 mm lens (-52 mm -> -124 px) */}
      <rect x={-166} y={-34} width={84} height={92} rx={5} fill={p.bgInner} stroke={p.green} strokeWidth={1.8} />
      <circle cx={-124} cy={12} r={28} fill={p.fillPlate} stroke={p.green} strokeWidth={1.8} />
      <circle cx={-124} cy={12} r={17} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.4} />
      <text x={-124} y={84} textAnchor="middle" fill={p.green} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>PI HQ IMX477</text>
      <text x={-124} y={98} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>16 mm · 110 g</text>

      {/* Center: Unitree 4D LiDAR L2 (0 mm) */}
      <rect x={-56} y={-34} width={112} height={82} rx={8} fill={p.fillAlt} stroke={p.cyan} strokeWidth={2} />
      <rect x={-48} y={48} width={96} height={24} rx={12} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.6} />
      <text x={0} y={12} textAnchor="middle" fill={p.cyan} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>UNITREE L2</text>
      <text x={0} y={26} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>4D LiDAR · 230 g</text>
      <text x={0} y={92} textAnchor="middle" fill={p.cyan} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>DATUM (X = 0)</text>

      {/* Right: InfiRay Tiny1-C (+52 mm -> +124 px) */}
      <rect x={86} y={-34} width={76} height={84} rx={5} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.8} />
      <circle cx={124} cy={8} r={22} fill={p.bgInner} stroke={p.accent} strokeWidth={1.8} />
      <circle cx={124} cy={8} r={11} fill={p.fillAccent} stroke={p.purple} strokeWidth={1.4} />
      <text x={124} y={78} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>TINY1-C LWIR</text>
      <text x={124} y={92} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>RADIOMETRIC · 25 g</text>

      <DimH x1={-124} x2={0} y={126} extTop={44} label="52.0 mm" p={p} color={p.green} />
      <DimH x1={0} x2={124} y={126} extTop={44} label="52.0 mm" p={p} color={p.accent} />
      <DimH x1={-188} x2={188} y={-136} extBot={-54} label="140.0 mm PLATE WIDTH" p={p} />
      <ViewTitle x={0} y={176} title="FRONT OPTICAL ELEVATION" sub="RIGID CO-MOUNT FOR CALIBRATED EXTRINSICS" p={p} />
    </g>

    {/* Right: Side section + Bottom hole pattern */}
    <g transform="translate(880, 215)">
      <rect x={-190} y={-120} width={380} height={240} fill={p.bgInner} stroke={p.border} strokeWidth={1.2} />
      <rect x={-96} y={-68} width={192} height={12} fill={p.fillPlate} stroke={p.line} strokeWidth={1.5} />
      {/* Damper */}
      <rect x={-52} y={-56} width={22} height={36} rx={6} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.3} />
      <rect x={30} y={-56} width={22} height={36} rx={6} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.3} />
      {/* Sensor plate */}
      <rect x={-96} y={-20} width={192} height={10} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
      {/* Lens barrel pointing forward (left) */}
      <rect x={-62} y={-10} width={68} height={68} rx={4} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.6} />
      <rect x={-132} y={6} width={70} height={36} rx={3} fill={p.fillPlate} stroke={p.green} strokeWidth={1.6} />
      <line x1={-132} y1={24} x2={-172} y2={24} stroke={p.green} strokeWidth={1} strokeDasharray="4 3" />
      <DimH x1={-96} x2={96} y={84} extTop={-8} label="90.0 mm PLATE DEPTH" p={p} />
      <text x={0} y={108} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>SIDE VIEW · 16 mm C-MOUNT BARREL</text>
    </g>

    <g transform="translate(880, 485)">
      <rect x={-190} y={-108} width={380} height={216} fill={p.bgInner} stroke={p.border} strokeWidth={1.2} />
      <rect x={-124} y={-62} width={248} height={124} rx={10} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
      {[[-94, -40], [94, -40], [-94, 40], [94, 40]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={9} fill={p.bgInner} stroke={p.accent} strokeWidth={1.5} />
      ))}
      <circle cx={0} cy={0} r={26} fill="none" stroke={p.cyan} strokeWidth={1.4} strokeDasharray="4 3" />
      <text x={0} y={4} textAnchor="middle" fill={p.cyan} fontSize={8.8} fontFamily={FONT_MONO}>L2 MOUNT</text>
      <text x={0} y={88} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>BOTTOM PLATE · 4× ELASTOMER DAMPERS</text>
      <text x={0} y={102} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>MASS BUDGET: 0.70 kg TOTAL (INCL. HARNESS)</text>
    </g>
  </g>
);

export const Sheet07SensorCoverage: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Top plan optical coverage cone hitting bridge wall @ 6 m */}
    <g transform="translate(135, 315)">
      {/* Drone icon */}
      <circle cx={42} cy={0} r={28} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
      <text x={42} y={4} textAnchor="middle" fill={p.text} fontSize={9} fontFamily={FONT_MONO} fontWeight={700}>TRIDAR</text>

      {/* LiDAR 360° hint */}
      <circle cx={42} cy={0} r={76} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.2} strokeDasharray="6 4" opacity={0.65} />

      {/* Bridge concrete wall @ 6 m */}
      <rect x={855} y={-205} width={44} height={410} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />
      {Array.from({ length: 14 }, (_, i) => (
        <line key={i} x1={855} y1={-190 + i * 30} x2={899} y2={-172 + i * 30} stroke={p.hatch} strokeWidth={1.2} />
      ))}
      <text x={877} y={-216} textAnchor="middle" fill={p.text} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>BRIDGE DECK / PIER</text>

      {/* 4 m dashed reference line */}
      <line x1={585} y1={-190} x2={585} y2={190} stroke={p.textMuted} strokeWidth={1} strokeDasharray="5 5" />
      <text x={585} y={-198} textAnchor="middle" fill={p.textMuted} fontSize={9.5} fontFamily={FONT_MONO}>4 m (0.39 mm/px)</text>

      {/* LiDAR 96° fan */}
      <polygon points="42,0 855,-190 855,190" fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.5} opacity={0.7} />
      {/* RGB IMX477 22.2° H FOV */}
      <polygon points="42,0 855,-158 855,158" fill="rgba(52, 211, 153, 0.14)" stroke={p.green} strokeWidth={1.8} />
      {/* Thermal LWIR cone */}
      <polygon points="42,0 855,-118 855,118" fill={p.fillAccent} stroke={p.accent} strokeWidth={1.6} strokeDasharray="6 4" />

      {/* Footprint labels on wall */}
      <line x1={845} y1={-158} x2={845} y2={158} stroke={p.green} strokeWidth={4} />
      <text x={828} y={-142} textAnchor="end" fill={p.green} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>RGB FRAME: 2.35 × 1.76 m</text>
      <text x={828} y={-128} textAnchor="end" fill={p.green} fontSize={8.8} fontFamily={FONT_MONO}>0.58 mm/px (4,056 × 3,040)</text>
      <text x={828} y={136} textAnchor="end" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>LWIR THERMAL OVERLAP</text>
      <text x={828} y={150} textAnchor="end" fill={p.accent} fontSize={8.8} fontFamily={FONT_MONO}>256 × 384 radiometric (±0.03 °C)</text>
      <text x={330} y={-96} fill={p.cyan} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>UNITREE L2 · 360° × 96° · 64k pts/s</text>

      <DimH x1={42} x2={855} y={228} extTop={40} label="6.0 m NOMINAL INSPECTION STAND-OFF (ZERO PROP OCCLUSION)" p={p} />
    </g>

    {/* Bottom Summary Metrics Bar */}
    <g transform="translate(100, 568)">
      {[
        { label: 'UNITREE 4D L2', val: '±2 cm · 360°×96°', c: p.cyan },
        { label: 'PI HQ IMX477 (16 mm)', val: '0.58 mm/px @ 6 m', c: p.green },
        { label: 'INFIRAY TINY1-C', val: '< 50 mK NETD · 8–14 µm', c: p.accent },
        { label: 'MEASURED TEST CRACK', val: '24.3 vs 24.0 mm TRUE', c: p.amber },
      ].map((m, i) => (
        <g key={m.label} transform={`translate(${i * 255}, 0)`}>
          <rect x={0} y={0} width={235} height={58} fill={p.bgInner} stroke={m.c} strokeWidth={1.3} />
          <text x={117} y={21} textAnchor="middle" fill={p.textMuted} fontSize={9} fontFamily={FONT_MONO}>{m.label}</text>
          <text x={117} y={42} textAnchor="middle" fill={m.c} fontSize={11.5} fontFamily={FONT_MONO} fontWeight={700}>{m.val}</text>
        </g>
      ))}
    </g>
  </g>
);

export const Sheet08ExplodedSection: React.FC<{ p: CadPalette }> = ({ p }) => {
  const layers = [
    { y: 112, label: 'MICRO M10 GPS + COMPASS', z: '+185 mm', w: 92, h: 16, c: p.cyan, detail: 'Elevated away from battery field' },
    { y: 168, label: 'GPS FOLDING MAST', z: '+110 mm', w: 16, h: 40, c: p.lineMuted, detail: 'Ø12 mm carbon mast' },
    { y: 232, label: 'PIXHAWK 6C MINI (ON DAMPERS)', z: '+56 mm', w: 120, h: 24, c: p.accent, detail: 'Arrow FWD · Dual heated IMU' },
    { y: 288, label: 'UPPER CARBON PLATE', z: '+30 mm', w: 280, h: 14, c: p.line, detail: '220 × 220 × 2 mm 3K carbon' },
    { y: 348, label: 'RASPBERRY PI 5 + NVMe + RP3 V2', z: '+4 mm', w: 185, h: 28, c: p.green, detail: '4 GB · 256 GB NVMe · ELRS 90° ants' },
    { y: 408, label: 'LOWER PLATE + 4× ARMS', z: '−18 mm', w: 320, h: 16, c: p.line, detail: '240 × 240 × 2 mm · 48 mm bay' },
    { y: 462, label: 'DUAL PAYLOAD RAILS (10×320)', z: '−42 mm', w: 260, h: 12, c: p.cyan, detail: '96 mm center spacing' },
    { y: 518, label: 'P42A 6S3P BATTERY & SENSOR HEAD', z: '−88 / −115 mm', w: 290, h: 32, c: p.amber, detail: '1.30 kg aft · 0.70 kg forward' },
    { y: 576, label: 'CARBON LANDING SKIDS (DATUM)', z: '0 mm GND', w: 330, h: 18, c: p.lineMuted, detail: '370 mm track · rubber caps' },
  ];

  return (
    <g>
      <line x1={440} y1={72} x2={440} y2={620} stroke={p.center} strokeWidth={1} strokeDasharray="12 4 2 4" />
      <text x={440} y={64} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>VERTICAL STACK-UP AXIS (Z)</text>

      {layers.map((L) => (
        <g key={L.label}>
          <rect
            x={440 - L.w / 2}
            y={L.y - L.h / 2}
            width={L.w}
            height={L.h}
            rx={3}
            fill={p.fillPlate}
            stroke={L.c}
            strokeWidth={1.7}
          />
          {/* Left Z-elevation badge */}
          <line x1={140} y1={L.y} x2={440 - L.w / 2 - 12} y2={L.y} stroke={p.lineMuted} strokeWidth={0.8} strokeDasharray="4 4" />
          <text x={132} y={L.y + 3.5} textAnchor="end" fill={L.c} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>
            {L.z}
          </text>
          {/* Right callout description */}
          <line x1={440 + L.w / 2 + 12} y1={L.y} x2={690} y2={L.y} stroke={L.c} strokeWidth={1} />
          <circle cx={690} cy={L.y} r={3} fill={L.c} />
          <text x={706} y={L.y - 2} fill={p.text} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>
            {L.label}
          </text>
          <text x={706} y={L.y + 12} fill={p.textMuted} fontSize={9} fontFamily={FONT_MONO}>
            {L.detail}
          </text>
        </g>
      ))}
      <ViewTitle x={440} y={632} title="EXPLODED VERTICAL SECTION A-A" sub="EXPLODED FOR CLARITY · NOMINAL HEIGHT 495 mm" p={p} />
    </g>
  );
};

export const Sheet09PowerSchematic: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Battery Pack */}
    <rect x={80} y={248} width={170} height={115} rx={6} fill={p.fillAccent} stroke={p.amber} strokeWidth={2.2} />
    <text x={165} y={280} textAnchor="middle" fill={p.amber} fontSize={12} fontFamily={FONT_MONO} fontWeight={700}>P42A 6S3P PACK</text>
    <text x={165} y={298} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO}>22.2 V NOM · 25.2 V MAX</text>
    <text x={165} y={314} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO}>12,600 mAh · 110 A CONT.</text>
    <text x={165} y={334} textAnchor="middle" fill={p.accent} fontSize={9} fontFamily={FONT_MONO} fontWeight={700}>RTL @ 20.4 V (40%)</text>

    {/* Smoke Stopper inline test tap */}
    <line x1={250} y1={288} x2={315} y2={288} stroke={p.red} strokeWidth={3} />
    <line x1={250} y1={322} x2={315} y2={322} stroke={p.lineMuted} strokeWidth={3} />
    <text x={282} y={276} textAnchor="middle" fill={p.red} fontSize={8.5} fontFamily={FONT_MONO} fontWeight={700}>XT90 / 12 AWG</text>

    <rect x={315} y={258} width={132} height={94} rx={6} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.8} />
    <text x={381} y={286} textAnchor="middle" fill={p.cyan} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>PM02 V3</text>
    <text x={381} y={302} textAnchor="middle" fill={p.text} fontSize={8.8} fontFamily={FONT_MONO}>ANALOG PWR MOD</text>
    <text x={381} y={318} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>BATT_MONITOR = 4</text>
    <text x={381} y={336} textAnchor="middle" fill={p.green} fontSize={8.5} fontFamily={FONT_MONO}>(NOT PM02D/PM03D)</text>

    {/* Vertical 22.2V Distribution Bus */}
    <line x1={447} y1={288} x2={548} y2={288} stroke={p.red} strokeWidth={3} />
    <line x1={447} y1={322} x2={530} y2={322} stroke={p.lineMuted} strokeWidth={3} />
    <line x1={548} y1={132} x2={548} y2={500} stroke={p.red} strokeWidth={3.5} />
    <line x1={530} y1={148} x2={530} y2={516} stroke={p.lineMuted} strokeWidth={3.5} />
    <text x={556} y={120} fill={p.red} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>+22.2 V BUS (6S)</text>
    <text x={450} y={536} fill={p.textMuted} fontSize={9} fontFamily={FONT_MONO}>GND RETURN BUS</text>

    {/* 4× Tekko32 45A ESC branches */}
    {[
      { y: 140, label: 'M1 · FR CCW', sub: 'Tekko32 F4 45A' },
      { y: 215, label: 'M2 · BL CCW', sub: 'Tekko32 F4 45A' },
      { y: 290, label: 'M3 · FL CW', sub: 'Tekko32 F4 45A' },
      { y: 365, label: 'M4 · BR CW', sub: 'Tekko32 F4 45A' },
    ].map((esc) => (
      <g key={esc.label}>
        <line x1={548} y1={esc.y} x2={645} y2={esc.y} stroke={p.red} strokeWidth={2.2} />
        <line x1={530} y1={esc.y + 14} x2={645} y2={esc.y + 14} stroke={p.lineMuted} strokeWidth={2.2} />
        <rect x={645} y={esc.y - 20} width={170} height={54} rx={5} fill={p.fillPlate} stroke={p.accent} strokeWidth={1.6} />
        <text x={730} y={esc.y + 3} textAnchor="middle" fill={p.text} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>{esc.label}</text>
        <text x={730} y={esc.y + 20} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>{esc.sub}</text>
        {/* 3-phase to motor */}
        <line x1={815} y1={esc.y - 3} x2={875} y2={esc.y - 3} stroke={p.amber} strokeWidth={1.5} />
        <line x1={815} y1={esc.y + 6} x2={875} y2={esc.y + 6} stroke={p.amber} strokeWidth={1.5} />
        <line x1={815} y1={esc.y + 15} x2={875} y2={esc.y + 15} stroke={p.amber} strokeWidth={1.5} />
        <circle cx={905} cy={esc.y + 6} r={22} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.6} />
        <text x={905} y={esc.y + 10} textAnchor="middle" fill={p.cyan} fontSize={9} fontFamily={FONT_MONO} fontWeight={700}>MN4014</text>
      </g>
    ))}

    {/* Dedicated 5 V 5 A UBEC branch to Raspberry Pi 5 */}
    <line x1={548} y1={485} x2={645} y2={485} stroke={p.red} strokeWidth={2.2} />
    <line x1={530} y1={500} x2={645} y2={500} stroke={p.lineMuted} strokeWidth={2.2} />
    <rect x={645} y={456} width={170} height={68} rx={5} fill={p.fillAlt} stroke={p.green} strokeWidth={1.8} />
    <text x={730} y={482} textAnchor="middle" fill={p.green} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>5 V · 5 A UBEC</text>
    <text x={730} y={499} textAnchor="middle" fill={p.text} fontSize={8.5} fontFamily={FONT_MONO}>ISOLATED CLEAN RAIL</text>
    <text x={730} y={513} textAnchor="middle" fill={p.textMuted} fontSize={8.2} fontFamily={FONT_MONO}>(NEVER FROM PIXHAWK)</text>

    <line x1={815} y1={490} x2={882} y2={490} stroke={p.green} strokeWidth={2.8} />
    <text x={849} y={481} textAnchor="middle" fill={p.green} fontSize={8.8} fontFamily={FONT_MONO} fontWeight={700}>5.1 V</text>
    <rect x={882} y={450} width={220} height={82} rx={6} fill={p.bgInner} stroke={p.green} strokeWidth={1.8} />
    <text x={992} y={478} textAnchor="middle" fill={p.text} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>RASPBERRY PI 5 + NVMe</text>
    <text x={992} y={496} textAnchor="middle" fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>+ PI HQ CAM (CSI)</text>
    <text x={992} y={512} textAnchor="middle" fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>+ TINY1-C (USB 3)</text>

    {/* Pixhawk 5.3V sense feed */}
    <line x1={381} y1={352} x2={381} y2={435} stroke={p.cyan} strokeWidth={2} />
    <rect x={285} y={435} width={192} height={60} rx={5} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.6} />
    <text x={381} y={460} textAnchor="middle" fill={p.cyan} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>PIXHAWK 6C MINI</text>
    <text x={381} y={478} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>POWER1 · 6-PIN V/I SENSE</text>

    {/* Safety callout note */}
    <rect x={80} y={548} width={520} height={58} rx={4} fill={p.fillAccent} stroke={p.red} strokeWidth={1.2} />
    <text x={96} y={572} fill={p.red} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>BENCH SAFETY: INLINE 12 V BULB SMOKE STOPPER ON XT60</text>
    <text x={96} y={590} fill={p.text} fontSize={8.8} fontFamily={FONT_MONO}>HOVER DRAW: ~22.4 A TOTAL · AVG MOTOR: ~5.3 A · AVIONICS: ~1.1 A</text>

    <ViewTitle x={590} y={634} title="6S POWER DISTRIBUTION SCHEMATIC" sub="ALL WIRE GAUGES MIN 12 AWG MAIN · 16 AWG ESC" p={p} />
  </g>
);

export const Sheet10WiringSyncSchematic: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Central Left: Pixhawk 6C Mini */}
    <rect x={240} y={142} width={260} height={352} rx={8} fill={p.fillPlate} stroke={p.accent} strokeWidth={2.2} />
    <text x={370} y={176} textAnchor="middle" fill={p.text} fontSize={13} fontFamily={FONT_MONO} fontWeight={700}>PIXHAWK 6C MINI</text>
    <text x={370} y={194} textAnchor="middle" fill={p.accent} fontSize={9.2} fontFamily={FONT_MONO}>ARDUPILOT · ARDUCOPTER 4.7</text>
    <line x1={260} y1={210} x2={480} y2={210} stroke={p.lineMuted} strokeWidth={1} />

    {/* Pixhawk Port Labels */}
    {[
      { y: 242, side: 'left', port: 'GPS2 (6-pin)', ext: 'Micro M10 + IST8310' },
      { y: 312, side: 'left', port: 'TELEM2 (CRSF)', ext: 'RP3 V2 ELRS 2.4 GHz' },
      { y: 382, side: 'left', port: 'POWER1 (6-pin)', ext: 'PM02 V3 Analog' },
      { y: 452, side: 'left', port: 'PWM OUT 1–4', ext: 'M1–M4 Tekko32 ESCs' },
    ].map((pt) => (
      <g key={pt.port}>
        <line x1={190} y1={pt.y} x2={240} y2={pt.y} stroke={p.cyan} strokeWidth={1.8} />
        <rect x={60} y={pt.y - 22} width={132} height={44} rx={4} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.4} />
        <text x={126} y={pt.y - 3} textAnchor="middle" fill={p.text} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>{pt.ext}</text>
        <text x={126} y={pt.y + 12} textAnchor="middle" fill={p.cyan} fontSize={8.2} fontFamily={FONT_MONO}>{pt.port}</text>
        <text x={252} y={pt.y + 3.5} fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>{pt.port.split(' ')[0]}</text>
      </g>
    ))}

    {/* Critical 1-Clock MAVLink bridge Pixhawk -> Pi 5 */}
    <line x1={500} y1={274} x2={648} y2={274} stroke={p.accent} strokeWidth={2.8} />
    <polygon points="648,274 636,268 636,280" fill={p.accent} />
    <rect x={516} y={232} width={116} height={36} rx={3} fill={p.bgInner} stroke={p.accent} strokeWidth={1} />
    <text x={574} y={247} textAnchor="middle" fill={p.accent} fontSize={8.8} fontFamily={FONT_MONO} fontWeight={700}>TELEM1 · 921.6k</text>
    <text x={574} y={261} textAnchor="middle" fill={p.text} fontSize={8.2} fontFamily={FONT_MONO}>MAVLink SYSTEM_TIME</text>

    {/* Right: Raspberry Pi 5 Companion Computer */}
    <rect x={648} y={142} width={250} height={352} rx={8} fill={p.fillAlt} stroke={p.green} strokeWidth={2.2} />
    <text x={773} y={176} textAnchor="middle" fill={p.text} fontSize={13} fontFamily={FONT_MONO} fontWeight={700}>RASPBERRY PI 5</text>
    <text x={773} y={194} textAnchor="middle" fill={p.green} fontSize={9.2} fontFamily={FONT_MONO}>UBUNTU 24.04 · ROS 2 JAZZY</text>
    <line x1={668} y1={210} x2={878} y2={210} stroke={p.lineMuted} strokeWidth={1} />

    <rect x={672} y={234} width={202} height={46} rx={4} fill={p.bgInner} stroke={p.accent} strokeWidth={1.3} />
    <text x={773} y={254} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>CHRONY MASTER CLOCK</text>
    <text x={773} y={270} textAnchor="middle" fill={p.textMuted} fontSize={8.3} fontFamily={FONT_MONO}>GPS Epoch Lock · ≤ 1 ms Drift</text>

    <rect x={672} y={300} width={202} height={42} rx={4} fill={p.bgInner} stroke={p.lineMuted} strokeWidth={1.1} />
    <text x={773} y={325} textAnchor="middle" fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>M.2 HAT+ · 256 GB NVMe SSD</text>

    <rect x={672} y={358} width={202} height={42} rx={4} fill={p.bgInner} stroke={p.lineMuted} strokeWidth={1.1} />
    <text x={773} y={383} textAnchor="middle" fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>64 GB Industrial microSD (OS)</text>

    <rect x={672} y={418} width={202} height={48} rx={4} fill={p.bgInner} stroke={p.green} strokeWidth={1.1} />
    <text x={773} y={439} textAnchor="middle" fill={p.green} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>5 V 5 A UBEC INPUT</text>
    <text x={773} y={454} textAnchor="middle" fill={p.textMuted} fontSize={8.2} fontFamily={FONT_MONO}>Isolated from Pixhawk</text>

    {/* Far Right: 3 Sensors wired to Pi 5 */}
    {[
      { y: 215, name: 'Unitree 4D LiDAR L2', bus: 'Ethernet · 192.168.1.2', c: p.cyan },
      { y: 318, name: 'Pi HQ Cam (IMX477)', bus: 'Native CSI-2 · 10 fps', c: p.green },
      { y: 421, name: 'InfiRay Tiny1-C', bus: 'USB 3 UVC Radiometric', c: p.accent },
    ].map((s) => (
      <g key={s.name}>
        <line x1={898} y1={s.y} x2={956} y2={s.y} stroke={s.c} strokeWidth={2.2} />
        <rect x={956} y={s.y - 30} width={182} height={60} rx={5} fill={p.bgInner} stroke={s.c} strokeWidth={1.6} />
        <text x={1047} y={s.y - 6} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>{s.name}</text>
        <text x={1047} y={s.y + 12} textAnchor="middle" fill={s.c} fontSize={8.5} fontFamily={FONT_MONO}>{s.bus}</text>
      </g>
    ))}

    {/* Bottom One-Clock Verification Strip */}
    <rect x={60} y={536} width={1078} height={60} rx={5} fill={p.bgInner} stroke={p.border} strokeWidth={1.2} />
    <text x={599} y={560} textAnchor="middle" fill={p.accent} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>
      ONE CLOCK · ONE EPOCH · ONE TRUTH — sync_check.py GYRO CROSS-CORRELATION
    </text>
    <text x={599} y={579} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO}>
      Geofence: 100 m radius / 30 m ceiling · Failsafe: RTL on RC loss or 40% battery (20.4 V) · Match Quality 1.00 (within 1 ms)
    </text>

    <ViewTitle x={599} y={634} title="AVIONICS, COMMS & TIME-SYNC ARCHITECTURE" sub="EDITION 2 · ZERO HARDWARE PPS REQUIRED" p={p} />
  </g>
);
