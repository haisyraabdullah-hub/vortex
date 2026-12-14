// Kolase: pilihan "Tampilkan header (logo atas)" — bawaan mati (header hilang), nyala = header tampil di pratinjau kolase & hasil; bisa diubah lagi tanpa menyusun ulang
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.evaluate(() => __app.setT(.2));
  await p.click('#railL [data-tool="col"]'); await p.waitForTimeout(500);
  await p.click('#kop [data-kslot="0"]'); await p.setInputFiles('#inCol', ['test/movtest1.mov', 'test/movtest2.mov']); await p.waitForTimeout(2500);
  console.log('sakelar ada:', await p.evaluate(() => !!document.getElementById('kHdr')), 'bawaan:', await p.evaluate(() => document.getElementById('kHdr').checked));
  // terang area header (atas tengah) — header = logo di pojok kanan atas; ukur pita atas kanan
  const topLum = sel => p.evaluate(sel => { const c = document.querySelector(sel); const g = document.createElement('canvas'); g.width = 60; g.height = 100; const x = g.getContext('2d'); x.drawImage(c, 0, 0, 60, 100); const d = x.getImageData(0, 0, 60, 100).data; let s = 0, n = 0; for (let yy = 0; yy < 8; yy++) for (let xx = 30; xx < 60; xx++) { const i = (yy * 60 + xx) * 4; s += Math.abs(d[i] - d[i + 4 * 60 * 20]) + 0; n++; } return Math.round(s / n); }, sel);
  const hdrPix = sel => p.evaluate(sel => { const c = document.querySelector(sel); const g = document.createElement('canvas'); g.width = c.width; g.height = c.height; const x = g.getContext('2d'); x.drawImage(c, 0, 0); return x.getImageData(0, 0, c.width, Math.round(c.height * .06)).data.reduce((a, v, i) => i % 4 === 3 ? a : a + v, 0); }, sel);
  const pv0 = await hdrPix('#colPv');
  await p.click('#kHdr'); await p.waitForTimeout(400);
  const pv1 = await hdrPix('#colPv');
  console.log('pratinjau kolase: header berubah saat sakelar dinyalakan:', pv0 !== pv1);
  await p.screenshot({ path: '/tmp/colhdr-pv.png' });
  await p.click('#kop .go'); await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 60000 }); await p.waitForTimeout(2500);
  const st = await p.evaluate(() => { const sg = __app.segs.find(s => s.c && s.c.col); return { hdr: sg.c.col.hdr, t: (sg.start + sg.end) / 2 }; });
  console.log('kolase tersimpan hdr =', st.hdr);
  await p.evaluate(t => __app.setT(t), st.t); await p.waitForTimeout(1500);
  const on = await hdrPix('#cv');
  // matikan lewat Ubah kolase (tanpa susun ulang)
  await p.evaluate(() => { const sg = __app.segs.find(s => s.c && s.c.col); sg.c.col.hdr = false; draw(); }); await p.waitForTimeout(500);
  const off = await hdrPix('#cv');
  console.log('pratinjau timeline di tengah kolase: header nyala vs mati berbeda:', on !== off, '(nyala', on, '· mati', off, ')');
  await p.evaluate(() => { const sg = __app.segs.find(s => s.c && s.c.col); sg.c.col.hdr = true; draw(); }); await p.waitForTimeout(500);
  const r = await p.evaluate(() => { const r = document.getElementById('cv').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await p.screenshot({ path: '/tmp/colhdr-on.png', clip: r });
  console.log('errors', errs); await b.close(); })();
