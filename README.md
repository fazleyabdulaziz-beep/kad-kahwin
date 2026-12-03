# Jemputan V4.20 — WhatsApp guna background cover yang sama

## Perubahan utama
- Gambar WhatsApp kini menggunakan fail artwork cover sebenar yang sama seperti halaman **Buka Jemputan** (`blue-serenity-cover-v420.jpg`).
- Untuk nisbah WhatsApp 1200×630, sistem memotong kawasan tengah artwork portrait yang sama; ia tidak lagi menggunakan background share yang berbeza.
- Bingkai bunga lutsinar dan garisan emas dikekalkan di atas crop tersebut.
- Nama pengantin, Bismillah, tajuk, tagline dan butang dilukis secara dinamik daripada data Dashboard. Tiada nama dibakar ke dalam fail artwork.
- Butang pada preview dialihkan ke atas supaya tidak bertindih dengan hiasan dedaun pada garisan bawah bingkai.
- Cache key dinaikkan ke V4.20 untuk cover, preview dan skrip.
- Background share lama `blue-serenity-share-bg-v419.jpg` dibuang.

## Fail aset yang digunakan
- `assets/blue-serenity-cover-v420.jpg` — background cover dan sumber background WhatsApp.
- `assets/whatsapp-floral-frame-v420.png` — bingkai bunga telus untuk WhatsApp.

## Cara kemas kini
1. Extract ZIP ke folder projek `Kad Kahwin`.
2. Salin semua kandungan folder ke root repository GitHub Pages pada branch yang digunakan sekarang.
3. Pastikan kedua-dua aset di atas dimuat naik dalam folder `assets`.
4. Tunggu GitHub Pages selesai deploy.
5. Refresh Dashboard dengan `Ctrl + F5`.
6. Buka jemputan, semak tab Pratonton WhatsApp, kemudian tekan **Terbitkan** semula.
7. Kongsi URL baharu yang dijana.

## Backend dan keselamatan
- Tiada perubahan Apps Script diperlukan untuk perubahan background ini.
- Kekalkan `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` dan `GITHUB_PAGES_BASE` sedia ada dalam Script Properties.
- Tiada Cloudflare, Worker, Wrangler atau Google Cloud.

## Semakan
- `admin.js`, `public.js` dan `Code.gs` disemak sintaks.
- HTML references dan nama aset disemak.
- Render contoh WhatsApp 1200×630 dibuat menggunakan crop daripada artwork cover yang sama dan bingkai bunga v420.
- Ujian publish sebenar dan crawler WhatsApp memerlukan deployment ke GitHub Pages milik pengguna.


## V4.21 — Navigasi Google Maps Sahaja
- Halaman jemputan hanya memaparkan pautan Google Maps untuk peta dan pandu arah.
- Tiada perubahan Apps Script, GitHub Token atau proses penerbitan WhatsApp.
