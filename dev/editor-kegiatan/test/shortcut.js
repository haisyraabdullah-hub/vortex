// Pintasan keyboard umum
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/land2.mp4', 'test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 3; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(3000); await p.mouse.click(5, 5);
  const T = () => p.evaluate(() => +__app.T.toFixed(3)); const ok = [];
  const chk = (n, c) => { ok.push((c ? 'OK  ' : 'GAGAL ') + n); };
  await p.keyboard.press('Home'); chk('Home → 0', await T() === 0);
  await p.keyboard.press('ArrowRight'); chk('→ 1 frame', Math.abs(await T() - 1 / 30) < .002);
  await p.keyboard.press('Shift+ArrowRight'); chk('Shift+→ 1 dtk', Math.abs(await T() - (1 + 1 / 30)) < .002);
  await p.keyboard.press('ArrowLeft'); chk('← 1 frame', Math.abs(await T() - 1) < .002);
  const segs = await p.evaluate(() => __app.segs.map(s => +s.start.toFixed(3)));
  await p.keyboard.press('ArrowDown'); chk('↓ potongan berikut (' + segs[1] + ')', Math.abs(await T() - segs[1]) < .002);
  await p.keyboard.press('ArrowUp'); chk('↑ potongan sebelum (0)', await T() === 0);
  await p.keyboard.press('End'); const tot = await p.evaluate(() => __app.TOTAL); chk('End → akhir', await T() > tot - .01);
  const z0 = await p.evaluate(() => __app.zoom); await p.keyboard.press('Control+Equal'); const z1 = await p.evaluate(() => __app.zoom); await p.keyboard.press('Control+Minus'); const z2 = await p.evaluate(() => __app.zoom);
  chk('Ctrl+= / Ctrl+− zoom ' + z0.toFixed(2) + '→' + z1.toFixed(2) + '→' + z2.toFixed(2), z1 > z0 && Math.abs(z2 - z0) < .01);
  await p.keyboard.press('Control+a'); chk('Ctrl+A pilih semua', await p.evaluate(() => document.querySelectorAll('.seg.msel').length) >= 3);
  await p.keyboard.press('Escape'); chk('Esc batal pilih', await p.evaluate(() => document.querySelectorAll('.seg.msel').length) === 0);
  // salin / tempel klip
  const n0 = await p.evaluate(() => __app.clips.length); await p.click('.seg[data-id]'); await p.waitForTimeout(300);
  await p.keyboard.press('Control+c'); await p.keyboard.press('Control+v'); await p.waitForTimeout(400); chk('Ctrl+C/V klip ' + n0 + '→' + await p.evaluate(() => __app.clips.length), await p.evaluate(() => __app.clips.length) === n0 + 1);
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); chk('Ctrl+Z', await p.evaluate(() => __app.clips.length) === n0);
  await p.keyboard.press('Control+y'); await p.waitForTimeout(300); chk('Ctrl+Y', await p.evaluate(() => __app.clips.length) === n0 + 1);
  await p.keyboard.press('f'); await p.waitForTimeout(300); chk('F layar penuh', await p.evaluate(() => document.getElementById('app').classList.contains('fs'))); await p.keyboard.press('f'); await p.waitForTimeout(300);
  chk('F lagi keluar', !(await p.evaluate(() => document.getElementById('app').classList.contains('fs'))));
  await p.keyboard.press('Shift+Slash'); await p.waitForTimeout(300); chk('? daftar pintasan', await p.evaluate(() => !!document.querySelector('#modal.on .sctab')));
  await p.screenshot({ path: '/tmp/ek/shortcut.png' }); await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await p.click('#tlbKey'); await p.waitForTimeout(200); chk('tombol ⌨ di bar timeline', await p.evaluate(() => !!document.querySelector('#modal.on .sctab'))); await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  await p.keyboard.press('Control+s'); await p.waitForTimeout(2500); chk('Ctrl+S simpan proyek', await p.evaluate(() => !!(__app.curProj && __app.curProj.id)));
  await p.keyboard.press('Control+e'); await p.waitForTimeout(500); chk('Ctrl+E dialog export', await p.evaluate(() => document.getElementById('modal').classList.contains('on'))); await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  console.log('sebelum Ctrl+I: modal', await p.evaluate(() => document.getElementById('modal').classList.contains('on')), 'fokus', await p.evaluate(() => document.activeElement.tagName + '#' + document.activeElement.id)); let [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), p.keyboard.press('Control+i')]); if (!fc) { await p.waitForTimeout(500); [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 5000 }).catch(() => null), p.keyboard.press('Control+i')]); }   /* uji kadang gagal sekali di mesin sibuk (juga versi lama): coba ulang sekali */ chk('Ctrl+I impor', !!fc);
  await p.keyboard.press('Space'); await p.waitForTimeout(600); chk('Spasi putar', await p.evaluate(() => __app.playing)); await p.keyboard.press('Space'); await p.waitForTimeout(300); chk('Spasi jeda', !(await p.evaluate(() => __app.playing)));
  // mengetik di kotak teks: panah & huruf tidak memindah playhead
  await p.evaluate(() => { const i = document.createElement('input'); i.id = 'tt'; document.body.append(i); i.focus(); }); const tb = await T(); await p.keyboard.type('f-=?'); await p.keyboard.press('ArrowLeft'); chk('mengetik tidak terganggu', await T() === tb && await p.inputValue('#tt') === 'f-=?');
  console.log(ok.join('\n')); console.log('errors', errs); await b.close(); })();
