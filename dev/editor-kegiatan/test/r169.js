// Proyek 16:9: kanvas 1920×1080, klip landscape + tegak (latar buram), judul, lower third, caption, footer; export MP4 1920×1080
const { chromium } = require('playwright'); const fs = require('fs');
const EXP = process.argv[2] !== 'noexp';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ ratio: '169' })); } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  console.log('kanvas', await p.evaluate(() => { const c = document.getElementById('cv'), r = c.getBoundingClientRect(); return c.width + 'x' + c.height + ' tampil ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' tag ' + document.getElementById('ratioTag').textContent; }));
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/asn.mp4', 'test/land2.mp4']); await p.waitForTimeout(2500);
  for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500);
  await p.evaluate(() => { const A = __app; A.S.opFull = 'Cegah Stunting Sejak Dini, Disbunnak Kalsel Kampanyekan Makan Telur dan Minum Susu'; A.S.opPV = 0; Object.assign(A.S, A.parseTitle(A.S.opFull)); A.S.capOn = true; A.S.capItems = [{ id: 'c1', t: 7.4, text: 'Disbunnak Kalsel bersama TP PKK membagikan telur kepada anak sekolah di Banjarbaru' }]; A.S.lts = [{ id: 'l1', raw: { name: 'drh. Suparmi', title: 'Kepala Dinas Perkebunan dan Peternakan' }, t: 4.6, d: 2.6 }]; A.refreshLTS(); A.buildTimeline(); });
  console.log('urut', await p.evaluate(() => __app.segs.map(s => s.c.file && s.c.file.name + '@' + s.start.toFixed(1)).join(' '))); console.log('durasi', await p.evaluate(() => __app.TOTAL.toFixed(1)), 'segs', await p.evaluate(() => __app.segs.map(s => s.start.toFixed(1)).join(',')));
  const shot = async (t, n) => { await p.evaluate(t => { __app.setT(t); __app.render(t); }, t); await p.waitForTimeout(1500); await p.evaluate(t => { __app.setT(t + .01); __app.render(t + .01); }, t); await p.waitForTimeout(1200); await p.evaluate(t => __app.render(t), t);
    const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync(`/tmp/ek/r169_${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); };
  const sAt = await p.evaluate(() => { const s = __app.segs.find(s => s.c.file && s.c.file.name === 'asn.mp4'); return s ? s.start + .5 : 6; });
  await shot(2.2, 'judul'); await shot(5.9, 'lt'); await shot(8.2, 'cap'); await shot(sAt, 'tegak');
  await p.evaluate(() => __app.setT(6.2)); await p.waitForTimeout(800); await p.screenshot({ path: '/tmp/ek/r169_ui.png' });
  if (EXP) {
    const t0 = Date.now(); await p.click('#expBtn'); await p.click('#mGo');
    await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
    console.log('export', ((Date.now() - t0) / 1000).toFixed(1), 's;', await p.textContent('#mBody p'));
    const src = await p.getAttribute('#mBody video', 'src');
    const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
    fs.writeFileSync('/tmp/ek/r169.mp4', Buffer.from(b64, 'base64'));
  }
  console.log('errors', errs); await b.close();
})();
