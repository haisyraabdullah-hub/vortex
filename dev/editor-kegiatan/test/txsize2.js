const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  await p.evaluate(() => { const S = __app.S; S.opOn = false; S.capOn = true; S.capItems = [{ id: 'c1', raw: 'Peserta rapat kerja membahas program kemitraan sawit rakyat', text: 'Peserta rapat kerja membahas program kemitraan sawit rakyat', t: 3.5, d: 3 }];
    S.lts = [{ id: 'l1', raw: { name: 'Budi Santoso', title: 'Kepala Dinas' }, name: 'Budi Santoso', title: 'Kepala Dinas', t: .5, d: 3 }]; refreshCaps(); __app.refreshLTS(); });
  const shot = (k, v, t) => p.evaluate(async ([k, v, t]) => { __app.S.ltSc = 100; __app.S.capSc = 100; __app.S[k] = v; if (k === 'capSc') { __app.S.lts = []; __app.S.capItems.forEach(c => c.t = .8); refreshCaps(); __app.refreshLTS(); } __app.tcacheReset(); __app.setT(t); await new Promise(r => setTimeout(r, 600)); __app.setT(t); await new Promise(r => setTimeout(r, 300)); return document.getElementById('cv').toDataURL('image/jpeg', .85); }, [k, v, t]);
  for (const [k, t, vs] of [['ltSc', 2.2, [60, 100, 140]], ['capSc', 2, [70, 100, 150]]]) for (const v of vs) fs.writeFileSync(`/tmp/sz_${k}_${v}.jpg`, Buffer.from((await shot(k, v, t)).split(',')[1], 'base64'));
  await b.close();
})();
