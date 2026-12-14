// Kolase: geser isi kotak (kepala tidak terpotong) + tombol Tengah + tersimpan di proyek
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1300);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.evaluate(() => document.querySelector('[data-tool="col"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-kslot="0"]').click());
  await p.setInputFiles('#inCol', ['test/foto.jpg', 'test/ord/video_2.mp4']); await p.waitForTimeout(3000);

  const kotak = await p.evaluate(() => [...document.querySelectorAll('.kop .ks.f')].map(x => {
    const m = x.querySelector('img,video'); return { slot: x.dataset.kslot, pos: m ? m.style.objectPosition : null, w: Math.round(x.getBoundingClientRect().width), h: Math.round(x.getBoundingClientRect().height) };
  }));
  console.log('kotak awal:', JSON.stringify(kotak));

  // SERET kotak pertama (foto) ke atas → oy harus mengecil (tampilkan bagian atas)
  const r = await p.evaluate(() => { const x = document.querySelector('.kop .ks.f[data-kslot="0"]'); const q = x.getBoundingClientRect(); return { x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
  await p.mouse.move(r.x, r.y); await p.mouse.down();
  await p.mouse.move(r.x, r.y - 40, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(600);
  const setelah = await p.evaluate(() => { const x = document.querySelector('.kop .ks.f[data-kslot="0"]'); const m = x.querySelector('img,video'); return m ? m.style.objectPosition : null; });
  console.log('setelah seret ke atas:', setelah, '(bagian Y harus < 50%)');

  // tombol Tengah muncul dan mengembalikan
  const adaTengah = await p.evaluate(() => !!document.querySelector('[data-kzero]'));
  console.log('tombol Tengah muncul:', adaTengah);
  if (adaTengah) { await p.evaluate(() => document.querySelector('[data-kzero]').click()); await p.waitForTimeout(500);
    console.log('setelah Tengah:', await p.evaluate(() => { const m = document.querySelector('.kop .ks.f[data-kslot="0"] img,.kop .ks.f[data-kslot="0"] video'); return m ? m.style.objectPosition : null; })); }

  // geser lagi lalu PASANG, periksa tersimpan di proyek
  await p.mouse.move(r.x, r.y); await p.mouse.down(); await p.mouse.move(r.x, r.y - 45, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(500);
  const sebelumPasang = await p.evaluate(() => { const m = document.querySelector('.kop .ks.f[data-kslot="0"] img,.kop .ks.f[data-kslot="0"] video'); return m ? m.style.objectPosition : null; });
  console.log('sebelum pasang:', sebelumPasang);
  await p.evaluate(() => document.querySelector('#kop .go').click());
  await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 200000 });
  await p.waitForTimeout(1500);
  const tersimpan = await p.evaluate(() => { const c = __app.clips.find(x => x.col); return c && c.col ? c.col.parts.map(q => ({ slot: q.slot, ox: q.ox, oy: q.oy })) : null; });
  console.log('tersimpan di proyek:', JSON.stringify(tersimpan));
  console.log('errors', errs); await b.close();
})();
