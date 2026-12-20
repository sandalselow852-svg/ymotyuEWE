# Riset integrasi mesin Instagram pihak ketiga — Roti Manis

Tanggal pemeriksaan: 21 Desember 2026

## Kesimpulan teknis

Daftar yang dikirim pengguna berisi halaman web yang dapat dipakai manusia melalui kolom input dan tombol. Itu tidak otomatis berarti penyedia menerbitkan API yang boleh dipanggil oleh backend Netlify. Pada mayoritas domain di daftar, dokumentasi API publik, skema request, autentikasi, dan izin penggunaan untuk integrasi server-ke-server tidak ditemukan.

Karena itu Roti Manis tidak mengirim username pengguna secara otomatis ke semua situs tersebut dan tidak mengikis halaman, meniru browser, memutar cookie, atau mengakali proteksi anti-bot. Melakukan itu akan rapuh, bisa ditolak oleh penyedia, dan dapat membahayakan privasi/akses. Domain eksternal juga tidak dijalankan sebagai mesin di belakang layar hanya dengan menaruhnya di iframe.

## Penilaian domain

| Domain | Fungsi yang terlihat pada halaman | Jalur integrasi yang ditemukan | Status untuk integrasi Netlify |
|---|---|---|---|
| anonyig.com | Viewer Story publik tanpa login; juga profil dan Highlights | MCP di `https://api-wh.anonyig.com/instagram/mcp`; koneksi pertama perlu sign-in/sign-up penyedia | Bukan GitHub-only; perlu otorisasi penyedia |
| insta-stories-viewer.com | Form pencarian username untuk Story anonim | Tidak ditemukan dokumentasi API publik | Halaman web saja, belum dapat dipanggil sebagai API |
| storiesig.info | Viewer/download profil, post, foto/video, Highlight, Story | REST API tersedia melalui kontak; MCP menggunakan OAuth, trial 50 request lalu paket berbayar | Perlu akses/otorisasi penyedia |
| snapgram.io | Halaman web penampil/download Story, post, foto, Reels, Highlights | HTML KBK memakai iframe ke halaman Snapgram dengan query `username`; tidak ditemukan kontrak API publik untuk mengambil JSON/media dari backend | Halaman web saja; tidak dapat dijadikan mesin tersembunyi yang hasilnya dibaca UI Roti |
| igexport.com | Viewer dan downloader Story/Highlights/Reels/post | Tidak ditemukan API publik untuk integrasi ini; Terms melarang scraping otomatis/bulk dan menghindari batas layanan | Jangan dijadikan target scraper |
| iqsaved.com | Viewer Story dan downloader konten Instagram | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| pathsocial.com | Viewer Story dan Highlights profil publik | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| anonyig.com/instagram-viewer | Fitur lain pada domain AnonyIG | Mengikuti jalur layanan AnonyIG; MCP perlu autentikasi | Perlu otorisasi penyedia |
| anonyviewer.com | Viewer Story/Instagram | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| storiesig.com | Viewer Story, Highlights, Reels, dan post | Tidak ditemukan API publik pada domain ini. Jangan disamakan otomatis dengan storiesig.info | Halaman web saja |
| fastdl.app | Viewer Story berbasis tautan Instagram | Tidak ditemukan API publik pada domain ini | Halaman web saja |
| imginn.com | Situs tidak berhasil diperiksa melalui browser riset pada tanggal pemeriksaan | Tidak dapat diverifikasi | Tidak diintegrasikan |
| dolphinradar.com | Viewer Story publik dan layanan analitik/follow | Tidak ditemukan dokumentasi API publik untuk viewer yang dikirim | Halaman web saja |
| anonystoryviewer.com | Tidak berhasil dimuat pada pemeriksaan | Tidak dapat diverifikasi | Tidak diintegrasikan |
| anonystory.com | Viewer Story publik dan followers | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| anonyig.io | Viewer Story | Tidak ditemukan dokumentasi API publik | Halaman web saja; domain berbeda dari anonyig.com |
| insnoop.com | Viewer Story dan daftar akun populer | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| inviziogram.com | Viewer/download Story, post, Reels, Highlights | Tidak ditemukan dokumentasi API publik | Halaman web saja |
| anonstories.org | Viewer Story publik | Tidak ditemukan dokumentasi API publik | Halaman web saja |

## API yang betul-betul terdokumentasi

