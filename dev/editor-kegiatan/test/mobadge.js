// Label motion di timeline kecil & bisa diklik → menu Motion di kiri; kartu "Tanpa motion" menghapus motion (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.clips[1].mo = { id: 'zoomSlow' }; buildTimeline(); drawTL(); commit(); }); await p.waitForTimeout(400);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const bd = await p.evaluate(() => { const e = document.querySelector('.seg .mobd'), s = e.closest('.seg'); return { h: Math.round(e.getBoundingClientRect().height), sh: Math.round(s.getBoundingClientRect().height), teks: e.textContent }; });
  ok(bd.h <= 18, `label "${bd.teks}" tinggi ${bd.h} px (klip ${bd.sh} px)`);
  await p.screenshot({ path: '/tmp/out/mobadge.png', clip: { x: 100, y: 735, width: 800, height: 70 } });
  await p.click('.seg .mobd'); await p.waitForTimeout(800);
  const st = await p.evaluate(() => ({ terbuka: document.getElementById('sheet').classList.contains('on'), induk: document.getElementById('sheet').parentNode.id, kartuTanpa: !!document.querySelector('.mog .mono'), pilih: (document.querySelector('.moi.on span') || {}).textContent }));
  ok(st.terbuka && st.induk === 'bin' && st.pilih === 'Zoom pelan', 'klik label → menu Motion di panel kiri ' + JSON.stringify(st));
  await p.screenshot({ path: '/tmp/out/mopanel.png', clip: { x: 0, y: 40, width: 420, height: 560 } });
  await p.click('.mog .mono'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ mo: __app.clips[1].mo || null, label: document.querySelectorAll('.seg .mobd').length, on: !!document.querySelector('.mog .mono.on') }));
  ok(!r.mo && r.label === 0 && r.on, 'Tanpa motion → motion dihapus ' + JSON.stringify(r));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!(__app.clips[1].mo && __app.clips[1].mo.id === 'zoomSlow')), 'Ctrl+Z mengembalikan motion');
  console.log('errors', errs); await b.close(); })();
