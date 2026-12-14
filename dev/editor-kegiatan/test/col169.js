// Kolase foto + video: hasil MP4 harus bergerak di bagian video, dan pratinjau saat diputar juga bergerak
const { chromium } = require('playwright'); const fs = require('fs');
const VID = process.argv[2] || 'test/ord/video_2.mp4', FB = process.argv[3] === 'fb', NAT = process.argv[3] === 'nat';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (/kolase|error/i.test(m.text())) console.log('LOG', m.text()); });
  if (FB) await p.addInitScript(() => { const o = window.VideoDecoder; if (o) o.isConfigSupported = async () => ({ supported: false }); });
  if (NAT) await p.addInitScript(() => { window.vortexNative = { pathOf: f => 'C:/x/' + f.name, toH264: async (src, cb) => { for (const q of [.3, .7, 1]) { cb(q); await new Promise(r => setTimeout(r, 100)); } return '/test/ord/video_2.mp4'; } }; });
  const toasts = []; await p.exposeFunction('__tlog', m => toasts.push(m)); await p.addInitScript(() => { addEventListener('DOMContentLoaded', () => new MutationObserver(() => { const t = document.querySelector('.toast'); if (t && t.textContent) window.__tlog(t.textContent); }).observe(document.body, { subtree: true, childList: true, characterData: true })); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', 1); localStorage.setItem('editor-kegiatan-v1', JSON.stringify({ ratio: '169' })); } });
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.hdOn = false; });
  await p.evaluate(() => document.querySelector('[data-tool="col"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelector('[data-kslot="0"]').click()); await p.setInputFiles('#inCol', ['test/foto.jpg', VID]); await p.waitForTimeout(2500);
  console.log('durasi', await p.evaluate(() => document.getElementById('kDl').textContent), 'suara', await p.$$eval('#kop [data-ksnd]', l => l.map(x => x.textContent)));
  await p.evaluate(() => document.querySelector('button.go[data-kx="ok"]').click());
  await p.waitForFunction(() => !document.getElementById('kop').classList.contains('on'), null, { timeout: 180000 }); await p.waitForTimeout(2500);
  const b64 = await p.evaluate(async () => { const f = __app.clips[0].file; const buf = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); });
  fs.writeFileSync('/tmp/ek/col169.mp4', Buffer.from(b64, 'base64'));
  // putar di editor, ambil sampel bagian bawah pratinjau
  await p.evaluate(() => { __app.T = 0; }); await p.keyboard.press('Space'); const sig = [];
  for (let i = 0; i < 8; i++) { await p.waitForTimeout(400); sig.push(await p.evaluate(() => { const c = document.querySelector('#mon canvas, canvas#cv') || document.querySelector('canvas'); const g = c.getContext('2d'); const d = g.getImageData(0, c.height * .6, c.width, c.height * .3).data; let s = 0; for (let k = 0; k < d.length; k += 97) s += d[k]; return s; })); }
  await p.keyboard.press('Space'); await p.screenshot({ path: '/tmp/ek/colfoto.png' });
  console.log('pratinjau sampel', sig.join(' ')); console.log('toast', [...new Set(toasts)].filter(x => /HEVC|siap/.test(x))); console.log('errors', errs); await b.close();
})();
