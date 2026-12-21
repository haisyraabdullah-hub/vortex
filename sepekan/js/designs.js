// Semua desain overlay berita (header + panel bawah). Dipakai bersama oleh aplikasi utama (canvas.js)
// dan halaman uji coba (uji-desain/). Gambar ke kanvas 1080×1920 lewat ctx yang diikat oleh drawDesign().
import { COLOR as C, SOCIAL } from './config.js';
import { ease, fade } from './utils.js';

const W = 1080, H = 1920;
const ICON = {
  cal: [{ rect: [3, 5, 18, 16], r: 2.5 }, 'M16 3v4M8 3v4M3 10h18M8 14h2M12 14h2M8 17h2M12 17h2'],
  ig: [{ rect: [3, 3, 18, 18], r: 5 }, { circle: [12, 12, 4] }, { circle: [17.5, 6.5, 0.8], fill: true }],
  tt: ['M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5', 'M14 3c.4 2.8 2.2 4.5 5 4.8'],
  web: [{ circle: [12, 12, 9] }, 'M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z'],
  pin: ['M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z', { circle: [12, 9.5, 2.5] }],
};
let logos = {};
let ctx;
/** Logo yang dipakai: objek { kunci: gambar } (dari state aplikasi atau dimuat halaman uji). */
export const setLogos = l => { logos = l; };

/* ---------- primitif ---------- */
function poly(pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}
function skewRect(x, y, w, h, color) {
  const s = Math.tan(38 * Math.PI / 180) * h / 2;
  poly([[x + s, y], [x + w + s, y], [x + w - s, y + h], [x - s, y + h]], color);
}
function icon(parts, x, y, size, color, lw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  Object.assign(ctx, { strokeStyle: color, fillStyle: color, lineWidth: lw, lineCap: 'round', lineJoin: 'round' });
  for (const p of parts) {
    ctx.beginPath();
    if (p.rect) { ctx.roundRect(...p.rect, p.r); ctx.stroke(); }
    else if (p.circle) { ctx.arc(...p.circle, 0, Math.PI * 2); p.fill ? ctx.fill() : ctx.stroke(); }
    else ctx.stroke(new Path2D(p));
  }
  ctx.restore();
}
function imageByHeight(img, x, cy, h) {
  if (!img) return 0;
  const w = img.width * h / img.height;
  ctx.drawImage(img, x, cy - h / 2, w, h);
  return w;
}
/** Pecah teks berwarna menjadi baris selebar maxW. runs: [{text, font, color}] */
function wrap(runs, maxW, spacing = '0px') {
  ctx.letterSpacing = spacing;
  const words = runs.flatMap(r => r.text.split(/\s+/).filter(Boolean).map(t => ({ t, font: r.font, color: r.color })));
  const lines = [[]];
  let lw = 0;
  for (const w of words) {
    ctx.font = w.font;
    w.w = ctx.measureText(w.t).width;
    const sp = ctx.measureText(' ').width;
    if (lines.at(-1).length && lw + sp + w.w > maxW) { lines.push([]); lw = 0; }
    lw += (lines.at(-1).length ? sp : 0) + w.w;
    lines.at(-1).push(w);
  }
  ctx.letterSpacing = '0px';
  return lines.filter(l => l.length);
}
function drawLines(lines, x, y, lh, spacing = '0px') {
  ctx.textBaseline = 'middle';
  ctx.letterSpacing = spacing;
  lines.forEach((line, i) => {
    let cx = x;
    line.forEach((w, j) => {
      ctx.font = w.font;
      if (j) cx += ctx.measureText(' ').width;
      ctx.fillStyle = w.color;
      ctx.fillText(w.t, cx, y + lh * i + lh / 2);
      cx += w.w;
    });
  });
  ctx.letterSpacing = '0px';
}
let JS = 1, KS = 1; // skala huruf judul & keterangan pilihan pengguna (drawDesign, choice.jSc / choice.kSc dalam %)
const titleRuns = (n, c1, c2, size = 50) => [
  { text: n.navy.toUpperCase(), font: `900 ${size * JS}px Montserrat`, color: c1 },
  { text: n.biru.toUpperCase(), font: `900 ${size * JS}px Montserrat`, color: c2 },
];

/* ---------- bantuan ---------- */
function shadowed(fn, blur = 30, y = 8, a = 0.28) {
  ctx.save();
  Object.assign(ctx, { shadowColor: `rgba(6,14,32,${a})`, shadowBlur: blur, shadowOffsetY: y });
  fn();
  ctx.restore();
}
function logoRow(x, cy, h, gap = 22, divColor = '#B8C6DA') {
  const small = Math.round(h * 0.73), div = xx => { ctx.fillStyle = divColor; ctx.fillRect(xx, cy - h * 0.36, 2, h * 0.72); return 2 + gap; };
  x += imageByHeight(logos.kalsel, x, cy, h) + gap;
  x += imageByHeight(logos.lencana, x, cy, h) + gap;
  x += div(x);
  x += imageByHeight(logos.berakhlak, x, cy, small) + gap;
  x += div(x);
  x += imageByHeight(logos.geopark, x, cy, h) + gap;
  x += imageByHeight(logos.bekerja_bulat, x, cy, h);
  return x;
}
function logoRowWidth(h, gap = 22) {
  const w = (img, hh) => (img ? img.width * hh / img.height : 0), small = Math.round(h * 0.73);
  return w(logos.kalsel, h) + w(logos.lencana, h) + w(logos.berakhlak, small) + w(logos.geopark, h) + w(logos.bekerja_bulat, h) + gap * 6 + 4;
}
function topFade(h, a = 0.95) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, `rgba(255,255,255,${a})`);
  g.addColorStop(0.55, `rgba(255,255,255,${a * 0.8})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, h);
}
function label(text, x, y, color, size = 24, track = 6, weight = 700) {
  ctx.font = `${weight} ${size}px Montserrat`; ctx.letterSpacing = `${track}px`;
  Object.assign(ctx, { fillStyle: color, textBaseline: 'middle' });
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  ctx.letterSpacing = '0px';
  return w;
}
function socials(top, h, { text, iconColor, chip = null, size = 19 }) {
  ctx.font = `600 ${size}px Inter`;
  const widths = SOCIAL.map(([, l]) => 46 + ctx.measureText(l).width);
  const gap = (992 - widths.reduce((a, b) => a + b, 0)) / (SOCIAL.length - 1);
  let fx = 44;
  const cy = top + h / 2;
  SOCIAL.forEach(([k, l], i) => {
    if (chip) { ctx.fillStyle = chip; ctx.beginPath(); ctx.arc(fx + 17, cy, 19, 0, Math.PI * 2); ctx.fill(); }
    icon(ICON[k], fx + 5, cy - 12, 24, iconColor, 1.8);
    Object.assign(ctx, { fillStyle: text, font: `600 ${size}px Inter`, textBaseline: 'middle' });
    ctx.fillText(l, fx + 46, cy + 1);
    fx += widths[i] + gap;
  });
}
/** Efek kaca buram murah: latar di area (x,y,w,h) diperkecil 1/6 lalu diperbesar dengan blur kecil. */
const frostSmall = document.createElement('canvas');
let frostCtx = null;
function frost(x, y, w, h, r) {
  const m = ctx.getTransform(), D = 6;
  const sx = x * m.a + m.e, sy = y * m.d + m.f, sw = w * m.a, sh = h * m.d;
  const fw = Math.max(1, Math.round(sw / D)), fh = Math.max(1, Math.round(sh / D));
  // ukuran kanvas kecil hanya diubah bila berbeda (mengubah width/height tiap frame = alokasi ulang, berat di HP)
  if (frostSmall.width !== fw || frostSmall.height !== fh) { frostSmall.width = fw; frostSmall.height = fh; frostCtx = null; }
  frostCtx ||= frostSmall.getContext('2d');
  frostCtx.drawImage(ctx.canvas, sx, sy, sw, sh, 0, 0, fw, fh);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip();
  ctx.filter = 'blur(4px)';
  ctx.drawImage(frostSmall, x - 8, y - 8, w + 16, h + 16);
  ctx.restore();
}
const serifTitle = (n, c1, c2, size) => [
  { text: n.navy.toUpperCase(), font: `600 ${size}px "Crimson Text"`, color: c1 },
  { text: n.biru.toUpperCase(), font: `600 ${size}px "Crimson Text"`, color: c2 },
];

/* ---------- palet dari gambar contoh pengguna ---------- */
// abu terang (blok judul) · arang (teks judul) · biru cerah (pita keterangan) · biru tua (aksen/footer) · hitam kebiruan (latar)
const PAPER = '#EAEAEA', CHAR = '#1F2229', BRIGHT = '#5FA6FE', BRIGHT_D = '#4B93E5', DEEP = '#064CAB', DARK = '#0B0E16';
const NAVY = CHAR, SKY = BRIGHT, SKY_D = DEEP, SKY_LT = PAPER;
const textShadow = fn => shadowed(fn, 6, 2, 0.35);

/* ---------- header pilihan pengguna ---------- */
/** H1: logo di kiri, tanggal besar bergaya majalah di kanan. */
function headerSide(n) {
  topFade(320);
  logoRow(54, 96, 72, 18);
  const [hari, rest] = n.tanggal.split(', ');
  const [tgl, ...bt] = (rest || '').split(' ');
  Object.assign(ctx, { textAlign: 'right', textBaseline: 'alphabetic', fillStyle: NAVY, font: '600 92px "Crimson Text"' });
  ctx.fillText(tgl || '', 1026, 132);
  const dw = ctx.measureText(tgl || '').width;
  ctx.fillStyle = SKY_D; ctx.fillRect(1026 - dw - 22, 60, 2, 84);
  ctx.font = '700 20px Montserrat'; ctx.letterSpacing = '4px';
  ctx.fillStyle = SKY_D; ctx.fillText(hari.toUpperCase(), 1026 - dw - 40, 92);
  ctx.fillStyle = NAVY; ctx.fillText(bt.join(' ').toUpperCase(), 1026 - dw - 40, 124);
  ctx.letterSpacing = '0px'; ctx.textAlign = 'left';
}
/** H2: logo di tengah, tanggal dalam pil navy di tengah. */
/** H2: logo di tengah saja; tanggal pindah ke panel bawah (lihat dateAfter). */
function headerCenter() {
  topFade(260);
  const lw = logoRowWidth(84, 20);
  logoRow((W - lw) / 2, 100, 84, 20);
}
/** Tanggal di baris kota (hanya bila header tidak menampilkan tanggal): ikon kalender + teks, setelah pemisah. */
let dateInPanel = false;
function dateAfter(x, y, text, color, sepColor, size = 22) {
  if (!dateInPanel) return;
  ctx.fillStyle = sepColor; ctx.fillRect(x + 18, y - 14, 2, 28);
  icon(ICON.cal, x + 38, y - 13, 26, color, 2);
  ctx.font = `700 ${size}px Montserrat`; ctx.letterSpacing = '2px';
  Object.assign(ctx, { fillStyle: color, textBaseline: 'middle' });
  ctx.fillText(text.toUpperCase(), x + 74, y + 1);
  ctx.letterSpacing = '0px';
}
export const HEADERS = { side: headerSide, center: headerCenter };

/* ---------- panel bawah (3 pilihan) ---------- */
/** 1 · Navy Langit: video memudar ke navy, judul putih + biru muda, garis biru muda tipis. */
function panelNavy(n) {
  const head = wrap(titleRuns(n, '#fff', SKY, 52), 950, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${28 * KS}px Montserrat`, color: 'rgba(255,255,255,.9)' }], 950, '0.8px');
  const hLH = 58 * JS, lLH = 44 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const leadT = 1764 - 34 - lH, ruleY = leadT - 32, headT = ruleY - 30 - hH, kotaY = headT - 42;
  const g = ctx.createLinearGradient(0, kotaY - 420, 0, 1920);
  g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(0.35, 'rgba(11,14,22,.8)'); g.addColorStop(0.6, 'rgba(11,14,22,.95)'); g.addColorStop(1, DARK);
  ctx.fillStyle = g; ctx.fillRect(0, kotaY - 420, W, 1920 - kotaY + 420);
  ctx.fillStyle = SKY; ctx.fillRect(60, kotaY - 2, 46, 4);
  const k1 = label(n.kota.toUpperCase(), 122, kotaY, SKY, 24, 7, 800);
  dateAfter(122 + k1, kotaY, n.tanggal, 'rgba(255,255,255,.85)', 'rgba(255,255,255,.35)');
  drawLines(head, 58, headT, hLH, '-0.6px');
  ctx.fillStyle = 'rgba(95,166,254,.55)'; ctx.fillRect(60, ruleY, 960, 2);
  drawLines(lead, 60, leadT, lLH, '0.8px');
  ctx.fillStyle = BRIGHT; ctx.fillRect(0, 1784, W, 4);
  ctx.fillStyle = DEEP; ctx.fillRect(0, 1788, W, 132);
  socials(1788, 132, { text: '#fff', iconColor: '#fff' });
}

