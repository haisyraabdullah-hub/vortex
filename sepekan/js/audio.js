// Audio: efek whoosh, perlambatan tanpa ubah nada (WSOLA), mixing offline, dan encoder.
import { SAMPLE_RATE } from './config.js';
import { transitionTimes } from './timeline.js';

const WHOOSH_LEN = 0.85;

/** Jadwalkan efek whoosh (pink noise tersaring) pada BaseAudioContext mana pun. */
export function scheduleWhoosh(ac, destinations, at) {
  const n = Math.floor(WHOOSH_LEN * ac.sampleRate), buf = ac.createBuffer(2, n, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0526;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.18;
    }
  }
  const src = new AudioBufferSourceNode(ac, { buffer: buf });
  const hp = new BiquadFilterNode(ac, { type: 'highpass', frequency: 350 });
  const lp = new BiquadFilterNode(ac, { type: 'lowpass', frequency: 4500 });
  const g = new GainNode(ac, { gain: 0 });
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(0.5, at + 0.42);
  g.gain.linearRampToValueAtTime(0, at + WHOOSH_LEN);
  src.connect(hp).connect(lp).connect(g);
  destinations.forEach(d => g.connect(d));
  src.start(at);
  return src;
}

/** Musik latar berulang sepanjang `duration` detik mulai `start`, fade-in 1 dtk & fade-out 2 dtk. */
export function scheduleMusic(ac, destinations, buffer, volume, start, duration, skip = 0) {
  if (!buffer || volume <= 0 || duration <= 0) return null;
  const src = new AudioBufferSourceNode(ac, { buffer, loop: true });
  const g = new GainNode(ac, { gain: 0 });
  const fadeIn = Math.min(1, duration / 4), fadeOut = Math.min(2, duration / 3);
  // selubung volume (detik relatif ke awal video); dijadwalkan hanya dari titik `skip` agar waktunya tidak negatif
  const env = x => x < fadeIn ? volume * x / fadeIn : x > duration - fadeOut ? volume * Math.max(0, duration - x) / fadeOut : volume;
  const at = x => start + x;
  g.gain.setValueAtTime(env(skip), at(skip));
  if (skip < fadeIn) g.gain.linearRampToValueAtTime(volume, at(fadeIn));
  if (skip < duration - fadeOut) g.gain.setValueAtTime(volume, at(duration - fadeOut));
  g.gain.linearRampToValueAtTime(0, at(duration));
  src.connect(g);
  destinations.forEach(d => g.connect(d));
  // skip > 0: mulai di tengah (pratinjau dilanjutkan setelah dijeda); start adalah waktu detik ke-0
  src.start(start + skip, skip % buffer.duration);
  src.stop(start + duration);
  return src;
}

/** Decode file audio ke AudioBuffer 48 kHz (untuk musik latar). */
export async function decodeAudioFile(file) {
  return new OfflineAudioContext(2, 1, SAMPLE_RATE).decodeAudioData(await file.arrayBuffer());
}

/** Perlambat audio ke `rate` (<1) tanpa mengubah nada, hasil sepanjang outLen sampel per kanal. */
export function stretchAudio(buf, rate, outLen) {
  const C = buf.numberOfChannels, N = 1024, HOP = 512, TOL = 192;
  const inp = Array.from({ length: C }, (_, c) => buf.getChannelData(c));
  const out = Array.from({ length: C }, () => new Float32Array(outLen + N));
  if (rate >= 0.999) {
    inp.forEach((d, c) => out[c].set(d.subarray(0, Math.min(outLen, d.length))));
    return out.map(a => a.subarray(0, outLen));
  }
  const win = Float32Array.from({ length: N }, (_, j) => 0.5 - 0.5 * Math.cos(2 * Math.PI * j / N));
  const L = inp[0].length, mono = new Float32Array(L);
  inp.forEach(d => { for (let j = 0; j < L; j++) mono[j] += d[j] / C; });
  let prev = 0;
  for (let k = 0; k * HOP < outLen; k++) {
    const ideal = Math.round(k * HOP * rate);
    let pos = ideal;
    if (k > 0) { // cari posisi yang paling menyambung dengan potongan sebelumnya
      const nat = prev + HOP;
      let best = -Infinity;
      for (let d = -TOL; d <= TOL; d += 4) {
        const q = ideal + d;
        if (q < 0 || q + N >= L) continue;
        let s = 0;
        for (let j = 0; j < N; j += 4) s += mono[q + j] * mono[Math.min(nat + j, L - 1)];
        if (s > best) { best = s; pos = q; }
      }
    }
    if (pos + N >= L) break;
    for (let c = 0; c < C; c++) {
      const o = out[c], d = inp[c], b = k * HOP;
      for (let j = 0; j < N; j++) o[b + j] += win[j] * d[pos + j];
    }
    prev = pos;
  }
  return out.map(a => a.subarray(0, outLen));
}

