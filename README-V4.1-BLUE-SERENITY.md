# Jemputan V4.1 — Blue Serenity integration

## Integrated from Canva
- Canva edit link: https://www.canva.com/d/3UZjnxJE06HfHJd
- Canva view link: https://www.canva.com/d/5HK-VXopPIN9udz
- Cover format: 1080 × 1920 px mobile portrait.

## Website changes
- Rebuilt the pre-entry cover using the Blue Serenity visual direction: ice-blue gradient, soft flowing waves, delicate botanical linework, translucent glass panel, subtle champagne-gold accents, and a smooth premium button.
- Preserved editable couple names, Bismillah, Malay invitation copy, and the BUKA JEMPUTAN action as HTML elements.
- Kept Cormorant Garamond for the names/display text, DM Sans for labels and button, and Amiri for Bismillah.
- Added a responsive background SVG at `assets/blue-serenity-cover-bg.svg`.
- Applied a matching blue palette to the opened invitation sections when the Blue Serenity (`customFloral`) template is selected.
- Updated the dashboard template label and palette defaults; older rose defaults are migrated to Blue Serenity for this template.
- Updated `og-image.png` to match the blue share preview while retaining the existing couple artwork.

## Kept intact
- Circle Flora couple artwork remains on the first page after the guest presses BUKA JEMPUTAN.
- Existing RSVP, guestbook, gallery, music, Google Maps directions, animated venue pin, and auto-scroll code are retained.

## Deploy
1. Upload all files from this folder to GitHub Pages, including `assets/blue-serenity-cover-bg.svg`.
2. Update Apps Script `Code.gs` only if you want new weddings to receive the Blue Serenity custom color defaults. Existing weddings can be edited and saved through the dashboard.
3. Select the `Blue Serenity` design in the dashboard, review the color pickers, and save/publish.
