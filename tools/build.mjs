// Remonta src/ em um único HTML autossuficiente (abre com duplo clique, sem servidor).
// Uso: node tools/build.mjs   ->   dist/MULTSERV-sistema-completo.html
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'src');
const assets = path.join(src, 'assets');
const b64 = (p) => fs.readFileSync(p).toString('base64');

let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');

const inlineCss = (file) =>
  fs.readFileSync(path.join(assets, file), 'utf8').replace(/url\(\.\/fonts\/([\w.-]+\.woff2)\)/g, (_, f) =>
    `url(data:font/woff2;base64,${b64(path.join(assets, 'fonts', f))})`);

const js = fs.readFileSync(path.join(assets, 'app.js'), 'utf8');
if (/<\/script/i.test(js)) throw new Error('app.js contém "</script" literal: escape como <\\/script');

const rep = (s, a, b) => {
  if (!s.includes(a)) throw new Error(`não encontrado em index.html: ${a}`);
  return s.replace(a, () => b);
};
html = rep(html, '<script type="module" crossorigin src="./assets/app.js"></script>',
  `<script type="module" crossorigin>${js}</script>`);
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/assets\/([\w.-]+\.css)">/g, (_, f) =>
  `<style rel="stylesheet" crossorigin>${inlineCss(f)}</style>`);
html = html.replace(/href="\.\/assets\/icons\/([\w.-]+\.png)"/g, (_, f) =>
  `href="data:image/png;base64,${b64(path.join(assets, 'icons', f))}"`);

fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const out = path.join(root, 'dist', 'MULTSERV-sistema-completo.html');
fs.writeFileSync(out, html);
// index.html: página servida na hospedagem (Vercel etc.)
fs.writeFileSync(path.join(root, 'dist', 'index.html'), html);
console.log(`ok: dist/MULTSERV-sistema-completo.html (${(html.length / 1024).toFixed(0)} KB)`);
