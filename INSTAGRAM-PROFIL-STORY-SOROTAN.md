# Integrasi Instagram Roti Manis

## Yang berubah

Menu Instagram di halaman utama Roti Manis sekarang memiliki tiga penampil terpisah:

- **Profil** → `https://www.snapgram.io/id/instagram-profile-viewer/`
- **Story** → `https://www.snapgram.io/id/anonymous-instagram-story-viewer/`
- **Sorotan** → `https://www.snapgram.io/id/instagram-highlights-viewer/`

Roti mengirim username yang sudah divalidasi sebagai parameter `?username=` dan memuat halaman penampil di dalam panel hasil Roti. Halaman pembungkus KBK tidak ditampilkan. Pada mode Profil, Snapgram menyatakan bahwa halaman profilnya juga menampilkan data profil publik, posting, Story, dan Sorotan.

## Batas teknis yang tidak boleh disamarkan

1. Konten penampil berasal dari Snapgram, bukan data yang diambil dan disimpan oleh Roti.
2. Browser menerapkan pembatasan lintas-domain. Roti tidak dapat membaca, mengubah, atau menyusun ulang hasil dari dalam iframe Snapgram menjadi kartu native Roti kecuali Snapgram menyediakan API atau `postMessage` resmi.
3. Bila Snapgram menolak penyematan iframe melalui kebijakan keamanan, browser tidak dapat memaksa halaman itu tampil di panel. Tombol cadangan membuka sumber yang sama di tab baru.
4. Parameter `?username=` mengikuti pola yang dipakai file HTML KBK. Pola ini diketahui dari file Story KBK; untuk halaman Profil dan Sorotan, perilaku pengisian otomatis perlu dikonfirmasi melalui pengujian langsung setelah deployment. Jika Snapgram tidak membaca parameter itu pada salah satu halaman, username dapat dimasukkan di kolom pencarian yang tampil di dalam panel.
5. Hanya konten publik yang dapat ditampilkan. Akun privat, Close Friends, konten yang dihapus/kedaluwarsa, atau konten yang tidak dapat diakses penyedia tidak dijanjikan tersedia.
6. Tidak ada proxy bergilir, rotasi IP, pemutaran cookie, atau retry agresif untuk menghindari pembatasan Instagram. Cara tersebut bukan perbaikan yang stabil dan dapat membuat layanan ditolak.

## Tes setelah deployment

1. Buka Roti Manis dan pilih **Instagram**.
2. Pilih **Profil**, masukkan username akun publik, lalu tekan **Cari**.
3. Ulangi pada **Story** dan **Sorotan**.
4. Pastikan isi Snapgram muncul di panel hasil. Bila ada pesan yang melarang penyematan atau panel kosong, gunakan tombol cadangan pada panel. Itu berarti kebijakan Snapgram/browser tidak mengizinkan iframe; tidak ada perubahan JavaScript di Roti yang dapat menghapus larangan tersebut.

## Untuk hasil native di dalam Roti

Agar Roti sendiri yang menampilkan kartu profil, daftar Story, dan album Sorotan tanpa antarmuka Snapgram, diperlukan API resmi/berlisensi dari Meta atau penyedia yang secara eksplisit memberi akses integrasi. Token/izin penyedia harus dipasang sebagai environment variable server-side di Netlify/layanan backend dan tidak boleh ditaruh di HTML publik.
