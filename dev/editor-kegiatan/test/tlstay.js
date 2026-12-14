// Desktop: klik klip / sambungan / gulir timeline TIDAK menggeser deretan klip (seperti CapCut); hanya garis playhead yang pindah.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4', 'test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 4 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(700); }
  await p.waitForTimeout(3000);   // tunggu penyesuaian playhead sesudah tambah klip (900/2500 ms)
  await p.evaluate(() => setZoom(3));   // timeline lebih panjang dari layar
  await p.waitForTimeout(400);
  const sc = () => p.evaluate(() => ({ sl: Math.round(document.querySelector('.scroller').scrollLeft), T: +document.getElementById('tcNow').textContent.split(':').slice(-2).join('.'),
    phd: Math.round(parseFloat(document.querySelector('.tlw .phd').style.left)), vis: document.querySelector('.tlw .phd').style.visibility }));
  await p.evaluate(() => { const s = document.querySelector('.scroller'); s.scrollLeft = 600; });
  await p.waitForTimeout(400);
  const a0 = await sc(); console.log('awal (digulir 600):', JSON.stringify(a0));
  let ok = true;
  const vis = await p.evaluate(() => [...document.querySelectorAll('.seg[data-id]')].map(e => { const r = e.getBoundingClientRect(), s = document.querySelector('.scroller').getBoundingClientRect(); return { id: e.dataset.id, x: r.x + 30, y: r.y + r.height / 2, in: r.x + 30 > s.x && r.x + 30 < s.right - 40 }; }).filter(x => x.in));
  for (const v of vis.slice(0, 3)) {
    await p.mouse.click(v.x, v.y); await p.waitForTimeout(500);
    const s = await sc(); console.log('klik klip', v.id, '→', JSON.stringify(s)); if (Math.abs(s.sl - a0.sl) > 1) ok = false;
  }
  const jns = await p.evaluate(() => [...document.querySelectorAll('.jn[data-jn]')].map(j => { const r = j.getBoundingClientRect(), s = document.querySelector('.scroller').getBoundingClientRect(); return { k: j.dataset.jn, x: r.x + r.width / 2, y: r.y + r.height / 2, in: r.x > s.x + 20 && r.right < s.right - 20 }; }).filter(x => x.in));
  for (const j of jns.slice(0, 2)) {
    await p.mouse.click(j.x, j.y); await p.waitForTimeout(600);
    const s = await sc(); console.log('klik sambungan', j.k, '→', JSON.stringify(s), 'panel:', await p.evaluate(() => document.getElementById('sheet').parentNode.id)); if (Math.abs(s.sl - a0.sl) > 1) ok = false;
  }
  // gulir dengan roda: playhead (T) tidak berubah
  const tb = await p.evaluate(() => __app.T !== undefined ? __app.T : null);
  const box = await p.evaluate(() => { const r = document.querySelector('.scroller').getBoundingClientRect(); return { x: r.x + 300, y: r.y + 60 }; });
  await p.mouse.move(box.x, box.y); await p.mouse.wheel(400, 0); await p.waitForTimeout(500);
  const s2 = await sc(); console.log('setelah gulir roda:', JSON.stringify(s2));
  console.log('putar 3 dtk…'); await p.keyboard.press('Space'); await p.waitForTimeout(3000); await p.keyboard.press('Space'); await p.waitForTimeout(300);
  console.log('setelah putar:', JSON.stringify(await sc()));
  await p.screenshot({ path: '/tmp/tlstay.png' });
  console.log('TIDAK MELONCAT:', ok, 'errors', errs);
  await b.close();
})();
