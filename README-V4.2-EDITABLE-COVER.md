# Jemputan V4.2 — Editable Blue Serenity Cover

## Cover content is now data-driven
The opening cover keeps its visual artwork in the background SVG, while all cover copy is rendered as HTML text and is not baked into a PNG. These values are editable per wedding in the dashboard:

- Groom name and bride name (Butiran tab)
- Cover heading, tagline, and Bismillah (Ayat jemputan tab)
- Cover button label (Ayat jemputan tab)
- Cover colors (Design & Flora tab)

The couple names are sourced from the same `groomName` and `brideName` fields used by the invitation's first page and footer. Updating the names updates the opening cover and the rest of the invitation together.

Decorative background lines, watercolor/botanical artwork, and the couple portrait-frame artwork remain image/SVG assets; they are visual assets rather than editable text. The names and labels are not flattened into those assets.

## Deployment
1. Upload all files from this `Kad Kahwin` folder to the GitHub Pages repository, including the `assets` folder.
2. Replace `Code.gs` in Apps Script with this version and deploy as a **New version** of the Web App.
3. Open the dashboard, edit the couple names in **Butiran**, edit cover wording in **Ayat jemputan**, choose **Blue Serenity**, then save and publish.

Existing records with no `coverButtonText` value use `BUKA JEMPUTAN` automatically.
