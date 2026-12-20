// Prueba la app en un navegador con tamaño de móvil (Playwright + Chromium).
import '../setup.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { buildSynthetic, shift } from './synthetic.mjs';
import { importWorkbook } from '../../js/xlsx-read.js';
import { todayISO, formatDate } from '../../js/dates.js';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(import.meta.dirname, '../..');
const OUT = path.join(ROOT, 'test-output');
const PORT = 8765;
const URL = `http://localhost:${PORT}/`;
const today = todayISO();
let server; let browser; let context; let page;
let lastDialog = '';

const shot = (name) => page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: false });
const counter = async (label) => Number((await page.getByRole('button', { name: new RegExp(label) }).first().getAttribute('data-count')));
const cards = () => page.locator('[data-testid="pilot-card"]');

before(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'sintetico.xlsx'), await buildSynthetic(today));
  fs.writeFileSync(path.join(OUT, 'no-valido.xlsx'), 'esto no es un excel');
  server = spawn('python3', ['-m', 'http.server', String(PORT), '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 800));
  browser = await chromium.launch();
  context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, acceptDownloads: true, locale: 'es-ES' });
  page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on('dialog', (d) => { lastDialog = d.message(); d.accept(); });
  page.on('pageerror', e => { throw e; });
});

after(async () => {
  await browser?.close();
  server?.kill();
});

test('sin datos, la app invita a importar el Excel', async () => {
  await page.goto(URL);
  await page.getByRole('heading', { name: 'Importa el Excel de la oficina' }).waitFor();
  await shot('01-vacia');
});

test('importa el Excel y muestra los contadores', async () => {
  await page.locator('#file-import').setInputFiles(path.join(OUT, 'sintetico.xlsx'));
  await cards().first().waitFor();
  assert.equal(await cards().count(), 5);
  assert.equal(await counter('Caducados'), 1);
  assert.equal(await counter('Próximos'), 1);
  assert.equal(await counter('Al día'), 1);
  await shot('02-lista');
});

test('el buscador filtra por nombre', async () => {
  await page.getByRole('searchbox').fill('bruno');
  assert.equal(await cards().count(), 1);
  await page.getByRole('searchbox').fill('');
  assert.equal(await cards().count(), 5);
});

test('cambiar una caducidad actualiza el semáforo y los contadores', async () => {
  await cards().filter({ hasText: 'Carla Al Día' }).click();
  await page.getByRole('heading', { name: 'Carla Al Día' }).waitFor();
  await shot('03-ficha');
  await page.getByRole('button', { name: /Caducidad A1\/A3/ }).click();
  await page.locator('dialog[open] input[type="date"]').fill(shift(today, -1));
  await shot('04-editor');
  await page.locator('dialog[open]').getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: 'Avisado hoy' }).click();
  await page.getByRole('button', { name: /Avisado para que renueve/ }).filter({ hasText: formatDate(today) }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  assert.equal(await counter('Caducados'), 2);
  assert.equal(await counter('Al día'), 0);
});

