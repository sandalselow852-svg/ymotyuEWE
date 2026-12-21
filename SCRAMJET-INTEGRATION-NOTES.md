# Catatan Integrasi Scramjet untuk Roti Manis

- Scramjet berjalan sebagai service Render mandiri (`scramjet-proxy/`), bukan sebagai fungsi Netlify.
- UI Roti memanggil service melalui mode Instagram → Viewer Scramjet.
- Default domain: `https://roti-manis-scramjet.onrender.com`; ubah lewat input alamat server jika hostname Render berbeda.
- Proxy mengizinkan HTTPS port 443 saja, host viewer terdaftar, Instagram/CDN, dan memblokir jaringan privat/loopback.
- Scramjet hanya merender situs. Tidak ada ekstraksi HTML lintas-domain ke API Roti.
- Gunakan konten publik dan jangan pernah memasukkan kredensial Instagram ke situs viewer lain.
