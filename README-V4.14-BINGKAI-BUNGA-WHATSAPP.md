# Jemputan V4.14 — Bingkai Bunga Preview WhatsApp

## Perubahan

- Menambah aset bingkai bunga watercolor biru dan putih dengan garisan emas pada `assets/whatsapp-floral-frame.png`.
- Bingkai dilukis di atas imej preview WhatsApp 1200 × 630 semasa pratonton langsung dan semasa proses Terbitkan.
- Nama pasangan, Bismillah, tajuk, tagline, tarikh dan lokasi terus dijana daripada data jemputan; semuanya bukan sebahagian daripada fail bingkai.
- Menambah suis **Paparkan bingkai bunga pada gambar preview WhatsApp** di tab **Design & Flora**.
- Suis dihidupkan secara lalai untuk jemputan baharu dan jemputan lama yang belum mempunyai tetapan ini. Ia boleh dimatikan bila-bila masa.
- Tetapan disimpan dalam kandungan jemputan melalui Apps Script / Google Sheets.
- Bingkai dimuatkan sekali dan digunakan semula bagi mengelakkan muat turun aset berulang dalam sesi editor.

## Pemasangan

1. Muat naik semua fail dalam folder `Kad Kahwin` ke repository GitHub Pages. Pastikan fail baharu `assets/whatsapp-floral-frame.png` turut dimuat naik.
2. Gantikan `Code.gs` dalam projek Apps Script dengan versi ini.
3. Deploy Apps Script sebagai **New version**.
4. Buka Dashboard dan refresh dengan `Ctrl + F5`.
5. Buka jemputan, pergi ke **Design & Flora**, kemudian lihat pilihan **Paparkan bingkai bunga pada gambar preview WhatsApp**.
6. Pratonton WhatsApp akan berubah secara langsung. Tekan **Simpan draf** untuk menyimpan tetapan atau **Terbitkan** untuk mengemas kini fail PNG dan halaman metadata di GitHub Pages.

## Nota

- GitHub Token dan Script Properties sedia ada tidak perlu diubah.
- Tiada Cloudflare atau Google Cloud diperlukan.
- Pastikan aset baharu berada pada path tepat `assets/whatsapp-floral-frame.png` (huruf kecil dan tanda sempang dikekalkan).
- Jika bingkai tidak muncul, semak bahawa aset tersebut berjaya dimuat naik ke GitHub Pages dan kosongkan cache browser dengan `Ctrl + F5`.
