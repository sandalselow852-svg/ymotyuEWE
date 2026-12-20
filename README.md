## Integrasi penampil Instagram di Roti Manis

Menu Instagram menyediakan penampil **Profil**, **Story**, dan **Sorotan** di area hasil Roti Manis menggunakan halaman penampil Snapgram yang terpisah. Detail rute, pengujian setelah deployment, serta batas lintas-domain ada di [`INSTAGRAM-PROFIL-STORY-SOROTAN.md`](./INSTAGRAM-PROFIL-STORY-SOROTAN.md). Fitur ini menampilkan halaman penyedia di dalam Roti bila Snapgram mengizinkan iframe; Roti tidak mengklaim mengambil data lintas-domain atau mengakali batas Instagram.

**Catatan:** Fitur TikTok LIVE telah dihapus sepenuhnya. Roti Manis kini fokus pada downloader, profil, Story, dan Pantau.

# Roti Manis — versi perbaikan deploy dan layanan

## 0. Integrasi Profil, Story, dan Sorotan Instagram

File `KBK-Instagram-Story-Viewer.html` diperiksa. File itu menggunakan sebuah iframe ke Snapgram dengan parameter `?username=...`; ia tidak membawa API/extractor yang dapat mengubah respons Snapgram menjadi JSON.

Pada versi ini, menu Instagram Roti memiliki tiga penampil terpisah: **Profil** (`/id/instagram-profile-viewer/`), **Story** (`/id/anonymous-instagram-story-viewer/`), dan **Sorotan** (`/id/instagram-highlights-viewer/`). Semua memakai kolom pencarian utama Roti dan memuat penampil Snapgram di dalam area hasil. Halaman pembungkus KBK tidak ditampilkan.

Karena Snapgram dimuat dari domain lain, JavaScript Roti tidak dapat membaca isi iframe lintas-domain atau mengubah hasilnya menjadi kartu native. Jika Snapgram melarang iframe, tombol cadangan membuka sumber di tab baru. Parameter `?username=` diketahui dari HTML KBK untuk Story; perilakunya pada halaman Profil dan Sorotan perlu diuji setelah deployment. Tidak ada rotasi proxy, cookie bergilir, atau pengulangan permintaan untuk menghindari pembatasan Instagram.

Hanya konten publik yang dapat diakses. Penampil Snapgram dan ketersediaannya ditentukan oleh penyedia. Untuk hasil native di dalam Roti, perlu API resmi/berlisensi beserta otorisasi yang sesuai. Token tidak boleh dimasukkan ke source code atau di-commit ke GitHub. Lihat `INSTAGRAM-PROFIL-STORY-SOROTAN.md`.

Paket ini mempertahankan UI, warna, susunan halaman, tombol, dan alur menu Roti Manis. Perubahan Instagram yang tampak adalah menghubungkan menu Story Roti ke viewer Snapgram yang digunakan HTML KBK, tanpa menampilkan halaman KBK sebagai halaman tersendiri.

## 1. Struktur proyek

```text
roti-manis/
├── public/
│   ├── index.html                 # halaman web utama
│   └── ig-story-engine.js         # adapter pencarian Story internal (tanpa UI KBK)
├── netlify/
│   └── functions/
│       ├── api.js                 # backend API
│       ├── ytdlp.js               # adapter mesin open-source yt-dlp
│       └── vendor/                # binary diunduh otomatis saat build
├── scripts/
│   ├── install-ytdlp.mjs          # download + verifikasi checksum dari GitHub
│   ├── test-ytdlp.mjs             # tes adapter dan Netlify Function
│   └── test-ig-engine.mjs         # tes adapter pencarian Instagram internal
├── instagrapi-service/            # adapter Instagram + TikTok Story (Docker/Python)
├── render.yaml                    # deploy otomatis dua service pendamping
├── netlify.toml                   # konfigurasi build Netlify
├── package.json
└── README.md
```

**Penting:** Netlify harus menerima seluruh isi proyek di atas. Jangan hanya mengunggah `public/` atau `index.html`, karena fungsi server berada di `netlify/functions/api.js`.

## 2. Deploy dari GitHub ke Netlify

