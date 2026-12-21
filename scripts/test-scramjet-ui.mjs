import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const proxyApp = await readFile(new URL('../scramjet-proxy/public/app.js', import.meta.url), 'utf8');
const proxyServer = await readFile(new URL('../scramjet-proxy/server.js', import.meta.url), 'utf8');
const render = await readFile(new URL('../render.yaml', import.meta.url), 'utf8');

assert.match(html, /viewer:'Viewer Scramjet'/);
assert.match(html, /instagram:\['download','profil','story','sorotan','pantau','viewer'\]/);
assert.match(html, /showScramjetViewers\(q\)/);
assert.match(html, /IG_VIEWERS/);
assert.match(html, /SCRAMJET_DEFAULT/);
assert.match(proxyApp, /initBootstrap\(\)/);
assert.match(proxyApp, /hostname/);
assert.match(proxyApp, /Hanya URL HTTPS yang diizinkan/);
assert.match(proxyServer, /allow_private_ips = false/);
assert.match(proxyServer, /allow_loopback_ips = false/);
assert.match(proxyServer, /port_whitelist = \[443\]/);
assert.match(proxyServer, /fileURLToPath/);
assert.match(proxyServer, /app\.get\("\/"/);
assert.match(proxyServer, /PUBLIC_DIR/);
assert.match(render, /name: roti-manis-scramjet/);

console.log('Scramjet Instagram viewer UI and service checks passed.');
