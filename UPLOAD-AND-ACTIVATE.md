# Roti Manis — upload Mesin Cerdas Instagram ke GitHub

## Pasang

1. Ekstrak ZIP.
2. Buka repository GitHub Roti Manis yang terhubung ke Netlify.
3. Unggah semua isi ZIP langsung ke root repository. Folder `public`, `netlify`, `scripts`, file `package.json`, dan `netlify.toml` harus terlihat langsung di root. Jangan unggah ZIP sebagai satu file.
4. Commit perubahan ke branch yang terhubung ke Netlify.
5. Netlify menjalankan `npm run build` dan menerbitkan halaman. `netlify.toml` mengatur Publish directory `public`, Functions directory `netlify/functions`, dan Node.js 22.
6. Setelah deploy, buka `https://DOMAIN-KAMU/.netlify/functions/api?a=ping` dan pastikan respons berisi `ok: true` serta `env.YTDLP: true`.

Upload statis/drag-and-drop saja tidak cukup karena proyek menggunakan Netlify Functions.

## Mesin pencarian Instagram

- **Roti Cerdas — otomatis gratis:** Profil mencoba Instagram publik → Bibliogram → yt-dlp best-effort. Story mencoba yt-dlp; jika gagal, Roti menawarkan Snapgram tertanam di panel.
- **Snapgram:** viewer web di panel Roti, bukan kartu hasil native. Isi iframe tidak dapat dibaca Roti karena batas lintas-domain.
- **AnonyIG MCP:** mendukung profil, post, Story, dan Highlights; MCP perlu sign-in/OAuth. Belum terhubung ke backend Roti.
- **StoriesIG MCP/REST:** mendukung profil/post/Story/Highlights; MCP perlu OAuth dan kuota trial awal terbatas. REST meminta integrator menghubungi penyedia. Belum terhubung.
- **FastDL API:** dokumentasi mencantumkan profil, post, Story, dan Highlights, tetapi akses perlu diminta kepada penyedia. Belum terhubung.
- **IGExport:** tidak digunakan sebagai scraper otomatis karena Terms of Service melarang automated scraping/bulk.
- **Apify:** opsi terpisah yang bisa berbayar; hanya dijalankan jika dipilih manual dan `APIFY_TOKEN` dipasang di Environment Variables Netlify.
- **Instagrapi:** opsi server sendiri; perlu `INSTAGRAPI_API_URL` dan `INSTAGRAPI_API_KEY`, dipilih manual.

Daftar lain yang kamu kirim—`insta-stories-viewer.com`, `iqsaved.com`, `pathsocial.com`, `anonyviewer.com`, `storiesig.com`, `imginn.com`, `dolphinradar.com`, `anonystoryviewer.com`, `anonystory.com`, `anonyig.io`, `insnoop.com`, `inviziogram.com`, dan `anonstories.org`—saat ini belum mempunyai kontrak API publik yang bisa dipasang langsung ke backend Roti. Halaman form tidak dapat dijadikan API hanya dengan membuka iframe dan mengirim username, karena Roti tidak dapat membaca hasil iframe lintas-domain.

## Hasil pemeriksaan

Paket lolos pemeriksaan sintaks JavaScript dan tes otomatis lokal. Tes lokal tidak membuktikan Instagram atau provider eksternal akan selalu memberikan data di domain Netlify live. Bila Instagram memberi 429, Roti berhenti sementara. Hanya data publik yang benar-benar dikembalikan sumber yang ditampilkan; akun privat/Close Friends tidak diakses dan data tidak dibuat-buat.
