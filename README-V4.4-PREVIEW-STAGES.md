# Jemputan V4.4 — Live preview for cover, invitation and WhatsApp

## Dashboard preview modes
- **Buka Jemputan**: shows the exact opening cover before a guest presses the button. The button is interactive in the preview iframe.
- **Selepas dibuka**: shows the first invitation page and its Circle Flora couple artwork.
- **WhatsApp**: shows the generated 1200 × 630 image and message-card text. This image is regenerated in the browser as you edit the form; when you publish, the same generator creates the PNG that is uploaded and saved for the share worker.

## Editing
Edit couple names and event details under **Butiran**; edit Bismillah, cover title, tagline and button text under **Ayat jemputan**; edit palette under **Design & Flora**. All three preview modes refresh as you type. The WhatsApp PNG is a rendered image, so change its source text and colours in the dashboard rather than editing inside the PNG.

## Deployment
This update changes `index.html`, `admin.js`, and `public.js`. Upload these files (and keep the rest of the existing V4.3 files) to GitHub Pages. No Apps Script schema migration is required for the new preview tabs. The existing Apps Script and Cloudflare Worker setup remains required for unique WhatsApp link metadata per couple.

## Verification
JavaScript syntax checks and ZIP integrity checks are included in the delivery process. A live WhatsApp crawler test still requires the deployed GitHub Pages, Apps Script and Share Worker.