/** 2 · Pita Langit: judul navy di panel putih, keterangan navy di pita biru muda, footer navy. */
function panelSky(n) {
  const head = wrap(titleRuns(n, NAVY, SKY_D, 52), 950, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `italic 600 ${28 * KS}px Montserrat`, color: '#fff' }], 950, '0.6px');
  const hLH = 58 * JS, lLH = 44 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const capT = 1800 - (lH + 60), headT = capT - (hH + 64), kotaY = headT - 8, top = kotaY - 52;
  const g = ctx.createLinearGradient(0, top - 220, 0, top + 30);
  g.addColorStop(0, 'rgba(234,234,234,0)'); g.addColorStop(1, PAPER);
  ctx.fillStyle = g; ctx.fillRect(0, top - 220, W, 250);
  ctx.fillStyle = PAPER; ctx.fillRect(0, top + 30, W, capT - top - 30);
  // label kota: pil biru muda
  ctx.font = '800 22px Montserrat'; ctx.letterSpacing = '5px';
  const kota = n.kota.toUpperCase(), kw = ctx.measureText(kota).width + 70;
  ctx.fillStyle = DEEP; ctx.beginPath(); ctx.roundRect(60, kotaY - 24, kw, 46, 23); ctx.fill();
  icon(ICON.pin, 74, kotaY - 13, 24, '#fff', 2.3);
  Object.assign(ctx, { fillStyle: '#fff', textBaseline: 'middle' });
  ctx.fillText(kota, 106, kotaY + 1);
  ctx.letterSpacing = '0px';
  dateAfter(60 + kw, kotaY, n.tanggal, CHAR, 'rgba(31,34,41,.25)');
  drawLines(head, 58, headT + 30, hLH, '-0.6px');
  // pita keterangan biru muda dengan gradasi halus
  const gb = ctx.createLinearGradient(0, capT, W, 1800);
  gb.addColorStop(0, BRIGHT); gb.addColorStop(1, BRIGHT_D);
  ctx.fillStyle = gb; ctx.fillRect(0, capT, W, 1800 - capT);
  ctx.fillStyle = DEEP; ctx.fillRect(0, capT - 8, W, 8);
  textShadow(() => drawLines(lead, 60, capT + 30, lLH, '0.6px'));
  ctx.fillStyle = DARK; ctx.fillRect(0, 1800, W, 120);
  socials(1800, 120, { text: '#fff', iconColor: BRIGHT });
}

/** 3 · Kaca Langit: kartu kaca buram, garis biru muda di kiri, label kota & aksen biru muda. */
/** Bayangan kartu hanya di luar bentuknya (kaca di dalam tetap terang). */
function outerShadow(x, y, w, h, r, blur = 50, oy = 18, a = 0.35) {
  ctx.save();
  ctx.beginPath(); ctx.rect(-W, -H, W * 3, H * 3); ctx.roundRect(x, y, w, h, r); ctx.clip('evenodd');
  Object.assign(ctx, { shadowColor: `rgba(6,14,32,${a})`, shadowBlur: blur, shadowOffsetY: oy, fillStyle: '#000' });
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.restore();
}

/* Desain berkaca dipisah dua bagian: 'back' (gradasi + kaca buram, harus digambar langsung di atas video tiap frame)
   dan 'front' (kartu & teks, boleh di-cache). 'all' = keduanya. */
