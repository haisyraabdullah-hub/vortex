// Render cepat frame demi frame: WebCodecs H.264 + audio, dikemas jadi MP4.
import { W, H, FPS, PREVIEW_SCALE } from './config.js';
import { canvas, drawFrame, drawMedia, drawPhotos, drawPlaceholder, setScale } from './canvas.js';
import { mixAudio, encodeAudio } from './audio.js';
import { muxMP4 } from './mp4-muxer.js';
import { clamp, sleep } from './utils.js';

export const canRenderFast = () =>
  typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined' && typeof AudioEncoder !== 'undefined';

const TIMESCALE = 90000;
const STALL_MS = 4000; // klip dianggap selesai bila tidak ada frame baru selama ini

async function createVideoEncoder() {
  const base = { width: W, height: H, bitrate: 10e6, framerate: FPS };
  for (const hardwareAcceleration of ['prefer-hardware', 'no-preference']) {
    for (const codec of ['avc1.640028', 'avc1.4d0028', 'avc1.42e028']) {
      const config = { ...base, codec, hardwareAcceleration, avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(config)).supported) return start(config); } catch { /* coba berikutnya */ }
    }
  }
  throw new Error('Browser ini tidak mendukung encoder H.264. Gunakan Chrome/Edge terbaru.');

  function start(config) {
    const samples = [];
    let avcC = null, failure = null;
    const enc = new VideoEncoder({
      output: (chunk, meta) => {
        const data = new Uint8Array(chunk.byteLength);
        chunk.copyTo(data);
        samples.push({ data, key: chunk.type === 'key', pts: Math.round(chunk.timestamp * TIMESCALE / 1e6) });
        if (!avcC && meta?.decoderConfig?.description) avcC = new Uint8Array(meta.decoderConfig.description);
      },
      error: e => { failure = e; },
    });
    enc.configure(config);
    return {
      async encode(frameIndex) {
        if (failure) throw failure;
        const vf = new VideoFrame(canvas, { timestamp: Math.round(frameIndex * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
        enc.encode(vf, { keyFrame: frameIndex % (FPS * 2) === 0 });
        vf.close();
        while (enc.encodeQueueSize > 4) await sleep(1);
      },
      async finish() {
        await enc.flush();
        enc.close();
        if (failure) throw failure;
        return { samples, avcC, timescale: TIMESCALE, frameDur: TIMESCALE / FPS };
      },
    };
  }
}

/**
 * Salin frame video ke kanvas berukuran tampilan video. drawImage(video) selalu menghormati rotasi
 * metadata (video HP), sedangkan createImageBitmap(video) di Chromium lama (Electron) tidak.
 * Tiga kanvas bergantian: frame sebelumnya, frame sekarang, dan frame yang sedang diisi.
 */
function framePool(video) {
  const pool = Array.from({ length: 3 }, () => document.createElement('canvas'));
  let i = 0;
  return () => {
    const c = pool[i++ % pool.length];
    if (c.width !== video.videoWidth || c.height !== video.videoHeight) { c.width = video.videoWidth; c.height = video.videoHeight; }
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
    return c;
  };
}

/**
 * Baca frame video berurutan: putar → tangkap frame lewat requestVideoFrameCallback → jeda.
 * Jauh lebih cepat daripada seek per frame (seek selalu mendekode ulang dari keyframe).
 */
async function* readFrames(video, startAt = 0) {
  const grab = framePool(video);
  video.muted = true;
  video.playbackRate = 1;
  if (Math.abs(video.currentTime - startAt) > 0.01) await new Promise(r => { video.addEventListener('seeked', r, { once: true }); video.currentTime = startAt; });
  try {
    while (true) {
      const mediaTime = await new Promise(resolve => {
        let settled = false;
        const finish = v => { if (!settled) { settled = true; clearTimeout(timer); video.removeEventListener('ended', onEnded); resolve(v); } };
        const onEnded = () => finish(null);
        const timer = setTimeout(() => finish(null), STALL_MS);
        video.addEventListener('ended', onEnded);
        video.requestVideoFrameCallback((_, meta) => { video.pause(); finish(meta.mediaTime); });
        video.play().catch(() => finish(null));
      });
      if (mediaTime === null) return;
      yield { img: grab(), t: mediaTime };
    }
  } finally {
    video.pause();
    video.muted = false;
  }
}

/** Cadangan untuk browser tanpa requestVideoFrameCallback: seek per frame (lambat tapi jalan). */
async function* readFramesBySeeking(video, startAt = 0, srcFps = 30) {
  const grab = framePool(video);
  const last = Math.max(0, Math.floor(video.duration * srcFps) - 1);
  for (let i = Math.floor(startAt * srcFps); i <= last; i++) {
    const t = Math.min(video.duration - 0.001, (i + 0.5) / srcFps);
    await new Promise(r => { video.addEventListener('seeked', r, { once: true }); video.currentTime = t; });
    yield { img: grab(), t: i / srcFps };
  }
}

/** Render frame [from, to) satu adegan: segmen video berurutan; gerak lambat dibaurkan; sisa waktu = frame terakhir ditahan. */
async function renderScene(tl, scene, from, to, emit) {
  if (scene.it.kind === 'photo') { // foto: gambar diam + efek gerak dari drawPhotos
    for (let f = from; f < to; f++) await emit(f, drawPhotos);
    return;
  }
  let f = from, last = null;
  for (const seg of scene.segs) {
    const segEnd = Math.min(to, Math.round((scene.start + seg.at + seg.len) * FPS));
    const video = seg.clip.video;
    const frames = 'requestVideoFrameCallback' in HTMLVideoElement.prototype ? readFrames(video, seg.start) : readFramesBySeeking(video, seg.start);
    let prev = null, cur = null, ended = false;
    try {
      for (; f < segEnd; f++) {
        const srcT = seg.start + Math.max(0, f / FPS - scene.start - seg.at) * scene.rate;
        while (!ended && (!cur || cur.t < srcT)) {
          const next = await frames.next();
          if (next.done) { ended = true; break; }
          prev = cur;
          cur = next.value;
        }
        const blend = prev && cur && cur.t > srcT && cur.t > prev.t ? clamp((srcT - prev.t) / (cur.t - prev.t), 0, 1) : 1;
        const a = prev, c = cur;
        await emit(f, (s, p) => {
          if (!c) return drawPlaceholder('[ VIDEO TIDAK TERBACA ]', '', true);
          if (blend < 1) { drawMedia(a.img, s, p); drawMedia(c.img, s, p, blend); }
          else drawMedia(c.img, s, p);
        });
      }
    } finally {
      await frames.return();
    }
    if (cur) last = cur; // kanvas milik generator ini tetap utuh setelah generator selesai
  }
  for (; f < to; f++) { // video kurang dari durasi berita: frame terakhir ditahan
    const c = last;
    await emit(f, (s, p) => (c ? drawMedia(c.img, s, p) : drawPlaceholder('[ VIDEO BELUM DIPILIH ]')));
  }
}

/**
 * Render seluruh timeline menjadi Blob MP4.
 * onProgress(rasio 0–1, pesan); isCancelled() → true untuk menghentikan.
 */
export async function renderVideo(tl, opts) {
  setScale(1);
  try { return await renderAll(tl, opts); } finally { setScale(PREVIEW_SCALE); }
}

async function renderAll(tl, { onProgress, isCancelled }) {
  const encoder = await createVideoEncoder();
  const audioJob = mixAudio(tl); // dikerjakan bersamaan dengan video
  audioJob.catch(() => {});
  const total = Math.round(tl.total * FPS);
  const started = performance.now();

  const emit = async (f, drawBackground) => {
    if (isCancelled()) throw new Error('Render dihentikan.');
    drawFrame(tl, f / FPS, drawBackground);
    await encoder.encode(f);
    if (f % 10 === 0) {
      const done = (f + 1) / total, secs = (performance.now() - started) / 1000;
      const eta = done > 0.05 ? ` · sisa ±${Math.ceil(secs / done - secs)} dtk` : '';
      onProgress(done * 0.9, `Menyusun frame ${f + 1} / ${total}${eta}`);
      await sleep(0); // beri kesempatan UI memperbarui tampilan
    }
  };

  const newsEnd = tl.outro ? Math.round(tl.outroStart * FPS) : total;
  const bounds = tl.scenes.map((s, i) => [Math.round(s.start * FPS), i + 1 < tl.scenes.length ? Math.round(tl.scenes[i + 1].start * FPS) : newsEnd]);
  for (let f = 0; f < (bounds[0]?.[0] ?? total); f++) await emit(f, () => {}); // opening
  for (let i = 0; i < tl.scenes.length; i++) await renderScene(tl, tl.scenes[i], ...bounds[i], emit);
  for (let f = newsEnd; f < total; f++) await emit(f, () => {}); // penutup

  const video = await encoder.finish();
  onProgress(0.93, 'Menyusun audio…');
  const audio = await encodeAudio(await audioJob);
  onProgress(0.98, 'Mengemas MP4…');
  return muxMP4({ width: W, height: H, video, audio });
}
