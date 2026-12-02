# Jemputan V4 — Share preview, auto-scroll and map marker

## Share link image preview
- Refreshed `og-image.png` to a new 1200x630 image using the current couple artwork.
- Updated Open Graph and Twitter card tags with absolute HTTPS URLs and image metadata.
- New dashboard-published links include `&share=v4` to help messaging apps treat them as a fresh URL.
- Social crawlers generally read static HTML metadata; this version provides a shared preview image for the current Fazley & Zulaikha invitation. Per-wedding dynamic names/images need a server-side share-render route or pre-rendered page per wedding.
- WhatsApp and other apps may cache old previews; share the newly generated link after deploying.

## Auto-scroll
- Replaced repeated smooth-scroll calls with direct scrollTop updates so browser CSS smooth scrolling does not fight the animation frame.
- Scroll height now checks document, html and body dimensions.
- Speed is clamped to a sensible range; wheel/touch gestures pause it.
- Manual ON can override reduced-motion preference; automatic start respects reduced-motion.
- Recalculates on resize and pauses when the tab is hidden.

## Map marker
- Added an animated pin-drop, pulsing ring and `LOKASI MAJLIS` label on the map card.
- The marker is a visual overlay aligned to the center of the embedded destination map; Google Maps iframe does not allow external code to animate its internal native marker.

## Deploy
1. Upload all files to GitHub Pages, including the refreshed `og-image.png` and `assets/`.
2. No Apps Script change is required for these frontend changes.
3. Publish from the dashboard to get a fresh link containing `share=v4`.