1. Ekstrak ZIP ini di komputer.
2. Buka repository GitHub yang terhubung ke situs Netlify.
3. Unggah/ganti file dan folder proyek ke **root repository**. Pastikan `netlify.toml`, `package.json`, `public/`, dan `netlify/` berada langsung di root, bukan tersarang di folder `Roti_Manis.../`.
4. Commit dan push perubahan ke branch yang dipakai Netlify.
5. Di Netlify → **Site configuration → Build & deploy → Build settings**, pastikan Base directory kosong (root repository). Biarkan konfigurasi dari `netlify.toml`: Build command `npm run build`, Publish directory `public`, Functions directory `netlify/functions`, Node.js 22.
6. Jalankan deploy baru. Netlify akan mengunduh mesin yt-dlp resmi dari GitHub saat build, memverifikasi SHA-256, lalu memasukkannya ke dalam Netlify Function. Kamu tidak perlu mengunggah binary 39,5 MB secara manual.

Alternatif dari komputer yang sudah memasang Node.js 22 atau lebih baru:

```bash
npx netlify-cli login
npx netlify-cli link
npx netlify-cli deploy --prod
```

Jalankan perintah dari root folder proyek ini. Deploy drag-and-drop biasa tidak menjalankan Netlify Functions, sehingga tidak cukup untuk website ini.

## 3. Tes apakah backend sudah terpasang

Setelah deploy, buka:

```text
https://roti-manis.netlify.app/.netlify/functions/api?a=ping
```

Backend yang benar akan mengembalikan JSON dengan versi:

```json
{
  "ok": true,
  "versi": "2026-12-21n-instagram-internal-engine-pool",
  "ig_service_url": "",
  "env": {
    "YTDLP": true,
    "COBALT_API_URL": false,
    "APIFY_TOKEN": false,
    "INSTAGRAPI": false,
    "TIKTOK_STORY_FALLBACK": false,
    "MEDIA_CDN_ALLOWLIST": 50
  }
}
```

Nilai `true/false` menunjukkan apakah mesin/variabel tersedia di server; nilai rahasia token tidak pernah dikirim ke browser. Jika yang tampil HTML Netlify/404, fungsi belum ikut ter-deploy atau Base directory/struktur repository salah.

## 4. Mesin open-source Instagram + TikTok (sudah ditanam di backend)

