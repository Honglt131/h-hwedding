// node interact.js — runs the same interactions on the theme page and the clone and compares the outcome
// (classes, visibility and geometry of the elements each control drives).
const { chromium } = require(process.env.PLAYWRIGHT || '/Users/letannguyen/.npm/_npx/9833c18b2d85bc59/node_modules/playwright');
const SRC = 'https://wpocean.com/html/tf/habibi/index.html';
const LOCAL = process.env.LOCAL || 'http://localhost:3040/';
const WATCH = ['body', '.preloader', '#header .wpo-site-header', '.sticky-header', '.navigation-holder', '.header-search-form', '.mini-cart-content',
  '.navbar-nav > li:nth-child(2) > .sub-menu', '.color-switcher-wrap', '.color-switcher-item', '.fancybox-overlay', '.fancybox-wrap', '.mfp-wrap', '.fancybox-image', '.fancybox-nav', '.owl-dots, .owl-nav', 'select[name=guest]',
  '#contact-form-main label.error', '.wpo-story-content', '.wpo-team-item', '.wpo-event-item', '.wpo-blog-item', '.wpo-static-hero-inner', '.wpo-couple-section-s2 .couple-item'];
const snap = (p) => p.evaluate((sels) => {
  const o = {};
  for (const s of sels) {
    o[s] = [...document.querySelectorAll(s)].map((e) => {
      const c = getComputedStyle(e), r = e.getBoundingClientRect();
      return `${e.className}|${c.display}|${c.visibility}|${Math.round(c.opacity * 10) / 10}|${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)}`;
    });
  }
  o.vars = ['--theme-primary-color', '--theme-primary-color-s2', '--theme-primary-color-s3'].map((v) => getComputedStyle(document.documentElement).getPropertyValue(v) + '/' + getComputedStyle(document.body).getPropertyValue(v)).join(' ');
  o.counts = ['.slick-initialized', '.owl-loaded', '.owl-item', '.owl-item.cloned', '#contact-form-main label.error', '.nice-select', '.wow.animated', '.swiper-container-initialized', '[style*="transform"]'].map((s) => s + '=' + document.querySelectorAll(s).length).join(' ');
  o.scrollY = Math.round(scrollY);
  o.form = [...document.querySelectorAll('#contact-form-main select')].map((e) => e.value).join(',') + ' img=' + (document.querySelector('.fancybox-image')?.getAttribute('src') || '').split('/').pop();
  return o;
}, WATCH);
const STEPS = {
  1440: [
    ['loaded', async () => {}],
    ['hover Pages menu', async (p) => { await p.hover('.navbar-nav > li:nth-child(2) > a'); }],
    ['open search', async (p) => { await p.mouse.move(700, 600); await p.click('.search-toggle-btn'); }],
    ['open mini cart', async (p) => { await p.click('.cart-toggle-btn'); }],
    ['toggle mini cart again', async (p) => { await p.evaluate(() => document.querySelector('.cart-toggle-btn').click()); }],
    ['scroll 1200 (sticky header)', async (p) => { await p.mouse.wheel(0, 1200); }],
    ['open gallery lightbox', async (p) => { await p.evaluate(() => document.querySelector('#gallery').scrollIntoView()); await p.waitForTimeout(800); await p.evaluate(() => document.querySelector('#gallery .owl-item.active a.fancybox').click()); }],
    ['lightbox next', async (p) => { await p.keyboard.press('ArrowRight'); }],
    ['close lightbox', async (p) => { await p.evaluate(() => (document.querySelector('.fancybox-close') || document.querySelector('.fancybox-overlay')).click()); }],
    ['pick guest + meal', async (p) => { await p.evaluate(() => document.querySelector('#contact-form-main').scrollIntoView()); await p.selectOption('select[name=guest]', { index: 2 }); await p.selectOption('select[name=meal]', { index: 1 }); }],
    ['submit empty rsvp', async (p) => { await p.locator('#contact-form-main button[type=submit]').click(); }],
    ['open colour switcher', async (p) => { await p.click('.color-toggle-btn'); }],
    ['pick colour 3', async (p) => { await p.click('#Button3'); }],
    ['scroll to bottom', async (p) => { for (let i = 0; i < 30; i++) { await p.mouse.wheel(0, 500); await p.waitForTimeout(60); } }],
  ],
  390: [
    ['loaded', async () => {}],
    ['open mobile menu', async (p) => { await p.click('.navbar-toggler'); }],
    ['expand Pages submenu', async (p) => { await p.click('.navbar-nav > li:nth-child(2) > a'); }],
    ['close mobile menu', async (p) => { await p.locator('.navigation-holder .close-navbar, .menu-close').first().click(); }],
    ['scroll 1500', async (p) => { for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 300); await p.waitForTimeout(60); } }],
  ],
};
async function run(b, url, w) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, hasTouch: w < 500 });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message.split('\n')[0]));
  await p.goto(url, { waitUntil: 'load', timeout: 120000 });
  await p.waitForTimeout(3500);
  const out = [];
  for (const [name, fn] of STEPS[w]) {
    let err = '';
    try { await fn(p); } catch (e) { err = e.message.split('\n')[0]; }
    await p.waitForTimeout(1500);
    out.push({ name, err, s: await snap(p) });
  }
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/end-${w}-${url.includes('localhost') ? 'loc' : 'src'}.png` });
  await ctx.close();
  return { out, errs };
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  let bad = 0;
  for (const w of [1440, 390]) {
    const s = await run(b, SRC, w), l = await run(b, LOCAL, w);
    console.log(`== ${w}: page errors src=${JSON.stringify(s.errs)} loc=${JSON.stringify(l.errs)}`);
    s.out.forEach((st, i) => {
      const lt = l.out[i], diffs = [];
      if (st.err || lt.err) diffs.push(`step error src="${st.err}" loc="${lt.err}"`);
      for (const k of Object.keys(st.s)) {
        const a = JSON.stringify(st.s[k]), c = JSON.stringify(lt.s[k]);
        if (a !== c) diffs.push(`${k}\n      src ${a.slice(0, 300)}\n      loc ${c.slice(0, 300)}`);
      }
      const brief = ['.header-search-form', '.mini-cart-content', '.fancybox-overlay', '.mfp-wrap', '.navigation-holder', '.color-switcher-item'].map((k) => (st.s[k][0] || '-').split('|').slice(0, 1) + '').join(' ; ');
      console.log(`${diffs.length ? 'DIFF' : 'same'}  ${st.name}   [${brief}] ${st.s.counts} vars=${st.s.vars.slice(0, 60)}`);
      diffs.forEach((d) => console.log('    ' + d));
      bad += diffs.length;
    });
  }
  console.log(bad ? `${bad} differences` : 'ALL SAME');
  await b.close();
})();
