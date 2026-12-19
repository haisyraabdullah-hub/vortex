// Panel Header (menu Atur) dirapikan (19 Des 2026): slider sebaris, tanpa slider ganda, bagian berjudul, sakelar memunculkan sub-pengaturan
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.evaluate(() => { __app.S.rowOn = true; __app.S.bdOn = true; openTool('adjust'); }); await p.waitForTimeout(600);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const r = await p.evaluate(() => { const sh = document.getElementById('sheet'); return { rowH: sh.querySelectorAll('[data-s="rowH"]').length, judul: [...sh.querySelectorAll('.amu-h')].map(x => x.textContent.trim()), reset: !!sh.querySelector('[data-a="hdReset"]'), induk: sh.parentNode.id }; });
  ok(r.rowH === 1 && r.judul.length === 4 && r.reset, 'panel Header rapi ' + JSON.stringify(r));
  await p.click('#sheet [data-s="rowOn"]', { force: true }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector('#sheet [data-s="rowH"]') && !__app.S.rowOn), 'matikan baris logo → pengaturan logo mitra hilang');
  await p.evaluate(() => { const i = document.querySelector('#sheet [data-s="hdScale"]'); i.value = 110; i.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(200);
  ok(await p.evaluate(() => +__app.S.hdScale === 110 && document.querySelector('#sheet [data-s="hdScale"]').parentElement.querySelector('b').textContent === '110%'), 'slider ukuran jalan + angka berubah');
  const box = await p.evaluate(() => { const q = document.getElementById('sheet').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: Math.min(q.height, 820) }; });
  await p.evaluate(() => { __app.S.rowOn = true; renderSheet(); }); await p.waitForTimeout(300);
  await p.screenshot({ path: '/tmp/out/hdpanel.png', clip: box });
  console.log('errors', errs); await b.close(); })();
