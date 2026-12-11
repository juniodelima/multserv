// Abre um modal e a busca (Ctrl+K) e tira prints. Uso: node tools/check-ui.mjs <saida>
import puppeteer from 'puppeteer-core';
const out = process.argv[2];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const p = await b.newPage(); await p.setViewport({ width: 1440, height: 900 });
await p.goto('file:///G:/multserv/dist/MULTSERV-sistema-completo.html'); await sleep(5000);
const click = (t) => p.evaluate((t) => { const e = [...document.querySelectorAll('button')].find((e) => e.innerText.includes(t) && e.offsetParent); e?.click(); return !!e; }, t);
await click('Administrador'); await click('Continuar'); await sleep(2500);
await p.evaluate(() => document.querySelector('[data-tour="nav-grupo-pessoas"]')?.click()); await sleep(500);
await p.evaluate(() => document.querySelector('[data-tour="nav-colaboradores"]')?.click()); await sleep(1500);
await click('Novo colaborador'); await sleep(1000);
await p.screenshot({ path: out + '/modal.png' });
await p.keyboard.press('Escape'); await sleep(500);
await p.keyboard.down('Control'); await p.keyboard.press('k'); await p.keyboard.up('Control'); await sleep(600);
await p.keyboard.type('ana'); await sleep(600);
await p.screenshot({ path: out + '/search.png' });
await b.close();
