// 9:16 di desktop: pratinjau di tengah, tidak dipaksa lebar; layar penuh 9:16 = bilah hitam kiri-kanan
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 950 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(2400);
  await p.evaluate(() => document.querySelector('[data-pgnew]').click()); await p.waitForTimeout(300);
  await p.evaluate(() => document.querySelector('[data-pgr="916"]').click()); await p.waitForTimeout(4500);
  await p.waitForFunction(() => window.__app, null, { timeout: 20000 }).catch(()=>{});
  await p.waitForTimeout(1800);
  await p.setInputFiles('#inClips', ['test/uji916.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 }).catch(()=>{});
  await p.waitForTimeout(1200);
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(2200);
  const ukur = () => p.evaluate(() => { const mon = document.getElementById('mon'), bin = document.getElementById('bin'), insp = document.getElementById('insp'), card = document.getElementById('pvCard');
    const m = mon.getBoundingClientRect(), bb = bin.getBoundingClientRect(), ii = insp.getBoundingClientRect(), cc = card.getBoundingClientRect();
    return { rasio: +(m.width / m.height).toFixed(2), mon: [Math.round(m.width), Math.round(m.height)],
      marginKiri: Math.round(m.left - bb.right), marginKanan: Math.round(ii.left - m.right),
      diKartu: m.top >= cc.top - 2 && m.bottom <= cc.bottom + 2, bin: bin.offsetWidth, gagang: document.querySelectorAll('.pvdrag-z').length }; });
  console.log('9:16 normal:', JSON.stringify(await ukur()));
  for (const vp of [{width:1366,height:768},{width:1920,height:1080}]) { await p.setViewportSize(vp); await p.waitForTimeout(800); console.log(vp.width, JSON.stringify(await ukur())); }
  await p.setViewportSize({ width: 1600, height: 950 }); await p.waitForTimeout(700);
  // layar penuh
  await p.evaluate(() => document.getElementById('fsBtn').click()); await p.waitForTimeout(1600);
  console.log('fullscreen 9:16:', JSON.stringify(await p.evaluate(() => { const m = document.getElementById('mon').getBoundingClientRect();
    return { mon: [Math.round(m.width), Math.round(m.height)], layar: [innerWidth, innerHeight], rasio: +(m.width/m.height).toFixed(2),
      bilahKiri: Math.round(m.left), bilahKanan: Math.round(innerWidth - m.right), terpotong: m.width < innerWidth * .5 ? 'tidak (benar)' : 'ya (salah)',
      jumlahPlay: [...document.querySelectorAll('.fsctl, .ctrl')].filter(x => x.offsetWidth > 0).length }; })));
  await p.screenshot({ path: '/tmp/ek/pv916.png' });
  console.log('errors', errs.slice(0,3)); await b.close();
})();
