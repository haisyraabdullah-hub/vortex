// Kolase setelah klip lain: putar melewati sambungan, cek gambar kolase bergerak (desktop & HP)
const { chromium, devices } = require('playwright'); const fs = require('fs');
const HP = process.argv[2] === 'hp';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const c = HP ? await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }) : await b.newContext({ viewport: { width: 1918, height: 1007 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  if (HP) { await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); } else { await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); }
  await p.waitForTimeout(3000);
  await p.evaluate(() => document.querySelector('[data-tool="col"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-kslot="0"]').click()); await p.setInputFiles('#inCol', ['test/asn.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2500);
  await p.evaluate(() => document.querySelector('button.go[data-kx="ok"]').click());
  await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 120000 }); await p.waitForTimeout(3000);
  const segs = await p.evaluate(() => __app.segs.filter(s => s.c).map(s => [s.c.col ? 'KOLASE' : s.c.name, +s.start.toFixed(2), +s.end.toFixed(2)]));
  console.log(HP ? 'HP' : 'DESKTOP', 'segs', JSON.stringify(segs));
  const ks = segs.find(s => s[0] === 'KOLASE');
  // putar dari 1 detik sebelum kolase
  const r = await (await p.$('.ruler')).boundingBox(); const pps = await p.evaluate(() => typeof PPS !== 'undefined' ? PPS : 0);
  await p.evaluate(t => { const sc = document.querySelector('.scroller'); }, 0);
  await p.evaluate(() => document.getElementById('playBtn').click());
  const fr = []; for (let k = 0; k < 14; k++) { await p.waitForTimeout(500); fr.push(await p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d'), d = x.getImageData(0, 700, c.width, 500).data; let s = 0; for (let i = 0; i < d.length; i += 97) s += d[i]; return [document.getElementById('tcNow').textContent, s]; })); }
  console.log(fr.map(f => f[0] + ':' + f[1]).join(' '));
  console.log('errors', errs.slice(0, 5)); await b.close();
})();
