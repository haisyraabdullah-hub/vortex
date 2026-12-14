// Uji konversi: node test/ffmpeg.test.js <video> [path-ffmpeg]
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { convertVideo, setBinary } = require('../ffmpeg');

(async () => {
  const input = process.argv[2];
  assert.ok(input && fs.existsSync(input), 'beri path video uji');
  if (process.argv[3]) setBinary(process.argv[3]);
  const seen = [];
  const t0 = Date.now();
  const data = await convertVideo(input, r => seen.push(r));
  const out = path.join(require('node:os').tmpdir(), 'lensa-test-out.mp4');
  fs.writeFileSync(out, data);
  const probe = execFileSync('ffprobe',
    ['-v', 'error', '-show_entries', 'stream=codec_name,width,height', '-of', 'csv=p=0', out]).toString();
  assert.match(probe, /h264,1080,1920/, 'video harus H.264 1080x1920');
  assert.match(probe, /aac/, 'audio harus AAC');
  assert.ok(seen.length > 0 && seen.at(-1) === 1, 'progres harus dilaporkan sampai 1');
  await assert.rejects(convertVideo('/tidak/ada.mov'), 'file hilang harus gagal jelas');
  console.log(`OK ${(data.length / 1048576).toFixed(1)} MB dalam ${Date.now() - t0} ms, ${seen.length} laporan progres\n${probe}`);
})().catch(e => { console.error('GAGAL', e); process.exit(1); });
