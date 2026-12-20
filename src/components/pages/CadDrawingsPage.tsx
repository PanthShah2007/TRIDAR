import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  FileCode2,
  Grid3X3,
  Maximize2,
  Moon,
  Rows3,
  Sun,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  CAD_CATEGORIES,
  type CadCategory,
  type CadSheetMeta,
  TRIDAR_CAD_SHEETS,
  TRIDAR_MASS_BUDGET,
} from '../cad/tridarCadTypes';
import type { CadTheme } from '../cad/cadPrimitives';
import { TridarCadSheetSvg } from '../cad/TridarCadSheetSvg';

interface CadDrawingsPageProps {
  onSelectDoor: (num: number) => void;
}

const ZOOM_PRESETS = [1, 1.5, 2, 3] as const;

function serializeSvg(svgEl: SVGSVGElement): string {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  return new XMLSerializer().serializeToString(clone);
}

function downloadSvgElement(svgId: string, fileName: string) {
  const el = document.getElementById(svgId);
  if (!(el instanceof SVGSVGElement)) return;
  const source = serializeSvg(el);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function downloadPngFromSvg(svgId: string, fileName: string) {
  const el = document.getElementById(svgId);
  if (!(el instanceof SVGSVGElement)) return;
  const source = serializeSvg(el);
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 2400;
    canvas.height = 1600;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, 2400, 1600);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}

