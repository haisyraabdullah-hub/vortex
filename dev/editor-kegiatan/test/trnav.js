// Navigasi sambungan Transisi dirapikan (19 Des 2026): satu baris, tombol 32 px, teks tidak turun baris
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2000);
  await p.click('.jn[data-jn] >> nth=-1'); await p.waitForTimeout(700);
  const r = await p.evaluate(() => { const n = document.querySelector('#sheet .trnav'), t = n && n.querySelector('.trj-title'); return n ? { h: Math.round(n.getBoundingClientRect().height), teksH: Math.round(t.getBoundingClientRect().height), teks: t.textContent, induk: document.getElementById('sheet').parentNode.id } : null; });
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  ok(r && r.h <= 48 && r.teksH <= 22, 'satu baris rapi ' + JSON.stringify(r));
  await p.click('#sheet [data-a="trPrevJ"]').catch(() => {}); await p.waitForTimeout(400);
  const box = await p.evaluate(() => { const q = document.getElementById('sheet').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: 360 }; });
  await p.screenshot({ path: '/tmp/out/trnav.png', clip: box });
  console.log('errors', errs); await b.close(); })();
