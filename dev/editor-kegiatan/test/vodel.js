// Hapus kutipan wawancara lewat tombol Hapus → klip footage (wajah + selingan) harus ikut hilang
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1800);
  await p.setInputFiles('#inClips', ['test/wawancara.mp4','test/land1.mp4','test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 120000 });
  await p.evaluate(() => openTool('audio')); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-a="vonew"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('voV').click()); await p.waitForTimeout(400);
  await p.setInputFiles('#inVo', ['test/wawancara.mp4']);
  await p.waitForFunction(() => document.getElementById('vop').classList.contains('on'), null, { timeout: 60000 });
  await p.waitForTimeout(2400);
  await p.evaluate(() => { [...document.querySelectorAll('#vop [data-vx="ok"]')].pop().click(); });
  await p.waitForTimeout(3500);
  // tambahkan selingan supaya ada klip 's' juga
  await p.evaluate(() => { const v = __app.S.vos[0]; selidy(v); }).catch(()=>{});
  console.log('sesudah kutipan:', JSON.stringify(await p.evaluate(() => ({ klip: __app.clips.length, berVo: __app.clips.filter(c => c.vo).map(c => c.vr), vos: (__app.S.vos||[]).length }))));
  // pilih baris kutipan di timeline → panel aksi → Hapus
  const v = await p.evaluate(() => { const e = document.querySelector('.mk.vo'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + 60, y: r.y + r.height / 2 }; });
  await p.mouse.click(v.x, v.y); await p.waitForTimeout(800);
  const adaHapus = await p.evaluate(() => { const b = document.querySelector('#ctxbar [data-c="del"]') || document.querySelector('#insp .irail [data-ia="del"]'); if (!b) return false; b.click(); return true; });
  await p.waitForTimeout(1500);
  console.log('tombol hapus diklik:', adaHapus);
  console.log('SESUDAH:', JSON.stringify(await p.evaluate(() => ({ klip: __app.clips.length, berVo: __app.clips.filter(c => c.vo).length, vos: (__app.S.vos||[]).length }))));
  // Ctrl+Z mengembalikan
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1500);
  console.log('setelah Ctrl+Z:', JSON.stringify(await p.evaluate(() => ({ klip: __app.clips.length, berVo: __app.clips.filter(c => c.vo).length }))));
  console.log('errors', errs.slice(0,4)); await b.close();
})();
