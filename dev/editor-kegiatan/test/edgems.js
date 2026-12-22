const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 1366, height: 860 } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForTimeout(1500);
  const buf = require('fs').readFileSync('/tmp/ek/test/acara.mp4');
  await p.evaluate(async b64 => { const u = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); __app.addFiles([new File([u], 'v.mp4', { type: 'video/mp4', lastModified: 1 })]); }, buf.toString('base64'));
  await p.waitForTimeout(3500);
  for (const m of ['', 'blurg']) console.log(m || 'gelap', await p.evaluate(m => { __app.S.edgeFx = m; __app.render(1.8); const t0 = performance.now(); for (let i = 0; i < 40; i++) __app.render(1.8); return ((performance.now() - t0) / 40).toFixed(1); }, m));
  await b.close();
})();
