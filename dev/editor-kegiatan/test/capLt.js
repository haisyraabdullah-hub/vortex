const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.text().startsWith('CAV')) console.log(m.text()); });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4', 'test/rot.mp4', 'test/Klip-A.mp4', 'test/Klip-B.mp4']); await p.waitForTimeout(4000);
  const r = await p.evaluate(() => {
    const S = __app.S; S.capOn = true;
    S.capItems = [{ id: 'c1', text: 'KETUA TP PKK TURUT HADIR DALAM KEGIATAN', t: 7 }, { id: 'c2', text: 'KALIMAT KEDUA', t: 10 }, { id: 'c3', text: 'MANUAL DI TENGAH LT', t: 13.5, tMan: 1 }];
    S.lts = [{ id: 'l1', name: 'Hj. Fathul Jannah', title: 'Ketua', t: 6, d: 5 }, { id: 'l2', name: 'X', title: 'Y', t: 13, d: 2 }];
    __app.refreshLTS();
    const rd = __app.readDur ? __app.readDur('KALIMAT KEDUA') : -1; return { rd, TM: __app.TM, caps: S.capItems.map(c => [c.id, c.t]), lts: S.lts.map(l => [l.t, l.d]) };
  });
  console.log(JSON.stringify(r)); await p.evaluate(() => { __app.T = 11.6; }).catch(()=>{}); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ek/caplt.png' }); console.log('errors', errs); await b.close();
})();
