const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const ok = (n, v) => console.log((v ? 'OK    ' : 'GAGAL ') + n);
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1000);
  const cek = async f => { const [h] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'tfx'; document.body.append(i); i.click(); })]); await h.setFiles(f);
    return p.evaluate(async () => { const file = document.getElementById('tfx').files[0]; document.getElementById('tfx').remove(); const c = { file, dmx: await __app.mp4Demux(file) }; return __app.decFrozen(c); }); };
  ok('video bergerak → tidak dianggap diam', (await cek('test/long.mp4')) === false);
  ok('video gambar diam → terdeteksi diam', (await cek('test/diam.mp4')) === true);
  console.log('errors', errs); await b.close();
})();