Mesin utama yang dipakai adalah [yt-dlp](https://github.com/yt-dlp/yt-dlp), proyek open-source GitHub dengan extractor TikTok dan Instagram. Daftar upstream mencantumkan TikTok, `tiktok:user`, Instagram, dan Instagram Story; upstream juga mengingatkan bahwa daftar situs bukan jaminan semua tautan selalu berhasil. Extractor `instagram:user` saat ini ditandai **Currently broken**, jadi fitur Profil Instagram tetap memakai jalur Instagram/Bibliogram/Apify terpisah.

Cara pemasangan dibuat otomatis:

1. Saat Netlify membangun repository, `npm run build` menjalankan `scripts/install-ytdlp.mjs`.
2. Script mengunduh binary Linux x64 dari rilis resmi GitHub `yt-dlp 2026.12.12`.
3. Script memeriksa SHA-256 dan menjalankan `--version`; build berhenti jika unduhan/checksum tidak valid.
4. `netlify.toml` memasukkan binary tersebut hanya ke dalam paket server-side Function, tidak ke folder publik/browser.
5. `netlify/functions/ytdlp.js` memanggil binary melalui `child_process` tanpa shell, membatasi waktu, dan mengubah metadata hasil menjadi format yang sudah dipahami UI lama.

**Tidak perlu API key** untuk jalur utama berikut:

- **TikTok Download:** video publik, audio jika tersedia, dan foto/slideshow publik. Mesin yt-dlp dicoba lebih dahulu; TikWM menjadi fallback.
- **TikTok Profil:** TikWM menjadi jalur pertama; yt-dlp mencoba daftar video publik jika TikWM gagal.
  Kartu postingan profil menyediakan dua aksi terpisah: **Buka postingan** untuk melihat video/foto carousel di dalam Roti, dan **Download** untuk menampilkan pilihan unduhan. Penampil carousel mendukung navigasi antar-media serta unduhan per foto/video; tombol Buka postingan tidak mengarah keluar ke situs TikTok.
  Kartu postingan di profil menyediakan dua aksi terpisah: **Buka postingan** untuk menampilkan video/foto carousel di dalam Roti, dan **Download** untuk menampilkan file yang tersedia. Penampil carousel mendukung navigasi antar-media serta unduhan per foto/video; tombol Buka postingan tidak mengarah keluar ke situs TikTok.
- **Instagram Download:** post, Reel, dan carousel publik. yt-dlp dicoba lebih dahulu, kemudian backend Instagram lama dan fallback lain.
- **Lainnya:** yt-dlp diaktifkan untuk domain publik yang diizinkan seperti YouTube, Facebook, Vimeo, Dailymotion, Reddit, Twitch, SoundCloud, Mixcloud, Bandcamp, Bilibili, Rumble, Odysee, Archive.org, Tumblr, Flickr, Imgur, Giphy, Kick, Likee, Kwai, Weibo, MediaFire, TED, dan Loom. CDN media yang dikembalikan extractor juga diperiksa melalui allowlist sebelum dipakai tombol Download.

Rilis yang dipin: `2026.12.12` · asset: `yt-dlp_linux` · SHA-256: `57fb976d662123be366065e364f0f4a8924007c2988c7b1ca3b309201333cc7a`. Lisensi upstream: Unlicense; release PyInstaller juga memuat komponen dengan lisensi lain, lihat pemberitahuan lisensi upstream dan `YTDLP-OPEN-SOURCE-NOTICE.md`.

**Batas yang perlu dipahami:** ini bukan API resmi Instagram/TikTok. Instagram/TikTok dapat meminta login, membatasi IP Netlify, mengubah halaman, menurunkan URL media, atau menolak akun privat. Download bisa gagal untuk konten privat, terhapus, age-gated, region-locked, atau yang hanya bisa diakses setelah login. Jika build tidak dapat mengunduh binary dari GitHub, build log akan menunjukkan error dan perlu diulang ketika GitHub dapat diakses.

## 5. Integrasi Story Instagram dari halaman utama Roti

Kolom Cari Roti menerima username (`@nama`), link profil, atau link Story Instagram yang memuat username. Pada menu **Instagram → Story**, adapter menormalkan input kemudian membentuk URL viewer Snapgram dengan query `?username=...`, sama seperti fungsi pada HTML KBK. URL tersebut dimuat dalam iframe di dalam halaman Roti Manis. File HTML KBK tidak perlu diunggah dan UI KBK tidak akan tampil.

Ini adalah embed halaman web, bukan integrasi API. JavaScript Roti tidak dapat membaca hasil iframe lintas-domain, jadi viewer pihak ketiga yang menampilkan kontennya. Bila halaman tidak muncul, periksa tombol cadangan untuk membuka viewer langsung. Keberhasilan tetap bergantung pada Snapgram, parameter query yang mereka dukung, dan kebijakan Instagram.

## 6. Fitur yang masih memiliki dependensi eksternal

- **Story Instagram:** menu Story memuat halaman penampil Snapgram yang sama dengan tujuan iframe pada HTML KBK, langsung di area hasil Roti Manis. Halaman pembungkus KBK tidak ditampilkan. Ini adalah embed pihak ketiga, bukan API yang mengembalikan item Story ke komponen Roti.
- **Profil Instagram:** mode otomatis mencoba endpoint publik dan Bibliogram. Apify/server eksternal tidak dipanggil otomatis; pilih provider tersebut secara manual bila memang ingin menggunakannya.
- **Story TikTok:** TikWM dicoba lebih dahulu; jika kosong, service pendamping Render menjalankan `tt-dlp` open-source. Link Story langsung juga didukung. Pencarian Story aktif berdasarkan username mungkin memerlukan cookie TikTok yang sah (`TIKTOK_COOKIES_B64`); Story yang sudah kedaluwarsa tidak dapat dipulihkan.
- **X/Twitter dan Pinterest:** pengambilan media publik melalui endpoint yang ada, tergantung perubahan platform.
- **Pantau:** menyimpan daftar akun di browser pengguna (`localStorage`) dan membandingkan data publik ketika tombol Cek digunakan.

Sumber tidak resmi dapat berubah, membatasi IP, atau memutus endpoint tanpa pemberitahuan. Karena itu tidak ada implementasi downloader publik yang dapat menjamin setiap tautan selalu tersedia.

## 7. Instagram tanpa token/cookie tambahan

Untuk penggunaan dasar, cukup unggah seluruh isi ZIP ke root repository GitHub yang sudah terhubung ke Netlify. Tidak perlu membuat akun Apify, memasukkan token, mengatur cookie/password, atau membuat service Render.

Urutan otomatis:
1. Post/Reel: yt-dlp bawaan dicoba lebih dahulu, lalu jalur publik Instagram yang sudah ada.
2. Jika ekstraksi media ditolak, backend mencoba Meta Instagram oEmbed resmi tanpa access token untuk menampilkan pratinjau postingan publik.
3. Jika data profil tidak bisa dibaca otomatis, menu Profil menampilkan status di dalam Roti Manis tanpa mengarang statistik.
4. Menu Story Instagram memakai URL `https://www.snapgram.io/id/anonymous-instagram-story-viewer/?username=...` yang dibentuk oleh `public/ig-story-engine.js`, lalu menampilkannya dalam iframe di hasil Roti. Menu Story TikTok tetap memakai backend.

**Batas penting:** oEmbed menampilkan konten, bukan memberikan URL file asli untuk unduhan. Untuk Story, konten berasal dari halaman Snapgram yang disematkan. Roti tidak dapat membaca DOM/data di dalam iframe lintas-domain, sehingga hasilnya ditampilkan oleh viewer tersebut, bukan diubah menjadi kartu Story native atau diproses sebagai file oleh backend Roti. Bila Snapgram menolak iframe, mengubah parameter `username`, atau membatasi permintaan, embed dapat gagal; tombol cadangan membuka viewer langsung. Tidak ada rotasi proxy, pergantian IP otomatis, atau percobaan ulang untuk menghindari batas 429.

Meta mengumumkan akses oEmbed tanpa token untuk Instagram/Facebook/Threads pada 15 Juni 2026, dengan batas 1.000 permintaan per endpoint per jam: https://developers.facebook.com/docs/graph-api/reference/instagram-oembed/.

## 8. Fallback tambahan (opsional)

Paket ini masih menyimpan integrasi Apify lama sebagai opsi backend untuk profil, post/Reel, dan endpoint Story bila dipanggil langsung. Alur Story Instagram pada antarmuka utama Roti saat ini memakai iframe Snapgram, bukan Actor Apify. Ini tidak wajib untuk deploy dasar GitHub-only; periksa harga dan kuota sebelum memakai layanan berbayar. Token hanya berada di backend:

- **Profil Instagram:** fallback untuk profil publik saat jalur tanpa token dibatasi.
- **Story Instagram:** tersedia sebagai opsi backend lama, tetapi tidak digunakan oleh tombol Story pada antarmuka ini.
- **Download post/Reel/carousel:** dapat dipakai sebagai fallback jika jalur yt-dlp dan endpoint bawaan diblokir.

Langkah pemasangan:

1. Buat akun di [Apify](https://apify.com/) dan ambil Personal API token dari Settings → API & Integrations.
2. Netlify → Site configuration → Environment variables → Add a variable.
3. Tambahkan key `APIFY_TOKEN` dan masukkan token sebagai value. Pastikan variable tersedia untuk Functions/runtime.
4. Trigger deploy ulang.
5. Buka endpoint `?a=ping` dan periksa `env.APIFY_TOKEN` menjadi `true`.

Actor yang dipakai:
- Story: `coregent/instagram-stories-highlights-scraper`.
- Profil dan post/Reel: `apify/instagram-scraper`.

**Biaya dan batas:** Actor Story mengenakan biaya berdasarkan akun dan Story yang berhasil dikumpulkan; periksa harga serta kuota terbaru pada halaman Actor sebelum digunakan. Konten privat, Close Friends, dan Story akun yang tidak dapat diakses tidak akan terbuka. Story aktif umumnya hanya tersedia selama 24 jam. URL file yang diberikan Instagram dapat kedaluwarsa, jadi unduh segera. Actor Story: https://apify.com/coregent/instagram-stories-highlights-scraper . Actor profil/media: https://apify.com/apify/instagram-scraper .

Catatan: jalur Apify/Instagrapi lama masih tersedia sebagai kode backend opsional, tetapi alur antarmuka Story Instagram yang aktif pada versi ini memakai iframe Snapgram sesuai pola HTML KBK. Agar hasil menjadi kartu native di Roti atau dapat diproses oleh backend, Snapgram harus menyediakan API resmi/kontrak integrasi yang terdokumentasi; iframe saja tidak cukup.

## 9. Aktifkan link platform lain (YouTube/Facebook/dll.)

Tab **Lainnya** membutuhkan server Cobalt yang kamu kelola atau layanan yang memang memberi izin penggunaan API. Tambahkan di Netlify:

- `COBALT_API_URL` = URL endpoint instance Cobalt milikmu/yang mengizinkan penggunaan.
- `COBALT_API_KEY` = opsional, jika instance tersebut meminta API key.

Jangan asal memakai endpoint API publik yang tidak memberi izin penggunaan. Dokumentasi Cobalt menjelaskan bahwa layanan API yang mereka host dilindungi dan bukan endpoint publik bebas untuk dipakai aplikasi pihak ketiga. Pilihan yang lebih tepat adalah deploy instance sendiri atau gunakan provider yang memberi izin dan kredensial API. Dokumentasi: https://github.com/imputnet/cobalt .




   ```bash
   npm install
   npm start
   ```

   Atau gunakan Dockerfile yang tersedia di folder tersebut.
6. Deploy ulang situs Netlify.


- `PORT`: port server, default `8787`.
- `MAX_ACTIVE_STREAMS`, `MAX_TOTAL_CLIENTS`, `MAX_CLIENTS_PER_STREAM`: batas kapasitas.


Dokumentasi konektor: https://ttlc.docs.isaackogan.com/ .



Paket ini sekarang menyertakan `render.yaml`. File tersebut membuat dua service dari repository yang sama:

- `roti-manis-instagram-service`: Docker + Instagrapi/Instaloader untuk fallback Instagram Profile, Download, dan Story, serta tt-dlp untuk fallback Story TikTok.

Langkah satu kali:

2. Buka [Render Blueprints](https://dashboard.render.com/blueprints), pilih **New Blueprint Instance**, lalu hubungkan repository GitHub yang sama.
3. Render membaca `render.yaml`; periksa dua service yang akan dibuat, lalu pilih **Apply/Deploy**.
4. Setelah service siap, buka masing-masing service dan salin URL HTTPS-nya.
5. Pada Netlify → Environment variables, tambahkan:
   - `INSTAGRAPI_API_URL` = URL `roti-manis-instagram-service`.
   - `INSTAGRAPI_API_KEY` = nilai `SERVICE_API_KEY` yang dibuat otomatis oleh Render untuk service Instagram.
6. Trigger deploy Netlify sekali. Sesudah itu, commit GitHub berikutnya akan memperbarui kedua service Render dan website Netlify.

**Instagram tanpa akun:** service mencoba mode publik anonim terlebih dahulu, jadi `IG_USERNAME` dan `IG_PASSWORD` tidak wajib untuk postingan publik. Namun Story Instagram melalui Instaloader memerlukan sesi login. Bila ingin mengaktifkannya, siapkan akun layanan yang kamu kendalikan, masukkan `IG_USERNAME` dan `IG_PASSWORD`, atau `INSTALOADER_SESSION_B64` (Base64 file sesi Instaloader) pada service Render. Akun tersebut hanya boleh mengakses konten yang memang dapat dilihat akun itu. Jangan gunakan password akun utama; pahami risiko verifikasi dan pembatasan Instagram.

**TikTok Story:** service juga menyertakan fallback `tt-dlp`. Username Story aktif bisa memerlukan cookie login TikTok. Variabel opsional `TIKTOK_COOKIES_B64` menerima Base64 file cookie format Netscape. Tanpa cookie, fallback ini tetap mencoba akses publik; bila TikTok menolaknya, viewer eksternal adalah pilihan terakhir. Tautan Story langsung juga dapat ditempelkan pada kotak input.

Untuk membuat file cookie Base64, jangan menaruh file asli di GitHub. Encode file secara lokal lalu masukkan hasilnya ke Environment Variables Render. File cookie berisi sesi login; jangan bagikan ke orang lain.

**Penting untuk akun privat/Close Friends:** service tidak melewati pembatasan akses. Story privat hanya terlihat jika akun layanan benar-benar memiliki izin melihatnya. Kode tidak mengakali 2FA atau tantangan keamanan.

### Batas paket gratis Render



## 10. Adapter Instagrapi / Instaloader / tt-dlp

Folder `instagrapi-service/` adalah service Python terpisah, bukan Netlify Function. Saat Render Blueprint diterapkan, service ini menjadi fallback untuk profil dan download Instagram; Instaloader membantu Story bila sesi Instagram yang sah tersedia, sedangkan tt-dlp membantu Story TikTok. Jangan gunakan kredensial akun pribadi utama jika tidak memahami risikonya.

Ikuti `instagrapi-service/README.md`, deploy sebagai service Python, lalu tambahkan di Netlify:

- `INSTAGRAPI_API_URL` = URL dasar service Python.
- `INSTAGRAPI_API_KEY` = key yang sama dengan `SERVICE_API_KEY` pada service Python.

Setelah itu deploy ulang. Instagram tetap dapat meminta verifikasi atau memblokir sesi; fitur ini tidak membuka akun privat yang tidak memiliki izin.

## 11. Pemecahan masalah

| Gejala | Penyebab paling mungkin | Tindakan |
|---|---|---|
| Semua tombol mengatakan backend belum aktif | Deploy statis saja, file `netlify/` tidak ada di root, atau fungsi belum ikut deploy | Periksa endpoint `?a=ping`, Base directory root, dan GitHub deploy |
| `/.netlify/functions/api?a=ping` mengembalikan 404/HTML | Konfigurasi Netlify belum membaca `netlify.toml` atau directory project salah | Pastikan `netlify.toml` berada di root repo dan Functions directory `netlify/functions` |
| TikTok/Instagram video gagal | Platform sedang membatasi IP atau meminta autentikasi | Coba tautan publik lain; cek log Function. `APIFY_TOKEN` hanya fallback, tidak membuka akun privat |
| `env.YTDLP` bernilai `false` | Binary tidak ikut dibundel saat build | Pastikan deploy dari GitHub, root repository benar, Build command `npm run build`, Node 22, dan build log berhasil mengunduh yt-dlp |
| Build gagal mengunduh yt-dlp | Netlify tidak dapat mengakses GitHub atau checksum tidak cocok | Buka Build log. Jangan hapus pemeriksaan checksum; jalankan deploy ulang setelah akses GitHub pulih |
| Instagram 429 / profil tidak tampil | Instagram membatasi IP Netlify | Backend berhenti mengulang endpoint yang sama; post/Reel mencoba oEmbed untuk pratinjau publik, Story mencoba yt-dlp, dan status kegagalan tetap di dalam Roti Manis |
| Viewer Story Instagram kosong/tidak tampil | Snapgram dapat menolak iframe, tidak membaca query `username`, atau mengubah halaman | Coba tombol cadangan untuk membuka viewer langsung; bila viewer juga gagal, sumber pihak ketiga sedang tidak tersedia. Roti tidak memutar proxy untuk menghindari pembatasan |
| Tidak ada Story TikTok | Endpoint TikWM/tt-dlp tidak memperoleh daftar Story aktif atau tt-dlp belum terpasang | Cek `features.tiktok_story_downloader` di `/health`; pastikan akun sedang punya Story aktif; pasang `TIKTOK_COOKIES_B64` dari sesi yang sah; link Story langsung juga bisa ditempel |
| Link YouTube/Facebook belum didukung | `COBALT_API_URL` belum dipasang | Deploy/ gunakan instance Cobalt yang mengizinkan API access |

## 12. Catatan keamanan dan lisensi

- Jangan pernah memasukkan `APIFY_TOKEN`, `COBALT_API_KEY`, `INSTAGRAPI_API_KEY`, password Instagram, atau `SIGN_API_KEY` ke `public/index.html`.
- Jangan commit file `.env`, file session, token, atau password ke GitHub. Gunakan Environment Variables pada host masing-masing.
- Backend download hanya mengizinkan domain media yang dikenali/diizinkan; jangan menghapus validasi domain tersebut karena berisiko membuka SSRF.
- Sebagian logika Bibliogram yang sudah ada merupakan snapshot proyek lama dan hanya fallback best-effort. Lisensi serta pemberitahuan ada di `BIBLIOGRAM-NOTICE.md`.
- UI dipertahankan. File halaman sekarang berada di `public/index.html`; ubah konten developer di file itu bila memang diperlukan.