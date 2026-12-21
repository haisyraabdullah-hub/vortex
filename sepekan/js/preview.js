// Pemutaran real-time di kanvas: untuk pratinjau, dan cadangan rekam (MediaRecorder) bila WebCodecs tidak ada.
import { FPS, PREVIEW_SCALE } from './config.js';
import { canvas, drawFrame, drawMedia, drawPhotos, drawPlaceholder, setScale } from './canvas.js';
import { scheduleWhoosh, scheduleMusic } from './audio.js';
import { transitionTimes } from './timeline.js';

let ac = null, recordDest = null, monitor = null;
const hooked = new WeakSet();

function audioGraph() {
  if (!ac) {
    ac = new AudioContext();
    recordDest = ac.createMediaStreamDestination();
    monitor = new GainNode(ac);
    monitor.connect(ac.destination);
  }
  return ac;
}

function hook(video) {
  if (hooked.has(video)) return;
  const src = ac.createMediaElementSource(video);
  src.connect(recordDest);
  src.connect(monitor);
  hooked.add(video);
}

/** Latar video untuk pratinjau, termasuk pesan bila video belum ada / tidak terbaca. */
/** Segmen video yang aktif pada progres p (setelah segmen terakhir habis: segmen terakhir, frame ditahan). */
export function segmentAt(scene, p) {
  const local = p * scene.len;
  let seg = scene.segs[0];
  for (const s of scene.segs) if (s.at <= local) seg = s;
  return seg;
}

export function drawLiveBackground(scene, p = 0) {
  const { images, converting, bad, kind } = scene.it;
  if (images?.length) return drawPhotos(scene, p);
  const video = segmentAt(scene, p)?.clip.video;
  if (video?.videoWidth) return drawMedia(video, scene, p);
  if (converting) return drawPlaceholder('[ MENGONVERSI VIDEO… ]', 'HEVC/.MOV sedang diubah ke MP4, mohon tunggu', true);
  if (bad) return drawPlaceholder(kind === 'photo' ? '[ FOTO TIDAK BISA DIBACA ]' : '[ FORMAT VIDEO TIDAK DIDUKUNG ]', kind === 'photo' ? '' : 'Ubah ke MP4 (H.264) lalu pilih ulang', true);
  drawPlaceholder('[ VIDEO / FOTO BELUM DIPILIH ]');
}

const PREROLL = 0.35; // detik

/**
 * Jaga video tetap sejalan dengan jam pratinjau tanpa seek (seek = gambar tersendat): video yang tertinggal
 * diputar sedikit lebih cepat, yang mendahului sedikit lebih lambat. Hanya selisih besar yang di-seek.
 */
function keepInSync(v, seg, t) {
  if (v.ended || v.seeking) return;
  const expected = seg.start + (t - seg.from) * seg.rate;
  if (expected >= (v.duration || Infinity) - 0.05) return; // video habis: frame terakhir ditahan
  const d = v.currentTime - expected;
  let rate = seg.rate;
  if (Math.abs(d) > 0.6) { v.currentTime = expected; return; }
  if (d < -0.05) rate = seg.rate * (d < -0.2 ? 1.15 : 1.06);
  else if (d > 0.05) rate = seg.rate * (d > 0.2 ? 0.87 : 0.95);
  if (Math.abs(v.playbackRate - rate) > 0.001) v.playbackRate = rate;
}

function pickMime() {
  const types = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
  return types.find(t => window.MediaRecorder?.isTypeSupported(t)) || '';
}

/**
 * Putar timeline secara real-time. record=true → kembalikan { blob, ext } hasil MediaRecorder.
 * onTick(t, total) dipanggil tiap frame; isCancelled() → true untuk berhenti.
 */
export async function playTimeline(tl, { record = false, onTick, isCancelled, from = 0 }) {
  setScale(record ? 1 : PREVIEW_SCALE); // rekaman cadangan butuh resolusi penuh
  try { return await play(tl, record, onTick, isCancelled, from); } finally { setScale(PREVIEW_SCALE); }
}