test('añade un piloto al final de la lista', async () => {
  await page.getByRole('button', { name: 'Añadir piloto' }).click();
  await page.locator('dialog[open] input[name="name"]').fill('Zoe Nueva');
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('heading', { name: 'Zoe Nueva' }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  assert.match(await cards().last().innerText(), /Zoe Nueva/);
  assert.ok(await page.getByText('Hay cambios sin exportar').isVisible());
});

test('añade una formación nueva y aparece en la ficha', async () => {
  await page.getByRole('tab', { name: 'Datos' }).click();
  await page.getByRole('button', { name: 'Añadir formación de pilotos' }).click();
  await page.locator('dialog[open] input[name="header"]').fill('Curso Nuevo');
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir' }).click();
  await shot('05-datos');
  await page.getByRole('tab', { name: 'Pilotos' }).click();
  await cards().filter({ hasText: 'Zoe Nueva' }).click();
  assert.ok(await page.getByRole('button', { name: /Curso Nuevo/ }).isVisible());
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
});

test('los datos siguen ahí al recargar', async () => {
  await page.reload();
  await cards().first().waitFor();
  assert.equal(await cards().count(), 6);
  assert.equal(await counter('Caducados'), 2);
});

test('exporta un Excel que contiene los cambios', async () => {
  await page.getByRole('tab', { name: 'Datos' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar Excel' }).click(),
  ]);
  assert.equal(download.suggestedFilename(), 'Control_formación_pilotos.xlsx');
  const file = path.join(OUT, 'desde-app.xlsx');
  await download.saveAs(file);
  const buf = fs.readFileSync(file);
  const s = await importWorkbook(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  assert.equal(s.pilots.at(-1).name, 'Zoe Nueva');
  assert.ok(s.pilotColumns.some(c => c.header === 'Curso Nuevo'));
  assert.equal(s.pilots.find(p => p.name === 'Ana Caducada').cellNotes[s.pilotColumns[1].id], 'Falta certificado A2');
  await page.getByRole('tab', { name: 'Pilotos' }).click();
  assert.equal(await page.getByText('Hay cambios sin exportar').count(), 0);
});

test('importar un archivo no válido avisa y no toca los datos', async () => {
  await page.getByRole('tab', { name: 'Datos' }).click();
  await page.locator('#file-import').setInputFiles(path.join(OUT, 'no-valido.xlsx'));
  await page.getByRole('alert').filter({ hasText: 'no es un Excel' }).waitFor();
  await page.getByRole('tab', { name: 'Pilotos' }).click();
  assert.equal(await cards().count(), 6);
});

test('importar con cambios sin exportar avisa de que se perderán', async () => {
  await cards().filter({ hasText: 'Zoe Nueva' }).click();
  await page.getByRole('button', { name: 'Avisado hoy' }).click();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  await page.getByText('Hay cambios sin exportar').waitFor();
  await page.getByRole('tab', { name: 'Datos' }).click();
  await page.locator('#file-import').setInputFiles(path.join(OUT, 'sintetico.xlsx'));
  await page.getByRole('alert').filter({ hasText: 'Excel importado' }).waitFor();
  assert.match(lastDialog, /cambios sin exportar.*se perderán/);
});

test('el buscador encuentra a cualquier piloto aunque haya un grupo o filtro pulsado', async () => {
  await page.getByRole('tab', { name: 'Pilotos' }).click();
  await page.getByRole('button', { name: /Caducados/ }).click();
  assert.equal(await cards().count(), 1);
  await page.getByRole('searchbox').fill('carla');
  await cards().filter({ hasText: 'Carla Al Día' }).waitFor();
  assert.equal(await cards().count(), 1);
  assert.equal(await page.getByRole('button', { name: /Caducados/ }).getAttribute('aria-pressed'), 'false');
  await page.getByRole('searchbox').fill('diego');
  await cards().filter({ hasText: 'Diego Baja' }).waitFor();
  await page.getByRole('searchbox').fill('dia carla');
  await cards().filter({ hasText: 'Carla Al Día' }).click();
  await page.getByRole('heading', { name: 'Carla Al Día' }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  await page.getByRole('button', { name: 'Sin títulos', exact: true }).click();
  assert.equal(await page.getByRole('searchbox').inputValue(), '');
  assert.equal(await cards().count(), 1);
  assert.match(await cards().first().innerText(), /Eva Sin Títulos/);
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
});

test('elige la patrulla de la Unidad de Drones', async () => {
  const patrulla = () => page.getByRole('button', { name: /^Patrulla/ });
  await cards().filter({ hasText: 'Ana Caducada' }).click();
  assert.match(await patrulla().innerText(), /Unidad, falta la patrulla/);
  await patrulla().click();
  const dlg = page.locator('dialog[open]');
  assert.ok(await dlg.getByRole('radio', { name: 'Unidad, falta la patrulla' }).isChecked());
  // Elegir patrulla no debe abrir el teclado del móvil: el foco no va a la nota.
  assert.notEqual(await page.evaluate(() => document.activeElement.tagName), 'TEXTAREA');
  await shot('07-patrulla');
  await dlg.getByRole('radio', { name: 'Cáceres 2' }).check();
  await dlg.getByRole('button', { name: 'Guardar' }).click();
  await patrulla().filter({ hasText: 'Cáceres 2' }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  assert.match(await cards().filter({ hasText: 'Ana Caducada' }).innerText(), /Cáceres 2/);
  await page.getByRole('button', { name: 'Unidad de Drones', exact: true }).click();
  assert.equal(await cards().count(), 1);
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
  await page.getByRole('button', { name: 'Añadir piloto' }).click();
  await page.locator('dialog[open] input[name="name"]').fill('Pablo Nuevo');
  await page.locator('dialog[open] select[name="unit"]').selectOption('Badajoz 3');
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('heading', { name: 'Pablo Nuevo' }).waitFor();
  await patrulla().filter({ hasText: 'Badajoz 3' }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  await page.getByRole('tab', { name: 'Datos' }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Exportar Excel' }).click(),
  ]);
  const file = path.join(OUT, 'patrullas.xlsx');
  await download.saveAs(file);
  const buf = fs.readFileSync(file);
  const s = await importWorkbook(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  assert.equal(s.pilots.find(p => p.name === 'Ana Caducada').unit, 'Cáceres 2');
  assert.equal(s.pilots.find(p => p.name === 'Pablo Nuevo').unit, 'Badajoz 3');
  await page.getByRole('tab', { name: 'Pilotos' }).click();
});

test('al renovar todas las titulaciones se quita el aviso', async () => {
  const setDate = async (label, iso) => {
    await page.getByRole('button', { name: new RegExp(label) }).click();
    await page.locator('dialog[open] input[type="date"]').fill(iso);
    await page.locator('dialog[open]').getByRole('button', { name: 'Guardar' }).click();
    await page.getByRole('button', { name: new RegExp(label) }).filter({ hasText: formatDate(iso) }).waitFor();
  };
  const aviso = () => page.getByRole('button', { name: /Avisado para que renueve/ });
  await page.getByRole('searchbox').fill('bruno');
  await cards().filter({ hasText: 'Bruno Próximo' }).click();
  await setDate('Caducidad A2', shift(today, 20));
  await page.getByRole('button', { name: 'Avisado hoy' }).click();
  await aviso().filter({ hasText: formatDate(today) }).waitFor();
  await setDate('Caducidad A1/A3', shift(today, 400));
  assert.match(await aviso().innerText(), new RegExp(formatDate(today)));
  await setDate('Caducidad A2', shift(today, 500));
  await page.getByRole('alert').filter({ hasText: 'se ha quitado el aviso' }).waitFor();
  assert.match(await aviso().innerText(), /Sin fecha/);
  await shot('08-aviso-quitado');
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  await page.getByRole('searchbox').fill('');
});

test('ordena alfabéticamente y recuerda el orden', async () => {
  await page.getByRole('button', { name: 'Añadir piloto' }).click();
  await page.locator('dialog[open] input[name="name"]').fill('Álvaro Primero');
  await page.locator('dialog[open]').getByRole('button', { name: 'Añadir' }).click();
  await page.getByRole('heading', { name: 'Álvaro Primero' }).waitFor();
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  await page.getByRole('combobox', { name: 'Ordenar' }).selectOption({ label: 'Alfabético (A-Z)' });
  assert.match(await cards().first().innerText(), /Álvaro Primero/);
  await shot('09-alfabetico');
  await page.reload();
  await cards().first().waitFor();
  assert.equal(await page.getByRole('combobox', { name: 'Ordenar' }).inputValue(), 'alfabetico');
  assert.match(await cards().first().innerText(), /Álvaro Primero/);
  await page.getByRole('combobox', { name: 'Ordenar' }).selectOption({ label: 'Como en el Excel' });
  assert.match(await cards().last().innerText(), /Álvaro Primero/);
});

test('el filtro Unidad de Drones agrupa por patrulla y muestra el logo', async () => {
  const logo = 'img.udr-logo';
  await cards().filter({ hasText: 'Carla Al Día' }).click();
  await page.getByRole('button', { name: /^Patrulla/ }).click();
  await page.locator('dialog[open]').getByRole('radio', { name: 'Reserva' }).check();
  await page.locator('dialog[open]').getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: /^Patrulla/ }).filter({ hasText: 'Reserva' }).waitFor();
  const fichaLogo = page.locator(`#detail ${logo}`);
  assert.equal(await fichaLogo.getAttribute('alt'), 'Unidad de Drones');
  assert.ok(await fichaLogo.evaluate(img => img.complete && img.naturalWidth > 0));
  await shot('10-ficha-logo');
  await page.getByRole('button', { name: 'Volver a la lista' }).click();
  assert.equal(await cards().filter({ hasText: 'Bruno Próximo' }).locator(logo).count(), 0);
  await page.getByRole('button', { name: 'Unidad de Drones', exact: true }).click();
  const groups = page.locator('[data-testid="patrol-group"]');
  assert.deepEqual(await groups.locator('h3 .name').allInnerTexts(), ['Badajoz 3', 'Cáceres 2', 'Reserva']);
  assert.match(await groups.nth(1).innerText(), /Ana Caducada/);
  const anaLogo = cards().filter({ hasText: 'Ana Caducada' }).locator(logo);
  assert.ok(await anaLogo.evaluate(img => img.complete && img.naturalWidth > 0));
  await shot('11-unidad-por-patrulla');
  await page.getByRole('button', { name: 'Todos', exact: true }).click();
});

test('la pestaña ACU y ACA lista a sus personas', async () => {
  await page.getByRole('tab', { name: 'ACU y ACA' }).click();
  await page.getByText('Fermín ACU').waitFor();
  await shot('06-acu');
});

test('funciona sin conexión una vez cargada', async () => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('tab', { name: 'Pilotos' }).click();
  await cards().first().waitFor();
  await context.setOffline(false);
});
