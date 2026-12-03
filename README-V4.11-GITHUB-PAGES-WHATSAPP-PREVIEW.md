# Jemputan V4.11 — WhatsApp Preview via GitHub Pages (RM0 additional hosting)

This version removes the Cloudflare Worker and Google Cloud Run dependency. When an owner clicks **Terbitkan**, the browser renders a 1200x630 PNG preview and sends that PNG to the authenticated Google Apps Script backend. Apps Script then writes two public static files to the existing GitHub Pages repository using the GitHub REST Contents API:

- `assets/share-previews/<slug>-<version>.png`
- `s/<slug>/index.html`

The static HTML contains couple-specific Open Graph and Twitter metadata. Human visitors are redirected to the real invitation at `invite.html?w=<slug>`; link crawlers can read the metadata before the redirect runs.

## One-time setup

### 1. Keep GitHub Pages publishing from the repository branch

The current project URL in `saas-config.js` is `https://fazleyabdulaziz-beep.github.io/kad-kahwin/`. The defaults in `setupGitHubPreviewDefaults()` therefore use:

- Owner: `fazleyabdulaziz-beep`
- Repository: `kad-kahwin`
- Branch: `main`
- Pages base URL: `https://fazleyabdulaziz-beep.github.io/kad-kahwin/`

Confirm the repository's actual default branch and GitHub Pages URL in GitHub before proceeding. GitHub Pages must publish from the branch/root that contains this `Kad Kahwin` project.

### 2. Create a narrowly scoped GitHub token

In GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens** and create a token with:

- Resource owner: `fazleyabdulaziz-beep`
- Repository access: **Only select repositories** → `kad-kahwin`
- Repository permissions: **Contents → Read and write**
- No other permissions are needed by this feature.

Do not paste the token into chat, `saas-config.js`, `admin.js`, or any repository file.

### 3. Store the token in Apps Script Script Properties

Open the Apps Script project bound to the Jemputan spreadsheet. After replacing `Code.gs` with this version:

1. Run `setupGitHubPreviewDefaults()` once from the Apps Script editor.
2. Open **Project Settings → Script properties**.
3. Add `GITHUB_TOKEN` with the fine-grained token value.
4. Check the default properties created by the helper:
   - `GITHUB_OWNER`
   - `GITHUB_REPO`
   - `GITHUB_BRANCH`
   - `GITHUB_PAGES_BASE`
5. Run `testGitHubPreviewConnection()` from the editor. It should report the repository it connected to.
6. If Google asks for authorization, allow the Apps Script external request scope.

The token remains server-side in Apps Script. It is never sent to browser JavaScript.

### 4. Deploy Apps Script

Deploy → Manage deployments → Edit → **New version**. Keep it as a Web App, execute as the project owner, and retain the access setting already used by this app. Copy the Web App URL into `API_URL` only if it changed.

### 5. Upload frontend files to GitHub Pages

Upload/replace all files from the `Kad Kahwin` folder in this ZIP at the same repository root location used by the current V4.9 site. Keep existing `assets/`, `wedding-music.mp3`, and all HTML/JS files.

## Publish workflow

1. Open Dashboard and edit a wedding.
2. Save the draft if desired.
3. Click **Terbitkan**.
4. The Dashboard creates the PNG preview and sends it to Apps Script.
5. Apps Script writes the image and the `s/<slug>/index.html` Open Graph page to GitHub.
6. The Dashboard returns the unique share URL, for example:
   `https://fazleyabdulaziz-beep.github.io/kad-kahwin/s/fazley-zulaikha/?v=...`
7. Share this URL with WhatsApp. Do not share the direct `invite.html?w=...` URL for rich couple-specific previews.

Re-publish an existing wedding once after installing V4.11 so its share page is generated. Every later publish generates a new image filename/version and updates the static metadata page.

## Notes and safeguards

- No Cloudflare Worker or Cloud Run service is used.
- No additional hosting product is needed; this uses the existing GitHub Pages repository and Apps Script.
- GitHub's REST API requires `Contents: Read and write` to create or update the files. The API checks the existing file SHA before updating it.
- GitHub Pages is public. The generated share HTML and PNG are public by design; never store secrets or private guest data in them.
- Gallery/cover photo uploads still use the existing Google Drive upload function. This feature only stores the generated WhatsApp preview PNG in the GitHub repository.
- Existing WhatsApp link previews may be cached by WhatsApp. The `?v=` version query changes on every publish; share the newly returned link after republishing.
- If GitHub Pages is configured to deploy from a different branch/folder, update `GITHUB_BRANCH` and/or `GITHUB_PAGES_BASE` in Apps Script Script Properties.
