import React from 'react';

export type CadTheme = 'blueprint' | 'paper';

export interface CadPalette {
  bg: string;
  bgInner: string;
  grid: string;
  border: string;
  line: string;
  lineMuted: string;
  fillPlate: string;
  fillAccent: string;
  fillAlt: string;
  accent: string;
  cyan: string;
  green: string;
  amber: string;
  purple: string;
  red: string;
  text: string;
  textMuted: string;
  center: string;
  hatch: string;
}

export const CAD_PALETTES: Record<CadTheme, CadPalette> = {
  blueprint: {
    bg: '#081526',
    bgInner: '#0a1b31',
    grid: 'rgba(125, 211, 252, 0.08)',
    border: '#7dd3fc',
    line: '#e0f2fe',
    lineMuted: '#7aa7c7',
    fillPlate: '#102844',
    fillAccent: 'rgba(255, 92, 27, 0.16)',
    fillAlt: 'rgba(56, 189, 248, 0.12)',
    accent: '#ff7036',
    cyan: '#38bdf8',
    green: '#34d399',
    amber: '#fbbf24',
    purple: '#a78bfa',
    red: '#f87171',
    text: '#f0f9ff',
    textMuted: '#93c5fd',
    center: '#ff7036',
    hatch: 'rgba(125, 211, 252, 0.25)',
  },
  paper: {
    bg: '#fbfcfe',
    bgInner: '#f4f7fb',
    grid: 'rgba(15, 23, 42, 0.06)',
    border: '#0f172a',
    line: '#0f172a',
    lineMuted: '#475569',
    fillPlate: '#e2e8f0',
    fillAccent: 'rgba(234, 88, 12, 0.12)',
    fillAlt: 'rgba(2, 132, 199, 0.1)',
    accent: '#ea580c',
    cyan: '#0284c7',
    green: '#059669',
    amber: '#b45309',
    purple: '#6d28d9',
    red: '#dc2626',
    text: '#0f172a',
    textMuted: '#475569',
    center: '#ea580c',
    hatch: 'rgba(15, 23, 42, 0.22)',
  },
};

export const FONT_MONO = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

interface DimHProps {
  x1: number;
  x2: number;
  y: number;
  label: string;
  extTop?: number;
  extBot?: number;
  p: CadPalette;
  color?: string;
}

export const DimH: React.FC<DimHProps> = ({ x1, x2, y, label, extTop, extBot, p, color }) => {
  const c = color || p.cyan;
  const lx = Math.min(x1, x2);
  const rx = Math.max(x1, x2);
  const mid = (lx + rx) / 2;
  const tw = Math.max(36, label.length * 6.4 + 10);
  return (
    <g>
      {extTop !== undefined && (
        <>
          <line x1={lx} y1={extTop} x2={lx} y2={y + 6} stroke={c} strokeWidth={0.8} opacity={0.75} />
          <line x1={rx} y1={extTop} x2={rx} y2={y + 6} stroke={c} strokeWidth={0.8} opacity={0.75} />
        </>
      )}
      {extBot !== undefined && (
        <>
          <line x1={lx} y1={extBot} x2={lx} y2={y - 6} stroke={c} strokeWidth={0.8} opacity={0.75} />
          <line x1={rx} y1={extBot} x2={rx} y2={y - 6} stroke={c} strokeWidth={0.8} opacity={0.75} />
        </>
      )}
      <line x1={lx} y1={y} x2={rx} y2={y} stroke={c} strokeWidth={1.1} />
      <polygon points={`${lx},${y} ${lx + 7},${y - 3} ${lx + 7},${y + 3}`} fill={c} />
      <polygon points={`${rx},${y} ${rx - 7},${y - 3} ${rx - 7},${y + 3}`} fill={c} />
      <rect x={mid - tw / 2} y={y - 8} width={tw} height={15} fill={p.bgInner} />
      <text
        x={mid}
        y={y + 3.5}
        textAnchor="middle"
        fill={c}
        fontSize={10}
        fontFamily={FONT_MONO}
        fontWeight={600}
      >
        {label}
      </text>
    </g>
  );
};

