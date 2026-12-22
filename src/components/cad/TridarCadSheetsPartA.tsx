import React from 'react';
import { type CadPalette, Callout, DimH, DimV, FONT_MONO, ViewTitle } from './cadPrimitives';

export const Sheet01GeneralArrangement: React.FC<{ p: CadPalette }> = ({ p }) => {
  const bom = [
    [1, 'Holybro X650 V2 Carbon Plates', '2 ea'],
    [2, 'Ø20 mm Folding Carbon Arms', '4 ea'],
    [3, 'MN4014 330KV Brushless Motor', '4 ea'],
    [4, 'Gemfan 1555 Carbon Prop (2CW/2CCW)', '4 ea'],
    [5, 'Tekko32 F4 45A ESC Pod', '4 ea'],
    [6, 'Pixhawk 6C Mini (ArduCopter 4.7)', '1 ea'],
    [7, 'Raspberry Pi 5 + M.2 256 GB NVMe', '1 ea'],
    [8, 'Micro M10 GPS + IST8310 Mast', '1 ea'],
    [9, '6S3P 12.6 Ah Li-ion Battery', '1 ea'],
    [10, 'Dual 10×320 mm Payload Rails', '2 ea'],
    [11, '0.70 kg Tri-Sensor Head (L2/HQ/IR)', '1 set'],
    [12, 'Landing Gear Skids & Rubber Caps', '2 ea'],
  ];

  // Isometric projection helper centered at (415, 340)
  const iso = (x: number, y: number, z: number): [number, number] => [
    415 + (x - z) * 0.86,
    350 + (x + z) * 0.42 - y * 0.96,
  ];
  const pt = (x: number, y: number, z: number) => iso(x, y, z).join(',');

  // Quad-X arms in iso space (unit scaled to visually match 650 mm frame)
  const armTips: Array<{ id: string; x: number; z: number; ccw: boolean }> = [
    { id: 'M1', x: 165, z: -165, ccw: true },   // FR
    { id: 'M2', x: -165, z: 165, ccw: true },   // BL
    { id: 'M3', x: -165, z: -165, ccw: false }, // FL
    { id: 'M4', x: 165, z: 165, ccw: false },   // BR
  ];

  return (
    <g>
      {/* Subtle iso ground ellipse */}
      <ellipse cx={415} cy={475} rx={270} ry={108} fill="none" stroke={p.lineMuted} strokeWidth={0.8} strokeDasharray="6 5" opacity={0.4} />

      {/* Centerlines */}
      <line x1={iso(-220, 0, -220)[0]} y1={iso(-220, 0, -220)[1]} x2={iso(220, 0, 220)[0]} y2={iso(220, 0, 220)[1]} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" opacity={0.6} />
      <line x1={iso(-220, 0, 220)[0]} y1={iso(-220, 0, 220)[1]} x2={iso(220, 0, -220)[0]} y2={iso(220, 0, -220)[1]} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" opacity={0.6} />

      {/* Landing gear skids (bottom datum y = -125) */}
      {[-74, 74].map((sx) => (
        <g key={sx}>
          <line x1={iso(sx, -125, -105)[0]} y1={iso(sx, -125, -105)[1]} x2={iso(sx, -125, 105)[0]} y2={iso(sx, -125, 105)[1]} stroke={p.line} strokeWidth={6} strokeLinecap="round" />
          <line x1={iso(sx, -125, -105)[0]} y1={iso(sx, -125, -105)[1]} x2={iso(sx, -125, 105)[0]} y2={iso(sx, -125, 105)[1]} stroke={p.bgInner} strokeWidth={2.5} strokeLinecap="round" />
          {/* Angled struts */}
          {[-56, 56].map((sz) => (
            <line
              key={sz}
              x1={iso(sx, -122, sz)[0]}
              y1={iso(sx, -122, sz)[1]}
              x2={iso(sx * 0.72, -10, sz)[0]}
              y2={iso(sx * 0.72, -10, sz)[1]}
              stroke={p.line}
              strokeWidth={3.6}
            />
          ))}
        </g>
      ))}

      {/* Dual payload rails & suspended battery + sensor head */}
      {[-28, 28].map((rx) => (
        <line key={rx} x1={iso(rx, -26, -122)[0]} y1={iso(rx, -26, -122)[1]} x2={iso(rx, -26, 118)[0]} y2={iso(rx, -26, 118)[1]} stroke={p.lineMuted} strokeWidth={3.2} />
      ))}

      {/* Battery pack aft (+Z) */}
      <polygon
        points={`${pt(-36, -34, 8)} ${pt(36, -34, 8)} ${pt(36, -34, 92)} ${pt(-36, -34, 92)}`}
        fill={p.fillAccent}
        stroke={p.amber}
        strokeWidth={1.6}
      />
      <polygon
        points={`${pt(-36, -34, 92)} ${pt(36, -34, 92)} ${pt(36, -74, 92)} ${pt(-36, -74, 92)}`}
        fill={p.fillAccent}
        stroke={p.amber}
        strokeWidth={1.4}
      />
      <polygon
        points={`${pt(36, -34, 8)} ${pt(36, -34, 92)} ${pt(36, -74, 92)} ${pt(36, -74, 8)}`}
        fill={p.fillAccent}
        stroke={p.amber}
        strokeWidth={1.4}
      />

      {/* Tri-sensor head forward (-Z) */}
      <polygon
        points={`${pt(-46, -42, -96)} ${pt(46, -42, -96)} ${pt(46, -42, -46)} ${pt(-46, -42, -46)}`}
        fill={p.fillAlt}
        stroke={p.cyan}
        strokeWidth={1.5}
      />
      {/* Unitree L2 cylinder */}
      <ellipse cx={iso(0, -68, -72)[0]} cy={iso(0, -68, -72)[1]} rx={20} ry={11} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.6} />
      <ellipse cx={iso(0, -52, -72)[0]} cy={iso(0, -52, -72)[1]} rx={20} ry={11} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.6} />
      <line x1={iso(0, -68, -72)[0] - 20} y1={iso(0, -68, -72)[1]} x2={iso(0, -52, -72)[0] - 20} y2={iso(0, -52, -72)[1]} stroke={p.cyan} strokeWidth={1.4} />
      <line x1={iso(0, -68, -72)[0] + 20} y1={iso(0, -68, -72)[1]} x2={iso(0, -52, -72)[0] + 20} y2={iso(0, -52, -72)[1]} stroke={p.cyan} strokeWidth={1.4} />
      {/* Forward RGB + Thermal eyes */}
      <circle cx={iso(-32, -62, -94)[0]} cy={iso(-32, -62, -94)[1]} r={7} fill={p.bgInner} stroke={p.green} strokeWidth={1.4} />
      <circle cx={iso(32, -62, -94)[0]} cy={iso(32, -62, -94)[1]} r={6} fill={p.bgInner} stroke={p.accent} strokeWidth={1.4} />

      {/* Lower plate */}
      <polygon
        points={`${pt(-68, -6, -68)} ${pt(68, -6, -68)} ${pt(68, -6, 68)} ${pt(-68, -6, 68)}`}
        fill={p.fillPlate}
        stroke={p.line}
        strokeWidth={1.8}
      />

      {/* Four carbon folding arms + ESC pods + motors + rotor discs */}
      {armTips.map((arm) => {
        const [x0, y0] = iso(arm.x * 0.34, 4, arm.z * 0.34);
        const [x1, y1] = iso(arm.x, 4, arm.z);
        const [ex, ey] = iso(arm.x * 0.62, -2, arm.z * 0.62);
        const rotorColor = arm.ccw ? p.cyan : p.accent;
        return (
          <g key={arm.id}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={p.line} strokeWidth={9} strokeLinecap="round" />
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={p.fillPlate} strokeWidth={5.2} strokeLinecap="round" />
            {/* Folding clamp collar */}
            <circle cx={x0} cy={y0} r={7.5} fill={p.bgInner} stroke={p.accent} strokeWidth={1.6} />
            {/* ESC pod */}
            <rect x={ex - 11} y={ey - 6} width={22} height={12} rx={2} fill={p.fillPlate} stroke={p.lineMuted} strokeWidth={1.2} />
            {/* Swept 15.5" prop disc */}
            <ellipse cx={x1} cy={y1 - 17} rx={82} ry={34} fill="none" stroke={rotorColor} strokeWidth={1.1} strokeDasharray="7 4" opacity={0.78} />
            {/* Prop blades */}
            <line x1={x1 - 74} y1={y1 - 24} x2={x1 + 74} y2={y1 - 10} stroke={p.line} strokeWidth={3.4} strokeLinecap="round" />
            {/* Motor bell */}
            <ellipse cx={x1} cy={y1 - 11} rx={15} ry={7} fill={p.fillPlate} stroke={rotorColor} strokeWidth={1.6} />
            <ellipse cx={x1} cy={y1 - 3} rx={15} ry={7} fill={p.bgInner} stroke={p.line} strokeWidth={1.4} />
            <text x={x1} y={y1 - 54} textAnchor="middle" fill={rotorColor} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>
              {arm.id} ({arm.ccw ? 'CCW' : 'CW'})
            </text>
          </g>
        );
      })}

      {/* Internal Pi 5 bay block */}
      <polygon
        points={`${pt(-30, 8, -22)} ${pt(30, 8, -22)} ${pt(30, 8, 28)} ${pt(-30, 8, 28)}`}
        fill={p.fillAlt}
        stroke={p.green}
        strokeWidth={1.3}
      />

      {/* Upper plate + Pixhawk 6C Mini */}
      <polygon
        points={`${pt(-62, 24, -62)} ${pt(62, 24, -62)} ${pt(62, 24, 62)} ${pt(-62, 24, 62)}`}
        fill={p.fillPlate}
        stroke={p.line}
        strokeWidth={1.8}
      />
      <polygon
        points={`${pt(-20, 42, -28)} ${pt(20, 42, -28)} ${pt(20, 42, 24)} ${pt(-20, 42, 24)}`}
        fill={p.fillAccent}
        stroke={p.accent}
        strokeWidth={1.6}
      />
      {/* Forward nose arrow */}
      <polygon
        points={`${pt(0, 28, -56)} ${pt(-10, 28, -38)} ${pt(10, 28, -38)}`}
        fill={p.accent}
      />

      {/* GPS mast + puck */}
      <line x1={iso(38, 24, 38)[0]} y1={iso(38, 24, 38)[1]} x2={iso(38, 118, 38)[0]} y2={iso(38, 118, 38)[1]} stroke={p.line} strokeWidth={3.2} />
      <ellipse cx={iso(38, 120, 38)[0]} cy={iso(38, 120, 38)[1]} rx={18} ry={8.5} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.6} />

      {/* Envelope direction arrow */}
      <text x={iso(0, 0, -210)[0]} y={iso(0, 0, -210)[1]} textAnchor="middle" fill={p.accent} fontSize={10.5} fontFamily={FONT_MONO} fontWeight={700}>
        ▲ FORWARD (NOSE −Z)
      </text>

      {/* Dimension callouts on iso */}
      <DimH x1={165} x2={665} y={585} extTop={520} label="1,044 mm TIP-TO-TIP SPAN" p={p} />
      <DimV x={92} y1={170} y2={488} extRight={175} label="495 mm" p={p} />

      {/* Balloon Callouts */}
      <Callout x1={iso(38, 120, 38)[0]} y1={iso(38, 120, 38)[1]} x2={590} y2={112} n={8} label="M10 GPS + Compass" p={p} />
      <Callout x1={iso(0, 42, -5)[0]} y1={iso(0, 42, -5)[1]} x2={620} y2={155} n={6} label="Pixhawk 6C Mini" p={p} />
      <Callout x1={iso(165, -4, -165)[0]} y1={iso(165, -4, -165)[1]} x2={645} y2={208} n={3} label="MN4014 330KV" p={p} />
      <Callout x1={iso(62, 24, 20)[0]} y1={iso(62, 24, 20)[1]} x2={670} y2={265} n={1} label="X650 Carbon Deck" p={p} />
      <Callout x1={iso(100, -2, -100)[0]} y1={iso(100, -2, -100)[1]} x2={670} y2={315} n={5} label="Tekko32 45A ESC" p={p} />
      <Callout x1={iso(36, -55, 50)[0]} y1={iso(36, -55, 50)[1]} x2={645} y2={448} n={9} label="P42A 6S3P Battery" p={p} />
      <Callout x1={iso(-165, 16, -165)[0]} y1={iso(-165, 16, -165)[1]} x2={175} y2={132} n={4} label="1555 Prop" align="right" p={p} />
      <Callout x1={iso(-100, 4, -100)[0]} y1={iso(-100, 4, -100)[1]} x2={145} y2={252} n={2} label="Ø20 Arm" align="right" p={p} />
      <Callout x1={iso(-30, 8, 5)[0]} y1={iso(-30, 8, 5)[1]} x2={145} y2={322} n={7} label="Pi 5 + NVMe" align="right" p={p} />
      <Callout x1={iso(-32, -62, -94)[0]} y1={iso(-32, -62, -94)[1]} x2={155} y2={430} n={11} label="Tri-Sensor Head" align="right" p={p} />
      <Callout x1={iso(-28, -26, -60)[0]} y1={iso(-28, -26, -60)[1]} x2={175} y2={486} n={10} label="Payload Rails" align="right" p={p} />
      <Callout x1={iso(-74, -125, 65)[0]} y1={iso(-74, -125, 65)[1]} x2={225} y2={536} n={12} label="Carbon Skids" align="right" p={p} />

      <ViewTitle x={415} y={626} title="ISOMETRIC GENERAL ARRANGEMENT" sub="EDITION 2 · 4.30 kg AUW · T/W 1.79" p={p} />

      {/* Right-side Bill of Materials Table */}
      <g transform="translate(815, 76)">
        <rect x={0} y={0} width={320} height={542} fill={p.bgInner} stroke={p.border} strokeWidth={1.4} />
        <rect x={0} y={0} width={320} height={30} fill={p.fillPlate} stroke={p.border} strokeWidth={1.2} />
        <text x={160} y={19} textAnchor="middle" fill={p.text} fontSize={11} fontFamily={FONT_MONO} fontWeight={700}>
          PARTS LIST (BOM) — EDITION 2
        </text>
        <line x1={38} y1={30} x2={38} y2={438} stroke={p.lineMuted} strokeWidth={0.8} />
        <line x1={266} y1={30} x2={266} y2={438} stroke={p.lineMuted} strokeWidth={0.8} />
        <text x={19} y={48} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>NO</text>
        <text x={48} y={48} fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>SUB-ASSEMBLY</text>
        <text x={293} y={48} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>QTY</text>
        <line x1={0} y1={56} x2={320} y2={56} stroke={p.lineMuted} strokeWidth={1} />
        {bom.map(([no, desc, qty], idx) => {
          const y = 76 + idx * 31;
          return (
            <g key={String(no)}>
              <text x={19} y={y} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>{no}</text>
              <text x={48} y={y} fill={p.text} fontSize={9.3} fontFamily={FONT_MONO}>{desc}</text>
              <text x={293} y={y} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO}>{qty}</text>
              <line x1={0} y1={y + 10} x2={320} y2={y + 10} stroke={p.lineMuted} strokeWidth={0.5} opacity={0.45} />
            </g>
          );
        })}
        {/* Quick Key Spec Card inside bottom of BOM panel */}
        <text x={16} y={462} fill={p.cyan} fontSize={9.8} fontFamily={FONT_MONO} fontWeight={700}>KEY DESIGN DATA</text>
        <text x={16} y={480} fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>• Takeoff weight: 4.30 kg (0.70 kg head)</text>
        <text x={16} y={497} fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>• Hover draw: ~22.4 A (~17 min to 40% RTL)</text>
        <text x={16} y={514} fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>• GSD: 0.58 mm/px @ 6 m · ±2 cm LiDAR</text>
        <text x={16} y={531} fill={p.text} fontSize={9.2} fontFamily={FONT_MONO}>• Time sync: ≤ 1 ms single-clock GPS epoch</text>
      </g>
    </g>
  );
};

