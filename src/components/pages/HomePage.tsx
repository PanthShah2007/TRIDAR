import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Radio } from 'lucide-react';
import type { ProjectData } from '../../types';
import { PointCloudBridge } from '../PointCloudBridge';
import { TrustStrip } from '../TrustStrip';
import { WorkbookPreview } from '../WorkbookPreview';
import {
  LiveStructureInspector,
  type StructureInspectionProfile,
} from '../LiveStructureInspector';
import { assetUrl } from '../../utils/assetUrl';

interface HomePageProps {
  data: ProjectData;
  dark: boolean;
  onSelectSection: (num: number) => void;
}

const HERO_FRAMES = [
  {
    id: 'bridge',
    label: 'Bridge',
    image: assetUrl('/src/assets/images/struct_cable_bridge_1797858672343.jpg'),
    alt: 'Close-up structural inspection view of a cable-stayed highway bridge',
    mode: 'Close-range sweep · LiDAR + RGB',
    standoff: '4.0 m · 0.39 mm/px',
    finding: 'Deck joint ΔT +3.2 °C · Pylon crack 1.1 mm flagged',
  },
  {
    id: 'building',
    label: 'Building',
    image: assetUrl('/src/assets/images/struct_highrise_building_1797858673408.jpg'),
    alt: 'Close-up vertical facade inspection of a modern commercial high-rise building',
    mode: 'Vertical facade pass · LWIR + RGB',
    standoff: '4.5 m · 0.43 mm/px',
    finding: 'Precast joint sealant split 4.2 mm · Mullion +4.7 °C',
  },
  {
    id: 'aircraft',
    label: 'Platform',
    image: assetUrl('/src/assets/images/tridar_hero_drone_1797675344430.jpg'),
    alt: 'TRIDAR multi-sensor inspection drone platform equipped with LiDAR, RGB camera, and thermal imaging sensor',
    mode: 'Tri-sensor payload · Edition 2',
    standoff: '4.30 kg · T/W 1.79×',
    finding: '64,000 pts/s LiDAR · 12.3 MP RGB · Radiometric LWIR',
  },
];

