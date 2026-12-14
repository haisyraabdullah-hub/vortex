// Audio ekstrak: tarik ujung kiri (awal suara maju/mundur, ujung kanan tetap) dan ujung kanan (panjang/pendek) dengan mouse
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.T = 0; });
  await p.setInputFiles('#inExt', ['test/manual_a.mp4']); await p.waitForFunction(() => document.querySelector('#tx .mk.vo'), null, { timeout: 20000 }); await p.waitForTimeout(500);
  const V = () => p.evaluate(() => { const v = __app.S.vos.find(x => x.ext); return { t: v.t, a: v.a, d: v.d, end: +(v.t + v.d).toFixed(2) }; });
  const drag = async (sel, dx) => { const bb = await (await p.$(sel)).boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 8; k++) await p.mouse.move(x + dx * k / 8, y); await p.mouse.up(); await p.waitForTimeout(400); };
  console.log('awal', JSON.stringify(await V()));
  await drag('#tx .mk.vo .rz', -112); console.log('kanan -2 dtk', JSON.stringify(await V()));
  await drag('#tx .mk.vo .rzl', 112); console.log('kiri +2 dtk', JSON.stringify(await V()));
  await drag('#tx .mk.vo .rzl', -56); console.log('kiri -1 dtk', JSON.stringify(await V()));
  await drag('#tx .mk.vo .rz', 80); console.log('kanan +1,4 dtk', JSON.stringify(await V()));
  await p.screenshot({ path: '/tmp/ek/exttrim.png' });
  const tl = await (await p.$('#tlw')).boundingBox(); await p.screenshot({ path: '/tmp/ek/exttrim_tl.png', clip: { x: tl.x, y: tl.y + 150, width: Math.min(900, tl.width), height: tl.height - 150 } });
  console.log('errors', errs); await b.close();
})();
