// Musik latar lebih pendek dari video → diulang mulus di birama yang mirip (bukan lompat ke detik 0); ketukan ikut; export tanpa hening/klik
const { chromium } = require('playwright'); const fs = require('fs'); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }); const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 4).join(' | ')));
  await p.goto('http://127.0.0.1:8765/index.html?home=0'); await p.waitForFunction(() => window.__app); await p.waitForTimeout(1500);
  await p.evaluate(() => { __app.S.opOn = false; });
  await p.setInputFiles('#inClips', ['test/long75.mp4']);
  await p.waitForFunction(() => MEDIA.length > 0 && MEDIA[0].thumb, null, { timeout: 60000 });
  await p.hover('.bit[data-bi="0"]'); await p.click('.bit[data-bi="0"] .pl'); await p.waitForTimeout(3000);
  await p.evaluate(() => { const c = __app.clips[0]; c.lenX = 70; c.pieces = 1; buildTimeline(); drawTL(); draw(); }); await p.waitForTimeout(800);
  console.log('total video', await p.evaluate(() => __app.TOTAL.toFixed(1)));
  await p.click('#tools [data-tool="audio"]'); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-mluse="' + (process => 'heroic')() + '"]').click());
  await p.waitForFunction(() => __app.music && __app.music.lib === 'heroic', null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const A = __app, music = A.music, L = A.musLoopOn(), G = A.beatGrid(); const D = music.buf.duration; const musMap = A.musMap, musA = A.musA, musB = A.musB;
    const seams = musMap(musB() - musA()).slice(1).map(g => +(g.o + musA()).toFixed(2));
    const gaps = seams.map(t => { const bs = G.beats.filter(x => x > t - 2.5 && x < t + 2.5); const d = bs.slice(1).map((x, i) => +(x - bs[i]).toFixed(3)); return { t, jarak: d }; });
    return { lagu: +D.toFixed(1), total: +__app.TOTAL.toFixed(1), loop: music.loop, aktif: !!L, seams, gaps, P: +G.P.toFixed(3), tanda: document.querySelectorAll('.aud .lpm').length };
  });
  console.log(JSON.stringify(r, null, 1));
  await p.evaluate(() => { const e = document.querySelector('.aud'); e && e.scrollIntoView(); });
  await p.screenshot({ path: '/tmp/musloop-tl.png' });
  // putar melintasi sambungan: tidak error
  const s1 = r.seams[0]; await p.evaluate(t => { __app.setT(t - 1.5); document.getElementById('playBtn').click(); }, s1); await p.waitForTimeout(2500); await p.evaluate(() => document.getElementById('playBtn').click());
  // export audio
  await p.click('#expBtn'); await p.click('#mGo');
  await p.waitForSelector('#mSave, #mOld', { timeout: 300000 });
  const src = await p.getAttribute('#mBody video', 'src');
  const b64 = await p.evaluate(async u => { const r = await fetch(u); const buf = new Uint8Array(await r.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 32768) s += String.fromCharCode(...buf.subarray(i, i + 32768)); return btoa(s); }, src);
  fs.writeFileSync('/tmp/musloop.mp4', Buffer.from(b64, 'base64'));
  execSync('ffmpeg -y -loglevel error -i /tmp/musloop.mp4 -ac 1 -ar 22050 -f s16le /tmp/musloop.raw');
  console.log('analisis audio export:', execSync(`python3 - <<'P'
import numpy as np, json
a = np.fromfile('/tmp/musloop.raw', np.int16).astype(np.float32) / 32768; sr = 22050
seams = ${JSON.stringify(r.seams)}
w = int(sr * .1); rms = [float(np.sqrt(np.mean(a[i:i+w]**2))) for i in range(0, len(a) - w, w)]
lagu = ${r.lagu}
hening = [round(i * .1, 1) for i, v in enumerate(rms) if v < .01 and 3 < i * .1 < ${r.total} - 4]
d = np.abs(np.diff(a)); tip = float(np.percentile(d, 99.9))
klik = []
for t in seams:
  i0 = int((t - .05) * sr); i1 = int((t + .05) * sr); klik.append(round(float(d[i0:i1].max()) / tip, 2))
print(json.dumps({'durasi': round(len(a) / sr, 1), 'detik_hening_di_tengah': hening[:10], 'rms_sebelum_sesudah_lagu_habis': [round(np.mean(rms[int((lagu-3)*10):int(lagu*10)]),3), round(np.mean(rms[int(lagu*10):int((lagu+3)*10)]),3)], 'loncatan_sampel_di_sambungan_vs_p99.9': klik}))
P`).toString().trim());
  console.log('errors', errs); await b.close();
})();
