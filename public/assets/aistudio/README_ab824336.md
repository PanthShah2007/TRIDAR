# TRIDAR // Protocol 01

Hardware-synchronized tri-sensor inspection drone site by Panth Shah.

## Run with the backend (recommended)
    node server.js          # or: npm start   (Node 18+, zero dependencies)
    open http://localhost:3000

Optional env: PORT=8080, ADMIN_TOKEN=secret (enables GET /api/inquiries), TRUST_PROXY=1 (behind a reverse proxy)

## Run without a backend
Just double-click index.html. Everything works in "Local mode"; the contact form falls back to your email app.

## Files
- index.html      the whole frontend (content from data.json is embedded as a fallback)
- data.json       single source of truth for all text and numbers; edit it, then restart the server
- server.js       API: /api/health, /api/project, /api/telemetry (SSE), /api/quote, /api/inquiry, /api/inquiries
- inquiries.json  created automatically when the first contact form is submitted

## Editing content without the server
data.json is also embedded inside index.html (search for `let DATA =`). If you edit data.json and want the
standalone file to match, paste the new JSON over that object.

## Keyboard
Arrow keys or 1-6 switch doors, Enter opens the hangar gate.
