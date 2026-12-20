# Pencarian Instagram — Ultimate Profile Hunter

## Cara kerja

Pencarian Instagram Profil, Story, dan Sorotan di Roti menggunakan satu mesin bernama **Ultimate Profile Hunter**. Tidak ada dropdown atau pilihan mesin pencarian.

Setelah username divalidasi, Roti membuat empat kartu tautan:

1. **Profil Instagram langsung** — `https://www.instagram.com/{username}/`
2. **ExpertSaver** — `https://expertsaver.net/id/stories/{username}`
3. **SnapSave** — `https://snapsave.app/en/instagram-stories/download.php?username={username}`
4. **StorySaver** — `https://storysaver.net/profile/{username}`

Tautan tampil di dalam hasil Roti. Ketika dipilih, halaman layanan dibuka pada tab baru. Username sudah disertakan di URL yang mendukung pola tersebut.

## Batas penting

HTML sumber tidak mengambil data dari layanan tersebut. Ia hanya menyiapkan empat link. Karena itu Roti tidak dapat menjanjikan semua link akan berfungsi, menampilkan konten pihak ketiga sebagai kartu native, atau melewati Cloudflare. Situs tujuan mungkin meminta username diketik ulang, mengubah format URL, membatasi permintaan, atau tidak tersedia. Hanya konten yang dapat diakses secara publik yang akan terlihat; akun privat dan Close Friends tidak dibuka.

## Yang tetap dipertahankan

- Download video/foto/MP3 di Roti tetap memakai alur yang sudah ada.
- Profil, postingan, dan unduhan TikTok tetap berjalan seperti sebelumnya.
- Pemantauan akun yang sudah ada tetap dipertahankan.
- Pilihan mesin pencarian Instagram lama sudah dihapus dari antarmuka.

## Cara uji

1. Buka Roti, pilih **Instagram** lalu **Profil**, **Story**, atau **Sorotan**.
2. Masukkan username biasa atau link profil Instagram.
3. Pastikan empat kartu hasil muncul di halaman Roti.
4. Pilih salah satu tombol **Buka layanan**. Situs tujuan terbuka dengan username pada URL.
5. Ulangi dengan username yang memiliki titik atau garis bawah.
