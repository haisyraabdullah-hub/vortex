const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.screenshot({ path: '/tmp/ek/m0.png' });
  await p.click('[data-h="manual"]'); await p.waitForTimeout(800); await p.setInputFiles('#inClips', ['test/manual_a.mp4', 'test/ord/video_1.mp4']); await p.waitForTimeout(6000);
  const st = await p.evaluate(() => ({ mode: __app.S.mode, clips: __app.clips.map(c => ({ n: c.name, dur: c.dur, inp: c.inp, len: c.len, pieces: c.pieces, snd: !!c.snd })), segs: __app.segs.map(s => [+s.start.toFixed(2), +s.end.toFixed(2)]), TOTAL: __app.TOTAL }));
  console.log(JSON.stringify(st));
  await p.screenshot({ path: '/tmp/ek/m1.png' });
  console.log('errors', errs); await b.close();
})();
