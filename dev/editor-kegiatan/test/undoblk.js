// Ctrl+Z / Ctrl+Shift+Z, kotak seleksi di timeline, dan hapus kutipan ikut menghapus footagenya
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1800);
  await p.setInputFiles('#inClips', ['test/land1.mp4','test/land2.mp4','test/uji169.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 120000 });
  await p.evaluate(() => { ['0','1','2'].forEach(i => { const b = document.querySelector('.bit[data-bi="'+i+'"] .pl'); if (b) b.click(); }); });
  await p.waitForTimeout(3000);
  const n0 = await p.evaluate(() => __app.clips.length);
  console.log('klip awal:', n0);

  // === 1. KOTAK SELEKSI: seret di area kosong timeline
  const inner = await p.evaluate(() => { const r = document.getElementById('inner').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  // mulai dari area kosong (bawah klip video), seret menutupi seluruh lebar klip
  await p.mouse.move(inner.x + 3, inner.y + inner.h - 8);
  await p.mouse.down();
  await p.mouse.move(inner.x + 400, inner.y + 20, { steps: 12 });
  const box = await p.evaluate(() => { const b = document.getElementById('tlBox'); return b ? { disp: getComputedStyle(b).display, w: Math.round(b.getBoundingClientRect().width) } : null; });
  console.log('kotak seleksi saat seret:', JSON.stringify(box));
  await p.mouse.up(); await p.waitForTimeout(600);
  console.log('klip .msel:', await p.evaluate(() => document.querySelectorAll('.seg.msel').length));

  // === 2. HAPUS via Delete
  await p.keyboard.press('Delete'); await p.waitForTimeout(900);
  const n1 = await p.evaluate(() => __app.clips.length);
  console.log('setelah Delete:', n1, '(sebelumnya', n0 + ')');

  // === 3. CTRL+Z mengembalikan
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1200);
  const n2 = await p.evaluate(() => __app.clips.length);
  console.log('setelah Ctrl+Z:', n2, n2 === n0 ? 'KEMBALI (benar)' : 'SALAH');
  // Ctrl+Shift+Z mengulang
  await p.keyboard.press('Control+Shift+z'); await p.waitForTimeout(1200);
  console.log('setelah Ctrl+Shift+Z:', await p.evaluate(() => __app.clips.length));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1200);
  console.log('Ctrl+Z lagi:', await p.evaluate(() => __app.clips.length));

  // === 4. HAPUS KUTIPAN → footagenya ikut
  await p.evaluate(() => {
    const cs = __app.clips;
    __app.S.vos = [{ id: 'v900', key: 'k900', name: 'ww', a: 0, d: 12, t: 0, vol: 1, face: 1 }];
    cs[0].vo = 'v900'; cs[0].vr = 'n'; cs[0].lenX = 4;
    if (cs[1]) { cs[1].vo = 'v900'; cs[1].vr = 's'; cs[1].lenX = 4; }
    buildTimeline(); draw();
  });
  await p.waitForTimeout(800);
  const sebelum = await p.evaluate(() => ({ klip: __app.clips.length, vo: __app.clips.filter(c => c.vo).length }));
  await p.evaluate(() => { const v = __app.S.vos[0]; S.vos = S.vos.filter(x => x.id !== v.id);
    clips = clips.filter(c => c.vo !== v.id); buildTimeline(); draw(); });
  await p.waitForTimeout(600);
  console.log('kutipan dihapus → klip:', sebelum.klip, '→', await p.evaluate(() => __app.clips.length), '| sisa ber-vo:', await p.evaluate(() => __app.clips.filter(c => c.vo).length));
  console.log('errors', errs.slice(0,4)); await b.close();
})();
