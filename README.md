# Roti Manis — versi perbaikan deploy dan layanan

## Pencarian Instagram — hasil native di Roti

Pencarian Instagram di antarmuka utama kembali menggunakan backend Roti. Menu **Instagram → Profil** memanggil endpoint profil dan hanya menampilkan nama, avatar, bio, statistik, serta postingan setelah backend menerima data nyata. Profil tidak dianggap berhasil hanya karena username sudah diketik.

Alur profil publik mencoba endpoint profil publik Instagram. Bila sumber menolak dengan HTTP 429, Roti berhenti mencoba agar tidak memperpanjang pembatasan. Untuk kegagalan lain, Roti mencoba Bibliogram lalu yt-dlp sebagai best-effort. Instagram dapat meminta login atau mengubah endpoint; bila semua sumber gagal Roti menampilkan alasan kegagalan dan tidak membuat data palsu.

Menu **Story** memanggil endpoint Story Roti dan menampilkan media yang benar-benar dikembalikan sumber. Menu **Sorotan** hanya menampilkan media native bila penyedia yang sah dan telah dikonfigurasi mengembalikan data; mode gratis tanpa penyedia tersebut akan menampilkan pesan bahwa sumber native belum tersedia. Tidak ada dropdown pilihan mesin di halaman.

HTML Ultimate Profile Hunter sebelumnya hanya membuat tautan eksternal dan menjadi penyebab profil tidak muncul di Roti. Modul link-only tersebut sudah dilepas dari alur pencarian utama. Download TikTok/Instagram, tampilan TikTok, pemantauan akun, dan fungsi lain tetap dipertahankan.

## 1. Struktur proyek

