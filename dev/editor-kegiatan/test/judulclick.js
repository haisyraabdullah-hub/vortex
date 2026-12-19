// Desktop: klik judul di timeline = langsung Edit judul di panel kanan; tab Template mengganti gaya judul (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4']); await p.waitForFunction(() => MEDIA.length >= 2 && MEDIA.every(m => m.thumb), null, { timeout: 60000 });
  for (let i = 0; i < 2; i++) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(800); }
  await p.waitForTimeout(2600);
  await p.evaluate(() => { __app.S.opOn = true; __app.S.opStyle = 'pjAnt'; Object.assign(__app.S, { opFull: 'Silaturahmi dan koordinasi GAPKI dan Disbunnak Kalsel ke Wamenko Pangan RI' }); buildTimeline(); drawTL(); });
  await p.waitForTimeout(500);
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  await p.click('.mk.op'); await p.waitForTimeout(900);
  const s1 = await p.evaluate(() => { const sh = document.getElementById('sheet'); return { on: sh.classList.contains('on'), induk: sh.parentNode.id, judul: !!sh.querySelector('[data-s="opFull"]'), tabTpl: !!sh.querySelector('[data-a="opSub"][data-v="tpl"]'), rail: !!document.querySelector('#insp .irail') }; });
  ok(s1.on && s1.induk === 'insp' && s1.judul && s1.tabTpl, 'klik judul → Edit judul di kanan ' + JSON.stringify(s1));
  await p.click('#sheet [data-a="opSub"][data-v="tpl"]'); await p.waitForTimeout(2200);
  const s2 = await p.evaluate(() => { const cs = [...document.querySelectorAll('#sheet [data-a="tpl"] canvas')]; const filled = cs.filter(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150) n++; return n > 50; }).length; return { kartu: cs.length, terisi: filled }; });
  ok(s2.kartu >= 6 && s2.terisi === s2.kartu, 'tab Template berisi kartu bergambar ' + JSON.stringify(s2));
  const second = await p.evaluate(() => document.querySelectorAll('#sheet [data-a="tpl"]')[1].dataset.v);
  await p.click(`#sheet [data-a="tpl"][data-v="${second}"]`); await p.waitForTimeout(500);
  const s3 = await p.evaluate(() => ({ st: __app.S.opStyle, on: document.querySelector('#sheet [data-a="tpl"].on')?.dataset.v }));
  ok(s3.on === second && s3.st !== 'pjAnt', 'klik template mengganti gaya judul ' + JSON.stringify(s3));
  const box = await p.evaluate(() => { const q = document.getElementById('insp').getBoundingClientRect(); return { x: q.x, y: q.y, width: q.width, height: Math.min(q.height, 760) }; });
  await p.screenshot({ path: '/tmp/out/judultpl.png', clip: box });
  console.log('errors', errs); await b.close(); })();
