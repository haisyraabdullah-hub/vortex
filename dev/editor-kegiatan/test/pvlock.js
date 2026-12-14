const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2200);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(400);
  await p.evaluate(() => { const r = document.querySelector('[data-pgr="169"]'); if (r) r.click(); }); await p.waitForTimeout(3000);
  await p.setInputFiles('#inClips', ['test/uji169.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1200);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2000);
  const ukur = () => p.evaluate(() => {
    const st = document.getElementById('stage'), bin = document.getElementById('bin'), insp = document.getElementById('insp'), mon = document.getElementById('mon'), card = document.getElementById('pvCard');
    const m = mon.getBoundingClientRect(), bb = bin.getBoundingClientRect(), ii = insp.getBoundingClientRect(), cc = card.getBoundingClientRect();
    return { gagang: document.querySelectorAll('.pvdrag-z').length, ratio169: document.body.classList.contains('r169'),
      bin: bin.offsetWidth, insp: insp.offsetWidth, mon: [Math.round(m.width), Math.round(m.height)],
      marginKiri: Math.round(m.left - bb.right), marginKanan: Math.round(ii.left - m.right),
      kartu: [Math.round(cc.left), Math.round(cc.right), Math.round(cc.top), Math.round(cc.bottom)],
      monBox: [Math.round(m.left), Math.round(m.right), Math.round(m.top), Math.round(m.bottom)],
      diKartu: m.left >= cc.left - 2 && m.right <= cc.right + 2 && m.top >= cc.top - 2 && m.bottom <= cc.bottom + 2 };
  });
  console.log('=== 16:9 DI BERBAGAI UKURAN JENDELA ===');
  for (const vp of [{width:1180,height:700},{width:1280,height:700},{width:1366,height:768},{width:1600,height:950},{width:1920,height:1080},{width:2560,height:1440}]) {
    await p.setViewportSize(vp); await p.waitForTimeout(750);
    const u = await ukur();
    console.log(`${vp.width}x${vp.height}`.padEnd(11), JSON.stringify(u), (u.marginKiri >= 0 && u.marginKanan >= 0 && u.diKartu && u.bin >= 260) ? 'OK' : '!!');
  }
  await p.setViewportSize({ width: 1600, height: 950 }); await p.waitForTimeout(750);
  const sebelum = await ukur();
  const bx = await p.evaluate(() => { const b = document.getElementById('bin').getBoundingClientRect(); return { x: b.right - 3, y: 300 }; });
  await p.mouse.move(bx.x, bx.y); await p.mouse.down(); await p.mouse.move(bx.x + 300, bx.y, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(600);
  const a1 = await ukur();
  await p.mouse.move(bx.x, bx.y); await p.mouse.down(); await p.mouse.move(bx.x - 300, bx.y, { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(600);
  const a2 = await ukur();
  console.log('seret kanan:', sebelum.bin === a1.bin ? 'tetap ' + a1.bin : 'BERUBAH ' + a1.bin);
  console.log('seret kiri :', a1.bin === a2.bin ? 'tetap ' + a2.bin : 'BERUBAH ' + a2.bin);
  console.log('errors', errs.slice(0,3)); await b.close();
})();
