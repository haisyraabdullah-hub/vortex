const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +process.env.W || 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => __app.openTool('adjust')); await p.waitForTimeout(2000);
  const st = () => p.evaluate(() => { const t = [...document.querySelectorAll('.atabs')].find(e => e.offsetWidth); const bs = [...t.querySelectorAll('button')]; return { sl: Math.round(t.scrollLeft), cw: t.clientWidth, sw: t.scrollWidth, end: !t.parentElement.classList.contains('more'), arr: !!(t.parentElement.querySelector('.atar.r') && t.parentElement.querySelector('.atar.r').offsetWidth), gap: bs[1].offsetLeft - bs[0].offsetLeft - bs[0].offsetWidth, cut: bs.some(b => b.scrollWidth > b.offsetWidth) }; });
  const ok = (n, v) => console.log((v ? 'OK   ' : 'GAGAL') + ' ' + n);
  const a = await st(); ok('jarak antar tab ' + a.gap + ' px, tidak terpotong', a.gap >= 14 && !a.cut);
  ok('bisa digeser (isi ' + a.sw + ' > lebar ' + a.cw + ')', a.sw > a.cw || a.end); ok('panah › tampil saat masih ada tab', a.sw <= a.cw || a.arr);
  if (a.arr) { await p.evaluate(() => [...document.querySelectorAll('.atar.r')].find(e => e.offsetWidth).click()); await p.waitForTimeout(700); const k = await st(); ok('klik panah › menggeser (' + k.sl + ')', k.sl > 0); ok('panah hilang di ujung', !k.arr); await p.screenshot({ path: '/tmp/ek/atab3.png', clip: { x: 0, y: 40, width: 440, height: 140 } }); await p.evaluate(() => [...document.querySelectorAll('.atabs')].find(e => e.offsetWidth).scrollLeft = 0); await p.waitForTimeout(600); }
  const t = await p.$('.atabs >> visible=true'); const bb = await t.boundingBox();
  await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.wheel(0, 300); await p.waitForTimeout(600);
  const c = await st(); ok('roda mouse menggeser ke kanan (' + c.sl + ')', a.sw <= a.cw || c.sl > 0); ok('ujung kanan: tanda pudar hilang', c.end);
  await p.evaluate(() => { const t = [...document.querySelectorAll('.atabs')].find(e => e.offsetWidth); t.scrollLeft = 0; }); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/ek/atab0.png', clip: { x: 0, y: 40, width: 440, height: 140 } }); await p.click('[data-a="adjTab"][data-v="lain"]'); await p.waitForTimeout(500);
  const d = await st(); ok('tab Lainnya aktif tetap terlihat', d.sl + d.cw >= d.sw - 2);
  await p.screenshot({ path: '/tmp/ek/atab2.png', clip: { x: 0, y: 40, width: 440, height: 140 } });
  console.log('errors', errs); await b.close();
})();
