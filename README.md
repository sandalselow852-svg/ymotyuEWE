# Roti Manis — versi perbaikan deploy dan layanan

## Mesin pencarian Instagram — Roti Cerdas

Pilihan default **Roti Cerdas — otomatis, sumber publik gratis** menjalankan mesin yang benar-benar tersambung secara berurutan. Profil mencoba Instagram publik → Bibliogram → yt-dlp best-effort. Story mencoba yt-dlp; jika tidak mendapat data, Roti menawarkan Snapgram sebagai viewer tertanam di panel. Bila Instagram mengirim HTTP 429, mesin menghentikan permintaan lanjutan sementara.

Situs-situs yang dikirim tidak semuanya menyediakan API. AnonyIG MCP dan StoriesIG MCP perlu sign-in/OAuth; FastDL API meminta integrator menghubungi penyedia; IGExport melarang scraping otomatis/bulk pada Terms of Service. Situs yang hanya mempunyai form web tidak otomatis menjadi API. Isi iframe lintas-domain tidak dapat dibaca oleh JavaScript Roti tanpa API atau dukungan `postMessage`. Status lengkap ada di `INSTAGRAM-PROVIDERS-RESEARCH.md`.

Roti tidak mengirim username ke semua situs secara massal, tidak memakai rotasi proxy/cookie, tidak membuat data palsu, dan tidak menjalankan layanan berbayar secara otomatis. Apify hanya berjalan jika dipilih manual. Snapgram adalah viewer halaman, bukan hasil JSON/kartu native.

**Catatan:** Fitur TikTok LIVE telah dihapus sepenuhnya. Roti Manis kini fokus pada downloader, profil, Story, dan Pantau.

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

## 5. Mesin pencarian Instagram dari halaman Roti

Kolom Cari menerima username (`@nama`) atau link profil Instagram. Pilihan default **Roti Cerdas** menjalankan fallback publik yang tersedia di backend. Profil mencoba endpoint publik Instagram; jika datanya belum cukup, Roti mencoba Bibliogram dan kemudian yt-dlp. Bila Instagram memberi HTTP 429, Roti berhenti mengirim permintaan lanjutan sementara.

Story Instagram mencoba yt-dlp best-effort. Jika tidak ada data, tombol **Coba Snapgram di panel Roti** menampilkan halaman viewer di iframe. Sorotan juga memiliki opsi viewer Snapgram di panel apabila hasil native tidak tersedia. Viewer tertanam bukan API: hasilnya tetap berasal dari halaman Snapgram dan tidak dapat dibaca JavaScript Roti sebagai JSON/kartu native karena pembatasan lintas-domain.

Di bagian **Mesin pencarian Instagram** ada daftar status sumber. AnonyIG MCP, StoriesIG MCP, dan FastDL API belum terhubung karena perlu otorisasi/akses dari penyedia. IGExport tidak digunakan sebagai scraper otomatis; ketentuannya melarang automated scraping/bulk. Daftar viewer web lain yang hanya menyediakan formulir tidak otomatis menjadi API.

## 7. Instagram dengan mode otomatis gratis

Untuk penggunaan dasar, unggah isi ZIP ke root repository GitHub yang terhubung ke Netlify. Mode gratis tidak memerlukan token provider.

- **Profil:** Instagram web public → Bibliogram → yt-dlp best-effort jika hasil belum cukup.
- **Story:** yt-dlp best-effort. Bila hasil tidak tersedia, UI menawarkan Snapgram viewer tertanam.
- **Sorotan:** hasil native membutuhkan provider yang dipilih dan dikonfigurasi. Snapgram tersedia sebagai viewer tertanam jika diperlukan.
- **Post/Reel:** yt-dlp dan extractor Instagram yang sudah ada; jika sumber menolak, Meta oEmbed bisa memberi pratinjau publik, bukan file asli.

Jika Instagram memberi 429, profil berhenti setelah respons tersebut agar tidak menambah permintaan ke endpoint yang sedang membatasi. Mode otomatis tidak memanggil Apify/Instagrapi secara diam-diam. Untuk status tiap situs yang kamu berikan, lihat `INSTAGRAM-PROVIDERS-RESEARCH.md`.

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
## Mesin pencarian Instagram — Roti Cerdas

Pilihan **Roti Cerdas** menjalankan sumber publik yang memang sudah terintegrasi secara berurutan. Profil mencoba Instagram publik, Bibliogram, lalu yt-dlp best-effort; Story mencoba yt-dlp, dan bila gagal UI menawarkan Snapgram sebagai viewer tertanam. Roti tidak mengirim username secara otomatis ke semua situs daftar karena banyak dari situs tersebut hanya menyediakan formulir web, bukan API yang dapat mengembalikan data ke fungsi Netlify.

AnonyIG MCP, StoriesIG MCP, dan FastDL API memiliki jalur integrasi terpisah tetapi belum tersambung ke proyek ini: masing-masing memerlukan proses sign-in/OAuth, kuota/akses penyedia, atau kredensial. Apify dan service Instagrapi tetap hanya dijalankan ketika dipilih secara eksplisit. Periksa `INSTAGRAM-PROVIDERS-RESEARCH.md` untuk status tiap sumber dan batas teknisnya.
