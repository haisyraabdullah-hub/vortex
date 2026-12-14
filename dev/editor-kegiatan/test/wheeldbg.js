const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.evaluate(() => { __app.clips[1].lenX = 70; buildTimeline(); drawTL(); }); await p.waitForTimeout(2600);
  for (let i = 0; i < 6; i++) await p.click('#tlbZo'); await p.waitForTimeout(300);
  console.log(JSON.stringify(await p.evaluate(() => { const sc = document.getElementById('scroller'), r = sc.getBoundingClientRect(), cx = r.left + 200;
    const at = () => (cx - r.left + sc.scrollLeft - 12) / (56 * __app.zoom); const out = [];
    for (let i = 0; i < 4; i++) { const a = at(), z = __app.zoom, sl = sc.scrollLeft; sc.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, clientX: cx, clientY: r.top + 60, bubbles: true, cancelable: true }));
      out.push({ z: +z.toFixed(3), z2: +__app.zoom.toFixed(3), sl, sl2: sc.scrollLeft, sw: sc.scrollWidth, a: +a.toFixed(2), a2: +at().toFixed(2) }); }
    return out; })));
  await b.close(); })();