export const CadDrawingsPage: React.FC<CadDrawingsPageProps> = ({ onSelectDoor }) => {
  const [category, setCategory] = useState<CadCategory>('All');
  const [viewMode, setViewMode] = useState<'large' | 'grid'>('large');
  const [cadTheme, setCadTheme] = useState<CadTheme>('blueprint');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [fitWidth, setFitWidth] = useState<number>(1080);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; scrollLeft: number; scrollTop: number }>({
    active: false,
    startX: 0,
    startY: 0,
    scrollLeft: 0,
    scrollTop: 0,
  });

  const visible: CadSheetMeta[] =
    category === 'All'
      ? TRIDAR_CAD_SHEETS
      : TRIDAR_CAD_SHEETS.filter((s) => s.category === category);

  const activeSheet = selectedIdx !== null ? visible[selectedIdx] ?? null : null;

  useEffect(() => {
    if (selectedIdx === null) return;
    const updateSize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Fit 1200x800 (1.5:1) sheet generously inside the lightbox
      const wByWidth = Math.max(320, vw - 56);
      const wByHeight = Math.max(320, (vh - 165) * 1.5);
      setFitWidth(Math.min(1180, wByWidth, wByHeight));
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [selectedIdx]);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIdx(null);
      else if (e.key === 'ArrowRight') {
        setSelectedIdx((i) => (i === null ? null : (i + 1) % visible.length));
        setZoom(1);
      } else if (e.key === 'ArrowLeft') {
        setSelectedIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
        setZoom(1);
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
      } else if (e.key === '0') {
        setZoom(1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIdx, visible.length]);

  const onWheelZoom = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => Math.min(3, Math.max(1, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1 || !scrollerRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: scrollerRef.current.scrollLeft,
      scrollTop: scrollerRef.current.scrollTop,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !scrollerRef.current) return;
    scrollerRef.current.scrollLeft = dragRef.current.scrollLeft - (e.clientX - dragRef.current.startX);
    scrollerRef.current.scrollTop = dragRef.current.scrollTop - (e.clientY - dragRef.current.startY);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const scaledWidth = Math.round(fitWidth * zoom);

  return (
    <div className="page-enter space-y-8 pb-8">
      {/* Header Hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2.5">
            <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
              Door 07 · TRIDAR Edition 2 Engineering CAD Package
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06]">
              10 crisp vector CAD blueprints of the TRIDAR drone.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Original third-angle engineering drawings built strictly around the Holybro X650 V2 bridge-inspection drone (4.30 kg AUW, Unitree L2, Pi HQ IMX477, InfiRay Tiny1-C, Pixhawk 6C Mini, Raspberry Pi 5). Vector SVG sheets stay razor-sharp up to 300% zoom and export directly to SVG or high-res PNG.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 text-center shrink-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
              <p className="font-mono-data text-xl font-bold text-slate-900 dark:text-white">10</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Vector sheets</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
              <p className="font-mono-data text-xl font-bold text-[#ff5c1b]">300%</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Crisp zoom</p>
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar: Category Filters + Drafting Theme + Large/Grid Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CAD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setSelectedIdx(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#ff5c1b] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCadTheme((t) => (t === 'blueprint' ? 'paper' : 'blueprint'))}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {cadTheme === 'blueprint' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {cadTheme === 'blueprint' ? 'Paper White' : 'Blueprint Dark'}
          </button>

          <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('large')}
              aria-pressed={viewMode === 'large'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === 'large'
                  ? 'bg-slate-900 dark:bg-sky-500 text-white'
                  : 'bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" />
              Large
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-slate-900 dark:bg-sky-500 text-white'
                  : 'bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Grid
            </button>
          </div>
        </div>
      </div>

      {/* CAD Blueprint Sheets Gallery */}
      <div className={viewMode === 'large' ? 'space-y-7' : 'grid gap-5 md:grid-cols-2'}>
        {visible.map((sheet, idx) => {
          const svgId = `tridar-cad-inline-${sheet.id}`;
          return (
            <article
              key={sheet.id}
              className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b0f17]/95 shadow-sm"
            >
              {/* Top sheet bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-data">
                    <span className="font-bold text-[#ea580c] dark:text-[#ff5c1b]">{sheet.code}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{sheet.category}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500 dark:text-slate-400">Scale {sheet.scale}</span>
                  </div>
                  <h2 className="mt-0.5 text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                    {sheet.title}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setZoom(1);
                    }}
                    className="inline-flex items-center gap-1 rounded-md bg-[#ff5c1b] hover:bg-[#e54e10] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Zoom 300%
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadSvgElement(svgId, `${sheet.code.toLowerCase()}.svg`)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    title="Download vector SVG"
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    SVG
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadPngFromSvg(svgId, `${sheet.code.toLowerCase()}-2400x1600.png`)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                    title="Download 2400×1600 PNG"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PNG
                  </button>
                </div>
              </div>

              {/* Vector Blueprint Canvas */}
              <button
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setZoom(1.5);
                }}
                className="block w-full text-left cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5c1b]"
                aria-label={`Inspect ${sheet.code} ${sheet.title} at up to 300% zoom`}
              >
                <TridarCadSheetSvg svgId={svgId} sheet={sheet} theme={cadTheme} />
              </button>

              {/* Sheet details & dimensions */}
              <div className="border-t border-slate-200 dark:border-slate-800 px-5 py-4 space-y-3 text-xs">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{sheet.description}</p>
                <div className="flex flex-wrap gap-2">
                  {sheet.keyDimensions.map((dim) => (
                    <span
                      key={dim}
                      className="rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 font-mono-data text-[11px] text-slate-700 dark:text-slate-200"
                    >
                      {dim}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* TRIDAR Edition 2 Mass & Budget Summary */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
        <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
            CAD Mass &amp; Cost Roll-up · Edition 2
          </p>
          <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
            4.30 kg takeoff mass breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono-data uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-5">Subsystem</th>
                <th className="py-3 px-5 text-right">Mass</th>
                <th className="py-3 px-5 text-right">Share</th>
                <th className="py-3 px-5 text-right">Budget (incl. GST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {TRIDAR_MASS_BUDGET.map((row) => (
                <tr key={row.subsystem}>
                  <td className="py-3 px-5 font-medium text-slate-900 dark:text-slate-100">{row.subsystem}</td>
                  <td className="py-3 px-5 text-right font-mono-data text-slate-700 dark:text-slate-300">{row.mass}</td>
                  <td className="py-3 px-5 text-right font-mono-data text-slate-500 dark:text-slate-400">{row.share}</td>
                  <td className="py-3 px-5 text-right font-mono-data font-semibold text-slate-900 dark:text-white">{row.cost}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 dark:bg-slate-900/60 font-bold">
                <td className="py-3 px-5 text-slate-900 dark:text-white">TOTAL READY-TO-FLY (TRIDAR ED. 02)</td>
                <td className="py-3 px-5 text-right font-mono-data text-[#ea580c] dark:text-[#ff5c1b]">4.30 kg</td>
                <td className="py-3 px-5 text-right font-mono-data text-slate-600 dark:text-slate-300">100.0%</td>
                <td className="py-3 px-5 text-right font-mono-data text-slate-900 dark:text-white">₹2,46,799</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Full-Screen 100%–300% Vector Zoom Lightbox */}
      {activeSheet && selectedIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeSheet.code} ${activeSheet.title}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#05080f]/96 text-white"
        >
          {/* Top toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#080d17] px-4 sm:px-6 py-3 shrink-0">
            <div className="min-w-0">
              <p className="font-mono-data text-xs font-bold text-[#ff7036]">
                {activeSheet.code} · {activeSheet.category} · Scale {activeSheet.scale}
              </p>
              <p className="text-sm font-semibold text-white truncate">{activeSheet.title}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ZOOM_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setZoom(preset)}
                  className={`rounded px-2.5 py-1 text-[11px] font-mono-data font-semibold cursor-pointer ${
                    Math.abs(zoom - preset) < 0.05
                      ? 'bg-[#ff5c1b] text-white'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                >
                  {Math.round(preset * 100)}%
                </button>
              ))}
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out"
                className="rounded border border-slate-700 bg-slate-900 p-1.5 hover:bg-slate-800 cursor-pointer"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[46px] text-center font-mono-data text-xs font-semibold">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in"
                className="rounded border border-slate-700 bg-slate-900 p-1.5 hover:bg-slate-800 cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setCadTheme((t) => (t === 'blueprint' ? 'paper' : 'blueprint'))}
                className="ml-1 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium hover:bg-slate-800 cursor-pointer"
              >
                {cadTheme === 'blueprint' ? 'Paper' : 'Blueprint'}
              </button>
              <button
                type="button"
                onClick={() => downloadPngFromSvg(`tridar-cad-lightbox-${activeSheet.id}`, `${activeSheet.code.toLowerCase()}-2400x1600.png`)}
                className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                PNG
              </button>
              <button
                type="button"
                onClick={() => setSelectedIdx(null)}
                aria-label="Close CAD viewer"
                className="ml-1 rounded border border-slate-700 bg-slate-900 p-1.5 hover:bg-slate-800 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Scrollable drag-to-pan vector canvas */}
          <div
            ref={scrollerRef}
            onWheel={onWheelZoom}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={() => setZoom((z) => (z < 2 ? 2 : z < 3 ? 3 : 1))}
            className={`flex-1 overflow-auto p-4 sm:p-6 ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
          >
            <div
              className="mx-auto shrink-0 shadow-2xl border border-slate-700/80"
              style={{ width: `${scaledWidth}px` }}
            >
              <TridarCadSheetSvg
                svgId={`tridar-cad-lightbox-${activeSheet.id}`}
                sheet={activeSheet}
                theme={cadTheme}
              />
            </div>
          </div>

          {/* Bottom bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#080d17] px-4 sm:px-6 py-2.5 text-xs shrink-0">
            <p className="font-mono-data text-[11px] text-slate-400">
              {selectedIdx + 1} / {visible.length} · Drag to pan when zoomed · Double-click or Ctrl+scroll for 100%–300%
            </p>
            <div className="flex items-center gap-2">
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
