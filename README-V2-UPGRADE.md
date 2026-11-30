# Jemputan V2 — Upgrade Notes

## Perubahan
- Upload gambar utama dan beberapa gambar galeri terus dari editor. Fail disimpan dalam folder Google Drive `Jemputan Uploads`; URL imej disimpan dalam kandungan jemputan.
- Auto-scroll menggunakan `document.scrollingElement`, requestAnimationFrame dan had scroll sebenar; tetamu boleh hentikan dengan sentuhan, roda tetikus atau papan kekunci.
- Peta menggunakan koordinat yang dikenal pasti daripada URL Google Maps, atau carian berdasarkan nama/alamat venue sebagai fallback. Pautan Buka Google Maps kekal tersedia.
- Animasi dan kemasan visual tambahan pada sampul, hero, galeri, butang dan kemunculan seksyen.

## Penting selepas update
1. Buka projek Apps Script yang sama dan gantikan kandungan `Code.gs` dengan fail versi ini.
2. Pilih fungsi `authorizeDriveUploads` dan tekan **Run** sekali. Benarkan akses Google Drive apabila diminta. Ini mengaktifkan kebenaran untuk menyimpan gambar.
3. Deploy > Manage deployments > Edit deployment > pilih **New version** > Deploy. Kekalkan URL Web App yang sama.
4. Pastikan `saas-config.js` masih menggunakan URL Web App tersebut.
5. Upload folder/isi frontend ini ke GitHub Pages seperti biasa.
6. Buka dashboard, edit jemputan, cuba upload satu gambar utama dan beberapa gambar galeri. Simpan draf dan terbitkan semula untuk kemas kini jemputan awam.

## Had dan privasi gambar
- JPG, PNG, WebP atau GIF; maksimum 3 MB setiap gambar. Galeri dihadkan kepada 12 gambar.
- Gambar yang digunakan dalam jemputan diterbitkan sebagai pautan Google Drive yang boleh dilihat oleh sesiapa yang mempunyai pautan. Jangan upload gambar peribadi/sensitif yang tidak mahu dikongsi dengan tetamu.
- Upload memerlukan Apps Script berjalan sebagai pemilik skrip dan kebenaran Drive. Polisi Google Workspace organisasi mungkin menyekat perkongsian `Anyone with the link`.

## Peta
Masukkan pautan Google Maps di ruangan Pautan Google Maps. Jika pautan pendek tidak dapat ditukar kepada koordinat, sistem cuba paparkan peta carian berdasarkan Nama lokasi + Alamat lokasi. Semak alamat/venue sebelum publish.


## Navigasi Google Maps (kemas kini)
Butang lokasi menggunakan Google Maps Directions URL. Destinasi diisi dengan koordinat jika tersedia, jika tidak nama dan alamat venue. Google Maps akan menggunakan lokasi semasa tetamu sebagai titik mula apabila kebenaran lokasi tersedia; tetamu masih perlu menekan Start untuk memulakan navigasi.


## V2.2 Design refresh
- Premium editorial wedding visual refresh for dashboard and invitation page.
- Improved spacing, typography, section hierarchy, cards, controls and responsive layouts.
- Added progressive scroll-reveal animations with reduced-motion accessibility support.
- Existing form IDs, app scripts, upload flow, map links and SaaS backend integration are retained.
