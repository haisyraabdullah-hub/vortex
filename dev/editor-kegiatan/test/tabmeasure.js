const { chromium } = require('playwright');
const UA = 'Mozilla/5.0 (Linux; Android 16; SM-X230) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, screen: { width: 1280, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1.5, userAgent: UA });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.setInputFiles('#inClips', ['test/long.mp4', 'test/land1.mp4', 'test/land2.mp4']); await p.waitForTimeout(2000);
  for (let i = 0; i < 2; i++) { await p.evaluate(i => document.querySelectorAll('.bit [data-ba="add"]')[i].click(), i); await p.waitForTimeout(1300); }
  await p.waitForTimeout(2500);
  const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
    return { bin: r('#bin'), rail: r('#railL'), pv: r('#pvCard'), insp: r('#insp'), mon: r('#mon'), cv: r('#cv'), ctrl: r('.stage > .ctrl'), play: r('#playBtn'), bit: r('.bit .im'), stage: r('.stage') }; });
  console.log(JSON.stringify(m));
  await p.screenshot({ path: '/tmp/ek/tabm.png' }); await b.close();
})();
