# Panduan upload Roti Manis — pencarian Instagram native

1. Download ZIP pembaruan.
2. Ekstrak ZIP di komputer.
3. Buka repository GitHub yang terhubung dengan Netlify.
4. Upload **isi folder hasil ekstrak** ke root repository, bukan ZIP-nya sebagai satu file.
5. Pertahankan folder `public/`, `netlify/functions/`, `scripts/`, serta file `netlify.toml` dan `package.json`.
6. Commit perubahan. Netlify akan menjalankan build otomatis jika integrasi GitHub aktif.

## Perubahan penting

- Pencarian Instagram tidak lagi berhenti pada empat tautan eksternal.
- Instagram → Profil memanggil `/.netlify/functions/api?a=profile&...` dan menampilkan data yang benar-benar dikembalikan backend di halaman Roti.
- Instagram → Story memanggil endpoint Story dan menampilkan foto/video native bila sumber publik mengembalikan media.
- Instagram → Sorotan memanggil endpoint Sorotan. Tanpa penyedia berizin yang dikonfigurasi, Roti menampilkan pesan sumber belum tersedia.
- Dropdown pilihan mesin tidak ditampilkan.
- Fitur download dan TikTok tetap dipertahankan.

## Pemeriksaan

Paket ini melewati `npm run check` dan `npm test` secara lokal. Itu menguji sintaks dan alur frontend/backend, bukan akses aktual ke profil Instagram dari IP Netlify. Setelah deploy, uji melalui domain Netlify dan periksa Function logs bila backend mengembalikan 429, timeout, atau error sumber publik.
