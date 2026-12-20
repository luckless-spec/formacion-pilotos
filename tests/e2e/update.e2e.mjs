// Una versión nueva de la app debe llegar al móvil aunque el navegador tenga
// los ficheros antiguos en su caché HTTP (GitHub Pages los sirve con max-age=600).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(import.meta.dirname, '../..');
const PORT = 8768;
const URL = `http://localhost:${PORT}/`;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

let build = 1;
let server; let browser;

// Sirve la app como GitHub Pages; en la "versión 2" cambian sw.js e index.html.
function serve(req, res) {
  let rel = decodeURIComponent(new globalThis.URL(req.url, URL).pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  let body = fs.readFileSync(file);
  if (build === 2 && rel === '/sw.js') body = Buffer.from(String(body).replace(/const VERSION = '[^']*';/, "const VERSION = 'prueba-2';"));
  if (build === 2 && rel === '/index.html') body = Buffer.from(String(body).replace('<head>', '<head><meta name="build" content="2">'));
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
  res.end(body);
}

before(async () => {
  server = http.createServer(serve);
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  server?.close();
});

test('una versión nueva llega al móvil aunque el navegador tenga en caché la anterior', async () => {
  const page = await (await browser.newContext()).newPage();
  await page.goto(URL);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  assert.equal(await page.locator('meta[name="build"]').count(), 0);

  build = 2;
  // El móvil busca versión nueva al abrir la app; aquí se le pide directamente.
  await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
  // La versión nueva está instalada y activada cuando solo queda su caché.
  const cacheNames = () => page.evaluate(async () => (await caches.keys()).join());
  for (let i = 0; i < 50 && await cacheNames() !== 'formacion-pilotos-prueba-2'; i++) await page.waitForTimeout(200);
  assert.equal(await cacheNames(), 'formacion-pilotos-prueba-2');
  await page.reload();
  assert.equal(await page.locator('meta[name="build"]').getAttribute('content'), '2');
});
