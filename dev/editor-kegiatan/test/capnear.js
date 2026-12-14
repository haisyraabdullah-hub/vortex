// Tambah caption saat sesudah playhead sudah penuh: caption ditaruh di celah terdekat playhead, bukan di awal video; timeline tidak melompat ke depan
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  await p.setInputFiles('#inClips', ['test/long75.mp4']); await p.waitForFunction(() => MEDIA.length >= 1 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3500);
  await p.evaluate(() => { const c = __app.clips[0]; c.lenX = 70; buildTimeline(); drawTL(); });
  await p.waitForTimeout(500);
  // caption awal di 5–9 dtk, lalu 52–70 penuh
  await p.evaluate(() => { const S = __app.S; S.capOn = true; S.capItems = [{ id: 'a', t: 5, text: 'Caption awal', raw: 'Caption awal' }]; for (let t = 52; t < 70; t += 3) S.capItems.push({ id: 'x' + t, t, text: 'Isi ' + t, raw: 'Isi ' + t, dMan: 2.8 }); buildTimeline(); drawTL(); });
  await p.click('#railL [data-tool="text"]'); await p.waitForTimeout(600);
  await p.click('[data-a="txTab"][data-v="cap"]'); await p.waitForTimeout(500);
  await p.click('.tplus[data-k="cap"]'); await p.waitForTimeout(600);
  await p.waitForSelector('#capNew', { timeout: 5000 });
  for (const T0 of [62, 30]) {
    await p.evaluate(t => __app.setT(t), T0); await p.waitForTimeout(400);
    const sl0 = await p.evaluate(() => document.querySelector('.scroller').scrollLeft);
    await p.fill('#capNew', 'Caption baru di ' + T0); await p.click('[data-a="capAdd"]'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const S = __app.S, c = S.capItems[S.capItems.length - 1]; return { capT: c.t, T: document.getElementById('tcNow').textContent, scroll: document.querySelector('.scroller').scrollLeft }; });
    console.log('playhead', T0, '→ caption di', r.capT, '| playhead jadi', r.T, '| gulir timeline', sl0, '→', r.scroll);
  }
  console.log('errors', errs); await b.close(); })();
