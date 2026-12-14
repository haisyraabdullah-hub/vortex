const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const [w, h] = (process.argv[2] || '1280x800').split('x').map(Number);
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2000);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height)]; };
    return { top: R('header.top'), stage: R('.stage'), mon: R('#mon'), ctrl: R('.stage>.ctrl'), tlBar: R('#tlBar'), tlw: R('.tlw'), ruler: R('#ruler'), seg: R('.seg'), to: R('#to') || R('.to'), ta: R('#ta'), app: R('.app') }; });
  console.log(JSON.stringify(r));
  await p.screenshot({ path: '/tmp/ek/tlh.png' }); await b.close();
})();
