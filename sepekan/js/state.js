// Data bersama antar-modul.
import { loadChoice } from './designs.js';

export const state = {
  items: [],      // kartu berita: { el, read(), file, video, dur, bad, loading, converting, msg, convErr }
  logos: {},      // key → HTMLImageElement
  busy: false,    // sedang pratinjau/render
  still: null,    // kartu berita yang sedang tampil diam di pratinjau (bisa diatur posisi & skalanya)
  music: null,    // { file, buffer: AudioBuffer } musik latar
  design: loadChoice(), // { design, header } desain overlay berita (js/designs.js)
};

/** Tandai ada perubahan → project disimpan otomatis (js/project.js). */
export const markDirty = () => document.dispatchEvent(new Event('project-dirty'));
