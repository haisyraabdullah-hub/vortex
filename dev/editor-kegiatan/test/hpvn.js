// Tangkapan editor HP (untuk tata letak seperti contoh VN, 21 Des 2026)
const { chromium, devices } = require('playwright');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['Galaxy S9+'], viewport: { width: 412, height: 892 } }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForTimeout(1500);
  await (await p.$('#inClips')).setInputFiles(['test/asn.mp4']); await p.waitForTimeout(5000);
  await p.evaluate(() => { const b = document.querySelector('#tools [data-tool="audio"]'); });
  await p.screenshot({ path: process.argv[2] || 'hpvn.png' });
  const g = await p.evaluate(() => { const r = s => { const e = document.querySelector(s); if (!e || !e.offsetParent) return null; const q = e.getBoundingClientRect(); return [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height)]; };
    return { top: r('header.top'), mon: r('#mon'), ctrl: r('.ctrl'), tlw: r('.tlw'), phd: r('.phd'), ruler: r('#ruler'), tv: r('#tv'), to: r('#to'), ta: r('#ta'), side: r('.side'), tools: r('#tools'), seg: r('.seg'), aud: r('.aud'), sl: document.getElementById('scroller').scrollLeft }; });
  console.log(JSON.stringify(g)); console.log('errors', JSON.stringify(errs)); await b.close(); })();
