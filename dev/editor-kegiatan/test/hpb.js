// Editor HP rancangan B (20 Des 2026): bar atas lega, 1080P di dialog Export, timeline 250 px + ikon jalur, 7 menu muat
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); let ok = true; const cek = (n, v, d) => { console.log((v ? 'OK  ' : 'GAGAL ') + n, d ? JSON.stringify(d) : ''); if (!v) ok = false; };
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(5000);
  const m = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const q = e.getBoundingClientRect(); return [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height)]; };
    const tb = [...document.querySelectorAll('#tools > button')].filter(e => e.offsetParent).map(e => e.getBoundingClientRect().right);
    return { res: r('#resBtn'), proj: r('#projBtn'), tlw: r('.tlw'), head: r('#tlHead'), heads: [...document.querySelectorAll('#tlHead [data-th]')].filter(d => d.offsetParent).length, tools: tb.length, last: Math.max(...tb), W: innerWidth }; });
  cek('bar atas tanpa 1080P & folder', !m.res && !m.proj); cek('timeline 250 px', m.tlw && m.tlw[3] >= 240, m.tlw);
  cek('ikon jalur di dalam timeline', m.head && m.head[1] === m.tlw[1] + 1 && m.head[2] === 40 && m.heads >= 3, m.head);
  cek('7 menu muat di layar', m.tools === 7 && m.last <= m.W, { n: m.tools, last: m.last });
  await p.click('#expBtn'); await p.waitForTimeout(500); const n = await p.$$eval('#mBody [data-xres]', x => x.length); cek('dialog Export berisi 3 resolusi', n === 3);
  await p.click('[data-xres="wa"]'); cek('pilih Aman WhatsApp', await p.evaluate(() => __app.S.res) === 'wa'); await p.click('#mClose');
  cek('tanpa galat', !errs.length, errs); console.log(ok ? 'SEMUA OK' : 'ADA GAGAL'); await b.close(); })();
