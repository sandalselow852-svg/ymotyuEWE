# Roti Manis — mesin pencarian Instagram otomatis berbasis Scramjet

## Cara kerja yang sekarang dipasang

Untuk pencarian Instagram Profil, Story, dan Sorotan, Roti meneruskan username ke browser Scramjet yang ditanam langsung di halaman Roti. Browser itu membuka seluruh 20 situs viewer yang didaftarkan satu per satu, mencari kolom username secara otomatis, mengisi username, menekan tombol pencarian, menunggu halaman hasil, lalu membaca teks/media publik yang benar-benar muncul. Hasil yang cocok dikirim kembali lewat `postMessage` dan ditampilkan sebagai kartu di Roti.

Ini adalah otomasi DOM deterministik di halaman browser Scramjet, bukan AI model bahasa dan bukan kursor sistem operasi sungguhan. Ia tidak meminta pengguna menempel username di setiap situs. Scramjet sendiri adalah proxy/instrumentasi browser eksperimental; plugin Roti memakai hook `frame.hooks.init.post` untuk berinteraksi dengan dokumen viewer yang sedang dimuat. Rujukan: https://github.com/MercuryWorkshop/scramjet.

Situs yang meminta login, password, OTP, CAPTCHA, verifikasi manusia, memblokir proxy, atau tidak mempunyai form yang dikenali akan dilewati. Roti tidak menembus pembatasan. Tidak semua viewer menjamin endpoint/form stabil, jadi hasil kosong dari satu atau semua situs tetap mungkin. Nama situs dan teks yang dibaca tidak otomatis berarti hasil valid; Roti mengirim hasil hanya jika username cocok dan ada media/statistik/link yang terlihat.

Scramjet tidak memerlukan API token berbayar untuk memulai proses browser, tetapi Render/Netlify free tiers memiliki batas tidur/kuota dan situs viewer sendiri dapat memberlakukan biaya, iklan, rate limit, atau perubahan layanan. Tidak ada jaminan semua situs tetap gratis atau selalu aktif. Jangan kirim password, OTP, cookie, atau sesi Instagram.

## Struktur penting

```text
roti-manis/
├── public/index.html
├── netlify/
│   └── functions/
│       ├── api.js
│       ├── instagram-providers.js
│       ├── ytdlp.js
│       └── vendor/                 # binary diunduh saat build
├── scripts/
│   ├── install-ytdlp.mjs
│   ├── test-ytdlp.mjs
│   ├── test-instagram-providers.mjs
│   ├── test-instagram-provider-routes.mjs
│   └── test-instagram-native-ui.mjs
├── instagrapi-service/             # fallback opsional via Render
├── render.yaml                    # Scramjet wajib + Instagram fallback opsional
├── netlify.toml
└── package.json
```

Unggah seluruh isi proyek ke root repository GitHub. Jangan hanya mengunggah `public/`, karena backend berada di `netlify/functions/`.

## 1. Deploy ke Netlify

1. Ekstrak ZIP dan unggah seluruh isi folder ke root repository GitHub yang terhubung ke Netlify.
2. Commit/push ke branch produksi.
3. Pastikan Base directory kosong (root), Build command `npm run build`, Publish directory `public`, Functions directory `netlify/functions`, dan Node.js 22.
4. Jalankan deploy dari GitHub. Drag-and-drop statis tidak membangun Netlify Functions.

Build menjalankan `scripts/install-ytdlp.mjs`, yang mengunduh binary yt-dlp rilis yang dipin dan memverifikasi checksum sebelum dipakai backend.

## 2. Aktifkan mesin otomatis Scramjet

1. Upload seluruh isi ZIP ke root repository GitHub yang terhubung ke Netlify.
2. Di Render, buka **Blueprints → New Blueprint Instance**, pilih repository yang sama, lalu deploy service `roti-manis-scramjet` dari `render.yaml`.
3. Pastikan service `roti-manis-scramjet` berjalan dan `https://roti-manis-scramjet.onrender.com/health` mengembalikan `ok: true`.
4. Pastikan URL service Scramjet yang muncul di dashboard Render sama dengan `SCRAMJET_SERVICE_URL` di `public/index.html`. Jika berbeda, ubah konstanta tersebut ke URL service aktual dengan akhiran `/?embed=1`.
5. Deploy ulang situs Netlify dari GitHub.
6. Buka Roti → Instagram → Profil / Story / Sorotan, masukkan username publik, lalu tekan Cari. Scramjet akan tampil langsung di dalam panel Roti dan berjalan melewati daftar viewer otomatis.

Pencarian dijalankan berurutan (bukan 20 permintaan bersamaan) untuk mengurangi beban situs. Setiap sumber memiliki batas waktu. CAPTCHA, login, verifikasi manusia, 403/429, dan halaman yang tidak dikenali tidak dilewati atau disiasati.

### API JSON alternatif (opsional)

