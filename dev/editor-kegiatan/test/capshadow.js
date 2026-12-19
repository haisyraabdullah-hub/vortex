// Caption Garis Aksen: bayangan menempel di huruf (tanpa oval gelap di belakang). Area jauh dari huruf tidak menggelap; slider shC 0/100/180 (19 Des 2026)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const x = cv.getContext('2d');
    const c = { text: 'Pertemuan ini bertujuan memperkuat sinergi dan komunikasi antara pemerintah dan pelaku usaha perkebunan.', d: 5 };
    const out = {}; for (const v of [0, 100, 180]) { __app.S.capStyle = 'aksen'; __app.S.shC = v; x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, 1080, 1920); drawCaption(x, c, 2);
      const far = x.getImageData(40, 1500, 1, 1).data[0], right = x.getImageData(1040, 1550, 1, 1).data[0];   // jauh dari huruf: tetap terang (dulu oval gelap)
      out[v] = { far, right, img: cv.toDataURL('image/jpeg', .85) }; } return out; });
  const ok = (c, m) => console.log(c ? 'OK   ' : 'GAGAL', m);
  for (const v of ['0', '100', '180']) ok(r[v].far > 200 && r[v].right > 200, `shC ${v}: area jauh dari huruf tetap terang (kiri ${r[v].far}, kanan ${r[v].right})`);
  const fs = require('fs'); for (const v of ['0', '100', '180']) fs.writeFileSync(`/tmp/out/capsh_${v}.jpg`, Buffer.from(r[v].img.split(',')[1], 'base64'));
  console.log('errors', errs); await b.close(); })();
