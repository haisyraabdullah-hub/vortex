// HDR di latar (tiruan vortexNative lambat): kartu Media langsung muncul, label "Warna HDR", klip di timeline diganti file hasil setelah selesai, export menunggu
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.addInitScript(() => { window.__calls = []; window.vortexNative = { pathOf: f => '/x/' + f.name, toH264: async (src, prog, opt) => { __calls.push({ src, opt }); for (let i = 1; i <= 8; i++) { await new Promise(r => setTimeout(r, 500)); prog(i / 8); } return '/test/hdr_sdr.mp4'; } }; });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000); await p.evaluate(() => { window.__vidOkTest = async () => true; });   // Windows punya dekoder HEVC
  const t0 = Date.now();
  await p.setInputFiles('#inBin', ['test/iphone_hlg.mp4', 'test/long.mp4']);
  await p.waitForFunction(() => document.querySelectorAll('.bit').length === 2, null, { timeout: 15000 });
  const dt = Date.now() - t0; console.log('kartu muncul', dt, 'ms');
  ok('kartu muncul sebelum konversi selesai (< 4 dtk)', dt < 4000);
  await p.waitForTimeout(1200);
  const lab = await p.evaluate(() => (document.querySelector('.bit .hq') || {}).textContent || '');
  console.log('label', lab); ok('label Warna HDR tampil', /Warna HDR \d+%/.test(lab));
  await p.screenshot({ path: '/tmp/hdrbg1.png' });
  await p.evaluate(() => document.querySelector('.bit[data-bi="0"] .pl').click()); await p.waitForTimeout(800);
  const c1 = await p.evaluate(() => __app.clips ? __app.clips.map(c => c.file.name) : null);
  console.log('klip sebelum', c1);
  await p.waitForFunction(() => !document.querySelector('.bit .hq'), null, { timeout: 20000 });
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => ({ calls: __calls.length, media: [...document.querySelectorAll('.bit')].length, clips: (window.__app.clips || []).map(c => c.file.name + '|' + c.file.size) }));
  console.log(JSON.stringify(r));
  ok('1 konversi', r.calls === 1); ok('Media tetap 2 kartu (tidak dobel)', r.media === 2);
  ok('klip memakai file hasil', r.clips.length === 1 && /iphone_hlg\.mp4\|/.test(r.clips[0]));
  await p.screenshot({ path: '/tmp/hdrbg2.png' });
  console.log('errors', errs); await b.close();
})();
