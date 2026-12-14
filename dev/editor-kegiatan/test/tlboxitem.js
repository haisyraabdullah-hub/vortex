// Menyeret caption / lower third / musik TIDAK memunculkan kotak seleksi; seret dari area kosong tetap memilih klip
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/land1.mp4', 'test/land2.mp4']); await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.capItems = [{ id: 1, t: 1, text: 'Caption satu' }, { id: 2, t: 5, text: 'Caption dua' }]; __app.S.capOn = true; buildTimeline(); drawTL(); });
  await p.waitForTimeout(800);
  const st = () => p.evaluate(() => ({ kotak: (document.getElementById('tlBox') || {}).style ? document.getElementById('tlBox').style.display : 'none', terpilih: document.querySelectorAll('.seg.msel').length }));
  const seret = async (sel, dx, dy = 0) => { const r = await p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.x + Math.min(30, q.width / 2), y: q.y + q.height / 2 }; }, sel); if (!r) return 'tidak ada ' + sel;
    await p.mouse.move(r.x, r.y); await p.mouse.down(); let mid; for (let i = 1; i <= 12; i++) { await p.mouse.move(r.x + dx * i / 12, r.y + dy * i / 12); await p.waitForTimeout(15); if (i === 8) mid = await st(); } await p.mouse.up(); await p.waitForTimeout(300); return { saatSeret: mid, sesudah: await st() }; };
  console.log('seret caption      :', JSON.stringify(await seret('.mk.cap', 90)));
  console.log('seret musik        :', JSON.stringify(await seret('.aud', 80)));
  console.log('seret klip (urut)  :', JSON.stringify(await seret('.seg[data-id]', 120)));
  // area kosong: di jalur teks setelah caption terakhir, seret ke atas melintasi klip
  const emp = await p.evaluate(() => { const to = document.getElementById('to').getBoundingClientRect(), tv = document.getElementById('tv').getBoundingClientRect(); return { x: tv.x + 20, y: to.y + to.height - 4 }; });
  await p.mouse.move(emp.x, emp.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(emp.x + 300 * i / 12, emp.y - 120 * i / 12); await p.waitForTimeout(15); } const mid = await st(); await p.mouse.up(); await p.waitForTimeout(300);
  console.log('seret area kosong  :', JSON.stringify({ saatSeret: mid, sesudah: await st() }), '(harus kotak tampil & klip terpilih)');
  console.log('errors', errs); await b.close(); })();
