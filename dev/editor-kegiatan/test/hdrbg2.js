// HDR latar lanjutan: (1) proyek disimpan sebelum konversi selesai → dibuka lagi → dikonversi lagi lewat tmpFile (file tanpa lokasi disk) & diganti;
// (2) selama Play antrean tidak memulai video baru
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.addInitScript(() => {
    window.__vidOkTest = async () => true; window.__calls = []; window.__tmp = [];
    const st = sessionStorage, hold = st.getItem('hold') === '1', noPath = st.getItem('nopath') === '1';
    window.vortexNative = { pathOf: f => noPath ? '' : '/x/' + f.name,
      tmpFile: async (blob, name) => { __tmp.push({ name, size: blob.size }); return '/tmp/src-' + name; },
      toH264: async (src, prog, opt) => { __calls.push({ src, opt, t: performance.now() }); if (hold) await new Promise(() => {}); for (let i = 1; i <= 4; i++) { await new Promise(r => setTimeout(r, 250)); prog(i / 4); } return '/test/hdr_sdr.mp4'; } };
  });
  const hdr = fs.readFileSync('test/iphone_hlg.mp4');
  await p.goto('http://127.0.0.1:8765/index.html'); await p.evaluate(() => { sessionStorage.setItem('hold', '1'); }); 
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000);
  await p.setInputFiles('#inBin', 'test/iphone_hlg.mp4'); await p.waitForFunction(() => document.querySelectorAll('.bit').length === 1); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('.bit[data-bi="0"] .pl').click()); await p.waitForTimeout(1500);
  await p.keyboard.press('Control+s'); await p.waitForFunction(() => __app.curProj && __app.curProj.id, null, { timeout: 15000 }); await p.waitForTimeout(2500);
  const pid = await p.evaluate(() => __app.curProj.id); console.log('proyek', pid, 'panggilan tahap 1', await p.evaluate(() => __calls.length));
  // buka lagi: tanpa lokasi disk, konversi selesai normal
  await p.evaluate(() => { sessionStorage.setItem('hold', '0'); sessionStorage.setItem('nopath', '1'); });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000);
  await p.evaluate(id => __app.openProject(id), pid);
  await p.waitForFunction(() => __calls.length >= 1 && !document.querySelector('.bit .hq'), null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => ({ tmp: __tmp, calls: __calls.map(c => ({ src: c.src, rm: c.opt.rmSrc })), clips: __app.clips.map(c => c.file.name + '|' + c.file.size) }));
  console.log(JSON.stringify(r));
  ok('dibuka lagi → disalin ke folder sementara', r.tmp.length === 1 && r.tmp[0].size === hdr.length);
  ok('konversi memakai salinan & menghapusnya', r.calls.length === 1 && /src-iphone_hlg/.test(r.calls[0].src) && r.calls[0].rm === true);
  ok('klip diganti hasil', r.clips.length === 1 && /\|1882741$/.test(r.clips[0]));
  // Play: antrean menunggu
  await p.keyboard.press('Space'); await p.waitForTimeout(400);
  const pl = await p.evaluate(() => __app.playing); console.log('playing', pl);
  await p.setInputFiles('#inBin', [{ name: 'a_hlg.mp4', mimeType: 'video/mp4', buffer: hdr }]);
  await p.waitForTimeout(2500);
  const during = await p.evaluate(() => ({ n: __calls.length, playing: __app.playing }));
  console.log('selama play', JSON.stringify(during));
  await p.keyboard.press('Space'); await p.waitForTimeout(2500);
  const after = await p.evaluate(() => __calls.length);
  ok('selama Play konversi belum dimulai', during.playing ? during.n === 1 : true);
  ok('sesudah jeda konversi dimulai', after === 2);
  console.log('errors', errs); await b.close();
})();
