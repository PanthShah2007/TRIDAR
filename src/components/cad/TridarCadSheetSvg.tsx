import React from 'react';
import { CAD_PALETTES, type CadTheme, FONT_MONO } from './cadPrimitives';
import type { CadSheetMeta } from './tridarCadTypes';
import {
  Sheet01GeneralArrangement,
  Sheet02OrthographicViews,
  Sheet03CenterPlates,
  Sheet04LandingGearRails,
  Sheet05PropulsionModule,
} from './TridarCadSheetsPartA';
import {
  Sheet06TriSensorHead,
  Sheet07SensorCoverage,
  Sheet08ExplodedSection,
  Sheet09PowerSchematic,
  Sheet10WiringSyncSchematic,
} from './TridarCadSheetsPartB';

interface TridarCadSheetSvgProps {
  sheet: CadSheetMeta;
  theme: CadTheme;
  className?: string;
  svgId?: string;
}

export const TridarCadSheetSvg: React.FC<TridarCadSheetSvgProps> = ({
  sheet,
  theme,
  className = 'w-full h-auto block',
  svgId,
}) => {
  const p = CAD_PALETTES[theme];
  const gridPatternId = `cad-grid-${theme}-${sheet.id}`;

  const renderContent = () => {
    switch (sheet.id) {
      case 1:
        return <Sheet01GeneralArrangement p={p} />;
      case 2:
        return <Sheet02OrthographicViews p={p} />;
      case 3:
        return <Sheet03CenterPlates p={p} />;
      case 4:
        return <Sheet04LandingGearRails p={p} />;
      case 5:
        return <Sheet05PropulsionModule p={p} />;
      case 6:
        return <Sheet06TriSensorHead p={p} />;
      case 7:
        return <Sheet07SensorCoverage p={p} />;
      case 8:
        return <Sheet08ExplodedSection p={p} />;
      case 9:
        return <Sheet09PowerSchematic p={p} />;
      case 10:
      default:
        return <Sheet10WiringSyncSchematic p={p} />;
    }
  };

  const cols = ['1', '2', '3', '4', '5', '6'];
  const rows = ['A', 'B', 'C', 'D'];

  return (
    <svg
      id={svgId}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1200 800"
      width="1200"
      height="800"
      className={className}
      role="img"
      aria-label={`${sheet.code}: ${sheet.title}`}
    >
      <defs>
        <pattern id={gridPatternId} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke={p.grid} strokeWidth="1" />
        </pattern>
      </defs>

      {/* Outer paper/blueprint background */}
      <rect x="0" y="0" width="1200" height="800" fill={p.bg} />

      {/* Outer sheet border */}
      <rect x="14" y="14" width="1172" height="772" fill="none" stroke={p.border} strokeWidth="1.2" opacity="0.65" />

      {/* Drawing inner zone frame */}
      <rect x="34" y="34" width="1132" height="732" fill={p.bgInner} stroke={p.border} strokeWidth="2" />
      {/* Technical drafting grid inside canvas region */}
      <rect x="34" y="34" width="1132" height="632" fill={`url(#${gridPatternId})`} />

      {/* Zone letters (left & right) & numbers (top & bottom) */}
      {cols.map((c, idx) => {
        const cx = 34 + ((idx + 0.5) * 1132) / 6;
        const divX = 34 + (idx * 1132) / 6;
        return (
          <g key={c}>
            {idx > 0 && (
              <>
                <line x1={divX} y1={14} x2={divX} y2={34} stroke={p.border} strokeWidth="1" opacity="0.5" />
                <line x1={divX} y1={766} x2={divX} y2={786} stroke={p.border} strokeWidth="1" opacity="0.5" />
              </>
            )}
            <text x={cx} y={27} textAnchor="middle" fill={p.textMuted} fontSize="9.5" fontFamily={FONT_MONO}>{c}</text>
            <text x={cx} y={779} textAnchor="middle" fill={p.textMuted} fontSize="9.5" fontFamily={FONT_MONO}>{c}</text>
          </g>
        );
      })}
      {rows.map((r, idx) => {
        const ry = 34 + ((idx + 0.5) * 732) / 4;
        const divY = 34 + (idx * 732) / 4;
        return (
          <g key={r}>
            {idx > 0 && (
              <>
                <line x1={14} y1={divY} x2={34} y2={divY} stroke={p.border} strokeWidth="1" opacity="0.5" />
                <line x1={1166} y1={divY} x2={1186} y2={divY} stroke={p.border} strokeWidth="1" opacity="0.5" />
              </>
            )}
            <text x={24} y={ry + 3} textAnchor="middle" fill={p.textMuted} fontSize="9.5" fontFamily={FONT_MONO}>{r}</text>
            <text x={1176} y={ry + 3} textAnchor="middle" fill={p.textMuted} fontSize="9.5" fontFamily={FONT_MONO}>{r}</text>
          </g>
        );
      })}

      {/* Main Sheet Geometry */}
      <g>{renderContent()}</g>

      {/* Bottom divider separating drawing region from notes + title block */}
      <line x1="34" y1="666" x2="1166" y2="666" stroke={p.border} strokeWidth="2" />

      {/* General Notes Box (Bottom Left) */}
      <g transform="translate(34, 666)">
        <rect x="0" y="0" width="632" height="100" fill={p.bg} stroke={p.border} strokeWidth="1.2" />
        <text x="14" y="20" fill={p.accent} fontSize="9.5" fontFamily={FONT_MONO} fontWeight={700} letterSpacing="0.8">
          GENERAL ENGINEERING NOTES — TRIDAR EDITION 2
        </text>
        <line x1="14" y1="27" x2="618" y2="27" stroke={p.lineMuted} strokeWidth="0.7" opacity="0.6" />
        {sheet.notes.slice(0, 3).map((note, idx) => (
          <text key={idx} x="14" y={46 + idx * 17} fill={p.textMuted} fontSize="9.2" fontFamily={FONT_MONO}>
            {idx + 1}. {note}
          </text>
        ))}
      </g>

      {/* ISO Title Block (Bottom Right) */}
      <g transform="translate(666, 666)">
        <rect x="0" y="0" width="500" height="100" fill={p.bg} stroke={p.border} strokeWidth="1.5" />
        <line x1="0" y1="36" x2="500" y2="36" stroke={p.border} strokeWidth="1" />
        <line x1="0" y1="68" x2="500" y2="68" stroke={p.border} strokeWidth="1" />
        <line x1="150" y1="0" x2="150" y2="100" stroke={p.border} strokeWidth="1" />
        <line x1="382" y1="36" x2="382" y2="100" stroke={p.border} strokeWidth="1" />
        <line x1="266" y1="68" x2="266" y2="100" stroke={p.border} strokeWidth="1" />

        {/* Brand cell */}
        <text x="75" y="23" textAnchor="middle" fill={p.accent} fontSize="14" fontFamily={FONT_MONO} fontWeight={700} letterSpacing="2">
          TRIDAR
        </text>
        {/* Title cell */}
        <text x="162" y="16" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>DRAWING TITLE</text>
        <text x="162" y="30" fill={p.text} fontSize="10.2" fontFamily={FONT_MONO} fontWeight={700}>
          {sheet.title.toUpperCase()}
        </text>

        {/* Middle row */}
        <text x="12" y="50" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>PROJECT</text>
        <text x="12" y="62" fill={p.text} fontSize="9.2" fontFamily={FONT_MONO} fontWeight={700}>X650 V2 · ED. 02</text>

        <text x="162" y="50" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>ORGANISATION</text>
        <text x="162" y="62" fill={p.text} fontSize="9.2" fontFamily={FONT_MONO}>Incubation Centre, Nirma Univ.</text>

        <text x="394" y="50" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>DWG NO.</text>
        <text x="394" y="62" fill={p.cyan} fontSize="9.6" fontFamily={FONT_MONO} fontWeight={700}>{sheet.code}</text>

        {/* Bottom row */}
        <text x="12" y="81" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>UNITS / PROJ.</text>
        <text x="12" y="93" fill={p.text} fontSize="8.8" fontFamily={FONT_MONO}>mm · 3RD ANGLE</text>

        <text x="162" y="81" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>SCALE</text>
        <text x="162" y="93" fill={p.text} fontSize="9.2" fontFamily={FONT_MONO} fontWeight={700}>{sheet.scale}</text>

        <text x="278" y="81" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>REVISION</text>
        <text x="278" y="93" fill={p.accent} fontSize="9.2" fontFamily={FONT_MONO} fontWeight={700}>{sheet.revision}</text>

        <text x="394" y="81" fill={p.textMuted} fontSize="7.6" fontFamily={FONT_MONO}>SHEET</text>
        <text x="394" y="93" fill={p.text} fontSize="9.5" fontFamily={FONT_MONO} fontWeight={700}>
          {String(sheet.id).padStart(2, '0')} / 10
        </text>
      </g>
    </svg>
  );
};
