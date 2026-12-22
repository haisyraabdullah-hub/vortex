// HP: ikon jalur tetap di kiri layar saat timeline digeser, Sampul ikut bergeser keluar
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(4000);
  const pos = () => p.evaluate(() => ({ ic: [...document.querySelectorAll('#hpL .hpic')].map(b => Math.round(b.getBoundingClientRect().left)), cov: Math.round(document.querySelector('.hpcov').getBoundingClientRect().left) }));
  await p.evaluate(() => { document.querySelector('.scroller').scrollLeft = 0; }); await p.waitForTimeout(300); const a = await pos();
  await p.evaluate(() => { document.querySelector('.scroller').scrollLeft = 600; }); await p.waitForTimeout(300); const c = await pos();
  await p.screenshot({ path: 'hpstick.png' });
  cek('awal: ikon di kiri waktu 0', a.ic.every(x => x > 100), a);
  cek('digeser: semua ikon menempel di tepi kiri layar', c.ic.length === 4 && c.ic.every(x => x >= 0 && x < 12), c);
  cek('digeser: Sampul ikut bergeser keluar', c.cov < -100, c);
  await p.evaluate(() => { document.querySelector('.scroller').scrollLeft = 0; }); await p.waitForTimeout(300); const d = await pos();
  // tanpa menunggu event scroll: posisi harus sudah benar di frame yang sama (sticky CSS, bukan JS)
  const sync = await p.evaluate(() => { const sc = document.querySelector('.scroller'); sc.scrollLeft = 900; const r = document.querySelector('#hpL .hpic').getBoundingClientRect().left; return r; });
  cek('menempel seketika saat digeser (tanpa menunggu)', sync >= 0 && sync < 12, sync);
  await p.evaluate(() => { document.querySelector('.scroller').scrollLeft = 0; }); await p.waitForTimeout(300);
  cek('kembali ke awal: posisi ikon seperti semula', JSON.stringify(d) === JSON.stringify(a), d);
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
