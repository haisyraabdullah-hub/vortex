// Ekspor penuh proyek dari footage 25 fps: hasil harus 25 fps, tanpa pola "tiap frame ke-5 identik"
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/v25.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 1 && MEDIA[0].thumb, null, { timeout: 120000 });
  await p.evaluate(() => { const b = document.querySelector('.bit[data-bi="0"] .pl'); if (b) b.click(); });
  await p.waitForTimeout(3000);
  console.log('srcFps:', await p.evaluate(() => __app.clips[0].srcFps), 'expFps:', await p.evaluate(() => expFps()));
  const b64 = await p.evaluate(async () => {
    const f = await window.__app.renderFast(() => {}, () => false);
    const ab = await f.arrayBuffer(); const u = new Uint8Array(ab);
    let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return btoa(s);
  });
  fs.writeFileSync('/tmp/ek/exp25.mp4', Buffer.from(b64, 'base64'));
  console.log('size:', fs.statSync('/tmp/ek/exp25.mp4').size, 'errors:', errs.slice(0,3));
  await b.close();
})();
