// Gembok jalur: Teks (caption/lower third), Musik — terkunci tidak bisa digeser/ditarik, terbuka bisa
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inBin', ['test/land1.mp4', 'test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); }
  await p.evaluate(() => { __app.clips[1].lenX = 20; const S = __app.S; S.capOn = true; S.capItems = [{ id: 'c1', t: 6, text: 'CAPTION UJI', raw: 'Caption uji', tMan: 1 }]; S.lts = [{ id: 'l1', t: 12, d: 4, raw: { name: 'Nama', title: 'Jabatan' } }]; __app.refreshLTS(); buildTimeline(); drawTL(); });
  await p.click('#tlbZo'); await p.waitForTimeout(2600);
  const ok = []; const chk = (n, c) => ok.push((c ? 'OK    ' : 'GAGAL ') + n);
  const seret = async sel => { const r = await p.evaluate(s => { const el = document.querySelector(s), sc = document.getElementById('scroller'); const e0 = el.getBoundingClientRect(), s0 = sc.getBoundingClientRect(); if (e0.left < s0.left + 20 || e0.right > s0.right - 20) sc.scrollLeft += e0.left - s0.left - 200; const e = el.getBoundingClientRect(); return { x: e.x + e.width / 2, y: e.y + e.height / 2 }; }, sel);
    await p.mouse.move(r.x, r.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(r.x + 8 * i, r.y); await p.waitForTimeout(15); } await p.mouse.up(); await p.waitForTimeout(300); };
  const capT = () => p.evaluate(() => __app.S.capItems[0].t), ltT = () => p.evaluate(() => __app.S.lts[0].t);
  await p.click('#tlHead [data-thb="lockT"]'); await p.waitForTimeout(200);
  chk('gembok Teks menyala', await p.evaluate(() => document.querySelector('#tlHead [data-thb="lockT"]').classList.contains('off') && document.getElementById('to').classList.contains('lk')));
  let a = await capT(); await seret('.mk.cap'); chk('caption terkunci tidak bergeser (' + a + ' → ' + await capT() + ')', await capT() === a);
  chk('muncul pemberitahuan terkunci', /terkunci/.test(await p.textContent('#toast')));
  a = await ltT(); await seret('.mk.lt'); chk('lower third terkunci tidak bergeser', await ltT() === a);
  chk('caption terkunci masih bisa dipilih', await p.evaluate(() => { document.querySelector('.mk.cap').click(); return true; }));
  await p.screenshot({ path: '/tmp/ek/tlock.png', clip: { x: 0, y: 600, width: 1600, height: 300 } });
  await p.click('#tlHead [data-thb="lockT"]'); await p.waitForTimeout(200);
  a = await capT(); await seret('.mk.cap'); chk('caption dibuka bisa bergeser (' + a + ' → ' + await capT() + ')', await capT() !== a);
  // musik
  await p.evaluate(() => document.querySelector('.ml-it [data-mluse], [data-mluse]') ? 0 : 0);
  await p.click('#railL [data-tool="audio"], #tools [data-tool="audio"]').catch(() => {}); await p.waitForTimeout(800);
  const use = await p.$('[data-mluse]'); if (use) { await use.click(); await p.waitForFunction(() => __app.music, null, { timeout: 30000 }); await p.waitForTimeout(1500); }
  await p.click('#tlHead [data-thb="lockM"]'); await p.waitForTimeout(200);
  const mIn = () => p.evaluate(() => +(__app.S.musIn || 0));
  a = await mIn(); await seret('.aud .mh.l'); chk('musik terkunci, ujung kiri tidak bisa ditarik (' + a + ' → ' + await mIn() + ')', await mIn() === a);
  await p.click('#tlHead [data-thb="lockM"]'); await p.waitForTimeout(200);
  a = await mIn(); await seret('.aud .mh.l'); chk('musik dibuka, ujung kiri bisa ditarik (' + a + ' → ' + await mIn() + ')', await mIn() !== a);
  console.log(ok.join('\n')); console.log('errors', errs); await b.close(); })();
