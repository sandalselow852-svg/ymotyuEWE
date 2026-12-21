# Otomasi Scramjet: cara kerja dan batas

Roti mengontrol browser proxy Scramjet dengan satu tombol Cari. Scramjet memuat tiap viewer, plugin mencari input dan tombol pencarian, mengetik username secara programatis, mengirim formulir, lalu membaca DOM. Hasil terstruktur dikirim ke Roti.

## Deploy

- Deploy Blueprint Render; pastikan `roti-manis-scramjet` dibuat dari folder `scramjet-proxy`.
- Cek `https://roti-manis-scramjet.onrender.com/health`.
- `public/index.html` mengarah ke `https://roti-manis-scramjet.onrender.com/?embed=1`. Ubah konstanta jika hostname Render berbeda.
- Deploy ulang Netlify.

## Batas

- Semua 20 situs dicoba berurutan. Sumber yang tidak punya form yang dikenal, berubah desain, lambat, atau memblokir proxy mungkin gagal.
- CAPTCHA, challenge, login, akun privat, dan Close Friends tidak diakses.
- Tidak ada jaminan provider pihak ketiga gratis, aman, selalu aktif, atau mengizinkan otomasi. Periksa ketentuan masing-masing situs.
- Data mentah viewer bisa mengandung iklan, tautan, atau teks yang keliru. UI hanya memakai username yang cocok dan bukti DOM yang tampak; tetap periksa sumbernya.
- Otomasi ini bukan AI yang melihat layar. Ia menggunakan heuristik DOM untuk mencari input/tombol, mengisi, klik, dan membaca hasil.
