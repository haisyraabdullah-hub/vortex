const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.evaluate(() => { const S = __app.S; Object.assign(S, { wmOn: false, ftOn: false, opOn: false, ouOn: false, grade: false, beatOn: false, capOn: false, fxApplyAll: false, zoom: false, order: 'pick' }); S.lts = []; });
  await p.setInputFiles('#inClips', ['test/Klip-A.mp4', 'test/Klip-B.mp4']); await p.waitForTimeout(3000);
  await p.evaluate(() => { __app.music = null; for (const c of __app.clips) { c.pieces = 1; c.len = 5; c.inp = 0; c.fx = null; c.leak = false; } __app.clips[1].trs = { 0: { type: 'galeri', d: 1.93 } }; __app.buildTimeline(); });
  console.log(JSON.stringify(await p.evaluate(() => __app.segs.map(s => [s.start, s.end]))));
  await p.click('#expBtn'); await p.click('#mGo');
  await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('test/galeri.mp4', Buffer.from(b64, 'base64'));
  console.log('errors', errs); await b.close();
})();
