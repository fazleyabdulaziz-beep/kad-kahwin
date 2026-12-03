# Jemputan V4.12 — Instant WhatsApp Share Redirect

This patch removes the visible text-only interstitial when a guest opens a couple-specific WhatsApp share URL.

## What changed

- The Open Graph and Twitter metadata remains in the initial HTML response for WhatsApp and other social preview crawlers.
- Human browsers are redirected from the share page in the `<head>` immediately, before the page body can paint.
- Social preview crawlers are excluded from the redirect script so they can read `og:title`, `og:description`, and `og:image`.
- The previous 650 ms `setTimeout` and visible `<h1>` / paragraph interstitial have been removed.
- A readable fallback link remains only for browsers with JavaScript disabled (`noscript`).

## Deployment

1. Replace `Code.gs` in the Apps Script project with this version.
2. Save and deploy Apps Script as a **New version** (same Web App deployment).
3. In Jemputan Dashboard, press **Terbitkan** again for each wedding so GitHub Pages regenerates its `s/<slug>/index.html` share page.
4. Share the newly generated link. Its `?v=` parameter will be fresh.

No GitHub token, repository, GitHub Pages, or Cloudflare settings need to change if V4.11 is already publishing successfully.
