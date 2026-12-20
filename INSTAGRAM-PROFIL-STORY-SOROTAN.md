# Pencarian Instagram — hasil native di Roti

## Cara kerja

Pilih Instagram → Profil, Story, atau Sorotan. Setelah username dimasukkan, halaman Roti memanggil backend Netlify (`/.netlify/functions/api`) dan memproses respons JSON. Hasil hanya ditampilkan setelah backend menerima data.

- **Profil:** mencoba Instagram web profile, Bibliogram, lalu yt-dlp. Nama, avatar, bio, statistik, dan postingan berasal dari respons sumber yang berhasil.
- **Story:** memakai yt-dlp best-effort pada mode gratis. Foto/video ditampilkan di halaman Roti jika media berhasil diekstrak.
- **Sorotan:** memerlukan penyedia yang telah dikonfigurasi dan memiliki endpoint Sorotan. Tanpa penyedia tersebut, Roti menampilkan bahwa sumber native belum tersedia.

Tidak ada dropdown pilihan mesin pencarian. Modul Ultimate Profile Hunter yang hanya menyiapkan link eksternal sudah dihapus dari alur UI.

## Batasan

Instagram dapat membatasi IP server, meminta autentikasi, mengubah endpoint, atau tidak menyediakan konten tertentu. Akun privat, Close Friends, dan konten yang telah kedaluwarsa tidak dijanjikan bisa diambil. Roti tidak membuat statistik atau media palsu. Bila semua sumber gagal, Roti menampilkan pesan error yang menjelaskan bahwa data belum diterima.

## Fitur lain

Download Instagram/TikTok, kartu profil TikTok, penampil carousel TikTok, dan pemantauan akun tetap dipertahankan.

## Pengujian

`npm run check` dan `npm test` memeriksa sintaks, jalur pemanggilan API profil/story/sorotan, tampilan hasil native, serta tes fitur TikTok. Tes lokal tidak membuktikan Instagram akan selalu menerima permintaan dari deployment Netlify.
