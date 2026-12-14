// Ekstrak suara video → baris audio sendiri (biru) di bawah musik; musik tetap; bisa digeser; ikut di audio export.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const hp of [false, true]) {
    const c = hp ? await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }) : await b.newContext({ viewport: { width: 1918, height: 1007 } });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
    if (!hp) { await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2000);
      for (const i of [0, 1]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500); }
    const tlh0 = await p.evaluate(() => document.getElementById('tlw').offsetHeight);
    await p.setInputFiles('#inExt', ['test/manual_a.mp4']); await p.waitForFunction(() => document.querySelector('#tx .mk.vo'), null, { timeout: 20000 });
    await p.waitForTimeout(500);
    const info = await p.evaluate(() => { const v = __app.S.vos.find(x => x.ext); const ta = document.querySelector('#ta .aud'); const x = document.querySelector('#tx .mk.vo').getBoundingClientRect(), a = ta.getBoundingClientRect();
      return { v: { t: v.t, d: v.d, duck: v.duck, lvl: v.lvl }, musik: ta.innerText.trim().slice(0, 30), tlw: document.getElementById('tlw').offsetHeight, extTop: Math.round(x.top), audBottom: Math.round(a.bottom), extInTa: !!document.querySelector('#ta .mk.vo.ext') }; });
    console.log(hp ? 'HP' : 'Desktop', 'tlw awal', tlh0, JSON.stringify(info));
    if (!hp) {
      const bb = await (await p.$('#tx .mk.vo')).boundingBox(); await p.mouse.move(bb.x + 40, bb.y + 10); await p.mouse.down(); console.log("t sebelum", await p.evaluate(() => __app.S.vos.find(x => x.ext).t)); for (let k = 1; k <= 6; k++) await p.mouse.move(bb.x + 40 - k * 15, bb.y + 10); await p.mouse.up(); await p.waitForTimeout(400);
      console.log('setelah geser t =', await p.evaluate(() => __app.S.vos.find(x => x.ext).t));
      const r = await p.evaluate(async () => { const buf = await __app.mixAudioOffline(); const d = buf.getChannelData(0); let s = 0; for (let i = 0; i < d.length; i++) s += d[i] * d[i]; return Math.sqrt(s / d.length).toFixed(4); });
      console.log('rms export', r);
      await p.dblclick('#tx .mk.vo'); await p.waitForTimeout(400); console.log('modal', await p.evaluate(() => !!document.getElementById('exVr')));
      await p.screenshot({ path: '/tmp/ek/extrk_modal.png' }); await p.click('#exOk'); await p.waitForTimeout(300);
    }
    await p.screenshot({ path: hp ? '/tmp/ek/extrk_hp.png' : '/tmp/ek/extrk.png' });
    console.log('errors', errs); await c.close();
  }
  await b.close();
})();
