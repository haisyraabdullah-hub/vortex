// Tata letak seperti contoh "Cut": ikon saja, Transform (Posisi X/Y, Skala X/Y, Putar), bar timeline (urung/ulang, Hapus, Duplikat, Penanda, zoom), kepala jalur, Export pilih resolusi
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1918, height: 1007 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.setInputFiles('#inBin', ['test/ord/video_1.mp4', 'test/ord/video_2.mp4', 'test/land1.mp4']); await p.waitForTimeout(2000);
  for (const i of [0, 1, 2]) { await p.hover(`.bit[data-bi="${i}"]`); await p.click(`.bit[data-bi="${i}"] .pl`); await p.waitForTimeout(900); } await p.waitForTimeout(1500);
  await p.evaluate(() => __app.setT(__app.segs[1].start + .5)); await p.click('#tv .seg:nth-of-type(2)'); await p.waitForTimeout(500);
  // transform: Skala X 150 (terkunci → Y ikut), Putar 15
  const setR = async (k, v) => p.evaluate(([k, v]) => { const i = document.querySelector(`#insp input[type=range][data-tf="${k}"]`); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [k, v]);
  await setR('sx', 150); await setR('r', 15); await p.waitForTimeout(400);
  console.log('tf', JSON.stringify(await p.evaluate(() => __app.clips.find(c => c.tf).tf)));
  await p.screenshot({ path: '/tmp/ek/cut1.png' });
  // duplikat, penanda, zoom
  const n0 = await p.evaluate(() => __app.clips.length); await p.click('#tlbDup'); await p.waitForTimeout(500);
  await p.click('#tlbMark'); await p.waitForTimeout(300); await p.evaluate(() => __app.setT(1)); await p.keyboard.press('m'); await p.waitForTimeout(300);
  await p.fill('#tlbZ', '2'); await p.dispatchEvent('#tlbZ', 'input'); await p.waitForTimeout(300);
  console.log('klip', n0, '→', await p.evaluate(() => __app.clips.length), 'penanda', await p.evaluate(() => JSON.stringify(__app.S.marks)), 'rulerMrk', await p.$$eval('.ruler .mrk', l => l.length));
  // kepala jalur
  await p.click('#tlHead [data-thb="muteM"]'); await p.click('#tlHead [data-thb="hideV"]'); await p.waitForTimeout(400);
  console.log('mute/hide', await p.evaluate(() => [__app.S.muteM, __app.S.hideV].join(',')));
  await p.screenshot({ path: '/tmp/ek/cut2.png' });
  await p.click('#tlHead [data-thb="hideV"]'); await p.click('#tlHead [data-thb="muteM"]');
  // hapus via bar
  await p.click('#tv .seg:nth-of-type(1)'); await p.waitForTimeout(300); await p.click('#tlbDel'); await p.waitForTimeout(400);
  console.log('sesudah hapus', await p.evaluate(() => __app.clips.length), 'urung ada di bar', await p.$eval('#tlBar #undoBtn', x => !!x));
  // export dialog resolusi
  await p.click('#expBtn'); await p.waitForTimeout(400); await p.click('[data-xres="720"]'); await p.waitForTimeout(200);
  console.log('res', await p.evaluate(() => __app.S.res), await p.textContent('#xresInfo')); await p.screenshot({ path: '/tmp/ek/cut3.png' });
  console.log('errors', errs); await b.close();
})();
