// Kolom isian desktop dirampingkan (19 Des 2026): tinggi ≈38 px, huruf 14 px; HP tetap besar
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.evaluate(() => { __app.S.lts = [{ id: 'l1', t: .3, raw: { name: 'Hanif Faisol Nurofiq', title: 'Wamenko Bidang Pangan' }, name: 'Hanif Faisol Nurofiq', title: 'Wamenko Bidang Pangan', d: 3 }]; refreshLTS();});
  await p.evaluate(() => openLtEdit ? openLtEdit('l1') : null).catch(() => {}); await p.waitForTimeout(600);
  const r = await p.evaluate(() => { const i = document.querySelector('#sheet [data-lf="name"]'); if (!i) return null; const q = i.getBoundingClientRect(); return { h: Math.round(q.height), fs: getComputedStyle(i).fontSize }; });
  ok(r && r.h <= 40 && r.fs === '14px', 'desktop: kolom Nama ramping ' + JSON.stringify(r));
  await p.evaluate(() => { const sh = document.getElementById('sheet'); sh.scrollTop = 0; });
  const q = await p.evaluate(() => { const r = document.getElementById('sheet').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: 420 }; }); await p.screenshot({ path: '/tmp/out/fldsize.png', clip: q });
  const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const m = await ctx.newPage();
  await m.goto('http://127.0.0.1:8765/index.html?home=0'); await m.waitForFunction(() => window.__app); await m.waitForTimeout(1200);
  await m.evaluate(() => { __app.S.lts = [{ id: 'l1', t: .3, raw: { name: 'A', title: 'B' }, name: 'A', title: 'B', d: 3 }]; refreshLTS(); }); await m.evaluate(() => openLtEdit('l1')).catch(() => {}); await m.waitForTimeout(600);
  const h = await m.evaluate(() => { const i = document.querySelector('#sheet [data-lf="name"]'); return i ? Math.round(i.getBoundingClientRect().height) : null; });
  ok(h >= 40, 'HP: kolom tetap besar (' + h + ' px)');
  console.log('errors', errs); await b.close(); })();
