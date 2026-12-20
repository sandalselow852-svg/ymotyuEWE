# Roti Manis — Mesin Cerdas Instagram

## Apa yang sudah aktif

- Satu pilihan utama: **Roti Cerdas — otomatis, sumber publik gratis**.
- Profil berjalan melalui Instagram publik → Bibliogram → yt-dlp jika hasil belum cukup.
- Jika Instagram mengirim 429, mesin berhenti sementara agar tidak memperpanjang pembatasan.
- Story mencoba yt-dlp; jika tidak mendapat data, pengguna dapat membuka Snapgram di dalam panel Roti.
- Apify tetap pilihan eksplisit (dapat berbayar), Instagrapi perlu service/key yang dikelola operator.
- Hasil profil menampilkan sumber yang benar-benar memberikan data.

## Situs-situs yang kamu sebut

- **Bisa menjadi integrasi API setelah akses resmi disambungkan:** AnonyIG MCP, StoriesIG MCP/REST, FastDL API. Ketiganya belum terhubung ke Netlify proyek ini. AnonyIG/StoriesIG memerlukan sign-in/OAuth pada MCP; StoriesIG mempublikasikan 50 request trial. FastDL meminta calon integrator menghubungi penyedia.
- **Viewer tertanam saja:** Snapgram. Halaman dapat dimuat dalam panel, tetapi Roti tidak bisa mengambil data internal iframe lintas-domain sehingga hasil bukan kartu native.
- **Tidak dipakai sebagai scraper otomatis:** IGExport, karena Terms of Service melarang automated scraping/bulk.
- **Belum ditemukan kontrak API publik yang cukup:** insta-stories-viewer.com, iqsaved.com, pathsocial.com, anonyviewer.com, storiesig.com, imginn.com, dolphinradar.com, anonystoryviewer.com, anonystory.com, anonyig.io, insnoop.com, inviziogram.com, anonstories.org.

## Penting

Upload kode ke GitHub tidak membuat situs pihak ketiga memberikan API, token, kuota, atau izin otomatis. Tanpa akses API resmi, browser tidak dapat mengirim form ke iframe lintas-domain lalu membaca hasilnya kembali karena kebijakan keamanan same-origin. Mesin tidak mengakali proteksi, login, atau pembatasan rate limit. Hanya data publik yang benar-benar dikembalikan sumber yang akan ditampilkan.

## Upload

Ekstrak isi ZIP ke root repository GitHub yang terhubung ke Netlify, pertahankan struktur folder (`public/`, `netlify/functions/`, `scripts/`, `netlify.toml`, dan `package.json`), lalu biarkan Netlify melakukan deploy. Setelah deploy, uji fitur dari domain Roti yang live; pemeriksaan lokal tidak membuktikan provider eksternal akan menerima setiap username.
