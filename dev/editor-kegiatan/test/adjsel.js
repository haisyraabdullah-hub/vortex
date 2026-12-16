// Warna grup kutipan: kartu "Warna video narasumber" & "Warna footage selingan" di panel Selingan; berlaku per peran, bertahan setelah buildTimeline.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/diam.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 90000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(1500); }
  await p.evaluate(() => { const cs = __app.clips; __app.S.vos = [{ id: 901, key: 'k901', name: 'uji.mp4', a: 0, d: 12, t: 0, vol: 1, face: 1 }];
    cs[0].vo = 901; cs[0].vr = 'n'; cs[0].lenX = 4; for (let i = 1; i < cs.length; i++) { cs[i].vo = 901; cs[i].vr = 's'; cs[i].lenX = 4; } buildTimeline(); selgId = 901; openTool('selg'); });
  await p.waitForTimeout(1200);
  console.log('kartu:', await p.evaluate(() => [...document.querySelectorAll('.adjx .tfh b')].map(b => b.textContent).join(' | ')));
  const set = (role, k, v) => p.evaluate(([role, k, v]) => { const i = document.querySelector(`.adjx[data-adjg$="|${role}"] input.tfrange[data-adj="${k}"]`); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [role, k, v]);
  await set('s', 'b', -30); await set('n', 's', 20); await p.waitForTimeout(400);
  await p.evaluate(() => buildTimeline());
  console.log('klip adj:', JSON.stringify(await p.evaluate(() => __app.clips.map(c => [c.vr, c.adj && c.adj.b, c.adj && c.adj.s]))));
  console.log('vos:', JSON.stringify(await p.evaluate(() => [__app.S.vos[0].adjN, __app.S.vos[0].adjS])));
  await p.evaluate(() => document.querySelector('.adjx[data-adjg]').scrollIntoView({ block: 'start' })); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/adjsel.png' });
  console.log('errors', errs); await b.close();
})();
