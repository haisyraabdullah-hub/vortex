// HP: tombol + menambah footage baru di UJUNG timeline walau playhead di awal
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(4000);
  await p.evaluate(() => { __app.T = 0; document.querySelector('.scroller').scrollLeft = 0; }); await p.waitForTimeout(300);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('#hpAdd')]);
  await fc.setFiles(['test/slowsrc.mp4']); await p.waitForTimeout(4000);
  const names = await p.evaluate(() => __app.clips ? __app.clips.map(c => c.file && c.file.name) : [...document.querySelectorAll('.seg')].map(s => s.title));
  cek('footage baru di ujung (urutan asn → slowsrc)', names.length === 2 && /asn/.test(names[0]) && /slowsrc/.test(names[1]), names);
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