```text
roti-manis/
├── public/
│   └── index.html                 # halaman web utama
├── netlify/
│   └── functions/
│       ├── api.js                 # backend API
│       ├── ytdlp.js               # adapter mesin open-source yt-dlp
│       └── vendor/                # binary diunduh otomatis saat build
├── scripts/
│   ├── install-ytdlp.mjs          # download + verifikasi checksum dari GitHub
│   ├── test-ytdlp.mjs             # tes adapter dan Netlify Function
│   ├── test-tiktok-profile-ui.mjs # tes tindakan profil/posting TikTok
│   └── test-instagram-native-ui.mjs # tes pencarian Instagram native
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
- **Instagram Download:** post, Reel, dan carousel publik. yt-dlp dicoba lebih dahulu, kemudian backend Instagram lama dan fallback lain.
- **Lainnya:** yt-dlp diaktifkan untuk domain publik yang diizinkan seperti YouTube, Facebook, Vimeo, Dailymotion, Reddit, Twitch, SoundCloud, Mixcloud, Bandcamp, Bilibili, Rumble, Odysee, Archive.org, Tumblr, Flickr, Imgur, Giphy, Kick, Likee, Kwai, Weibo, MediaFire, TED, dan Loom. CDN media yang dikembalikan extractor juga diperiksa melalui allowlist sebelum dipakai tombol Download.

Rilis yang dipin: `2026.12.12` · asset: `yt-dlp_linux` · SHA-256: `57fb976d662123be366065e364f0f4a8924007c2988c7b1ca3b309201333cc7a`. Lisensi upstream: Unlicense; release PyInstaller juga memuat komponen dengan lisensi lain, lihat pemberitahuan lisensi upstream dan `YTDLP-OPEN-SOURCE-NOTICE.md`.

**Batas yang perlu dipahami:** ini bukan API resmi Instagram/TikTok. Instagram/TikTok dapat meminta login, membatasi IP Netlify, mengubah halaman, menurunkan URL media, atau menolak akun privat. Download bisa gagal untuk konten privat, terhapus, age-gated, region-locked, atau yang hanya bisa diakses setelah login. Jika build tidak dapat mengunduh binary dari GitHub, build log akan menunjukkan error dan perlu diulang ketika GitHub dapat diakses.

## 5. Pencarian Instagram native

Pilih Instagram → Profil, Story, atau Sorotan, masukkan username publik, lalu tekan Cari. UI mengirim permintaan ke fungsi backend Roti dan menunggu respons JSON. Hasil profil (avatar, nama, bio, statistik, serta postingan) dan media Story/Sorotan ditampilkan di halaman Roti, bukan dengan membuka empat situs eksternal.

Backend Profil mode gratis mencoba endpoint profil publik Instagram. Jika Instagram mengembalikan HTTP 429, Roti berhenti mencoba agar tidak memperpanjang pembatasan. Untuk kegagalan lain, Roti mencoba Bibliogram lalu yt-dlp. Ini adalah best-effort, bukan API resmi atau jaminan keberhasilan. Permintaan login, akun privat, konten yang sudah hilang, dan perubahan platform dapat membuat hasil tidak tersedia. UI menampilkan pesan gagal yang jujur; tidak mengarang angka pengikut atau postingan.

Story Instagram menggunakan ekstraksi yt-dlp best-effort bila binary tersedia. Sorotan memerlukan penyedia yang benar-benar memiliki endpoint dan kredensial yang sah (misalnya Apify atau layanan Instagrapi yang dikonfigurasi). Tanpa sumber tersebut, Roti menyatakan Sorotan native belum tersedia. Tidak ada dropdown pemilih mesin pada UI.

## 6. Instagram Download dan pemantauan

Download post/Reel/carousel Instagram tetap memakai alur backend yang sudah ada. Menu Pantau juga tetap memakai pembacaan profil publik best-effort. Keduanya terpisah dari pencarian profil/story/sorotan.

## 7. Catatan integrasi lama

Kode backend masih menyimpan adapter opsional (misalnya Apify/Instagrapi) untuk integrasi yang dikonfigurasi secara sadar. Mode gratis otomatis tidak menjalankan provider berbayar secara diam-diam. Token provider harus disimpan di Environment Variables Netlify, bukan di file publik.

Pemeriksaan lokal tidak menjamin Instagram akan selalu mengizinkan permintaan dari IP Netlify. Coba dari domain Netlify setelah deploy dan lihat Function logs bila permintaan gagal.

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
| Instagram 429 / profil tidak tampil | Instagram membatasi IP Netlify | Untuk Profil, periksa pesan backend dan log Netlify Function; backend mencoba sumber publik namun dapat dibatasi Instagram. Story/Sorotan hanya tampil bila sumber yang dikonfigurasi benar-benar mengembalikan media. Download post/Reel tetap mengikuti batas backend Instagram |
| Layanan Story/Profil tidak menemukan akun | Situs tujuan mungkin menolak URL langsung, meminta username ulang, atau sedang membatasi akses | Masukkan username pada situs tujuan sesuai instruksinya. Roti tidak bypass Cloudflare dan tidak dapat menjamin layanan pihak ketiga selalu tersedia |
| Tidak ada Story TikTok | Endpoint TikWM/tt-dlp tidak memperoleh daftar Story aktif atau tt-dlp belum terpasang | Cek `features.tiktok_story_downloader` di `/health`; pastikan akun sedang punya Story aktif; pasang `TIKTOK_COOKIES_B64` dari sesi yang sah; link Story langsung juga bisa ditempel |
| Link YouTube/Facebook belum didukung | `COBALT_API_URL` belum dipasang | Deploy/ gunakan instance Cobalt yang mengizinkan API access |

## 12. Catatan keamanan dan lisensi

- Jangan pernah memasukkan `APIFY_TOKEN`, `COBALT_API_KEY`, `INSTAGRAPI_API_KEY`, password Instagram, atau `SIGN_API_KEY` ke `public/index.html`.
- Jangan commit file `.env`, file session, token, atau password ke GitHub. Gunakan Environment Variables pada host masing-masing.
- Backend download hanya mengizinkan domain media yang dikenali/diizinkan; jangan menghapus validasi domain tersebut karena berisiko membuka SSRF.
- Sebagian logika Bibliogram yang sudah ada merupakan snapshot proyek lama dan hanya fallback best-effort. Lisensi serta pemberitahuan ada di `BIBLIOGRAM-NOTICE.md`.
- UI dipertahankan. File halaman sekarang berada di `public/index.html`; ubah konten developer di file itu bila memang diperlukan.


## 10. Browser Instagram melalui Scramjet

Paket ini menambahkan mode **Instagram → Viewer Scramjet**. Mode tersebut membuka halaman viewer yang kamu kirim melalui browser Scramjet, bukan mengubah halaman eksternal menjadi API. Mesin profil/Story native Roti tetap berjalan seperti sebelumnya.

### Apa yang ditambahkan

- Service terpisah `scramjet-proxy/` memakai `@mercuryworkshop/proxy-bootstrap` dan Wisp.
- Service dideploy sebagai service Node terpisah di Render, karena Wisp membutuhkan koneksi WebSocket yang menetap dan tidak cocok dijalankan sebagai Netlify Function serverless.
- Render blueprint menambahkan service `roti-manis-scramjet` dengan health check `/health`. URL bawaan yang dipakai UI Roti adalah `https://roti-manis-scramjet.onrender.com`. Bila Render memberi hostname lain, ubah kolom **Alamat server Scramjet** pada menu Viewer Scramjet dan tekan **Simpan server**.
- Daftar viewer memuat AnonyIG, Insta Stories Viewer, StoriesIG, Snapgram, IGExport, IQSaved, Path Social, AnonyViewer, FastDL, Imginn, Dolphin Radar, Anonystoryviewer, Anonystory, AnonyIG.io, Insnoop, Inviziogram, dan AnonStories.
- Wisp dibatasi ke HTTPS port 443, domain viewer yang didaftarkan, host Instagram/CDN yang dibutuhkan, serta menolak IP privat/loopback dan koneksi UDP.

