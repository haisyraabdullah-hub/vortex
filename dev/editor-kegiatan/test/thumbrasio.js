// Dashboard: thumbnail proyek mengikuti rasio (9:16 tegak, 16:9 lebar) — tidak gepeng
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1560, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2500);

  // buat dua thumbnail tiruan sesuai rasio asli kanvas
  const thumbs = await p.evaluate(() => {
    const mk = (w, h, c, label) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold ' + Math.round(h / 8) + 'px sans-serif';
      g.fillText(label, 12, h / 2); return cv.toDataURL('image/jpeg', .85); };
    return { t916: mk(540, 960, '#1d4ed8', '9:16'), t169: mk(1920, 1080, '#be123c', '16:9') };
  });

  // suntikkan dua proyek tiruan: pgPS diisi oleh pgPage, jadi panggil pgPage setelah pgPS diisi
  await p.evaluate(th => {
    const p1 = { id: 'u9', name: 'Proyek TEGAK 9:16', updated: Date.now(), created: Date.now(), thumb: th.t916, clipCount: 3, dur: 35, data: { S: { ratio: '916' } } };
    const p2 = { id: 'u16', name: 'Proyek LEBAR 16:9', updated: Date.now() - 1000, created: Date.now(), thumb: th.t169, clipCount: 4, dur: 61, data: { S: { ratio: '169' } } };
    window.__dua = [p1, p2];
    const h = document.getElementById('home');
    h.className = 'home on pg'; h.innerHTML = pgPage(window.__dua);
  }, thumbs);
  await p.waitForTimeout(800);
  // pgView bersifat modul (let), jadi ganti ke Daftar lewat tombolnya seperti pengguna
  await p.evaluate(() => { const v = document.querySelector('[data-pgv="list"]'); if (v) v.click(); });
  await p.waitForTimeout(1200);
  console.log('wadah daftar:', await p.evaluate(() => { const w = document.querySelector('.pgb > div'); return w ? w.className : 'tidak ada'; }));

  const ukur = await p.evaluate(() => [...document.querySelectorAll('.pgl .pgc')].map(row => {
    const img = row.querySelector('.th img'); if (!img) return null;
    const r = img.getBoundingClientRect(), th = row.querySelector('.th').getBoundingClientRect();
    return { nama: row.querySelector('b').textContent, kelasRasio: row.className.includes('r916') ? 'r916' : row.className.includes('r169') ? 'r169' : '?',
      imgW: Math.round(r.width), imgH: Math.round(r.height), rasioImg: +(r.width / r.height).toFixed(2),
      kotakW: Math.round(th.width), kotakH: Math.round(th.height), rasioKotak: +(th.width / th.height).toFixed(2) };
  }));
  console.log('hasil ukur:', JSON.stringify(ukur, null, 1));
  await p.screenshot({ path: '/tmp/ek/dash-rasio.png' });
  console.log('errors', errs.slice(0, 3)); await b.close();
})();
