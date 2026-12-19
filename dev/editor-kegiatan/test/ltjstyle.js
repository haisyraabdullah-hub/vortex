// Jabatan lower third bisa Tebal / Miring (19 Des 2026): tombol B / I di Edit lower third › Teks, gambar jabatan berubah, gaya Garis Emas & Bilah Samping
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.ltJB = false; __app.S.ltJI = false; __app.S.lts = [{ id: 'l1', t: .3, raw: { name: 'drh. Suparmi, MS', title: 'Kadis Perkebunan dan Peternakan Kalsel' }, name: 'drh. Suparmi, MS', title: 'Kadis Perkebunan dan Peternakan Kalsel', d: 4 }]; refreshLTS(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(500); await p.click('.mk.lt[data-lt="l1"]'); await p.waitForTimeout(800);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  const shot = () => p.evaluate(async () => { await document.fonts.ready; const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d'); x.fillStyle = '#556070'; x.fillRect(0, 0, 1080, 1920); drawLTAlt(x, __app.S.lts[0], 2, __app.S.ltStyle || 'garis'); return cv.toDataURL('image/png'); });
  const n = await p.$$eval('#sheet [data-a="ltJ"]', b => b.length); ok(n === 2, 'tombol B dan I ada di Edit lower third');
  const base = await shot();
  await p.click('#sheet [data-a="ltJ"][data-v="ltJB"]'); await p.waitForTimeout(400); const bold = await shot();
  await p.click('#sheet [data-a="ltJ"][data-v="ltJI"]'); await p.waitForTimeout(800); const bi = await shot();
  const st = await p.evaluate(() => ({ B: __app.S.ltJB, I: __app.S.ltJI, onB: document.querySelector('#sheet [data-v="ltJB"]').classList.contains('on'), onI: document.querySelector('#sheet [data-v="ltJI"]').classList.contains('on') }));
  ok(st.B && st.I && st.onB && st.onI, 'Tebal & Miring aktif ' + JSON.stringify(st));
  ok(base !== bold && bold !== bi, 'gambar jabatan berubah (biasa ≠ tebal ≠ tebal miring)');
  await p.evaluate(() => { __app.S.ltStyle = 'bilah'; }); const bil = await shot(); await p.evaluate(() => { __app.S.ltJB = false; __app.S.ltJI = false; }); const bil0 = await shot();
  ok(bil !== bil0, 'Bilah Samping juga ikut');
  const fs = require('fs'); [['biasa', base], ['tebal', bold], ['tebalmiring', bi]].forEach(([n, d]) => fs.writeFileSync(`/tmp/out/ltj_${n}.png`, Buffer.from(d.split(',')[1], 'base64')));
  await p.evaluate(() => { __app.S.ltStyle = 'garis'; __app.S.ltJB = true; renderSheet(); }); await p.waitForTimeout(300); { const q = await p.evaluate(() => { const r = document.getElementById('insp').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: 520 }; }); await p.screenshot({ path: '/tmp/out/ltjpanel.png', clip: q }); }
  console.log('errors', errs); await b.close(); })();