export const Sheet02OrthographicViews: React.FC<{ p: CadPalette }> = ({ p }) => {
  // Top view centered at (315, 290)
  const tx = 315;
  const ty = 290;
  const armR = 128; // represents 325 mm radius -> 650 mm diagonal
  const propR = 76; // 15.5" prop ~197 mm radius scaled
  const motors = [
    { id: 'M1', dx: 90, dy: -90, dir: 'CCW', c: p.cyan },
    { id: 'M2', dx: -90, dy: 90, dir: 'CCW', c: p.cyan },
    { id: 'M3', dx: -90, dy: -90, dir: 'CW', c: p.accent },
    { id: 'M4', dx: 90, dy: 90, dir: 'CW', c: p.accent },
  ];

  // Front view ground at y = 570, centered x = 315
  const fx = 315;
  const fg = 570;

  // Right view ground at y = 570, centered x = 865
  const rx = 865;
  const rg = 570;

  return (
    <g>
      {/* ---- TOP PLAN VIEW ---- */}
      <g>
        <line x1={tx - 205} y1={ty} x2={tx + 205} y2={ty} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        <line x1={tx} y1={ty - 195} x2={tx} y2={ty + 195} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        {/* 650 mm diagonal bolt circle */}
        <circle cx={tx} cy={ty} r={armR} fill="none" stroke={p.cyan} strokeWidth={0.9} strokeDasharray="5 4" opacity={0.75} />

        {/* Arms */}
        {motors.map((m) => (
          <g key={m.id}>
            <line x1={tx} y1={ty} x2={tx + m.dx} y2={ty + m.dy} stroke={p.line} strokeWidth={8} />
            <line x1={tx} y1={ty} x2={tx + m.dx} y2={ty + m.dy} stroke={p.fillPlate} strokeWidth={4.5} />
            {/* Rotor swept disc */}
            <circle cx={tx + m.dx} cy={ty + m.dy} r={propR} fill={p.fillAlt} stroke={m.c} strokeWidth={1.2} strokeDasharray="6 4" opacity={0.85} />
            <circle cx={tx + m.dx} cy={ty + m.dy} r={14} fill={p.fillPlate} stroke={p.line} strokeWidth={1.4} />
            {/* Rotation curved arrow */}
            <path
              d={
                m.dir === 'CCW'
                  ? `M ${tx + m.dx + 28} ${ty + m.dy - 14} A 31 31 0 0 0 ${tx + m.dx - 28} ${ty + m.dy - 14}`
                  : `M ${tx + m.dx - 28} ${ty + m.dy - 14} A 31 31 0 0 1 ${tx + m.dx + 28} ${ty + m.dy - 14}`
              }
              fill="none"
              stroke={m.c}
              strokeWidth={1.5}
            />
            <text x={tx + m.dx} y={ty + m.dy + 4} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>
              {m.id}
            </text>
            <text x={tx + m.dx} y={ty + m.dy + 40} textAnchor="middle" fill={m.c} fontSize={9} fontFamily={FONT_MONO} fontWeight={700}>
              {m.dir}
            </text>
          </g>
        ))}

        {/* Center plate 240x240 scaled */}
        <rect x={tx - 46} y={ty - 46} width={92} height={92} rx={12} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
        {/* Pixhawk */}
        <rect x={tx - 15} y={ty - 22} width={30} height={42} rx={3} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.4} />
        <polygon points={`${tx},${ty - 38} ${tx - 7},${ty - 27} ${tx + 7},${ty - 27}`} fill={p.accent} />
        {/* GPS puck offset */}
        <circle cx={tx + 24} cy={ty + 24} r={11} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.3} />
        {/* Forward sensor head overhang dashed */}
        <rect x={tx - 28} y={ty - 66} width={56} height={24} fill="none" stroke={p.cyan} strokeWidth={1.2} strokeDasharray="3 3" />

        <text x={tx} y={ty - 178} textAnchor="middle" fill={p.accent} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>
          ▲ NOSE (−Z)
        </text>

        <DimH x1={tx - 166} x2={tx + 166} y={ty + 186} extTop={ty + 95} label="1,044 mm (OVERALL SPAN)" p={p} />
        <DimH x1={tx - 90} x2={tx + 90} y={ty - 152} extBot={ty - 95} label="460 mm" p={p} />
        <DimV x={tx - 196} y1={ty - 90} y2={ty + 90} extRight={tx - 95} label="460 mm" p={p} />
        <text x={tx + 130} y={ty - 122} fill={p.cyan} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>Ø650 mm PCD</text>
        <ViewTitle x={tx} y={ty + 216} title="TOP PLAN VIEW" sub="QUAD-X ROTOR LAYOUT · 66 mm TIP GAP" p={p} />
      </g>

      {/* Subtle divider lines */}
      <line x1={600} y1={65} x2={600} y2={640} stroke={p.lineMuted} strokeWidth={0.7} strokeDasharray="6 6" opacity={0.35} />

      {/* ---- FRONT ELEVATION (top right) ---- */}
      <g transform="translate(555, -245)">
        {/* Ground datum */}
        <line x1={fx - 210} y1={fg} x2={fx + 210} y2={fg} stroke={p.lineMuted} strokeWidth={1.5} />
        <text x={fx + 204} y={fg - 6} textAnchor="end" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>DATUM y = 0</text>
        {/* Centerline */}
        <line x1={fx} y1={fg - 220} x2={fx} y2={fg + 12} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        {/* Landing legs */}
        {[-72, 72].map((sx) => (
          <g key={sx}>
            <line x1={fx + sx} y1={fg - 6} x2={fx + sx * 0.78} y2={fg - 112} stroke={p.line} strokeWidth={5} />
            <circle cx={fx + sx} cy={fg - 5} r={6} fill={p.fillPlate} stroke={p.line} strokeWidth={1.5} />
          </g>
        ))}
        {/* Sensor head */}
        <rect x={fx - 34} y={fg - 78} width={68} height={26} rx={3} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.4} />
        <circle cx={fx - 22} cy={fg - 65} r={6.5} fill={p.bgInner} stroke={p.green} strokeWidth={1.3} />
        <circle cx={fx} cy={fg - 65} r={9} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.3} />
        <circle cx={fx + 22} cy={fg - 65} r={5.5} fill={p.bgInner} stroke={p.accent} strokeWidth={1.3} />
        {/* Deck plates */}
        <rect x={fx - 54} y={fg - 118} width={108} height={7} fill={p.fillPlate} stroke={p.line} strokeWidth={1.4} />
        <rect x={fx - 50} y={fg - 138} width={100} height={7} fill={p.fillPlate} stroke={p.line} strokeWidth={1.4} />
        {/* Arms & motors */}
        <line x1={fx - 132} y1={fg - 125} x2={fx + 132} y2={fg - 125} stroke={p.line} strokeWidth={5.5} />
        {[-128, 128].map((mx, i) => (
          <g key={mx}>
            <rect x={fx + mx - 13} y={fg - 142} width={26} height={16} fill={p.fillPlate} stroke={i === 0 ? p.accent : p.cyan} strokeWidth={1.4} />
            <line x1={fx + mx - 68} y1={fg - 148} x2={fx + mx + 68} y2={fg - 148} stroke={i === 0 ? p.accent : p.cyan} strokeWidth={2.5} />
          </g>
        ))}
        {/* Pixhawk + GPS mast */}
        <rect x={fx - 14} y={fg - 150} width={28} height={12} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.3} />
        <line x1={fx + 26} y1={fg - 138} x2={fx + 26} y2={fg - 196} stroke={p.line} strokeWidth={2.8} />
        <rect x={fx + 12} y={fg - 203} width={28} height={7} rx={2} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.3} />

        <DimH x1={fx - 72} x2={fx + 72} y={fg + 24} extTop={fg + 4} label="370 mm TRACK" p={p} />
        <DimV x={fx + 225} y1={fg - 203} y2={fg} extLeft={fx + 44} label="495 mm" p={p} />
        <DimV x={fx - 180} y1={fg - 118} y2={fg} extRight={fx - 78} label="270 mm" p={p} />
        <ViewTitle x={fx} y={fg + 54} title="FRONT ELEVATION" sub="UNITREE L2 + PI HQ + TINY1-C ALIGNED" p={p} />
      </g>

      {/* ---- RIGHT SIDE ELEVATION (bottom right) ---- */}
      <g>
        <line x1={rx - 205} y1={rg} x2={rx + 215} y2={rg} stroke={p.lineMuted} strokeWidth={1.5} />
        {/* Side skid */}
        <line x1={rx - 102} y1={rg - 5} x2={rx + 102} y2={rg - 5} stroke={p.line} strokeWidth={6} strokeLinecap="round" />
        {[-52, 52].map((sz) => (
          <line key={sz} x1={rx + sz} y1={rg - 7} x2={rx + sz} y2={rg - 112} stroke={p.line} strokeWidth={4.2} />
        ))}
        {/* Payload rail */}
        <line x1={rx - 116} y1={rg - 96} x2={rx + 116} y2={rg - 96} stroke={p.lineMuted} strokeWidth={4} />
        {/* Sensor head front (-Z = left) */}
        <rect x={rx - 112} y={rg - 78} width={52} height={28} rx={3} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.4} />
        <line x1={rx - 112} y1={rg - 64} x2={rx - 150} y2={rg - 64} stroke={p.cyan} strokeWidth={1} strokeDasharray="4 3" />
        <text x={rx - 148} y={rg - 70} textAnchor="end" fill={p.cyan} fontSize={8.8} fontFamily={FONT_MONO}>FOV →</text>
        {/* Battery aft (+Z = right) */}
        <rect x={rx - 2} y={rg - 84} width={78} height={36} rx={3} fill={p.fillAccent} stroke={p.amber} strokeWidth={1.5} />
        <text x={rx + 37} y={rg - 62} textAnchor="middle" fill={p.amber} fontSize={9} fontFamily={FONT_MONO} fontWeight={700}>6S3P</text>
        {/* Center plates + arms + props */}
        <rect x={rx - 52} y={rg - 118} width={104} height={7} fill={p.fillPlate} stroke={p.line} strokeWidth={1.4} />
        <rect x={rx - 48} y={rg - 138} width={96} height={7} fill={p.fillPlate} stroke={p.line} strokeWidth={1.4} />
        <line x1={rx - 122} y1={rg - 125} x2={rx + 122} y2={rg - 125} stroke={p.line} strokeWidth={5} />
        <line x1={rx - 160} y1={rg - 148} x2={rx - 68} y2={rg - 148} stroke={p.accent} strokeWidth={2.4} />
        <line x1={rx + 68} y1={rg - 148} x2={rx + 160} y2={rg - 148} stroke={p.cyan} strokeWidth={2.4} />
        {/* CG Datum symbol */}
        <circle cx={rx - 6} cy={rg - 102} r={8} fill={p.bg} stroke={p.accent} strokeWidth={1.3} />
        <path d={`M ${rx - 6} ${rg - 110} A 8 8 0 0 1 ${rx + 2} ${rg - 102} L ${rx - 6} ${rg - 102} Z`} fill={p.accent} />
        <path d={`M ${rx - 6} ${rg - 94} A 8 8 0 0 1 ${rx - 14} ${rg - 102} L ${rx - 6} ${rg - 102} Z`} fill={p.accent} />
        <text x={rx - 6} y={rg - 118} textAnchor="middle" fill={p.accent} fontSize={8.5} fontFamily={FONT_MONO} fontWeight={700}>CG</text>
        {/* GPS mast */}
        <line x1={rx + 28} y1={rg - 138} x2={rx + 28} y2={rg - 196} stroke={p.line} strokeWidth={2.8} />
        <rect x={rx + 14} y={rg - 203} width={28} height={7} rx={2} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.3} />

        <DimH x1={rx - 102} x2={rx + 102} y={rg + 24} extTop={rg + 4} label="440 mm SKID LENGTH" p={p} />
        <DimV x={rx - 178} y1={rg - 50} y2={rg} extRight={rx - 115} label="110 mm" p={p} />
        <ViewTitle x={rx} y={rg + 54} title="RIGHT SIDE ELEVATION" sub="NOSE LEFT (−Z) · CLEARANCE ≥ 110 mm" p={p} />
      </g>

      {/* Third-angle projection symbol box */}
      <g transform="translate(88, 530)">
        <rect x={0} y={0} width={145} height={58} fill={p.bgInner} stroke={p.border} strokeWidth={1} />
        <polygon points="18,18 46,12 46,42 18,36" fill="none" stroke={p.line} strokeWidth={1.3} />
        <circle cx={78} cy={27} r={14} fill="none" stroke={p.line} strokeWidth={1.3} />
        <circle cx={78} cy={27} r={7} fill="none" stroke={p.line} strokeWidth={1.3} />
        <line x1={12} y1={27} x2={98} y2={27} stroke={p.center} strokeWidth={0.7} strokeDasharray="6 3 1.5 3" />
        <text x={72} y={52} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>3RD ANGLE PROJECTION</text>
      </g>
    </g>
  );
};

