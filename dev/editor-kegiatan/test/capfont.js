// Nama font di Tambah caption tidak boleh bertabrakan (desktop, panel kiri)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => [...document.querySelectorAll('[data-a="txTab"]')].find(x => x.dataset.v === 'cap').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-a="txAdd"][data-k="cap"]').click()); await p.waitForTimeout(600);
  const r = await p.evaluate(() => [...document.querySelectorAll('.cfont button')].map(bt => { const s = bt.querySelector('span'), a = bt.getBoundingClientRect(), q = s.getBoundingClientRect(); return { n: s.textContent, tombol: Math.round(a.width), teks: Math.round(q.width), penuh: s.scrollWidth, keluar: q.left < a.left - .5 || q.right > a.right + .5 }; }));
  console.log(JSON.stringify(r));
  const box = await p.evaluate(() => { const r = document.querySelector('.cfont').getBoundingClientRect(); return { x: r.x - 10, y: r.y - 60, width: r.width + 20, height: r.height + 80 }; });
  await p.screenshot({ path: '/tmp/ek/capfont.png', clip: box });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
