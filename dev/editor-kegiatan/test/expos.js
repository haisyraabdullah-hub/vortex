const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const vp of ['1280x800', '1920x1080', '1366x768']) {
    const [w, h] = vp.split('x').map(Number); const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; };
      return { top: R('header.top'), exp: R('#expBtn'), logo: R('.vlogo'), bin: R('#bin'), insp: R('#insp'), pv: R('#pvCard') }; });
    console.log(vp, JSON.stringify(r)); if (vp === '1280x800') await p.screenshot({ path: '/tmp/ek/expos.png', clip: { x: 0, y: 0, width: 1280, height: 110 } }); await p.close();
  }
  await b.close();
})();
