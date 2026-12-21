// HP: tombol Sampul di timeline membuka pemilih sampul (seperti PC); sampul dipakai di export (frame pertama + covr)
const { chromium, devices } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(5000);
  await p.click('[data-hp="cov"]'); await p.waitForTimeout(1500);
  cek('pemilih sampul terbuka', await p.evaluate(() => !!document.getElementById('thS') && document.getElementById('modal').classList.contains('on')));
  await p.screenshot({ path: 'hpcov_pick.png' });
  await p.evaluate(() => { const s = document.getElementById('thS'); s.value = 6; s.dispatchEvent(new Event('input')); }); await p.waitForTimeout(2500);
  await p.click('#thOk'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ modal: document.getElementById('modal').classList.contains('on'), coverT: __app.S.coverT, has: !!document.querySelector('.hpcov.has') }));
  cek('sampul dipilih: modal tutup, S.coverT ±6, kotak Sampul bergambar', !r.modal && Math.abs(r.coverT - 6) < .1 && r.has, r);
  await p.screenshot({ path: 'hpcov_tl.png' });
  await p.click('#expBtn'); await p.waitForTimeout(1500);
  cek('dialog Export HP punya baris Sampul berisi gambar', await p.evaluate(() => !!document.querySelector('#xthI.on') && /Frame/.test(document.getElementById('xthL').textContent)));
  await p.screenshot({ path: 'hpcov_exp.png' });
  const dl = p.waitForEvent('download', { timeout: 120000 }).catch(() => null);
  await p.click('#mGo');
  let okRender = false; for (let i = 0; i < 24 && !okRender; i++) { okRender = await p.waitForFunction(() => !!document.querySelector('#xpV'), null, { timeout: 10000 }).then(() => true).catch(() => false); if (!okRender) console.log('  …', await p.evaluate(() => (document.getElementById('modal').classList.contains('on') ? 'modal: ' : 'tanpa modal: ') + document.getElementById('mBody').textContent.slice(0, 90))); if (i === 2) await p.screenshot({ path: 'hpcov_proses.png' }); }
  cek('render selesai', okRender);
  const blob = await p.evaluate(async () => { const v = document.querySelector('#xpV'); if (!v) return null; const r = await fetch(v.src); const a = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s); });
  if (blob) { fs.writeFileSync('hpcov_out.mp4', Buffer.from(blob, 'base64')); const buf = fs.readFileSync('hpcov_out.mp4'); cek('MP4 berisi sampul (covr)', buf.indexOf('covr') > 0); } else cek('video hasil terbaca', false);
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
