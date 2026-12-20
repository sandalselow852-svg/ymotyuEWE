# Mesin pencarian Instagram Roti Manis

## Cara kerja Roti Cerdas

Pilihan default **Roti Cerdas — otomatis, sumber publik gratis** menggunakan urutan sumber yang memang terhubung:

1. **Profil:** Instagram web public → Bibliogram → yt-dlp best-effort jika sumber sebelumnya belum mengembalikan postingan.
2. **Story:** yt-dlp best-effort. Jika gagal, Roti menawarkan Snapgram Story Viewer di panel.
3. **Sorotan:** data native perlu provider yang sudah dikonfigurasi secara eksplisit. Jika belum tersedia, pengguna dapat mencoba Snapgram Highlights Viewer di panel.

Roti menampilkan sumber data yang berhasil mengembalikan hasil. Bila Instagram memberikan HTTP 429, percobaan lanjutan dihentikan sementara untuk menghindari permintaan berulang ke endpoint yang sedang membatasi.

## Situs-situs yang disebut

- **AnonyIG (`anonyig.com`)**: viewer web untuk konten publik; MCP menyediakan profil, post, Story, dan Highlights. Koneksi MCP memerlukan sign-in/OAuth dan kuota awal 50 request gratis. Belum disambungkan ke Roti.
- **StoriesIG (`storiesig.info`)**: MCP menyediakan profil, post/carousel, Story, dan Highlights. Memerlukan OAuth dan kuota awal 50 request gratis; REST API mengarahkan integrator untuk menghubungi penyedia. Belum disambungkan.
- **FastDL (`fastdl.app`)**: halaman API mencantumkan profil, video/foto post, Highlight, dan Story, tetapi akses integrator perlu diminta kepada penyedia. Belum disambungkan.
- **Snapgram (`snapgram.io`)**: dapat dimuat sebagai viewer di panel Roti, tetapi bukan hasil data native. Roti tidak dapat membaca isi iframe lintas-domain.
- **IGExport (`igexport.com`)**: tidak digunakan sebagai scraper otomatis karena Terms of Service melarang automated scraping/bulk dan mengakali batas layanan.
- **Belum ditemukan kontrak API publik yang cukup untuk integrasi native:** `insta-stories-viewer.com`, `iqsaved.com`, `pathsocial.com`, `anonyviewer.com`, `storiesig.com`, `imginn.com`, `dolphinradar.com`, `anonystoryviewer.com`, `anonystory.com`, `anonyig.io`, `insnoop.com`, `inviziogram.com`, dan `anonstories.org`.

## Kenapa tidak semua situs bisa berjalan tersembunyi

Website viewer dengan formulir input bukan otomatis API. Mengatur `iframe.src` hanya memuat halaman; browser tidak mengizinkan JavaScript Roti membaca hasil halaman dari domain lain atau menekan tombol formulir lintas-domain tanpa dukungan penyedia seperti API atau `postMessage`. Mengambil alih halaman web sebagai browser tersembunyi juga tidak menjamin hasilnya bisa diekstrak, stabil, atau diizinkan penyedia.

Karena itu Roti tidak mengirim username ke 18 situs sekaligus, tidak scraping otomatis situs yang melarangnya, tidak menggunakan rotasi IP/cookie, dan tidak mengarang hasil saat sumber gagal. Untuk menyambungkan API/MCP pihak ketiga secara native dibutuhkan alur autentikasi resmi dan format respons API yang didukung penyedia.

## Tes setelah deployment

1. Buka Roti Manis dan pilih **Instagram → Profil**.
2. Pastikan dropdown **Mesin pencarian Instagram** memilih **Roti Cerdas — otomatis**.
3. Masukkan username akun publik dan tekan **Cari**. Bila data berhasil, periksa label sumber data.
4. Uji **Story** dan **Sorotan**. Bila tidak tersedia dari engine native, gunakan tombol Snapgram yang muncul di area hasil.
5. Uji juga dari domain Netlify yang live. Tes lokal tidak menjamin provider menerima semua username.

Hanya konten publik yang dapat diakses. Akun privat, Close Friends, konten yang dihapus/kedaluwarsa, atau konten yang tidak tersedia dari sumber tidak dapat dijanjikan muncul.