### Deploy

1. Unggah seluruh isi ZIP ke root repository GitHub yang dipakai Netlify dan Render. Jangan mengunggah folder `scramjet-proxy` saja.
2. Pastikan Render Blueprint membaca `render.yaml`, kemudian deploy service `roti-manis-scramjet`. Build command: `npm install --omit=dev`; start command: `npm start`.
3. Setelah status service aktif, buka `https://roti-manis-scramjet.onrender.com/health`. Hasil yang benar adalah JSON dengan `ok: true`. Jika hostname Render berbeda, salin URL service tersebut.
4. Deploy ulang situs Netlify dari repository yang sama.
5. Buka Roti Manis → Instagram → Viewer Scramjet. Masukkan username, pilih situs, lalu masukkan username pada kolom milik situs viewer yang terbuka.

### Batas penting

Scramjet adalah browser/proxy web eksperimental, bukan API atau AI yang dapat membaca semua hasil halaman. Roti tidak bisa mengambil isi iframe lintas-domain secara otomatis menjadi kartu profil, Story, atau Highlight. Beberapa viewer mungkin menolak iframe/proxy, membutuhkan captcha, berubah alamat, membatasi IP, atau tidak tersedia. Bila panel tertanam gagal, tekan **Buka langsung** di situs yang dipilih atau gunakan **Buka Scramjet di tab baru**.

Username hanya diteruskan sebagai teks yang dapat disalin; browser tidak memaksa form situs eksternal terisi karena tiap situs punya implementasi form sendiri. Gunakan akun/konten publik saja. Jangan pernah memasukkan password Instagram, OTP, session cookie, atau data login ke situs viewer pihak ketiga. Akun privat dan Close Friends tetap tidak didukung.

**Lisensi:** Scramjet dan paket bootstrap upstream memakai AGPL-3.0-only; Wisp memakai LGPL-3.0-or-later. Lihat lisensi upstream dan distribusikan source perubahan Scramjet sesuai kewajiban AGPL saat menjalankannya sebagai layanan jaringan.
