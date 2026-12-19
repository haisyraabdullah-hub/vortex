// Edit caption & Edit lower third punya tab Template untuk mengganti template (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = false; __app.S.capItems = [{ id: 'c1', t: 2.6, text: 'Sebagai upaya mendukung pengembangan perkebunan' }]; __app.S.capOn = true; __app.S.lts = [{ id: 'l1', t: 1, raw: 'Eddy Martono, Ketua Umum GAPKI', name: 'Eddy Martono', title: 'Ketua Umum GAPKI', d: 2, t: .2 }]; refreshLTS(); refreshCaps(); buildTimeline(); drawTL(); });
  await p.waitForTimeout(600);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  // caption
  await p.click('.mk.cap'); await p.waitForTimeout(700);
  const ct = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="capTop"]')].map(x => x.textContent)); console.log(ct.join() === 'Caption,Template' ? 'OK   ' : 'GAGAL', 'Edit caption punya tab ' + ct.join(' | '));
  await p.click('#sheet [data-a="capTop"][data-v="tpl"]'); await p.waitForTimeout(1400);
  const kc = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="capSt"]')].map(x => x.dataset.v));
  ok(kc.length === 3, 'tab Template caption: ' + kc.join(','));
  const blank = await p.evaluate(() => { const c = document.querySelector('#sheet [data-sthumb]'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n; });
  ok(blank > 50, 'gambar kartu terisi (' + blank + ' piksel terang)');
  await p.screenshot({ path: '/tmp/out/edtpl_cap.png', clip: { x: 1150, y: 0, width: 450, height: 600 } });
  await p.click('#sheet [data-a="capSt"][data-v="kotak"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __app.S.capStyle === 'kotak' && document.getElementById('sheet').classList.contains('on')), 'pilih Kotak Gelap → capStyle kotak, panel tetap terbuka');
  await p.click('#sheet [data-a="capTop"][data-v="isi"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('#sheet [data-cf="text"]')), 'tab Caption kembali ke kotak teks');
  await p.screenshot({ path: '/tmp/out/edtpl_cap2.png', clip: { x: 1150, y: 0, width: 450, height: 300 } });
  // lower third
  await p.dblclick('.mk.lt'); await p.waitForTimeout(800);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('#sheet [data-a="ltSub"]')].map(x => x.textContent));
  ok(tabs.join() === 'Teks,Template', 'Edit lower third punya tab ' + tabs.join(' | '));
  await p.click('#sheet [data-a="ltSub"][data-v="tpl"]'); await p.waitForTimeout(1400);
  await p.screenshot({ path: '/tmp/out/edtpl_lt.png', clip: { x: 1150, y: 0, width: 450, height: 600 } });
  await p.click('#sheet [data-a="ltSt"][data-v="bilah"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => __app.S.ltStyle === 'bilah'), 'pilih Bilah Samping → ltStyle bilah');
  await p.click('#sheet [data-a="ltSub"][data-v="isi"]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !!document.querySelector('#sheet [data-lf="name"]')), 'tab Teks kembali ke kolom Nama');
  console.log('errors', errs); await b.close(); })();
