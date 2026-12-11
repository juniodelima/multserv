// Tira prints do sistema. Uso: node tools/shot.mjs <saida-dir> [arquivo.html] [w] [h]
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2]; const file = path.resolve(process.argv[3] ?? 'dist/MULTSERV-sistema-completo.html');
const w = +(process.argv[4] ?? 1440), h = +(process.argv[5] ?? 900);
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage();
await page.setViewport({ width: w, height: h });
const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()));
await page.goto('file:///' + file.replace(/\\/g, '/'));
await new Promise(r => setTimeout(r, 6000));
await page.screenshot({ path: path.join(out, '00-inicio.png') });
fs.writeFileSync(path.join(out, 'body.txt'), await page.evaluate(() => document.body.innerText));
fs.writeFileSync(path.join(out, 'errors.txt'), errs.join('\n'));
await browser.close();
