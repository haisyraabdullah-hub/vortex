// blur bertingkat + slider Tinggi/Kekuatan: memotret pratinjau dan mengukur ketajaman per baris
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  const buf = require('fs').readFileSync('/tmp/ek/test/' + (process.env.IMG || 'rapat.mp4'));
  await p.evaluate(async b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); __app.addFiles([new File([u], 'v.mp4', { type: 'video/mp4', lastModified: 1 })]); }, buf.toString('base64'));
  await p.waitForTimeout(3500);
  const shot = async (nm, set) => { await p.evaluate(s => { Object.assign(__app.S, s); __app.tcacheReset(); __app.setT(1.8); }, set); await p.waitForTimeout(800);
    const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); require('fs').writeFileSync('/tmp/ek/ep_' + nm + '.jpg', Buffer.from(d.split(',')[1], 'base64')); };
  await shot('gelap', { edgeFx: '', edgeH: 100, edgeK: 100 });
  await shot('gelapK0', { edgeFx: '', edgeH: 100, edgeK: 0 });
  await shot('gelapH150', { edgeFx: '', edgeH: 150, edgeK: 160 });
  await shot('blur', { edgeFx: 'blurg', edgeH: 100, edgeK: 100 });
  await shot('blurH150', { edgeFx: 'blurg', edgeH: 150, edgeK: 100 });
  await shot('blurK200', { edgeFx: 'blurg', edgeH: 100, edgeK: 200 });
  await shot('blurK40', { edgeFx: 'blurg', edgeH: 100, edgeK: 40 });
  const ms = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 30; i++) __app.render(1.8); return (performance.now() - t0) / 30; });
  console.log('render ms/frame (blur)', ms.toFixed(1), 'errors', errs); await b.close();
})();
