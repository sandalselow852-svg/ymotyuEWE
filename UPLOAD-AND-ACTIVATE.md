# Panduan upload Roti Manis — Ultimate Profile Hunter

1. Download ZIP pembaruan.
2. Ekstrak ZIP di komputer.
3. Buka repository GitHub yang terhubung dengan Netlify.
4. Upload **isi folder hasil ekstrak** ke root repository, bukan ZIP-nya sebagai satu file.
5. Pertahankan folder `public/`, `netlify/functions/`, `scripts/`, serta file `netlify.toml` dan `package.json`.
6. Commit perubahan. Netlify akan menjalankan build otomatis jika integrasi GitHub aktif.

## Perubahan yang terlihat

- Dropdown **Mesin pencarian Instagram** dihapus.
- Instagram → Profil/Story/Sorotan menampilkan satu hasil Ultimate Profile Hunter dengan empat tautan: Instagram, ExpertSaver, SnapSave, dan StorySaver.
- Username ditambahkan ke URL yang mendukungnya. Klik **Buka layanan** untuk membuka dan memproses pencarian di situs tujuan.
- Download dan fitur TikTok tidak diganti.

## Batas cara kerja

HTML yang diberikan hanya menyusun link; tidak ada API yang mengambil data dan menyalinnya kembali ke halaman Roti. Jadi empat tujuan tidak otomatis memberikan profil/foto/Story ke kartu native Roti. Tiap situs mengendalikan apakah URL langsung didukung, apakah username perlu dimasukkan ulang, dan apakah kontennya tersedia. Tidak ada bypass Cloudflare atau akses akun privat.

## Pemeriksaan

Paket ini sudah melewati `npm run check` dan `npm test` secara lokal. Pemeriksaan lokal bukan bukti semua situs pihak ketiga akan selalu berfungsi setelah deploy. Uji dari URL Netlify setelah proses deploy selesai.
