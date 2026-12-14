// Selingan footage di atas kutipan narasumber: kutipan dari video → wajah narasumber di jalur Video; selingan dipotong di jeda bicara
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/sel_sawit.mp4', 'test/sel_pabrik.mp4', 'test/sel_petani.mp4']); await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  // kutipan dari video wawancara
  await p.evaluate(async () => { const r = await fetch('test/wawancara.mp4'), f = new File([await r.blob()], 'wawancara.mp4', { type: 'video/mp4' }); const src = await __app.voPrepare(f); src.file = f; __app.voPicker(src, null); });
  await p.waitForTimeout(800); console.log('opsi wajah', await p.$eval('#vopFace', x => x.checked));
  await p.click('#vop .btn.go'); await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => { const A = __app, v = A.S.vos[0]; return { v: { t: +v.t.toFixed(2), a: v.a, d: v.d, face: v.face }, segs: A.segs.map(s => [s.c.name.slice(0, 12), s.c.vr || '-', +s.start.toFixed(2), +s.end.toFixed(2), +(+s.inp).toFixed(2)]) }; });
  console.log('setelah kutipan', JSON.stringify(await st()));
  console.log('jeda', await p.evaluate(() => JSON.stringify(window.__app.voPauses ? __app.voPauses(__app.S.vos[0]) : null)));
  // pilih klip narasumber → Selingan
  await p.click('.seg.gN'); await p.waitForTimeout(500);
  await p.click('#insp .irail [data-ia="selg"]').catch(async () => { await p.click('#ctxbar [data-c="selg"]'); }); await p.waitForTimeout(600);
  console.log('panel', await p.textContent('#shTitle'));
  await p.click('#shBody [data-a="selAdd"]'); await p.waitForTimeout(500);
  for (const i of [0, 1, 2]) await p.click(`.selpk [data-sp="${i}"]`);
  await p.click('#spOk'); await p.waitForTimeout(2500);
  const s2 = await st(); console.log('setelah selingan', JSON.stringify(s2));
  await p.screenshot({ path: '/tmp/ek/selg1.png' });
  // geser batas pertama
  const gb = await p.$('.gbh'); const bb = await gb.boundingBox();
  await p.mouse.move(bb.x + 6, bb.y + 20); await p.mouse.down(); await p.mouse.move(bb.x + 6 + 40, bb.y + 20, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(500);
  console.log('setelah tarik batas', JSON.stringify((await st()).segs.slice(0, 4)));
  // gambar pratinjau di 3 titik
  const v = s2.v; const pts = [v.t + .8, s2.segs.find(x => x[0].startsWith('sel_sawit'))[2] + .5, v.t + v.d - .4];
  for (const [i, t] of pts.entries()) { await p.evaluate(t => { __app.setT(t); __app.render(t); }, t); await p.waitForTimeout(1200); await p.evaluate(t => __app.render(t), t); const u = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .7)); fs.writeFileSync(`/tmp/ek/selg_f${i}.jpg`, Buffer.from(u.split(',')[1], 'base64')); }
  await p.screenshot({ path: '/tmp/ek/selg2.png' });
  console.log('errors', errs); await b.close();
})();
