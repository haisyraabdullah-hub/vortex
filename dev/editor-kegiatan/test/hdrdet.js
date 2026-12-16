const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app);
  for (const f of ['test/iphone_hlg.mp4', 'test/hdr_sdr.mp4', 'test/long.mp4']) {
    const [h] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => { const i = document.createElement('input'); i.type = 'file'; i.id = 'tfx'; document.body.append(i); i.click(); })]); await h.setFiles(f);
    const r = await p.evaluate(async () => { const file = document.getElementById('tfx').files[0]; document.getElementById('tfx').remove(); const d = await __app.mp4Demux(file); return d.codec + ' hdr=' + d.hdr; });
    console.log(f, '→', r);
  }
  await b.close();
})();
