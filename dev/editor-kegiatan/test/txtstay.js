// Membuka menu Teks tidak boleh memindah playhead (dulu T lompat ke 2,6 dtk ±1,4 dtk lalu kembali); thumbnail judul tetap berisi gambar
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2000);
  await p.setInputFiles('#inClips', ['test/long.mp4', 'test/land1.mp4']); await p.waitForTimeout(1500);
  for (let i = 0; i < 2; i++) { await p.evaluate(i => document.querySelectorAll('.bit [data-ba="add"]')[i].click(), i); await p.waitForTimeout(1500); }
  await p.waitForFunction(() => __app.clips.length >= 2 && __app.clips.every(c => c.pvImg), null, { timeout: 30000 }); await p.waitForTimeout(3000);
  const T0 = await p.evaluate(() => { const t = Math.min(__app.TOTAL - 1, 9); __app.setT(t); return t; });
  await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('#tools [data-tool="text"]').click());
  const seen = new Set(); for (let i = 0; i < 30; i++) { seen.add((await p.evaluate(() => __app.T)).toFixed(2)); await p.waitForTimeout(80); }
  const th = await p.evaluate(() => { const c = document.querySelector('[data-thumb]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return +(s / (d.length / 4) / 3).toFixed(1); });
  console.log('T awal', T0.toFixed(2), '| nilai T selama 2,4 dtk:', [...seen].join(','), '(harus hanya', T0.toFixed(2) + ')');
  console.log('terang thumbnail judul pertama', th, '(harus > 20, bukan hitam)');
  await p.screenshot({ path: '/tmp/ek/txtstay.png' });
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
