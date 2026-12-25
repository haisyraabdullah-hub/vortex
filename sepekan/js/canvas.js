// Semua gambar di kanvas: opening, latar video, overlay berita, dan pita sapuan.
import { W, H, COLOR as C, SOCIAL, WIPE, WIPE_W, ZOOM, PREVIEW_SCALE, CLOSE_IN, PAN_TRAVEL, FIT_RATIO, FIT_CY, FIT_ZOOM } from './config.js';
import { state } from './state.js';
import { ease, fade } from './utils.js';
import { sceneAt, wipeTimes, closingStart } from './timeline.js';
import { drawDesign, setLogos, drawSceneFor, TRANSITION } from './designs.js';

export const canvas = document.getElementById('cv');
const mainCtx = canvas.getContext('2d');
let ctx = mainCtx; // ditukar sementara saat menggambar ke kanvas cache overlay

/** Resolusi kanvas: 1 untuk render, PREVIEW_SCALE untuk pratinjau. Koordinat gambar tetap 1080×1920. */
let curScale = PREVIEW_SCALE;
export function setScale(scale) {
  curScale = scale;
  if (canvas.width !== Math.round(W * scale)) { canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale); }
  mainCtx.setTransform(scale, 0, 0, scale, 0, 0);
}
setScale(PREVIEW_SCALE);


/* ---------- primitif ---------- */
function poly(points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

/** Persegi panjang miring 38° (skewX CSS pada template asli). */


function imageByHeight(img, x, cy, h) {
  if (!img) return 0;
  const w = img.width * h / img.height;
  ctx.drawImage(img, x, cy - h / 2, w, h);
  return w;
}

function icon(parts, x, y, size, color, lineWidth) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  Object.assign(ctx, { strokeStyle: color, fillStyle: color, lineWidth, lineCap: 'round', lineJoin: 'round' });
  for (const p of parts) {
    ctx.beginPath();
    if (p.rect) { ctx.roundRect(...p.rect, p.r); ctx.stroke(); }
    else if (p.circle) { ctx.arc(...p.circle, 0, Math.PI * 2); p.fill ? ctx.fill() : ctx.stroke(); }
    else ctx.stroke(new Path2D(p));
  }
  ctx.restore();
}

/** Pecah teks berwarna-warni menjadi baris selebar maxW. runs: [{text, font, color}] */
function wrapRuns(runs, maxW, spacing = '0px') {
  ctx.letterSpacing = spacing;
  const words = runs.flatMap(r => r.text.split(/\s+/).filter(Boolean).map(t => ({ t, font: r.font, color: r.color })));
  const lines = [];
  let cur = [], width = 0;
  for (const w of words) {
    ctx.font = w.font;
    w.w = ctx.measureText(w.t).width;
    const add = (cur.length ? ctx.measureText(' ').width : 0) + w.w;
    if (cur.length && width + add > maxW) { lines.push(cur); cur = [w]; width = w.w; }
    else { cur.push(w); width += add; }
  }
  if (cur.length) lines.push(cur);
  ctx.letterSpacing = '0px';
  return lines;
}

/**
 * Cari ukuran font terbesar (maks → min, turun 2 px) agar teks muat dalam maxLines baris.
 * Bila tetap tidak muat, izinkan satu baris lagi; terakhir pakai ukuran minimum.
 * runsAt(size) → runs untuk ukuran tersebut.
 */
function fitText(runsAt, maxW, { max, min, maxLines, spacing }) {
  for (const limit of [maxLines, maxLines + 1]) {
    for (let size = max; size >= min; size -= 2) {
      const lines = wrapRuns(runsAt(size), maxW, spacing);
      if (lines.length <= limit) return { lines, size };
    }
  }
  return { lines: wrapRuns(runsAt(min), maxW, spacing), size: min };
}

