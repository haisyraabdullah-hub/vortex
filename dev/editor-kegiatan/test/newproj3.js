// Alur persis pengguna: proyek 1 berisi footage → beranda → Proyek baru rasio SAMA → masih ada footage?
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-pgr="169"]').click()); await p.waitForTimeout(3500);
  await p.setInputFiles('#inClips', ['test/uji169.mp4', 'test/land1.mp4', 'test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1800);
  const a = await p.evaluate(() => ({ media: MEDIA.length, clips: __app.clips.length, bits: document.querySelectorAll('.bit').length }));
  console.log('PROYEK 1:', JSON.stringify(a));
  // ke beranda
  await p.evaluate(() => window.__app.showHome()); await p.waitForTimeout(3000);
  console.log('beranda terbuka:', await p.evaluate(() => document.getElementById('home').classList.contains('on') && document.getElementById('home').classList.contains('pg')));
  // Proyek baru, rasio sama (169)
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('[data-pgr="169"]').click()); await p.waitForTimeout(3000);
  const c = await p.evaluate(() => ({ media: MEDIA.length, clips: __app.clips.length,
    bitsDOM: document.querySelectorAll('.bit').length,
    namaDOM: [...document.querySelectorAll('.bit>span')].map(x => x.textContent),
    binN: document.getElementById('binN').textContent,
    kosongTampil: !!document.querySelector('.bin-e') }));
  console.log('PROYEK BARU:', JSON.stringify(c));
  const klik = await p.evaluate(() => { const bt = document.querySelector('.bit[data-bi="0"] .pl'); if (!bt) return 'tidak ada tombol +'; bt.click(); return 'klik + pada kartu lama'; });
  await p.waitForTimeout(1500);
  console.log('hasil klik kartu lama:', klik, '→ clips:', await p.evaluate(() => __app.clips.length));
  await p.screenshot({ path: '/tmp/ek/newproj3.png' });
  console.log('errors', errs.slice(0,3)); await b.close();
})();
