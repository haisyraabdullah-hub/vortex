const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/land1.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(3000); await p.evaluate(() => __app.setT(5.3)); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__drw = []; const c = document.getElementById('cv').getContext('2d'), o = c.drawImage.bind(c);
    c.drawImage = function (...a) { window.__drw.push(new Error().stack.split('\n').slice(2, 6).map(s => s.trim().split(' ')[1]).join(' < ')); return o(...a); }; });
  await p.click('#fsBtn'); await p.waitForTimeout(400); await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(1500);
  console.log('gambar ulang kanvas setelah tombol layar penuh:', await p.evaluate(() => window.__drw.length));
  console.log([...new Set(await p.evaluate(() => window.__drw))].join('\n'));
  await b.close();
})();
