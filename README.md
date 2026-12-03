# Jemputan V4.22 — Google Maps berdasarkan koordinat sahaja

Versi ini menukar sistem lokasi supaya peta dan butang pandu arah menggunakan **Latitude + Longitude sahaja**.

## Perubahan

- Dashboard kini mempunyai medan `Latitud` dan `Longitud`.
- Pautan Google Maps, kod iframe dan alamat teks tidak lagi digunakan untuk menentukan pin.
- Peta dibina daripada koordinat: `https://www.google.com/maps?q=LAT,LNG&z=17&output=embed`.
- Butang Pandu Arah menggunakan koordinat yang sama.
- Pin hiasan yang dahulu berada pada kedudukan tetap di tengah iframe dibuang. Pin yang kelihatan ialah pin sebenar daripada Google Maps.
- Nama tempat dan alamat masih boleh dipaparkan sebagai teks, tetapi tidak mempengaruhi titik peta.
- Koordinat disahkan: Latitud -90 hingga 90, Longitud -180 hingga 180. Kedua-duanya mesti diisi bersama.

## Cara mendapatkan koordinat

1. Buka Google Maps dan cari lokasi majlis.
2. Pada komputer, klik kanan pada titik tepat. Pada telefon, tekan lama pada titik tepat sehingga pin muncul.
3. Salin dua nombor koordinat yang dipaparkan, contohnya `3.1390, 101.6869`.
4. Masukkan `3.1390` dalam Latitud dan `101.6869` dalam Longitud.
5. Semak peta dalam pratonton jemputan.

## Pemasangan

1. Gantikan fail projek dalam repository GitHub Pages dengan kandungan folder `Kad Kahwin` ini.
2. Gantikan `Code.gs` dalam Apps Script dengan fail versi ini.
3. Deploy Apps Script sebagai **New version**. Kekalkan deployment URL, token GitHub dan Script Properties sedia ada.
4. Muat semula Dashboard dengan `Ctrl + F5`.
5. Buka jemputan, isi kedua-dua koordinat, tekan **Simpan Draf**, kemudian semak peta. Selepas betul, tekan **Terbitkan**.

## Data lama

Alamat lokasi lama kekal sebagai teks. Jika rekod lama mempunyai `mapLat` dan `mapLng`, ia akan terus digunakan. Jika tiada, masukkan koordinat secara manual. Sistem tidak lagi cuba meneka koordinat daripada pautan atau alamat lama.

Tiada Cloudflare atau Google Cloud diperlukan. Token GitHub sedia ada tidak perlu ditukar.
