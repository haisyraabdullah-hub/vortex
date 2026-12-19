// Semua gaya caption rata kiri (19 Des 2026): gambar 3 gaya di 9:16 dan 16:9, ukur tepi kiri teks
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const out = [];
  for (const r of ['916', '169']) { const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.evaluate(r => { const o = JSON.parse(localStorage.getItem('editor-kegiatan-v1') || '{}'); o.ratio = r; localStorage.setItem('editor-kegiatan-v1', JSON.stringify(o)); }, r);
    await p.reload(); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
    for (const st of ['aksen', 'kotak', 'sorot']) {
      const res = await p.evaluate(st => { const S = __app.S, W = r169 => 0; S.capStyle = st; const cv = document.createElement('canvas'), w = __app.S.ratio === '169' ? 1920 : 1080, h = w === 1920 ? 1080 : 1920; cv.width = w; cv.height = h; const x = cv.getContext('2d'); x.fillStyle = '#556'; x.fillRect(0, 0, w, h);
        drawCaption(x, { text: 'Disbunnak Kalsel bersama TP PKK membagikan telur kepada anak sekolah', t: 0, d: 4 }, 2);
        const d = x.getImageData(0, 0, w, h).data; let minX = w, maxX = 0; for (let y = h * .55; y < h; y++) for (let i = 0; i < w; i++) { const j = (y * w + i) * 4; if (d[j] > 200 && d[j + 1] > 200) { if (i < minX) minX = i; if (i > maxX) maxX = i; } }
        return { minX, maxX, w, url: cv.toDataURL('image/jpeg', .7) }; }, st);
      out.push({ r, st, kiri: res.minX, kanan: res.maxX, lebar: res.w, url: res.url }); }
    console.log('errors', r, errs); await p.close(); }
  for (const o of out) console.log(o.r, o.st.padEnd(6), 'teks putih dari x', o.kiri, 's.d.', o.kanan, '/', o.lebar, o.kiri < o.lebar * .15 ? 'OK rata kiri' : 'GAGAL');
  require('fs').writeFileSync('/tmp/out/capleft.json', JSON.stringify(out.map(o => ({ r: o.r, st: o.st, url: o.url }))));
  await b.close(); })();
