import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');

// The former link-only Hunter must not intercept Instagram searches.
assert.doesNotMatch(html, /ig-profile-hunter\.js|RotiInstagramHunter|showInstagramHunter|Empat tujuan pencarian telah disiapkan/);
assert.match(html, /profileData\(S\.p,q\)/);
assert.match(html, /api\(\{a:'story',p:S\.p,q\}\)/);
assert.match(html, /api\(\{a:'highlights',p:'instagram',q\}\)/);
assert.match(html, /showProfile\(await profileData\(S\.p,q\)\)/);
assert.match(html, /function showInstagramMedia\(result, title\)/);
assert.match(html, /function mediaGrid\(items, title\)/);
assert.match(html, /Mengambil data profil/);
assert.match(html, /Profil Instagram belum berhasil dimuat/);
assert.doesNotMatch(html, /tautan layanan dalam satu hasil/);

console.log('Instagram native UI tests passed: profile/story/highlights call the Roti backend and render returned data in-app.');
