# Roti Manis — upload update Instagram ke GitHub

## Pasang

1. Ekstrak ZIP.
2. Buka repository GitHub Roti Manis yang terhubung ke Netlify.
3. Unggah semua isi ZIP langsung ke root repository. Folder `public`, `netlify`, `scripts`, file `package.json`, dan `netlify.toml` harus terlihat langsung di root. Jangan unggah ZIP sebagai satu file.
4. Commit perubahan ke branch yang terhubung ke Netlify.
5. Netlify menjalankan `npm run build` dan menerbitkan halaman.

Jangan mengubah Base directory dari root. `netlify.toml` mengatur Publish directory `public`, Functions directory `netlify/functions`, dan Node.js 22. Upload statis/drag-and-drop saja tidak cukup karena proyek menggunakan Netlify Functions.

## Pilihan mesin Instagram dan biaya

- **Otomatis gratis**: mencoba sumber publik yang tersedia; tidak menjamin akses karena Instagram dapat membatasi permintaan.
- **Apify**: berbayar sesuai pemakaian dan hanya berjalan jika dipilih manual. `APIFY_TOKEN` tidak dipakai oleh mode Otomatis.
- **Server sendiri/Instagrapi**: perlu service dan key yang kamu kelola; hanya berjalan jika dipilih manual.
- **Snapgram**: viewer tertanam; bukan hasil kartu native Roti.
- StoriesIG/AnonyIG belum diaktifkan karena memerlukan otorisasi/API provider. Tidak ada layanan gratis tanpa batas yang dapat menjamin profil, Story, dan Sorotan semua akun.

## Menu Instagram yang diperbarui

- **Profil** membuka Snapgram Profile Viewer di area hasil Roti.
- **Story** membuka Snapgram Story Viewer di area hasil Roti.
- **Sorotan** adalah menu baru yang membuka Snapgram Highlights Viewer di area hasil Roti.

Ketiga menu memakai kolom pencarian utama Roti dan tidak menampilkan halaman pembungkus KBK. File `public/ig-story-engine.js` membentuk alamat viewer. TikTok, Download, dan Pantau tetap menggunakan alur sebelumnya.

## Perlu diketahui

Paket ini telah lolos pemeriksaan sintaks dan tes otomatis lokal. Pengujian lokal tidak dapat membuktikan bahwa Snapgram mengizinkan iframe dari domain Netlify kamu. Jika Snapgram menolak iframe, tombol cadangan membuka halaman sumber di tab baru. Roti tidak bisa memaksa browser mengabaikan kebijakan penyematan lintas-domain.

Parameter `?username=` mengikuti pola HTML KBK untuk Story. Pengisian otomatis pada halaman Profil dan Sorotan perlu diuji setelah deployment; jika parameter diabaikan oleh halaman penyedia, masukkan username di kolom Snapgram yang muncul di panel.

Hanya konten publik yang tersedia. Paket tidak membuka akun privat atau Close Friends, tidak memutar proxy untuk menghindari pembatasan, dan tidak menjanjikan Story yang sudah kedaluwarsa.

## Tes backend

Buka `https://DOMAIN-WEB-KAMU/.netlify/functions/api?a=ping`. Pastikan respons JSON menampilkan `ok: true` dan `env.YTDLP: true`. Jalur viewer Snapgram sendiri tidak membutuhkan API token tambahan.