function drawLines(lines, x, y, lineHeight, spacing = '0px') {
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing;
  lines.forEach((line, i) => {
    let cx = x;
    const cy = y + lineHeight * i + lineHeight / 2;
    line.forEach((w, j) => {
      ctx.font = w.font;
      if (j) cx += ctx.measureText(' ').width;
      ctx.fillStyle = w.color;
      ctx.fillText(w.t, cx, cy);
      cx += w.w;
    });
  });
  ctx.letterSpacing = '0px';
}

/* ---------- layer ---------- */
/* ---------- overlay berita: digambar oleh desain pilihan (js/designs.js) ---------- */
const choiceKey = () => `${state.design.design}/${state.design.header}/${state.design.noKet ? 0 : 1}/${state.design.jSc || 100}/${state.design.kSc || 100}`;
/** Header + panel (bagian yang bisa di-cache). */
function drawOverlayFront(n, alpha, dy, part = 'front') {
  if (alpha <= 0) return;
  setLogos(state.logos);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(0, dy);
  drawDesign(ctx, n, state.design, part);
  ctx.restore();
}
/** Lapisan yang harus mengikuti latar tiap frame (kaca buram); kosong untuk desain tanpa kaca. */
function drawOverlayBack(n, alpha, dy) {
  if (alpha <= 0) return;
  mainCtx.save();
  mainCtx.globalAlpha = alpha;
  mainCtx.translate(0, dy);
  drawDesign(mainCtx, n, state.design, 'back');
  mainCtx.restore();
}




/**
 * Transisi ke penutup: lingkaran dengan cincin biru membesar dari titik logo dan langsung
 * memperlihatkan penutup yang sudah beranimasi (tanpa jeda layar kosong). u = detik sejak transisi mulai.
 */