function panelGlass(n, part = 'all') {
  const X = 40, CW = W - 80, P = 48;
  const head = wrap(titleRuns(n, NAVY, SKY_D, 48), CW - P * 2 - 10, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${27 * KS}px Montserrat`, color: '#3A3F4A' }], CW - P * 2 - 10, '0.6px');
  const hLH = 54 * JS, lLH = 42 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const CH = P + 30 + 22 + hH + 26 + 2 + 24 + lH + P - 4, CB = 1800 - 32, CT = CB - CH;
  const g = ctx.createLinearGradient(0, CT - 260, 0, 1800);
  if (part !== 'front') {
    g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(1, 'rgba(11,14,22,.55)');
    ctx.fillStyle = g; ctx.fillRect(0, CT - 260, W, 1800 - CT + 260);
    frost(X, CT, CW, CH, 34);
  }
  if (part === 'back') return;
  outerShadow(X, CT, CW, CH, 34);
  ctx.fillStyle = 'rgba(234,234,234,.86)'; ctx.beginPath(); ctx.roundRect(X, CT, CW, CH, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(X, CT, CW, CH, 34); ctx.clip();
  const gs = ctx.createLinearGradient(0, CT, 0, CB); gs.addColorStop(0, BRIGHT); gs.addColorStop(1, DEEP);
  ctx.fillStyle = gs; ctx.fillRect(X, CT, 12, CH);
  ctx.restore();
  const tx = X + P + 10;
  let y = CT + P + 15;
  ctx.fillStyle = SKY; ctx.beginPath(); ctx.arc(tx + 6, y, 7, 0, Math.PI * 2); ctx.fill();
  const k3 = label(n.kota.toUpperCase(), tx + 26, y + 1, SKY_D, 23, 5, 800);
  dateAfter(tx + 26 + k3, y + 1, n.tanggal, '#4A505C', 'rgba(31,34,41,.2)');
  y += 15 + 22;
  drawLines(head, tx, y, hLH, '-0.6px');
  y += hH + 26;
  ctx.fillStyle = SKY; ctx.fillRect(tx, y, 90, 2);
  ctx.fillStyle = 'rgba(10,37,80,.12)'; ctx.fillRect(tx + 90, y, CW - P * 2 - 100, 2);
  y += 2 + 24;
  drawLines(lead, tx, y, lLH, '0.6px');
  ctx.fillStyle = DEEP; ctx.fillRect(0, 1800, W, 120);
  socials(1800, 120, { text: '#fff', iconColor: '#fff' });
}

/** Baris meta kota · tanggal yang selalu tampil (untuk panel baru); tanggal hanya bila header tidak menampilkannya. */
function meta(x, y, n, { kota, date, sep, size = 23, align = 'left' }) {
  const k = n.kota.toUpperCase(), d = dateInPanel ? n.tanggal.toUpperCase() : '';
  ctx.font = `800 ${size}px Montserrat`; ctx.letterSpacing = '5px';
  const kw = ctx.measureText(k).width;
  ctx.font = `700 ${size - 1}px Montserrat`; ctx.letterSpacing = '2px';
  const dw = d ? ctx.measureText(d).width + 74 : 0;
  let cx = align === 'center' ? x - (kw + dw) / 2 : x;
  Object.assign(ctx, { textBaseline: 'middle' });
  ctx.font = `800 ${size}px Montserrat`; ctx.letterSpacing = '5px'; ctx.fillStyle = kota;
  ctx.fillText(k, cx, y + 1);
  cx += kw;
  if (d) {
    ctx.fillStyle = sep; ctx.fillRect(cx + 18, y - 14, 2, 28);
    icon(ICON.cal, cx + 38, y - 13, 26, date, 2);
    ctx.font = `700 ${size - 1}px Montserrat`; ctx.letterSpacing = '2px'; ctx.fillStyle = date;
    ctx.fillText(d, cx + 74, y + 1);
  }
  ctx.letterSpacing = '0px';
}
function wrapCenter(lines, cx, y, lh, spacing) {
  // gambar baris rata tengah
  ctx.letterSpacing = spacing || '0px';
  lines.forEach((line, i) => {
    let lw = 0;
    line.forEach((w, j) => { ctx.font = w.font; lw += (j ? ctx.measureText(' ').width : 0) + w.w; });
    drawLines([line], cx - lw / 2, y + lh * i, lh, spacing);
  });
  ctx.letterSpacing = '0px';
}

/** 4 · Diagonal: blok abu terang bertepi miring + pita biru tua, keterangan putih miring (penyempurnaan gambar contoh). */
function panelDiagonal(n) {
  const head = wrap(titleRuns(n, CHAR, DEEP, 50), 880, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `italic 600 ${27 * KS}px Montserrat`, color: '#fff' }], 960, '0.5px');
  const hLH = 56 * JS, lLH = 42 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const capT = 1800 - (lH + 56), headT = capT - (hH + 100);
  const g = ctx.createLinearGradient(0, headT - 240, 0, capT);
  g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(1, 'rgba(11,14,22,.55)');
  ctx.fillStyle = g; ctx.fillRect(0, headT - 240, W, capT - headT + 240);
  const k = 0.36 * (capT - headT);
  shadowed(() => poly([[0, headT], [990, headT], [990 - k, capT], [0, capT]], PAPER), 34, 10, 0.3);
  poly([[1010, headT], [W, headT], [W, capT], [1010 - k, capT]], DEEP);
  poly([[990 - k + 6, capT - 10], [W, capT - 10], [W, capT], [990 - k, capT]], BRIGHT);
  meta(60, headT + 40, n, { kota: DEEP, date: '#4A505C', sep: 'rgba(31,34,41,.25)' });
  drawLines(head, 58, headT + 70, hLH, '-0.6px');
  const gb = ctx.createLinearGradient(0, capT, W, 1800); gb.addColorStop(0, BRIGHT); gb.addColorStop(1, BRIGHT_D);
  ctx.fillStyle = gb; ctx.fillRect(0, capT, W, 1800 - capT);
  textShadow(() => drawLines(lead, 60, capT + 28, lLH, '0.5px'));
  ctx.fillStyle = DEEP; ctx.fillRect(0, 1800, W, 120);
  socials(1800, 120, { text: '#fff', iconColor: '#fff' });
}

/** 5 · Tab: tab biru tua (kota·tanggal) menempel di atas panel abu terang. */
function panelTab(n) {
  const head = wrap(titleRuns(n, CHAR, DEEP, 50), 950, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${27 * KS}px Montserrat`, color: '#3A3F4A' }], 950, '0.6px');
  const hLH = 56 * JS, lLH = 42 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const PT = 1800 - (36 + hH + 28 + 2 + 24 + lH + 40), tabH = 58;
  const g = ctx.createLinearGradient(0, PT - 300, 0, PT);
  g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(1, 'rgba(11,14,22,.5)');
  ctx.fillStyle = g; ctx.fillRect(0, PT - 300, W, 300);
  // ukur tab
  const k = n.kota.toUpperCase(), d = dateInPanel ? n.tanggal.toUpperCase() : '';
  ctx.font = '800 23px Montserrat'; ctx.letterSpacing = '5px';
  let tw = ctx.measureText(k).width;
  ctx.font = '700 22px Montserrat'; ctx.letterSpacing = '2px';
  if (d) tw += ctx.measureText(d).width + 74;
  ctx.letterSpacing = '0px';
  const TW = tw + 84;
  shadowed(() => {
    ctx.fillStyle = PAPER; ctx.beginPath();
    ctx.moveTo(0, PT); ctx.lineTo(W, PT); ctx.lineTo(W, 1800); ctx.lineTo(0, 1800); ctx.fill();
  }, 34, -6, 0.25);
  ctx.fillStyle = DEEP; ctx.beginPath();
  ctx.moveTo(0, PT - tabH); ctx.lineTo(TW, PT - tabH); ctx.lineTo(TW + 30, PT); ctx.lineTo(0, PT); ctx.fill();
  ctx.fillStyle = BRIGHT; ctx.fillRect(0, PT - 4, W, 4);
  meta(48, PT - tabH / 2, n, { kota: '#fff', date: 'rgba(255,255,255,.85)', sep: 'rgba(255,255,255,.35)' });
  let y = PT + 36;
  drawLines(head, 58, y, hLH, '-0.6px');
  y += hH + 28;
  ctx.fillStyle = BRIGHT; ctx.fillRect(60, y, 90, 2);
  ctx.fillStyle = 'rgba(31,34,41,.12)'; ctx.fillRect(150, y, 870, 2);
  drawLines(lead, 60, y + 26, lLH, '0.6px');
  ctx.fillStyle = DARK; ctx.fillRect(0, 1800, W, 120);
  socials(1800, 120, { text: '#fff', iconColor: BRIGHT });
}

/** 6 · Kaca Gelap: kartu kaca gelap, judul putih + biru cerah, garis atas biru cerah. */
function panelDarkGlass(n, part = 'all') {
  const X = 40, CW = W - 80, P = 48, TX = X + P;
  const head = wrap(titleRuns(n, '#fff', BRIGHT, 48), CW - P * 2, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${27 * KS}px Montserrat`, color: 'rgba(255,255,255,.86)' }], CW - P * 2, '0.6px');
  const hLH = 54 * JS, lLH = 42 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const CH = P + 30 + 22 + hH + 26 + 2 + 24 + lH + P - 4, CB = 1800 - 32, CT = CB - CH;
  const g = ctx.createLinearGradient(0, CT - 260, 0, 1800);
  if (part !== 'front') {
    g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(1, 'rgba(11,14,22,.45)');
    ctx.fillStyle = g; ctx.fillRect(0, CT - 260, W, 1800 - CT + 260);
    frost(X, CT, CW, CH, 34);
  }
  if (part === 'back') return;
  outerShadow(X, CT, CW, CH, 34);
  ctx.fillStyle = 'rgba(11,14,22,.62)'; ctx.beginPath(); ctx.roundRect(X, CT, CW, CH, 34); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.roundRect(X, CT, CW, CH, 34); ctx.clip();
  const gt = ctx.createLinearGradient(X, 0, X + CW, 0); gt.addColorStop(0, BRIGHT); gt.addColorStop(1, 'rgba(95,166,254,0)');
  ctx.fillStyle = gt; ctx.fillRect(X, CT, CW, 6);
  ctx.restore();
  let y = CT + P + 15;
  meta(TX, y, n, { kota: BRIGHT, date: 'rgba(255,255,255,.75)', sep: 'rgba(255,255,255,.25)' });
  y += 15 + 22;
  drawLines(head, TX, y, hLH, '-0.6px');
  y += hH + 26;
  ctx.fillStyle = BRIGHT; ctx.fillRect(TX, y, 90, 2);
  ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(TX + 90, y, CW - P * 2 - 90, 2);
  drawLines(lead, TX, y + 26, lLH, '0.6px');
  ctx.fillStyle = DEEP; ctx.fillRect(0, 1800, W, 120);
  socials(1800, 120, { text: '#fff', iconColor: '#fff' });
}

/** 7 · Simetris: semua rata tengah (senada header logo tengah), di atas gradasi gelap, garis biru cerah di tengah. */
function panelCenter(n) {
  const head = wrap(titleRuns(n, '#fff', BRIGHT, 52), 920, '-0.6px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${27 * KS}px Montserrat`, color: 'rgba(255,255,255,.88)' }], 900, '0.6px');
  const hLH = 58 * JS, lLH = 42 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const leadT = 1800 - 50 - lH, ruleY = leadT - 32, headT = ruleY - 30 - hH, metaY = headT - 40;
  const g = ctx.createLinearGradient(0, metaY - 420, 0, 1800);
  g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(0.4, 'rgba(11,14,22,.78)'); g.addColorStop(1, 'rgba(11,14,22,.95)');
  ctx.fillStyle = g; ctx.fillRect(0, metaY - 420, W, 1800 - metaY + 420);
  meta(W / 2, metaY, n, { kota: BRIGHT, date: 'rgba(255,255,255,.8)', sep: 'rgba(255,255,255,.3)', align: 'center' });
  textShadow(() => wrapCenter(head, W / 2, headT, hLH, '-0.6px'));
  ctx.fillStyle = BRIGHT; ctx.fillRect(W / 2 - 45, ruleY, 90, 3);
  wrapCenter(lead, W / 2, leadT, lLH, '0.6px');
  ctx.fillStyle = DEEP; ctx.fillRect(0, 1800, W, 120);
  ctx.fillStyle = BRIGHT; ctx.fillRect(0, 1800, W, 4);
  socials(1800, 120, { text: '#fff', iconColor: '#fff' });
}

