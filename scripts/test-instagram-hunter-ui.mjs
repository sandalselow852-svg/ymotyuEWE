import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
assert.match(html, /ig-profile-hunter\.js/);
assert.match(html, /showInstagramHunter\(q,S\.m\)/);
assert.doesNotMatch(html, /id="ig-provider"/);
assert.doesNotMatch(html, /id="ig-provider-wrap"/);
assert.doesNotMatch(html, /S\.igProvider/);
console.log('Instagram hunter UI tests passed: single flow active and old provider dropdown removed.');
