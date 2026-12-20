# Ringkasan perubahan Instagram Hunter

- Dropdown **Mesin pencarian Instagram** sudah dihapus.
- Profil, Story, dan Sorotan memakai satu alur **Ultimate Profile Hunter**.
- Hasil pencarian menampilkan empat kartu tautan: Instagram langsung, ExpertSaver, SnapSave, dan StorySaver.
- Username divalidasi sebelum URL disusun. URL dibuat melalui fungsi teruji dan tidak menyisipkan HTML mentah.
- HTML ini menyiapkan tautan, bukan API pengambil data. Situs tujuan yang memproses pencarian ketika pengguna membuka tautan.
- Tidak ada mekanisme bypass Cloudflare, proxy rotation, login otomatis, atau akses konten privat.
- Fitur unduh dan TikTok tidak diubah.

Pemeriksaan lokal:
- `npm run check` lulus.
- `npm test` lulus, termasuk test khusus validasi username, empat URL tujuan, serta pemeriksaan bahwa dropdown lama tidak ada.
