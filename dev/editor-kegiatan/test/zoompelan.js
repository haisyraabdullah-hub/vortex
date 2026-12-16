// Menu Efek dihapus; Motion punya "Zoom pelan" (zoomSlow, 100% → 110% linear sepanjang klip). Juga migrasi c.fx 'zoom' lama.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/TUNNEL|404|AudioContext/.test(m.text())) errs.push(m.text()); });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inClips', ['test/slowsrc.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3000);
  console.log('ikon Efek tampil (harus false):', await p.evaluate(() => { const e = document.querySelector('[data-tool="fx"]'); return !!(e && e.offsetParent); }));
  const seg = await p.evaluate(() => { const r = document.querySelector('.seg[data-id]').getBoundingClientRect(); return { x: r.x + 40, y: r.y + r.height / 2 }; });
  await p.mouse.click(seg.x, seg.y); await p.waitForTimeout(800);
  console.log('tombol Efek di Properti/ctxbar (harus 0):', await p.evaluate(() => document.querySelectorAll('[data-c="fx"],[data-irt="fx"]').length));
  await p.click('#tools [data-tool="mo"]'); await p.waitForTimeout(1000);
  console.log('item Motion:', await p.evaluate(() => [...document.querySelectorAll('.moi span')].map(x => x.textContent).join(', ')));
  await p.click('.moi[data-mo="zoomSlow"]'); await p.waitForTimeout(800);
  const st = await p.evaluate(() => { const c = __app.clips[0], sg = __app.segs.find(s => s.c === c), L = sg.end - sg.start;
    return { mo: c.mo, aktif: !!document.querySelector('.moi.on[data-mo="zoomSlow"]'), skala: [0, .5, 1].map(f => +motionAt(c, L * f, L).sx.toFixed(3)) }; });
  console.log('Zoom pelan:', JSON.stringify(st), '(skala harus 1 → 1,05 → 1,1)');
  await p.evaluate(() => { const c = __app.clips[0], sg = __app.segs.find(s => s.c === c); __app.setT(sg.end - .1); }); await p.waitForTimeout(600);
  await p.screenshot({ path: '/tmp/zoompelan.png' });
  // migrasi proyek lama: c.fx 'zoom' → Motion Zoom pelan, efek warna hilang
  const mig = await p.evaluate(() => { const c = __app.clips[0]; delete c.mo; c.fx = 'zoom'; __app.S.grade = true; buildTimeline(); return { mo: c.mo, fx: c.fx, grade: __app.S.grade, fxOf: fxOf(c) }; });
  console.log('migrasi fx zoom:', JSON.stringify(mig));
  // HP: ikon Efek juga hilang
  const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const h = await ctx.newPage();
  h.on('pageerror', e => errs.push('HP ' + e.message));
  await h.goto('http://127.0.0.1:8765/index.html?home=0'); await h.waitForFunction(() => window.__app); await h.waitForTimeout(1500);
  console.log('HP ikon Efek tampil (harus false):', await h.evaluate(() => { const e = document.querySelector('#tools [data-tool="fx"]'); return !!(e && e.offsetParent); }));
  console.log('errors', errs); await b.close();
})();
