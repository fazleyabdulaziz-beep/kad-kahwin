# Jemputan V4.15 — WhatsApp Floral Preview & Cache Fix

## Apa yang dibaiki

- Bingkai bunga kini wajib dimuatkan apabila suis **Paparkan bingkai bunga pada gambar preview WhatsApp** dihidupkan.
- Jika aset `assets/whatsapp-floral-frame.png` gagal dimuatkan, proses preview/penerbitan berhenti dengan mesej ralat yang jelas. Sistem tidak lagi menerbitkan imej lama/plain secara senyap.
- URL aset bunga menggunakan cache-buster versi baharu (`v=415`).
- Fail PNG WhatsApp diterbitkan ke laluan unik bagi setiap penerbitan: `assets/share-previews/<slug>-<version>.png`.
- Halaman metadata WhatsApp juga menggunakan laluan unik: `s/<slug>/<version>/index.html`. Ini mengelakkan crawler WhatsApp memaparkan imej lama daripada cache URL yang sama.
- Tajuk dan butiran pasangan kekal dijana daripada medan Dashboard; bingkai bunga hanya lapisan hiasan dengan tengah lutsinar.

## Cara kemas kini

1. Gantikan semua fail dalam repository GitHub Pages dengan kandungan folder `Kad Kahwin` daripada ZIP ini. Jangan muat naik imej bingkai sahaja.
2. Pastikan `assets/whatsapp-floral-frame.png` wujud dalam repository pada path tepat itu.
3. Gantikan `Code.gs` dalam Apps Script dengan versi V4.15 dan deploy sebagai **New version**.
4. Buka Dashboard dengan hard refresh (`Ctrl + F5`).
5. Tab **Design & Flora**: pastikan suis bingkai bunga dihidupkan.
6. Pergi ke pratonton WhatsApp. Jika bunga tidak boleh dimuat, semak mesej status; jangan terus publish sehingga aset tersedia.
7. Tekan **Terbitkan**. Dashboard akan menunjukkan pautan versi baharu. Kongsi pautan baharu itu, bukan link WhatsApp lama.

## Tiada perubahan rahsia / kos

- GITHUB_TOKEN, Script Properties, GitHub repo dan branch sedia ada dikekalkan.
- Tiada Cloudflare atau Google Cloud diperlukan.
- Oleh sebab setiap penerbitan menghasilkan fail PNG dan halaman unik, repository menyimpan versi lama juga. Versi lama boleh dibersihkan kemudian secara manual jika mahu.

## Ujian

Semak bahawa fail PNG yang baru diwujudkan mempunyai bunga dan `og:image` pada halaman versi baharu menunjuk ke fail PNG yang sama.

## Jika WhatsApp masih tunjuk gambar lama

- Pautan WhatsApp yang lama boleh kekal menggunakan preview yang telah dicache. Selepas kemas kini, tekan **Terbitkan** sekali lagi dan gunakan URL baharu yang dipaparkan.
- Jangan kongsi semula pautan lama daripada chat lama; salin pautan baharu daripada tetingkap penerbitan.
- Dalam Dashboard versi ini, status bingkai bunga mesti memaparkan **Bingkai bunga aktif**. Jika aset tidak ada, preview akan memaparkan ralat dan proses penerbitan tidak akan menerbitkan gambar polos secara senyap.