export const Sheet03CenterPlates: React.FC<{ p: CadPalette }> = ({ p }) => {
  const holes = [
    [-80, -80], [80, -80], [-80, 80], [80, 80],
    [-44, -66], [44, -66], [-44, 66], [44, 66],
  ];
  return (
    <g>
      {/* Lower Plate 240x240 scaled 1:1.2 -> 200x200 */}
      <g transform="translate(275, 295)">
        <rect x={-110} y={-110} width={220} height={220} rx={30} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />
        <rect x={-78} y={-78} width={156} height={156} rx={12} fill="none" stroke={p.lineMuted} strokeWidth={1} strokeDasharray="5 4" />
        <line x1={-135} y1={0} x2={135} y2={0} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        <line x1={0} y1={-135} x2={0} y2={135} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        {/* Weight-reduction cutouts */}
        {[[-38, -20], [38, -20], [-38, 20], [38, 20]].map(([cx, cy], i) => (
          <rect key={i} x={cx - 18} y={cy - 10} width={36} height={20} rx={8} fill={p.bgInner} stroke={p.line} strokeWidth={1.1} />
        ))}
        {/* Standoff & arm clamp mounting holes */}
        {holes.map(([hx, hy], idx) => (
          <circle key={idx} cx={hx} cy={hy} r={4.5} fill={p.bgInner} stroke={p.accent} strokeWidth={1.4} />
        ))}
        {/* Folded arm sweep arcs */}
        {[-1, 1].map((sx) => (
          <path
            key={sx}
            d={`M ${sx * 108} -75 Q ${sx * 155} -15 ${sx * 108} 55`}
            fill="none"
            stroke={p.cyan}
            strokeWidth={1.1}
            strokeDasharray="5 4"
          />
        ))}
        <DimH x1={-110} x2={110} y={145} extTop={112} label="240.0 ± 0.2 mm" p={p} />
        <DimV x={-148} y1={-110} y2={110} extRight={-112} label="240.0 mm" p={p} />
        <DimH x1={-80} x2={80} y={-138} extBot={-84} label="160.0 mm GRID" p={p} color={p.accent} />
        <ViewTitle x={0} y={185} title="LOWER CARBON PLATE" sub="2.0 mm 3K TWILL · R32 CORNERS" p={p} />
      </g>

      {/* Upper Plate 220x220 */}
      <g transform="translate(650, 270)">
        <rect x={-96} y={-96} width={192} height={192} rx={26} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />
        <rect x={-32} y={-44} width={64} height={88} rx={4} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.4} strokeDasharray="4 3" />
        <text x={0} y={4} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>PIXHAWK</text>
        <text x={0} y={16} textAnchor="middle" fill={p.accent} fontSize={8.5} fontFamily={FONT_MONO}>6C MINI</text>
        <polygon points="0,-78 -8,-63 8,-63" fill={p.accent} />
        <line x1={-120} y1={0} x2={120} y2={0} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        <line x1={0} y1={-120} x2={0} y2={120} stroke={p.center} strokeWidth={0.8} strokeDasharray="12 4 2 4" />
        {[-70, 70].map((hx) =>
          [-70, 70].map((hy) => (
            <circle key={`${hx}-${hy}`} cx={hx} cy={hy} r={4.5} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.4} />
          ))
        )}
        <DimH x1={-96} x2={96} y={128} extTop={98} label="220.0 ± 0.2 mm" p={p} />
        <ViewTitle x={0} y={168} title="UPPER AVIONICS PLATE" sub="2.0 mm 3K TWILL · ARROW FWD" p={p} />
      </g>

      {/* Folding Joint + Tube Cross-Section Detail (right) */}
      <g transform="translate(970, 225)">
        <rect x={-125} y={-110} width={250} height={220} fill={p.bgInner} stroke={p.border} strokeWidth={1.2} />
        {/* Side view of 48 mm standoff bay */}
        <rect x={-95} y={-40} width={190} height={8} fill={p.fillPlate} stroke={p.line} strokeWidth={1.3} />
        <rect x={-95} y={32} width={190} height={8} fill={p.fillPlate} stroke={p.line} strokeWidth={1.3} />
        <rect x={-70} y={-32} width={16} height={64} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.5} />
        <rect x={54} y={-32} width={16} height={64} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.5} />
        <line x1={-62} y1={-46} x2={-62} y2={46} stroke={p.center} strokeWidth={0.8} strokeDasharray="8 3 1.5 3" />
        <line x1={62} y1={-46} x2={62} y2={46} stroke={p.center} strokeWidth={0.8} strokeDasharray="8 3 1.5 3" />
        <DimV x={98} y1={-32} y2={32} extLeft={72} label="48 mm" p={p} color={p.accent} />
        <text x={0} y={76} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>DETAIL A · STANDOFF BAY</text>
        <text x={0} y={92} textAnchor="middle" fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>4× M3 CNC ALUMINIUM SPACERS</text>
      </g>

      <g transform="translate(970, 495)">
        <rect x={-125} y={-105} width={250} height={210} fill={p.bgInner} stroke={p.border} strokeWidth={1.2} />
        <circle cx={-30} cy={-8} r={44} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />
        <circle cx={-30} cy={-8} r={37} fill={p.bgInner} stroke={p.line} strokeWidth={1.5} />
        <line x1={-88} y1={-8} x2={28} y2={-8} stroke={p.center} strokeWidth={0.8} strokeDasharray="8 3 1.5 3" />
        <line x1={-30} y1={-66} x2={-30} y2={50} stroke={p.center} strokeWidth={0.8} strokeDasharray="8 3 1.5 3" />
        <text x={32} y={-32} fill={p.cyan} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>OD Ø20.0 mm</text>
        <text x={32} y={-14} fill={p.textMuted} fontSize={9} fontFamily={FONT_MONO}>ID Ø18.0 mm</text>
        <text x={32} y={4} fill={p.textMuted} fontSize={9} fontFamily={FONT_MONO}>WALL 1.0 mm</text>
        <text x={32} y={22} fill={p.accent} fontSize={9} fontFamily={FONT_MONO}>3K CARBON</text>
        <text x={0} y={72} textAnchor="middle" fill={p.text} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>SEC B-B · FOLDING ARM BOOM</text>
        <text x={0} y={88} textAnchor="middle" fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>ANODIZED QUICK-RELEASE CLAMP</text>
      </g>
    </g>
  );
};

