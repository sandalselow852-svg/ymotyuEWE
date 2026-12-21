# Catatan lama: Scramjet Not Found

Panduan ini berlaku untuk Browser Scramjet versi sebelumnya. Browser Scramjet sudah tidak dipakai oleh menu pencarian Instagram native.

Mesin Profil, Story, dan Sorotan sekarang memakai backend JSON Roti dan AnonyIG REST API bila `ANONYIG_API_TOKEN` dikonfigurasi. Scramjet adalah proxy browser, bukan penyedia data JSON.

Untuk mengaktifkan mesin baru, ikuti `ANONYIG-API-SETUP.md` dan verifikasi `/.netlify/functions/api?a=ping` pada situs Netlify.
