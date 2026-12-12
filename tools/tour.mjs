// Entra como perfil e fotografa cada item do menu. Uso: node tools/tour.mjs <saida> [html] [perfil] [w] [h]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2]; const file = path.resolve(process.argv[3] ?? 'dist/MULTSERV-sistema-completo.html');
const perfil = process.argv[4] ?? 'Administrador'; const w = +(process.argv[5] ?? 1440), h = +(process.argv[6] ?? 900);
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage();
await page.setViewport({ width: w, height: h });
// THEME=dark|light node tools/tour.mjs ... -> simula preferência do sistema por modo escuro
if (process.env.THEME) await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: process.env.THEME }]);
// GUIA=1 mantém os balões explicativos por tela; sem isso eles ficam desligados nas fotos
if (!process.env.GUIA) await page.evaluateOnNewDocument(() => localStorage.setItem('ms-guia-off', '1'));
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto('file:///' + file.replace(/\\/g, '/'));
await sleep(5000);
await page.screenshot({ path: path.join(out, '00-login.png') });
const clickText = (t, sel = 'button,a,[role=tab],[role=button]') => page.evaluate((t, sel) => {
  const el = [...document.querySelectorAll(sel)].find((e) => e.innerText.trim().split('\n')[0].trim() === t && e.offsetParent);
  if (el) { el.click(); return true; } return false; }, t, sel);
const clickContains = (t) => page.evaluate((t) => { const el = [...document.querySelectorAll('button')].find((e) => e.innerText.includes(t)); if (el) { el.click(); return true } return false }, t);
await clickContains(perfil); await sleep(300);
if (!(await clickText('Continuar'))) await clickText('Entrar'); await sleep(3000);
// fecha tour/onboarding se houver
for (const t of ['Pular', 'Encerrar tour', 'Fechar', 'Agora não', 'Pular tour']) await clickText(t);
await sleep(500);
await page.screenshot({ path: path.join(out, '01-home.png') });
// abre todos os grupos do menu lateral e visita cada tela
await page.evaluate(() => document.querySelectorAll('nav[aria-label="Menu principal"] [data-tour^="nav-grupo-"][aria-expanded="false"]').forEach((b) => b.click()));
await sleep(800);
const ids = await page.evaluate(() => [...document.querySelectorAll('nav[aria-label="Menu principal"] [data-tour^="nav-"]:not([data-tour^="nav-grupo-"])')].map((e) => e.dataset.tour));
fs.writeFileSync(path.join(out, 'nav.txt'), ids.join('\n'));
let i = 2;
for (const id of ids) {
  await page.evaluate(() => document.querySelectorAll('nav[aria-label="Menu principal"] [data-tour^="nav-grupo-"][aria-expanded="false"]').forEach((b) => b.click()));
  await sleep(300);
  const ok = await page.evaluate((id) => { const b = document.querySelector(`nav[aria-label="Menu principal"] [data-tour="${id}"]`); if (b) { b.click(); return true; } return false; }, id);
  if (!ok) continue;
  await sleep(1400);
  await page.screenshot({ path: path.join(out, String(i++).padStart(2, '0') + '-' + id.replace('nav-', '') + '.png') });
}
fs.writeFileSync(path.join(out, 'errors.txt'), errs.join('\n'));
await browser.close();
console.log('ok', ids.length, 'telas');
