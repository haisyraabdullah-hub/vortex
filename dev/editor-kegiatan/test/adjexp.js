const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.ouOn = false; });
  await p.setInputFiles('#inClips', ['test/diam.mp4']); await p.waitForFunction(() => MEDIA.length === 1 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3000);
  await p.evaluate(() => { __app.clips[0].adj = { b: -50, k: 0, s: 0 }; });
  await p.click('#expBtn'); await p.click('#mGo'); await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('test/adjexp.mp4', Buffer.from(b64, 'base64')); await b.close();
})();
