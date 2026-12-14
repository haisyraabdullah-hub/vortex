// Kolase durasi 4 dtk: pratinjau, file hasil, dan pemutaran timeline harus lancar (tidak tersendat)
const { chromium } = require('playwright'); const fs = require('fs'); const D = +(process.argv[2] || 4), MODE = process.argv[3] || '';
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/kolase/.test(m.text())) console.log('LOG', m.text().slice(0, 400)); });
  if (MODE) await p.addInitScript(() => { window.VideoDecoder = undefined; });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.click('#railL [data-tool="col"]'); await p.waitForTimeout(500);
  await p.click('#kop [data-kslot="0"]'); await p.setInputFiles('#inCol', ['test/movtest1.mov', 'test/movtest2.mov']); await p.waitForTimeout(3000);
  await p.evaluate(d => { const r = document.getElementById('kD'); r.value = d; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); }, D);
  await p.waitForTimeout(800); console.log('label', await p.textContent('#kDl'));
  // ukur pratinjau: tiap rAF hitung tanda isi kanvas, catat jeda terlama tanpa perubahan gambar
  const meas = (sel, ms = 9000) => p.evaluate(async ([sel, ms]) => { const c = document.querySelector(sel); const k = document.createElement('canvas'); k.width = 48; k.height = 48; const g = k.getContext('2d', { willReadFrequently: true });
    let last = -1, lastT = performance.now(), gaps = [], n = 0, ch = 0; const t0 = performance.now();
    while (performance.now() - t0 < ms) { await new Promise(r => requestAnimationFrame(r)); g.drawImage(c, 0, 0, 48, 48); const d = g.getImageData(0, 0, 48, 48).data; let s = 0; for (let i = 0; i < d.length; i += 4) s = (s * 31 + d[i] + d[i + 1] * 7) | 0; n++;
      if (s !== last) { const now = performance.now(); if (last !== -1) gaps.push(now - lastT); lastT = now; last = s; ch++; } }
    gaps.sort((a, b) => b - a); return { rAF: n, ganti: ch, gantiPerDtk: +(ch / (ms / 1000)).toFixed(1), jedaTerlama: gaps.slice(0, 5).map(x => Math.round(x)) }; }, [sel, ms]);
  console.log('pratinjau kolase', JSON.stringify(await meas('#colPv')));
  const t0 = Date.now(); await p.click('#kop .go'); await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 280000 }); console.log('susun', ((Date.now() - t0) / 1000).toFixed(1), 'dtk'); await p.waitForTimeout(2500);
  const b64 = await p.evaluate(async () => { const c = __app.segs.find(s => s.c && s.c.col).c; const buf = new Uint8Array(await c.file.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode.apply(null, buf.subarray(i, i + 8192)); return btoa(s); });
  fs.writeFileSync('/tmp/ek/col4s' + MODE + '.mp4', Buffer.from(b64, 'base64'));
  const st = await p.evaluate(() => { const s = __app.segs.find(s => s.c && s.c.col); return [s.start, s.end]; }); console.log('segmen kolase', st);
  await p.evaluate(t => __app.setT(t), st[0]); await p.waitForTimeout(800); await p.keyboard.press('Space');
  console.log('putar timeline', JSON.stringify(await meas('#cv', Math.max(1000, (st[1] - st[0]) * 1000 - 300))));

  console.log('errors', errs); await b.close(); })();
