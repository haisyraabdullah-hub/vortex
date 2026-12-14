// 16:9: semua template judul (thumbnail) — cek muat di layar
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ ratio: '169' })); } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/land1.mp4']); await p.waitForTimeout(2000); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const A = __app; A.S.opFull = 'Cegah Stunting Sejak Dini, Disbunnak Kalsel Kampanyekan Makan Telur dan Minum Susu'; A.S.opPV = 0; Object.assign(A.S, A.parseTitle(A.S.opFull)); A.buildTimeline(); });
  const sts = ['pjAnt', 'pjOsw', 'pjBeb', 'pjEdk', 'pjPsn', 'pjRtm', 'pjPtMir', 'pjPtKap', 'pjPtTum', 'pjPtGar', 'pdDuo', 'pdTT'];
  await p.evaluate(() => { __app.setT(2.6); }); await p.waitForTimeout(1500);
  for (const st of sts) { await p.evaluate(st => { __app.S.opStyle = st; __app.tcacheReset && __app.tcacheReset(); __app.render(2.6); }, st); await p.waitForTimeout(150); await p.evaluate(() => __app.render(2.6));
    const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .85)); fs.writeFileSync(`/tmp/ek/t169_${st}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  console.log('errors', errs); await b.close();
})();
