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


## Aktifkan Viewer Scramjet

Paket baru menambahkan service Scramjet terpisah di Render. Ini diperlukan karena Scramjet memakai koneksi Wisp melalui WebSocket; Netlify Functions bukan tempat untuk menjalankan server WebSocket yang menetap.

1. Pastikan folder `scramjet-proxy/` ikut terunggah ke root GitHub, bersama `render.yaml`.
2. Di Render, jalankan deployment Blueprint dari repository ini. Blueprint menambahkan service `roti-manis-scramjet` dengan root `scramjet-proxy/`.
3. Tunggu service aktif lalu buka `/health` pada alamat Render. Harus muncul JSON `ok: true`.
4. Deploy ulang Netlify dari repository yang sama.
5. Di Roti Manis pilih **Instagram → Viewer Scramjet**, masukkan username, lalu pilih viewer.
6. Jika alamat Render yang diberikan berbeda dari `https://roti-manis-scramjet.onrender.com`, ganti kolom alamat server pada menu tersebut dan tekan **Simpan server**.

**Catatan:** viewer eksternal harus menerima permintaan dan bisa dimuat melalui Scramjet. Tidak semua situs menjamin dukungan proxy/iframe. Username hanya ditampilkan agar mudah disalin; tempel username ke formulir situs viewer. Jangan masukkan password, OTP, atau cookie Instagram pada situs pihak ketiga.

## Jika muncul Not Found

Gunakan panduan `RENDER-NOT-FOUND-FIX.md` yang disertakan dalam ZIP ini. Khususnya, periksa `/health` dan `/` pada **URL Render aktual** yang tertera di Dashboard; hostname bawaan di UI Roti dapat perlu diganti dengan URL service yang sebenarnya.
