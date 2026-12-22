// HP: tombol + tetap di tepi kanan jalur Video (seperti VN); tidak ada lagi "Ketuk untuk tambah klip"
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  let dipilih = 0; await p.exposeFunction('__pk', () => { dipilih++; });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  cek('tanpa tulisan "Ketuk untuk tambah klip"', await p.evaluate(() => !/tambah klip/i.test(document.getElementById('tlw').textContent)));
  await p.screenshot({ path: 'hpadd_kosong.png' });
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(4000);
  const g = await p.evaluate(() => { const a = document.getElementById('hpAdd').getBoundingClientRect(), s = document.querySelector('.seg').getBoundingClientRect(); return { a: [a.left, a.top, a.width, a.height], seg: [s.top, s.height] }; });
  cek('tombol + di tepi kanan layar, sejajar klip video', Math.abs(g.a[0] + g.a[2] - 412) < 1 && Math.abs(g.a[1] - g.seg[0]) < 2 && Math.abs(g.a[3] - g.seg[1]) < 2, g);
  for (const sl of [0, 300]) { await p.evaluate(v => { document.querySelector('.scroller').scrollLeft = v; }, sl); await p.waitForTimeout(300);
    const x = await p.evaluate(() => document.getElementById('hpAdd').getBoundingClientRect().left); if (Math.abs(x - g.a[0]) > .5) { cek('tetap saat digeser ' + sl, false, x); } }
  cek('tetap di tepi kanan saat ujung video belum terlihat', true);
  await p.evaluate(() => { document.querySelector('.scroller').scrollLeft = 99999; }); await p.waitForTimeout(300);
  const e = await p.evaluate(() => { const a = document.getElementById('hpAdd').getBoundingClientRect(), end = Math.max(...[...document.querySelectorAll('.seg')].map(s => s.getBoundingClientRect().right)); return { x: a.left, end }; });
  cek('di akhir timeline: + tepat sesudah ujung video', e.x - e.end >= 0 && e.x - e.end < 12, e);
  await p.screenshot({ path: 'hpadd.png' });
  await p.evaluate(() => { const i = document.getElementById('inClips'); i.click = () => window.__pk(); });
  await p.click('#hpAdd'); await p.waitForTimeout(400);
  cek('ketuk + membuka pemilih video', dipilih === 1);
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
