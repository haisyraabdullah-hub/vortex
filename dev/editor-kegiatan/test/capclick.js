// Desktop: klik caption di timeline = langsung Edit caption di Properti (tanpa fokus ke kotak teks); seret caption = tidak membuka edit
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.capItems = [{ id: 'c1', t: 1, text: 'Caption satu' }, { id: 'c2', t: 4.5, text: 'Caption dua' }]; __app.S.capOn = true; if (typeof refreshCaps === 'function') refreshCaps(); buildTimeline(); drawTL(); }); await p.waitForTimeout(500);
  const st = () => p.evaluate(() => { const sh = document.getElementById('sheet'), ta = sh.querySelector('[data-cf="text"]'); return { edit: sh.classList.contains('on') && !!ta, induk: sh.parentNode.id, isi: ta ? ta.value : '', fokusTeks: document.activeElement === ta, rail: !!document.querySelector('#insp .irail') }; });
  // seret dulu: tidak boleh membuka edit
  const r = await p.evaluate(() => { const q = document.querySelector('.mk.cap').getBoundingClientRect(); return { x: q.x + 20, y: q.y + q.height / 2 }; });
  await p.mouse.move(r.x, r.y); await p.mouse.down(); for (let i = 1; i <= 8; i++) { await p.mouse.move(r.x + 6 * i, r.y); await p.waitForTimeout(15); } await p.mouse.up(); await p.waitForTimeout(400);
  const s0 = await st(); console.log(!s0.edit ? 'OK   ' : 'GAGAL', 'seret caption tidak membuka edit', JSON.stringify(s0));
  await p.click('.mk.cap[data-cap="c1"]'); await p.waitForTimeout(600);
  const s1 = await st(); console.log(s1.edit && s1.induk === 'insp' && s1.isi === 'Caption satu' && !s1.fokusTeks && s1.rail ? 'OK   ' : 'GAGAL', 'klik caption 1 → Edit caption', JSON.stringify(s1));
  await p.screenshot({ path: '/tmp/out/capclick.png', clip: { x: 1150, y: 0, width: 450, height: 700 } });
  await p.click('.mk.cap[data-cap="c2"]'); await p.waitForTimeout(600);
  const s2 = await st(); console.log(s2.edit && s2.isi === 'Caption dua' ? 'OK   ' : 'GAGAL', 'klik caption 2 → isi berganti', JSON.stringify(s2));
  console.log('errors', errs); await b.close(); })();