1. **AnonyIG MCP** — menyediakan pembacaan profil, post, Reel, Story, Highlights, follower/following, dan komentar. Panduan mengarahkan pengguna untuk mendaftar/masuk ke AnonyIG saat koneksi pertama. Itu tidak bisa diaktifkan hanya dengan upload repository.
2. **StoriesIG.info MCP / REST API** — MCP memakai OAuth; dokumentasi menampilkan 50 permintaan gratis lalu paket berbayar. Halaman REST API meminta calon integrator menghubungi penyedia untuk akses dan informasi.
3. **FastDL Apify Actor** — ada endpoint API terpisah yang menerima bearer token dan dikenakan biaya berdasarkan pemakaian. Ini bukan API tanpa token dari `fastdl.app`.
4. **Meta oEmbed** — tersedia untuk pratinjau/embed post publik tertentu; bukan API Story/profil dan bukan endpoint unduh file media asli.

## Perubahan pada paket Roti Manis versi terbaru

- Menu Instagram **Profil** memuat Snapgram Profile Viewer di panel hasil Roti.
- Menu **Story** memuat Snapgram Story Viewer di panel hasil Roti.
- Menu baru **Sorotan** memuat Snapgram Highlights Viewer di panel hasil Roti.
- Kolom pencarian utama Roti memvalidasi username dan membentuk URL ke halaman penampil yang sesuai.
- Fallback yt-dlp, Instagrapi, Apify, dan Meta oEmbed tetap tersedia untuk fungsi backend yang sudah ada; jalur iframe Snapgram tidak menyulap isi iframe menjadi data API.
- Tidak mengarang data, tidak membuka akun privat/Close Friends, dan tidak menyembunyikan error provider sebagai keberhasilan.

## Batas yang tidak bisa dihilangkan oleh perubahan kode

Tanpa API yang terdokumentasi atau otorisasi/kunci dari penyedia, server Netlify tidak memiliki kontrak teknis yang stabil untuk mengirim username ke situs-situs tersebut dan menerima JSON/media. Upload ke GitHub hanya menyebarkan kode; tidak menciptakan akun penyedia, API token, kuota, atau izin akses. Instagram privat, Close Friends, Story yang sudah kedaluwarsa, atau konten yang tidak tersedia untuk publik tidak bisa dijanjikan dapat diambil.


## Pemeriksaan file KBK dan halaman Snapgram

`KBK-Instagram-Story-Viewer.html` berisi halaman pencarian dan sebuah iframe ke Snapgram. Fungsi `fetchStories()` membentuk URL Snapgram dengan `?username=...` lalu menetapkan `iframe.src`; tidak ada API atau extractor di file KBK. Penelusuran web menemukan halaman Snapgram terpisah untuk Profil, Story, dan Sorotan. Roti sekarang memuat halaman-halaman tersebut secara langsung di dalam panel hasil, menggunakan username dari kolom Roti.

Karena same-origin policy, JavaScript Roti tidak dapat membaca DOM/hasil iframe Snapgram lintas-domain tanpa dukungan eksplisit dari Snapgram, seperti API atau `postMessage`. Jika Snapgram menolak penyematan iframe, browser tidak dapat dipaksa menampilkannya di dalam Roti. Parameter `?username=` telah dipakai oleh HTML KBK untuk Story; pengisian otomatis pada jalur Profil dan Sorotan tetap harus diuji langsung setelah deployment.


## Catatan pilihan provider dan biaya — pembaruan 21 Desember 2026

- Mode `auto` di UI sekarang berarti **gratis/best-effort**: mencoba sumber publik yang ada, tidak memanggil Apify atau service Instagrapi sebagai fallback otomatis. Ini menghindari tagihan provider yang tidak disadari.
- Apify hanya berjalan jika pengguna memilih `Apify API` secara eksplisit dan `APIFY_TOKEN` tersedia di environment server. Tarif actor berubah-ubah; cek halaman harga sebelum menjalankan.
- Instagrapi hanya berjalan jika dipilih eksplisit dan service milik operator telah dikonfigurasi. Biaya Render/hosting dan pengelolaan sesi tetap mungkin berlaku.
- Snapgram tetap pilihan viewer tertanam saja. Hasilnya tidak dapat dibaca Roti dari iframe lintas-domain.
- StoriesIG MCP memerlukan OAuth; sumber yang ditemukan mencantumkan 50 request trial lalu paket berbayar. AnonyIG MCP menawarkan profil, post, Story, Highlights dan data publik, tetapi akses perlu disambungkan/diotorisasi dengan penyedianya. Keduanya tidak dapat dianggap sebagai API gratis tanpa batas.
- FastDL/Apify downloader berorientasi pada URL media; bukan pengganti pencarian profil username secara umum.
- Meta Graph API bukan solusi gratis untuk mencari semua akun publik: dokumentasi menyatakan API berfokus pada akun profesional yang mengotorisasi aplikasi, dengan batasan untuk akun konsumen.