const STRUCTURES_INSPECTED: StructureInspectionProfile[] = [
  {
    id: 'cable-bridge',
    title: 'Cable-Stayed & Highway Bridges',
    category: 'Transport Infrastructure',
    image: assetUrl('/src/assets/images/struct_cable_bridge_1797858672343.jpg'),
    alt: 'Aerial engineering photograph of a reinforced concrete cable-stayed highway bridge over a river',
    standoff: '6 m nominal',
    gsd: '0.58 mm/px',
    scanPattern: 'raster',
    summary:
      'Inspects deck expansion joints, pylon faces, stay-cable anchorages, and river piers without lane closures or rope access.',
    deliverable: 'Georeferenced crack register, 3D pier mesh, and thermal damp map',
    baselineLabel: 'Q1 Baseline',
    currentLabel: 'Q3 Sweep',
    changes: [
      {
        id: 'C1',
        xPct: 30,
        yPct: 48,
        zone: 'West Pylon Anchorage',
        changeType: 'New hairline crack',
        baseline: '0.4 mm',
        current: '1.1 mm',
        delta: '+0.7 mm',
        sensor: 'RGB',
        severity: 'Watch',
        detail: 'Vertical shrinkage crack extended ~210 mm along anchorage bearing collar compared to the baseline mosaic.',
      },
      {
        id: 'C2',
        xPct: 52,
        yPct: 54,
        zone: 'Mid-span Deck Joint',
        changeType: 'Thermal moisture patch',
        baseline: '+0.6 °C',
        current: '+3.8 °C',
        delta: '+3.2 °C',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Elevated afternoon ΔT along expansion strip indicates trapped moisture / shallow subsurface delamination.',
      },
      {
        id: 'C3',
        xPct: 68,
        yPct: 36,
        zone: 'East Stay Pylon Face',
        changeType: 'Surface spall growth',
        baseline: '12 cm²',
        current: '19 cm²',
        delta: '+7 cm²',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'Metric depth comparison flags ~6 mm concrete cover loss on windward pylon chamfer.',
      },
      {
        id: 'C4',
        xPct: 80,
        yPct: 66,
        zone: 'Approach Pier P2',
        changeType: 'Efflorescence streak',
        baseline: 'Clear',
        current: '0.35 m band',
        delta: 'New',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Mineral runoff trail below drainage spout; logged for routine monsoon follow-up.',
      },
    ],
  },
  {
    id: 'highrise-building',
    title: 'High-Rise Commercial Buildings',
    category: 'Building Facades',
    image: assetUrl('/src/assets/images/struct_highrise_building_1797858673408.jpg'),
    alt: 'Architectural exterior view of a modern precast concrete and glass commercial high-rise building facade',
    standoff: '4–6 m vertical pass',
    gsd: '0.39–0.58 mm/px',
    scanPattern: 'vertical',
    summary:
      'Screens precast concrete panels, curtain-wall mullions, glazing sealants, and roof parapets for spalling and thermal bridging.',
    deliverable: 'Elevation orthomosaic, heat-loss overlay, and condition log',
    baselineLabel: 'Jan Audit',
    currentLabel: 'Aug Sweep',
    changes: [
      {
        id: 'C1',
        xPct: 28,
        yPct: 32,
        zone: 'North Precast Panel L14',
        changeType: 'Joint sealant split',
        baseline: 'Intact',
        current: '4.2 mm gap',
        delta: '+4.2 mm',
        sensor: 'RGB',
        severity: 'Watch',
        detail: 'UV-aged silicone bead separated along horizontal spandrel panel joint.',
      },
      {
        id: 'C2',
        xPct: 45,
        yPct: 58,
        zone: 'Curtain-Wall Mullion L09',
        changeType: 'Thermal bridge drift',
        baseline: '28.4 °C',
        current: '33.1 °C',
        delta: '+4.7 °C',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Localized heat leakage suggests degraded perimeter insulation behind glazing frame.',
      },
      {
        id: 'C3',
        xPct: 62,
        yPct: 24,
        zone: 'Roof Parapet Coping',
        changeType: 'Corner edge chip',
        baseline: '0 mm',
        current: '18 mm recess',
        delta: 'New',
        sensor: 'LiDAR',
        severity: 'Monitor',
        detail: 'Minor parapet edge spall flagged by depth delta; no loose debris detected.',
      },
      {
        id: 'C4',
        xPct: 76,
        yPct: 68,
        zone: 'Podium Cladding Grid',
        changeType: 'Water staining band',
        baseline: '0.4 m',
        current: '1.1 m',
        delta: '+0.7 m',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Expanded vertical streak below terrace weep hole after heavy rainfall.',
      },
    ],
  },
  {
    id: 'concrete-dam',
    title: 'Concrete Dams & Spillways',
    category: 'Water Infrastructure',
    image: assetUrl('/src/assets/images/struct_concrete_dam_1797858671116.jpg'),
    alt: 'Aerial survey view of a curved concrete gravity dam wall and spillway overlooking a reservoir',
    standoff: '6–8 m contour pass',
    gsd: '0.58–0.77 mm/px',
    scanPattern: 'raster',
    summary:
      'Maps monolith construction joints, spillway concrete erosion, and subsurface seepage streaks across inaccessible downstream faces.',
    deliverable: 'Radiometric seepage heat map and metric ±2 cm surface comparison',
    baselineLabel: 'Pre-Monsoon',
    currentLabel: 'Post-Monsoon',
    changes: [
      {
        id: 'C1',
        xPct: 26,
        yPct: 38,
        zone: 'Monolith Joint M4–M5',
        changeType: 'Seepage plume expansion',
        baseline: '0.8 m²',
        current: '2.3 m²',
        delta: '+1.5 m²',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Distinct cool evaporative band downstream indicates increased moisture migration along vertical joint.',
      },
      {
        id: 'C2',
        xPct: 48,
        yPct: 56,
        zone: 'Spillway Chute Bay 2',
        changeType: 'Abrasion depth loss',
        baseline: '±0 cm',
        current: '-3.1 cm',
        delta: '-3.1 cm',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'Surface roughness increased post-discharge; recommended for close-range engineer inspection.',
      },
      {
        id: 'C3',
        xPct: 67,
        yPct: 30,
        zone: 'Crest Parapet Wall',
        changeType: 'Transverse crack growth',
        baseline: '0.6 mm',
        current: '1.4 mm',
        delta: '+0.8 mm',
        sensor: 'RGB',
        severity: 'Watch',
        detail: 'Optical crack-width measurement detected lengthening across sunlit crest coping.',
      },
      {
        id: 'C4',
        xPct: 82,
        yPct: 64,
        zone: 'Downstream Abutment Toe',
        changeType: 'Vegetation ingress',
        baseline: 'None',
        current: '3 clusters',
        delta: 'New',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Small root growth emerging near drainage berm requiring scheduled clearing.',
      },
    ],
  },
  {
    id: 'highway-flyover',
    title: 'Urban Flyovers & Viaducts',
    category: 'Urban Mobility',
    image: assetUrl('/src/assets/images/struct_highway_flyover_1797858673743.jpg'),
    alt: 'Elevated urban reinforced concrete highway flyover viaduct showing box girders and cylindrical piers',
    standoff: '4–5 m soffit & pier',
    gsd: '0.39–0.48 mm/px',
    scanPattern: 'raster',
    summary:
      'Captures box-girder soffits, bearing pedestals, drainage spouts, and pier caps above active city intersections.',
    deliverable: 'Span-by-span defect log structured for civil engineering review',
    baselineLabel: 'Span Survey A',
    currentLabel: 'Span Survey B',
    changes: [
      {
        id: 'C1',
        xPct: 24,
        yPct: 50,
        zone: 'Box Girder Soffit S3',
        changeType: 'Honeycomb delamination',
        baseline: '26.1 °C',
        current: '30.5 °C',
        delta: '+4.4 °C',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Warm soffit pocket matches hollow-sounding delamination signature over rebar mat.',
      },
      {
        id: 'C2',
        xPct: 50,
        yPct: 44,
        zone: 'Bearing Pedestal P4',
        changeType: 'Elastomeric bulge shift',
        baseline: '2.0 mm',
        current: '5.5 mm',
        delta: '+3.5 mm',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'Point-cloud cross-section shows slight outward displacement under thermal load.',
      },
      {
        id: 'C3',
        xPct: 70,
        yPct: 30,
        zone: 'Deck Edge Drainage',
        changeType: 'Spout rust trail',
        baseline: 'Light',
        current: 'Heavy streak',
        delta: 'Expanded',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Oxidation staining intensified beneath parapet scupper outlet.',
      },
      {
        id: 'C4',
        xPct: 84,
        yPct: 68,
        zone: 'Cylindrical Pier Cap',
        changeType: 'Diagonal micro-crack',
        baseline: 'Not visible',
        current: '0.8 mm',
        delta: 'New',
        sensor: 'RGB',
        severity: 'Watch',
        detail: 'Short diagonal fissure captured at 0.39 mm/px optical resolution along pier collar.',
      },
    ],
  },
  {
    id: 'industrial-silos',
    title: 'Industrial Silos & Cooling Towers',
    category: 'Power & Industrial',
    image: assetUrl('/src/assets/images/struct_industrial_silos_1797858670839.jpg'),
    alt: 'Aerial documentary view of concrete industrial silos and twin power-plant cooling towers',
    standoff: '6 m orbital ring',
    gsd: '0.58 mm/px',
    scanPattern: 'orbit',
    summary:
      'Surveys tall cylindrical shells, catwalk anchor points, and concrete ring beams for circumferential cracking and delamination.',
    deliverable: '360° point-cloud cylinder unwrap with annotated thermal anomalies',
    baselineLabel: 'Cycle 01',
    currentLabel: 'Cycle 02',
    changes: [
      {
        id: 'C1',
        xPct: 28,
        yPct: 40,
        zone: 'Silo Shell Ring 3',
        changeType: 'Circumferential crack',
        baseline: '0.9 mm',
        current: '1.7 mm',
        delta: '+0.8 mm',
        sensor: 'RGB',
        severity: 'Watch',
        detail: 'Horizontal hoop-tension crack widened along west-facing concrete cylinder lift.',
      },
      {
        id: 'C2',
        xPct: 50,
        yPct: 28,
        zone: 'Cooling Tower Upper Lip',
        changeType: 'Hotspot plume delta',
        baseline: '41.0 °C',
        current: '46.2 °C',
        delta: '+5.2 °C',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Localized thermal variance near upper shell ring warrants lining inspection.',
      },
      {
        id: 'C3',
        xPct: 72,
        yPct: 52,
        zone: 'Catwalk Anchor Bracket',
        changeType: 'Corrosion blistering',
        baseline: '18 cm²',
        current: '29 cm²',
        delta: '+11 cm²',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Surface coating flaking around bolted gusset plate on exterior access walkway.',
      },
      {
        id: 'C4',
        xPct: 44,
        yPct: 72,
        zone: 'Base Ring Beam',
        changeType: 'Spall pocket volume',
        baseline: '0.2 L',
        current: '0.5 L',
        delta: '+0.3 L',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'LiDAR mesh difference quantifies material loss above hopper discharge gallery.',
      },
    ],
  },
  {
    id: 'heritage-masonry',
    title: 'Heritage & Masonry Structures',
    category: 'Conservation & Civic',
    image: assetUrl('/src/assets/images/struct_heritage_masonry_1797858675636.jpg'),
    alt: 'Historic multi-arch stone and brick masonry railway viaduct spanning a valley in daylight',
    standoff: '4 m close survey',
    gsd: '0.39 mm/px',
    scanPattern: 'raster',
    summary:
      'Documents historic stone arches, mortar deterioration, and moisture ingress without physical contact or scaffolding rigs.',
    deliverable: 'High-resolution archival 3D digital twin for conservation engineers',
    baselineLabel: 'Archive 2025',
    currentLabel: 'Latest Pass',
    changes: [
      {
        id: 'C1',
        xPct: 26,
        yPct: 48,
        zone: 'Arch Ring #2 Keystone',
        changeType: 'Mortar loss deepening',
        baseline: '14 mm',
        current: '22 mm',
        delta: '+8 mm',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'Recessed lime-mortar bed joints mapped along central voussoir arch stones.',
      },
      {
        id: 'C2',
        xPct: 50,
        yPct: 36,
        zone: 'Spandrel Wall Center',
        changeType: 'Damp stone zone',
        baseline: '21.8 °C',
        current: '18.2 °C',
        delta: '-3.6 °C',
        sensor: 'Thermal',
        severity: 'Action',
        detail: 'Cooler masonry band reveals persistent internal rainwater retention behind face brick.',
      },
      {
        id: 'C3',
        xPct: 70,
        yPct: 54,
        zone: 'Pier #3 Springing Line',
        changeType: 'Moss / lichen spread',
        baseline: '0.6 m²',
        current: '1.2 m²',
        delta: '+0.6 m²',
        sensor: 'RGB',
        severity: 'Monitor',
        detail: 'Biological growth tracked non-invasively for scheduled conservation cleaning.',
      },
      {
        id: 'C4',
        xPct: 84,
        yPct: 34,
        zone: 'Parapet Coping Stone',
        changeType: 'Hairline stone shift',
        baseline: '0 mm',
        current: '2.1 mm',
        delta: '+2.1 mm',
        sensor: 'LiDAR',
        severity: 'Watch',
        detail: 'Sub-centimetre offset flagged relative to archived baseline digital twin.',
      },
    ],
  },
];

