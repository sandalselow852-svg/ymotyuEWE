# Roti Manis — upload sekali ke GitHub, Netlify deploy otomatis

## Yang perlu dilakukan

1. Ekstrak ZIP ini di komputer.
2. Buka repository GitHub yang sudah terhubung ke situs Netlify milikmu.
3. Unggah **semua isi ZIP** langsung ke root repository (folder `public`, `netlify`, `scripts`, dan file `netlify.toml` harus terlihat langsung di root; jangan unggah ZIP sebagai satu file).
4. Commit perubahan ke branch yang terhubung ke Netlify.
5. Netlify akan otomatis menjalankan `npm run build`, memasang binary yt-dlp yang checksum-nya diverifikasi, lalu menerbitkan website.

**Integrasi Instagram:** pastikan file `public/ig-story-engine.js` ikut terunggah bersama `public/index.html`. File itu adalah adapter internal tanpa tampilan. Jangan mengunggah HTML KBK ke folder `public`; UI pencarian tetap milik Roti Manis.

Jangan ubah Base directory dari root. `netlify.toml` sudah mengatur Publish directory `public`, Functions directory `netlify/functions`, dan Node.js 22. Upload statis/drag-and-drop saja tidak cukup karena website menggunakan Netlify Functions.

## Instagram tanpa setup tambahan

Versi ini tidak mewajibkan `APIFY_TOKEN`, cookie, password Instagram, `INSTAGRAPI_API_URL`, `INSTAGRAPI_API_KEY`, atau service Render untuk jalur dasar. Backend mencoba yt-dlp dan jalur publik yang tersedia. Jika ekstraksi langsung gagal, backend mencoba Meta Instagram oEmbed resmi tanpa access token untuk menampilkan pratinjau post/Reel publik. Pratinjau oEmbed tidak mengembalikan file media asli untuk diunduh.

Jika data profil otomatis ditolak (termasuk HTTP 429), menu Profil menampilkan tombol ke profil asli Instagram. Jika Story otomatis tidak tersedia, menu Story membuka halaman Story resmi Instagram; login mungkin diperlukan. Akun privat/Close Friends dan konten yang memerlukan izin tetap mengikuti akses Instagram.

## Pemeriksaan sesudah deploy

Buka `https://DOMAIN-WEB-KAMU/.netlify/functions/api?a=ping`. Pastikan respons JSON menampilkan `ok: true` dan `env.YTDLP: true`. `env.APIFY_TOKEN` boleh `false`; token tidak diperlukan untuk jalur dasar.

**Catatan:** ZIP ini telah diuji secara lokal dengan pemeriksaan sintaks dan tes backend. Hasilnya belum membuktikan Instagram live di domain Netlify-mu; itu baru dapat dipastikan setelah commit dan deploy ke akun Netlify-mu.


## Catatan mesin Instagram pihak ketiga

Paket ini mencoba yt-dlp untuk Story publik dan menjaga hasil tetap di dalam Roti Manis. Daftar viewer pihak ketiga telah diperiksa; mayoritas tidak menyediakan dokumentasi API publik. AnonyIG/StoriesIG menyediakan integrasi MCP yang perlu otorisasi penyedia, sementara API REST StoriesIG memerlukan kontak untuk akses. Karena itu upload GitHub saja tidak dapat mengaktifkan layanan eksternal tersebut. Lihat `INSTAGRAM-PROVIDERS-RESEARCH.md`.
