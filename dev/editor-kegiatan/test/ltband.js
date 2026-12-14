// Proyek 16:9 di atas gambar terang: lower third (semua gaya) + caption (semua gaya) — cari pita gelap selebar layar
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ ratio: '169' })); } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', [process.argv[2] || 'test/bright.jpg']); await p.waitForTimeout(2000); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const S = __app.S; S.opOn = false; S.ftOn = false; S.capOn = true; S.capItems = [{ id: 'c1', t: 4.5, text: 'FASILITAS TENDA JAMA\'AH', raw: 'Fasilitas tenda jama\'ah', d: 3 }]; S.lts = [{ id: 'l1', t: .5, d: 3.5, raw: { name: 'drh. Suparmi, MS', title: 'Kadis Perkebunan dan Peternakan Kalsel' } }]; __app.clips[0].lenX = 12; __app.clips[0].len = 12; __app.buildTimeline(); __app.refreshLTS(); window.__lts = __app.lts.length; });
  for (const lt of ['label', 'garis', 'kapsul']) { await p.evaluate(s => { __app.S.ltStyle = s; __app.tcacheReset(); __app.setT(2.5); __app.render(2.5); }, lt); await p.waitForTimeout(900); await p.evaluate(() => { __app.setT(2.6); __app.render(2.6); }); await p.waitForTimeout(600);
    const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync('/tmp/ek/band_lt_' + lt + '.jpg', Buffer.from(u.split(',')[1], 'base64')); }
  for (const cs of ['aksen', 'kotak', 'sorot']) { await p.evaluate(s => { __app.S.capStyle = s; __app.tcacheReset(); __app.setT(6); __app.render(6); }, cs); await p.waitForTimeout(900); await p.evaluate(() => { __app.setT(6.1); __app.render(6.1); }); await p.waitForTimeout(600);
    const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync('/tmp/ek/band_cap_' + cs + '.jpg', Buffer.from(u.split(',')[1], 'base64')); }
  console.log('LTS', await p.evaluate(() => JSON.stringify(__app.lts.map(l => [l.t, l.d, l.name])))); console.log('errors', errs); await b.close(); })();