export const Sheet04LandingGearRails: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Front view of landing skids + dual payload rails */}
    <g transform="translate(330, 500)">
      <line x1={-240} y1={0} x2={240} y2={0} stroke={p.lineMuted} strokeWidth={1.6} />
      {/* Carbon skids */}
      {[-145, 145].map((sx) => (
        <g key={sx}>
          <line x1={sx} y1={-12} x2={sx * 0.72} y2={-232} stroke={p.line} strokeWidth={10} strokeLinecap="round" />
          <line x1={sx} y1={-12} x2={sx * 0.72} y2={-232} stroke={p.fillPlate} strokeWidth={5.5} strokeLinecap="round" />
          {/* T-Clamp */}
          <rect x={sx - 18} y={-24} width={36} height={24} rx={6} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
          <circle cx={sx} cy={-12} r={8.5} fill={p.bgInner} stroke={p.cyan} strokeWidth={1.4} />
          {/* Upper frame clamp */}
          <rect x={sx * 0.72 - 14} y={-246} width={28} height={22} rx={3} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.4} />
        </g>
      ))}
      {/* Lower frame reference plate */}
      <rect x={-135} y={-258} width={270} height={14} rx={3} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
      {/* Dual 10x320 mm payload rails */}
      {[-52, 52].map((rx) => (
        <g key={rx}>
          <rect x={rx - 5} y={-244} width={10} height={42} fill={p.fillPlate} stroke={p.lineMuted} strokeWidth={1.2} />
          <circle cx={rx} cy={-198} r={9} fill={p.bgInner} stroke={p.cyan} strokeWidth={2} />
        </g>
      ))}
      {/* Suspended payload clearance box */}
      <rect x={-64} y={-182} width={128} height={82} rx={4} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.4} strokeDasharray="6 4" />
      <text x={0} y={-144} textAnchor="middle" fill={p.cyan} fontSize={10} fontFamily={FONT_MONO} fontWeight={700}>BATTERY / SENSOR</text>
      <text x={0} y={-128} textAnchor="middle" fill={p.cyan} fontSize={9.2} fontFamily={FONT_MONO}>ENVELOPE</text>

      <DimH x1={-145} x2={145} y={36} extTop={4} label="370.0 mm TRACK WIDTH" p={p} />
      <DimH x1={-52} x2={52} y={-288} extBot={-208} label="96.0 mm RAIL CTR" p={p} color={p.accent} />
      <DimV x={212} y1={-258} y2={0} extLeft={140} label="270 mm" p={p} />
      <DimV x={-212} y1={-100} y2={0} extRight={-68} label="≥ 110 mm CLR" p={p} color={p.green} />
      <ViewTitle x={0} y={78} title="FRONT LANDING GEAR & RAILS" sub="Ø16 mm STRUTS · Ø10 mm SKIDS" p={p} />
    </g>

    {/* Side view showing CG rail balance */}
    <g transform="translate(880, 500)">
      <line x1={-225} y1={0} x2={225} y2={0} stroke={p.lineMuted} strokeWidth={1.6} />
      {/* Skid bar */}
      <rect x={-165} y={-22} width={330} height={14} rx={7} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
      {/* End rubber caps */}
      <circle cx={-168} cy={-15} r={10} fill={p.bgInner} stroke={p.accent} strokeWidth={1.6} />
      <circle cx={168} cy={-15} r={10} fill={p.bgInner} stroke={p.accent} strokeWidth={1.6} />
      {/* Vertical struts */}
      {[-88, 88].map((sz) => (
        <rect key={sz} x={sz - 8} y={-244} width={16} height={222} fill={p.fillPlate} stroke={p.line} strokeWidth={1.5} />
      ))}
      {/* Payload Rail (horizontal) */}
      <rect x={-178} y={-204} width={356} height={12} rx={3} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.6} />
      {/* Sensor head (-Z left) */}
      <rect x={-156} y={-188} width={88} height={74} rx={4} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.6} />
      <text x={-112} y={-154} textAnchor="middle" fill={p.cyan} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>0.70 kg</text>
      <text x={-112} y={-140} textAnchor="middle" fill={p.cyan} fontSize={8.5} fontFamily={FONT_MONO}>SENSOR HEAD</text>
      {/* Battery pack (+Z right) */}
      <rect x={16} y={-188} width={132} height={76} rx={4} fill={p.fillAccent} stroke={p.amber} strokeWidth={1.6} />
      <text x={82} y={-154} textAnchor="middle" fill={p.amber} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>1.30 kg</text>
      <text x={82} y={-140} textAnchor="middle" fill={p.amber} fontSize={8.5} fontFamily={FONT_MONO}>P42A 6S3P</text>
      {/* Slide adjustment arrows */}
      <line x1={-60} y1={-150} x2={8} y2={-150} stroke={p.accent} strokeWidth={1.2} strokeDasharray="4 3" />
      <text x={-26} y={-156} textAnchor="middle" fill={p.accent} fontSize={8.5} fontFamily={FONT_MONO}>±25 mm</text>
      {/* Deck */}
      <rect x={-118} y={-258} width={236} height={14} rx={3} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
      {/* Centerline */}
      <line x1={0} y1={-288} x2={0} y2={10} stroke={p.center} strokeWidth={0.9} strokeDasharray="10 4 2 4" />
      <text x={0} y={-295} textAnchor="middle" fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>CG DATUM (Z = 0)</text>

      <DimH x1={-178} x2={178} y={-328} extBot={-208} label="320–480 mm RAIL SPAN" p={p} />
      <DimH x1={-165} x2={165} y={36} extTop={4} label="440.0 mm SKID LENGTH" p={p} />
      <ViewTitle x={0} y={78} title="SIDE RAIL & CG BALANCE" sub="MOMENT BALANCE: FWD HEAD vs AFT PACK" p={p} />
    </g>
  </g>
);

