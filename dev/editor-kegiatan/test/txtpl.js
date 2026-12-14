// Menu Teks desktop: tab Judul / Caption / Lower third berisi template (tanpa Media); 3 template caption & 3 lower third
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4']); await p.waitForTimeout(2000); for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500); console.log('TM', await p.evaluate(() => __app.TM));
  await p.evaluate(() => { const A = __app; A.S.capOn = true; A.S.capItems = [{ id: 'c1', t: 3.9, text: 'Disbunnak Kalsel bersama TP PKK membagikan telur kepada anak sekolah' }]; A.S.lts = [{ id: 'l1', raw: { name: 'drh. Suparmi', title: 'Kepala Dinas Perkebunan dan Peternakan' }, t: 6, d: 2.6 }]; A.refreshLTS(); A.buildTimeline(); });
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(800);
  console.log('panel', await p.textContent('#shTitle'), 'tabs', await p.$$eval('#shBody [data-a="txTab"]', l => l.map(x => x.textContent).join(',')), 'media terlihat', await p.evaluate(() => { const g = document.getElementById('binG'), r = g.getBoundingClientRect(), s = document.getElementById('sheet').getBoundingClientRect(); return !(s.top <= r.top && s.bottom >= r.bottom - 5); }), 'judul thumbs', await p.$$eval('#shBody [data-thumb]', l => l.length));
  await p.screenshot({ path: '/tmp/ek/tx1.png' });
  const shot = async (n, t) => { await p.evaluate(t => { __app.setT(t); __app.render(t); }, t); await p.waitForTimeout(900); await p.evaluate(t => __app.render(t), t); const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .85)); fs.writeFileSync(`/tmp/ek/tx_${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); };
  await p.click('#shBody [data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(1300); await p.screenshot({ path: '/tmp/ek/tx2.png' });
  for (const v of ['kotak', 'sorot']) { await p.click(`#shBody [data-a="capSt"][data-v="${v}"]`); await p.waitForTimeout(300); await shot('cap_' + v, 4.8); }
  await p.click('#shBody [data-a="txTab"][data-v="lt"]'); await p.waitForTimeout(1300); await p.screenshot({ path: '/tmp/ek/tx3.png' });
  for (const v of ['garis', 'kapsul']) { await p.click(`#shBody [data-a="ltSt"][data-v="${v}"]`); await p.waitForTimeout(300); await shot('lt_' + v, 7.4); }
  console.log('gaya', await p.evaluate(() => __app.S.capStyle + ' ' + __app.S.ltStyle));
  console.log('tombol + per kartu', await p.$$eval('#shBody .tplus', l => l.length), 'tombol besar', await p.$$eval('#shBody .txadd', l => l.length));
  const n0 = await p.evaluate(() => __app.S.lts.length);
  await p.click('#shBody [data-a="ltSt"][data-v="garis"] .tplus'); await p.waitForTimeout(500); console.log('+ LT garis →', await p.textContent('#shTitle'), await p.evaluate(() => __app.S.ltStyle));
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(500); await p.click('#shBody [data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(300);
  await p.click('#shBody [data-a="capSt"][data-v="kotak"] .tplus'); await p.waitForTimeout(500); console.log('+ caption kotak →', await p.textContent('#shTitle'), await p.evaluate(() => __app.S.capStyle));
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(500); await p.click('#shBody [data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(1300); await p.screenshot({ path: '/tmp/ek/tx4.png' });
  await p.click('#shBody [data-a="txTab"][data-v="judul"]'); await p.waitForTimeout(300); await p.click('#shBody [data-a="tpl"] .tplus'); await p.waitForTimeout(500); console.log('+ judul →', await p.textContent('#shTitle'));
  console.log('errors', errs); await b.close();
})();
