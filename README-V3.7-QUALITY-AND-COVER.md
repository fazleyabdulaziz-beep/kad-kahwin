# Jemputan V3.7 — Cover typography and photo quality

## Visual improvements
- Refined the opening cover using the same `--fd` display font and `--fb` body font tokens as the invitation hero.
- Improved spacing, gold outline, soft paper background, button styling, focus state, and entrance animation.
- Re-aligned both circular photo masks to the actual portrait windows in the double-circle frame.
- Photo masks remain circular and use `object-fit: cover` with centered crop, preserving the image aspect ratio.

## Image quality and persistence
- Drive image thumbnail URL increased from `w1600` to `w2400` for new uploads.
- Public invitation upgrades saved Drive thumbnail URLs to `w2400` when possible.
- Backend content validation now preserves `husbandPhoto` and `wifePhoto`; previous versions could drop these fields when saving.
- Backend now accepts the `customFloral` design and persists the custom cover palette fields.

## Deployment
1. Upload all files to GitHub Pages, including `assets/`.
2. Replace the Apps Script `Code.gs` with this version.
3. Deploy Apps Script as a **new version** (Manage deployments → Edit → New version → Deploy).
4. Re-open the wedding dashboard and save/publish once so photo URLs and custom colors are persisted.
5. Upload high-resolution original JPG/PNG/WebP portraits for the sharpest result. Avoid screenshots or images already compressed by messaging apps.