export const Sheet05PropulsionModule: React.FC<{ p: CadPalette }> = ({ p }) => (
  <g>
    {/* Cross-section of T-Motor MN4014 330KV */}
    <g transform="translate(290, 325)">
      <line x1={0} y1={-195} x2={0} y2={115} stroke={p.center} strokeWidth={0.9} strokeDasharray="12 4 2 4" />
      {/* Propeller hub & blades */}
      <rect x={-190} y={-148} width={380} height={12} rx={5} fill={p.fillPlate} stroke={p.cyan} strokeWidth={1.6} />
      <rect x={-26} y={-164} width={52} height={36} rx={6} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
      <polygon points="0,-192 -12,-164 12,-164" fill={p.accent} />
      {/* Motor Bell */}
      <rect x={-64} y={-118} width={128} height={68} rx={8} fill={p.fillPlate} stroke={p.line} strokeWidth={2} />
      {/* Copper stator windings */}
      <rect x={-48} y={-106} width={96} height={46} rx={3} fill={p.fillAccent} stroke={p.accent} strokeWidth={1.5} />
      {[-34, -18, -2, 14, 30].map((wx) => (
        <line key={wx} x1={wx} y1={-106} x2={wx} y2={-60} stroke={p.amber} strokeWidth={2} opacity={0.8} />
      ))}
      {/* Shaft */}
      <rect x={-7} y={-160} width={14} height={140} fill={p.bgInner} stroke={p.line} strokeWidth={1.2} />
      {/* Motor base & mount plate */}
      <rect x={-74} y={-50} width={148} height={16} rx={3} fill={p.fillPlate} stroke={p.line} strokeWidth={1.8} />
      <rect x={-96} y={-34} width={192} height={22} rx={4} fill={p.bgInner} stroke={p.line} strokeWidth={1.6} />
      {/* Carbon arm tube stub */}
      <rect x={-180} y={-12} width={180} height={32} rx={4} fill={p.fillPlate} stroke={p.line} strokeWidth={1.6} />
      {/* Tekko32 45A ESC pod underneath */}
      <rect x={-165} y={32} width={118} height={36} rx={4} fill={p.fillAlt} stroke={p.cyan} strokeWidth={1.6} />
      <text x={-106} y={54} textAnchor="middle" fill={p.cyan} fontSize={9.2} fontFamily={FONT_MONO} fontWeight={700}>TEKKO32 45A</text>
      {/* 3-phase leads */}
      <path d="M -47 40 L -25 40 L -25 -34" fill="none" stroke={p.amber} strokeWidth={1.6} />
      <path d="M -47 50 L -15 50 L -15 -34" fill="none" stroke={p.amber} strokeWidth={1.6} />
      <path d="M -47 60 L -5 60 L -5 -34" fill="none" stroke={p.amber} strokeWidth={1.6} />

      <DimH x1={-64} x2={64} y={-130} extBot={-118} label="Ø44.3 mm BELL" p={p} />
      <DimV x={108} y1={-118} y2={-34} extLeft={66} label="34 mm" p={p} />
      <Callout x1={-110} y1={-142} x2={-172} y2={-198} n="A" label="Gemfan 1555" p={p} />
      <Callout x1={38} y1={-84} x2={132} y2={-120} n="B" label="MN4014 330KV" p={p} />
      <ViewTitle x={0} y={150} title="MOTOR & ESC SECTION VIEW" sub="4× PRE-INSTALLED XT30 · 6S RATED" p={p} />
    </g>

    {/* Right-side Thrust & RPM Curve Chart */}
    <g transform="translate(650, 118)">
      <rect x={0} y={0} width={475} height={385} fill={p.bgInner} stroke={p.border} strokeWidth={1.4} />
      <text x={238} y={28} textAnchor="middle" fill={p.text} fontSize={11.5} fontFamily={FONT_MONO} fontWeight={700}>
        T-MOTOR MN4014 330KV · 6S THRUST CURVE (PER DRONE)
      </text>
      {/* Chart grid */}
      <line x1={64} y1={315} x2={440} y2={315} stroke={p.line} strokeWidth={1.4} />
      <line x1={64} y1={58} x2={64} y2={315} stroke={p.line} strokeWidth={1.4} />
      {[0, 2, 4, 6, 8].map((kg) => {
        const y = 315 - (kg / 8.5) * 245;
        return (
          <g key={kg}>
            <line x1={64} y1={y} x2={440} y2={y} stroke={p.grid} strokeWidth={1} />
            <text x={54} y={y + 3.5} textAnchor="end" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO}>{kg} kg</text>
          </g>
        );
      })}
      {[20, 40, 60, 80, 100].map((pct) => {
        const x = 64 + ((pct - 10) / 90) * 376;
        return (
          <g key={pct}>
            <line x1={x} y1={58} x2={x} y2={315} stroke={p.grid} strokeWidth={1} />
            <text x={x} y={333} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO}>{pct}%</text>
          </g>
        );
      })}
      {/* Thrust curve (total 4x motors, cautious max = 7.68 kg) */}
      <polyline
        fill="none"
        stroke={p.cyan}
        strokeWidth={2.5}
        points="64,310 105,296 147,274 189,246 231,210 273,172 315,136 357,108 399,98 440,94"
      />
      {/* 4.30 kg Hover point */}
      <line x1={64} y1={191} x2={252} y2={191} stroke={p.accent} strokeWidth={1.2} strokeDasharray="5 4" />
      <line x1={252} y1={191} x2={252} y2={315} stroke={p.accent} strokeWidth={1.2} strokeDasharray="5 4" />
      <circle cx={252} cy={191} r={5.5} fill={p.accent} />
      <text x={264} y={187} fill={p.accent} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>HOVER 4.30 kg (~56%)</text>
      <text x={264} y={201} fill={p.textMuted} fontSize={8.8} fontFamily={FONT_MONO}>~4,400 RPM · ~22.4 A</text>
      {/* Max cautious thrust marker */}
      <circle cx={440} cy={94} r={5.5} fill={p.green} />
      <text x={428} y={81} textAnchor="end" fill={p.green} fontSize={9.5} fontFamily={FONT_MONO} fontWeight={700}>MAX 7.68 kg (T/W 1.79)</text>

      <text x={252} y={358} textAnchor="middle" fill={p.textMuted} fontSize={9.5} fontFamily={FONT_MONO}>
        ESC THROTTLE % (6S · P42A 22.2 V NOMINAL)
      </text>
    </g>

    {/* Spec badge strip below chart */}
    <g transform="translate(650, 526)">
      {[
        { k: 'MOTOR KV', v: '330 KV' },
        { k: 'MAX THRUST', v: '1.92 kg × 4' },
        { k: 'PROP SIZE', v: '15.5 × 5.5"' },
        { k: 'T/W MARGIN', v: '1.79× SAFE' },
      ].map((s, idx) => (
        <g key={s.k} transform={`translate(${idx * 122}, 0)`}>
          <rect x={0} y={0} width={110} height={58} fill={p.bgInner} stroke={p.border} strokeWidth={1.1} />
          <text x={55} y={21} textAnchor="middle" fill={p.textMuted} fontSize={8.5} fontFamily={FONT_MONO}>{s.k}</text>
          <text x={55} y={42} textAnchor="middle" fill={p.accent} fontSize={12} fontFamily={FONT_MONO} fontWeight={700}>{s.v}</text>
        </g>
      ))}
    </g>
  </g>
);
