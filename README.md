# Jemputan — Digital Invitation Builder

GitHub-first multi-wedding invitation platform. V4.11 adds couple-specific WhatsApp Open Graph share pages using only the existing GitHub Pages repository and Google Apps Script; no Cloudflare Worker or Google Cloud Run is required.

## Included
- `index.html` + `admin.js`: dashboard, login, account registration, multi-wedding management, editable wedding content, live cover/invitation/WhatsApp previews and publishing.
- `invite.html` + `public.js`: public invitation, themes, countdown, music, maps, RSVP, guestbook, gallery and optional slow auto-scroll after opening.
- `Code.gs`: Apps Script API, user authentication, drafts, publishing, uploads, RSVP, guestbook and GitHub Pages share-page generation.
- `saas-config.js`: Apps Script Web App URL and GitHub Pages base URL.
- `README-V4.11-GITHUB-PAGES-WHATSAPP-PREVIEW.md`: mandatory one-time GitHub token setup and publish instructions.

## Existing app setup
1. Create/bind a Google Sheet and Apps Script project.
2. Configure `PLATFORM_ADMIN_EMAIL` and `PLATFORM_ADMIN_PASSWORD` in Apps Script Script Properties.
3. Run `setup()` once.
4. Deploy as Web App (Execute as Me, access setting used by the app).
5. Set the `/exec` URL in `API_URL` in `saas-config.js`.
6. Upload this folder to the existing GitHub Pages repository root.

## V4.11 WhatsApp preview setup
Follow `README-V4.11-GITHUB-PAGES-WHATSAPP-PREVIEW.md`. In brief: run `setupGitHubPreviewDefaults()`, add a fine-grained `GITHUB_TOKEN` under Apps Script Script Properties (repo-only access; Contents Read and write), run `testGitHubPreviewConnection()`, deploy a new Apps Script version, then republish each existing wedding once. The PAT must never be placed in frontend files or committed to GitHub.

## Publish workflow
Dashboard → open wedding → click **Terbitkan**. Apps Script writes a 1200×630 PNG to `assets/share-previews/<slug>.png` and an Open Graph HTML page to `s/<slug>/index.html`. Share the generated `/s/<slug>/?v=...` link in WhatsApp. That page redirects human visitors to `invite.html?w=<slug>` after exposing its metadata to link crawlers.

## Important
- GitHub Pages must publish from the configured branch/root. The default owner, repo, branch and Pages URL in `setupGitHubPreviewDefaults()` are derived from this project's existing `PUBLIC_BASE_URL`; verify them against your repository.
- GitHub Pages is public. The generated share pages and preview images are public by design. Do not put secrets or private guest details in them.
- Gallery and cover uploads still use Google Drive. The GitHub token is only for generating share PNG/HTML files.
- Existing WhatsApp link previews may be cached. Republish after editing and share the newly returned versioned URL.
## Versi terkini

Lihat `README-V4.14-BINGKAI-BUNGA-WHATSAPP.md` untuk kemas kini bingkai bunga pada pratonton WhatsApp.


## V4.15 WhatsApp Floral Cache Fix

Lihat `README-V4.15-WHATSAPP-FLORAL-CACHE-FIX.md`. Penting: upload semua fail dan kongsi pautan versi baharu selepas publish.

## V4.16 — WhatsApp Preview Matched to Opening Cover

Lihat `README-V4.16-WHATSAPP-SAMA-DENGAN-COVER.md`. Tema Blue Serenity kini menghasilkan imej WhatsApp dengan reka bentuk yang sama seperti cover Buka Jemputan.


## V4.17

V4.17 refreshes the Blue Serenity cover artwork and WhatsApp share preview. WhatsApp previews use the existing GitHub Token + Apps Script + GitHub Pages flow only. No Cloudflare Worker or Google Cloud Run is required. See `README-V4.17-GITHUB-TOKEN-ONLY.md`.
