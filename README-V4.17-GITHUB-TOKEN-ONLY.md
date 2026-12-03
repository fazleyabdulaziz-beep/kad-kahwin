# Jemputan V4.17 — GitHub Token Only, WhatsApp Preview + Blue Serenity Cover

## Matlamat versi ini

Versi ini membaiki dua perkara yang dilaporkan: pratonton WhatsApp yang kosong/tidak muncul dan cover Buka Jemputan yang masih memaparkan artwork lama. Ia menggunakan aliran sedia ada sahaja:

**Dashboard → Google Apps Script → GitHub REST API (GITHUB_TOKEN) → GitHub Pages.**

Tiada Cloudflare Worker, Cloudflare Pages, Google Cloud Run, atau hosting tambahan. Token GitHub kekal disimpan dalam Apps Script Script Properties; ia tidak diletakkan dalam frontend.

## Perubahan V4.17

- Artwork cover Blue Serenity baharu: `assets/blue-serenity-cover-v417.jpg` (1080 × 1920).
- Artwork preview WhatsApp baharu yang dibina daripada ilustrasi yang sama: `assets/blue-serenity-share-v417.jpg` (1200 × 630).
- Semua tulisan pada cover masih HTML/CSS dan diambil daripada medan Dashboard; nama tidak tertanam di dalam artwork.
- WhatsApp preview kini dipilih sebagai paparan awal apabila Editor dibuka, supaya ia mudah dilihat. Tab `Buka Jemputan` dan `Selepas dibuka` masih tersedia.
- Jika artwork WhatsApp gagal dimuat turun, renderer tetap menghasilkan preview sandaran dan memaparkan status ralat yang jelas (tidak lagi menjadi ruang kosong).
- Cache keys dinaikkan ke V4.17 untuk `index.html`, `invite.html`, `admin.js`, `public.js`, CSS background dan aset.
- Publish masih menghantar PNG 1200 × 630 kepada Apps Script, kemudian Apps Script memuat naik PNG dan halaman metadata unik ke repository GitHub Pages menggunakan `GITHUB_TOKEN`.

## Cara kemas kini

1. Extract ZIP ini.
2. Upload **semua kandungan folder `Kad Kahwin`** ke root repository `fazleyabdulaziz-beep/kad-kahwin` pada branch/folder yang digunakan oleh GitHub Pages. Pastikan dua aset baharu dalam folder `assets` turut dimuat naik.
3. Tunggu GitHub Pages selesai deploy.
4. Buka Dashboard dan tekan `Ctrl + F5`.
5. Buka jemputan. Tab pratonton WhatsApp sepatutnya kelihatan dahulu; semak juga tab `Buka Jemputan`.
6. Pilih tema `Blue Serenity` di `Design & Flora` jika tema itu belum dipilih untuk jemputan tersebut. Simpan draf.
7. Tekan `Terbitkan` untuk menghasilkan link WhatsApp baharu. Gunakan link baharu kerana link lama boleh terus memaparkan metadata/gambar yang dicache oleh WhatsApp.

## Apps Script & GitHub Token

- `Code.gs` disertakan sebagai salinan backend V4.16 yang telah menggunakan GitHub Token. Tiada Cloudflare URL atau konfigurasi Worker diperlukan.
- Kekalkan Script Properties yang sedia ada: `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_PAGES_BASE`.
- Jika konfigurasi GitHub V4.11–V4.16 sudah berfungsi, jangan cipta token baharu.
- Jika belum, jalankan `setupGitHubPreviewDefaults()` dan `testGitHubPreviewConnection()` sekali dari Apps Script.
- Untuk deployment, salin `Code.gs` ke Apps Script hanya jika backend sekarang belum mengandungi fungsi GitHub publish V4.11+. Deploy sebagai New version.

## Pemeriksaan

Semakan sintaks JavaScript, HTML, Apps Script, saiz/dimensi aset, pautan cache-busting, aliran data preview dan integriti ZIP dibuat. Ujian penerbitan ke repository dan crawler WhatsApp live masih memerlukan akaun/token GitHub pengguna; jangan kongsi token dalam chat.
