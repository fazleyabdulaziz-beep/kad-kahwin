# Jemputan V4.23 — Migrasi Netlify (GitHub Token sahaja)

Versi ini menukar hosting laman statik daripada GitHub Pages kepada Netlify. GitHub kekal sebagai repository sumber dan Apps Script menggunakan `GITHUB_TOKEN` sedia ada untuk menerbitkan fail Open Graph. Netlify akan deploy automatik apabila satu commit baharu masuk ke branch `main`.

## Seni bina

- Frontend: Netlify (fail HTML/CSS/JS statik, tiada build step).
- Kod sumber dan fail preview perkahwinan: GitHub repository `fazleyabdulaziz-beep/kad-kahwin`.
- Backend dan database: Google Apps Script + Google Sheets (kekal).
- Token: `GITHUB_TOKEN` kekal di Apps Script Script Properties sahaja.
- Setiap penerbitan jemputan menghantar imej JPEG dan halaman metadata melalui **satu Git commit** supaya hanya satu deploy Netlify dicetuskan bagi setiap publish.

## 1. Import repository ke Netlify

1. Log masuk ke https://app.netlify.com/.
2. Pilih **Add new project → Import an existing project → GitHub**.
3. Pilih repository `kad-kahwin` dan branch `main`.
4. Build command: kosong. Publish directory: `.` (titik). Base directory: kosong. `netlify.toml` dalam root juga menetapkan publish directory `.`.
5. Publish site. Jika site bermula sebagai private, tukar visibility kepada **Public** supaya tetamu dan crawler WhatsApp boleh membuka link.
6. Pergi ke Site configuration / Domain management, pilih **Change site name**. Pilih nama yang tersedia, contohnya `jemputan-kahwin`; alamat akhirnya akan jadi `https://jemputan-kahwin.netlify.app/`.

## 2. Tukar URL frontend

`saas-config.js` sudah menggunakan `PUBLIC_BASE_URL: ''`, jadi Dashboard akan mengesan domain Netlify secara automatik selepas dibuka melalui domain baharu. Tiada URL hardcode diperlukan pada frontend.

Selepas memilih site name, buka `invite.html` dan gantikan `YOUR-NETLIFY-SITE` pada meta tag umum dengan site name sebenar. Ini hanya fallback untuk URL `invite.html` secara terus; link unik yang dijana melalui Terbitkan mempunyai metadata pasangan sendiri. Untuk perkongsian, sentiasa gunakan link unik dari Dashboard.

## 3. Tukar Script Properties Apps Script

Buka Apps Script → Project Settings → Script Properties. Tambah atau kemas kini property ini:

| Property | Value |
|---|---|
| `PUBLIC_SITE_BASE_URL` | `https://NAMA-SITE.netlify.app/` |

Gantikan `NAMA-SITE` dengan site name sebenar. Jika menggunakan custom domain sendiri yang disambungkan ke Netlify, masukkan domain HTTPS itu di sini. Kekalkan property berikut tanpa perubahan:

- `GITHUB_TOKEN`
- `GITHUB_OWNER` = `fazleyabdulaziz-beep`
- `GITHUB_REPO` = `kad-kahwin`
- `GITHUB_BRANCH` = `main`

Property lama `GITHUB_PAGES_BASE` boleh dibiarkan; `PUBLIC_SITE_BASE_URL` mempunyai keutamaan yang lebih tinggi.

## 4. Update Apps Script

1. Gantikan kandungan `Code.gs` dengan versi dalam pakej ini.
2. Deploy → Manage deployments → Edit → New version. Kekalkan URL Web App, Execute as: Me dan access seperti deployment semasa.
3. Run `testNetlifyPreviewConnection()` dari editor Apps Script. Ia memeriksa akses GitHub repository dan URL Netlify.
4. Jika fungsi belum ada selepas deploy, pastikan `Code.gs` baharu telah disimpan dan run semula.

## 5. Commit perubahan frontend

Di PowerShell, dari root repository selepas fail pakej disalin masuk:

```powershell
git add .
git commit -m "Migrate Jemputan hosting to Netlify"
git push
```

Netlify akan deploy frontend dari branch `main`. Pastikan deploy berjaya sebelum menguji backend.

## 6. Uji jemputan

1. Buka Dashboard melalui URL Netlify, bukan URL GitHub Pages.
2. Refresh dengan Ctrl+F5.
3. Buka jemputan dan semak preview.
4. Tekan **Terbitkan**. Apps Script mencipta satu commit yang mengandungi `assets/share-previews/<slug>-<version>.jpg` dan `s/<slug>/<version>/index.html`.
5. Netlify mengesan commit tersebut dan deploy fail statik baharu. Apps Script menunggu sehingga halaman metadata dan JPEG boleh dicapai sebelum mengesahkan publish.
6. Kongsi URL baharu yang diberikan Dashboard. Link lama kekal menggunakan domain GitHub Pages. Terbitkan semula jemputan lama untuk menjana link Netlify.

## Penting tentang had percuma Netlify

Netlify Free pada masa pakej ini disediakan menawarkan 300 kredit sebulan. Production deploy menggunakan 15 kredit setiap satu; bandwidth dan web requests juga menggunakan kredit. Jika hanya mengira deploy, itu bersamaan maksimum teori 20 production deploy sebulan sebelum trafik dan penggunaan lain. Pakej ini menggabungkan fail metadata dan imej dalam satu commit bagi mengelakkan dua deploy untuk satu jemputan. Pantau Usage & billing; pelan Free mempunyai hard limit kredit. Semak harga terkini di https://www.netlify.com/pricing/.

## Fail yang perlu di-upload

Upload kandungan folder ini ke root repository `kad-kahwin`. Jangan letak dalam subfolder kedua `Kad Kahwin/`. `netlify.toml` dan `_headers` mesti berada di root repository.

## Ujian yang dibuat

- JavaScript syntax (admin.js, public.js): `node --check`.
- Apps Script V8 syntax: pemeriksaan parser Node.
- `netlify.toml`, `_headers`, dan fail HTML: struktur diperiksa.
- Penghasilan OG HTML dan aliran GitHub Git Data API: semakan logik statik.

Ujian deploy Netlify sebenar, token GitHub, serta crawler WhatsApp memerlukan akaun pengguna dan tidak boleh disahkan daripada pakej tempatan ini.
