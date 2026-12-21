// HP: tombol + tetap di kanan jalur Video, sejajar klip, membuka pemilih klip
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(4000);
  const g = await p.evaluate(() => { const a = document.getElementById('hpAdd').getBoundingClientRect(), t = document.querySelector('#tlw').getBoundingClientRect(), s = document.querySelector('.seg')?.getBoundingClientRect(); return { a: [a.left, a.top, a.width, a.height], kanan: t.right - a.right, seg: s && [s.top, s.height] }; });
  cek('tombol + di tepi kanan, sejajar klip video', g.kanan <= 1 && g.seg && Math.abs(g.a[1] - g.seg[0]) < 3 && Math.abs(g.a[3] - g.seg[1]) < 3, g);
  await p.evaluate(() => { const sc = document.querySelector('.scroller'); sc.scrollLeft = sc.scrollWidth; }); await p.waitForTimeout(400);
  const g2 = await p.evaluate(() => document.getElementById('hpAdd').getBoundingClientRect().left);
  cek('tetap di tempat saat timeline digulir', Math.abs(g2 - g.a[0]) < 1);
  let dipilih = false; await p.exposeFunction('__pk', () => { dipilih = true; });
  await p.evaluate(() => { const i = document.getElementById('inClips'); i.click = () => window.__pk(); });
  await p.click('#hpAdd'); await p.waitForTimeout(500);
  cek('klik + membuka pemilih video', dipilih);
  await p.screenshot({ path: 'hpadd.png' });
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