function drawClosing(u) {
  const cx = W / 2, cy = 700, R = Math.hypot(W / 2, H - cy) + 60; // cukup menutup sudut terjauh
  const r = R * smooth(Math.min(1, u / CLOSE_IN));
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  setLogos(state.logos);
  drawSceneFor(ctx, state.design, 'outro', u);
  ctx.restore();
  ctx.save();
  const [ringA, ringB] = TRANSITION.ring;
  ctx.lineWidth = 22; ctx.strokeStyle = ringA;
  ctx.beginPath(); ctx.arc(cx, cy, r + 11, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = ringB; ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.arc(cx, cy, r + 36, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawWipe(x) {
  const SK = 620;
  const [edge, mid, body] = TRANSITION.wipe;
  for (const [a, b, color] of [[0, 110, edge], [150, 450, mid], [450, 3900, body], [3900, 4080, mid], [4120, 4200, edge]])
    poly([[x + a + SK, 0], [x + b + SK, 0], [x + b, H], [x + a, H]], color);
}

/* ---------- latar video / foto ---------- */
const smooth = p => p * p * (3 - 2 * p); // ease-in-out
const blurCanvas = document.createElement('canvas');
blurCanvas.width = 54; blurCanvas.height = 96;

const photoBlur = new WeakMap(); // foto → latar blur yang sudah jadi (sekali hitung, dipakai di semua frame)
const cover = (c2d, src, w0, h0, w, h, bleed = 0) => {
  const s = Math.max((w + bleed * 2) / w0, (h + bleed * 2) / h0);
  c2d.drawImage(src, (w - w0 * s) / 2, (h - h0 * s) / 2, w0 * s, h0 * s);
};

/** Latar blur halus untuk foto diam. */
function blurredPhoto(src, w0, h0) {
  let c = photoBlur.get(src);
  if (c) return c;
  const small = Object.assign(document.createElement('canvas'), { width: 135, height: 240 });
  const sc = small.getContext('2d');
  sc.imageSmoothingQuality = 'high';
  cover(sc, src, w0, h0, 135, 240);
  c = Object.assign(document.createElement('canvas'), { width: 270, height: 480 });
  const cc = c.getContext('2d');
  cc.filter = 'blur(9px)';
  cover(cc, small, 135, 240, 270, 480, 24); // dilebihkan agar tepi tidak menggelap
  photoBlur.set(src, c);
  return c;
}

/** Latar buram dari sumber yang sama, hanya di luar kotak media (x, y, w, h). */
function drawBlurredFill(src, w0, h0, still, x, y, w, h) {
  let bg = blurCanvas;
  if (still) bg = blurredPhoto(src, w0, h0);
  else cover(blurCanvas.getContext('2d'), src, w0, h0, 54, 96);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(x, y, w, h); ctx.clip('evenodd');
  ctx.imageSmoothingQuality = 'high';
  if (still) ctx.drawImage(bg, 0, 0, W, H);
  else ctx.drawImage(bg, -40, -40, W + 80, H + 80); // diperbesar dari 54×96 → buram alami
  ctx.fillStyle = 'rgba(11,26,48,.35)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Foto ini ditampilkan utuh dengan latar blur? fit: 'auto' (foto mendatar saja), 'fit' (selalu), 'fill' (tidak pernah). */
const isFitted = (fit, w0, h0) => fit === 'fit' || (fit !== 'fill' && w0 / h0 > FIT_RATIO);

/**
 * Gambar video/foto adegan pada progres p (0–1).
 * Skala & geseran posisi dari pengguna; video: zoom pelan; foto: efek zoom in / geser / diam.
 */
export function drawMedia(src, scene, p, alpha = 1, panDir = 1, idx = -1) {
  const d = scene.data, tf = idx >= 0 ? d.tfs?.[idx] : null; // foto: pengaturan masing-masing foto
  const { effect = 'zoom' } = d;
  const scale = (d.scale ?? 1) * (tf ? tf.scale : 1), offX = tf ? tf.offX : d.offX || 0, offY = tf ? tf.offY : d.offY || 0;
  const w0 = src.videoWidth || src.width, h0 = src.videoHeight || src.height;
  if (!w0 || !h0) return;
  const photo = scene.it.kind === 'photo', fitted = photo && isFitted(d.fit, w0, h0);
  let z = scale, pan = 0;
  if (!photo) z *= 1 + ZOOM * p;
  else if (effect === 'zoom') z *= 1 + (fitted ? FIT_ZOOM : 0.15) * smooth(p);
  else if (effect === 'pan') { z *= fitted ? 1 + FIT_ZOOM : 1.1; pan = (1 - 2 * p) * panDir; } // geser pelan & rata kanan → kiri (atau sebaliknya)
  const s = (fitted ? Math.min(W / w0, H / h0) : Math.max(W / w0, H / h0)) * z, w = w0 * s, h = h0 * s;
  const cy = fitted && h < H * 0.62 ? FIT_CY : H / 2;
  // geseran dibatasi PAN_TRAVEL px di sekitar tengah foto (bukan ujung ke ujung) agar nyaman di mata
  const x = (W - w) / 2 + pan * Math.min(Math.max(0, (w - W) / 2), PAN_TRAVEL / 2) + offX * W, y = cy - h / 2 + offY * H;
  ctx.save();
  ctx.globalAlpha = alpha;
  // ada celah → isi latar buram (ikut memudar saat foto berganti, supaya latar tidak meloncat)
  if ((alpha === 1 || photo) && (x > 0.5 || y > 0.5 || x + w < W - 0.5 || y + h < H - 0.5)) drawBlurredFill(src, w0, h0, photo, x, y, w, h);
  ctx.drawImage(src, x, y, w, h);
  ctx.restore();
}

export function drawPlaceholder(title, subtitle = '', warn = false) {
  ctx.fillStyle = '#1C2633';
  ctx.fillRect(0, 0, W, H);
  Object.assign(ctx, { textAlign: 'center', textBaseline: 'middle' });
  ctx.fillStyle = warn ? 'rgba(255,210,160,.85)' : 'rgba(255,255,255,.55)';
  ctx.font = '600 30px Inter';
  ctx.fillText(title, W / 2, 780);
  if (subtitle) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.font = '500 24px Inter'; ctx.fillText(subtitle, W / 2, 830); }
  ctx.textAlign = 'left';
}

/** Berita foto: tiap foto mendapat jatah waktu sama, berganti dengan crossfade; arah geser bergantian. */
export function drawPhotos(scene, p) {
  const imgs = scene.it.images || [];
  const n = imgs.length;
  if (!n) return;
  const t = p * scene.len, seg = scene.len / n, xf = Math.min(0.6, seg / 3);
  const i = Math.min(n - 1, Math.floor(t / seg));
  const motion = k => Math.min(1, Math.max(0, (t - k * seg + xf) / (seg + xf))); // gerak mulai saat foto mulai muncul
  drawMedia(imgs[i], scene, motion(i), 1, i % 2 ? -1 : 1, i);
  const fadeIn = (t - ((i + 1) * seg - xf)) / xf;
  if (i + 1 < n && fadeIn > 0) drawMedia(imgs[i + 1], scene, motion(i + 1), Math.min(1, fadeIn), (i + 1) % 2 ? -1 : 1, i + 1);
}

/* ---------- komposisi satu frame ---------- */
const overlayCache = new WeakMap(); // scene → kanvas overlay yang sudah jadi

function settledOverlay(scene) {
  // cache seukuran kanvas saat ini (pratinjau 540×960, render 1080×1920): hemat memori & cepat digambar di HP
  const key = `${choiceKey()}@${curScale}`;
  let c = overlayCache.get(scene);
  if (!c || c.key !== key) {
    c = document.createElement('canvas');
    c.width = Math.round(W * curScale); c.height = Math.round(H * curScale); c.key = key;
    ctx = c.getContext('2d');
    ctx.setTransform(curScale, 0, 0, curScale, 0, 0);
    try { drawOverlayFront(scene.data, 1, 0); } finally { ctx = mainCtx; }
    overlayCache.set(scene, c);
  }
  return c;
}

/**
 * Gambar frame pada waktu t.
 * drawBackground(scene, p) menggambar latar adegan aktif pada progres p 0–1 (pratinjau: elemen video; render: salinan frame).
 */
export function drawFrame(tl, t, drawBackground) {
  ctx.clearRect(0, 0, W, H);
  const firstStart = tl.scenes.length ? tl.scenes[0].start : tl.total;
  if (tl.intro && t < firstStart) {
    setLogos(state.logos);
    drawSceneFor(ctx, state.design, 'intro', t, tl.periode);
  } else if (tl.outro && t >= tl.outroStart) {
    setLogos(state.logos);
    drawSceneFor(ctx, state.design, 'outro', t - (closingStart(tl) ?? tl.outroStart)); // animasi penutup dimulai sejak lingkaran membuka
  } else {
    const s = sceneAt(tl, t);
    drawBackground(s, Math.min(1, (t - s.start) / s.len));
    // overlay statis setelah animasi masuk selesai → pakai versi cache; kaca buram selalu digambar langsung dari latar
    if (t >= s.start + 0.8 && t >= firstStart + 0.4) { drawOverlayBack(s.data, 1, 0); ctx.drawImage(settledOverlay(s), 0, 0, W, H); }
    else {
      // header tampil sejak berita pertama; panel tiap berita memudar masuk sambil naik
      const a = fade(t, s.start + 0.2, 0.45), dy = 110 * ease(t, s.start + 0.2, 0.6);
      drawOverlayFront(s.data, fade(t, firstStart, 0.4), 0, 'header');
      drawOverlayBack(s.data, a, dy);
      drawOverlayFront(s.data, a, dy, 'panel');
    }
  }
  for (const t0 of wipeTimes(tl)) if (t >= t0 && t <= t0 + WIPE) drawWipe(W - (W + WIPE_W) * (t - t0) / WIPE);
  const c0 = closingStart(tl);
  if (c0 !== null && t >= c0 && t < tl.outroStart) drawClosing(t - c0);
}