/** Campur audio semua adegan + whoosh menjadi satu AudioBuffer sepanjang video. */
export async function mixAudio(tl) {
  const SR = SAMPLE_RATE;
  const oc = new OfflineAudioContext(2, Math.ceil(tl.total * SR), SR);
  const vol = tl.origVol ?? 1;
  const decodedCache = new Map(); // satu file cukup didecode sekali
  for (const s of vol > 0 ? tl.scenes : []) {
    for (const seg of s.segs) {
      const file = seg.clip.file;
      try {
        if (!decodedCache.has(file)) decodedCache.set(file, await new OfflineAudioContext(2, 1, SR).decodeAudioData(await file.arrayBuffer()));
        const decoded = decodedCache.get(file);
        // potongan sumber [seg.start, seg.start + len*rate], lalu diperlambat bila perlu
        const from = Math.floor(seg.start * SR), srcLen = Math.min(decoded.length - from, Math.ceil(seg.len * s.rate * SR));
        if (srcLen <= 0) continue;
        const slice = oc.createBuffer(decoded.numberOfChannels, srcLen, SR);
        for (let c = 0; c < decoded.numberOfChannels; c++) slice.copyToChannel(decoded.getChannelData(c).subarray(from, from + srcLen), c);
        const outLen = Math.min(Math.floor(seg.len * SR), Math.floor(srcLen / s.rate));
        const channels = stretchAudio(slice, s.rate, outLen);
        const b = oc.createBuffer(2, outLen, SR);
        for (let c = 0; c < 2; c++) b.copyToChannel(channels[Math.min(c, channels.length - 1)], c);
        const startAt = s.start + seg.at, end = startAt + outLen / SR;
        const g = new GainNode(oc, { gain: 0 });
        g.gain.setValueAtTime(0, startAt);
        g.gain.linearRampToValueAtTime(vol, startAt + 0.05);
        g.gain.setValueAtTime(vol, Math.max(startAt + 0.05, end - 0.08));
        g.gain.linearRampToValueAtTime(0, end);
        const src = new AudioBufferSourceNode(oc, { buffer: b });
        src.connect(g).connect(oc.destination);
        src.start(startAt);
      } catch (e) {
        console.warn('Audio klip tidak bisa dibaca, bagian ini tanpa suara:', file.name, e);
      }
    }
  }
  transitionTimes(tl).forEach(t0 => scheduleWhoosh(oc, [oc.destination], t0 + 0.03));
  scheduleMusic(oc, [oc.destination], tl.music, tl.musicVol, 0, tl.total);
  return oc.startRendering();
}

/** Encode AudioBuffer ke AAC (bila didukung) atau Opus. Hasil siap untuk muxMP4. */
export async function encodeAudio(abuf) {
  const SR = abuf.sampleRate, base = { sampleRate: SR, numberOfChannels: 2, bitrate: 160000 };
  let codec = null;
  for (const c of ['mp4a.40.2', 'opus']) {
    try { if ((await AudioEncoder.isConfigSupported({ ...base, codec: c })).supported) { codec = c; break; } } catch { /* coba berikutnya */ }
  }
  if (!codec) return null;
  const chunks = [];
  let desc = null, failure = null;
  const enc = new AudioEncoder({
    output: (chunk, meta) => {
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({ data, durUs: chunk.duration });
      if (!desc && meta?.decoderConfig?.description) desc = new Uint8Array(meta.decoderConfig.description);
    },
    error: e => { failure = e; },
  });
  enc.configure({ ...base, codec });
  const L = abuf.length, c0 = abuf.getChannelData(0), c1 = abuf.getChannelData(1), STEP = SR / 10 | 0;
  for (let p = 0; p < L; p += STEP) {
    const n = Math.min(STEP, L - p), planar = new Float32Array(n * 2);
    planar.set(c0.subarray(p, p + n), 0);
    planar.set(c1.subarray(p, p + n), n);
    enc.encode(new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(p / SR * 1e6), data: planar }));
  }
  await enc.flush();
  enc.close();
  if (failure) throw failure;
  const isAac = codec === 'mp4a.40.2';
  if (isAac && !desc) { // AudioSpecificConfig AAC-LC stereo
    const sfi = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000].indexOf(SR);
    desc = new Uint8Array([(2 << 3) | (sfi >> 1), ((sfi & 1) << 7) | (2 << 3)]);
  }
  return {
    codec: isAac ? 'aac' : 'opus', asc: desc, preskip: 312, sampleRate: SR, channels: 2,
    samples: chunks.map(c => ({ data: c.data, dur: isAac ? 1024 : Math.max(1, Math.round((c.durUs || 20000) * SR / 1e6)) })),
  };
}
