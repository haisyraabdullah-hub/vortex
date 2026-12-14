// Halaman uji coba desain: bandingkan desain overlay, lalu "Pakai desain ini" untuk aplikasi utama.
import { LOGOS, DUMMY_NEWS } from '../js/config.js';
import { formatTanggal, loadImage } from '../js/utils.js';
import { DESIGNS, drawDesign, drawSceneFor, setLogos, loadChoice, saveChoice, loadHidden, saveHidden } from '../js/designs.js';

const W = 1080, H = 1920;
const logos = {};
let ctx;

/* ---------- latar ---------- */
const bg = { kind: 'bright', media: null };
function sampleBright() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#E9EEF2'); g.addColorStop(0.45, '#A9C79A'); g.addColorStop(1, '#5D7F45');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  ctx.filter = 'blur(6px)';
  for (let i = 0; i < 38; i++) {
    ctx.fillStyle = `rgb(${70 + rnd() * 70},${110 + rnd() * 60},${40 + rnd() * 50})`;
    ctx.beginPath(); ctx.arc(rnd() * W, 600 + rnd() * 1300, 40 + rnd() * 130, 0, Math.PI * 2); ctx.fill();
  }
  ctx.filter = 'none';
}
function drawBg() {
  if (bg.kind === 'dark') { ctx.fillStyle = '#1B2430'; ctx.fillRect(0, 0, W, H); return; }
  if (bg.kind === 'media' && bg.media) {
    const m = bg.media, mw = m.videoWidth || m.width, mh = m.videoHeight || m.height;
    const s = Math.max(W / mw, H / mh);
    ctx.drawImage(m, (W - mw * s) / 2, (H - mh * s) / 2, mw * s, mh * s);
    return;
  }
  sampleBright();
}

/* ---------- halaman ---------- */
const $ = id => document.getElementById(id);
let newsIndex = 0, headerId = loadChoice().header, adegan = 'berita';
const news = () => {
  const d = DUMMY_NEWS[newsIndex];
  return { tanggal: formatTanggal(d.tgl), kota: d.kota, navy: d.navy, biru: d.biru, ket: d.ket, no: newsIndex + 1, total: DUMMY_NEWS.length };
};

function render() {
  const n = news();
  document.querySelectorAll('canvas[data-v]').forEach(cv => {
    ctx = cv.getContext('2d');
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    if (adegan === 'berita') drawBg();
    const choice = { design: cv.dataset.v, header: headerId };
    if (adegan === 'berita') drawDesign(ctx, n, choice);
    else drawSceneFor(ctx, choice, adegan, 2.5, '23 – 29 November 2026');
  });
  markChosen();
}

/** Tandai kartu desain yang sedang dipakai aplikasi utama. */
function markChosen() {
  const c = loadChoice();
  document.querySelectorAll('.card').forEach(card => {
    const on = card.dataset.v === c.design && c.header === headerId;
    card.classList.toggle('chosen', on);
    const btn = card.querySelector('.pakai');
    btn.textContent = on ? '✓ Dipakai di aplikasi' : 'Pakai desain ini';
    btn.disabled = on;
    // desain yang sedang dipakai tidak bisa dihapus
    const del = card.querySelector('.hapus');
    del.disabled = card.dataset.v === c.design;
    del.title = del.disabled ? 'Sedang dipakai di aplikasi — pilih desain lain dulu' : 'Sembunyikan desain ini';
  });
}

/** Sembunyikan kartu desain yang dihapus; tampilkan tombol untuk mengembalikannya. */
function applyHidden() {
  const hidden = loadHidden();
  document.querySelectorAll('.card').forEach(card => { card.hidden = hidden.includes(card.dataset.v); });
  $('restore').hidden = !hidden.length;
  $('restore').textContent = `↺ Tampilkan lagi ${hidden.length} desain yang dihapus`;
}

async function init() {
  $('grid').innerHTML = DESIGNS.map(v => `
    <figure class="card" data-v="${v.id}"><canvas data-v="${v.id}" width="540" height="960"></canvas>
      <figcaption><strong>${v.name}</strong><span>${v.desc}</span></figcaption>
      <div class="acts"><button class="pakai" type="button">Pakai desain ini</button>
      <button class="hapus" type="button" aria-label="Hapus desain ${v.name}">🗑 Hapus</button></div></figure>`).join('');
  $('grid').addEventListener('click', e => {
    const del = e.target.closest('.hapus');
    if (del) {
      const card = del.closest('.card'), name = card.querySelector('strong').textContent;
      if (!confirm(`Hapus desain "${name}" dari daftar? Bisa dikembalikan lewat tombol "Tampilkan lagi".`)) return;
      saveHidden([...new Set([...loadHidden(), card.dataset.v])]);
      applyHidden();
      return;
    }
    const btn = e.target.closest('.pakai');
    if (!btn) return;
    saveChoice({ design: btn.closest('.card').dataset.v, header: headerId });
    markChosen();
    $('saved').hidden = false;
  });
  $('restore').addEventListener('click', () => { saveHidden([]); applyHidden(); });
  applyHidden();
  document.querySelector(`[name=header][value=${headerId}]`).checked = true;
  $('berita').innerHTML = DUMMY_NEWS.map((d, i) => `<option value="${i}">${i + 1}. ${d.navy} ${d.biru}</option>`).join('');
  document.querySelectorAll('[name=header]').forEach(r => r.addEventListener('change', () => { headerId = r.value; render(); }));
  $('berita').addEventListener('change', e => { newsIndex = Number(e.target.value); render(); });
  document.querySelectorAll('[name=adegan]').forEach(r => r.addEventListener('change', () => { adegan = r.value; render(); }));
  document.querySelectorAll('[name=latar]').forEach(r => r.addEventListener('change', () => { bg.kind = r.value; render(); }));
  $('file').addEventListener('change', async e => {
    const f = e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    if (f.type.startsWith('video/')) {
      const v = Object.assign(document.createElement('video'), { src: url, muted: true, playsInline: true });
      await new Promise(r => { v.onloadeddata = r; });
      v.currentTime = Math.min(1, v.duration / 2);
      await new Promise(r => { v.onseeked = r; });
      bg.media = v;
    } else bg.media = await loadImage(url);
    bg.kind = 'media';
    $('latarMedia').disabled = false;
    $('latarMedia').checked = true;
    render();
  });
  await Promise.all(LOGOS.map(async l => { logos[l.key] = await loadImage(l.src.replace('assets/', '../assets/')); }));
  setLogos(logos);
  await document.fonts.load('900 50px Montserrat');
  await document.fonts.load('600 19px Inter');
  await document.fonts.load('600 70px "Crimson Text"');
  render();
}
init();
