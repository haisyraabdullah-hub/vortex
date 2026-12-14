// Potong & geser musik di timeline: ujung kiri/kanan + seret baris; audio export hening di luar potongan.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/ord/video_3.mp4']); await p.waitForTimeout(2500);
  for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.waitForTimeout(2500);
  const st = () => p.evaluate(() => { const S = __app.S; const a = document.querySelector('.aud'); return { musIn: S.musIn, musEnd: S.musEnd, musOff: S.musOff, left: a.style.left, width: a.style.width, TM: __app.TM }; });
  console.log('awal', await st());
  const drag = async (sel, dx) => { const bb = await (await p.$(sel)).boundingBox(); const x = bb.x + bb.width / 2, y = bb.y + bb.height / 2; await p.mouse.move(x, y); await p.mouse.down(); for (let k = 1; k <= 8; k++) await p.mouse.move(x + dx * k / 8, y); await p.mouse.up(); await p.waitForTimeout(600); };
  await p.hover('.aud'); await drag('.aud .mh.r', -200); console.log('kanan -200px', await st());
  await p.hover('.aud'); await drag('.aud .mh.l', 120); console.log('kiri +120px', await st());
  await p.screenshot({ path: '/tmp/ek/mustrim1.png', clip: { x: 0, y: 780, width: 1300, height: 227 } });
  await drag('.aud', 60); console.log('geser +60px', await st());
  console.log('ctx terbuka setelah seret?', await p.evaluate(() => !document.getElementById('ctxbar').hidden));
  await p.click('.aud'); await p.waitForTimeout(300); console.log('klik biasa → ctx', await p.evaluate(() => !document.getElementById('ctxbar').hidden));
  // audio export: hening sebelum musIn dan sesudah musEnd
  const r = await p.evaluate(async () => { const S = __app.S; const buf = await __app.mixAudioOffline(); const d = buf.getChannelData(0), SR = buf.sampleRate;
    const rms = (a, b) => { let s = 0, n = 0; for (let i = Math.floor(a * SR); i < Math.min(d.length, b * SR); i++) { s += d[i] * d[i]; n++; } return n ? Math.sqrt(s / n).toFixed(4) : 'n/a'; };
    return { sebelum: rms(0, S.musIn - .05), tengah: rms(S.musIn + .5, S.musEnd - 3), sesudah: rms(S.musEnd + .05, buf.duration) }; });
  console.log('rms', r);
  await p.screenshot({ path: '/tmp/ek/mustrim2.png', clip: { x: 0, y: 780, width: 1300, height: 227 } });
  console.log('errors', errs); await b.close();
})();
