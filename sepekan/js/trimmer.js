// Pemotong video bergaya filmstrip: deretan thumbnail + kotak potongan yang bisa digeser.
const THUMBS = 10;          // jumlah frame contoh di sepanjang video
const THUMB_W = 108, THUMB_H = 192;

/** Ambil THUMBS frame contoh dari klip (elemen video terpisah agar pratinjau tidak terganggu). */
export function makeThumbs(clip, onReady) {
  if (clip.thumbs || clip.thumbsLoading) return;
  clip.thumbsLoading = true;
  const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, preload: 'auto', src: clip.url });
  const frames = [];
  const seek = t => new Promise(r => { v.addEventListener('seeked', r, { once: true }); v.currentTime = t; });
  v.addEventListener('loadeddata', async () => {
    try {
      for (let i = 0; i < THUMBS; i++) {
        await seek(Math.min(v.duration - 0.05, (i + 0.5) / THUMBS * v.duration));
        const c = document.createElement('canvas');
        c.width = THUMB_W; c.height = THUMB_H;
        const s = Math.max(THUMB_W / v.videoWidth, THUMB_H / v.videoHeight);
        c.getContext('2d').drawImage(v, (THUMB_W - v.videoWidth * s) / 2, (THUMB_H - v.videoHeight * s) / 2, v.videoWidth * s, v.videoHeight * s);
        frames.push(c);
        if (clip.token === -1) return; // klip sudah diganti/dihapus
      }
      clip.thumbs = frames;
      onReady();
    } catch (e) {
      console.warn('Thumbnail gagal dibuat', e);
    } finally {
      clip.thumbsLoading = false;
      v.removeAttribute('src');
      v.load();
    }
  }, { once: true });
}

/** Gambar thumbnail ke kanvas pita sesuai ukuran tampil (tiap slot di-crop agar tidak gepeng). */
export function drawStrip(canvas, thumbs) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1C2633';
  ctx.fillRect(0, 0, w, h);
  if (!thumbs?.length) return;
  const slot = w / thumbs.length;
  thumbs.forEach((t, i) => {
    const s = Math.max(slot / t.width, h / t.height), sw = slot / s, sh = h / s;
    ctx.drawImage(t, (t.width - sw) / 2, (t.height - sh) / 2, sw, sh, i * slot, 0, Math.ceil(slot), h);
  });
  ctx.fillStyle = 'rgba(0,0,0,.25)'; // garis pemisah antar-frame
  for (let i = 1; i < thumbs.length; i++) ctx.fillRect(Math.round(i * slot), 0, Math.max(1, dpr), h);
}

/** Letakkan kotak potongan & bayangan sesuai titik mulai dan panjang potongan. */
export function placeWindow(strip, { start, need, dur }) {
  const left = (start / dur) * 100, width = (need / dur) * 100;
  strip.querySelector('.win').style.cssText = `left:${left}%;width:${width}%`;
  strip.querySelector('.shade.l').style.width = `${left}%`;
  strip.querySelector('.shade.r').style.left = `${left + width}%`;
  strip.querySelector('.win-len').textContent = `${need.toFixed(1)}s`;
  strip.setAttribute('aria-valuemax', String(Math.max(0, dur - need).toFixed(1)));
  strip.setAttribute('aria-valuenow', start.toFixed(1));
  strip.setAttribute('aria-valuetext', `mulai detik ${start.toFixed(1)}`);
}

/**
 * Interaksi pita: geser kotak, ketuk untuk memindahkan, atau panah kiri/kanan.
 * get() → { start, need, dur } terkini; set(start) dipanggil dengan titik mulai baru.
 */
export function bindStrip(strip, get, set) {
  let grab = null; // selisih posisi pointer terhadap awal kotak (detik)
  const timeAt = e => { const r = strip.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * get().dur; };
  const clampStart = s => { const { need, dur } = get(); return Math.min(Math.max(0, s), Math.max(0, dur - need)); };
  strip.addEventListener('pointerdown', e => {
    const { start, need } = get(), t = timeAt(e);
    grab = t >= start && t <= start + need ? t - start : need / 2; // di luar kotak: kotak dipusatkan ke titik ketuk
    strip.setPointerCapture(e.pointerId);
    strip.classList.add('dragging');
    set(clampStart(t - grab));
  });
  strip.addEventListener('pointermove', e => { if (grab !== null) set(clampStart(timeAt(e) - grab)); });
  const end = () => { grab = null; strip.classList.remove('dragging'); };
  strip.addEventListener('pointerup', end);
  strip.addEventListener('pointercancel', end);
  strip.addEventListener('keydown', e => {
    const step = e.shiftKey ? 1 : 0.1;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      set(clampStart(get().start + (e.key === 'ArrowRight' ? step : -step)));
    }
  });
}