/* ---------- 8 · Futuristik ---------- */
/* Langit Lembut (futuristik): tanpa panel/kotak — gradasi gelap, gaya HUD: angka bergaris, garis bercahaya, braket sudut. */
const GLOW = '#5AA5F8';
function glowText(fn, blur = 18, color = 'rgba(90,165,248,.75)') {
  ctx.save(); Object.assign(ctx, { shadowColor: color, shadowBlur: blur }); fn(); ctx.restore();
}
function glowLine(x, y, w, a = 1) {
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, `rgba(90,165,248,${a})`); g.addColorStop(1, 'rgba(90,165,248,0)');
  ctx.save(); Object.assign(ctx, { shadowColor: GLOW, shadowBlur: 10, fillStyle: g }); ctx.fillRect(x, y, w, 2); ctx.restore();
}
function bracket(x, y, sx, sy, L = 46) {
  ctx.save(); Object.assign(ctx, { strokeStyle: GLOW, lineWidth: 3, shadowColor: GLOW, shadowBlur: 8 });
  ctx.beginPath(); ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); ctx.stroke(); ctx.restore();
}
function panelSoft(n) {
  const no = n.no || 1, total = Math.max(no, n.total || 1);
  const head = wrap([
    { text: n.navy.toUpperCase(), font: `800 ${48 * JS}px Montserrat`, color: '#fff' },
    { text: n.biru.toUpperCase(), font: `800 ${48 * JS}px Montserrat`, color: GLOW },
  ], 940, '-0.3px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${26 * KS}px Montserrat`, color: 'rgba(255,255,255,.86)' }], 940, '0.6px');
  const hLH = 56 * JS, lLH = 40 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const FY = 1812, progY = FY - 34, leadT = progY - 30 - lH, ruleY = leadT - 24, headT = ruleY - 26 - hH, hudY = headT - 110;
  // gradasi gelap (tanpa batas keras)
  const g = ctx.createLinearGradient(0, hudY - 300, 0, H);
  g.addColorStop(0, 'rgba(3,12,32,0)'); g.addColorStop(0.3, 'rgba(3,12,32,.72)'); g.addColorStop(0.55, 'rgba(3,12,32,.9)'); g.addColorStop(1, 'rgba(3,12,32,.97)');
  ctx.fillStyle = g; ctx.fillRect(0, hudY - 300, W, H - hudY + 300);
  // pola garis horizontal halus (efek layar)
  ctx.save(); ctx.globalAlpha = 0.05; ctx.fillStyle = GLOW;
  for (let y = hudY - 40; y < H; y += 8) ctx.fillRect(0, y, W, 1);
  ctx.restore();
  // braket sudut di sekitar blok teks
  bracket(36, hudY - 30, 1, 1, 40);
  bracket(W - 40, progY + 22, -1, -1);
  // HUD: angka bergaris + label berita & kota·tanggal
  ctx.save();
  Object.assign(ctx, { font: '118px Anton', textBaseline: 'middle', lineWidth: 3, strokeStyle: GLOW, shadowColor: GLOW, shadowBlur: 14 });
  ctx.strokeText(String(no).padStart(2, '0'), 64, hudY + 56);
  const nw = ctx.measureText(String(no).padStart(2, '0')).width;
  ctx.restore();
  const lx = 64 + nw + 26;
  ctx.fillStyle = GLOW; ctx.fillRect(lx, hudY + 14, 3, 76);
  glowText(() => ctext(`BERITA ${String(no).padStart(2, '0')} / ${String(total).padStart(2, '0')}`, lx + 22, hudY + 30, '800 22px Montserrat', GLOW, 6, 'left'), 10);
  icon(ICON.pin, lx + 20, hudY + 58, 24, '#fff', 2.2);
  ctx.font = '700 22px Montserrat'; ctx.letterSpacing = '3px';
  const kota = n.kota.toUpperCase(), kw = ctx.measureText(kota).width; ctx.letterSpacing = '0px';
  ctext(kota, lx + 52, hudY + 71, '700 22px Montserrat', '#fff', 3, 'left');
  if (dateInPanel) {
    const dx = lx + 52 + kw + 30;
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(dx - 16, hudY + 58, 2, 26);
    icon(ICON.cal, dx, hudY + 58, 24, 'rgba(255,255,255,.8)', 2);
    ctext(n.tanggal.toUpperCase(), dx + 34, hudY + 71, '600 21px Montserrat', 'rgba(255,255,255,.8)', 2, 'left');
  }
  // judul dengan cahaya pada bagian biru
  ctx.save(); Object.assign(ctx, { shadowColor: 'rgba(90,165,248,.45)', shadowBlur: 16 });
  drawLines(head, 60, headT, hLH, '-0.3px');
  ctx.restore();
  // garis bercahaya dengan chevron
  ctext('›››', 60, ruleY, '800 26px Montserrat', GLOW, 2, 'left');
  glowLine(110, ruleY - 1, 900);
  drawLines(lead, 60, leadT, lLH, '0.6px');
  // bar urutan berita: ruas tipis bercahaya
  const gap = 10, segW = (960 - gap * (total - 1)) / total;
  for (let i = 0; i < total; i++) {
    const cur = i + 1 === no;
    ctx.save();
    if (cur) Object.assign(ctx, { shadowColor: GLOW, shadowBlur: 12 });
    ctx.fillStyle = cur ? GLOW : i + 1 < no ? 'rgba(90,165,248,.5)' : 'rgba(255,255,255,.16)';
    ctx.fillRect(60 + i * (segW + gap), progY, segW, cur ? 5 : 3);
    ctx.restore();
  }
  // footer tanpa blok: garis tipis + ikon biru cerah
  glowLine(60, FY, 960, 0.6);
  socials(FY + 4, 104, { text: 'rgba(255,255,255,.85)', iconColor: GLOW });
}

/* ---------- 9 · Lower Third: blok judul putih miring, pita keterangan biru, bentuk biru di kiri & kanan (seimbang) ---------- */
const RED = '#DA3428';
function panelLower(n) {
  const head = wrap([
    { text: n.navy.toUpperCase(), font: `800 ${44 * JS}px Montserrat`, color: CHAR },
    { text: n.biru.toUpperCase(), font: `800 ${44 * JS}px Montserrat`, color: DEEP },
  ], 860, '-0.5px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `500 ${26 * KS}px Montserrat`, color: '#fff' }], 950, '0.4px');
  const hLH = 54 * JS, lLH = 40 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  const FT = 1800, capB = FT, capT = capB - (lH + 52), headB = capT + 12, headT = headB - (hH + 44), labT = headT - 64;
  const k = SLANT, hb = headB - headT;
  // gradasi gelap halus
  const g = ctx.createLinearGradient(0, labT - 260, 0, labT + 80);
  g.addColorStop(0, 'rgba(11,14,22,0)'); g.addColorStop(1, 'rgba(11,14,22,.45)');
  ctx.fillStyle = g; ctx.fillRect(0, labT - 260, W, 340);
  // label kota · tanggal (kotak putih, garis merah)
  const k1 = n.kota.toUpperCase(), d1 = dateInPanel ? n.tanggal.toUpperCase() : '';
  const lbl = d1 ? `${k1}  ·  ${d1}` : k1;
  ctx.font = '800 24px Montserrat'; ctx.letterSpacing = '2px';
  const lw = ctx.measureText(lbl).width + 56; ctx.letterSpacing = '0px';
  shadowed(() => { ctx.fillStyle = '#fff'; ctx.fillRect(0, labT, lw + 28, 50); }, 16, 6, 0.25);
  ctx.fillStyle = RED; ctx.fillRect(0, labT, 12, 50);
  ctext(lbl, 76, labT + 26, '800 24px Montserrat', CHAR, 2, 'left');
  // blok judul putih bertepi miring + balok biru tua di kanan
  poly([[980, headT], [W, headT], [W, headB], [980 - k * hb, headB]], DEEP); // balok kanan menempel, tanpa celah
  shadowed(() => poly([[0, headT], [990, headT], [990 - k * hb, headB], [0, headB]], '#fff'), 24, 8, 0.25); // menempel tepi kiri
  drawLines(head, 76, headT + 22, hLH, '-0.5px');
  // pita keterangan biru cerah (tepi atas sedikit miring) + footer biru tua
  const gb = ctx.createLinearGradient(0, capT, W, capB); gb.addColorStop(0, BRIGHT); gb.addColorStop(1, BRIGHT_D);
  poly([[0, capT + 14], [W, capT - 8], [W, capB], [0, capB]], gb);
  textShadow(() => drawLines(lead, 76, capT + 30, lLH, '0.4px'));
  ctx.fillStyle = DEEP; ctx.fillRect(0, FT, W, H - FT);
  socials(FT, 120, { text: '#fff', iconColor: '#fff' });
}

/* ---------- 10 · Poster: putih bersih, judul tebal biru royal + navy bergaya stiker, pil biru, pola titik, garis kilau ---------- */
const POS = { royal: '#0765D7', navy: '#072362', body: '#5C6577', bg: '#F2F5F9', foot: '#102C53' };
/** Pola titik halftone (makin kecil menjauhi sudut). */
function halftone(cx, cy, r, color, a = 1) {
  ctx.save(); ctx.fillStyle = color;
  for (let y = cy - r; y <= cy + r; y += 22) for (let x = cx - r; x <= cx + r; x += 22) {
    const d = Math.hypot(x - cx, y - cy) / r;
    if (d >= 1) continue;
    ctx.globalAlpha = a * (1 - d);
    ctx.beginPath(); ctx.arc(x, y, 4.5 * (1 - d) + 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
/** Garis kilau "\\ | /" di sisi teks. */
function burst(x, y, dir, color, s = 1) {
  ctx.save(); Object.assign(ctx, { strokeStyle: color, lineWidth: 7 * s, lineCap: 'round' });
  // tiga garis pendek terpisah yang memancar keluar (tidak bertemu di satu titik)
  for (const [a, l] of [[-0.8, 22], [0, 28], [0.8, 22]]) {
    const ang = Math.PI + a, ux = Math.cos(ang) * dir, uy = Math.sin(ang), r0 = 30;
    ctx.beginPath(); ctx.moveTo(x + ux * r0 * s, y + uy * r0 * s); ctx.lineTo(x + ux * (r0 + l) * s, y + uy * (r0 + l) * s); ctx.stroke();
  }
  ctx.restore();
}
/** Teks rata tengah bergaya stiker: garis tepi putih tebal + bayangan lembut. */
function stickerLines(lines, cx, y, lh, spacing) {
  const each = draw => lines.forEach((line, i) => {
    let lw = 0; line.forEach((w, j) => { ctx.font = w.font; lw += (j ? ctx.measureText(' ').width : 0) + w.w; });
    let x = cx - lw / 2;
    line.forEach((w, j) => { ctx.font = w.font; if (j) x += ctx.measureText(' ').width; draw(w, x, y + lh * i + lh / 2); x += w.w; });
  });
  ctx.save(); ctx.letterSpacing = spacing; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  Object.assign(ctx, { shadowColor: 'rgba(7,35,98,.25)', shadowBlur: 18, shadowOffsetY: 6, strokeStyle: '#fff', lineWidth: 12 });
  each((w, x, yy) => ctx.strokeText(w.t, x, yy));
  ctx.shadowColor = 'transparent';
  each((w, x, yy) => { ctx.fillStyle = w.color; ctx.fillText(w.t, x, yy); });
  ctx.restore();
}
/** Baris rata kiri-kanan (justify): spasi antarkata direnggangkan; baris terakhir rata kiri. */
function drawJustified(lines, x, y, lh, width, spacing = '0px', maxStretch = 2.5) {
  ctx.textBaseline = 'middle'; ctx.letterSpacing = spacing;
  lines.forEach((line, i) => {
    const sum = line.reduce((a, w) => a + w.w, 0);
    ctx.font = line[0].font;
    const space = ctx.measureText(' ').width, spread = (width - sum) / Math.max(1, line.length - 1);
    // baris terakhir & baris yang jaraknya akan terlalu renggang (> maxStretch × spasi) dibiarkan rata kiri
    const last = i === lines.length - 1 || line.length < 2 || spread > space * maxStretch;
    const gap = last ? space : spread;
    let cx = x;
    line.forEach(w => { ctx.font = w.font; ctx.fillStyle = w.color; ctx.fillText(w.t, cx, y + lh * i + lh / 2); cx += w.w + gap; });
  });
  ctx.letterSpacing = '0px';
}
/* Poster: tata letak seperti Futuristik (nomor bergaris, label berita, braket, garis ›››, bar urutan) dalam versi terang. */
function panelPoster(n) {
  const TW = 960, no = n.no || 1, total = Math.max(no, n.total || 1), nn = String(no).padStart(2, '0');
  const head = wrap([
    { text: n.navy.toUpperCase(), font: `900 ${52 * JS}px Montserrat`, color: POS.navy },
    { text: n.biru.toUpperCase(), font: `900 ${52 * JS}px Montserrat`, color: POS.royal },
  ], TW, '-0.3px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `600 ${28 * KS}px Montserrat`, color: '#2E3A50' }], TW, '0.2px');
  const hLH = 60 * JS, lLH = 40 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  // tata letak rapat agar foto/video tidak banyak tertutup
  const FT = 1800, progY = FT - 32, leadT = progY - 26 - lH, ruleY = leadT - 22, headT = ruleY - 24 - hH, hudY = headT - 100, top = hudY + 6;
  // video memudar ke putih; putih pekat di belakang semua teks
  // clean: bidang putih rata selebar layar (tepi lurus, tanpa sudut/gelombang/gradasi) + garis aksen tipis di tepi atas
  const PT = top - 56;
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, PT, W, FT - PT);
  ctx.fillStyle = POS.royal; ctx.fillRect(0, PT, 300, 6);
  ctx.fillStyle = 'rgba(7,35,98,.08)'; ctx.fillRect(300, PT, W - 300, 6);
  // braket sudut
  const br = (x, y, sx, sy, L = 44) => { ctx.save(); Object.assign(ctx, { strokeStyle: POS.royal, lineWidth: 4 }); ctx.beginPath(); ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); ctx.stroke(); ctx.restore(); };
  // nomor bergaris + label berita & kota·tanggal
  ctx.save();
  Object.assign(ctx, { font: '96px Anton', textBaseline: 'middle', fillStyle: POS.royal });
  ctx.fillText(nn, 60, hudY + 46);
  const nw = ctx.measureText(nn).width;
  ctx.restore();
  const lx = 60 + nw + 28;
  ctx.fillStyle = POS.royal; ctx.fillRect(lx, hudY + 12, 4, 68);
  ctext(`BERITA ${nn} / ${String(total).padStart(2, '0')}`, lx + 22, hudY + 28, '800 22px Montserrat', POS.royal, 6, 'left');
  icon(ICON.pin, lx + 20, hudY + 50, 24, POS.navy, 2.3);
  ctx.font = '800 23px Montserrat'; ctx.letterSpacing = '3px';
  const kota = n.kota.toUpperCase(), kw = ctx.measureText(kota).width; ctx.letterSpacing = '0px';
  ctext(kota, lx + 54, hudY + 63, '800 23px Montserrat', POS.navy, 3, 'left');
  if (dateInPanel) {
    const dx = lx + 54 + kw + 28;
    ctx.fillStyle = 'rgba(7,35,98,.25)'; ctx.fillRect(dx - 15, hudY + 50, 2, 26);
    icon(ICON.cal, dx, hudY + 50, 24, 'rgba(7,35,98,.7)', 2.1);
    ctext(n.tanggal.toUpperCase(), dx + 34, hudY + 63, '700 21px Montserrat', 'rgba(7,35,98,.75)', 2, 'left');
  }
  // judul, garis ›››, keterangan
  drawLines(head, 60, headT, hLH, '-0.3px');
  ctext('›››', 60, ruleY, '800 30px Montserrat', POS.royal, 2, 'left');
  const gl = ctx.createLinearGradient(118, 0, 1020, 0); gl.addColorStop(0, POS.royal); gl.addColorStop(1, 'rgba(7,101,215,0)');
  ctx.fillStyle = gl; ctx.fillRect(118, ruleY - 1, 902, 3);
  drawLines(lead, 60, leadT, lLH, '0.2px');
  // bar urutan berita
  const gap = 10, segW = (TW - gap * (total - 1)) / total;
  for (let i = 0; i < total; i++) {
    const cur = i + 1 === no;
    ctx.fillStyle = cur ? POS.royal : i + 1 < no ? 'rgba(7,101,215,.45)' : 'rgba(7,35,98,.14)';
    ctx.beginPath(); ctx.roundRect(60 + i * (segW + gap), progY - (cur ? 1 : 0), segW, cur ? 7 : 5, 3); ctx.fill();
  }
  // footer navy
  ctx.fillStyle = POS.foot; ctx.fillRect(0, FT, W, H - FT);
  socials(FT, 120, { text: '#fff', iconColor: POS.foot, chip: '#fff' });
}
/* 11 · Poster Tanggal: seperti Poster, tetapi tanggal (angka hari besar) di panel dan nomor berita di header kanan. */
function panelPosterDate(n) {
  const TW = 960, no = n.no || 1, total = Math.max(no, n.total || 1), nn = String(no).padStart(2, '0');
  const head = wrap([
    { text: n.navy.toUpperCase(), font: `900 ${52 * JS}px Montserrat`, color: POS.navy },
    { text: n.biru.toUpperCase(), font: `900 ${52 * JS}px Montserrat`, color: POS.royal },
  ], TW, '-0.3px');
  const lead = wrap([{ text: n.ket.toUpperCase(), font: `600 ${28 * KS}px Montserrat`, color: '#2E3A50' }], TW, '0.2px');
  const hLH = 60 * JS, lLH = 40 * KS, hH = head.length * hLH, lH = lead.length * lLH;
  // tata letak rapat agar foto/video tidak banyak tertutup
  const FT = 1800, progY = FT - 32, leadT = progY - 26 - lH, ruleY = leadT - 22, headT = ruleY - 24 - hH, hudY = headT - 100, top = hudY + 6;
  // video memudar ke putih; putih pekat di belakang semua teks
  // clean: bidang putih rata selebar layar (tepi lurus, tanpa sudut/gelombang/gradasi) + garis aksen tipis di tepi atas
  const PT = top - 56;
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, PT, W, FT - PT);
  ctx.fillStyle = POS.royal; ctx.fillRect(0, PT, 300, 6);
  ctx.fillStyle = 'rgba(7,35,98,.08)'; ctx.fillRect(300, PT, W - 300, 6);
  // braket sudut
  const br = (x, y, sx, sy, L = 44) => { ctx.save(); Object.assign(ctx, { strokeStyle: POS.royal, lineWidth: 4 }); ctx.beginPath(); ctx.moveTo(x + sx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + sy * L); ctx.stroke(); ctx.restore(); };
  // angka tanggal besar + hari · bulan tahun & kota
  const [hari = '', rest = ''] = n.tanggal.split(', ');
  const [tgl = '', ...bt] = rest.split(' ');
  ctx.save();
  Object.assign(ctx, { font: '96px Anton', textBaseline: 'middle', fillStyle: POS.royal });
  ctx.fillText(tgl, 60, hudY + 46);
  const nw = ctx.measureText(tgl).width;
  ctx.restore();
  const lx = 60 + nw + 28;
  ctx.fillStyle = POS.royal; ctx.fillRect(lx, hudY + 12, 4, 68);
  // dibaca berurutan: 26 → NOVEMBER 2026 (baris 1), lalu hari & kota (baris 2)
  ctext(bt.join(' ').toUpperCase(), lx + 22, hudY + 28, '800 24px Montserrat', POS.royal, 5, 'left');
  ctx.font = '800 23px Montserrat'; ctx.letterSpacing = '3px';
  const hw = ctx.measureText(hari.toUpperCase()).width; ctx.letterSpacing = '0px';
  ctext(hari.toUpperCase(), lx + 22, hudY + 63, '800 23px Montserrat', POS.navy, 3, 'left');
  const kx = lx + 22 + hw + 26;
  ctx.fillStyle = 'rgba(7,35,98,.25)'; ctx.fillRect(kx - 14, hudY + 50, 2, 26);
  icon(ICON.pin, kx, hudY + 50, 24, POS.navy, 2.3);
  ctext(n.kota.toUpperCase(), kx + 32, hudY + 63, '800 23px Montserrat', POS.navy, 3, 'left');
  // judul, garis ›››, keterangan
  drawLines(head, 60, headT, hLH, '-0.3px');
  ctext('›››', 60, ruleY, '800 30px Montserrat', POS.royal, 2, 'left');
  const gl = ctx.createLinearGradient(118, 0, 1020, 0); gl.addColorStop(0, POS.royal); gl.addColorStop(1, 'rgba(7,101,215,0)');
  ctx.fillStyle = gl; ctx.fillRect(118, ruleY - 1, 902, 3);
  drawLines(lead, 60, leadT, lLH, '0.2px');
  // bar urutan berita
  const gap = 10, segW = (TW - gap * (total - 1)) / total;
  for (let i = 0; i < total; i++) {
    const cur = i + 1 === no;
    ctx.fillStyle = cur ? POS.royal : i + 1 < no ? 'rgba(7,101,215,.45)' : 'rgba(7,35,98,.14)';
    ctx.beginPath(); ctx.roundRect(60 + i * (segW + gap), progY - (cur ? 1 : 0), segW, cur ? 7 : 5, 3); ctx.fill();
  }
  // footer navy
  ctx.fillStyle = POS.foot; ctx.fillRect(0, FT, W, H - FT);
  socials(FT, 120, { text: '#fff', iconColor: POS.foot, chip: '#fff' });
}

/** Header Poster Tanggal: logo di kiri, nomor berita besar di kanan (menggantikan tanggal). */
function headerNumber(n) {
  topFade(320);
  logoRow(54, 96, 72, 18);
  const no = n.no || 1, total = Math.max(no, n.total || 1), nn = String(no).padStart(2, '0');
  Object.assign(ctx, { textAlign: 'right', textBaseline: 'alphabetic', fillStyle: POS.navy, font: '600 92px "Crimson Text"' });
  ctx.fillText(nn, 1026, 132);
  const dw = ctx.measureText(nn).width;
  ctx.fillStyle = POS.royal; ctx.fillRect(1026 - dw - 22, 60, 2, 84);
  ctx.font = '700 20px Montserrat'; ctx.letterSpacing = '4px';
  ctx.fillStyle = POS.royal; ctx.fillText('BERITA', 1026 - dw - 40, 92);
  ctx.fillStyle = POS.navy; ctx.fillText(`DARI ${String(total).padStart(2, '0')}`, 1026 - dw - 40, 124);
  ctx.letterSpacing = '0px'; ctx.textAlign = 'left';
}

export const DESIGNS = [
  { id: 'navy', name: '1 · Gelap Elegan', desc: 'Video memudar ke hitam kebiruan, judul putih + biru cerah, footer biru tua. Paling elegan.', draw: panelNavy },
  { id: 'sky', name: '2 · Pita Biru', desc: 'Paling mirip contoh: judul arang di blok abu terang, keterangan putih miring di pita biru cerah, garis biru tua.', draw: panelSky },
  { id: 'glass', name: '3 · Kaca', live: true, desc: 'Kartu kaca abu terang melayang, aksen biru cerah → biru tua, footer biru tua. Paling modern.', draw: panelGlass },
  { id: 'diag', name: '4 · Diagonal', desc: 'Penyempurnaan gambar contoh: blok abu bertepi miring, pita biru tua, keterangan putih miring di pita biru cerah.', draw: panelDiagonal },
  { id: 'tab', name: '5 · Tab', desc: 'Tab biru tua berisi kota & tanggal menempel di atas panel abu terang. Rapi seperti map dokumen.', draw: panelTab },
  { id: 'dark', name: '6 · Kaca Gelap', live: true, desc: 'Kartu kaca gelap, judul putih + biru cerah, garis atas biru cerah. Mewah, cocok untuk video terang.', draw: panelDarkGlass },
  { id: 'center', name: '7 · Simetris', desc: 'Semua rata tengah, senada header logo tengah. Paling sedikit elemen, video paling terlihat.', draw: panelCenter },
  { id: 'soft', name: '8 · Futuristik', desc: 'Futuristik tanpa kotak: gaya HUD — angka berita bergaris bercahaya, label BERITA 03/10, garis & braket bercahaya, bar urutan berita.', draw: panelSoft },
  { id: 'lower', name: '9 · Lower Third', desc: 'Gaya berita TV yang ringkas: label kota/tanggal bergaris merah, blok judul putih miring, pita keterangan biru cerah, footer biru tua.', draw: panelLower },
  { id: 'poster', name: '10 · Poster', desc: 'Versi terang dari tata letak Futuristik: nomor berita bergaris, label BERITA 01/10, braket sudut, garis ›››, bar urutan; latar putih, navy + biru royal.', draw: panelPoster },
  { id: 'posterTgl', name: '11 · Poster Tanggal', header: headerNumber, desc: 'Seperti Poster, posisi ditukar: nomor berita besar di header kanan, angka tanggal besar + hari & bulan di panel bawah.', draw: panelPosterDate },
];


export const DEFAULT_DESIGN = { design: 'glass', header: 'center' };
const STORE = 'lensa.desain';
/** Pilihan desain tersimpan (dibagi antara halaman utama & uji coba lewat localStorage). */
export function loadChoice() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE));
    if (v && DESIGNS.some(d => d.id === v.design) && HEADERS[v.header]) return v;
  } catch { /* penyimpanan tidak tersedia */ }
  return { ...DEFAULT_DESIGN };
}
export function saveChoice(choice) {
  try { localStorage.setItem(STORE, JSON.stringify(choice)); } catch { /* abaikan */ }
}
export const STORE_KEY = STORE;

