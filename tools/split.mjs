// Separa o HTML único (build do Vite com tudo embutido) em arquivos:
//   src/index.html, src/assets/app.js, src/assets/style.css,
//   src/assets/fonts/*.woff2, src/assets/icons/*.png
// Uso: node tools/split.mjs [arquivo.html]   (padrão: original/MULTSERV-sistema-completo.html)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const input = path.resolve(root, process.argv[2] ?? 'original/MULTSERV-sistema-completo.html');
const out = path.join(root, 'src');
const assets = path.join(out, 'assets');
let html = fs.readFileSync(input, 'utf8');

for (const d of ['fonts', 'icons']) fs.mkdirSync(path.join(assets, d), { recursive: true });

// 1) Script principal (o único <script type="module"> de nível superior)
const sOpen = '<script type="module" crossorigin>';
const sStart = html.indexOf(sOpen);
const sEnd = html.lastIndexOf('</script>', html.indexOf('<style'));
if (sStart < 0 || sEnd < 0) throw new Error('script principal não encontrado');
fs.writeFileSync(path.join(assets, 'app.js'), html.slice(sStart + sOpen.length, sEnd));
html = html.slice(0, sStart) + '<script type="module" crossorigin src="./assets/app.js"></script>' + html.slice(sEnd + 9);

// 2) CSS
const cOpen = '<style rel="stylesheet" crossorigin>';
const cStart = html.indexOf(cOpen);
const cEnd = html.indexOf('</style>', cStart);
if (cStart < 0 || cEnd < 0) throw new Error('style não encontrado');
let css = html.slice(cStart + cOpen.length, cEnd);
html = html.slice(0, cStart) + '<link rel="stylesheet" crossorigin href="./assets/style.css">' + html.slice(cEnd + 8);

// 2a) Fontes embutidas no CSS -> arquivos
let n = 0;
css = css.replace(/url\(data:font\/woff2;base64,([A-Za-z0-9+/=]+)\)/g, (_, b64) => {
  const name = `inter-variable-${++n}.woff2`;
  fs.writeFileSync(path.join(assets, 'fonts', name), Buffer.from(b64, 'base64'));
  return `url(./fonts/${name})`;
});
fs.writeFileSync(path.join(assets, 'style.css'), css);

// 3) Ícones (favicon / apple-touch-icon)
html = html.replace(/(<link rel="(icon|apple-touch-icon)"[^>]*href=")data:image\/png;base64,([A-Za-z0-9+/=]+)"/g, (_, pre, rel, b64) => {
  const name = rel === 'icon' ? 'favicon.png' : 'apple-touch-icon.png';
  fs.writeFileSync(path.join(assets, 'icons', name), Buffer.from(b64, 'base64'));
  return `${pre}./assets/icons/${name}"`;
});

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log(`ok: ${path.relative(root, input)} -> src/ (${n} fontes)`);
