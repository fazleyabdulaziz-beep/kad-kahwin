# Jemputan V4.8 — Opening Cover Typography Sync

## Changes
- The couple names on the opening cover now use the same Cormorant Garamond family and weight as the couple names on the first invitation page.
- The ampersand on both pages now uses the same Playfair Display italic font. The Google Fonts import now explicitly loads Playfair Display (it was referenced by the first-page CSS but was not previously imported).
- The cover title/tagline/button remain DM Sans, matching the first-page label/button typography. Bismillah remains Amiri on both pages.
- All cover text remains editable HTML; the artwork background is unchanged.

## Deployment
Replace the website files in GitHub Pages with the contents of this `Kad Kahwin` folder. No Apps Script or Cloudflare Worker change is required for this typography-only update. Refresh the invitation with Ctrl+F5 after deployment.
