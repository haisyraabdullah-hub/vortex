// Kolase: pilih bagian footage dari video panjang (✂ Pilih bagian), lalu cek isi MP4 kolase; mode 'fb' = paksa tanpa decoder (pemutar video)
const { chromium } = require('playwright'); const fs = require('fs');
const FB = process.argv[2] === 'fb';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (FB) await p.addInitScript(() => { const o = window.VideoDecoder; if (o) o.isConfigSupported = async () => ({ supported: false }); });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.evaluate(() => document.querySelector('[data-tool="col"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-kslot="0"]').click()); await p.setInputFiles('#inCol', ['test/long.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(2500);
  // durasi 4 dtk
  await p.evaluate(() => { const r = document.getElementById('kD'); r.value = 4; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); });
  await p.waitForTimeout(300);
  console.log('durasi bawaan', await p.evaluate(() => document.getElementById('kDl').textContent));
  await p.evaluate(() => { const r = document.getElementById('kD'); r.value = 4; r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change')); }); await p.waitForTimeout(300);
  console.log('tombol', await p.$$eval('#kop [data-kcut]', l => l.map(x => x.textContent)), 'ganti', await p.$$eval('#kop [data-krep]', l => l.length));
  await p.click('#kop .ks.f[data-kslot="0"]', { position: { x: 400, y: 60 } }); await p.waitForTimeout(1500);   // ketuk videonya langsung
  console.log('jendela pilih bagian', await p.evaluate(() => document.getElementById('trm').classList.contains('on')));
  const st = await (await p.$('#trStrip')).boundingBox(); await p.mouse.click(st.x + st.width * .5, st.y + st.height / 2); await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/ek/colpick_trm.png' });
  await p.click('#trm [data-tx="ok"]'); await p.waitForTimeout(500);
  console.log('setelah pilih', await p.$$eval('#kop [data-kcut]', l => l.map(x => x.textContent)));
  await p.screenshot({ path: '/tmp/ek/colpick_ui.png' });
  const t0 = Date.now();
  await p.evaluate(() => document.querySelector('button.go[data-kx="ok"]').click());
  await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 180000 }); await p.waitForTimeout(2500);
  console.log('susun', ((Date.now() - t0) / 1000).toFixed(1), 'dtk', 'col', JSON.stringify(await p.evaluate(() => __app.clips[0].col && __app.clips[0].col.parts.map(q => [q.name, q.inp]))));
  const b64 = await p.evaluate(async () => { const f = __app.clips[0].file; const buf = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); });
  fs.writeFileSync(FB ? '/tmp/ek/colpick_fb.mp4' : '/tmp/ek/colpick.mp4', Buffer.from(b64, 'base64'));
  console.log('errors', errs); await b.close();
})();
