import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Download } from 'lucide-react';
import type { ProjectData, QuoteResult } from '../../types';
import { formatINR } from '../../data/defaultData';

interface BudgetMarketPageProps {
  data: ProjectData;
  onSelectDoor: (num: number) => void;
}

const STRUCTURE_TYPES = [
  { id: 'bridge', label: 'Road or rail bridge', unit: 'Main span (m)' },
  { id: 'culvert', label: 'Culvert or underpass', unit: 'Length (m)' },
  { id: 'building', label: 'Commercial building facade', unit: 'Height (m)' },
  { id: 'tower', label: 'Chimney, tank, or tower', unit: 'Height (m)' },
];

// T-Motor MN4014 330KV (15x5 prop, 6S) curve anchored strictly to Build Guide Section 6.2-6.4
// Interpolates hover current from published points: 830g->3.6A, 1150g->5.9A, 1430g->7.9A, 1690g->10.1A, 1920g->12.2A
function computeFlightMetrics(payloadKg: number) {
  const bareKg = 3.6;
  const auw = bareKg + payloadKg;
  const thrustPerMotorG = (auw * 1000) / 4;
  const maxThrustTotal = 7.68; // cautious T-Motor test table (1.92 kg/motor)
  const tw = maxThrustTotal / auw;

  const pts: Array<[number, number]> = [
    [600, 2.3],
    [830, 3.6],
    [1150, 5.9],
    [1430, 7.9],
    [1690, 10.1],
    [1920, 12.2],
  ];
  let motorA = pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [g0, a0] = pts[i];
    const [g1, a1] = pts[i + 1];
    if (thrustPerMotorG <= g1) {
      const t = Math.max(0, (thrustPerMotorG - g0) / (g1 - g0));
      motorA = a0 + t * (a1 - a0);
      break;
    }
  }
  const totalA = 4 * motorA + 1.0; // +1 A avionics
  const usableAh = 12.6 * 0.6; // 40% RTL failsafe
  const flightMin = (usableAh / totalA) * 60 * 0.85; // 0.85 real-world allowance
  return { auw, thrustPerMotorG, tw, totalA, flightMin };
}

