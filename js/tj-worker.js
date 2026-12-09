/* Al-Furqan: фоновый поток проверки чтения. Спектрограмма как у Whisper → модель HisnLabs Tajweed v2 (Apache-2.0) → фонетическая запись.
   Работает отдельно от страницы, поэтому экран и запись звука не подтормаживают. */
'use strict';
const PH = ['ء', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي', 'ا', 'ۦ', 'ۥ', 'َ', 'ُ', 'ِ', '۪', 'ـ', 'ٲ', 'ڇ', 'ں', '۾', 'ۜ', 'ؙ'];
const SR = 16000, NFFT = 400, HOP = 160, NMEL = 80, LEAD = Math.round(SR * 0.4);
  /* ---------- спектрограмма (точная копия лог-мел Whisper) ---------- */
let MELF = null, WIN = null;
function melFilters() {
  const nb = NFFT / 2 + 1, fft = new Float64Array(nb); for (let i = 0; i < nb; i++) fft[i] = i * SR / NFFT;
  const mels = new Float64Array(NMEL + 2); for (let i = 0; i < NMEL + 2; i++) mels[i] = 45.245640471924965 * i / (NMEL + 1);
  const fsp = 200 / 3, minLogHz = 1000, minLogMel = minLogHz / fsp, logstep = Math.log(6.4) / 27;
  const fr = mels.map(m => m >= minLogMel ? minLogHz * Math.exp(logstep * (m - minLogMel)) : fsp * m);
  const W = [];
  for (let m = 0; m < NMEL; m++) {
    const row = new Float32Array(nb), en = 2 / (fr[m + 2] - fr[m]);
    for (let k = 0; k < nb; k++) { const lo = (fft[k] - fr[m]) / (fr[m + 1] - fr[m]), hi = (fr[m + 2] - fft[k]) / (fr[m + 2] - fr[m + 1]); row[k] = Math.max(0, Math.min(lo, hi)) * en; }
    W.push(row);
  }
  return W;
}
// БПФ для N = 400 = 2^4·5^2 (смешанное основание, рекурсия по малым множителям)
function fftC(re, im, n) {
  if (n === 1) return;
  const p = n % 2 === 0 ? 2 : n % 5 === 0 ? 5 : n, m = n / p;
  if (p === n) { // простое n: прямое ДПФ
    const r = new Float64Array(n), q = new Float64Array(n);
    for (let k = 0; k < n; k++) { let a = 0, b = 0; for (let t = 0; t < n; t++) { const ang = -2 * Math.PI * k * t / n; a += re[t] * Math.cos(ang) - im[t] * Math.sin(ang); b += re[t] * Math.sin(ang) + im[t] * Math.cos(ang); } r[k] = a; q[k] = b; }
    re.set(r); im.set(q); return;
  }
  const subR = [], subI = [];
  for (let s = 0; s < p; s++) { const a = new Float64Array(m), b = new Float64Array(m); for (let t = 0; t < m; t++) { a[t] = re[t * p + s]; b[t] = im[t * p + s]; } fftC(a, b, m); subR.push(a); subI.push(b); }
  for (let k = 0; k < n; k++) {
    let a = 0, b = 0; const kk = k % m;
    for (let s = 0; s < p; s++) { const ang = -2 * Math.PI * s * k / n, c = Math.cos(ang), d = Math.sin(ang), x = subR[s][kk], y = subI[s][kk]; a += x * c - y * d; b += x * d + y * c; }
    re[k] = a; im[k] = b;
  }
}
function logMel(audio) {
  if (!MELF) { MELF = melFilters(); WIN = new Float64Array(NFFT); for (let i = 0; i < NFFT; i++) WIN[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / NFFT); }
  const pad = NFFT / 2, L = audio.length, x = new Float32Array(L + 2 * pad);
  x.set(audio, pad);
  for (let i = 0; i < pad; i++) { x[pad - 1 - i] = audio[Math.min(L - 1, i + 1)]; x[pad + L + i] = audio[Math.max(0, L - 2 - i)]; } // отражение
  const nFrames = 1 + Math.floor((x.length - NFFT) / HOP) - 1; // последний кадр Whisper отбрасывает
  const nb = NFFT / 2 + 1, out = new Float32Array(NMEL * nFrames), re = new Float64Array(NFFT), im = new Float64Array(NFFT), pw = new Float64Array(nb);
  let mx = -Infinity;
  for (let f = 0; f < nFrames; f++) {
    const o = f * HOP; for (let i = 0; i < NFFT; i++) { re[i] = x[o + i] * WIN[i]; im[i] = 0; }
    fftC(re, im, NFFT);
    for (let k = 0; k < nb; k++) pw[k] = re[k] * re[k] + im[k] * im[k];
    for (let m = 0; m < NMEL; m++) { const w = MELF[m]; let s = 0; for (let k = 0; k < nb; k++) s += w[k] * pw[k]; const v = Math.log10(Math.max(s, 1e-10)); out[m * nFrames + f] = v; if (v > mx) mx = v; }
  }
  for (let i = 0; i < out.length; i++) out[i] = (Math.max(out[i], mx - 8) + 4) / 4;
  return { data: out, frames: nFrames };
}

/* ---------- модель ---------- */
let sessP = null;
function loadModel(onProgress) {
  if (sessP) return sessP;
  sessP = (async () => {
    if (!self.ort) importScripts('../vendor/ort/ort.wasm.min.js');
    ort.env.wasm.wasmPaths = new URL('../vendor/ort/', self.location.href).href;
    ort.env.wasm.numThreads = 1;
    const r = await fetch(new URL('../models/tajweed-v2-int8.onnx', self.location.href)); if (!r.ok) throw new Error('model');
    const total = +r.headers.get('content-length') || 23173931, rd = r.body.getReader(), parts = []; let got = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress && onProgress(Math.min(1, got / total)); }
    const buf = new Uint8Array(got); let o = 0; parts.forEach(p => { buf.set(p, o); o += p.length; });
    return ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
  })();
  sessP.catch(() => { sessP = null; });
  return sessP;
}
// один фрагмент ≤ 29 с → фонетическая запись с вероятностью и временем каждого символа
async function hearChunk(sess, audio, t0) {
  const a = new Float32Array(audio.length + 2 * LEAD); a.set(audio, LEAD);
  const mel = logMel(a); let T = Math.min(3000, mel.frames - (mel.frames % 2));
  const d = new Float32Array(NMEL * T); for (let m = 0; m < NMEL; m++) d.set(mel.data.subarray(m * mel.frames, m * mel.frames + T), m * T);
  const out = await sess.run({ mel: new ort.Tensor('float32', d, [1, NMEL, T]), riwaya: new ort.Tensor('int64', BigInt64Array.from([0n]), [1]) });
  const lp = out[Object.keys(out)[0]], F = lp.dims[1], C = lp.dims[2], v = lp.data, step = a.length / SR / F;
  let s = '', probs = [], times = [], prev = 0, last = -1;
  for (let t = 0; t < F; t++) {
    let bi = 0, bv = -Infinity; for (let c = 0; c < C; c++) { const x = v[t * C + c]; if (x > bv) { bv = x; bi = c; } }
    if (bi !== 0) last = t;
    if (bi !== prev && bi !== 0) { s += PH[bi - 1]; probs.push(Math.exp(bv)); times.push(t0 + (t + 0.5) * step - LEAD / SR); }
    prev = bi;
  }
  return { s, probs, times, end: t0 + (last >= 0 ? (last + 1) * step - LEAD / SR : 0) };
}
// длинная запись режется по самым тихим местам на куски до 28 с
async function hear(audio, onProgress) {
  const sess = await loadModel(onProgress);
  const MAX = 28 * SR, cuts = [0];
  while (audio.length - cuts[cuts.length - 1] > MAX) {
    const st = cuts[cuts.length - 1], lo = st + 18 * SR, hi = st + MAX, win = SR / 10; let best = hi, be = Infinity;
    for (let p = lo; p + win < hi; p += win / 2) { let e = 0; for (let i = p; i < p + win; i++) e += audio[i] * audio[i]; if (e < be) { be = e; best = p + win / 2; } }
    cuts.push(Math.round(best));
  }
  cuts.push(audio.length);
  let s = '', probs = [], times = [], end = 0;
  for (let k = 0; k + 1 < cuts.length; k++) {
    const r = await hearChunk(sess, audio.subarray(cuts[k], cuts[k + 1]), cuts[k] / SR);
    s += r.s; probs = probs.concat(r.probs); times = times.concat(r.times); end = r.end;
  }
  times.push(end);
  return { s, probs, times };
}


