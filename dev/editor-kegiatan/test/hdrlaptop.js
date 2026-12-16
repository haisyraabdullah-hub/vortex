// aplikasi laptop (tiruan vortexNative): video HDR iPhone diimpor ke Media → toH264 dipanggil dengan {hdr:true}; video biasa tidak
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.addInitScript(() => { window.__calls = []; window.vortexNative = { pathOf: f => '/x/' + f.name, toH264: async (src, prog, opt) => { __calls.push({ src, opt }); prog(.5); return '/test/hdr_sdr.mp4'; } }; });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000);
  await p.setInputFiles('#inBin', ['test/iphone_hlg.mp4', 'test/long.mp4']); await p.waitForTimeout(6000);
  const r = await p.evaluate(() => ({ calls: __calls, cards: [...document.querySelectorAll('.bit')].length }));
  console.log(JSON.stringify(r));
  ok('HDR diubah dengan opt.hdr', r.calls.length === 1 && /iphone_hlg/.test(r.calls[0].src) && r.calls[0].opt && r.calls[0].opt.hdr === true);
  ok('2 footage masuk Media', r.cards === 2);
  console.log('errors', errs); await b.close();
})();
