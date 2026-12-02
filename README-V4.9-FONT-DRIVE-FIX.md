# Jemputan V4.9 — Shared Name Font + Google Drive Authorization

## Font nama cover
Nama pada cover `Buka Jemputan` dan nama pada halaman pertama kini berkongsi aturan font yang sama:
- Nama: **Cormorant Garamond**, weight 500
- Simbol `&`: **Playfair Display Italic**, weight 400
- Teks tajuk/tagline/butang: DM Sans
- Bismillah: Amiri

Nama masih elemen teks HTML dan terus diambil daripada medan `groomName` dan `brideName`. Tiada nama yang diratakan menjadi sebahagian imej Canva. `index.html` juga menggunakan cache key `previewBuild=49` supaya iframe pratonton meminta versi `invite.html` yang baharu.

## Betulkan kebenaran Google Drive untuk Gallery Upload
Ralat `You do not have permission to call DriveApp.createFolder` bermaksud projek Apps Script belum memberikan OAuth scope Google Drive kepada kod.

1. Buka projek **Google Apps Script** yang digunakan oleh Jemputan.
2. Di **Project Settings**, aktifkan **Show "appsscript.json" manifest file in editor**.
3. Buka `appsscript.json` dalam ZIP ini dan salin keseluruhan kandungannya ke manifest projek Apps Script.
4. Simpan projek. Pilih fungsi `authorizeDriveUploads` di dropdown fungsi dan tekan **Run**.
5. Google akan memaparkan skrin kebenaran. Pilih akaun Google pemilik deployment dan benarkan akses Google Drive. Fungsi ini akan menyediakan folder `Jemputan Uploads` serta menetapkan perkongsian fail.
6. Buka **Deploy → Manage deployments → Edit**. Pilih **New version**, pastikan **Execute as: Me** dan akses web app seperti konfigurasi terdahulu, kemudian Deploy.
7. Muat semula Dashboard dan cuba upload satu gambar ujian.

**Penting:** `appsscript.json` perlu dimasukkan ke dalam editor Apps Script secara manual; memasukkan fail itu ke GitHub Pages sahaja tidak memberikan kebenaran kepada Google Apps Script. Jalankan `authorizeDriveUploads` sekali daripada editor Apps Script untuk mencetuskan consent screen. Jangan letakkan token atau rahsia dalam fail frontend.

## Fail deployment
- GitHub Pages: gantikan fail web dalam folder `Kad Kahwin` dengan versi ini.
- Apps Script: gantikan `Code.gs` dan kemas kini `appsscript.json` melalui Project Settings/editor seperti langkah di atas.
- `appsscript.json` bukan fail yang perlu dimuat naik ke GitHub Pages.

## Semakan
JavaScript, JSON manifest, struktur HTML dan ZIP diuji secara statik. Kebenaran Drive sebenar hanya boleh disahkan selepas pemilik akaun menjalankan langkah authorization di Apps Script.
