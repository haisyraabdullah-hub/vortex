// Kolase 16:9: seret isi kotak LANGSUNG di layar pratinjau (kiri/kanan) → ox berubah, kotak panel kiri ikut, tersimpan setelah Pasang
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app);
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); s.ratio = '169'; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(s)); }); await p.reload(); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.click('#railL [data-tool="col"]'); await p.waitForTimeout(500);
  await p.click('#kop [data-kslot="0"]'); await p.setInputFiles('#inCol', ['test/land1.mp4', 'test/land2.mp4']); await p.waitForTimeout(3000);
  const box = await p.evaluate(() => { const r = document.getElementById('colPv').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const slotPos = () => p.evaluate(() => { const el = document.querySelector('#kop [data-kslot="0"] video, #kop [data-kslot="0"] img'); return el && el.style.objectPosition; });
  console.log('label:', await p.evaluate(() => document.getElementById('colPvL').textContent), '· kotak 1 sebelum:', await slotPos());
  await p.screenshot({ path: '/tmp/colpvdrag0.png', clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
  // seret kotak kiri ke kanan 120 px
  const sx = box.x + box.w * .25, sy = box.y + box.h * .5;
  await p.mouse.move(sx, sy); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(sx + i * 12, sy); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(400);
  console.log('kotak 1 sesudah seret ke kanan:', await slotPos());
  await p.screenshot({ path: '/tmp/colpvdrag1.png', clip: { x: box.x, y: box.y, width: box.w, height: box.h } });
  // seret kotak kanan ke kiri
  const tx = box.x + box.w * .75; await p.mouse.move(tx, sy); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(tx - i * 12, sy); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(400);
  console.log('kotak 2 sesudah seret ke kiri:', await p.evaluate(() => { const el = document.querySelector('#kop [data-kslot="1"] video, #kop [data-kslot="1"] img'); return el && el.style.objectPosition; }));
  await p.click('#kop .go'); await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 90000 }); await p.waitForTimeout(2000);
  console.log('tersimpan di kolase:', JSON.stringify(await p.evaluate(() => { const sg = __app.segs.find(s => s.c && s.c.col); return sg.c.col.parts.map(q => ({ slot: q.slot, ox: q.ox, oy: q.oy })); })));
  console.log('errors', errs); await b.close(); })();
