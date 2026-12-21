# Perbaikan Not Found — Scramjet Instagram Viewer

Pembaruan ini memperbaiki cara service Scramjet menemukan folder UI pada Render:

- `public/` sekarang ditentukan dari lokasi `server.js` (absolute path), bukan dari `process.cwd()`.
- Route `GET /` secara eksplisit mengirim `scramjet-proxy/public/index.html`, termasuk saat URL berisi `?goto=...`.
- Service memeriksa file UI saat mulai. Jika file tidak ikut ter-deploy, proses gagal dengan error yang terlihat di Render logs, bukan diam-diam menjawab 404.
- `/health` mengembalikan JSON dengan `ok: true`, `browser: true`, dan identitas service.
- Route 404 kini menyebut path yang tidak ditemukan dan alamat route utama.

## Cara menerapkan

1. Ekstrak ZIP ini dan unggah **isi folder** ke root repository GitHub yang dipakai Render dan Netlify. Timpa file lama saat diminta.
2. Pastikan `render.yaml` dan folder `scramjet-proxy/` ada di root repository.
3. Di Render Dashboard, buka service `roti-manis-scramjet` lalu pilih **Manual Deploy → Deploy latest commit**. Jika service belum pernah dibuat, buat/deploy Blueprint dari `render.yaml` terlebih dahulu.
4. Salin URL publik yang benar-benar ditampilkan pada halaman service Render. Jangan menganggap hostname bawaan selalu sama jika Render membuat hostname berbeda.
5. Buka `https://URL-RENDER-AKTUAL/health`. Hasil yang diharapkan adalah JSON dengan `"ok":true`.
6. Buka `https://URL-RENDER-AKTUAL/`. Halaman **Browser Scramjet** harus muncul.
7. Di Roti Manis → Instagram → Viewer Scramjet, masukkan URL Render aktual pada kolom **Alamat server Scramjet**, lalu tekan **Simpan server**.
8. Tekan **Muat di sini** pada situs viewer.

## Membaca hasil pemeriksaan

- `/health` menghasilkan 404: alamat bukan service Scramjet yang aktif, Blueprint belum dibuat, atau URL yang disalin salah.
- `/health` menghasilkan `ok: true`, tetapi `/` masih 404: pastikan commit perbaikan sudah ter-deploy pada service yang sama.
- Render menampilkan `Deploy failed` atau service restart terus: buka **Logs** pada service dan periksa error build/start. Kesalahan startup tidak dapat diperbaiki hanya dengan mengganti URL di Roti.
- `/` terbuka tetapi situs viewer gagal dimuat: service browser sudah terjangkau; kemungkinan situs viewer menolak proxy, tidak mendukung iframe, atau membutuhkan domain/CDN yang belum diizinkan.

Scramjet hanya memuat halaman web. Situs pihak ketiga dapat berubah atau berhenti menyediakan fitur. Gunakan untuk konten publik saja; jangan masukkan password, OTP, cookie, atau data login Instagram.
