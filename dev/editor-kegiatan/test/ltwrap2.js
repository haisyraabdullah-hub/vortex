// Lower third diperbesar 140%: nama panjang turun ke baris 2 (gaya garis) / mengecil (label, kapsul) — tidak melewati tepi kanan frame
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1400, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', [process.env.BG || 'test/gray.jpg']); await p.waitForTimeout(2000); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(1500);
  await p.evaluate(v => { window.__SC = v; }, +(process.env.SC || 140)); await p.evaluate(() => { const S = __app.S; S.opOn = false; S.ftOn = false; S.capOn = false; S.ltSc = window.__SC; S.ltJSc = 120; S.lts = [{ id: 'l1', t: .5, d: 4, raw: { name: 'Dr. Hanif Faisol Nurofiq, S.Hut', title: 'Wakil Menteri Koordinator Bidang Pangan RI' } }]; __app.clips[0].lenX = 8; __app.clips[0].len = 8; __app.buildTimeline(); __app.refreshLTS(); });
  for (const st of (process.env.ST || 'garis,label,kapsul').split(',')) {
    await p.evaluate(s => { __app.S.ltStyle = s; __app.tcacheReset(); __app.setT(2.5); __app.render(2.5); }, st); await p.waitForTimeout(900); await p.evaluate(() => { __app.setT(2.6); __app.render(2.6); }); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { const cv = document.getElementById('cv'), g = cv.getContext('2d'), W = cv.width, H = cv.height, d = g.getImageData(0, Math.round(H * .55), W, Math.round(H * .4)).data; let mx = 0;
      for (let i = 0; i < d.length; i += 4) { if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) { const x = (i / 4) % W; if (x > mx) mx = x; } } return { mx, W, u: cv.toDataURL('image/jpeg', .9) }; });
    fs.writeFileSync('/tmp/out/ltwrap_' + st + '.jpg', Buffer.from(r.u.split(',')[1], 'base64'));
    console.log(st, 'teks putih paling kanan', r.mx, '/', r.W); ok(st + ' tidak mepet tepi (≥ 24 px)', r.mx <= r.W - 24);
  }
  console.log('errors', errs); await b.close(); })();