interface DimVProps {
  x: number;
  y1: number;
  y2: number;
  label: string;
  extLeft?: number;
  extRight?: number;
  p: CadPalette;
  color?: string;
}

export const DimV: React.FC<DimVProps> = ({ x, y1, y2, label, extLeft, extRight, p, color }) => {
  const c = color || p.cyan;
  const ty = Math.min(y1, y2);
  const by = Math.max(y1, y2);
  const mid = (ty + by) / 2;
  const tw = Math.max(36, label.length * 6.3 + 10);
  return (
    <g>
      {extLeft !== undefined && (
        <>
          <line x1={extLeft} y1={ty} x2={x + 6} y2={ty} stroke={c} strokeWidth={0.8} opacity={0.75} />
          <line x1={extLeft} y1={by} x2={x + 6} y2={by} stroke={c} strokeWidth={0.8} opacity={0.75} />
        </>
      )}
      {extRight !== undefined && (
        <>
          <line x1={extRight} y1={ty} x2={x - 6} y2={ty} stroke={c} strokeWidth={0.8} opacity={0.75} />
          <line x1={extRight} y1={by} x2={x - 6} y2={by} stroke={c} strokeWidth={0.8} opacity={0.75} />
        </>
      )}
      <line x1={x} y1={ty} x2={x} y2={by} stroke={c} strokeWidth={1.1} />
      <polygon points={`${x},${ty} ${x - 3},${ty + 7} ${x + 3},${ty + 7}`} fill={c} />
      <polygon points={`${x},${by} ${x - 3},${by - 7} ${x + 3},${by - 7}`} fill={c} />
      <g transform={`translate(${x}, ${mid}) rotate(-90)`}>
        <rect x={-tw / 2} y={-8} width={tw} height={15} fill={p.bgInner} />
        <text
          x={0}
          y={3.5}
          textAnchor="middle"
          fill={c}
          fontSize={10}
          fontFamily={FONT_MONO}
          fontWeight={600}
        >
          {label}
        </text>
      </g>
    </g>
  );
};

interface CalloutProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  n: number | string;
  label?: string;
  align?: 'left' | 'right';
  p: CadPalette;
}

export const Callout: React.FC<CalloutProps> = ({
  x1,
  y1,
  x2,
  y2,
  n,
  label,
  align = 'left',
  p,
}) => (
  <g>
    <circle cx={x1} cy={y1} r={2.5} fill={p.accent} />
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.accent} strokeWidth={1.1} />
    <circle cx={x2} cy={y2} r={9.5} fill={p.bg} stroke={p.accent} strokeWidth={1.3} />
    <text
      x={x2}
      y={y2 + 3.5}
      textAnchor="middle"
      fill={p.text}
      fontSize={9.5}
      fontFamily={FONT_MONO}
      fontWeight={700}
    >
      {n}
    </text>
    {label && (
      <text
        x={align === 'left' ? x2 + 14 : x2 - 14}
        y={y2 + 3.5}
        textAnchor={align === 'left' ? 'start' : 'end'}
        fill={p.text}
        fontSize={9.5}
        fontFamily={FONT_MONO}
      >
        {label}
      </text>
    )}
  </g>
);

export const ViewTitle: React.FC<{ x: number; y: number; title: string; sub?: string; p: CadPalette }> = ({
  x,
  y,
  title,
  sub,
  p,
}) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fill={p.text} fontSize={11.5} fontFamily={FONT_MONO} fontWeight={700} letterSpacing={0.8}>
      {title}
    </text>
    <line x1={x - 75} y1={y + 5} x2={x + 75} y2={y + 5} stroke={p.accent} strokeWidth={1.2} />
    {sub && (
      <text x={x} y={y + 18} textAnchor="middle" fill={p.textMuted} fontSize={9.2} fontFamily={FONT_MONO}>
        {sub}
      </text>
    )}
  </g>
);
