// Motion lewat menu KIRI (jalur sekarang) + seret ke klip timeline
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2400);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => { const r = document.querySelector('[data-pgr="169"]'); if (r) r.click(); }); await p.waitForTimeout(3500);
  await p.setInputFiles('#inClips', ['test/uji169.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1200);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2200);
  const box = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 }; });
  await p.mouse.click(box.x, box.y); await p.waitForTimeout(1000);
  console.log('menu Motion di kiri:', await p.evaluate(() => !!document.querySelector('[data-tool="mo"]')));
  await p.evaluate(() => document.querySelector('[data-tool="mo"]').click()); await p.waitForTimeout(1500);
  console.log('panel Motion:', await p.evaluate(() => { const sh = document.getElementById('sheet'); const cv = sh.querySelector('.moi canvas'); const r = cv.getBoundingClientRect();
    return { on: sh.classList.contains('on'), induk: sh.parentNode.id, judul: document.getElementById('shTitle').textContent,
      kartu: sh.querySelectorAll('.moi').length, kanvas: [Math.round(r.width), Math.round(r.height)], persegi: Math.abs(r.width - r.height) < 2 }; }));
  // seret kartu ke klip
  const k = await p.evaluate(() => { const c = document.querySelectorAll('.mog [data-mo]')[2]; const r = c.getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2, id: c.dataset.mo }; });
  const sg = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); const r = s.getBoundingClientRect(); return { x: r.x + r.width/2, y: r.y + r.height/2 }; });
  await p.mouse.move(k.x, k.y); await p.mouse.down(); await p.mouse.move(sg.x, sg.y, { steps: 16 }); await p.mouse.up(); await p.waitForTimeout(1600);
  console.log('seret motion:', k.id, '→ clip.mo:', await p.evaluate(() => (__app.clips[0] || {}).mo), '| label:', await p.evaluate(() => { const m = document.querySelector('.seg .mobd'); return m ? m.textContent : null; }));
  console.log('errors', errs.slice(0,3)); await b.close();
})();
