import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const shell = await readFile(new URL('../scramjet-proxy/public/index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../scramjet-proxy/public/app.js', import.meta.url), 'utf8');
const render = await readFile(new URL('../render.yaml', import.meta.url), 'utf8');

assert.match(html, /id="sj-auto-shell"/);
assert.match(html, /id="sj-auto-frame"/);
assert.match(html, /SCRAMJET_SERVICE_URL/);
assert.match(html, /runScramjetSearch\(q,mode\)/);
assert.match(html, /showScramjetResults\(batch,q,mode\)/);
assert.match(html, /channel:'roti-scramjet-parent'/);
assert.match(shell, /id="sj-frame"/);
assert.match(app, /class RotiAutoSearchPlugin extends \$scramjetUtils\.ManagedPlugin/);
assert.match(app, /scramjetFrame\.hooks\.init\.post/);
assert.match(app, /findSearchField/);
assert.match(app, /setInputValue/);
assert.match(app, /button\.click\(\)/);
assert.match(app, /sendToRoti\("site-result"/);
assert.match(app, /sendToRoti\("complete"/);
assert.match(app, /captcha|verify \(that \)?you are human/i);
assert.match(app, /VIEWERS = \[/);
const viewerBlock = app.match(/const VIEWERS = \[([\s\S]*?)\n\];/)?.[1] || '';
assert.equal([...viewerBlock.matchAll(/\{ name:/g)].length, 20, 'Roti should try all 20 registered viewer sites');
assert.match(app, /too many requests|rate limit|http\\s\*429/i);
assert.match(app, /AnonStories/);
assert.match(render, /name: roti-manis-scramjet/);
assert.match(render, /rootDir: scramjet-proxy/);

console.log('Scramjet automation integration tests passed.');
