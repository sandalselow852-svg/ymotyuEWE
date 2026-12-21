# Integrasi Scramjet Otomatis di Roti Manis

- Scramjet dimuat dalam iframe yang berada di halaman Roti Manis.
- Roti mengirim `{channel, type, jobId, username, mode}` ke shell Scramjet melalui `postMessage`.
- Plugin `RotiAutoSearchPlugin` memakai hook `frame.hooks.init.post` pada top-level dokumen viewer.
- Plugin mencari input username, mengatur value memakai setter native, mengirim event `input`/`change`, lalu mengklik submit/requestSubmit.
- Setelah submit, plugin menunggu DOM hasil; halaman yang meminta login, CAPTCHA, verifikasi manusia, atau memblokir proxy dilewati.
- URL aset yang di-rewrite oleh Scramjet diterjemahkan kembali memakai codec pada `client.context` sebelum hasil dikirim.
- Hanya item dengan username cocok plus bukti berupa statistik, media, atau link postingan dikirim ke Roti.
- Semua 20 situs didatangi berurutan untuk setiap mode, dengan timeout per situs dan jeda antarsitus.
- Pesan hasil dikirim kembali ke shell Roti via `postMessage`; Roti memvalidasi `event.source` terhadap iframe Scramjet.
- Ini otomasi DOM berbasis aturan, bukan LLM/AI vision dan bukan kursor OS. Tidak ada CAPTCHA bypass, login, cookie, atau akun privat.