/* ---------- голосовой поиск аята: по фонетической записи (без длин мадда и гунны) ---------- */
const LONG = new Set(['ا', 'ۥ', 'ۦ']);
function strip(x) { let o = ''; for (const c of x) { if (o && o[o.length - 1] === c) continue; o += c; } return [...o].filter(c => !LONG.has(c) && !'ںڇ۾'.includes(c)).join(''); }
let IDX = null, TRI = null;
async function loadIndex() {
  if (IDX) return;
  const r = await fetch(new URL('../data/qps/search.json', self.location.href)); if (!r.ok) throw new Error('index');
  IDX = (await r.json()).map(t => [...t]); TRI = new Map();
  IDX.forEach((t, i) => { const seen = new Set(); for (let k = 0; k + 2 < t.length; k++) { const g = t[k] + t[k + 1] + t[k + 2]; if (seen.has(g)) continue; seen.add(g); let a = TRI.get(g); if (!a) TRI.set(g, a = []); a.push(i); } });
}
function subDist(q, t) { // наименьшее расстояние правки от q до любого куска t
  const m = q.length; let prev = new Array(m + 1), cur = new Array(m + 1); for (let i = 0; i <= m; i++) prev[i] = i; let best = prev[m];
  for (let j = 1; j <= t.length; j++) { cur[0] = 0; for (let i = 1; i <= m; i++) cur[i] = Math.min(prev[i] + 1, cur[i - 1] + 1, prev[i - 1] + (q[i - 1] === t[j - 1] ? 0 : 1)); if (cur[m] < best) best = cur[m]; [prev, cur] = [cur, prev]; }
  return best;
}
async function search(heard) {
  await loadIndex();
  const q = [...strip(heard)]; if (q.length < 3) return [];
  const cnt = new Map(), qg = new Set(); for (let k = 0; k + 2 < q.length; k++) qg.add(q[k] + q[k + 1] + q[k + 2]);
  for (const g of qg) { const a = TRI.get(g); if (a) for (const i of a) cnt.set(i, (cnt.get(i) || 0) + 1); }
  const cand = [...cnt.entries()].sort((x, y) => y[1] - x[1]).slice(0, 220).map(x => x[0]);
  const res = cand.map(i => { const t = IDX[i].concat(i + 1 < IDX.length ? IDX[i + 1].slice(0, 40) : []); return [i, subDist(q, t) / q.length]; });
  res.sort((x, y) => x[1] - y[1]);
  return res.slice(0, 6);
}

self.onmessage = async e => {
  const { id, cmd, pcm } = e.data;
  try {
    if (cmd === 'load') { await loadModel(p => self.postMessage({ id, progress: p })); self.postMessage({ id, ok: true }); }
    else if (cmd === 'hear') { const r = await hear(pcm); self.postMessage({ id, ok: true, r }); }
    else if (cmd === 'search') { const r = await search(e.data.heard); self.postMessage({ id, ok: true, r }); }
    else if (cmd === 'mel') { const m = logMel(pcm); self.postMessage({ id, ok: true, r: { data: m.data, frames: m.frames } }); }
  } catch (err) { self.postMessage({ id, ok: false, err: String(err && err.message || err) }); }
};
