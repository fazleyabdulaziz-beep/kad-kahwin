# Jemputan V4.5 — Live Preview Fix

This patch fixes the Dashboard preview communication path.

## What changed
- The preview iframe exposes `window.__setJemputanPreview(data, stage)` so the Dashboard can render directly in the same-origin frame.
- Dashboard prefers the direct renderer and retains `postMessage` only as a fallback.
- The Dashboard waits for the preview frame to load, refreshes it when a wedding is opened, and displays a visible status/error message if `invite.html` or `public.js` is missing or stale.
- Added cache-busting query strings (`v=45`) to the JS files to avoid stale GitHub Pages/browser cache.
- On tablet/mobile, the preview card is moved above the long editor form so it is visible immediately.
- WhatsApp preview continues to render dynamically on each edit using the same canvas renderer as publishing.

## Deployment
Upload/replace these three files in the same GitHub Pages directory:
- `index.html`
- `invite.html`
- `admin.js`
- `public.js`

Keep all other V4.4 assets and configuration files. Apps Script and Worker do not need changes for this preview fix.

## Validation
`node --check admin.js` and `node --check public.js` pass. The ZIP archive is integrity-checked. A live deployment test still depends on the user's GitHub Pages origin and browser environment.