/* Desain yang disembunyikan pengguna (tidak muncul di aplikasi & uji coba, bisa dikembalikan). */
export const HIDDEN_KEY = 'lensa.desain.sembunyi';
export function loadHidden() {
  try { const v = JSON.parse(localStorage.getItem(HIDDEN_KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function saveHidden(list) {
  try { localStorage.setItem(HIDDEN_KEY, JSON.stringify(list)); } catch { /* abaikan */ }
}
/** Desain yang masih ditampilkan (minimal satu, selalu termasuk desain yang sedang dipakai). */
export function visibleDesigns(current = loadChoice().design) {
  const hidden = loadHidden();
  const list = DESIGNS.filter(d => !hidden.includes(d.id) || d.id === current);
  return list.length ? list : DESIGNS.slice(0, 1);
}

/**
 * Gambar overlay berita ke kanvas c. part: 'back' (hanya lapisan yang harus digambar langsung di atas latar),
 * 'front' (header + panel, bisa di-cache), 'header', 'panel' (bagian depan masing-masing) atau 'all'.
 */
export function drawDesign(c, n, choice, part = 'all') {
  ctx = c;
  if (choice.noKet) n = { ...n, ket: '' };
  JS = (choice.jSc || 100) / 100; KS = (choice.kSc || 100) / 100; // pilihan "judul saja": keterangan tidak ditampilkan di semua berita
  const d = DESIGNS.find(x => x.id === choice.design) || DESIGNS[0];
  dateInPanel = choice.header === 'center';
  if (part === 'back') { if (d.live) d.draw(n, 'back'); return; }
  if (part !== 'panel') (d.header || HEADERS[choice.header])(n); // desain bisa punya header sendiri
  if (part !== 'header') d.draw(n, d.live && part !== 'all' ? 'front' : 'all');
}

/* =====================================================================
   Opening & penutup per desain — senada dengan panel berita yang dipilih.
   Semua elemen muncul bertahap (memudar + naik), latar bergerak pelan.
   ===================================================================== */
const TXT = {
  intro: ['LENSA SEPEKAN', 'DISBUNNAK KALSEL'],
  outro: ['TIM MEDIA DAN PUBLIKASI', 'DINAS PERKEBUNAN DAN PETERNAKAN', 'PROVINSI KALSEL'],
};
const SLANT = 26 / 72; // kemiringan tepi blok (geser x per 1 px tinggi)
const smoothstep = x => x * x * (3 - 2 * x);
const grow = (t, d, len = 0.7) => smoothstep(fade(t, d, len));

/** Jalankan fn dengan opasitas memudar masuk dan geser naik `dist` px. */
function rise(t, d, fn, dist = 40) {
  ctx.save();
  ctx.globalAlpha *= fade(t, d, 0.5);
  ctx.translate(0, dist * ease(t, d, 0.6));
  fn();
  ctx.restore();
}
function ctext(text, x, y, font, color, spacing = 0, align = 'center') {
  Object.assign(ctx, { font, fillStyle: color, textAlign: align, textBaseline: 'middle' });
  ctx.letterSpacing = `${spacing}px`;
  // letterSpacing menambah spasi di akhir teks: geser setengahnya agar tetap di tengah
  ctx.fillText(text, align === 'center' ? x + spacing / 2 : x, y);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
}
/** Ukuran huruf terbesar (start→min) agar teks muat dalam maxW. */
function fitFont(text, tpl, maxW, start, min, spacing = 0) {
  for (let s = start; s > min; s -= 2) {
    ctx.font = tpl(s); ctx.letterSpacing = `${spacing}px`;
    const w = ctx.measureText(text).width;
    ctx.letterSpacing = '0px';
    if (w <= maxW) return tpl(s);
  }
  return tpl(min);
}
function logoAt(cy, h, shadow = 'rgba(6,14,32,.25)') {
  const logo = logos.kalsel;
  if (!logo) return;
  const w = logo.width * h / logo.height;
  ctx.save();
  Object.assign(ctx, { shadowColor: shadow, shadowBlur: 24, shadowOffsetY: 10 });
  ctx.drawImage(logo, (W - w) / 2, cy - h / 2, w, h);
  ctx.restore();
}
function vGrad(y0, y1, c0, c1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  return g;
}
/** Gumpalan cahaya lembut (gradasi radial, murah untuk tiap frame). */
function blob(x, y, r, color, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('A', a)); g.addColorStop(1, color.replace('A', 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const RGB = { bright: 'rgba(95,166,254,A)', deep: 'rgba(6,76,171,A)', white: 'rgba(255,255,255,A)' };
function rule(cx, y, w, color, h = 4) { ctx.fillStyle = color; ctx.fillRect(cx - w / 2, y - h / 2, w, h); }
/** Judul opening besar (huruf Anton seperti desain awal): LENSA SEPEKAN / DISBUNNAK KALSEL, garis, (periode). */
function bigTitle(t, periode, { y1, y2, ruleY, perY, maxW = 960, c1, c2, cr, cp, shadow2 = false, ruleW = 120 }) {
  const [l1, l2] = TXT.intro;
  rise(t, 0.45, () => ctext(l1, W / 2, y1, fitFont(l1, s => `${s}px Anton`, maxW, 158, 80, 1), c1, 1), 60);
  rise(t, 0.55, () => {
    const draw = () => ctext(l2, W / 2, y2, fitFont(l2, s => `${s}px Anton`, maxW, 126, 64, 1), c2, 1);
    shadow2 ? textShadow(draw) : draw();
  }, 60);
  if (ruleY) rule(W / 2, ruleY, ruleW * grow(t, 0.85), cr, 6);
  if (perY) rise(t, 0.9, () => ctext(`(${periode.toUpperCase()})`, W / 2, perY, fitFont(`(${periode.toUpperCase()})`, s => `600 ${s}px "Crimson Text"`, maxW, 66, 44), cp));
}

/* ---------- ornamen garis & pola (tanpa kotak) ---------- */
const STRIPE_K = Math.tan(38 * Math.PI / 180);
const STRIPE_AXIS = [-STRIPE_K / Math.hypot(STRIPE_K, 1), 1 / Math.hypot(STRIPE_K, 1)];
function skew(x, y, w, h, color) {
  const sx = STRIPE_K * h / 2;
  poly([[x + sx, y], [x + w + sx, y], [x + w - sx, y + h], [x - sx, y + h]], color);
}
/** Garis miring di pojok kanan-atas & kiri-bawah yang meluncur masuk bergantian lalu bergeser pelan. */
function cornerStripes(t, [c1, c2, c3]) {
  const drift = 14 * Math.min(1, t / 3.2);
  const one = (delay, dir, fn) => {
    const d = 620 * ease(t, delay, 0.75) * dir - drift * dir;
    ctx.save();
    ctx.globalAlpha *= fade(t, delay, 0.25);
    ctx.translate(STRIPE_AXIS[0] * d, STRIPE_AXIS[1] * d);
    fn();
    ctx.restore();
  };
  one(0.00, -1, () => skew(890, -40, 70, 340, c1));
  one(0.10, -1, () => skew(1010, -40, 40, 340, c2));
  one(0.20, -1, () => skew(822, -40, 18, 260, c3));
  one(0.05, 1, () => skew(90, 1620, 70, 340, c1));
  one(0.15, 1, () => skew(0, 1620, 40, 340, c2));
  one(0.25, 1, () => skew(210, 1700, 18, 260, c3));
}
/** Pola garis miring tipis di seluruh latar, bergeser pelan. */
function diagonalLines(t, color, a) {
  ctx.save(); ctx.globalAlpha = a * fade(t, 0, 1);
  const off = (t * 14) % 140;
  for (let i = -6; i < 14; i++) {
    const x = i * 140 + off;
    poly([[x + 700, 0], [x + 704, 0], [x + 4, H], [x, H]], color);
  }
  ctx.restore();
}
/** Pola titik-titik, paling terang di atas & bawah, memudar ke tengah. */
function dotGrid(t, color, a) {
  ctx.save();
  ctx.fillStyle = color;
  for (let y = 40; y < H; y += 48) {
    const edge = Math.max(0, 1 - Math.min(y, H - y) / 520); // 1 di tepi atas/bawah → 0 di tengah
    if (edge <= 0) continue;
    for (let x = 36; x < W; x += 48) {
      ctx.globalAlpha = a * edge * fade(t, (Math.abs(x - W / 2) / W) * 0.6, 0.5);
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
/** Garis horizontal tipis yang memanjang dari tengah (atas & bawah komposisi). */
function hairlines(t, color, ys, maxW = 900) {
  ys.forEach((y, i) => {
    const w = maxW * grow(t, 0.2 + i * 0.1, 1);
    ctx.fillStyle = color; ctx.fillRect(W / 2 - w / 2, y, w, 2);
  });
}
/** Bingkai sudut tipis yang memanjang. */
function cornerFrame(t, color) {
  const L = 150 * grow(t, 0.1, 0.9), m = 64;
  ctx.fillStyle = color;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) {
    ctx.fillRect(sx > 0 ? x : x - L, y - 1, L, 2);
    ctx.fillRect(x - 1, sy > 0 ? y : y - L, 2, L);
  }
}
const darkBg = () => { ctx.fillStyle = vGrad(0, H, DARK, '#0E1A35'); ctx.fillRect(0, 0, W, H); };
const lightBg = () => { ctx.fillStyle = vGrad(0, H, '#F4F5F7', PAPER); ctx.fillRect(0, 0, W, H); };
const glow = (t, dark) => {
  const s = t * 0.5;
  blob(230 + 60 * Math.sin(s), 520 + 40 * Math.cos(s), 560, RGB.bright, dark ? 0.4 : 0.5);
  blob(880 - 50 * Math.sin(s * 0.8), 1320 + 50 * Math.sin(s), 640, RGB.deep, dark ? 0.6 : 0.3);
};
/** Komposisi standar opening: logo + judul besar + garis + periode, langsung di atas latar. */
function standardTitle(t, periode, dark, extra = {}) {
  rise(t, 0.15, () => logoAt(645, 250, dark ? 'rgba(0,0,0,.45)' : 'rgba(6,14,32,.2)'));
  bigTitle(t, periode, {
    y1: 905, y2: 1052, ruleY: 1205, perY: 1280,
    c1: dark ? '#fff' : CHAR, c2: dark ? BRIGHT : DEEP, cr: dark ? BRIGHT : DEEP,
    cp: dark ? 'rgba(255,255,255,.85)' : CHAR, ...extra,
  });
}

/* ---------- opening per desain: hanya tulisan + garis/pola ---------- */
const SCENES = {
  posterTgl: (t, p) => SCENES.poster(t, p),
  // 10 · Poster: latar putih, pola titik di sudut, garis kilau, judul bergaya stiker
  poster: (t, p) => {
    ctx.fillStyle = vGrad(0, H, '#FFFFFF', POS.bg); ctx.fillRect(0, 0, W, H);
    halftone(60, 520, 300, '#9FB2CC', 0.5 * fade(t, 0, 0.8));
    halftone(W - 60, 1500, 320, '#9FB2CC', 0.5 * fade(t, 0, 0.8));
    rise(t, 0.15, () => logoAt(600, 230));
    const [l1, l2] = TXT.intro;
    rise(t, 0.4, () => { const f = fitFont(l1, s => `900 ${s}px Montserrat`, 900, 118, 70, -1); ctx.font = f; const lw = ctx.measureText(l1).width;
      stickerLines([[{ t: l1, font: f, color: POS.royal, w: lw }]], W / 2, 780, 140, '-1px');
      burst(W / 2 - lw / 2 + 4, 790, 1, POS.royal); burst(W / 2 + lw / 2 - 4, 790, -1, POS.royal); }, 50);
    rise(t, 0.55, () => { const f = fitFont(l2, s => `900 ${s}px Montserrat`, 940, 96, 60, -1); ctx.font = f;
      stickerLines([[{ t: l2, font: f, color: POS.navy, w: ctx.measureText(l2).width }]], W / 2, 920, 120, '-1px'); }, 50);
    rise(t, 0.85, () => {
      const lbl = `(${p.toUpperCase()})`, font = fitFont(lbl, s => `800 ${s}px Montserrat`, 880, 50, 34, 2);
      ctx.font = font; ctx.letterSpacing = '2px';
      const pw = ctx.measureText(lbl).width + 90; ctx.letterSpacing = '0px';
      shadowed(() => { ctx.fillStyle = POS.royal; ctx.beginPath(); ctx.roundRect((W - pw) / 2, 1090, pw, 96, 24); ctx.fill(); }, 18, 7, 0.28);
      ctext(lbl, W / 2, 1139, font, '#fff', 2);
    });
  },
  // 9 · Lower Third: memakai opening gaya Diagonal (garis miring)
  lower: (t, p) => SCENES.diag(t, p),
  // 1 · Gelap Elegan: bingkai sudut tipis + cahaya lembut
  navy: (t, p) => { darkBg(); blob(W / 2, 780 + 20 * Math.sin(t * 0.8), 620, RGB.bright, 0.16 * fade(t, 0, 1)); cornerFrame(t, 'rgba(95,166,254,.6)'); standardTitle(t, p, true); },
  // 2 · Pita Biru: garis miring di pojok (biru cerah, biru tua, biru muda)
  sky: (t, p) => { lightBg(); cornerStripes(t, [BRIGHT, DEEP, '#A9CDFE']); standardTitle(t, p, false); },
  // 3 · Kaca: cahaya lembut + pola titik
  glass: (t, p) => { lightBg(); glow(t, false); dotGrid(t, DEEP, 0.28); standardTitle(t, p, false); },
  // 4 · Diagonal: pola garis miring + garis miring tebal di pojok
  diag: (t, p) => { darkBg(); diagonalLines(t, BRIGHT, 0.08); cornerStripes(t, [BRIGHT, DEEP, '#A9CDFE']); standardTitle(t, p, true); },
  // 5 · Tab: garis horizontal tipis yang memanjang di atas & bawah judul
  tab: (t, p) => { lightBg(); hairlines(t, 'rgba(6,76,171,.35)', [470, 488, 1372, 1390]); standardTitle(t, p, false); },
  // 6 · Kaca Gelap: cahaya biru + pola titik
  dark: (t, p) => { darkBg(); glow(t, true); dotGrid(t, BRIGHT, 0.35); standardTitle(t, p, true); },
  // 8 · Futuristik: latar gelap, garis layar, braket sudut bercahaya, judul bercahaya
  soft: (t, p) => {
    darkBg();
    ctx.save(); ctx.globalAlpha = 0.06 * fade(t, 0, 1); ctx.fillStyle = GLOW;
    for (let y = (t * 30) % 8; y < H; y += 8) ctx.fillRect(0, y, W, 1);
    ctx.restore();
    blob(W / 2, 900, 600, RGB.bright, 0.18 * fade(t, 0, 1));
    const L = 120 * grow(t, 0.1, 0.9);
    if (L > 1) { bracket(64, 64, 1, 1, L); bracket(W - 64, 64, -1, 1, L); bracket(64, H - 64, 1, -1, L); bracket(W - 64, H - 64, -1, -1, L); }
    ctx.save(); Object.assign(ctx, { shadowColor: 'rgba(90,165,248,.6)', shadowBlur: 24 });
    standardTitle(t, p, true, { c2: GLOW, cr: GLOW });
    ctx.restore();
  },
  // 7 · Simetris: dua garis tipis memanjang dari tengah
  center: (t, p) => { ctx.fillStyle = vGrad(0, H, DARK, '#0A1E44'); ctx.fillRect(0, 0, W, H); hairlines(t, 'rgba(95,166,254,.5)', [440, 1400], 700); standardTitle(t, p, true, { ruleW: 220 }); },
};
/** Warna pita sapuan & cincin penutup (senada palet desain). */
export const TRANSITION = { wipe: [BRIGHT, DEEP, DARK], ring: [DEEP, BRIGHT] };

/* ---------- Penutup: hanya tulisan (tanpa kotak/pita), latar & warna mengikuti desain ---------- */
const OUTRO_THEME = {
  navy: 'dark', center: 'dark', diag: 'dark', dark: 'darkGlow', glass: 'lightGlow', sky: 'light', tab: 'light', soft: 'dark', lower: 'dark', poster: 'light', posterTgl: 'light',
};
function sceneOutro(t, design) {
  const theme = OUTRO_THEME[design] || 'dark', dark = theme.startsWith('dark');
  ctx.fillStyle = dark ? vGrad(0, H, DARK, '#0A1E44') : vGrad(0, H, '#F4F5F7', PAPER);
  ctx.fillRect(0, 0, W, H);
  if (theme.endsWith('Glow')) { // cahaya lembut yang bergerak pelan (bukan kotak)
    const s = t * 0.5;
    blob(230 + 60 * Math.sin(s), 560, 560, RGB.bright, dark ? 0.35 : 0.45);
    blob(880 - 50 * Math.sin(s * 0.8), 1320, 640, RGB.deep, dark ? 0.55 : 0.3);
  }
  const ink = dark ? '#fff' : CHAR, accent = dark ? BRIGHT : DEEP;
  rise(t, 0.1, () => logoAt(660, 280, dark ? 'rgba(0,0,0,.45)' : 'rgba(6,14,32,.22)'));
  rise(t, 0.55, () => ctext(TXT.outro[0], W / 2, 935, fitFont(TXT.outro[0], s => `800 ${s}px Montserrat`, 960, 56, 36, 5), accent, 5));
  rule(W / 2, 1005, 150 * grow(t, 0.75), accent, 4);
  rise(t, 0.9, () => ctext(TXT.outro[1], W / 2, 1075, fitFont(TXT.outro[1], s => `600 ${s}px Montserrat`, 960, 42, 30, 1), ink, 1));
  rise(t, 1.0, () => ctext(TXT.outro[2], W / 2, 1138, '700 42px Montserrat', dark ? 'rgba(255,255,255,.8)' : accent, 1));
}

/** Opening (kind 'intro', t sejak awal) atau penutup (kind 'outro') untuk desain pilihan. */
export function drawSceneFor(c, choice, kind, t, periode = '') {
  ctx = c;
  ctx.save();
  if (kind === 'outro') sceneOutro(t, choice.design);
  else (SCENES[choice.design] || SCENES.glass)(t, periode);
  ctx.restore();
}
