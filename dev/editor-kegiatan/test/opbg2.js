const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForTimeout(3000);
  await p.click('#tools [data-tool="text"]'); await p.waitForTimeout(400); await p.click('#ctxbar [data-c="tjudul"]'); await p.waitForTimeout(800);
  await p.click('[data-a="opSub"][data-v="gambar"]'); await p.waitForTimeout(500);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-a="opImgPick"]')]); await fc.setFiles('test/judul_big.jpg'); await p.waitForTimeout(9000);
  for (const v of ['1', '0', '1']) {
    const t0 = Date.now(); await p.click(`[data-a="opBgAll"][data-v="${v}"]`); const t1 = Date.now();
    await p.waitForFunction(v2 => document.querySelector(`[data-a="opBgAll"][data-v="${v2}"]`).classList.contains('on'), v); const t2 = Date.now();
    await p.waitForTimeout(1500);
    console.log('area', v, 'click', t1 - t0, 'ms; highlight', t2 - t0, 'ms');
  }
  await p.evaluate(() => { const r = document.querySelector('[data-opbgtol]'); r.value = 30; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: '/tmp/ek/ob2.png' });
  console.log('errors', errs); await b.close();
})();
