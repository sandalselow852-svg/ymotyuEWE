# Ringkasan perbaikan pencarian Instagram

- Memperbaiki penyebab utama: UI tidak lagi memanggil fungsi Hunter yang hanya membuat empat tautan eksternal.
- Instagram → Profil sekarang memanggil `profileData()` dan `showProfile()` dari respons backend Roti.
- Instagram → Story memanggil endpoint `story` dan merender foto/video yang dikembalikan ke halaman Roti.
- Instagram → Sorotan memanggil endpoint `highlights`; jika sumber native belum dikonfigurasi, pesan kegagalan ditampilkan secara jelas.
- Dropdown pilihan mesin tetap tidak ditampilkan.
- Status berhasil tidak ditampilkan sebelum backend memberikan data.
- Jika Instagram membatasi server atau semua sumber gagal, tidak ada profil/statistik palsu.
- Fitur TikTok, download, dan viewer carousel tetap dipertahankan.

Pemeriksaan lokal: `npm run check` lulus dan `npm test` lulus. Deployment Netlify dan ketersediaan Instagram live belum diuji.
