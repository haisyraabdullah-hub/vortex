// Konversi video yang tidak bisa dibaca browser (mis. .MOV HEVC iPhone) ke MP4 H.264 memakai ffmpeg.wasm.
const CDN = 'https://cdn.jsdelivr.net/npm';
const FFMPEG = `${CDN}/@ffmpeg/ffmpeg@0.12.10/dist/umd`;
const UTIL = `${CDN}/@ffmpeg/util@0.12.1/dist/umd/index.js`;
const CORE_ESM = `${CDN}/@ffmpeg/core@0.12.6/dist/esm`;
const CORE_UMD = `${CDN}/@ffmpeg/core@0.12.6/dist/umd`;

let ffmpegPromise = null;
let queue = Promise.resolve(); // satu konversi pada satu waktu

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.onload = resolve;
    el.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(el);
  });
}

function getFFmpeg(onMessage) {
  ffmpegPromise ??= (async () => {
    onMessage('Mengunduh pengonversi (±31 MB, sekali saja)…');
    await loadScript(`${FFMPEG}/ffmpeg.js`);
    await loadScript(UTIL);
    const { FFmpeg } = window.FFmpegWASM, { toBlobURL } = window.FFmpegUtil;
    const classWorkerURL = await toBlobURL(`${FFMPEG}/814.ffmpeg.js`, 'text/javascript');
    // worker ffmpeg berjalan sebagai module → inti ESM; inti UMD hanya cadangan
    for (const core of [CORE_ESM, CORE_UMD]) {
      try {
        const ff = new FFmpeg();
        await ff.load({
          coreURL: await toBlobURL(`${core}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await toBlobURL(`${core}/ffmpeg-core.wasm`, 'application/wasm'),
          classWorkerURL,
        });
        return ff;
      } catch (e) {
        console.warn(`Inti ffmpeg ${core} gagal dimuat`, e);
      }
    }
    throw new Error('Pengonversi gagal dimuat. Periksa koneksi internet.');
  })().catch(e => { ffmpegPromise = null; throw e; });
  return ffmpegPromise;
}

/** Ubah file video menjadi MP4 H.264/AAC 1080p 30 fps. onMessage(teks) untuk status. */
export function convertToMp4(file, onMessage) {
  const job = queue.then(async () => {
    // aplikasi desktop: pakai ffmpeg asli (cepat, tanpa internet)
    // tanpa path (mis. video dari project tersimpan) → isi file dikirim ke proses utama
    if (window.desktop) {
      const source = file.srcPath || window.desktop.pathForFile(file) || new Uint8Array(await file.arrayBuffer());
      onMessage('Mengonversi ke MP4… 0%');
      const data = await window.desktop.convertVideo(source, r => onMessage(`Mengonversi ke MP4… ${Math.round(r * 100)}%`));
      return new File([data], file.name.replace(/\.[^.]+$/, '') + '_h264.mp4', { type: 'video/mp4' });
    }
    const ff = await getFFmpeg(onMessage);
    const ext = (file.name.split('.').pop() || 'mov').toLowerCase().replace(/[^a-z0-9]/g, '') || 'mov';
    const input = `masuk.${ext}`, output = 'keluar.mp4';
    const logs = [];
    const onLog = ({ message }) => { logs.push(message); if (logs.length > 40) logs.shift(); };
    const onProgress = ({ progress }) => { if (progress >= 0 && progress <= 1) onMessage(`Mengonversi ke MP4… ${Math.round(progress * 100)}%`); };
    ff.on('log', onLog);
    ff.on('progress', onProgress);
    try {
      onMessage('Menyiapkan video…');
      await ff.writeFile(input, new Uint8Array(await file.arrayBuffer()));
      const code = await ff.exec(['-i', input, '-map', '0:v:0', '-map', '0:a:0?', '-vf', "scale='min(1080,iw)':-2", '-r', '30',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', output]);
      if (code !== 0) {
        console.error(logs.join('\n'));
        throw new Error(`ffmpeg gagal (kode ${code}): ${logs.filter(l => /error|invalid|failed/i.test(l)).pop() || logs.at(-1) || ''}`);
      }
      const data = await ff.readFile(output);
      if (!data || data.length < 1000) { console.error(logs.join('\n')); throw new Error('Hasil konversi kosong'); }
      return new File([data], file.name.replace(/\.[^.]+$/, '') + '_h264.mp4', { type: 'video/mp4' });
    } finally {
      ff.off('log', onLog);
      ff.off('progress', onProgress);
      await ff.deleteFile(input).catch(() => {});
      await ff.deleteFile(output).catch(() => {});
    }
  });
  queue = job.catch(() => {});
  return job;
}
