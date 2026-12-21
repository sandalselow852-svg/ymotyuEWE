import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { bootstrap } from '@mercuryworkshop/proxy-bootstrap';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(ROOT, 'public');
const SCRAMJET_PUBLIC = path.join(PUBLIC, 'scramjet');
const require = createRequire(import.meta.url);
const bootstrapEntry = require.resolve('@mercuryworkshop/proxy-bootstrap');
const bootstrapDir = path.dirname(bootstrapEntry);
const downloadsDir = path.join(bootstrapDir, '.downloads');

const copyMap = [
  ['controller/package/dist/controller.api.js', 'controller/controller.api.js'],
  ['controller/package/dist/controller.inject.js', 'controller/controller.inject.js'],
  ['controller/package/dist/controller.sw.js', 'controller/controller.sw.js'],
  ['scramjet/package/dist/scramjet.js', 'scramjet/scramjet.js'],
  ['scramjet/package/dist/scramjet.wasm', 'scramjet/scramjet.wasm'],
  ['scramjet-utils/package/dist/scramjet-utils.js', 'utils/scramjet-utils.js'],
  ['libcurl-transport/package/dist/index.js', 'libcurl/index.js'],
];

function swSource() {
  return `importScripts('/controller/controller.sw.js');\n\n` +
    `self.addEventListener('install', () => self.skipWaiting());\n` +
    `self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));\n` +
    `self.addEventListener('fetch', (event) => {\n` +
    `  if ($scramjetController.shouldRoute(event)) event.respondWith($scramjetController.route(event));\n` +
    `});\n`;
}

try {
  console.log('Preparing Scramjet browser packages for static Netlify hosting…');
  await bootstrap({ transport: 'libcurl' });

  for (const [source, destination] of copyMap) {
    const sourcePath = path.join(downloadsDir, source);
    const destinationPath = path.join(PUBLIC, destination);
    await fs.access(sourcePath);
    await fs.mkdir(path.dirname(destinationPath), { recursive: true });
    await fs.copyFile(sourcePath, destinationPath);
    console.log(`Copied ${source} -> public/${destination}`);
  }

  await fs.mkdir(SCRAMJET_PUBLIC, { recursive: true });
  await fs.copyFile(path.join(ROOT, 'scramjet-proxy/public/index.html'), path.join(SCRAMJET_PUBLIC, 'index.html'));
  await fs.copyFile(path.join(ROOT, 'scramjet-proxy/public/app.js'), path.join(SCRAMJET_PUBLIC, 'app.js'));
  await fs.copyFile(path.join(ROOT, 'scramjet-proxy/public/bootstrap-init.js'), path.join(SCRAMJET_PUBLIC, 'bootstrap-init.js'));
  await fs.writeFile(path.join(PUBLIC, 'sw.js'), swSource(), 'utf8');

  console.log('Scramjet static assets are ready for Netlify. No proxy server is started by this build.');
} catch (error) {
  console.error('Failed to prepare Scramjet static assets:', error);
  process.exitCode = 1;
}
