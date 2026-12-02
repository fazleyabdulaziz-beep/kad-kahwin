# Jemputan V4.6 — Canva Blue Cover + Gallery Upload Fix

## Apa yang berubah

### Cover Buka Jemputan
- Cover menggunakan semula susun atur visual daripada design Canva **Blue Malay wedding invitation cover** (1080 × 1920): latar langit/gunung biru, daun eucalyptus watercolor di penjuru, hiasan garis champagne-gold, tipografi serif nama pasangan, dan butang buka di bahagian bawah.
- Teks bukan sebahagian daripada gambar. Bismillah, tajuk, nama pengantin, tagline dan label butang kekal sebagai elemen HTML yang diisi daripada Dashboard, jadi semuanya boleh ditukar tanpa mengedit aset latar.
- Aset latar baharu: `assets/canva-blue-opening-art.svg`.
- Canva reference: https://www.canva.com/d/3UZjnxJE06HfHJd

### Upload galeri
- Foto besar dikecilkan dalam browser kepada JPEG bersaiz sesuai sebelum dihantar kepada Apps Script.
- Had fail asal ialah 25 MB; saiz akhir yang dihantar kepada Apps Script mestilah bawah 3 MB.
- Timeout upload dinaikkan kepada 90 saat.
- Upload berjaya menanda pilihan Galeri sebagai aktif, menyimpan URL dalam medan galeri, mengemas kini thumbnail editor, dan terus memilih pratonton **Selepas dibuka** supaya gambar yang baru dimuat naik boleh dilihat.
- Preview imej menggunakan URL Google Drive `uc?export=view` dengan fallback kepada URL thumbnail Drive.
- `public.js` turut mempunyai fallback URL untuk imej Google Drive sedia ada.
- Status upload dan ralat dipaparkan pada tab Muzik & galeri.

## Fail untuk deploy

Upload / replace semua fail dalam folder `Kad Kahwin` ke GitHub Pages, termasuk `assets/canva-blue-opening-art.svg`.

Di Apps Script:
1. Gantikan `Code.gs`.
2. Pilih fungsi `authorizeDriveUploads` dan jalankan sekali dalam editor Apps Script.
3. Benarkan akses Google Drive, dan pastikan tetapan Google Workspace membenarkan perkongsian fail melalui pautan awam.
4. Deploy sebagai **New version**.

Apps Script authorization ini perlu dibuat sekali supaya upload Drive boleh berjalan bagi Web App.

## Semakan
- `admin.js` dan `public.js`: `node --check`.
- `Code.gs`: `node --check` selepas salinan semakan `.js`.
- HTML: parser structure validation.
- Gallery preview integration: local browser test should confirm image URLs populate `#galleryGrid` in invite preview.
- Live upload ke akaun Google Drive pengguna memerlukan deployment dan kebenaran Drive sebenar, jadi ia tidak boleh disahkan daripada sandbox.
