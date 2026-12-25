// Atur posisi & skala foto/video langsung di pratinjau: geser (1 jari/mouse), cubit (2 jari) atau scroll, ketuk 2× untuk reset.
import { state, markDirty } from './state.js';
import { showStill } from './form.js';

const MIN = 30, MAX = 300;

export function initStageEdit(cv, hint) {
  const pointers = new Map();
  let start = null, raf = 0, lastTap = 0, badge = null;
  const it = () => (state.busy ? null : state.still);
  // sasaran pengaturan: foto yang dipilih (berita foto) atau berita itu sendiri (video)
  const photoTf = item => (item.kind === 'photo' && item.imgTf?.length ? item.imgTf[Math.min(item.photoSel, item.imgTf.length - 1)] : null);
  const target = item => photoTf(item) || item;
  const scaleInput = item => item.el.querySelector('.fScale');
  const clampS = v => Math.round(Math.min(MAX, Math.max(MIN, v)));
  const getScale = item => { const tf = photoTf(item); return tf ? Math.round(tf.scale * 100) : Number(scaleInput(item).value); };
  const setScale = (item, v) => {
    const tf = photoTf(item);
    if (tf) { tf.scale = clampS(v) / 100; return; }
    const input = scaleInput(item);
    input.value = clampS(v);
    item.el.querySelector('.scaleVal').textContent = `${input.value}%`;
  };
  const redraw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const item = it(); if (item) showStill(item); }); };
  const show = text => {
    if (!badge) { badge = document.createElement('span'); badge.className = 'stage-badge'; cv.parentElement.appendChild(badge); }
    badge.textContent = text; badge.hidden = false;
    clearTimeout(show.t); show.t = setTimeout(() => { badge.hidden = true; }, 900);
  };
  const info = item => {
    const t = target(item), label = photoTf(item) ? `Foto ${item.photoSel + 1} · ` : '';
    show(`${label}${getScale(item)}% · geser ${Math.round(t.offX * 100)}, ${Math.round(t.offY * 100)}`);
  };
  // pilihan foto (berita foto berisi lebih dari satu foto): tiap foto diatur sendiri
  const pick = document.createElement('div');
  pick.className = 'photo-pick'; pick.hidden = true;
  hint.after(pick);
  pick.addEventListener('click', e => {
    const b = e.target.closest('button'), item = it();
    if (!b || !item) return;
    item.photoSel = Number(b.dataset.i);
    showStill(item);
  });
  const sync = () => {
    const item = it(), on = !!item;
    cv.classList.toggle('editable', on); hint.hidden = !on;
    const n = on && item.kind === 'photo' ? item.imgTf?.length || 0 : 0;
    pick.hidden = n < 2;
    if (n >= 2) pick.innerHTML = '<span>Atur foto:</span>' + Array.from({ length: n }, (_, i) => `<button type="button" data-i="${i}" class="${i === item.photoSel ? 'on' : ''}">Foto ${i + 1}</button>`).join('');
  };
  document.addEventListener('still-changed', sync);

  const frameUnits = () => 1 / cv.clientWidth; // 1 px layar → pecahan lebar bingkai
  const dist = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  const mid = () => { const p = [...pointers.values()]; return { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length }; };
  const begin = item => { const m = mid(), t = target(item); start = { m, offX: t.offX, offY: t.offY, scale: getScale(item), d: pointers.size > 1 ? dist() : 0 }; };

  cv.addEventListener('pointerdown', e => {
    const item = it();
    if (!item) return;
    cv.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    begin(item);
    // ketuk dua kali → kembali ke tengah & 100%
    const now = performance.now();
    if (pointers.size === 1 && now - lastTap < 300) { const t = target(item); t.offX = 0; t.offY = 0; setScale(item, 100); info(item); redraw(); }
    lastTap = now;
  });
  cv.addEventListener('pointermove', e => {
    const item = it();
    if (!item || !pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const m = mid(), u = frameUnits();
    const t = target(item);
    t.offX = Math.max(-1, Math.min(1, start.offX + (m.x - start.m.x) * u));
    t.offY = Math.max(-1, Math.min(1, start.offY + (m.y - start.m.y) * u * (cv.clientWidth / cv.clientHeight)));
    if (pointers.size > 1 && start.d) setScale(item, start.scale * dist() / start.d);
    info(item); redraw();
  });
  const end = e => {
    pointers.delete(e.pointerId);
    markDirty();
    const item = it();
    if (item && pointers.size) begin(item); // sisa jari melanjutkan geseran tanpa melompat
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', e => {
    const item = it();
    if (!item) return;
    e.preventDefault();
    setScale(item, getScale(item) * (e.deltaY < 0 ? 1.06 : 1 / 1.06));
    markDirty();
    info(item); redraw();
  }, { passive: false });
  sync();
}
