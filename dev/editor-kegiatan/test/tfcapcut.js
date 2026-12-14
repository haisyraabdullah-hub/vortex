// Panel Transform: gaya CapCut (Skala + %, Uniform scale, Posisi X/Y sebaris, Putar)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4']); await p.waitForTimeout(2500);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2500);
  const box = await p.evaluate(() => { const s = document.querySelector('.seg'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  if (box) { await p.mouse.click(box.x, box.y); await p.waitForTimeout(900); }
  const ada = await p.evaluate(() => !!document.querySelector('.tfx'));
  console.log('panel Transform tampil:', ada);
  if (ada) {
    const info = await p.evaluate(() => ({
      label: [...document.querySelectorAll('.tfx .tlb')].map(x => x.textContent),
      slider: document.querySelectorAll('.tfx input[type=range]').length,
      angka: document.querySelectorAll('.tfx input[type=number]').length,
      uniform: !!document.querySelector('.tfx [data-tflock]'),
      uniformAktif: document.querySelector('.tfx [data-tflock]') ? document.querySelector('.tfx [data-tflock]').checked : null,
      putar90: !!document.querySelector('.tfx [data-tfrot]'),
      knobPutar: !!document.querySelector('.tfx .tfrot .tfdot'),
      sliderTipis: (() => { const r = document.querySelector('.tfx .tfrange'); return r ? Math.round(r.getBoundingClientRect().height) : null; })(),
      thumbnailDiProperti: document.querySelectorAll('#inspB .insp-c .th').length,
      adaSliderRotate: [...document.querySelectorAll('.tfx .tlb')].some(x => /Rotate/.test(x.textContent)) && document.querySelectorAll('.tfx input[type=range]').length > 1,
    }));
    console.log(JSON.stringify(info));
  }
  await p.screenshot({ path: '/tmp/ek/tf1.png' });
  // uji seragam: ubah Skala X → Y ikut
  await p.evaluate(() => { const i = document.querySelector('.tfx input[type=number][data-tf=sx]'); i.value = 150; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(400);
  console.log('setelah Skala 150 → tf:', await p.evaluate(() => { const c = __app.clips[0]; return c.tf ? { sx: +c.tf.sx.toFixed(2), sy: +c.tf.sy.toFixed(2) } : null; }));
  // matikan uniform → ubah X saja
  await p.evaluate(() => { const k = document.querySelector('.tfx [data-tflock]'); k.checked = false; k.dispatchEvent(new Event('change', { bubbles: true })); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { const i = document.querySelector('.tfx input[type=number][data-tf=sx]'); i.value = 80; i.dispatchEvent(new Event('input', { bubbles: true })); });
  await p.waitForTimeout(400);
  console.log('uniform mati, X=80 → tf:', await p.evaluate(() => { const c = __app.clips[0]; return { sx: +c.tf.sx.toFixed(2), sy: +c.tf.sy.toFixed(2) }; }));
  // atur ulang
  await p.evaluate(() => document.querySelector('.tfx [data-tfr]').click()); await p.waitForTimeout(400);
  console.log('setelah Atur ulang → tf:', await p.evaluate(() => __app.clips[0].tf));
  await p.screenshot({ path: '/tmp/ek/tf2.png' });
  console.log('errors', errs); await b.close();
})();
