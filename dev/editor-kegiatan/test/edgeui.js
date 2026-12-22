const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { delete window.showSaveFilePicker; }); await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  const buf = require('fs').readFileSync('/tmp/ek/test/acara.mp4');
  await p.evaluate(async b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); __app.addFiles([new File([u], 'acara.mp4', { type: 'video/mp4', lastModified: 1 })]); }, buf.toString('base64'));
  await p.waitForTimeout(3500);
  await p.evaluate(() => __app.openTool('adjust')); await p.waitForTimeout(600); await p.click('[data-a="adjTab"][data-v="latar"]'); await p.waitForTimeout(400);
  console.log('tab:', await p.$$eval('[data-a="adjTab"]', a => a.map(e => e.textContent + (e.offsetWidth ? '' : '(tersembunyi)')).join(' ')));
  const lum = () => p.evaluate(() => { __app.setT(1.8); const c = document.getElementById('cv'), x = c.getContext('2d'); const row = y => { const d = x.getImageData(0, y, c.width, 4).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (d[i] + d[i + 1] + d[i + 2]) / 3; return Math.round(s / (d.length / 4)); }; return [row(10), row(c.height - 12)]; });
  await p.waitForTimeout(700); const L0 = await lum();
  const ok = (n, v) => console.log((v ? 'OK   ' : 'GAGAL') + ' ' + n);
  ok('tombol ada di Atur › Latar', await p.$('[data-a="edgeFx"][data-v="blurg"]') !== null);
  await p.click('[data-a="edgeFx"][data-v="blurg"]'); await p.waitForTimeout(700);
  const L1 = await lum(); ok('S.edgeFx = blurg', await p.evaluate(() => __app.S.edgeFx) === 'blurg');
  ok('tombol Blur halus menyala', await p.$eval('[data-a="edgeFx"][data-v="blurg"]', e => e.classList.contains('on')));
  ok('atas lebih terang ' + L0[0] + ' → ' + L1[0], L1[0] > L0[0] + 10); ok('bawah lebih terang ' + L0[1] + ' → ' + L1[1], L1[1] > L0[1] + 10);
  // slider Tinggi area & Kekuatan (edgeH slider)
  const sl = await p.evaluate(() => { const f = (k, v) => { const e = document.querySelector('[data-s="' + k + '"]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); return e.parentElement.querySelector('b').textContent; }; return [f('edgeH', 140), f('edgeK', 160), __app.S.edgeH, __app.S.edgeK]; });
  ok('slider Tinggi/Kekuatan ' + JSON.stringify(sl), sl[2] === 140 && sl[3] === 160 && sl[0] === '140%');
  await p.screenshot({ path: '/tmp/ek/edgeui.png' });
  // export dengan Blur halus aktif
  await p.evaluate(() => { const sh = document.getElementById('sheet'); if (sh) sh.classList.remove('on'); });
  await p.click('#expBtn'); await p.click('#mGo');
  await p.waitForSelector('#mSave, #mOld, #mFolder', { timeout: 300000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  require('fs').writeFileSync('/tmp/ek/edge_export.mp4', Buffer.from(b64, 'base64')); console.log('export MB', (b64.length * .75 / 1e6).toFixed(1));
  console.log('errors', errs); await b.close();
})();
