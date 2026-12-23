export interface DefectCsvRow {
  id: string;
  structure: string;
  zone: string;
  changeType: string;
  baseline: string;
  current: string;
  delta: string;
  sensor: string;
  severity: string;
  detail: string;
}

function escapeCsvCell(value: string): string {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
}

function triggerBlobDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDefectRegisterCsv(filename: string, rows: DefectCsvRow[]): void {
  const header = [
    'defect_id',
    'structure',
    'zone',
    'change_type',
    'baseline',
    'current',
    'delta',
    'sensor',
    'severity',
    'notes',
  ];
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.id,
        r.structure,
        r.zone,
        r.changeType,
        r.baseline,
        r.current,
        r.delta,
        r.sensor,
        r.severity,
        r.detail,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  triggerBlobDownload(lines.join('\r\n'), filename, 'text/csv;charset=utf-8;');
}

export const SAMPLE_DEFECT_ROWS: DefectCsvRow[] = [
  {
    id: 'TRD-BR-C1',
    structure: 'Cable-Stayed Highway Bridge',
    zone: 'West Pylon Anchorage',
    changeType: 'New hairline crack',
    baseline: '0.4 mm',
    current: '1.1 mm',
    delta: '+0.7 mm',
    sensor: 'RGB',
    severity: 'Watch',
    detail: 'Vertical shrinkage crack extended ~210 mm along anchorage bearing collar.',
  },
  {
    id: 'TRD-BR-C2',
    structure: 'Cable-Stayed Highway Bridge',
    zone: 'Mid-span Deck Joint',
    changeType: 'Thermal moisture patch',
    baseline: '+0.6 C',
    current: '+3.8 C',
    delta: '+3.2 C',
    sensor: 'Thermal',
    severity: 'Action',
    detail: 'Elevated afternoon delta-T along expansion strip indicating trapped moisture.',
  },
  {
    id: 'TRD-BR-C3',
    structure: 'Cable-Stayed Highway Bridge',
    zone: 'East Stay Pylon Face',
    changeType: 'Surface spall growth',
    baseline: '12 cm2',
    current: '19 cm2',
    delta: '+7 cm2',
    sensor: 'LiDAR',
    severity: 'Watch',
    detail: 'Metric depth comparison flags ~6 mm cover loss on pylon chamfer.',
  },
  {
    id: 'TRD-HR-C1',
    structure: 'High-Rise Commercial Building',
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
    id: 'TRD-HR-C2',
    structure: 'High-Rise Commercial Building',
    zone: 'Curtain-Wall Mullion L09',
    changeType: 'Thermal bridge drift',
    baseline: '28.4 C',
    current: '33.1 C',
    delta: '+4.7 C',
    sensor: 'Thermal',
    severity: 'Action',
    detail: 'Localized heat leakage behind perimeter glazing frame.',
  },
  {
    id: 'TRD-DM-C1',
    structure: 'Concrete Gravity Dam',
    zone: 'Monolith Joint M4-M5',
    changeType: 'Seepage plume expansion',
    baseline: '0.8 m2',
    current: '2.3 m2',
    delta: '+1.5 m2',
    sensor: 'Thermal',
    severity: 'Action',
    detail: 'Cool evaporative band downstream indicates increased joint moisture migration.',
  },
];

