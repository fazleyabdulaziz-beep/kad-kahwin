# Jemputan V4.13 — Pengurusan Seksyen

## Fungsi baharu

Dashboard kini mempunyai tab **Pengurusan seksyen**. Pemilik jemputan boleh memilih bahagian yang mahu dipaparkan atau disembunyikan. Bahagian yang disembunyikan tidak dipadam daripada kandungan dan boleh diaktifkan semula bila-bila masa.

Bahagian yang boleh dikawal:
- Halaman utama selepas dibuka
- Kiraan detik
- Ucapan alu-aluan
- Butiran majlis
- Peta lokasi
- Pengesahan kehadiran
- Galeri gambar
- Buku tetamu
- Penutup dan ucapan terima kasih

Kulit **Buka Jemputan** dikekalkan sebagai pintu masuk supaya pautan jemputan masih mempunyai halaman pembukaan. Muzik kekal di tab Muzik & galeri.

## Perubahan teknikal

- Tetapan seksyen disimpan bersama kandungan jemputan dalam Google Sheets melalui Apps Script.
- Tetapan lama `showMap`, `showRsvp`, `showGallery`, dan `showWishes` kekal disokong.
- Dokumen lama yang belum mempunyai medan baharu akan menggunakan nilai lalai `true` supaya semua bahagian asal kekal kelihatan.
- Pratonton iframe mengemas kini paparan apabila suis berubah.
- Cache-busting skrip frontend ditingkatkan kepada `v=413`.

## Pemasangan

1. Muat naik semua fail dalam folder `Kad Kahwin` ke repository GitHub Pages seperti biasa.
2. Gantikan `Code.gs` dalam Apps Script dengan versi ini.
3. Deploy Apps Script sebagai **New version**.
4. Buka Dashboard, edit jemputan dan pilih tab **Pengurusan seksyen**.
5. Tutup suis untuk sembunyikan bahagian; buka semula untuk paparkan.
6. Tekan **Simpan draf** untuk simpan atau **Terbitkan** untuk kemas kini pautan awam.

Tiada perubahan GitHub Token, Cloudflare, Google Cloud atau kebenaran Google Drive diperlukan khusus untuk fungsi seksyen ini.