Adapter AnonyIG REST API yang lama tetap ada untuk pengujian/integrasi pilihan, tetapi bukan persyaratan untuk mode Scramjet. Bila `ANONYIG_API_TOKEN` tidak dipasang, mode browser otomatis tetap dapat dijalankan. API AnonyIG adalah layanan pihak ketiga, bukan API resmi Meta/Instagram; periksa harga, kuota, dan ketentuan terbaru dari penyedianya sebelum digunakan.

## 3. Tes backend dan pencarian

Buka endpoint berikut dengan domain Netlify milikmu:

```text
https://DOMAIN-ROTI/.netlify/functions/api?a=ping
https://DOMAIN-ROTI/.netlify/functions/api?a=igproviders
```

Untuk mode Scramjet, tes utama adalah `/health` service Render lalu lakukan pencarian dari UI Roti. Endpoint Netlify tetap dipakai oleh fitur backend lain.

Pemeriksaan lokal:

```bash
npm run check
npm test
```

Tes adapter dan route memakai respons HTTP tiruan. Tes ini memeriksa integrasi kode, tetapi bukan bukti bahwa token akun AnonyIG valid atau server mereka sedang tersedia. Untuk hasil live diperlukan token nyata dan kuota yang cukup.

## 4. Layanan Instagram Python fallback (opsional)

`render.yaml` juga membuat `roti-manis-instagram-service`, yaitu layanan Python fallback tambahan. Service ini tidak diperlukan untuk Scramjet. Aktifkan hanya bila memang ingin menguji fallback tersebut:

1. Buka Render → Blueprints → New Blueprint Instance dan hubungkan repository ini.
2. Deploy service `roti-manis-instagram-service`.
3. Salin URL HTTPS service dan nilai `SERVICE_API_KEY` yang dibuat Render.
4. Masukkan `INSTAGRAPI_API_URL` dan `INSTAGRAPI_API_KEY` pada Environment Variables Netlify.
5. Deploy ulang Netlify.

Ikuti `instagrapi-service/README.md` untuk konfigurasi lebih lanjut. Jangan memasukkan password Instagram utama, cookie, atau sesi akun pribadi tanpa memahami risiko. Layanan fallback tetap tunduk pada izin akun dan batasan Instagram.

Service Render `roti-manis-scramjet` sekarang wajib untuk otomasi browser yang ditanam di Roti. Jangan hapus service ini.

## 5. Mesin yt-dlp dan fitur lain

`netlify/functions/ytdlp.js` adalah adapter server-side untuk yt-dlp. Ia mendukung sejumlah extractor publik, termasuk beberapa jalur TikTok dan Instagram, tetapi tidak menjamin setiap konten selalu dapat dibaca. Akun privat, konten login-only, konten terhapus, age-gated, region-locked, atau URL yang dibatasi platform dapat gagal.

Fitur TikTok, Instagram Download, pemantauan, dan fitur lain tetap berada di alur backend masing-masing. Pencarian profil/story/sorotan Instagram menggunakan browser Scramjet tertanam dan menjalankan form viewer secara berurutan; adapter JSON AnonyIG tidak wajib untuk jalur ini.

## 6. Pemecahan masalah

| Gejala | Penyebab / tindakan |
|---|---|
| `env.ANONYIG_API_TOKEN` bernilai `false` | Token belum disimpan pada Environment Variables Netlify atau belum deploy ulang. |
| API membalas 401/403 | Token salah, tidak aktif, atau tidak memiliki akses. Periksa Integrations di console AnonyIG. |
| API membalas 429 | Kuota atau rate limit penyedia tercapai. Periksa kuota dan tunggu; jangan mengulang secara agresif. |
| Profil muncul tetapi postingan kosong | API mungkin tidak mengembalikan postingan atau format respons berubah; periksa log Netlify Function. |
| Story kosong | Akun mungkin tidak memiliki Story aktif, kontennya tidak publik, atau API tidak mengembalikan media. |
| Sorotan kosong | Akun mungkin tidak punya Sorotan publik atau detail koleksi tidak berhasil dimuat. |
| Endpoint `?a=ping` 404/HTML | Netlify Functions belum ter-deploy atau struktur repository/Base directory salah. |
| `env.YTDLP` bernilai `false` | Build belum berhasil mengunduh dan membundel binary yt-dlp. Periksa log build. |

## 7. Keamanan dan batas akses

- Hanya data publik yang dapat ditampilkan. Akun privat dan Close Friends tidak dibuka.
- Jangan memasukkan password Instagram, OTP, cookie, atau sesi akun ke situs viewer pihak ketiga.
- Jangan pernah menaruh `ANONYIG_API_TOKEN`, `APIFY_TOKEN`, `INSTAGRAPI_API_KEY`, `COBALT_API_KEY`, atau `SIGN_API_KEY` di `public/index.html` atau repository publik.
- Simpan semua token hanya di Environment Variables host terkait.
- Jika provider gagal atau tidak mengembalikan data yang dapat diverifikasi, Roti harus menampilkan status gagal—bukan statistik atau media palsu.