export function downloadTechnicalDatasheetHtml(): void {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>TRIDAR Edition 2 — Technical Datasheet</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; padding: 36px; line-height: 1.5; background: #fff; }
  .wrap { max-width: 820px; margin: 0 auto; }
  header { border-bottom: 3px solid #0284c7; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
  h1 { margin: 0; font-size: 30px; letter-spacing: 0.04em; }
  .meta { font-size: 12px; color: #475569; text-align: right; }
  h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #0369a1; margin: 24px 0 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 18px; }
  .kpi { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; }
  .kpi strong { display: block; font-size: 20px; }
  .kpi span { font-size: 11px; color: #475569; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
  th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #334155; }
  footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
  @media print { body { padding: 16px; } .no-print { display: none; } }
  .print-btn { background: #0f172a; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; margin-bottom: 16px; }
</style>
</head>
<body>
<div class="wrap">
  <button class="no-print print-btn" onclick="window.print()">Print / Save as PDF</button>
  <header>
    <div>
      <h1>TRIDAR</h1>
      <div style="font-size:13px;color:#334155;">Multi-Sensor Structural Inspection Drone Platform — Edition 2</div>
    </div>
    <div class="meta">
      <div><strong>Status:</strong> In development</div>
      <div>Incubation Centre, Nirma University</div>
      <div>Ahmedabad, Gujarat, India</div>
    </div>
  </header>

  <div class="grid">
    <div class="kpi"><strong>4.30 kg</strong><span>All-Up Weight (T/W 1.79×)</span></div>
    <div class="kpi"><strong>~17 min</strong><span>Hover Endurance (40% RTL)</span></div>
    <div class="kpi"><strong>0.58 mm/px</strong><span>RGB Detail @ 6 m Stand-off</span></div>
    <div class="kpi"><strong>&le; 1 ms</strong><span>GNSS Clock Sync Residual</span></div>
  </div>

  <h2>Airframe &amp; Propulsion</h2>
  <table>
    <tr><th>Parameter</th><th>Specification</th></tr>
    <tr><td>Airframe Geometry</td><td>650 mm folding carbon-fibre Quad-X</td></tr>
    <tr><td>Propulsion &amp; Propellers</td><td>4× MN4014 330KV brushless · 45A ESC · 15.5″ carbon</td></tr>
    <tr><td>Battery Pack</td><td>22.2 V 12.6 Ah 6S3P Li-ion</td></tr>
    <tr><td>Hover Current / Payload Head</td><td>22.4 A nominal · 0.70 kg tri-sensor payload</td></tr>
  </table>

  <h2>Tri-Sensor Inspection Suite</h2>
  <table>
    <tr><th>Modality</th><th>Key Capability</th><th>Verified Benchmark</th></tr>
    <tr><td>3D Solid-State LiDAR (L2)</td><td>360° × 96° FOV · 64,000 pts/s · onboard IMU</td><td>&plusmn;2 cm range accuracy</td></tr>
    <tr><td>12.3 MP RGB Camera (IMX477)</td><td>4,056 × 3,040 px · 16 mm C-mount lens · 10 fps</td><td>24.3 mm vs 24.0 mm ref crack</td></tr>
    <tr><td>Radiometric LWIR Thermal</td><td>Calibrated per-pixel temperature (8–14 &mu;m)</td><td>&plusmn;0.03 &deg;C map residual</td></tr>
  </table>

  <h2>Flight Control, Software &amp; Compliance</h2>
  <table>
    <tr><th>Subsystem</th><th>Details</th></tr>
    <tr><td>Autopilot</td><td>Pixhawk 6C Mini · ArduCopter 4.7 · Dual IMU + EKF3 + ~73 Hz harmonic notch</td></tr>
    <tr><td>Companion Compute</td><td>Ubuntu 24.04 · ROS 2 Jazzy · 256 GB NVMe · Isolated 5 V 5 A UBEC</td></tr>
    <tr><td>Validation Status</td><td>Gazebo + ArduPilot SITL 31/34 passed · Offline fusion pipeline verified</td></tr>
    <tr><td>Regulatory Classification</td><td>DGCA Small Category (2–25 kg), Drone Rules 2021</td></tr>
  </table>

  <h2>Team &amp; Contact</h2>
  <p style="font-size:13px;">Panth Shah · Manas Shukla · Prem Shah · Tanishk Joshi<br />
  Faculty Mentor: Dr. Bhupendra D. Fataniya · Advisors: Dr. Jaykumar Shukla &amp; Mr. Ravikiran Vaidya<br />
  Contact: panthshah2007@gmail.com</p>

  <footer>
    <span>&copy; 2026 TRIDAR. All rights reserved.</span>
    <span>Public Engineering Brief (No commercial pricing included)</span>
  </footer>
</div>
</body>
</html>`;
  triggerBlobDownload(html, 'TRIDAR-Edition2-Technical-Datasheet.html', 'text/html;charset=utf-8;');
}

export function downloadSampleInspectionReportHtml(): void {
  const rowsHtml = SAMPLE_DEFECT_ROWS.map(
    (r) => `<tr>
      <td><strong>${r.id}</strong></td>
      <td>${r.structure}</td>
      <td>${r.zone}</td>
      <td>${r.changeType}</td>
      <td>${r.baseline} &rarr; <strong>${r.current}</strong> (${r.delta})</td>
      <td>${r.sensor}</td>
      <td>${r.severity}</td>
    </tr>`
  ).join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>TRIDAR — Sample Structural Inspection Report</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif; color: #0f172a; margin: 0; padding: 36px; line-height: 1.5; background: #fff; }
  .wrap { max-width: 900px; margin: 0 auto; }
  header { border-bottom: 3px solid #0284c7; padding-bottom: 16px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; }
  h1 { margin: 0; font-size: 26px; }
  .note { background: #eff6ff; border-left: 4px solid #0284c7; padding: 12px 16px; font-size: 12px; color: #1e3a8a; margin-bottom: 22px; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 12px; }
  th, td { text-align: left; padding: 9px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  th { background: #0f172a; color: #fff; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
  footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; }
  .print-btn { background: #0f172a; color: #fff; border: 0; border-radius: 6px; padding: 8px 14px; font-size: 12px; font-weight: 600; cursor: pointer; margin-bottom: 16px; }
  @media print { body { padding: 16px; } .no-print { display: none; } }
</style>
</head>
<body>
<div class="wrap">
  <button class="no-print print-btn" onclick="window.print()">Print / Save as PDF</button>
  <header>
    <div>
      <h1>TRIDAR — Sample Inspection Report</h1>
      <div style="font-size:12px;color:#475569;">Baseline vs Current Multi-Sensor Change Register (Illustrative Format)</div>
    </div>
    <div style="text-align:right;font-size:12px;color:#475569;">
      <div><strong>Ref:</strong> SAMPLE-2026-01</div>
      <div>Edition 2 · Practice Format</div>
    </div>
  </header>

  <div class="note">
    <strong>Engineering Disclaimer:</strong> This sample report demonstrates TRIDAR's structured output schema using illustrative practice-track entries. Final structural severity classification and safety sign-off remain the responsibility of licensed civil and structural engineers.
  </div>

  <table>
    <thead>
      <tr>
        <th>ID</th>
        <th>Structure</th>
        <th>Zone</th>
        <th>Change Type</th>
        <th>Baseline &rarr; Current</th>
        <th>Sensor</th>
        <th>Status</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <footer>
    <span>&copy; 2026 TRIDAR. All rights reserved.</span>
    <span>Contact: panthshah2007@gmail.com</span>
  </footer>
</div>
</body>
</html>`;
  triggerBlobDownload(html, 'TRIDAR-Sample-Inspection-Report.html', 'text/html;charset=utf-8;');
}
