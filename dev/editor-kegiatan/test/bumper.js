/* Bumper pembuka (28 Des 2026): timeline, panel Atur → Bumper, putar, matikan/nyalakan, simpan-buka, export + suara */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/TUNNEL|404|AudioContext/.test(m.text())) errs.push(m.text()); });
  const ok = (n, v) => console.log((v ? 'OK   ' : 'GAGAL') + ' ' + n), near = (a, c, d) => Math.abs(a - c) <= d;
  await p.addInitScript(r => { delete window.showSaveFilePicker; if (r) { try { const k = 'editor-kegiatan-v1', s = JSON.parse(localStorage.getItem(k) || '{}'); s.ratio = r; localStorage.setItem(k, JSON.stringify(s)); } catch (e) {} } }, process.env.R || '');
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(2500);
  ok('tanpa klip: tidak ada bumper', !(await p.$('.seg.bmp')));
  await p.evaluate(async fs => { __app.addFiles(fs.map(([n, b64]) => new File([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], n, { type: 'video/mp4', lastModified: 1 }))); }, ['video_1.mp4', 'video_2.mp4'].map(n => [n, fs.readFileSync('test/ord/' + n).toString('base64')])); await p.waitForTimeout(3500);
  const A = f => p.evaluate(f), tc = () => p.textContent('#tcNow'), tot = () => p.textContent('#tcTot');
  const lum = t => p.evaluate(async t => { if (t != null) { __app.setT(t); await new Promise(r => setTimeout(r, 700)); } const c = document.getElementById('cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0, n = 0; for (let i = 0; i < d.length; i += 404) { s += (d[i] + d[i + 1] + d[i + 2]) / 3; n++; } return +(s / n).toFixed(1); }, t);
  ok('bumper ada di timeline', !!(await p.$('.seg.bmp')));
  const T1 = await A(() => __app.TOTAL); console.log('TOTAL', T1, 'jam', await tc(), '/', await tot());
  const box = await p.evaluate(() => { const g = s => document.querySelector(s).getBoundingClientRect(); const a = g('.seg.bmp'), c = g('.seg[data-id]'), o = g('.mk.op'); return [a.left, a.right, c.left, o.left].map(x => Math.round(x)); });
  ok('urutan bumper → klip & judul ' + box, box[0] < box[1] && near(box[1], box[2], 1) && near(box[2], box[3], 1));
  await p.keyboard.press('Home'); await p.waitForTimeout(400); ok('Home = awal bumper ' + await tc(), /00:00:00:00/.test(await tc())); ok('awal dijeda menampilkan logo, tidak hitam ' + await lum(), await lum() > 8);
  await p.screenshot({ path: '/tmp/ek/bm_home.png' });
  ok('tengah bumper terang ' + await lum(-2.4), await lum(-2.4) > 8);
  // klik bumper → panel
  await p.click('.seg.bmp'); await p.waitForTimeout(500); ok('klik bumper membuka tab Bumper', !!(await p.$('[data-s="bmOn"]')));
  await p.screenshot({ path: '/tmp/ek/bm_panel.png' });
  // putar: lewat bumper ke judul
  await p.evaluate(() => { __app.setT(-0.9); document.getElementById('playBtn').click(); }); await p.waitForTimeout(1500);
  const Tp = await A(() => __app.T); ok('putar melewati detik 0: ' + Tp.toFixed(2), Tp > 0 && Tp < 2); await p.waitForTimeout(700); ok('klip pertama tampil ' + await lum(), await lum() > 8);
  await p.evaluate(() => { if (__app.playing) document.getElementById('playBtn').click(); });
  // matikan / nyalakan
  await p.click('[data-s="bmOn"]'); await p.waitForTimeout(500); ok('dimatikan: hilang dari timeline', !(await p.$('.seg.bmp')) && (await A(() => __app.T)) === 0); await p.screenshot({ path: '/tmp/ek/bm_off.png' });
  await p.waitForTimeout(500); await p.click('#undoBtn'); await p.waitForTimeout(500); ok('urungkan mengembalikan bumper', !!(await p.$('.seg.bmp')));
  if (!(await A(() => __app.S.bmOn))) await p.click('[data-s="bmOn"]');
  // penggaris: klik di dalam bumper
  const rb = await p.evaluate(() => { const a = document.querySelector('.seg.bmp').getBoundingClientRect(), r = document.getElementById('ruler').getBoundingClientRect(); return [a.left + a.width / 2, r.top + r.height / 2]; });
  await p.mouse.click(rb[0], rb[1]); await p.waitForTimeout(400); ok('penggaris bisa masuk bumper ' + (await A(() => __app.T)).toFixed(2), near(await A(() => __app.T), -2.015, .1));
  for (const z of ['Control+=', 'Control+-']) { await p.keyboard.press(z); await p.waitForTimeout(150); } ok('zoom tidak memindah playhead', near(await A(() => __app.T), -2.015, .1));
  // ganti lalu pakai bawaan
  await p.setInputFiles('#inBump', 'test/acara.mp4'); await p.waitForTimeout(2500); console.log('bumper sendiri:', await p.evaluate(() => [...document.querySelectorAll('#sheet .hint')].map(e => e.textContent)[0]));
  await p.click('[data-a="bumpDef"]'); await p.waitForTimeout(2500); ok('kembali ke bawaan', /bawaan/.test(await p.evaluate(() => document.querySelector('#sheet .hint').textContent)));
  // simpan (bumper mati) → buka lagi: pilihan tetap tersimpan; nyalakan lagi
  await p.click('[data-s="bmOn"]'); await p.waitForTimeout(400); await p.keyboard.press('Control+s'); await p.waitForTimeout(2500);
  const id = await A(() => __app.curProj && __app.curProj.id); await p.evaluate(() => { __app.S.bmOn = true; }); await p.evaluate(i => __app.openProject(i), id); await p.waitForTimeout(3000);
  ok('proyek dibuka lagi: bumper tetap mati', !!id && !(await A(() => __app.S.bmOn)) && !(await p.$('.seg.bmp')));
  if (!(await p.evaluate(() => document.getElementById('sheet').classList.contains('on')))) await p.evaluate(() => __app.openTool('adjust')); await p.waitForTimeout(500); if (!(await p.$('[data-s="bmOn"]'))) await p.click('[data-a="adjTab"][data-v="bump"]'); await p.click('[data-s="bmOn"]'); await p.waitForTimeout(600); ok('dinyalakan lagi, playhead di awal ' + await tc(), !!(await p.$('.seg.bmp')) && /00:00:00:00/.test(await tc()));
  // export
  await p.evaluate(() => { const sh = document.getElementById('sheet'); if (sh) sh.classList.remove('on'); });
  await p.click('#expBtn'); await p.waitForTimeout(2500); await p.click('#mGo'); await p.waitForSelector('#mSave, #mOld, #mFolder', { timeout: 400000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const buf = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('/tmp/ek/bumper_export.mp4', Buffer.from(b64, 'base64')); console.log('export', (b64.length * .75 / 1e6).toFixed(1) + ' MB, TOTAL', await A(() => __app.TOTAL));
  console.log('errors', errs); await b.close();
})();
