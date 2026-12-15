const { chromium } = require('playwright');
(async () => {
  const q = process.argv[2] || '';
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://localhost:8765/index.html?home=0' + q); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => { const a = __app; const cl = a.clips || []; return { T: +a.T.toFixed(2), n: cl.length }; });
  const ends = () => p.evaluate(() => { const segs = __app.segs || []; const out = {}; segs.forEach(s => { if (!s.c.ou) out[(__app.clips || []).indexOf(s.c)] = +s.end.toFixed(2); }); return out; });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] [data-ba="add"]'); await p.waitForTimeout(4000);
  let s1 = await st(), e1 = await ends(); console.log(JSON.stringify(s1), JSON.stringify(e1));
  ok('klip 1: playhead di akhir klip', s1.n >= 1 && Math.abs(s1.T - e1[0]) < .1 && s1.T > 0.5);
  await p.hover('.bit[data-bi="1"]'); await p.click('.bit[data-bi="1"] [data-ba="add"]'); await p.waitForTimeout(4000);
  let s2 = await st(), e2 = await ends(); console.log(JSON.stringify(s2), JSON.stringify(e2));
  ok('klip 2 menyambung sesudah klip 1, playhead di akhirnya', s2.n >= 2 && Math.abs(s2.T - e2[1]) < .1 && e2[1] > e2[0]);
  await p.screenshot({ path: '/tmp/ek/addend' + (q ? '_opfs' : '') + '.png' });
  console.log('errors', errs); await b.close();
})();
