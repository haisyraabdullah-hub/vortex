// Template judul berpita: 4 gaya, judul ASN Award di atas video kiriman pengguna (frame ±2,4 dtk = judul tampil penuh)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/asn.mp4']); await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  await p.evaluate(() => { const S = __app.S; S.opFull = 'Disbunnak Kalsel Kembali Ukir Prestasi, Raih Peringkat Teratas Nilai DMS pada ASN Award 2026'; });
  // pakai alur editor yang sama dengan mengetik judul
  await p.evaluate(() => { const S = __app.S; Object.assign(S, __app.parseTitle ? __app.parseTitle(S.opFull) : {}); });
  const out = [];
  for (const st of ['pjPtMir', 'pjPtKap', 'pjPtTum', 'pjPtGar']) {
    await p.evaluate(st => { __app.S.opStyle = st; }, st); const r = await (await p.$('.ruler')).boundingBox(); await p.mouse.click(r.x + 12 + 2.6 * 56, r.y + 10); await p.waitForTimeout(900);
    const d = await p.evaluate(() => document.getElementById('cv').toDataURL('image/jpeg', .9)); fs.writeFileSync(`/tmp/jd/app_${st}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    out.push(st);
  }
  console.log('parts', JSON.stringify(await p.evaluate(() => [__app.S.op1, __app.S.op2, __app.S.op3, __app.S.op4, __app.S.op5, __app.S.op6])));
  console.log(out, 'errors', errs); await b.close();
})();
