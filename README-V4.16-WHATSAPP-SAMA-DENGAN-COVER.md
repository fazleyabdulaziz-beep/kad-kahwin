# Jemputan V4.16 — WhatsApp Preview Sama Seperti Cover Buka Jemputan

## Apa yang berubah

Untuk tema **Blue Serenity** (`customFloral`), gambar Open Graph/WhatsApp kini menggunakan komposisi dan identiti visual yang sama seperti halaman pembukaan **Buka Jemputan**:

- Latar langit biru lembut, gunung berkabus dan bukit berlapis.
- Ranting eucalyptus/botanical di sisi, garis emas dan bingkai halus.
- Bismillah menggunakan Amiri.
- Tajuk dan tagline menggunakan DM Sans dengan jarak huruf sepadan.
- Nama pengantin menggunakan Cormorant Garamond (500), dan simbol `&` menggunakan Playfair Display Italic.
- Butang hiasan `Buka Jemputan` menggunakan gaya biru dan garis emas yang sepadan dengan butang sebenar.

Nama, Bismillah, tajuk, tagline dan teks butang dibaca daripada data Dashboard semasa. Latar SVG tidak mengandungi nama atau teks statik.

## Perubahan teknikal

- Aset baharu: `assets/canva-blue-opening-share-art.svg` (1200 × 630).
- `admin.js` memuatkan latar baharu apabila `design === 'customFloral'` (Blue Serenity), kemudian melukis teks cover melalui Canvas.
- Untuk Blue Serenity, reka bentuk cover sentiasa digunakan. Tetapan bingkai bunga lama tidak boleh memaksa reka bentuk mawar lama muncul semula.
- Tema selain Blue Serenity mengekalkan renderer preview sedia ada.
- Cache-busting dinaikkan ke V4.16 pada `index.html`, `invite.html` dan aset preview.
- API publish Apps Script tidak berubah: ia masih menerima PNG 1200 × 630 dan menerbitkan fail PNG serta halaman metadata unik ke GitHub Pages.

## Cara kemas kini

1. Upload **semua kandungan folder `Kad Kahwin`** ke repository GitHub Pages, termasuk `assets/canva-blue-opening-share-art.svg`.
2. Tunggu GitHub Pages selesai menerbitkan perubahan.
3. Buka Dashboard dan buat hard refresh (`Ctrl + F5`).
4. Pilih tema **Blue Serenity** dalam Design & Flora.
5. Buka tab pratonton **WhatsApp**. Status patut menyatakan bahawa reka bentuk dipadankan dengan cover Buka Jemputan.
6. Tekan **Terbitkan** sekali lagi dan gunakan pautan versi baharu yang dipaparkan.

## Apps Script

`Code.gs` tidak memerlukan perubahan untuk ciri ini kerana Apps Script sudah menerima imej PNG daripada frontend dan menerbitkannya sebagai `og:image`. GitHub Token dan Script Properties kekal sama.

## Ujian yang dibuat

- `node --check admin.js`
- `node --check Code.gs`
- Pemeriksaan bahawa aset SVG menyatakan dimensi 1200 × 630.
- Render aset SVG kepada PNG dan semakan visual susun atur dengan nama contoh.
- Ujian integriti ZIP.

Ujian deployment sebenar di GitHub Pages dan pembacaan crawler WhatsApp masih perlu dibuat selepas pengguna memuat naik fail dan menerbitkan jemputan baharu.
