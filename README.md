# TRIDAR — Hardware-Synchronized Tri-Sensor Inspection Drones

Full-stack web application showcasing **TRIDAR**, a patent-pending tri-sensor structural inspection drone platform developed by Panth Shah and team at the Institute of Technology, Nirma University.

## Project Structure

- `server.ts` — Express backend (bundled to `server.js` on build) serving:
  - `GET /api/health` — liveness and uptime
  - `GET /api/project` — live single-source-of-truth content from `data.json`
  - `GET /api/telemetry` — 1 Hz simulated telemetry Server-Sent Events stream
  - `POST /api/quote` — indicative audit cost estimator using published pricing bands
  - `POST /api/inquiry` — validated inquiry/demo booking persisted atomically to `inquiries.json`
  - `GET /api/inquiries` — Bearer-protected inbox (`ADMIN_TOKEN` env var required)
- `data.json` — structured content, verified sensor datasheets, budget breakdown, NHAI mandate context, roadmap, and team metadata
- `inquiries.json` — persisted inquiry records
- `.env.example` — environment variable placeholders (`PORT`, `ADMIN_TOKEN`, `TRUST_PROXY`)
- `index.html` — Vite HTML entry point with metadata and Google Fonts (`Archivo`, `Public Sans`, `IBM Plex Mono`)
- `src/` — modular React + TypeScript + Tailwind CSS v4 frontend
  - `src/components/Header.tsx` — clean 3-zone top navigation bar
  - `src/components/HardwareCatalog.tsx` — studio-photographed components, BOM table, SVG allocation donut chart, and timing-board cost bars
  - `src/components/DemoSection.tsx` — real YouTube field inspection video player switcher and simulator container
  - `src/components/FlightSimulator.tsx` — interactive 2D bridge pass flight simulator paired with `/api/telemetry`
  - `src/components/PointCloudBridge.tsx` — interactive drag-to-orbit 3D point-cloud bridge canvas
  - `src/components/SyncLab.tsx` — STM32G431 shutter feedback timing diagram and misalignment calculator
  - `src/components/MarketAndQuote.tsx` — NHAI June 2021 mandate context, comparison table, live quote estimator, and 18-month roadmap
  - `src/components/TeamAndContact.tsx` — team roster, advisors, FAQ accordion, and validated contact form
  - `src/components/AdminInquiriesModal.tsx` — in-memory Bearer token inbox viewer

## Scripts

```bash
npm run dev      # Starts Express + Vite dev server on port 3000
npm run build    # Builds dist/ frontend and bundles server.js
npm start        # Runs compiled production server.js
npm run lint     # Type-checks with tsc --noEmit
```

## Optional Environment Variables

Configure these in `.env` or deployment settings:
- `PORT` — HTTP port (default `3000`)
- `ADMIN_TOKEN` — secret Bearer token required for `GET /api/inquiries`
- `TRUST_PROXY` — set to `1` when hosted behind a reverse proxy for rate limiting
