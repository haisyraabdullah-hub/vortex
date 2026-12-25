// Konversi video memakai ffmpeg asli (dibundel lewat ffmpeg-static) di proses utama.
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');

let ffmpegBin = null;
/** Lokasi ffmpeg; di aplikasi terpaket file biner ada di app.asar.unpacked. */
function binary() {
  ffmpegBin ??= require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked');
  return ffmpegBin;
}
/** Untuk pengujian: pakai ffmpeg tertentu. */
function setBinary(p) { ffmpegBin = p; }

const seconds = hms => { const [h, m, s] = hms.split(':').map(Number); return h * 3600 + m * 60 + s; };

/**
 * Ubah video (mis. .MOV HEVC iPhone) menjadi MP4 H.264/AAC ≤1080 px lebar, 30 fps.
 * onProgress(0–1). Mengembalikan isi file MP4 (Buffer); file sementara dihapus.
 */
async function convertVideo(input, onProgress = () => {}) {
  let tempInput = null;
  if (typeof input !== 'string') { // isi file (tanpa path) → file sementara
    tempInput = path.join(os.tmpdir(), `lensa-in-${process.pid}-${Date.now()}`);
    await fs.writeFile(tempInput, input);
    input = tempInput;
  }
  await fs.access(input); // gagal jelas bila file tidak ada
  const output = path.join(os.tmpdir(), `lensa-${process.pid}-${Date.now()}.mp4`);
  const args = ['-hide_banner', '-y', '-i', input, '-map', '0:v:0', '-map', '0:a:0?', '-vf', "scale='min(1080,iw)':-2", '-r', '30',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart',
    '-progress', 'pipe:1', '-nostats', output];
  try {
    await new Promise((resolve, reject) => {
      const proc = spawn(binary(), args, { windowsHide: true });
      let duration = 0, stderr = '';
      proc.stderr.on('data', d => {
        stderr = (stderr + d).slice(-4000);
        const m = /Duration: (\d+:\d+:\d+\.\d+)/.exec(stderr);
        if (m && !duration) duration = seconds(m[1]);
      });
      proc.stdout.on('data', d => {
        const m = /out_time=(\d+:\d+:\d+\.\d+)/.exec(String(d));
        if (m && duration) onProgress(Math.min(1, seconds(m[1]) / duration));
      });
      proc.on('error', reject);
      proc.on('close', code => (code === 0 ? resolve() : reject(new Error(`ffmpeg gagal (kode ${code}): ${stderr.trim().split('\n').pop()}`))));
    });
    onProgress(1);
    return await fs.readFile(output);
  } finally {
    await fs.rm(output, { force: true });
    if (tempInput) await fs.rm(tempInput, { force: true });
  }
}

module.exports = { convertVideo, setBinary };
