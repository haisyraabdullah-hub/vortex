// Menyusun urutan adegan: opening lalu tiap berita dengan durasi & kecepatan putarnya.
import { INTRO, OUTRO, TARGET, MAXLEN, MINSPEED, WIPE, CUTP, PHOTO_SECS, MAX_TOTAL, MIN_NEWS, CLOSE_IN } from './config.js';
import { clamp, formatPeriode } from './utils.js';

/**
 * Rencana berita video: TARGET detik, diisi berurutan oleh 1–2 klip mulai dari titik potong masing-masing.
 * normal: kecepatan asli; bila total klip kurang dari TARGET, frame terakhir ditahan.
 * slow  : hanya untuk satu klip pendek — diperlambat (maks. MINSPEED) agar mencapai TARGET.
 * segs: [{ clip, start (detik sumber), len (detik tayang), at (detik dalam berita) }]
 */
export function planVideo(it, target = TARGET) {
  const clips = (it.clips || []).filter(c => c.dur && !c.bad && !c.loading);
  if (clips.length === 1 && it.mode === 'slow') {
    const c = clips[0], avail = c.dur - c.start, rate = clamp(avail / target, MINSPEED, 1);
    return { rate, len: target, segs: [{ clip: c, start: c.start, len: Math.min(avail / rate, target), at: 0 }] };
  }
  const segs = [];
  let at = 0;
  clips.forEach((c, i) => {
    if (at >= target - 0.01) return;
    const len = Math.min(c.dur - c.start, target - at, i === 0 ? firstLen(clips) : Infinity);
    segs.push({ clip: c, start: c.start, len, at });
    at += len;
  });
  return { rate: 1, len: target, segs };
}

/** Batas durasi video 1 pilihan pengguna (hanya berlaku bila ada video 2). */
const firstLen = clips => (clips.length > 1 && clips[0].len > 0 ? clips[0].len : Infinity);

/** Panjang potongan yang dibutuhkan dari klip ke-i (untuk batas slider titik mulai). */
export function neededLen(it, i, target = TARGET) {
  const [a, b] = it.clips || [];
  const cap = b?.dur ? (a?.len > 0 ? a.len : Infinity) : Infinity;
  if (i === 0) return Math.min(a?.dur || 0, target, cap);
  return Math.min(b?.dur || 0, Math.max(0, target - Math.min((a?.dur || 0) - (a?.start || 0), target, cap)));
}

/** Durasi berita foto: PHOTO_SECS per foto, dalam batas TARGET–MAXLEN. */
export const photoLen = count => clamp(count * PHOTO_SECS, TARGET, MAXLEN);

export function buildTimeline(items, { intro, outro, dari, sampai, musicVol = 1, origVol = 0 }, music = null) {
  // batas MAX_TOTAL untuk isi berita saja (opening & penutup tidak dihitung): bila berita terlalu banyak, semua dipersingkat sebanding (min. MIN_NEWS detik)
  const natural = items.map(it => (it.kind === 'photo' ? photoLen(it.images?.length || 2) : TARGET));
  const budget = MAX_TOTAL;
  const sum = natural.reduce((a, b) => a + b, 0);
  const factor = sum > budget ? budget / sum : 1;
  let t = intro ? INTRO : 0;
  const scenes = items.map((it, i) => {
    const target = Math.max(MIN_NEWS, natural[i] * factor);
    const plan = it.kind === 'photo' ? { rate: 1, len: target, segs: [] } : planVideo(it, target);
    const scene = { start: t, len: plan.len, rate: plan.rate, segs: plan.segs, it, data: { ...it.read(), no: i + 1, total: items.length } };
    t += plan.len;
    return scene;
  });
  const squeezed = factor < 1, newsTotal = t - (intro ? INTRO : 0);
  const over = newsTotal > budget + 0.01;
  const maxNews = Math.floor(budget / MIN_NEWS);
  const outroStart = outro ? t : null;
  if (outro) t += OUTRO;
  return { intro, outro, outroStart, scenes, total: t, newsTotal, periode: formatPeriode(dari, sampai), music, musicVol, origVol, squeezed, over, maxNews };
}

/** Waktu mulai sapuan miring: sebelum tiap berita (kecuali berita pertama tanpa opening). */
export function wipeTimes(tl) {
  return tl.scenes.filter((_, i) => i > 0 || tl.intro).map(s => s.start - CUTP * WIPE);
}

/** Waktu mulai transisi lingkaran ke penutup (null bila tanpa penutup). */
export const closingStart = tl => (tl.outro && tl.scenes.length ? tl.outroStart - CLOSE_IN : null);

/** Semua titik efek suara transisi. */
export const transitionTimes = tl => [...wipeTimes(tl), closingStart(tl)].filter(t => t !== null);

export function sceneAt(tl, t) {
  let i = tl.scenes.length - 1;
  while (i > 0 && t < tl.scenes[i].start) i--;
  return tl.scenes[i];
}
