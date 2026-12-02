# Jemputan V4.3 — Editable cover + WhatsApp preview per couple

## What is editable
- Opening cover: couple names come from **Butiran**; cover title, tagline, Bismillah and button label come from **Ayat jemputan**.
- WhatsApp preview image: generated from the current couple names, cover title/tagline, date, venue and chosen theme whenever the owner clicks **Terbitkan**. The image is a per-wedding PNG stored in the public uploads folder; it is not one shared `og-image.png` for every couple.
- Change any text in the dashboard and publish again to regenerate the WhatsApp image. The PNG itself is a rendered preview, so edit its source fields in the dashboard rather than editing text inside WhatsApp.

## Important: dynamic WhatsApp link preview
GitHub Pages serves one static `invite.html`, so Open Graph tags inside that file cannot change according to `?w=slug` when WhatsApp crawls the URL. This version includes a tiny Cloudflare Worker to serve server-rendered Open Graph metadata per wedding slug and then redirect human visitors to the GitHub Pages invitation.

### 1. Deploy the Apps Script backend
1. Replace the Apps Script project with this `Code.gs`.
2. Deploy as **New version** of the Web App (Execute as: Me; access: Anyone).
3. The new `doGet` supports the public read-only endpoint `?action=shareMeta&slug=...` and only returns metadata for a published wedding.

### 2. Deploy the Cloudflare Worker
1. Open a terminal in `share-worker`.
2. Install Wrangler if needed: `npm i -D wrangler`.
3. Run `npx wrangler login` and then `npx wrangler deploy`.
4. Copy the deployed URL, for example `https://jemputan-share-preview.<your-subdomain>.workers.dev`.

### 3. Connect the dashboard to the Worker
In `saas-config.js`, set:

```js
SHARE_BASE_URL: 'https://jemputan-share-preview.<your-subdomain>.workers.dev'
```

Keep the existing `API_URL` and `PUBLIC_BASE_URL` values. Upload all files in this `Kad Kahwin` folder to GitHub Pages.

### 4. Publish and test
1. Open the dashboard and edit names / cover text / date / venue.
2. Click **Terbitkan**. Jemputan will create and upload a 1200×630 PNG preview, save it with the wedding, publish the content, and show the share URL.
3. Send that share URL via WhatsApp. The link card uses the correct couple-specific image and text. Opening the link redirects to `invite.html?w=<slug>`.
4. To refresh an old WhatsApp preview after republishing, share the newly generated URL (the `?v=` version changes). WhatsApp may continue showing a previously cached preview for links already shared.

## Fallback
If `SHARE_BASE_URL` is blank, the dashboard still shares the direct GitHub Pages invitation URL. The page remains functional, but social crawlers will use its generic static `og-image.png`; deploy the Worker to enable unique WhatsApp previews for every wedding.

## Files changed
- `admin.js`, `index.html`: editable fields and generated preview upload at publish time
- `Code.gs`: public metadata read endpoint and preview fields in saved content
- `share-worker/worker.js`, `share-worker/wrangler.toml`: per-slug Open Graph page and redirect
- `saas-config.js`: `SHARE_BASE_URL`
