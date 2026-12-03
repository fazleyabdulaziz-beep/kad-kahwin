# Jemputan V4.18 — Clean GitHub Token Edition

Versi ini dibersihkan kepada fail runtime sahaja. Tiada Cloudflare Worker, Wrangler atau Google Cloud.

## Kandungan
- `index.html`, `admin.js`: Dashboard, editor dan pratonton langsung.
- `invite.html`, `public.js`: kad jemputan dan semua seksyen tetamu.
- `Code.gs`: Google Apps Script backend, upload galeri Drive dan penerbitan WhatsApp ke GitHub Pages.
- `saas-config.js`: URL Apps Script dan URL asas GitHub Pages (tiada token di sini).
- `assets/blue-serenity-cover-v418.jpg`: latar cover Buka Jemputan (1080×1920).
- `assets/blue-serenity-share-v418.jpg`: latar imej WhatsApp (1200×630).
- `assets/floral-couple-integrated.png`, `pink-rose-corner.png`: aset visual yang masih digunakan oleh halaman jemputan.

## Pasang pada GitHub Pages
1. Buat salinan/backup repository `kad-kahwin` dahulu.
2. Extract ZIP ini **terus ke root repository tempatan** (contoh `C:\Users\geena\Desktop\Kad Kahwin`). Jangan letak fail di dalam subfolder kedua bernama `Kad Kahwin`.
3. Pastikan `index.html` berada terus pada root repository, bersama `invite.html`, `admin.js`, `public.js`, `Code.gs` dan folder `assets`.
4. Commit dan push ke branch `main`. Pastikan GitHub Pages menerbitkan branch `main` dari folder `/ (root)`.

## Apps Script
1. Salin kandungan `Code.gs` ke projek Apps Script yang digunakan oleh Jemputan.
2. Jika menggunakan `appsscript.json` melalui clasp, gantikan manifest dengan fail yang disertakan. Jika edit dalam editor web, pastikan scope Sheets, Drive, external request dan script storage tersedia.
3. Dalam Script Properties, kekalkan nilai berikut: `GITHUB_TOKEN`, `GITHUB_OWNER=fazleyabdulaziz-beep`, `GITHUB_REPO=kad-kahwin`, `GITHUB_BRANCH=main`, `GITHUB_PAGES_BASE=https://fazleyabdulaziz-beep.github.io/kad-kahwin/`. Jangan masukkan token ke mana-mana fail frontend.
4. Jalankan `testGitHubPreviewConnection()` dari editor Apps Script. Ia mengesahkan repository dan tetapan GitHub Pages.
5. Deploy Apps Script sebagai Web App → Execute as: Me → Access: Anyone → New version. Pastikan `API_URL` di `saas-config.js` ialah URL deployment `/exec` yang aktif.

## Preview WhatsApp
- Cover Buka Jemputan sentiasa menggunakan Blue Serenity, tanpa bergantung pada tema halaman dalam.
- Dashboard menjana imej JPEG 1200×630 daripada artwork cover Blue Serenity dan teks terkini.
- Imej dikompres secara automatik sehingga maksimum 560 KB.
- Apps Script memuat naik JPEG dengan nama versi unik dan halaman `s/<slug>/<version>/index.html`.
- Halaman tersebut mengandungi `og:title`, `og:description`, `og:image` (URL HTTPS mutlak), jenis `image/jpeg` dan ukuran 1200×630.
- Penerbitan hanya disahkan berjaya selepas Apps Script boleh membaca semula halaman metadata dan imej daripada GitHub Pages secara awam. Semakan ini boleh mengambil masa sekitar 1–2 minit; timeout browser untuk tindakan Terbitkan telah dilanjutkan supaya request tidak terputus selepas 30 saat.
- Selepas publish berjaya, gunakan pautan baharu yang diberikan. WhatsApp boleh menyimpan preview lama bagi URL yang pernah dikongsi.

## Fungsi test / diagnostik
- `testGitHubPreviewConnection()` — uji token, repo dan GitHub Pages.
- Tekan **Terbitkan** pada Dashboard — sistem semak upload, kemudian mengesahkan URL halaman dan JPEG boleh diakses secara awam.

## Fail yang sengaja tidak disertakan
README lama V2–V4.17, fail `admin.html`/`login.html` pendua, SVG eksperimen yang tidak digunakan, fail preview PNG ujian, dan artwork contoh tidak berkaitan. Fail data dan fungsi aktif dikekalkan.