export const BudgetMarketPage: React.FC<BudgetMarketPageProps> = ({ data, onSelectDoor }) => {
  const { budget } = data;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [phaseFilter, setPhaseFilter] = useState<'All' | 'Phase 1' | 'Phase 3' | 'Phase 4'>('All');
  const [payloadKg, setPayloadKg] = useState(0.7);

  // Live quote estimator state
  const [type, setType] = useState('bridge');
  const [size, setSize] = useState(60);
  const [count, setCount] = useState(1);
  const [quote, setQuote] = useState<QuoteResult>({
    perLow: 36500,
    perHigh: 42500,
    perEst: 39500,
    perTrad: 193000,
    totalEst: 39500,
    totalTrad: 193000,
    savingPct: 80,
    turnaroundDays: 5,
    count: 1,
  });

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch('/api/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type, size, count }),
        });
        if (res.ok) {
          setQuote(await res.json());
          return;
        }
      } catch {
        // local fallback
      }
      const weights: Record<string, number> = { bridge: 1, culvert: 0.55, building: 0.85, tower: 0.9 };
      const t = Math.min(1, Math.max(0, (size - 10) / 290)) * (weights[type] ?? 1);
      const r500 = (n: number) => Math.round(n / 500) * 500;
      const est = r500(35000 + 25000 * t);
      const trad = Math.round((150000 + 250000 * t) / 1000) * 1000;
      setQuote({
        perLow: Math.max(35000, r500(est * 0.92)),
        perHigh: Math.min(60000, r500(est * 1.08)),
        perEst: est,
        perTrad: trad,
        totalEst: est * count,
        totalTrad: trad * count,
        savingPct: Math.round((1 - est / trad) * 100),
        turnaroundDays: 5,
        count,
      });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [type, size, count]);

  // Donut slices
  const donutSlices = useMemo(() => {
    const items = [
      ...budget.groups,
      { n: 'Unallocated buffer', short: 'Buffer', v: budget.buffer, c: '#64748b' },
    ];
    const radius = 84;
    const circumference = 2 * Math.PI * radius;
    let acc = 0;
    return items.map((item) => {
      const len = (item.v / budget.total) * circumference;
      const slice = {
        ...item,
        len,
        offset: -acc,
        pct: ((item.v / budget.total) * 100).toFixed(1),
      };
      acc += len;
      return slice;
    });
  }, [budget]);

  // Payload vs flight-time & T/W curve points (0.0 to 1.5 kg)
  const curvePts = useMemo(() => {
    return Array.from({ length: 16 }, (_, i) => {
      const p = i * 0.1;
      return { p, ...computeFlightMetrics(p) };
    });
  }, []);
  const liveFlight = computeFlightMetrics(payloadKg);

  // Max cost cut for bar scaling
  const maxCut = Math.max(...budget.costCuts.map((c) => c.amount), 1);

  // Cumulative break-even line points (1 to 10 audits)
  const maxAudits = 10;
  const maxY = 2500000;
  const xOf = (n: number) => 56 + ((n - 1) / (maxAudits - 1)) * 412;
  const yOf = (val: number) => 200 - (val / maxY) * 172;
  const tridarLine = Array.from({ length: maxAudits }, (_, i) => `${xOf(i + 1)},${yOf((i + 1) * 45000)}`).join(' ');
  const tradLine = Array.from({ length: maxAudits }, (_, i) => `${xOf(i + 1)},${yOf((i + 1) * 250000)}`).join(' ');

  const filteredSchedule =
    phaseFilter === 'All'
      ? budget.purchaseSchedule
      : budget.purchaseSchedule.filter((r) => r.phase === phaseFilter);

  const exportCsv = () => {
    const headers = ['#', 'Item', 'Phase', 'Order By', 'Qty', 'Unit (INR)', 'Total (INR)', 'Supplier', 'Lead Time', 'Notes'];
    const rows = budget.purchaseSchedule.map((r) => [
      r.id,
      `"${r.item.replace(/"/g, '""')}"`,
      r.phase,
      r.orderBy,
      r.qty,
      r.unit,
      r.total,
      `"${r.supplier.replace(/"/g, '""')}"`,
      `"${r.leadTime.replace(/"/g, '""')}"`,
      `"${r.notes.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tridar-edition2-budget-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeStructure = STRUCTURE_TYPES.find((s) => s.id === type) || STRUCTURE_TYPES[0];

  return (
    <div className="page-enter space-y-10 pb-8">
      {/* Opening hook */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-7 sm:p-10">
        <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
          Door 05 · Budget Schedule Edition 2 &amp; Flight Performance
        </p>
        <h1 className="mt-2 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.06] max-w-3xl">
          ₹2,46,799 total build. ₹82,541 cut from Plan 1.
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          All numbers include GST from verified December 2026 Indian supplier listings (Geekobot, Robu, MG Super Labs, Zbotic, Robocraze). Explore the allocation donut, T-Motor flight-time curve, cost cuts, and all 22 purchase line items.
        </p>
      </div>

      {/* KPI Strip */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: 'Project budget', v: formatINR(budget.total), sub: 'Hard cap (incl. GST)' },
          { k: 'Planned spend', v: formatINR(budget.planned), sub: `Phase 1: ${formatINR(budget.phase1)} · Phase 3: ${formatINR(budget.phase3)}` },
          { k: 'Buffer remaining', v: formatINR(budget.buffer), sub: 'Thin margin — confirm quotes first' },
          { k: 'Saved vs Plan 1', v: formatINR(budget.totalSaved), sub: 'Deferred field kit + smart swaps' },
        ].map((kpi) => (
          <div
            key={kpi.k}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-5"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.k}</p>
            <p className="mt-1.5 font-mono-data text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {kpi.v}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{kpi.sub}</p>
          </div>
        ))}
      </section>

      {/* Graphs Row 1: Allocation Donut + T-Motor Payload vs Flight-Time Curve */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Graph 1: Allocation Donut */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              01. Budget allocation donut (incl. GST)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Hover any row or slice to inspect its share of ₹2,50,000.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative h-52 w-52 shrink-0">
              <svg viewBox="0 0 220 220" className="h-full w-full -rotate-90" role="img" aria-label="Budget allocation donut chart">
                {donutSlices.map((slice, idx) => (
                  <circle
                    key={slice.n}
                    cx="110"
                    cy="110"
                    r="84"
                    fill="none"
                    stroke={slice.c}
                    strokeWidth={hoverIdx === idx ? 28 : 22}
                    strokeDasharray={`${slice.len} 600`}
                    strokeDashoffset={slice.offset}
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx(null)}
                    className="transition-all duration-200 cursor-pointer"
                    opacity={hoverIdx === null || hoverIdx === idx ? 1 : 0.35}
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                <span className="font-mono-data text-lg font-bold text-slate-900 dark:text-white">
                  {hoverIdx !== null ? formatINR(donutSlices[hoverIdx].v) : formatINR(budget.planned)}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">
                  {hoverIdx !== null ? `${donutSlices[hoverIdx].short} · ${donutSlices[hoverIdx].pct}%` : 'Planned spend'}
                </span>
              </div>
            </div>

            <ul className="w-full space-y-2.5 text-sm">
              {donutSlices.map((slice, idx) => (
                <li
                  key={slice.n}
                  onMouseEnter={() => setHoverIdx(idx)}
                  onMouseLeave={() => setHoverIdx(null)}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer ${
                    hoverIdx === idx ? 'bg-slate-100 dark:bg-slate-800/80' : ''
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.c }} />
                    <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                      {slice.n}
                    </span>
                  </span>
                  <span className="font-mono-data text-xs font-semibold text-slate-900 dark:text-white shrink-0">
                    {formatINR(slice.v)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Graph 2: Interactive T-Motor MN4014 330KV Payload vs Flight Time & T/W Curve */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              02. Payload vs flight time &amp; T/W curve
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Cautious T-Motor MN4014 330KV data (Build Guide Fig. 6.2) · P42A 12.6 Ah · 40% RTL.
            </p>
          </div>

          <svg viewBox="0 0 460 220" className="w-full h-auto" role="img" aria-label="Payload versus flight time and thrust to weight chart">
            {/* Axes */}
            <line x1="48" y1="20" x2="48" y2="188" stroke="currentColor" strokeOpacity="0.2" />
            <line x1="48" y1="188" x2="412" y2="188" stroke="currentColor" strokeOpacity="0.2" />
            {/* Horizontal grid */}
            {[14, 16, 18, 20, 22].map((minVal) => {
              const y = 188 - ((minVal - 13) / 10) * 164;
              return (
                <g key={minVal}>
                  <line x1="48" y1={y} x2="412" y2={y} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
                  <text x="40" y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.55" fontFamily="IBM Plex Mono, monospace">
                    {minVal}m
                  </text>
                </g>
              );
            })}
            {[0, 0.5, 0.7, 1.0, 1.5].map((pVal) => {
              const x = 48 + (pVal / 1.5) * 364;
              return (
                <text key={pVal} x={x} y="206" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.55" fontFamily="IBM Plex Mono, monospace">
                  {pVal.toFixed(1)}kg
                </text>
              );
            })}

            {/* Flight time solid line (#ff5c1b) */}
            <polyline
              fill="none"
              stroke="#ff5c1b"
              strokeWidth="2.8"
              points={curvePts.map((pt) => `${48 + (pt.p / 1.5) * 364},${188 - ((pt.flightMin - 13) / 10) * 164}`).join(' ')}
            />
            {/* T/W dashed line (#38bdf8) */}
            <polyline
              fill="none"
              stroke="#38bdf8"
              strokeWidth="2"
              strokeDasharray="5 4"
              points={curvePts.map((pt) => `${48 + (pt.p / 1.5) * 364},${188 - ((pt.tw - 1.45) / 0.75) * 164}`).join(' ')}
            />

            {/* Right axis labels for T/W */}
            {[1.5, 1.8, 2.1].map((twVal) => {
              const y = 188 - ((twVal - 1.45) / 0.75) * 164;
              return (
                <text key={twVal} x="420" y={y + 4} fontSize="10" fill="#38bdf8" fontFamily="IBM Plex Mono, monospace">
                  {twVal.toFixed(1)}
                </text>
              );
            })}

            {/* Active slider marker */}
            <line
              x1={48 + (payloadKg / 1.5) * 364}
              y1="20"
              x2={48 + (payloadKg / 1.5) * 364}
              y2="188"
              stroke="#ff5c1b"
              strokeOpacity="0.45"
              strokeDasharray="3 3"
            />
            <circle
              cx={48 + (payloadKg / 1.5) * 364}
              cy={188 - ((liveFlight.flightMin - 13) / 10) * 164}
              r="5"
              fill="#ff5c1b"
            />
          </svg>

          <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
            <label className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-600 dark:text-slate-400 shrink-0">
                Payload head: <strong className="font-mono-data text-slate-900 dark:text-white">{payloadKg.toFixed(2)} kg</strong>
              </span>
              <input
                type="range"
                min={0}
                max={1.5}
                step={0.05}
                value={payloadKg}
                onChange={(e) => setPayloadKg(Number(e.target.value))}
                className="precision-slider flex-1 max-w-[200px]"
              />
            </label>
            <div className="grid grid-cols-4 gap-2 text-center font-mono-data text-xs">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 py-2">
                <p className="text-[10px] text-slate-400">AUW</p>
                <p className="font-bold text-slate-900 dark:text-white">{liveFlight.auw.toFixed(2)} kg</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 py-2">
                <p className="text-[10px] text-slate-400">T/W</p>
                <p className={`font-bold ${liveFlight.tw >= 1.75 ? 'text-sky-500' : 'text-amber-500'}`}>
                  {liveFlight.tw.toFixed(2)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 py-2">
                <p className="text-[10px] text-slate-400">Hover A</p>
                <p className="font-bold text-slate-900 dark:text-white">{liveFlight.totalA.toFixed(1)} A</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 py-2">
                <p className="text-[10px] text-slate-400">To RTL</p>
                <p className="font-bold text-[#ff5c1b]">~{liveFlight.flightMin.toFixed(0)} min</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Graphs Row 2: Cost Cuts Bar Chart + Break-Even Curve */}
      <section className="grid gap-6 lg:grid-cols-2">
        {/* Graph 3: ₹82,541 Cost Cuts */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              03. Where we saved ₹82,541 vs Plan 1
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Verified swaps &amp; deferrals keeping Edition 2 inside the ₹2.5 lakh limit.
            </p>
          </div>
          <div className="space-y-2.5">
            {budget.costCuts.map((cut) => (
              <div key={cut.saving} className="space-y-1">
                <div className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{cut.saving}</span>
                  <span className="font-mono-data font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    -{formatINR(cut.amount)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${(cut.amount / maxCut) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Graph 4: Cumulative Break-Even Line Chart */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              04. Cumulative spend vs. scaffolding
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Typical ₹45,000 TRIDAR audit vs ₹2,50,000 manual inspection across 10 structures.
            </p>
          </div>

          <svg viewBox="0 0 490 230" className="w-full h-auto" role="img" aria-label="Cumulative inspection cost line chart">
            {[0, 1000000, 2000000].map((v) => (
              <g key={v}>
                <line x1="56" y1={yOf(v)} x2="468" y2={yOf(v)} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="3 4" />
                <text x="48" y={yOf(v) + 4} textAnchor="end" fontSize="10" fill="currentColor" fillOpacity="0.55" fontFamily="IBM Plex Mono, monospace">
                  {v === 0 ? '₹0' : `₹${v / 100000}L`}
                </text>
              </g>
            ))}
            {[1, 3, 5, 7, 10].map((n) => (
              <text key={n} x={xOf(n)} y="218" textAnchor="middle" fontSize="10" fill="currentColor" fillOpacity="0.55" fontFamily="IBM Plex Mono, monospace">
                {n}
              </text>
            ))}
            {/* Build cost cap */}
            <line x1="56" y1={yOf(budget.planned)} x2="468" y2={yOf(budget.planned)} stroke="#38bdf8" strokeWidth="1.4" strokeDasharray="4 4" />
            <text x="466" y={yOf(budget.planned) - 5} textAnchor="end" fontSize="9.5" fill="#38bdf8" fontFamily="IBM Plex Mono, monospace">
              Edition 2 build ({formatINR(budget.planned)})
            </text>

            <polyline fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeDasharray="5 4" points={tradLine} />
            <polyline fill="none" stroke="#ff5c1b" strokeWidth="2.8" points={tridarLine} />
            <circle cx={xOf(10)} cy={yOf(2500000)} r="4" fill="#94a3b8" />
            <circle cx={xOf(10)} cy={yOf(450000)} r="4" fill="#ff5c1b" />
          </svg>

          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-[#ff5c1b]" /> TRIDAR (₹4.5L / 10 audits)</span>
            <span className="flex items-center gap-2"><span className="h-0.5 w-4 bg-slate-400" /> Scaffolding (₹25L / 10 audits)</span>
          </div>
        </div>
      </section>

      {/* Complete 22-Row Filterable Purchase Schedule */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-5">
          <div>
            <p className="font-mono-data text-xs text-[#ea580c] dark:text-[#ff5c1b]">
              Full BOM · 22 line items
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              Supplier purchase schedule (incl. GST)
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
              {(['All', 'Phase 1', 'Phase 3', 'Phase 4'] as const).map((ph) => (
                <button
                  key={ph}
                  type="button"
                  onClick={() => setPhaseFilter(ph)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    phaseFilter === ph
                      ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {ph}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 font-mono-data uppercase text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Phase</th>
                <th className="py-3 px-4">Order by</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Lead time</th>
                <th className="py-3 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {filteredSchedule.map((row) => (
                <tr key={row.id} className={row.total === 0 ? 'opacity-65' : ''}>
                  <td className="py-3 px-4 font-mono-data text-slate-400">{row.id}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{row.item}</p>
                    {row.notes && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{row.notes}</p>}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono-data text-slate-600 dark:text-slate-300">{row.phase}</td>
                  <td className="py-3 px-4 whitespace-nowrap font-mono-data text-slate-500 dark:text-slate-400">{row.orderBy}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-700 dark:text-slate-300">{row.supplier}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-500 dark:text-slate-400">{row.leadTime}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap font-mono-data font-semibold text-slate-900 dark:text-white">
                    {row.total === 0 ? 'Deferred (₹0)' : formatINR(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Quote Estimator (/api/quote) */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 sm:p-8 grid gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="font-mono-data text-xs text-sky-700 dark:text-sky-400">Live backend API · POST /api/quote</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              Audit fee estimator
            </h2>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            Structure type
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {STRUCTURE_TYPES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <div className="flex justify-between">
              <span>{activeStructure.unit}</span>
              <span className="font-mono-data font-bold text-slate-900 dark:text-white">{size} m</span>
            </div>
            <input
              type="range"
              min={10}
              max={300}
              step={5}
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="precision-slider w-full"
            />
          </label>

          <label className="block space-y-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <div className="flex justify-between">
              <span>Number of structures</span>
              <span className="font-mono-data font-bold text-slate-900 dark:text-white">{count}</span>
            </div>
            <input
              type="range"
              min={1}
              max={20}
              step={1}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="precision-slider w-full"
            />
          </label>
        </div>

        <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">TRIDAR estimate ({count}×)</p>
            <p className="mt-1 font-mono-data text-3xl font-bold text-[#ff5c1b]">
              {formatINR(quote.totalEst)}
            </p>
            <p className="mt-1 text-xs font-mono-data text-slate-500 dark:text-slate-400">
              Band: {formatINR(quote.perLow)}–{formatINR(quote.perHigh)} each
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Traditional scaffolding ({count}×)</p>
            <p className="mt-1 font-mono-data text-3xl font-bold text-slate-900 dark:text-white">
              {formatINR(quote.totalTrad)}
            </p>
            <p className="mt-1 text-xs font-mono-data text-emerald-600 dark:text-emerald-400">
              ~{quote.savingPct}% savings · {quote.turnaroundDays} working days
            </p>
          </div>
          <div className="sm:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
            <p className="font-mono-data text-[11px] uppercase text-sky-700 dark:text-sky-400">
              {data.nhaiContext.title}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {data.nhaiContext.summary} {data.nhaiContext.gap}
            </p>
          </div>
        </div>
      </section>

      {/* Market Comparison & Roadmap */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Traditional vs. Single-Sensor vs. TRIDAR
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  {data.compare.cols.map((c) => (
                    <th key={c} className="py-3 px-4 font-medium">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                {data.compare.rows.map((r) => (
                  <tr key={r[0]}>
                    {r.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`py-3 px-4 ${
                          ci === 3
                            ? 'font-semibold text-[#ea580c] dark:text-[#ff5c1b]'
                            : ci === 0
                              ? 'font-medium text-slate-900 dark:text-white'
                              : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/92 dark:bg-[#0b0f17]/92 p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Dec 2026 – Feb 2027 build timeline
          </h2>
          <ol className="space-y-3 border-l border-slate-200 dark:border-slate-800 pl-4">
            {data.roadmap.map((ph) => (
              <li key={ph.m} className="space-y-0.5">
                <p className="font-mono-data text-[11px] text-[#ff5c1b]">{ph.m}</p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{ph.t}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">{ph.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          type="button"
          onClick={() => onSelectDoor(4)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Door 04
        </button>
        <button
          type="button"
          onClick={() => onSelectDoor(6)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#ff5c1b] hover:bg-[#e54e10] px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
        >
          Next door: Team, links &amp; contact
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
