// Render dengan thumbnail unggahan merah "SAMPUL" → /tmp/ek/Tes7_cek.mp4 (untuk dicek di Windows Explorer pengguna)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { delete window.showSaveFilePicker; window.vortexNative = { onUnduhan() {}, onKembaliBeranda() {}, laporBeranda() {}, bukaFolder: async () => true,
    pilihSimpan: async () => 'D:\\uji.mp4', tulisFile: async (f, blob) => { window.__blob = blob; return f; }, fixThumb: async (p, k, pr) => { window.__fix = [p, k]; pr && pr(.5); return p; } }; });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4','test/ord/video_2.mp4','test/ord/video_3.mp4','test/ord/video_4.mp4']); await p.waitForTimeout(800);
  if (!(await p.evaluate(() => __app.clips.length))) await p.evaluate(() => document.querySelectorAll('.bit').forEach(m => m.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))));
  await p.waitForTimeout(2500); await p.click('#expBtn'); await p.waitForTimeout(1500);
  await p.click('#xthB'); await p.waitForTimeout(800); await p.setInputFiles('#thF', 'test/sampul_uji.jpg'); await p.waitForTimeout(800); await p.click('#thOk'); await p.waitForTimeout(300);
  console.log('label', await p.textContent('#xthL'));
  await p.click('#mGo'); await p.waitForSelector('#mClose', { timeout: 240000 }); await p.waitForTimeout(500);
  const b64 = await p.evaluate(async () => { const buf = new Uint8Array(await window.__blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); });
  fs.writeFileSync('/tmp/ek/Tes7_cek.mp4', Buffer.from(b64, 'base64')); console.log('fixThumb', JSON.stringify(await p.evaluate(() => window.__fix)), 'errors', errs); await b.close(); })();
