# Upload dan aktifkan Roti Manis + Scramjet otomatis

1. Ekstrak ZIP dan upload seluruh isi folder ke root repository GitHub (jangan hanya folder `public`).
2. Commit/push ke branch yang terhubung ke Netlify.
3. Render → Blueprints → New Blueprint Instance → pilih repository yang sama. Deploy service `roti-manis-scramjet` dan service Instagram fallback jika memang diperlukan.
4. Cek `https://roti-manis-scramjet.onrender.com/health`; harus menghasilkan JSON `ok: true`.
5. Jika Render memberi hostname berbeda, ubah `SCRAMJET_SERVICE_URL` di `public/index.html` menjadi `https://HOST-RENDER-AKTUAL/?embed=1`, lalu commit lagi.
6. Netlify harus membangun dari root repository dengan Node 22, command `npm run build`, publish `public`, Functions `netlify/functions`.
7. Deploy ulang Netlify. Buka Roti → Instagram → Profil / Story / Sorotan. Masukkan username dan tekan Cari sekali.

Scramjet akan mencoba seluruh 20 sumber secara berurutan dan memperlihatkan progress serta halaman yang sedang dikunjungi di dalam Roti. Provider yang meminta login/CAPTCHA, menolak proxy, atau tidak memiliki formulir pencarian yang bisa dikenali akan dilewati. Hasil kosong tidak berarti akun pasti tidak ada.

Tidak perlu memasukkan API key untuk mode Scramjet. API token AnonyIG yang lama bersifat opsional dan hanya untuk integrasi API JSON tambahan. Jangan masukkan password Instagram, OTP, cookie, atau sesi akun.