const SITE_DIRECTORY = [
  { num: 2, index: '02', title: 'Mission', desc: 'Problem statement, engineering objectives, and proposed solution.' },
  { num: 3, index: '03', title: 'Technology', desc: 'Sensors, synchronization architecture, and working principles.' },
  { num: 4, index: '04', title: 'Engineering', desc: 'CAD blueprints, hardware, electronics, calculations, and 3D rig.' },
  { num: 5, index: '05', title: 'Software', desc: 'ArduPilot flight stack, companion computer, and data processing.' },
  { num: 6, index: '06', title: 'Development', desc: 'Timeline, current progress, validation ladder, and field demos.' },
  { num: 7, index: '07', title: 'Resources', desc: 'Technical summaries, diagrams, checklists, and documentation.' },
  { num: 8, index: '08', title: 'Team', desc: 'Panth, Manas, Prem, Tanishk, faculty mentors, and contact.' },
];

export const HomePage: React.FC<HomePageProps> = ({ data, dark, onSelectSection }) => {
  const [heroIdx, setHeroIdx] = useState<number>(0);
  const [selectedStructure, setSelectedStructure] = useState<StructureInspectionProfile>(
    STRUCTURES_INSPECTED[0]
  );
  const demoSectionRef = useRef<HTMLElement | null>(null);
  const bridgeSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_FRAMES.length);
    }, 6200);
    return () => window.clearInterval(id);
  }, []);

  const heroFrame = HERO_FRAMES[heroIdx];

  const scrollToDemo = () => {
    demoSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToBridge = () => {
    bridgeSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="page-enter space-y-20 pb-8">
      {/* BAND 1: Dramatic Editorial Hero with Live Close-Up Inspection Feed */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/[0.1] bg-[#060912] text-white shadow-2xl shadow-slate-950/25">
        {/* Background: live close-up cycling showcase between Bridge, High-Rise & Aircraft */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={heroFrame.image}
            alt={heroFrame.alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-55 transition-all duration-1000 hero-ken-burns"
          />
          {/* Subtle animated vertical LiDAR scan curtain */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-sky-400/20 to-transparent hero-scan-sweep"
          />
        </div>

        {/* Crisp obsidian directional scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#05080f] via-[#05080f]/82 to-[#05080f]/25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-transparent to-[#05080f]/45"
        />

        <div className="relative z-10 flex flex-col justify-between min-h-[540px] sm:min-h-[610px] p-7 sm:p-12 lg:p-14">
          {/* Top bar with live close-up pass selector */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2.5 font-mono-data text-[11px] sm:text-xs tracking-wider uppercase text-sky-300">
              <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8] animate-pulse" />
              <span>{data.meta.status}</span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="text-slate-300">{data.meta.edition}</span>
              <span aria-hidden="true" className="hidden sm:inline text-white/30">·</span>
              <span className="hidden sm:inline text-slate-400">{data.meta.category}</span>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-white/[0.14] bg-[#05080f]/60 backdrop-blur-md p-1 font-mono-data text-[10px]">
              {HERO_FRAMES.map((frame, i) => (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => setHeroIdx(i)}
                  className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer ${
                    i === heroIdx
                      ? 'bg-sky-400 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {frame.label}
                </button>
              ))}
            </div>
          </div>

          {/* Center headline & CTA */}
          <div className="my-10 grid gap-8 lg:grid-cols-12 items-end">
            <div className="lg:col-span-8 space-y-6">
              <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-bold tracking-[-0.03em] text-white leading-[1.02]">
                Deep, close-range inspection for{' '}
                <span className="text-sky-400">critical structures</span>.
              </h1>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-[54ch]">
                TRIDAR pairs 3D LiDAR, 12.3 MP optical imaging, and radiometric thermal sensing on a 4.30 kg ArduCopter 4.7 airframe to inspect bridges, buildings, and dams down to 0.39 mm/px at 4 m stand-off.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToDemo}
                  className="inline-flex items-center gap-2 rounded-lg bg-white hover:bg-slate-200 text-slate-950 px-5 py-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Radio className="h-4 w-4 text-sky-600" />
                  Launch Live Inspection Demo
                </button>
                <button
                  type="button"
                  onClick={scrollToBridge}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/[0.06] hover:bg-white/[0.12] backdrop-blur-md text-white px-5 py-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                >
                  3D Bridge Scan
                  <ArrowDown className="h-4 w-4 text-sky-300" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection(5)}
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  ArduPilot Demo
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quiet close-up optical readout card in right hero corner */}
            <div className="lg:col-span-4 hidden lg:block">
              <div className="rounded-2xl border border-white/[0.12] bg-[#05080f]/75 backdrop-blur-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between font-mono-data text-[10px] text-sky-300 uppercase tracking-wider">
                  <span>{heroFrame.mode}</span>
                  <span>{heroFrame.standoff}</span>
                </div>
                <div className="relative h-28 overflow-hidden rounded-lg border border-white/[0.1]">
                  <img
                    src={heroFrame.image}
                    alt={heroFrame.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover hero-macro-pan"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-9 w-9 rounded-full border border-sky-400/90 shadow-[0_0_16px_rgba(56,189,248,0.45)] flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                    </div>
                  </div>
                </div>
                <p className="font-mono-data text-[11px] text-slate-300">
                  {heroFrame.finding}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom hairline KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-white/[0.12]">
            {data.heroSpecs.map((spec) => (
              <div key={spec.label}>
                <p className="font-mono-data text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {spec.value}
                </p>
                <p className="text-xs font-medium text-slate-300 mt-0.5">
                  {spec.label}
                </p>
                <p className="text-[11px] text-slate-400/90 mt-0.5">
                  {spec.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Trust & Engineering Verification Strip */}
      <TrustStrip />

      {/* BAND 2: Interactive 6-Structure Real-Time Drone Inspection Demo */}
      <section ref={demoSectionRef} className="space-y-6 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              Real-time inspection simulator · 06 civil asset classes
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Click any structure to launch the live drone inspection.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-sm">
            Select a bridge, building, dam, flyover, silo, or heritage viaduct to watch the simulated pass flag baseline-vs-current changes.
          </p>
        </div>

        <LiveStructureInspector
          structure={selectedStructure}
          structures={STRUCTURES_INSPECTED}
          onSelectStructure={setSelectedStructure}
        />
      </section>

      {/* BAND 3: Always-Visible Interactive 3D Cable-Stayed Bridge Point Cloud */}
      <section ref={bridgeSectionRef} className="space-y-6 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
              3D point-cloud showcase · Interactive model
            </p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Explore the cable-stayed bridge point cloud in 3D.
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-sm">
            Drag to orbit around the towers, deck, and piers. Switch layers to inspect geometry, colour texture, and thermal anomalies.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18]">
          <PointCloudBridge dark={dark} faults={data.faults} />
          <div className="grid gap-4 sm:grid-cols-3 border-t border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#080d18] px-6 py-4">
            {data.faults.map((f) => (
              <div key={f.id} className="flex items-start gap-3">
                <span className="mt-0.5 rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 font-mono-data text-[11px] font-bold text-sky-700 dark:text-sky-300 shrink-0">
                  {f.id}
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    {f.label}
                  </p>
                  <p className="font-mono-data text-[11px] text-slate-500 dark:text-slate-400">
                    {f.sensor} · {f.size}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BAND 4: Interactive Sensor Fusion Workbook Preview (Dec 2026 practice track) */}
      <WorkbookPreview />

      {/* BAND 5: Exact Approved Project Directory (02–08) */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="font-mono-data text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Platform index · Sections 02–08
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Explore the complete TRIDAR documentation
            </h2>
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-white/[0.07] rounded-2xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#080d18] overflow-hidden">
          {SITE_DIRECTORY.map((item) => (
            <button
              key={item.num}
              type="button"
              onClick={() => onSelectSection(item.num)}
              className="group w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-5 text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-7">
                <span className="font-mono-data text-xs font-bold text-sky-700 dark:text-sky-400 shrink-0 w-6">
                  {item.index}
                </span>
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:w-44 shrink-0">
                  {item.title}
                </span>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {item.desc}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 group-hover:translate-x-1 transition-all shrink-0 self-start sm:self-center" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
