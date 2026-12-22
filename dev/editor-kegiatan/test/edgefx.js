const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const S = __app.S; S.opOn = false; S.capItems = [{ id: 'c1', text: 'LEBIH LANJUT, GUBERNUR KALSEL, H. MUHIDIN, MENEKANKAN BAHWA PENERAPAN SISTEM MERIT MENJADI DASAR DALAM MENENTUKAN PENEMPATAN JABATAN SESUAI KOMPETENSI.', t: .3 }]; });
  const fs = require('fs'), buf = fs.readFileSync('/tmp/ek/test/' + (process.env.IMG || 'asn.mp4'));
  await p.evaluate(async b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); const f = new File([u], 'uji.mp4', { type: 'video/mp4', lastModified: 1 }); __app.addFiles([f]); }, buf.toString('base64'));
  await p.waitForTimeout(4000); console.log('clips', await p.evaluate(() => __app.clips.length + ' TM ' + __app.TM));
  const out = [];
  for (const m of ['', 'blur', 'blurg']) {
    await p.evaluate(m => { __app.S.edgeFx = m; __app.tcacheReset(); __app.refreshLTS && __app.refreshLTS(); __app.setT(1.8); }, m);
    await p.waitForTimeout(900);
    const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9));
    require('fs').writeFileSync('/tmp/ek/edge_' + (m || 'gelap') + '.jpg', Buffer.from(d.split(',')[1], 'base64')); out.push(m);
  }
  const ms = await p.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 30; i++) __app.render(3); return (performance.now() - t0) / 30; });
  console.log('render ms/frame', ms.toFixed(1), 'errors', errs); await b.close();
})();