async function play(tl, record, onTick, isCancelled, from = 0) {
  from = Math.max(0, Math.min(from, tl.total - 0.05));
  await audioGraph().resume();
  const segs = tl.scenes.flatMap(s => s.segs.map(seg => ({ ...seg, from: s.start + seg.at, rate: s.rate })));
  for (const seg of segs) {
    const v = seg.clip.video;
    hook(v);
    v.pause();
    // dilanjutkan dari tengah: klip yang sedang berjalan langsung ke posisinya
    v.currentTime = seg.start + (from > seg.from && from < seg.from + seg.len ? (from - seg.from) * seg.rate : 0);
    v.playbackRate = v.defaultPlaybackRate = seg.rate;
    v.preservesPitch = true;
    v.volume = tl.origVol ?? 1;
  }
  monitor.gain.value = record ? 0.6 : 1;

  let recorder = null, chunks = [], mime = '';
  if (record) {
    mime = pickMime();
    const stream = new MediaStream([...canvas.captureStream(FPS).getVideoTracks(), ...recordDest.stream.getAudioTracks()]);
    recorder = new MediaRecorder(stream, { mimeType: mime || undefined, videoBitsPerSecond: 12e6 });
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    recorder.start(500);
  }

  const t0Audio = ac.currentTime + 0.05;
  const whooshes = transitionTimes(tl).filter(w => w + 0.03 >= from).map(w => scheduleWhoosh(ac, [recordDest, monitor], t0Audio + w - from + 0.03));
  const music = scheduleMusic(ac, [recordDest, monitor], tl.music, tl.musicVol, t0Audio - from, tl.total, from);

  const started = new Set(), stopped = new Set(), primed = new Set(), t0 = performance.now() + 50 - from * 1000;
  segs.forEach((seg, i) => { if (from >= seg.from + seg.len) { started.add(i); stopped.add(i); } });
  let lastTick = 0, lastDraw = -1e9;
  await new Promise(done => {
    const loop = now => {
      const t = Math.max(from, (performance.now() - t0) / 1000);
      segs.forEach((seg, i) => {
        const v = seg.clip.video;
        // mulai sedikit lebih awal (tanpa suara) bila ada footage sebelum titik potong: dekoder sudah berjalan saat berita tampil
        if (!started.has(i) && !primed.has(i) && t >= seg.from - PREROLL && seg.start >= PREROLL * seg.rate) {
          primed.add(i);
          v.muted = true;
          v.currentTime = Math.max(0, seg.start - (seg.from - t) * seg.rate);
          v.play().catch(() => {});
        }
        if (t >= seg.from && !started.has(i)) { started.add(i); v.muted = false; if (v.paused) v.play().catch(() => {}); }
        if (t >= seg.from + seg.len && !stopped.has(i)) { stopped.add(i); v.pause(); v.playbackRate = seg.rate; }
        if (started.has(i) && !stopped.has(i)) keepInSync(v, seg, t);
      });
      // pratinjau cukup 30 gambar/detik (sama dengan video): beban menggambar setengahnya di layar 60 Hz → lebih mulus di HP
      if (record || now - lastDraw >= 1000 / 31 || t >= tl.total) {
        lastDraw = now;
        drawFrame(tl, Math.min(t, tl.total - 0.001), drawLiveBackground);
        if (!record) document.dispatchEvent(new CustomEvent('preview-time', { detail: { t, total: tl.total } }));
      }
      if (t - lastTick >= 0.1) { lastTick = t; onTick(t, tl.total); } // perbarui teks status 10×/detik, bukan tiap frame
      if (t < tl.total && !isCancelled()) requestAnimationFrame(loop); else done();
    };
    requestAnimationFrame(loop);
  });
  segs.forEach(seg => { const v = seg.clip.video; v.pause(); v.muted = false; v.playbackRate = v.defaultPlaybackRate = seg.rate; });
  if (!record) document.dispatchEvent(new CustomEvent('preview-stop'));
  for (const src of [music, ...whooshes]) { try { src?.stop(); } catch { /* sudah berhenti */ } }

  if (!recorder) return null;
  await new Promise(r => { recorder.onstop = r; recorder.stop(); });
  const type = (mime || 'video/webm').split(';')[0];
  return { blob: new Blob(chunks, { type }), ext: type.includes('mp4') ? 'mp4' : 'webm' };
}

/** Tampilkan satu frame pada detik t (untuk menggeser garis timeline saat dijeda). */
export function drawAt(tl, t) {
  t = Math.max(0, Math.min(t, tl.total - 0.001));
  setScale(PREVIEW_SCALE);
  const draw = () => drawFrame(tl, t, drawLiveBackground);
  for (const s of tl.scenes) {
    if (t < s.start || t >= s.start + s.len) continue;
    for (const seg of s.segs) {
      const a = s.start + seg.at;
      if (t < a || t >= a + seg.len) continue;
      const v = seg.clip.video;
      if (!v?.videoWidth) continue;
      v.pause();
      const ct = seg.start + (t - a) * s.rate;
      if (Math.abs(v.currentTime - ct) > 0.03) { v.currentTime = ct; v.addEventListener('seeked', draw, { once: true }); }
    }
  }
  draw();
}
