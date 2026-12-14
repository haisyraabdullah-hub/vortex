// Tombol putar Transform: lingkaran yang DISERET melingkar (bukan diklik) + slider tipis minimalis
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const box = await p.evaluate(() => { const s = document.querySelector('.seg'); const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.click(box.x, box.y); await p.waitForTimeout(900);

  const rot = await p.evaluate(() => { const b = document.querySelector('.tfrot'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: Math.round(r.width), h: Math.round(r.height) }; });
  console.log('tombol putar:', JSON.stringify(rot));
  console.log('slider tipis (tinggi track):', await p.evaluate(() => { const s = document.querySelector('.tfrange'); return s ? Math.round(s.getBoundingClientRect().height) : null; }));

  const sudut = () => p.evaluate(() => { const c = __app.clips[0]; return c.tf ? +c.tf.r.toFixed(1) : 0; });
  const dotRot = () => p.evaluate(() => { const d = document.querySelector('.tfdot'); return d ? d.style.transform : null; });

  console.log('awal r =', await sudut(), 'dot =', await dotRot());

  // SERET melingkar: mulai di atas tombol, lalu pindah ke kanan (90° searah jarum jam)
  await p.mouse.move(rot.x, rot.y - 14); await p.mouse.down();
  await p.mouse.move(rot.x + 10, rot.y - 10, { steps: 5 });
  await p.mouse.move(rot.x + 14, rot.y, { steps: 5 });
  const saatSeret = await sudut();
  await p.mouse.up(); await p.waitForTimeout(300);
  console.log('setelah seret ke kanan: r =', await sudut(), '(harus sekitar 90)');
  console.log('  nilai saat jari masih menekan:', saatSeret, '(pratinjau langsung)');
  console.log('  dot ikut berputar:', await dotRot());

  // SERET ke kiri (berlawanan jarum jam) → negatif
  await p.evaluate(() => { const c = __app.clips[0]; c.tf = null; __app.buildTimeline(); });
  await p.evaluate(() => { const i = document.querySelector('.tfx input[data-tf=r]'); i.value = 0; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(300);
  await p.mouse.move(rot.x, rot.y - 14); await p.mouse.down();
  await p.mouse.move(rot.x - 10, rot.y - 10, { steps: 5 });
  await p.mouse.move(rot.x - 14, rot.y, { steps: 5 });
  await p.mouse.up(); await p.waitForTimeout(300);
  console.log('setelah seret ke kiri: r =', await sudut(), '(harus negatif, sekitar -90)');

  // klik saja TIDAK boleh mengubah sudut (bukan tombol klik)
  const sebelumKlik = await sudut();
  await p.mouse.click(rot.x, rot.y); await p.waitForTimeout(300);
  console.log('klik biasa → r tetap:', sebelumKlik, '->', await sudut());

  // mengetik nilai di kotak angka → titik penanda ikut
  await p.evaluate(() => { const i = document.querySelector('.tfx input[data-tf=r]'); i.value = 45; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(400);
  console.log('ketik 45 → r =', await sudut(), 'dot =', await dotRot());

  await p.screenshot({ path: '/tmp/ek/rot1.png' });
  console.log('errors', errs); await b.close();
})();
