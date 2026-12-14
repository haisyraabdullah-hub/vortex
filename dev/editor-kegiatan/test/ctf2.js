const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const errs = [];
  const p = await b.newPage({ viewport: { width: 1918, height: 1007 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const r = await (await p.$('.ruler')).boundingBox(); await p.mouse.click(r.x + 12 + 1.5 * 56, r.y + 10); await p.waitForTimeout(800);
  await (await p.$$('.seg[data-id]'))[0].click(); await p.waitForTimeout(800);
  const px = () => p.evaluate(() => { const c = document.getElementById('cv'), x = c.getContext('2d'); return [...x.getImageData(20, 960, 1, 1).data].slice(0, 3).join(',') + ' T=' + document.getElementById('tcNow').textContent; });
  console.log('sebelum', await px());
  await p.fill('#inspB input[type=number][data-tf="sx"]', '60'); await p.dispatchEvent('#inspB input[type=number][data-tf="sx"]', 'input'); await p.waitForTimeout(800);
  console.log('skala 60', await p.evaluate(() => JSON.stringify(__app.clips[0].tf)), await px());
  await p.screenshot({ path: '/tmp/ek/ctf.png' });
  console.log('errors', errs); await b.close();
})();
