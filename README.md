# Jemputan V4.19 — Bingkai Bunga WhatsApp Dikemaskan

## Apa yang berubah
- Preview WhatsApp menggunakan latar biru lembut yang sepadan dengan Blue Serenity.
- Bingkai bunga telus baharu dipaparkan di atas imej, sejajar tepat pada kanvas 1200 × 630.
- Bunga diletakkan pada empat penjuru dan dedaun mengikut garisan bingkai emas; ruang tengah kekal lapang.
- Nama pengantin, Bismillah, tajuk, tagline dan butang masih dilukis daripada data Dashboard pada setiap perubahan. Tiada nama dibakar ke dalam aset latar.
- Bingkai bunga diwajibkan dimuatkan. Jika aset tiada, Dashboard memaparkan ralat yang jelas dan tidak menerbitkan imej tanpa bingkai secara senyap.
- Cache key aset dan skrip frontend dinaikkan kepada V4.19.
- Fail latar share V4.18 yang lama dibuang kerana tidak digunakan lagi.

## Cara pasang
1. Extract ZIP dan salin semua kandungan folder ini ke root repository GitHub Pages pada branch yang sama seperti sebelum ini.
2. Pastikan fail berikut ikut dimuat naik:
   - `assets/blue-serenity-share-bg-v419.jpg`
   - `assets/whatsapp-floral-frame-v419.png`
3. Tunggu GitHub Pages selesai deploy.
4. Buka Dashboard dengan hard refresh (`Ctrl + F5`).
5. Semak tab Preview WhatsApp; status perlu menyatakan bingkai bunga berjaya dijana.
6. Tekan Terbitkan semula. Sistem akan menghasilkan pautan versi baharu supaya WhatsApp mendapatkan imej baharu.

## Backend
- Tiada perubahan Apps Script diperlukan: Code.gs V4.18 sudah menerima JPEG base64 dan menerbitkan imej serta halaman metadata melalui GitHub Contents API.
- Kekalkan Script Properties sedia ada (`GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH`, `GITHUB_PAGES_BASE`).
- Tiada Cloudflare, Worker, Wrangler atau Google Cloud.

## Semakan
- JavaScript syntax: diperiksa dengan `node --check`.
- HTML references: cache keys dinaikkan ke V4.19.
- Artwork: latar 1200×630, bingkai PNG telus 1200×630.
- Preview komposit diuji secara tempatan; ujian GitHub/WhatsApp live memerlukan deployment pengguna.
