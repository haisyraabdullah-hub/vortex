// Kartu template judul tetap menampilkan contoh judul walau judul dimatikan / belum ditulis; judul asli tidak berubah
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4']); await p.waitForTimeout(1500); await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  await p.evaluate(() => { const S = __app.S; S.opOn = false; S.op1 = S.op2 = S.op3 = ''; });
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(2200);
  const r = await p.evaluate(() => { const cs = [...document.querySelectorAll('#shBody [data-thumb]')]; const sig = cs.map(c => { const d = c.getContext('2d').getImageData(0, c.height * .3, c.width, c.height * .4).data; let s = 0; for (let i = 0; i < d.length; i += 16) s += d[i] + d[i + 1] * 3 + d[i + 2] * 7; return s; });
    return { n: cs.length, beda: new Set(sig.map(x => Math.round(x / 1000))).size, opOn: __app.S.opOn, op3: __app.S.op3 }; });
  console.log('thumbs', JSON.stringify(r)); await p.screenshot({ path: '/tmp/ek/tplthumb.png', clip: { x: 14, y: 56, width: 620, height: 660 } });
  await p.evaluate(() => { document.getElementById('shBody').scrollTop = 99999; }); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ek/tplthumb2.png', clip: { x: 14, y: 56, width: 620, height: 660 } });
  console.log('errors', errs); await b.close(); })();
