// Jabatan lower third: ukuran sendiri (S.ltJSc) + turun ke baris baru bila sampai tepi frame. Simpan /tmp/jab_<gaya>_<J>.jpg
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4']); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('.bit [data-ba="add"]').click()); await p.waitForTimeout(4000);
  const T = 'Kepala Dinas Perkebunan dan Peternakan Provinsi Kalimantan Selatan';
  await p.evaluate(T => { const S = __app.S; S.opOn = false; S.lts = [{ id: 'l1', raw: { name: 'H. Syamsir Rahman', title: T }, name: 'H. Syamsir Rahman', title: T, t: .5, d: 5 }]; __app.refreshLTS(); }, T);
  for (const st of ['label', 'garis', 'kapsul']) for (const J of [100, 150]) {
    const r = await p.evaluate(async ([st, J]) => { const S = __app.S; S.ltStyle = st; S.ltJSc = J; S.ltSc = 100; __app.tcacheReset(); __app.setT(2.6); await new Promise(r => setTimeout(r, 500)); __app.setT(2.6); await new Promise(r => setTimeout(r, 300));
      const c = document.getElementById('cv'); const bx = ltBox(S.lts[0]); return { url: c.toDataURL('image/jpeg', .85), kanan: Math.round(bx.x + bx.w), W: c.width }; }, [st, J]);
    fs.writeFileSync(`/tmp/jab_${st}_${J}.jpg`, Buffer.from(r.url.split(',')[1], 'base64'));
    console.log(st, J + '%', 'tepi kanan kotak', r.kanan, '/ frame 1080');
  }
  console.log('errors', errs); await b.close();
})();
