// Thumbnail video (20 Des 2026, rancangan A): baris Thumbnail di dialog Export, jendela Pilih thumbnail (slider + Unggah gambar),
// sampul (covr) tertanam di MP4. Hasil: /tmp/ek/thumb_out.mp4 + /tmp/ek/th_*.png. Cek sampul: ffprobe/ffmpeg (stream attached_pic).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  let ok = true; const cek = (n, v) => { console.log((v ? 'OK  ' : 'GAGAL ') + n); if (!v) ok = false; };
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { delete window.showSaveFilePicker; window.vortexNative = { onUnduhan() {}, onKembaliBeranda() {}, laporBeranda() {}, bukaFolder: async () => true,
    pilihSimpan: async () => 'D:\\Hasil\\uji.mp4', tulisFile: async (f, blob) => { window.__blob = blob; return f; } }; });
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForTimeout(800);
  if (!(await p.evaluate(() => __app.clips.length))) await p.evaluate(() => document.querySelectorAll('.bit').forEach(m => m.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }))));
  await p.waitForTimeout(2500);
  const T0 = await p.evaluate(() => __app.T);
  await p.click('#expBtn'); await p.waitForFunction(() => document.querySelector('#xthL') && !/Menyiapkan/.test(document.querySelector('#xthL').textContent), null, { timeout: 15000 });
  cek('baris Thumbnail tampil + bawaan judul: ' + await p.textContent('#xthL'), /Judul pembuka/.test(await p.textContent('#xthL')));
  cek('playhead kembali ke posisi semula', Math.abs((await p.evaluate(() => __app.T)) - T0) < .01);
  await p.screenshot({ path: '/tmp/ek/th_dialog.png' });
  await p.click('#xthB'); await p.waitForFunction(() => document.querySelector('#thW') && document.querySelector('#thW').hidden, null, { timeout: 10000 });
  await p.evaluate(() => { const s = document.querySelector('#thS'); s.value = 5.2; s.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(2500);
  cek('label waktu slider 0:05', (await p.textContent('#thT')) === '0:05');
  await p.screenshot({ path: '/tmp/ek/th_pick.png' });
  // unggah gambar lalu kembali ke frame
  await p.setInputFiles('#thF', 'test/judulbanner.png'); await p.waitForTimeout(800);
  cek('tombol berubah "Pakai gambar ini"', (await p.textContent('#thOk')) === 'Pakai gambar ini');
  await p.click('#thOk'); await p.waitForTimeout(300);
  cek('label gambar unggahan', /Gambar: judulbanner/.test(await p.textContent('#xthL')));
  await p.click('#xthB'); await p.waitForTimeout(500);
  await p.evaluate(() => { const s = document.querySelector('#thS'); s.value = 5.2; s.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(2500);
  await p.click('#thOk'); await p.waitForTimeout(300);
  cek('label frame 0:05 terpilih', /Frame 0:05/.test(await p.textContent('#xthL')));
  await p.click('#mGo'); await p.waitForSelector('#mClose', { timeout: 240000 }); await p.waitForTimeout(500);
  const b64 = await p.evaluate(async () => { const buf = new Uint8Array(await window.__blob.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); });
  const out = Buffer.from(b64, 'base64'); fs.writeFileSync('/tmp/ek/thumb_out.mp4', out);
  cek('file berisi atom covr', out.includes(Buffer.from('covr')));
  // gambar sampul di file = frame 5,2 dtk dari pratinjau
  cek('tanpa error', !errs.length); if (errs.length) console.log(errs);
  await b.close(); console.log(ok ? 'SEMUA OK' : 'ADA YANG GAGAL'); })();
