// Panel Selingan: susunan footage bisa disunting lagi (tukar per potongan, ubah wajah/selingan)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1400);
  await p.setInputFiles('#inClips', ['test/wawancara.mp4', 'test/land1.mp4', 'test/land2.mp4']);
  await p.waitForFunction(() => MEDIA.length >= 3 && MEDIA.every(m => m.thumb), null, { timeout: 120000 });
  await p.evaluate(() => openTool('audio')); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-a="vonew"]').click()); await p.waitForTimeout(500);
  await p.evaluate(() => document.getElementById('voV').click()); await p.waitForTimeout(400);
  await p.setInputFiles('#inVo', ['test/wawancara.mp4']);
  await p.waitForFunction(() => document.getElementById('vop').classList.contains('on'), null, { timeout: 60000 });
  await p.waitForTimeout(2200);
  await p.evaluate(() => { [...document.querySelectorAll('#vop [data-vx="ok"]')].pop().click(); });
  await p.waitForTimeout(3000);
  // buka Selingan dari klip narasumber
  const sb = await p.evaluate(() => { const s = document.querySelector('.seg[data-id]'); const r = s.getBoundingClientRect(); return { x: r.x + 30, y: r.y + 30 }; });
  await p.mouse.click(sb.x, sb.y); await p.waitForTimeout(900);
  await p.evaluate(() => { const x = document.querySelector('#insp .irail [data-ia="selg"]') || document.querySelector('#ctxbar [data-c="selg"]'); if (x) x.click(); });
  await p.waitForTimeout(1400);
  // tambah DUA footage selingan (land1, land2) — video narasumber harus TIDAK muncul di pilihan
  await p.evaluate(() => document.querySelector('[data-a="selAdd"]').click()); await p.waitForTimeout(1200);
  const kartu = await p.evaluate(() => [...document.querySelectorAll('.selpk button')].map(x => x.querySelector('b').textContent));
  console.log('pilihan footage:', JSON.stringify(kartu), kartu.some(n => /wawancara/.test(n)) ? '!! narasumber ikut' : 'OK (narasumber tidak ikut)');
  await p.evaluate(() => { [...document.querySelectorAll('.selpk button')].forEach(x => { if (/land/.test(x.querySelector('b').textContent)) x.click(); }); });
  await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('spOk').click()); await p.waitForTimeout(2600);
  const baris = () => p.evaluate(() => [...document.querySelectorAll('#shBody .sell>div')].map(x => ({ seg: x.dataset.seg, slot: x.dataset.slot || null, nm: x.querySelector('b').textContent, tombol: [...x.querySelectorAll('.sb')].map(y => y.dataset.a) })));
  console.log('susunan awal:', JSON.stringify(await baris()));
  // UJI 1: tukar footage SATU potongan selingan
  const slot = await p.evaluate(() => { const r = [...document.querySelectorAll('#shBody .sell>div')].find(x => x.dataset.seg === 's'); return r ? r.dataset.slot : null; });
  console.log('slot selingan pertama:', slot);
  await p.evaluate(() => { const r = [...document.querySelectorAll('#shBody .sell>div')].find(x => x.dataset.seg === 's'); const b = r && r.querySelector('[data-a="selSlotGanti"]'); if (b) b.click(); });
  await p.waitForTimeout(1200);
  console.log('modal tukar:', await p.evaluate(() => ({ on: document.getElementById('modal').classList.contains('on'), judul: (document.querySelector('#mBody h3')||{}).textContent,
    kartu: [...document.querySelectorAll('.selpk button')].map(x => x.querySelector('b').textContent) })));
  await p.evaluate(() => { const b = [...document.querySelectorAll('.selpk button')].find(x => /land2/.test(x.querySelector('b').textContent)); if (b) b.click(); });
  await p.waitForTimeout(2500);
  console.log('sesudah tukar:', JSON.stringify(await baris()));
  console.log('jumlah klip total:', await p.evaluate(() => __app.clips.filter(c => c.vo).length));
  // UJI 2: potongan selingan → wajah narasumber
  const sebelum2 = await p.evaluate(() => __app.clips.filter(c => c.vo && c.vr === 'n').length);
  await p.evaluate(() => { const r = [...document.querySelectorAll('#shBody .sell>div')].find(x => x.dataset.seg === 's'); const b = r && r.querySelector('[data-a="selSlotWajah"]'); if (b) b.click(); });
  await p.waitForTimeout(2000);
  console.log('potongan jadi wajah:', sebelum2, '→', await p.evaluate(() => __app.clips.filter(c => c.vo && c.vr === 'n').length), '| baris:', JSON.stringify((await baris()).map(x => x.seg)));
  // UJI 3: ubah pola
  await p.evaluate(() => { const b = [...document.querySelectorAll('.selpola button')].find(x => /Awal, tengah/i.test(x.textContent)); if (b) b.click(); });
  await p.waitForTimeout(2500);
  console.log('pola:', await p.evaluate(() => __app.S.vos[0].npat), '| baris:', JSON.stringify((await baris()).map(x => x.seg)));
  await p.screenshot({ path: '/tmp/ek/selslot.png' });
  console.log('errors', errs.slice(0,4)); await b.close();
})();
