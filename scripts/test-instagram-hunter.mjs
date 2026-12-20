import assert from 'node:assert/strict';
import '../public/ig-profile-hunter.js';

const hunter = globalThis.RotiInstagramHunter;
assert.ok(hunter, 'Instagram hunter module is registered');
assert.equal(hunter.normalizeUsername('@contoh.user'), 'contoh.user');
assert.equal(hunter.normalizeUsername('https://www.instagram.com/contoh_user/'), 'contoh_user');
assert.equal(hunter.normalizeUsername('instagram.com/stories/contoh123/987654/'), 'contoh123');
assert.throws(() => hunter.normalizeUsername('https://example.com/user'), /Gunakan username/);
assert.throws(() => hunter.normalizeUsername('https://instagram.com/p/ABC123/'), /Username tidak valid/);
assert.throws(() => hunter.normalizeUsername(''), /Masukkan username/);

const results = hunter.destinations('@nama.user');
assert.equal(results.length, 4);
assert.equal(results[0].url, 'https://www.instagram.com/nama.user/');
assert.equal(results[1].url, 'https://expertsaver.net/id/stories/nama.user');
assert.equal(results[2].url, 'https://snapsave.app/en/instagram-stories/download.php?username=nama.user');
assert.equal(results[3].url, 'https://storysaver.net/profile/nama.user');
assert.ok(results.every((item) => item.url.startsWith('https://')));

console.log('Instagram hunter tests passed: username validation, four destinations, and safe URL construction.');
