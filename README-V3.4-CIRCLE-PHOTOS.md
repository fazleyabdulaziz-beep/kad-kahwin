# Jemputan V3.4 — Photos inside Circle Flora

- The first/cover page remains the only floral-circle design section.
- Added two photo upload controls inside the existing dashboard media tab:
  - Left circle: groom photo
  - Right circle: bride photo
- Uploaded images are stored through the existing Apps Script `uploadImage` endpoint and saved as `husbandPhoto` / `wifePhoto` content fields.
- Public invitation renders both uploaded photos clipped into the two circular gold frames, underneath the floral frame artwork.
- No separate couple-photo section was added to the invitation.
- Existing gallery, RSVP, guestbook, music and Maps features remain in place.

Deploy all files in this folder to GitHub Pages, including the `assets` folder. No Apps Script code change is expected because the existing upload endpoint and content JSON save flow are reused.