Sumber terkini: [StoriesIG MCP](https://storiesig.info/en/mcp/), [AnonyIG MCP](https://anonyig.com/en/mcp/), [Meta Instagram API overview](https://www.postman.com/meta/instagram/documentation/6yqw8pt/instagram-api).

## Pembaruan integrasi Roti Cerdas — 21 Desember 2026

Roti sekarang menamai jalur otomatis sebagai **Roti Cerdas**. Ini adalah pengatur fallback deterministik, bukan model AI yang mengarang atau membaca isi situs lain:

1. **Profil:** Instagram web public → Bibliogram → yt-dlp (best effort) jika hasil sebelumnya belum menyediakan postingan. Bila Instagram mengirim HTTP 429, Roti menghentikan percobaan lanjutan untuk sementara agar tidak memperpanjang pembatasan.
2. **Story:** mencoba yt-dlp best-effort. Jika tidak berhasil, UI menawarkan Snapgram di panel Roti sebagai viewer tertanam. Isi iframe tetap berasal dari Snapgram dan tidak bisa dibaca sebagai JSON oleh JavaScript Roti.
3. **Sorotan:** hasil native hanya tersedia bila layanan yang dikonfigurasi (misalnya Apify atau service yang dikelola operator) dipilih secara eksplisit. Tidak ada biaya provider yang dipanggil otomatis.

### Pembaruan hasil verifikasi sumber eksternal

- **AnonyIG (`anonyig.com`)**: halaman web mengklaim viewer publik gratis, sedangkan koneksi MCP untuk hasil terstruktur meminta sign-in dan persetujuan OAuth. MCP mendukung profil, post, Reel, Story, dan Highlights; kuota MCP awal yang dipublikasikan adalah 50 request gratis. Viewer web gratis tidak otomatis menjadi REST API untuk backend Roti.
- **StoriesIG.info**: MCP mendukung profil, post/carousel, Story, Highlights, dan link media. Koneksi MCP memakai OAuth dan kuota awal yang dipublikasikan adalah 50 request gratis. REST API mengarahkan integrator untuk menghubungi penyedia; belum ada kontrak request/response publik yang bisa langsung dipasang di Roti.
- **FastDL (`fastdl.app/api`)**: halaman API mengonfirmasi dukungan profil, video/foto post, Highlight, dan Story, tetapi meminta calon integrator menghubungi penyedia untuk mendapatkan akses. Belum ada kredensial/kontrak akses di proyek ini.
- **IGExport (`igexport.com`)**: Terms of Service terbaru yang diperiksa melarang pengumpulan massal, automated scraping, dan mengakali batas layanan. Karena itu situs tersebut tidak dipakai sebagai target scraper Roti.
- **Snapgram (`snapgram.io`)**: dapat ditampilkan di iframe/panel Roti sebagai viewer web. Iframe bukan API; Roti tidak dapat membaca hasil internal iframe lintas-domain tanpa API atau dukungan postMessage dari Snapgram.
- **Situs viewer lain yang dikirim:** `insta-stories-viewer.com`, `iqsaved.com`, `pathsocial.com`, `anonyviewer.com`, `storiesig.com`, `imginn.com`, `dolphinradar.com`, `anonystoryviewer.com`, `anonystory.com`, `anonyig.io`, `insnoop.com`, `inviziogram.com`, dan `anonstories.org`. Dalam pemeriksaan dokumentasi publik yang tersedia, belum ditemukan kontrak API resmi yang cukup untuk mengintegrasikan username → JSON/media ke backend Roti. Situs-situs itu tidak akan diperlakukan sebagai API hanya berdasarkan form HTML.

### Status dan batas integrasi

| Jalur | Status Roti | Keterangan |
|---|---|---|
| Instagram web public | Aktif di mode otomatis | Bisa dibatasi/berubah oleh Instagram |
| Bibliogram | Aktif sebagai fallback | Sumber publik lama; bisa tidak tersedia |
| yt-dlp | Aktif best-effort bila binary terpasang | Tidak menjamin semua profil/Story |
| Snapgram | Viewer tertanam | Hasil tidak menjadi kartu data native |
| AnonyIG MCP | Belum tersambung | Perlu sign-in/OAuth dan integrasi klien MCP |
| StoriesIG MCP/REST | Belum tersambung | MCP OAuth / akses REST dari penyedia |
| FastDL API | Belum tersambung | Perlu akses penyedia |
| Apify | Opsional, hanya dipilih eksplisit | Dapat menimbulkan biaya |
| Instagrapi | Opsional, server milik operator | Perlu URL dan key di Environment Variables |
| IGExport dan viewer web lain | Tidak dijadikan scraper | Tidak ada kontrak API yang sesuai; IGExport melarang scraping otomatis/bulk |

Tidak ada rotasi proxy/IP, pemutaran cookie, peniruan login, atau upaya menghindari rate limit. Konten akun privat dan Close Friends tidak diakses. Hasil hanya ditampilkan bila sumber benar-benar mengembalikan data.
