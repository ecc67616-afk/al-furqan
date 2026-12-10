/* Al-Furqan · проверка чтения с таджвидом прямо на телефоне.
   Модель: HisnLabs Tajweed v2 (Apache-2.0), обучена на основе Quran Muaalem (MIT) и tarteel-ai/whisper-base-ar-quran (Apache-2.0).
   Эталон произношения аятов рассчитан заранее фонетизатором quran-transcript (MIT), данные в data/qps/.
   Здесь: спектрограмма как у Whisper → модель (onnxruntime-web) → фонетическая запись → сравнение с эталоном → замечания. */
(function () {
  'use strict';
  const SR = 16000;

  /* ---------- модель в фоновом потоке ---------- */
  let wk = null, wid = 0, loaded = false, loading = null; const waits = {};
  function W() {
    if (!wk) { wk = new Worker('js/tj-worker.js?v=2'); wk.onmessage = e => { const w = waits[e.data.id]; if (!w) return; if (e.data.progress != null) { w.p && w.p(e.data.progress); return; } delete waits[e.data.id]; e.data.ok ? w.res(e.data.r) : w.rej(new Error(e.data.err)); }; wk.onerror = () => { Object.values(waits).forEach(w => w.rej(new Error('worker'))); for (const k in waits) delete waits[k]; wk = null; loaded = false; loading = null; }; }
    return wk;
  }
  const call = (cmd, pcm, p, extra) => new Promise((res, rej) => { const id = ++wid; waits[id] = { res, rej, p }; W().postMessage(Object.assign({ id, cmd, pcm }, extra || {}), pcm ? [pcm.buffer] : []); });
  const NAY = [7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  const toRef = i => { let s = 0; while (i >= NAY[s]) { i -= NAY[s]; s++; } return [s + 1, i + 1]; };
  // найти аят по прочитанному отрывку: [[сура, аят, точность 0..1], ...]
  async function find(heardS) { const r = await call('search', null, null, { heard: heardS }); return r.map(([i, d]) => toRef(i).concat([Math.max(0, 1 - d)])); }
  function loadModel(onProgress) { if (loaded) return Promise.resolve(); if (!loading) { loading = call('load', null, onProgress).then(() => { loaded = true; }); loading.catch(() => { loading = null; }); } return loading; }
  async function hear(pcm, onProgress) { await loadModel(onProgress); return call('hear', new Float32Array(pcm)); }
  const logMel = pcm => call('mel', new Float32Array(pcm));

  /* ---------- эталон аята ---------- */
  const REF = {};
  async function refSurah(n) {
    if (!REF[n]) REF[n] = fetch('data/qps/' + String(n).padStart(3, '0') + '.json').then(r => { if (!r.ok) throw new Error('ref'); return r.json(); });
    REF[n].catch(() => { delete REF[n]; });
    return REF[n];
  }

  /* ---------- сравнение (по движку imam.py из HisnLabs Tajweed v2, Apache-2.0; перенесено на JS, только Хафс) ---------- */
  const LONG = new Set(['ا', 'ۥ', 'ۦ']), HAR = new Set(['َ', 'ُ', 'ِ']), ONSET = 3;
  /* замечания на языке приложения: M(русский, английский, арабский) */
  const LG = (window.AF && AF.LANG) || 'ru', M = (ru, en, ar) => LG === 'en' ? en : LG === 'ar' ? ar : ru;
  const MADD_RU = { NormalMaddRule: M('Естественный мадд', 'Natural madd', 'المد الطبيعي'), MonfaselMaddRule: M('Мадд мунфасыль (раздельный)', 'Madd munfasil (separated)', 'المد المنفصل'), MottaselMaddRule: M('Мадд муттасыль (слитный)', 'Madd muttasil (joined)', 'المد المتصل'), MottaselMaddPauseRule: M('Мадд муттасыль при остановке', 'Madd muttasil when stopping', 'المد المتصل عند الوقف'), LazemMaddRule: M('Мадд лязим (обязательный)', 'Madd lazim (necessary)', 'المد اللازم'), AaredMaddRule: M('Мадд ʿарид (перед остановкой)', 'Madd ʿarid (before a stop)', 'المد العارض للسكون'), LeenMaddRule: M('Мадд лин (мягкий)', 'Madd leen (soft)', 'مد اللين') };
  const VOW = { 'َ': M('фатха (а)', 'fathah (a)', 'الفتحة'), 'ُ': M('дамма (у)', 'dammah (u)', 'الضمة'), 'ِ': M('касра (и)', 'kasrah (i)', 'الكسرة') };
  const cnt = n => n ? (LG === 'en' ? n + (n === 1 ? ' count' : ' counts') : LG === 'ar' ? n + (n === 1 ? ' حركة' : n === 2 ? ' حركتان' : ' حركات') : n + (n === 1 ? ' счёт' : n < 5 ? ' счёта' : ' счётов')) : M('без мадда', 'no madd', 'بلا مد');
  const readable = s => strip(s).replace(/ۥ/g, 'و').replace(/ۦ/g, 'ي').replace(/[ں]/g, 'ن').replace(/۾/g, 'م').replace(/[ڇ۪ـٲؙۜ]/g, '') || s;
  function strip(s) { let o = ''; for (const c of s) { if (o && o[o.length - 1] === c) continue; o += c; } return [...o].filter(c => !LONG.has(c) && !'ںڇ۾'.includes(c)).join(''); }
  // редакционное расстояние с операциями (как Levenshtein.opcodes)
  function opcodes(a, b) {
    const A = [...a], B = [...b], n = A.length, m = B.length, D = new Array((n + 1) * (m + 1));
    for (let i = 0; i <= n; i++) D[i * (m + 1)] = i; for (let j = 0; j <= m; j++) D[j] = j;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i * (m + 1) + j] = Math.min(D[(i - 1) * (m + 1) + j] + 1, D[i * (m + 1) + j - 1] + 1, D[(i - 1) * (m + 1) + j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1));
    const ops = []; let i = n, j = m;
    while (i > 0 || j > 0) {
      const d = D[i * (m + 1) + j];
      if (i > 0 && j > 0 && d === D[(i - 1) * (m + 1) + j - 1] + (A[i - 1] === B[j - 1] ? 0 : 1)) { ops.push([A[i - 1] === B[j - 1] ? 'equal' : 'replace', i - 1, j - 1]); i--; j--; }
      else if (i > 0 && d === D[(i - 1) * (m + 1) + j] + 1) { ops.push(['delete', i - 1, j]); i--; }
      else { ops.push(['insert', i, j - 1]); j--; }
    }
    ops.reverse();
    const blocks = [];
    for (const [t, x, y] of ops) {
      const last = blocks[blocks.length - 1];
      const ni = t === 'insert' ? x : x + 1, nj = t === 'delete' ? y : y + 1;
      if (last && last[0] === t && last[2] === (t === 'insert' ? x : x) && last[4] === (t === 'delete' ? y : y)) { last[2] = ni; last[4] = nj; }
      else blocks.push([t, t === 'insert' ? x : x, ni, t === 'delete' ? y : y, nj]);
    }
    return { blocks, dist: D[n * (m + 1) + m] };
  }
  function boundaries(ref, heard) {
    const R = [...ref].length, b = new Array(R + 1).fill(0);
    for (const [, i1, i2, j1, j2] of opcodes(ref, heard).blocks) for (let k = i1; k <= i2; k++) b[k] = j1 + (i2 > i1 ? Math.round((k - i1) * (j2 - j1) / (i2 - i1)) : 0);
    b[R] = [...heard].length; return b;
  }
  function run(H, a, b, c) {
    let k = -1; for (let x = a; x < b; x++) if (H[x] === c) { k = x; break; }
    if (k < 0) return [0, a, a];
    let s = k, e = k; while (s > 0 && H[s - 1] === c) s--; while (e < H.length && H[e] === c) e++;
    return [e - s, s, e];
  }
  const dur = (H, T, s, e) => Math.max(0, T[Math.min(e, T.length - 1)] - (s && HAR.has(H[s - 1]) ? T[s - 1] : T[s]));
  const SESSION = [];
  function tempo(units, ends, H, b, T) {
    if (!T || T.length !== H.length + 1) return null;
    const nat = [];
    for (const u of units) if (u[2] === 'madd' && u[6] === 'NormalMaddRule' && !ends.includes(u[3])) { const [n, s, e] = run(H, Math.max(0, b[u[0]] - 1), Math.min(H.length, b[u[1]] + 1), u[7]); if (n >= 1 && n <= 3) nat.push(dur(H, T, s, e)); }
    const own = nat.filter(d => d > .08 && d < 2);
    SESSION.push(...own); SESSION.splice(0, Math.max(0, SESSION.length - 40));
    const src = (own.length >= 2 ? own : SESSION.length >= 3 ? SESSION : []).slice().sort((x, y) => x - y);
    return src.length ? src[src.length >> 1] / 2 : null;
  }
  function listen(ref, heardS, probs, times, opts) {
    opts = opts || {}; const minP = opts.minProb != null ? opts.minProb : .3, minJ = opts.minProbJali != null ? opts.minProbJali : .7;
    const P = [...ref.p], H = [...heardS], b = boundaries(ref.p, heardS), W = ref.w.length;
    ref = Object.assign({}, ref, { sp: ref.sp.map(([a, z]) => [Math.min(a, P.length), Math.min(z, P.length)]) });
    const notes = ref.w.map(() => []), covered = new Array(P.length).fill(false);
    const unsure = (hs, he, thr) => { if (!probs || !probs.length) return false; const seg = probs.slice(Math.max(0, hs - 1), Math.min(probs.length, he + 1)); return seg.length > 0 && Math.min(...seg) < (thr != null ? thr : minP); };
    const add = (w, rule, sev, msg, hs, he) => { if (unsure(hs, he)) return; notes[w].push({ rule, sev, msg }); };
    const moreNun = (u, hs, he) => H.slice(Math.max(0, hs - 2), he).filter(c => c === 'ن').length > P.slice(Math.max(0, u[0] - 2), u[1]).filter(c => c === 'ن').length;
    const unit = tempo(ref.u, ref.ends || [W - 1], H, b, times), seen = {};
    // паузы в чтении (тишина ≥ 0,45 с) там, где знака вакфа нет: конец слова перед паузой и начало следующего не судим
    const edge = new Set();
    if (times && times.length === H.length + 1) {
      const inv = j => { let k = 0; while (k < b.length - 1 && b[k + 1] <= j) k++; return k; };
      for (let j = 1; j < H.length; j++) if (times[j] - times[j - 1] >= .45) {
        const r = inv(j); for (let x = Math.max(0, r - 3); x < Math.min(P.length, r + ONSET); x++) edge.add(x);
      }
    }
    for (const u of ref.u) {
      const [s, e, kind, w, golden, allowed, rule, ch] = u;
      for (let x = s; x < e; x++) covered[x] = true;
      const hs = b[s], he = b[e];
      if (kind !== 'madd' && edge.has(s)) continue;
      if (kind === 'madd') {
        let [n, rs, re] = run(H, Math.max(0, hs - 1), Math.min(H.length, he + 1), ch);
        if (rule.startsWith('Leen') && n > 0) n++;
        const sym = n;
        if (n === 4 || n === 5) { if (unit) { const tc = dur(H, times, rs, re) / unit; n = tc >= 8.3 ? 6 : tc >= 7 ? 5 : 4; } else if (Math.max(...allowed) >= 6) n = Math.max(n, Math.min(6, Math.max(...allowed))); }
        (seen[rule] = seen[rule] || []).push([w, sym]);
        const near = allowed.reduce((p, a) => Math.abs(a - n) < Math.abs(p - n) ? a : p, allowed[0]);
        if (n === 0 && !rule.startsWith('Leen')) add(w, rule, 'jali', MADD_RU[rule] + M(': мадд пропущен, гласную нужно протянуть', ': madd skipped, the vowel must be lengthened', ': سقط المد، ويجب مد الحرف'), hs, he);
        else if (Math.abs(n - near) > 1 && !unsure(hs, he)) notes[w].push({ rule, sev: 'khafi', msg: MADD_RU[rule] + ': ' + cnt(n) + M(' вместо ', ' instead of ', ' بدل ') + cnt(allowed.includes(golden) ? golden : near) });
      } else if (kind === 'qalqalah') {
        if (!H.slice(Math.max(0, hs - 1), he + 1).includes('ڇ')) add(w, 'qalqalah', 'khafi', M('Не слышно калькали на ', 'No qalqalah heard on ', 'لم تُسمع القلقلة على ') + (P[s - 1] || '') + M(': звук должен «отскочить»', ': the sound should “bounce”', ': يجب أن يضطرب الصوت'), hs, he);
      } else if (kind === 'ikhfa') {
        const [n] = run(H, hs, Math.max(he, hs + 1), 'ں');
        if (n === 0 && H.slice(hs, he + 1).includes('ن')) add(w, 'ikhfa', 'khafi', M('Ихфа: нун прочитан ясно, а нужно скрыть его с гунной', 'Ikhfa: nun read clearly; it should be hidden with ghunnah', 'إخفاء: أُظهرت النون، والصواب إخفاؤها مع الغنة'), hs, he);
        else if (n && n < golden - 1) add(w, 'ikhfa', 'khafi', M('Ихфа: гунна слишком короткая', 'Ikhfa: ghunnah too short', 'إخفاء: الغنة قصيرة'), hs, he);
      } else if (kind === 'ikhfa_meem') {
        if (!H.slice(Math.max(0, hs - 1), he + 1).includes('۾') && H.slice(hs, he + 1).includes('م')) add(w, 'ikhfa_meem', 'khafi', M('Ихфа мима: перед ب мим скрывается с гунной', 'Ikhfa of mim: before ب the mim is hidden with ghunnah', 'إخفاء شفوي: تُخفى الميم قبل الباء مع الغنة'), hs, he);
      } else if (kind === 'iqlab') {
        if (!H.slice(Math.max(0, hs - 1), he + 1).includes('۾')) add(w, 'iqlab', 'khafi', M('Икляб: перед ب нун превращается в скрытый мим с гунной', 'Iqlab: before ب the nun becomes a hidden mim with ghunnah', 'إقلاب: تُقلب النون قبل الباء ميمًا مخفاة مع الغنة'), hs, he);
      } else if (kind === 'ghunnah' || kind === 'idgham_ghunnah') {
        const [n] = run(H, Math.max(0, hs - 1), Math.min(H.length, he + 1), ch);
        if (kind === 'idgham_ghunnah' && ch !== 'ن' && moreNun(u, hs, he)) add(w, 'idgham', 'khafi', M('Идгам: нун прочитан, а нужно слить его с ', 'Idgham: nun was read; it should merge into ', 'إدغام: نُطقت النون، والصواب إدغامها في ') + readable(ch), hs, he);
        else if (n < golden) add(w, kind, 'khafi', kind === 'ghunnah' ? M('Гунна короткая: тяните носовой звук 2 счёта', 'Ghunnah too short: hold the nasal sound for 2 counts', 'الغنة قصيرة: امدد صوت الخيشوم حركتين') : M('Идгам с гунной: гунны не слышно', 'Idgham with ghunnah: no ghunnah heard', 'إدغام بغنة: لم تُسمع الغنة'), hs, he);
      } else if (kind === 'shadda' || kind === 'idgham') {
        const [n] = run(H, Math.max(0, hs - 1), Math.min(H.length, he + 1), ch);
        if (kind === 'idgham' && moreNun(u, hs, he)) add(w, 'idgham', 'khafi', M('Идгам: нун прочитан, а нужно слить его с ', 'Idgham: nun was read; it should merge into ', 'إدغام: نُطقت النون، والصواب إدغامها في ') + readable(ch), hs, he);
        else if (n === 1) add(w, 'shadda', 'jali', M('Не слышна шадда на букве ', 'No shaddah heard on ', 'لم تُسمع الشدة على حرف ') + readable(ch), hs, he);
      }
    }
    for (const [tag, i1, i2, j1, j2] of opcodes(ref.p, heardS).blocks) {
      if (tag === 'equal') continue;
      const exp = P.slice(i1, i2).join(''), got = H.slice(j1, j2).join('');
      const okSet = new Set([...exp, ...LONG, 'ڇ', 'ں', '۾', 'ن', 'م']);
      if (i2 > i1 && covered.slice(i1, i2).every(Boolean) && (!got || [...got].every(c => okSet.has(c)))) continue;
      if (tag === 'insert' && ref.u.some(u => u[2] === 'madd' && u[0] <= i1 && i1 <= u[1] && [...got].every(c => c === u[7]))) continue;
      const w = (() => { for (let k = 0; k < ref.sp.length; k++) if (ref.sp[k][0] <= i1 && i1 < ref.sp[k][1]) return k; return W - 1; })();
      if (i1 < ONSET || edge.has(i1)) continue;
      const ec = strip(exp), gc = strip(got);
      if (ec === gc || unsure(j1, j2, minJ)) continue;
      if (tag === 'replace' && ec.length === 1 && gc.length === 1 && HAR.has(ec) && HAR.has(gc)) notes[w].push({ rule: 'vowel', sev: 'jali', msg: M('Огласовка: ', 'Vowel: ', 'الحركة: ') + VOW[gc] + M(' вместо ', ' instead of ', ' بدل ') + VOW[ec] });
      else if (tag === 'replace') notes[w].push({ rule: 'letter', sev: 'jali', msg: M('Прочитано «', 'Read “', 'قُرئ «') + readable(got) + M('» вместо «', '” instead of “', '» بدل «') + readable(exp) + M('»', '”', '»') });
      else if (tag === 'delete') { if ([...exp].every(c => LONG.has(c) || HAR.has(c)) && exp.length === 1) continue; if (i2 >= P.length - 1) continue; /* последний звук записи часто обрезан */ notes[w].push({ rule: 'dropped', sev: 'jali', msg: M('Пропущен звук «', 'Missing sound “', 'سقط الصوت «') + readable(exp) + M('»', '”', '»') }); }
      else if (tag === 'insert') {
        if (i1 === 0 || i1 === P.length) continue;
        if ([...got].every(c => LONG.has(c))) { if (got.length >= 2) notes[w].push({ rule: 'madd_added', sev: 'khafi', msg: M('Гласная протянута там, где мадда нет', 'A vowel was lengthened where there is no madd', 'مُدّ حرف في موضع لا مد فيه') }); continue; }
        if (got.length === 1 && HAR.has(got)) continue;
        notes[w].push({ rule: 'added', sev: 'jali', msg: M('Лишний звук «', 'Extra sound “', 'صوت زائد «') + readable(got) + M('»', '”', '»') });
      }
    }
    for (let k = 0; k < ref.sp.length; k++) { const [a, z] = ref.sp[k]; if (z > a && b[z] - b[a] <= Math.max(0, (z - a) >> 2)) notes[k] = [{ rule: 'word', sev: 'jali', msg: M('Слово не прозвучало', 'The word was not heard', 'لم تُسمع الكلمة') }]; }
    for (const rule of ['MonfaselMaddRule', 'MottaselMaddRule', 'AaredMaddRule']) {
      const sn = seen[rule]; if (!sn || sn.length < 2) continue;
      const lens = sn.map(x => x[1]).filter(Boolean); if (!lens.length || Math.max(...lens) - Math.min(...lens) < 2) continue;
      const avg = Math.round(lens.reduce((a, c) => a + c, 0) / lens.length), w = sn.reduce((p, x) => Math.abs(x[1] - avg) > Math.abs(p[1] - avg) ? x : p)[0];
      notes[w].push({ rule: rule + ':uneven', sev: 'khafi', msg: MADD_RU[rule] + M(': держите одинаковую длину (', ': keep the same length (', ': التزم مقدارًا واحدًا (') + lens.join(' / ') + ')' });
    }
    // слово, прочитанное совсем не так (много явных ошибок): одно понятное замечание вместо россыпи мелких
    for (let k = 0; k < W; k++) {
      const j = notes[k].filter(n => n.sev === 'jali' && n.rule !== 'word');
      if (j.length >= 3) { const [a, z] = ref.sp[k], hw = readable(H.slice(b[a], b[z]).join('')); notes[k] = [{ rule: 'wordwrong', sev: 'jali', msg: M('Слово прочитано неверно', 'The word was read incorrectly', 'قُرئت الكلمة خطأً') + (hw ? M(': прозвучало «', ': heard “', ': سُمع «') + hw + M('»', '”', '»') : '') }]; }
    }
    return ref.w.map((word, k) => ({ word, ok: !notes[k].length, jali: notes[k].some(n => n.sev === 'jali'), notes: notes[k] }));
  }
  // где чтец остановился на знаках вакфа: на каждой паузе последнее слово читается в паузальной форме,
  // поэтому сверяем с эталоном нужного отрезка (выбираем остановки, которые заметно лучше объясняют услышанное)
  function recited(ay, heardS) {
    if (!ay.g || !ay.b) return ay;
    const B = ay.b, n = ay.w.length, seg = (a, b) => (a === 0 && b === n) ? ay : ay.g[a + '-' + b];
    const cost = st => { const pts = [0, ...st, n]; let p = ''; for (let i = 0; i + 1 < pts.length; i++) { const r = seg(pts[i], pts[i + 1]); if (!r) return Infinity; p += r.p; } return opcodes(p, heardS).dist; };
    let stops = [], best = cost(stops);
    for (;;) {
      let cand = null, cc = best;
      for (const x of B.slice(1, -1)) if (!stops.includes(x)) { const st = [...stops, x].sort((a, b) => a - b), c = cost(st); if (c < cc) { cc = c; cand = st; } }
      if (!cand || cc > best - 3) break;
      best = cc; stops = cand;
    }
    if (!stops.length) return ay;
    const pts = [0, ...stops, n], out = { w: [], p: '', sp: [], u: [], ends: [] };
    for (let i = 0; i + 1 < pts.length; i++) {
      const r = seg(pts[i], pts[i + 1]), o = [...out.p].length, w0 = out.w.length;
      out.w = out.w.concat(r.w || ay.w.slice(pts[i], pts[i + 1]));
      out.sp = out.sp.concat(r.sp.map(([a, b]) => [a + o, b + o]));
      out.u = out.u.concat(r.u.map(u => [u[0] + o, u[1] + o, u[2], u[3] + w0, u[4], u[5], u[6], u[7]]));
      out.p += r.p; out.ends.push(out.w.length - 1);
    }
    return out;
  }
  // сколько слов уже прочитано (для режима «по памяти»): позиция конца услышанного в эталоне
  function reached(ref, heardS) {
    if (!heardS) return -1;
    const b = boundaries(ref.p, heardS), H = [...heardS].length, R = [...ref.p].length; let r = -1;
    for (let k = 0; k < ref.sp.length; k++) { const a = Math.min(ref.sp[k][0], R), z = Math.min(ref.sp[k][1], R); if (z > a && b[z] <= H && b[z] - b[a] > (z - a) >> 1) r = k; }
    return r;
  }

  /* ---------- запись с микрофона: фразы режутся по паузам и распознаются сразу ---------- */
  async function recorder(onSegment) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') try { await ctx.resume(); } catch (e) {}
    const src = ctx.createMediaStreamSource(stream), rate = ctx.sampleRate;
    await ctx.audioWorklet.addModule('js/rec-worklet.js');
    const node = new AudioWorkletNode(ctx, 'af-rec'), mute = ctx.createGain(); mute.gain.value = 0;
    const bufs = [], lv = []; let cutB = 0, peak = 0, stopped = false;
    node.port.onmessage = e => {
      if (stopped) return;
      const d = e.data; bufs.push(d);
      let s2 = 0; for (let i = 0; i < d.length; i += 4) s2 += d[i] * d[i]; const l = Math.sqrt(s2 / (d.length / 4)); lv.push(l); peak = Math.max(peak * .995, l);
      const thr = Math.max(.006, peak * .12), B = bufs.length, quiet = 5; // ≈0,43 с тишины
      let voiced = 0; for (let k = cutB; k < B; k++) if (lv[k] > thr) voiced++;
      if (B - cutB > 16 && voiced >= 10 && lv.slice(-quiet).every(x => x < thr)) { const a = cutB, z = B - 2; cutB = z; onSegment && onSegment(a, z); }
      else if (B - cutB > Math.floor(26 * rate / 4096)) { const a = cutB, z = B; cutB = z; onSegment && onSegment(a, z); } // слишком длинная фраза без паузы
    };
    src.connect(node); node.connect(mute); mute.connect(ctx.destination);
    async function slice(a, z) { // буферы [a, z) → 16 кГц
      let n = 0; for (let k = a; k < z; k++) n += bufs[k].length; const all = new Float32Array(n); let o = 0; for (let k = a; k < z; k++) { all.set(bufs[k], o); o += bufs[k].length; }
      if (rate === SR || !n) return all;
      const m = Math.ceil(n * SR / rate), oc = new OfflineAudioContext(1, m, SR), buf = oc.createBuffer(1, n, rate); buf.copyToChannel(all, 0);
      const s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start(); return (await oc.startRendering()).getChannelData(0);
    }
    return {
      slice, pending: () => [cutB, bufs.length], t: k => k * 4096 / rate, level: () => lv.length ? lv[lv.length - 1] / Math.max(.02, peak) : 0, seconds: () => bufs.length * 4096 / rate,
      finish() { stopped = true; const a = cutB, z = bufs.length; cutB = z; this.stop(); return [a, z]; },
      stop() { stopped = true; try { node.disconnect(); src.disconnect(); } catch (e) {} stream.getTracks().forEach(t => t.stop()); ctx.close().catch(() => {}); }
    };
  }
  // склеить распознанные фразы в одну запись (время каждой фразы от начала чтения)
  function joinHeard(parts) {
    let s = '', probs = [], times = [];
    parts.forEach(p => { s += p.s; probs = probs.concat(p.probs); times = times.concat(p.times.slice(0, -1).map(t => t + p.t0)); });
    const last = parts[parts.length - 1]; times.push(last ? last.times[last.times.length - 1] + last.t0 : 0);
    return { s, probs, times };
  }
  function ready() { return loaded; }
  async function cached() { try { return !!(window.caches && await caches.match(new URL('models/tajweed-v2-int8.onnx', location.href).href)); } catch (e) { return false; } }

  window.AFTJ = { logMel, loadModel, hear, find, refSurah, listen, recited, reached, recorder, joinHeard, ready, cached, opcodes };
})();
