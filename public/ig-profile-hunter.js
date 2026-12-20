(function (root) {
  'use strict';

  const RESERVED = new Set([
    'about', 'accounts', 'api', 'direct', 'explore', 'legal', 'p', 'privacy',
    'reel', 'reels', 'stories', 'tv', 'web'
  ]);

  function normalizeUsername(input) {
    let value = String(input || '').trim();
    if (!value) throw new Error('Masukkan username Instagram terlebih dahulu.');

    if (/^https?:\/\//i.test(value) || /^(www\.)?instagram\.com\//i.test(value) || /^instagr\.am\//i.test(value)) {
      let url;
      try {
        url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value);
      } catch (_) {
        throw new Error('Link Instagram tidak valid.');
      }
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      if (host !== 'instagram.com' && host !== 'instagr.am') {
        throw new Error('Gunakan username atau link Instagram yang benar.');
      }
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'stories') value = parts[1] || '';
      else value = parts[0] || '';
    }

    value = value.replace(/^@/, '').trim();
    if (!/^[a-zA-Z0-9._]{1,30}$/.test(value) || RESERVED.has(value.toLowerCase())) {
      throw new Error('Username tidak valid. Masukkan username Instagram, bukan link postingan.');
    }
    return value;
  }

  function destinations(input) {
    const username = normalizeUsername(input);
    const encoded = encodeURIComponent(username);
    return [
      {
        title: 'METODE 1: PROFIL INSTAGRAM',
        description: 'Buka profil Instagram asli. Konten yang terlihat mengikuti pengaturan privasi Instagram.',
        url: 'https://www.instagram.com/' + encoded + '/'
      },
      {
        title: 'METODE 2: EXPERTSAVER',
        description: 'Layanan pihak ketiga untuk mencoba melihat Story publik. Ketersediaan mengikuti situs tujuan.',
        url: 'https://expertsaver.net/id/stories/' + encoded
      },
      {
        title: 'METODE 3: SNAPSave',
        description: 'Alternatif layanan web. Situs mungkin meminta konfirmasi username atau tidak mendukung permintaan.',
        url: 'https://snapsave.app/en/instagram-stories/download.php?username=' + encoded
      },
      {
        title: 'METODE 4: STORYSAVER',
        description: 'Alternatif viewer profil. Hasil tidak dijamin dan tetap mengikuti batas akses publik.',
        url: 'https://storysaver.net/profile/' + encoded
      }
    ];
  }

  root.RotiInstagramHunter = Object.freeze({ normalizeUsername, destinations });
})(typeof window !== 'undefined' ? window : globalThis);
