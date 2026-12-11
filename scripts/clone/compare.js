// node compare.js <outDir> [--widths=1440,390]
// Screenshots the theme page and the clone (full page, after scrolling through so reveal animations
// have played), prints height + pixel diff + page errors for both.
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/letannguyen/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const fs = require('fs');
const { PNG } = require('pngjs');
const pm = require('pixelmatch');
const pixelmatch = pm.default || pm;
const SRC = 'https://wpocean.com/html/tf/habibi/index.html';
const LOCAL = process.env.LOCAL || 'http://localhost:3040/';
const args = process.argv.slice(2);
const out = args.shift();
const widths = (args.find((a) => a.startsWith('--widths=')) || '--widths=1440,390').slice(9).split(',').map(Number);

async function shot(b, url, w, file) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message.split('\n')[0]));
  p.on('console', (m) => m.type() === 'error' && !/favicon/i.test(m.text()) && errs.push('console: ' + m.text().slice(0, 160)));
  p.on('requestfailed', (r) => !/google|gstatic/.test(r.url()) && errs.push('failed: ' + r.url().slice(-80)));
  p.on('response', (r) => r.status() >= 400 && !/google|gstatic/.test(r.url()) && errs.push(r.status() + ': ' + r.url().slice(-80)));
  await p.goto(url, { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(3000);
  const h0 = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h0; y += 400) { await p.mouse.wheel(0, 400); await p.waitForTimeout(150); }
  await p.waitForTimeout(2500);
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.waitForTimeout(1500);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: file, fullPage: true });
  await ctx.close();
  return { h, errs: [...new Set(errs)] };
}
function diff(a, b, o) {
  const A = PNG.sync.read(fs.readFileSync(a)), B = PNG.sync.read(fs.readFileSync(b));
  const w = Math.min(A.width, B.width), h = Math.min(A.height, B.height);
  const crop = (P) => { const C = new PNG({ width: w, height: h }); for (let y = 0; y < h; y++) P.data.copy(C.data, y * w * 4, y * P.width * 4, y * P.width * 4 + w * 4); return C; };
  const D = new PNG({ width: w, height: h });
  const n = pixelmatch(crop(A).data, crop(B).data, D.data, w, h, { threshold: 0.1 });
  fs.writeFileSync(o, PNG.sync.write(D));
  const rows = []; for (let y = 0; y < h; y++) { let c = 0; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (D.data[i] === 255 && D.data[i + 1] === 0) c++; } rows.push(c); }
  const bands = []; let s = -1;
  for (let y = 0; y <= h; y++) { if (y < h && rows[y] > 0) { if (s < 0) s = y; } else if (s >= 0) { bands.push([s, y - 1, rows.slice(s, y).reduce((x, z) => x + z, 0)]); s = -1; } }
  return { pct: (100 * n) / (w * h), bands: bands.filter((x) => x[2] > 50).sort((x, y) => y[2] - x[2]).slice(0, 6).map((x) => `${x[0]}-${x[1]}:${x[2]}`).join(' ') };
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' });
  for (const w of widths) {
    const s = await shot(b, SRC, w, `${out}/home-${w}-src.png`);
    const l = await shot(b, LOCAL, w, `${out}/home-${w}-loc.png`);
    const d = diff(`${out}/home-${w}-src.png`, `${out}/home-${w}-loc.png`, `${out}/home-${w}-diff.png`);
    console.log(`home @${w}: h ${s.h}/${l.h}${s.h === l.h ? '' : ' MISMATCH'} diff ${d.pct.toFixed(3)}% ${d.bands}`);
    console.log(`   errs src=${JSON.stringify(s.errs.slice(0, 8))}\n        loc=${JSON.stringify(l.errs.slice(0, 8))}`);
  }
  await b.close();
})();
