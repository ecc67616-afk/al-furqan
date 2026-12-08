/* Al-Furqan — приложение */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad3 = n => String(n).padStart(3, '0');
  const API = 'https://api.alquran.cloud/v1/';
  const AYAH_AUDIO = n => 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/' + n + '.mp3';
  const AR_DIG = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ---------- хранилище ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('af.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('af.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const S = Object.assign({ wall: 'w6', city: AF.CITIES[0], method: 'UmmAlQura', madhab: 'Shafi', reciter: 'afs', lastSurah: 1 }, store.get('settings', {}));
  const saveS = () => store.set('settings', S);

  /* ---------- иконки ---------- */
  const I = (p, s = 22, sw = 1.7, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const F = (d, s = 22, c = '#fff') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="${c}"/></svg>`;
  const IC = {
    back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12h2.2M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M5.5 18.5l1.6-1.6M16.9 7.1l1.6-1.6"/>',
    moon: '<path d="M15 3.5a8.5 8.5 0 1 0 5.5 14 7 7 0 0 1-5.5-14z"/>',
    mosque: '<path d="M5 20.5V13a7 7 0 0 1 14 0v7.5zM12 6V3.6M3 20.5h18M10 20.5v-3a2 2 0 0 1 4 0v3"/>',
    bed: '<path d="M3 18h18M5 18v-4a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M7 11V8h4v3"/>',
    book: '<path d="M4 6c3-1 6-1 8 1 2-2 5-2 8-1v12c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 7v12"/>',
    bm: '<path d="M6 4h12v17l-6-4-6 4z"/>', heart: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>', reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', rep: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>', compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    quiz: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M9.5 8.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 15.5v.01"/>',
    home: '<path d="M3.5 11.2 12 4l8.5 7.2V20a1 1 0 0 1-1 1h-5v-5.5h-5V21h-5a1 1 0 0 1-1-1z"/>',
    zikr: '<circle cx="12" cy="11" r="7" stroke-opacity=".45"/><circle cx="12" cy="4" r="1.3" fill="currentColor"/><circle cx="18.1" cy="7.5" r="1.3" fill="currentColor"/><circle cx="18.1" cy="14.5" r="1.3" fill="currentColor"/><circle cx="5.9" cy="7.5" r="1.3" fill="currentColor"/><circle cx="5.9" cy="14.5" r="1.3" fill="currentColor"/><path d="M12 18v3"/>',
    more: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>'
  };
  const PLAY = 'M8 5v14l11-7z', PAUSE = 'M7 4h4.2v16H7zM12.8 4H17v16h-4.2z';
  const PRAYER_IC = {
    fajr: '<path d="M14.5 4.5a7.5 7.5 0 1 0 5 12.3 6.2 6.2 0 0 1-5-12.3z"/><path d="M19 3.5v3M17.5 5h3"/>',
    sunrise: '<path d="M3 18.5h18M7 18.5a5 5 0 0 1 10 0M12 3.5v4M10.2 5.3 12 3.5l1.8 1.8M4.6 12.8l1.6 1M19.4 12.8l-1.6 1"/>',
    dhuhr: IC.sun, asr: '<circle cx="12" cy="13" r="3.6"/><path d="M12 5.6v2M6.6 7.6l1.4 1.4M17.4 7.6 16 9M4.6 13h2M17.4 13h2M5 19.5h14"/>',
    maghrib: '<path d="M3 17h18M7 17a5 5 0 0 1 10 0M12 3.5v4M10.2 5.7 12 7.5l1.8-1.8M7 20.5h10"/>',
    isha: '<path d="M13.5 4a8 8 0 1 0 6.5 12.6A6.6 6.6 0 0 1 13.5 4z"/><path d="M18.5 4.5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/>'
  };
  function medal(n, size = 38) {
    let pts = [];
    for (let i = 0; i < 24; i++) { const a = Math.PI * i / 12 - Math.PI / 2, r = i % 2 ? 15.2 : 17; pts.push((18 + r * Math.cos(a)).toFixed(2) + ',' + (18 + r * Math.sin(a)).toFixed(2)); }
    return `<span class="medal" style="width:${size}px;height:${size}px"><svg viewBox="0 0 36 36" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="mg${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2410"/><stop offset="1" stop-color="#B8822E"/></linearGradient></defs><polygon points="${pts.join(' ')}" fill="url(#mg${n})" stroke="#F3D99C" stroke-width="1.2" stroke-linejoin="round"/><circle cx="18" cy="18" r="11.5" fill="none" stroke="#F3D99C" stroke-opacity=".4" stroke-width=".8"/></svg><b style="font-size:${n > 99 ? 10.5 : 12.5}px">${n}</b></span>`;
  }
  function mono(r, size = 56) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="flex:none"><defs><radialGradient id="mr${r.id}${size}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#C9963E"/><stop offset=".55" stop-color="#6a4416"/><stop offset="1" stop-color="#2a1606"/></radialGradient><linearGradient id="mt${r.id}${size}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1CF"/><stop offset="1" stop-color="#F0C46A"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="url(#mr${r.id}${size})" stroke="url(#mt${r.id}${size})" stroke-width="2.5"/><circle cx="50" cy="50" r="40" fill="none" stroke="url(#mt${r.id}${size})" stroke-opacity=".35"/><text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="Amiri" font-weight="700" font-size="46" fill="url(#mt${r.id}${size})">${r.l}</text></svg>`;
  }
  const top = (title, back = '#/', right = '') => `<div class="top"><a href="${back}" class="ib g press" aria-label="Назад">${I(IC.back, 18, 2)}</a><div class="t sh">${esc(title)}</div><div style="min-width:42px;display:flex;justify-content:flex-end">${right}</div></div>`;
  let toastT;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }

  /* ---------- фон ---------- */
  function applyWall() {
    const w = AF.WALLS.find(x => x.id === S.wall) || AF.WALLS[0];
    const bg = $('#bg'), b2 = $('#bg2'), x = w.pos.split(' ')[0];
    bg.style.backgroundImage = b2.style.backgroundImage = `url(img/walls/${w.id}.jpg)`; bg.style.backgroundPosition = w.pos;
    document.documentElement.style.setProperty('--wx', x);
    if (w.H) { document.documentElement.style.setProperty('--wH', w.H + 'vh'); document.documentElement.style.setProperty('--wT', w.top + 'vh'); bg.classList.add('fit'); b2.classList.add('fit'); }
    else { bg.classList.remove('fit'); b2.classList.remove('fit'); }
  }

  /* ---------- сеть с кэшем ---------- */
  async function getJSON(url, key) {
    const c = key && store.get('c.' + key);
    if (c) return c;
    const r = await fetch(url); if (!r.ok) throw new Error('net');
    const j = await r.json(); if (j.code !== 200) throw new Error('api');
    if (key) store.set('c.' + key, j.data);
    return j.data;
  }
  const surahList = () => getJSON(API + 'surah', 'surahs');
  const surahText = n => getJSON(API + 'surah/' + n + '/editions/quran-uthmani,ru.kuliev', 's' + n);
  const ayahText = ref => getJSON(API + 'ayah/' + ref + '/editions/quran-uthmani,ru.kuliev', 'a' + ref);
  const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  function cleanAyah(text, surah, idx) {
    let t = text.replace(/^﻿/, '');
    if (idx === 0 && surah !== 1 && surah !== 9 && t.startsWith('بِسْمِ')) { const w = t.split(' '); if (w.length > 4) t = w.slice(4).join(' '); }
    return t;
  }
  const errBox = (msg = 'Нет соединения. Проверьте интернет и попробуйте снова.') => `<div class="gd a" style="padding:18px;text-align:center"><div style="font-weight:600">Не удалось загрузить</div><div class="muted" style="font-size:13.5px;margin-top:6px">${msg}</div><button class="btn gold press" style="width:100%;margin-top:14px" onclick="location.reload()">Повторить</button></div>`;

  /* ---------- намазы ---------- */
  const PR = [['fajr', 'Фаджр'], ['sunrise', 'Восход'], ['dhuhr', 'Зухр'], ['asr', 'Аср'], ['maghrib', 'Магриб'], ['isha', 'Иша']];
  function times(date) {
    const coords = new adhan.Coordinates(S.city.lat, S.city.lng);
    const p = (adhan.CalculationMethod[S.method] || adhan.CalculationMethod.UmmAlQura)();
    p.madhab = S.madhab === 'Hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    return new adhan.PrayerTimes(coords, date || new Date(), p);
  }
  const hm = d => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', hour12: false });
  function nextPrayer() {
    const now = new Date(); const t = times(now);
    for (const [k, nm] of PR) { if (k !== 'sunrise' && t[k] > now) return { k, nm, at: t[k], cur: t.currentPrayer() }; }
    const tm = new Date(now.getTime() + 864e5); const t2 = times(tm);
    return { k: 'fajr', nm: 'Фаджр', at: t2.fajr, cur: 'isha' };
  }
  function hijri() {
    try { return new Intl.DateTimeFormat('ru-RU-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(' г. х.', ' г.х.'); } catch (e) { return ''; }
  }
  const fmtLeft = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':'); };

  /* ---------- аудио ---------- */
  const audio = new Audio(); audio.preload = 'none';
  const P = { mode: null, reciter: null, surah: null, ayahs: null, ayahIdx: -1, repeat: false, rate: 1 };
  const recById = id => AF.RECITERS.find(r => r.id === id) || AF.RECITERS[0];
  function playSurah(n, recId) {
    const r = recById(recId || S.reciter); S.reciter = r.id; S.lastSurah = n; saveS();
    Object.assign(P, { mode: 'surah', reciter: r, surah: n, ayahs: null, ayahIdx: -1 });
    audio.src = r.server + pad3(n) + '.mp3'; audio.playbackRate = P.rate; audio.play().catch(() => toast('Не удалось воспроизвести'));
    mediaMeta(); updPlayers();
  }
  function playAyahs(n, ayahs, idx) {
    Object.assign(P, { mode: 'ayah', reciter: recById('afs'), surah: n, ayahs, ayahIdx: idx });
    audio.src = AYAH_AUDIO(ayahs[idx].number); audio.playbackRate = P.rate; audio.play().catch(() => toast('Не удалось воспроизвести'));
    mediaMeta(); updPlayers(); hlAyah();
  }
  function toggle() { if (!audio.src) { playSurah(S.lastSurah || 1); return; } audio.paused ? audio.play() : audio.pause(); }
  function step(d) {
    if (P.mode === 'ayah' && P.ayahs) { const i = P.ayahIdx + d; if (i >= 0 && i < P.ayahs.length) playAyahs(P.surah, P.ayahs, i); return; }
    const n = (P.surah || S.lastSurah || 1) + d; if (n >= 1 && n <= 114) playSurah(n);
  }
  audio.addEventListener('ended', () => {
    if (P.mode === 'ayah' && P.ayahs) { if (P.ayahIdx + 1 < P.ayahs.length) playAyahs(P.surah, P.ayahs, P.ayahIdx + 1); else { P.ayahIdx = -1; hlAyah(); updPlayers(); } return; }
    if (P.repeat) { audio.currentTime = 0; audio.play(); } else if (P.surah < 114) playSurah(P.surah + 1);
  });
  ['play', 'pause'].forEach(e => audio.addEventListener(e, updPlayers));
  audio.addEventListener('timeupdate', updProg);
  audio.addEventListener('error', () => { if (audio.src) toast('Аудио недоступно, проверьте интернет'); });
  function mediaMeta() {
    if (!('mediaSession' in navigator) || !P.surah) return;
    const sn = (store.get('c.surahs') || [])[P.surah - 1];
    navigator.mediaSession.metadata = new MediaMetadata({ title: P.surah + '. ' + (sn ? sn.englishName : 'Сура'), artist: P.reciter.ru, album: 'Al-Furqan', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
  }
  function updPlayers() {
    $$('[data-pp]').forEach(b => b.innerHTML = F(audio.paused ? PLAY : PAUSE, +b.dataset.pp || 20, b.dataset.c || '#fff'));
    $$('[data-ptitle]').forEach(e => { const sn = (store.get('c.surahs') || [])[(P.surah || S.lastSurah || 1) - 1]; e.textContent = (P.surah || S.lastSurah || 1) + '. ' + (sn ? sn.englishName : 'Аль-Фатиха'); });
    $$('[data-prec]').forEach(e => e.textContent = (P.reciter || recById(S.reciter)).ru);
  }
  function updProg() {
    const d = audio.duration || 0, c = audio.currentTime || 0, p = d ? c / d * 100 : 0;
    $$('[data-prog] i').forEach(e => e.style.width = p + '%'); $$('[data-prog] b').forEach(e => e.style.left = p + '%');
    const f = s => isFinite(s) ? (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + String(Math.floor(s % 3600 / 60)).padStart(s >= 3600 ? 2 : 1, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
    $$('[data-tcur]').forEach(e => e.textContent = f(c)); $$('[data-tdur]').forEach(e => e.textContent = f(d));
  }
  function hlAyah() {
    $$('[data-ai]').forEach(e => e.classList.toggle('cur', P.mode === 'ayah' && +e.dataset.s === P.surah && +e.dataset.ai === P.ayahIdx));
    const cur = $('[data-ai].cur'); if (cur) cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $$('[data-aylabel]').forEach(e => e.textContent = P.mode === 'ayah' && P.ayahIdx >= 0 ? 'Читается аят ' + (P.ayahIdx + 1) + ' из ' + P.ayahs.length : 'Нажмите на аят, чтобы слушать');
  }

  /* ---------- экраны ---------- */
  const V = {};
  let ticker;

  V.home = () => {
    const np = nextPrayer(), t = times();
    const cells = PR.map(([k, nm]) => `<div class="c ${np.cur === k ? 'on' : ''}">${I(PRAYER_IC[k], 24, 1.7, np.cur === k ? '#F3C766' : '#fff')}<span class="tm sh">${hm(t[k])}</span><span class="nm sh">${nm}</span><span class="bar"></span></div>`).join('');
    const tiles = [['quran', 'Коран', '#/quran'], ['listen', 'Слушать', '#/listen'], ['tasbih', 'Азкары', '#/azkar'], ['names', '99 имён', '#/names'], ['kaaba', 'Кааба', '#/qibla'], ['quiz', 'Викторина', '#/quiz']]
      .map(([i, l, h], k) => `<a href="${h}" class="tile g press a d${3 + (k > 2 ? 1 : 0)}"><img src="img/ic/${i}.png" alt=""><span class="sh">${l}</span></a>`).join('');
    const r = recById(S.reciter);
    return `<div class="homeWrap"><div class="hhead"><img class="logo" src="img/mark.png" alt="Al-Furqan"><a href="#/settings" class="pill g press sh">${I(IC.pin, 16, 1.8, '#F3C766')}${esc(S.city.name)}</a></div>
      <div class="count sh a"><span style="font-size:13.5px;opacity:.92">до ${np.nm === 'Фаджр' ? 'Фаджра' : np.nm === 'Зухр' ? 'Зухра' : np.nm === 'Аср' ? 'Асра' : np.nm === 'Магриб' ? 'Магриба' : 'Иши'}</span><span class="n" id="left">${fmtLeft(np.at - new Date())}</span></div>
      <div class="hijri sh muted">${hijri()}</div>
      <div class="homeSpacer"></div>
      <div class="stack">
        <div class="g pray a d1">${cells}</div>
        <div class="g mini a d2"><a href="#/player" class="cover press" style="background:radial-gradient(circle at 35% 30%,#3b2e1c,#120d07);box-shadow:inset 0 0 0 1.5px rgba(243,199,102,.5)">${mono(r, 56)}</a>
          <a href="#/player" class="grow sh press"><div style="font-size:16px;font-weight:600" data-ptitle></div><div class="muted" style="font-size:12.5px;margin-top:2px" data-prec></div></a>
          <button class="rb press" data-act="prev" aria-label="Назад">${F('M5 4h2.6v16H5zM20 4.6v14.8L8.6 12z', 15)}</button>
          <button class="playb press" data-act="toggle" data-pp="20" aria-label="Играть"></button>
          <button class="rb press" data-act="next" aria-label="Вперёд">${F('M16.4 4H19v16h-2.6zM4 4.6v14.8L15.4 12z', 15)}</button></div>
        <div class="tiles">${tiles}</div></div></div>`;
  };
  V.home.after = () => {
    clearInterval(ticker);
    let np = nextPrayer();
    ticker = setInterval(() => { const el = $('#left'); if (!el) return clearInterval(ticker); const ms = np.at - new Date(); if (ms <= 0) { render(); return; } el.textContent = fmtLeft(ms); }, 1000);
    surahList().then(updPlayers).catch(() => {});
  };

  V.quran = () => `${top('Коран', '#/')}<label class="search g"><span class="dim">${I(IC.search, 18)}</span><input id="q" type="search" placeholder="Поиск по сурам" autocomplete="off"></label>
    <div id="slist" class="stack" style="margin-top:12px"><div class="spin"></div></div>`;
  V.quran.after = async () => {
    try {
      const list = await surahList();
      const draw = q => {
        q = (q || '').trim().toLowerCase();
        $('#slist').innerHTML = list.filter(s => !q || String(s.number) === q || s.englishName.toLowerCase().includes(q) || AF.SURA_RU[s.number - 1].toLowerCase().includes(q) || s.name.includes(q)).map(s =>
          `<a href="#/surah/${s.number}" class="g li press">${medal(s.number)}<div class="grow"><div class="tt">${esc(s.englishName)}</div><div class="st">${AF.SURA_RU[s.number - 1]}</div>
           <div style="display:flex;gap:6px;margin-top:7px"><span class="badge gold">${s.numberOfAyahs} ${ayW(s.numberOfAyahs)}</span><span class="badge">${s.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div></div>
           <span class="ar goldtxt sname" style="font-weight:700">${esc(s.name.replace('سُورَةُ ', ''))}</span></a>`).join('') || '<div class="muted" style="text-align:center;padding:20px">Ничего не найдено</div>';
      };
      draw(); $('#q').addEventListener('input', e => draw(e.target.value));
    } catch (e) { $('#slist').innerHTML = errBox(); }
  };
  const ayW = n => { const m = n % 100, k = n % 10; return (m >= 11 && m <= 14) ? 'аятов' : k === 1 ? 'аят' : (k >= 2 && k <= 4) ? 'аята' : 'аятов'; };

  let readMode = store.get('readMode', 'cards');
  V.surah = (n) => `<div id="sv"><div class="spin"></div></div>`;
  V.surah.after = async (n) => {
    n = +n; S.lastSurah = n; saveS();
    try {
      const [ar, ru] = await surahText(n); const favs = store.get('favs', []);
      const ayahs = ar.ayahs.map((a, i) => ({ number: a.number, n: a.numberInSurah, ar: cleanAyah(a.text, n, i), ru: ru.ayahs[i].text }));
      const body = readMode === 'mushaf'
        ? `<div class="gd mushaf a">${n !== 1 && n !== 9 ? `<div class="bism qr">${BISM}</div>` : ''}<div class="txt qr">${ayahs.map((a, i) => `<span class="seg" data-s="${n}" data-ai="${i}">${esc(a.ar)} <span class="am">﴿${AR_DIG(a.n)}﴾</span></span>`).join(' ')}</div></div>`
        : (n !== 1 && n !== 9 ? `<div class="bism qr sh">${BISM}</div>` : '') + ayahs.map((a, i) => `<div class="gd ayah" data-s="${n}" data-ai="${i}">
            <div class="row" style="justify-content:space-between"><span class="num">${n}:${a.n}</span><span class="row" style="gap:14px"><button class="press" data-share="${i}" aria-label="Поделиться">${I(IC.share, 18, 1.7, 'rgba(255,255,255,.7)')}</button><button class="press" data-fav="${n}:${a.n}" aria-label="В избранное">${I(IC.bm, 18, 1.7, favs.some(f => f.ref === n + ':' + a.n) ? '#F3C766' : 'rgba(255,255,255,.7)')}</button></span></div>
            <div class="at qr">${esc(a.ar)} <span class="am">﴿${AR_DIG(a.n)}﴾</span></div><div class="tr">${esc(a.ru)}</div></div>`).join('');
      $('#sv').innerHTML = `${top(ar.englishName, '#/quran')}
        <div class="a" style="text-align:center;margin:-4px 0 14px"><div class="ar goldtxt" style="font-size:42px;font-weight:700;line-height:1.35;filter:drop-shadow(0 2px 8px rgba(0,0,0,.5))">${esc(ar.name)}</div>
        <div class="muted sh" style="font-size:13.5px">${AF.SURA_RU[n - 1]}</div><div style="display:flex;gap:6px;justify-content:center;margin-top:8px"><span class="badge gold">${ar.numberOfAyahs} ${ayW(ar.numberOfAyahs)}</span><span class="badge">${ar.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div>
        <div class="g seg2" style="margin:14px auto 0;max-width:260px"><button data-mode="cards" class="${readMode === 'cards' ? 'on' : ''}">По аятам</button><button data-mode="mushaf" class="${readMode === 'mushaf' ? 'on' : ''}">Мусхаф</button></div></div>
        <div class="stack">${body}</div>
        <div class="row" style="justify-content:space-between;margin-top:14px">${n > 1 ? `<a class="g pill press" href="#/surah/${n - 1}">‹ Предыдущая</a>` : '<span></span>'}${n < 114 ? `<a class="g pill press" href="#/surah/${n + 1}">Следующая ›</a>` : ''}</div>
        <div class="dock"><div class="g mini" style="border-radius:24px"><div class="cover" style="width:44px;height:44px">${mono(recById('afs'), 44)}</div><div class="grow"><div style="font-size:14px;font-weight:600">Мишари аль-Афаси</div><div class="muted" style="font-size:12px" data-aylabel></div></div><button class="playb press" data-act="ayplay" data-pp="18" aria-label="Играть"></button></div></div>`;
      document.body.classList.add('noNav');
      $$('[data-ai]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('button')) return; playAyahs(n, ayahs, +el.dataset.ai); }));
      $$('[data-mode]').forEach(b => b.onclick = () => { readMode = b.dataset.mode; store.set('readMode', readMode); render(); });
      $$('[data-fav]').forEach(b => b.onclick = () => {
        const ref = b.dataset.fav, i = ayahs.findIndex(a => n + ':' + a.n === ref); let f = store.get('favs', []);
        if (f.some(x => x.ref === ref)) { f = f.filter(x => x.ref !== ref); toast('Убрано из избранного'); } else { f.unshift({ ref, ar: ayahs[i].ar, ru: ayahs[i].ru, name: ar.englishName }); toast('Добавлено в избранное'); }
        store.set('favs', f); b.innerHTML = I(IC.bm, 18, 1.7, f.some(x => x.ref === ref) ? '#F3C766' : 'rgba(255,255,255,.7)');
      });
      $$('[data-share]').forEach(b => b.onclick = () => shareAyah(ayahs[+b.dataset.share].ar, ayahs[+b.dataset.share].ru, ar.englishName + ', ' + n + ':' + ayahs[+b.dataset.share].n));
      $('[data-act=ayplay]').onclick = () => { if (P.mode === 'ayah' && P.surah === n && P.ayahIdx >= 0) toggle(); else playAyahs(n, ayahs, 0); };
      updPlayers(); hlAyah();
    } catch (e) { $('#sv').innerHTML = top('Коран', '#/quran') + errBox(); }
  };
  function shareAyah(ar, ru, ref) {
    const text = ar + '\n\n' + ru + '\n\n— ' + ref + ' (перевод Э. Кулиева)\nAl-Furqan';
    if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('Скопировано'); }
  }

  V.listen = () => {
    const r = recById(S.reciter); const sn = (store.get('c.surahs') || [])[(S.lastSurah || 1) - 1];
    return `${top('Слушать Коран', '#/')}
      <a href="#/player" class="g mini press a" style="margin-bottom:6px">${mono(r, 56)}<div class="grow"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#F3C766;font-weight:700">Продолжить</div><div style="font-size:15.5px;font-weight:600" data-ptitle>${S.lastSurah}. ${sn ? esc(sn.englishName) : ''}</div><div class="muted" style="font-size:12px" data-prec>${esc(r.ru)}</div></div><span class="playb" data-pp="18" data-c="#fff"></span></a>
      <div class="sec sh">Чтецы</div>
      <div class="ngrid a d1">${AF.RECITERS.map(x => `<a href="#/reciter/${x.id}" class="g press" style="padding:14px 6px 12px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px">${mono(x, 64)}<div style="font-size:13px;font-weight:600;line-height:1.25">${esc(x.ru)}</div><div class="ar" style="font-size:14px;color:#F3C766;line-height:1.2">${esc(x.ar)}</div></a>`).join('')}</div>`;
  };
  V.listen.after = () => updPlayers();

  V.reciter = (id) => {
    const r = recById(id);
    return `${top('Чтец', '#/listen')}<div class="a" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px">
      <div style="border-radius:50%;box-shadow:0 0 40px rgba(243,199,102,.35)">${mono(r, 104)}</div><div class="sh" style="font-size:21px;font-weight:700;margin-top:4px">${esc(r.ru)}</div><div class="ar goldtxt" style="font-size:20px;font-weight:700">${esc(r.ar)}</div><div class="muted" style="font-size:12px">Чтение по Хафсу от Асыма · 114 сур</div></div>
      <div class="row" style="margin:14px 0 10px"><button class="btn gold press grow" data-playall>${F(PLAY, 16, '#2a1606')}Слушать всё</button></div>
      <div id="rl" class="stack" style="gap:8px"><div class="spin"></div></div>`;
  };
  V.reciter.after = async (id) => {
    const r = recById(id);
    $('[data-playall]').onclick = () => { playSurah(1, r.id); location.hash = '#/player'; };
    try {
      const list = await surahList();
      $('#rl').innerHTML = list.map(s => `<button class="g li press" style="text-align:left;width:100%" data-ps="${s.number}">${medal(s.number, 34)}<div class="grow"><div class="tt" style="font-size:14.5px">${esc(s.englishName)}</div><div class="st">${AF.SURA_RU[s.number - 1]}</div></div><span class="ar" style="font-size:19px;color:#F3C766">${esc(s.name.replace('سُورَةُ ', ''))}</span></button>`).join('');
      $$('[data-ps]').forEach(b => b.onclick = () => { playSurah(+b.dataset.ps, r.id); location.hash = '#/player'; });
    } catch (e) { $('#rl').innerHTML = errBox(); }
  };

  V.player = () => {
    const n = P.surah || S.lastSurah || 1; const r = P.reciter || recById(S.reciter); const sn = (store.get('c.surahs') || [])[n - 1];
    return `<div style="display:flex;flex-direction:column;min-height:calc(100vh - 60px - var(--safe-t) - var(--safe-b))">
      ${top('', '#/listen', `<button class="ib g press" data-act="speed" aria-label="Скорость" style="font-size:12.5px;font-weight:700;color:#FFE2A0">${P.rate}×</button>`)}
      <div class="a" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin-top:8px">
        <div style="filter:drop-shadow(0 0 16px rgba(255,200,120,.35))">${medal(n, 64)}</div>
        <div class="bigtitle sh" style="margin-top:10px">${sn ? esc(sn.englishName) : 'Сура ' + n}</div>
        <div class="ar goldtxt bigar" style="font-weight:700">${sn ? esc(sn.name.replace('سُورَةُ ', '')) : ''}</div>
        <div class="sh" style="font-size:16px;color:rgba(255,255,255,.85)">${AF.SURA_RU[n - 1]}</div>
        ${sn ? `<div style="display:flex;gap:8px;margin-top:6px"><span class="badge" style="font-size:13px;padding:6px 14px">${sn.numberOfAyahs} ${ayW(sn.numberOfAyahs)}</span><span class="badge" style="font-size:13px;padding:6px 14px">${sn.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div>` : ''}</div>
      <div style="flex:1;min-height:24px"></div>
      <div class="stack" style="gap:16px">
        <a href="#/reciter/${r.id}" class="g press" style="display:flex;align-items:center;gap:14px;padding:12px 14px 12px 12px;border-radius:24px">${mono(r, 68)}<div class="grow"><div style="font-size:18px;font-weight:700">${esc(r.ru)}</div><div class="ar" style="font-size:17px;color:#F3C766;text-align:left">${esc(r.ar)}</div></div>${I(IC.chev, 22, 2)}</a>
        <div><div class="prog" data-prog><i></i><b style="left:0"></b></div><div class="times"><span data-tcur>0:00</span><span data-tdur>0:00</span></div></div>
        <div class="ctl"><button class="cb press" data-act="prev" aria-label="Предыдущая сура">${F('M5 4h2.6v16H5zM20 4.6v14.8L8.6 12z', 24)}</button><button class="cb press" data-act="rew" aria-label="Назад 10 секунд">${F('M12 12l9 6V6zM2.5 12l9 6V6z', 24)}</button>
          <button class="cb big press" data-act="toggle" data-pp="32" aria-label="Играть"></button>
          <button class="cb press" data-act="fwd" aria-label="Вперёд 10 секунд">${F('M12 12L3 18V6zM21.5 12l-9 6V6z', 24)}</button><button class="cb press" data-act="next" aria-label="Следующая сура">${F('M16.4 4H19v16h-2.6zM4 4.6v14.8L15.4 12z', 24)}</button></div>
        <div style="display:flex;justify-content:center;gap:22px;margin:4px 0 8px"><button class="cb sm press ${P.repeat ? 'on' : ''}" data-act="repeat" aria-label="Повтор">${I(IC.rep, 24, 2.2)}</button>
          <a class="cb sm press" href="#/surah/${n}" aria-label="Читать суру">${I(IC.book, 22, 2)}</a>
          <a class="cb sm green press" href="${r.server + pad3(n)}.mp3" target="_blank" rel="noopener" aria-label="Скачать">${I(IC.dl, 24, 2.4)}</a></div></div></div>`;
  };
  V.player.after = () => {
    document.body.classList.add('noNav');
    surahList().then(() => { if (!$('.bigtitle') || $('.bigtitle').textContent.startsWith('Сура')) render(); }).catch(() => {});
    const pr = $('[data-prog]');
    const seek = e => { const r = pr.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; if (audio.duration) audio.currentTime = Math.max(0, Math.min(1, x / r.width)) * audio.duration; };
    pr.addEventListener('pointerdown', e => { seek(e); pr.setPointerCapture(e.pointerId); pr.onpointermove = seek; });
    pr.addEventListener('pointerup', () => pr.onpointermove = null);
    updPlayers(); updProg();
  };

  /* азкары */
  const today = () => new Date().toISOString().slice(0, 10);
  function azProg(id) { const p = store.get('az.' + today(), {}); return p[id] || {}; }
  function setAzProg(id, idx, v) { const k = 'az.' + today(); const p = store.get(k, {}); p[id] = p[id] || {}; p[id][idx] = v; store.set(k, p); }
  function streak() {
    let s = 0; const d = new Date();
    for (;;) { const k = d.toISOString().slice(0, 10); const p = (store.get('az.' + k, {}).morning) || {}; const done = AF.AZKAR[0].items.every((it, i) => (p[i] || 0) >= it.n); if (!done) { if (s === 0 && k === today()) { d.setDate(d.getDate() - 1); continue; } break; } s++; d.setDate(d.getDate() - 1); }
    return s;
  }
  const ringSvg = (p, size, sw, col) => { const r = (size - sw) / 2, c = 2 * Math.PI * r; return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="position:absolute;inset:0" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`; };
  V.azkar = () => {
    const sm = (id) => { const c = AF.AZKAR.find(x => x.id === id), p = azProg(id); const d = c.items.filter((it, i) => (p[i] || 0) >= it.n).length; return [d, c.items.length]; };
    const [md, mt] = sm('morning'), [ed, et] = sm('evening'); const st = streak();
    const ring = (d, t, ic) => `<div style="position:relative;width:54px;height:54px;flex:none">${ringSvg(d / t, 54, 5, d === t ? '#4CC38A' : '#F3C766')}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${I(ic, 20, 1.7, '#F3C766')}</div></div>`;
    return `${top('Азкары', '#/')}
      <div class="g a" style="padding:14px;display:flex;gap:12px"><a href="#/az/morning/0" class="row grow press">${ring(md, mt, IC.sun)}<div><div style="font-size:14px;font-weight:600">Утренние</div><div class="muted" style="font-size:12px">${md} из ${mt}${md === mt ? ' ✓' : ''}</div></div></a>
      <a href="#/az/evening/0" class="row grow press">${ring(ed, et, IC.moon)}<div><div style="font-size:14px;font-weight:600">Вечерние</div><div class="muted" style="font-size:12px">${ed} из ${et}${ed === et ? ' ✓' : ''}</div></div></a></div>
      ${st ? `<div class="sh row" style="gap:8px;font-size:13px;margin:10px 2px">${I('<path d="M12 3c1 3 4 4.5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/>', 18, 1.7, '#F3C766')}<span><b>${st} ${st % 10 === 1 && st % 100 !== 11 ? 'день' : (st % 10 >= 2 && st % 10 <= 4 && (st % 100 < 12 || st % 100 > 14)) ? 'дня' : 'дней'} подряд</b> <span class="muted">читаете утренние азкары</span></span></div>` : '<div style="height:12px"></div>'}
      <div class="stack a d1" style="gap:8px">${AF.AZKAR.map(c => `<a href="#/az/${c.id}/0" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);flex:none">${I(IC[c.icon], 21, 1.6, '#F3C766')}</span><div class="grow"><div class="tt">${c.title}</div><div class="st">${c.items.length} · ${c.sub}</div></div>${I(IC.chev, 18, 1.8, 'rgba(255,255,255,.6)')}</a>`).join('')}</div>`;
  };
  V.az = (id, idx) => `<div id="azv"><div class="spin"></div></div>`;
  V.az.after = async (id, idx) => {
    const c = AF.AZKAR.find(x => x.id === id); if (!c) return go('#/azkar');
    idx = Math.max(0, Math.min(c.items.length - 1, +idx || 0)); const it = c.items[idx];
    let ar = it.ar, ru = it.ru, tr = it.tr;
    if (it.q) {
      try {
        if (it.q.includes(':')) { const [a, r] = await ayahText(it.q); ar = a.text.replace(/^﻿/, ''); ru = r.text; }
        else { const [a, r] = await surahText(+it.q); ar = a.ayahs.map((x, i) => cleanAyah(x.text, +it.q, i) + ' ﴿' + AR_DIG(x.numberInSurah) + '﴾').join(' '); ar = BISM + ' ' + ar; ru = r.ayahs.map(x => x.text).join(' '); }
        tr = ''; ru += ' (перевод Э. Кулиева)';
      } catch (e) { ar = ''; ru = 'Нет соединения. Текст суры загрузится, когда появится интернет.'; }
    }
    let cnt = azProg(id)[idx] || 0;
    const draw = () => {
      $('#azv').innerHTML = `${top(c.title, '#/azkar', `<span class="g pill" style="padding:7px 11px;font-weight:700">${idx + 1} / ${c.items.length}</span>`)}
        <div class="segs" style="margin:-2px 2px 12px">${c.items.map((x, i) => `<i class="${i === idx ? 'cur' : (azProg(id)[i] || 0) >= x.n ? 'done' : ''}"></i>`).join('')}</div>
        <div class="gd a" style="padding:16px 16px 14px;text-align:center;max-height:44vh;overflow:auto">
          <div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#F3C766;font-weight:700">${esc(it.title || 'Поминание №' + (idx + 1))}${it.n > 1 ? ' · ' + it.n + ' раз' : ''}</div>
          ${ar ? `<div class="qr" style="font-size:${ar.length > 160 ? 24 : 30}px;line-height:1.95;margin-top:6px">${esc(ar)}</div>` : ''}
          ${tr ? `<div style="font-size:14px;font-weight:600;color:#F3C766;margin-top:4px;line-height:1.45">${esc(tr)}</div>` : ''}
          <div style="font-size:14px;line-height:1.55;color:rgba(255,255,255,.88);margin-top:8px">${esc(ru)}</div>
          <div style="display:inline-block;font-size:11.5px;color:rgba(255,255,255,.75);margin-top:10px;padding:4px 10px;border-radius:10px;background:rgba(255,255,255,.14)">Источник: ${esc(it.src)}</div></div>
        <button class="counter press" id="cnt" aria-label="Считать"><div class="in gd"></div>${ringSvg(cnt / it.n, 210, 8, cnt >= it.n ? '#4CC38A' : '#F3C766')}
          <div class="v sh"><b>${cnt}</b><div class="muted" style="font-size:13px;margin-top:4px">из ${it.n}</div><div style="font-size:11px;color:#F3C766;margin-top:8px">${cnt >= it.n ? 'готово ✓' : 'нажмите для счёта'}</div></div></button>
        <div class="row" style="justify-content:center;gap:18px;margin-top:10px"><button class="cb sm press" data-reset aria-label="Сбросить">${I(IC.reset, 22, 2)}</button>${ar && !it.q ? '' : ''}<button class="cb sm press" data-share aria-label="Поделиться">${I(IC.share, 22, 2)}</button></div>
        <div class="row" style="margin-top:16px;gap:10px"><a class="btn g press" style="flex:1" href="#/az/${id}/${Math.max(0, idx - 1)}">‹ Назад</a>${idx < c.items.length - 1 ? `<a class="btn gold press" style="flex:2" href="#/az/${id}/${idx + 1}">Следующее ›</a>` : `<a class="btn gold press" style="flex:2" href="#/azkar">Готово</a>`}</div>`;
      $('#cnt').onclick = () => {
        if (cnt >= it.n) return; cnt++; setAzProg(id, idx, cnt); if (navigator.vibrate) navigator.vibrate(cnt >= it.n ? [30, 60, 30] : 12);
        if (cnt >= it.n) { draw(); if (idx < c.items.length - 1) setTimeout(() => { if (location.hash === `#/az/${id}/${idx}`) go(`#/az/${id}/${idx + 1}`); }, 900); } else draw();
      };
      $('[data-reset]').onclick = () => { cnt = 0; setAzProg(id, idx, 0); draw(); };
      $('[data-share]').onclick = () => { const text = (ar ? ar + '\n\n' : '') + (tr ? tr + '\n\n' : '') + ru + '\n\nИсточник: ' + it.src + '\nAl-Furqan'; if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('Скопировано'); } };
    };
    draw(); document.body.classList.add('noNav');
  };

  /* 99 имён */
  V.names = () => `${top('99 имён Аллаха', '#/')}<div class="ngrid a">${AF.NAMES.map((x, i) => `<a href="#/name/${i}" class="g ncell press"><div class="ar goldtxt" style="font-weight:700">${x[0]}</div><div class="tl">${x[1]}</div><div class="mn">${x[2]}</div></a>`).join('')}</div>`;
  V.name = (i) => {
    i = Math.max(0, Math.min(98, +i)); const x = AF.NAMES[i];
    return `<div style="display:flex;flex-direction:column;min-height:calc(100vh - 60px - var(--safe-t) - var(--safe-b))">${top('99 имён Аллаха', '#/names', `<span class="g pill" style="padding:7px 11px;font-weight:700">${i + 1} / 99</span>`)}
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:10px" id="nm">
        <div class="ar goldtxt a" style="font-size:76px;font-weight:700;line-height:1.5;filter:drop-shadow(0 0 22px rgba(243,199,102,.45))">${x[0]}</div>
        <div class="sh a d1" style="font-size:28px;font-weight:700">${x[1]}</div><div class="muted a d2" style="font-size:16px">${x[2]}</div></div>
      <div class="row" style="gap:10px;margin:16px 0 8px">${i > 0 ? `<a class="btn g press" style="flex:1" href="#/name/${i - 1}">‹ Назад</a>` : '<span style="flex:1"></span>'}${i < 98 ? `<a class="btn gold press" style="flex:1" href="#/name/${i + 1}">Далее ›</a>` : '<span style="flex:1"></span>'}</div></div>`;
  };
  V.name.after = (i) => {
    document.body.classList.add('noNav'); i = +i; let x0 = null;
    const el = $('#nm'); el.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    el.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go('#/name/' + Math.max(0, Math.min(98, i + (dx < 0 ? 1 : -1)))); x0 = null; });
  };

  /* аят дня */
  const dayIdx = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 864e5);
  let ayahShift = 0;
  V.ayah = () => `${top('Аят дня', '#/')}<div id="av"><div class="spin"></div></div>`;
  V.ayah.after = async () => {
    const ref = AF.AYAH_DAY[(dayIdx() + ayahShift) % AF.AYAH_DAY.length];
    try {
      const [a, r] = await ayahText(ref); const txt = a.text.replace(/^﻿/, ''); const sn = a.surah;
      const fav = store.get('favs', []).some(f => f.ref === ref);
      $('#av').innerHTML = `<div class="a" style="text-align:center;margin-bottom:12px"><div class="ar goldtxt" style="font-size:30px;font-weight:700">${esc(sn.name)}</div><div class="muted sh" style="font-size:13px">${esc(sn.englishName)} · аят ${a.numberInSurah}</div></div>
        <div class="gd a d1" style="padding:20px 16px;text-align:center"><div class="qr" style="font-size:${txt.length > 200 ? 24 : 30}px;line-height:2.05">${esc(txt)} <span class="am">﴿${AR_DIG(a.numberInSurah)}﴾</span></div>
        <div style="width:60px;height:1px;background:rgba(243,199,102,.6);margin:12px auto"></div><div style="font-size:15px;line-height:1.6;color:rgba(255,255,255,.9)">${esc(r.text)}</div>
        <div class="dim" style="font-size:12px;margin-top:10px">Перевод смыслов: Э. Кулиев</div></div>
        <div class="row" style="justify-content:center;gap:18px;margin-top:16px"><button class="cb sm press" data-a="play" aria-label="Слушать">${F(PLAY, 22)}</button><button class="cb sm press ${fav ? 'on' : ''}" data-a="fav" aria-label="В избранное">${I(IC.bm, 22, 2)}</button><button class="cb sm press" data-a="share" aria-label="Поделиться">${I(IC.share, 22, 2)}</button></div>
        <div class="row" style="gap:10px;margin-top:16px"><a class="btn g press" style="flex:1" href="#/surah/${sn.number}">Открыть суру</a><button class="btn gold press" style="flex:1" data-a="next">Другой аят</button></div>`;
      $('[data-a=play]').onclick = () => { audio.src = AYAH_AUDIO(a.number); P.mode = null; audio.play().catch(() => toast('Не удалось воспроизвести')); };
      $('[data-a=share]').onclick = () => shareAyah(txt, r.text, sn.englishName + ', ' + ref);
      $('[data-a=next]').onclick = () => { ayahShift++; render(); };
      $('[data-a=fav]').onclick = e => { let f = store.get('favs', []); if (f.some(x => x.ref === ref)) { f = f.filter(x => x.ref !== ref); toast('Убрано из избранного'); } else { f.unshift({ ref, ar: txt, ru: r.text, name: sn.englishName }); toast('Добавлено в избранное'); } store.set('favs', f); e.currentTarget.classList.toggle('on'); };
    } catch (e) { $('#av').innerHTML = errBox(); }
  };

  /* кибла */
  const KAABA = [21.4225, 39.8262];
  function bearing(lat, lng) { const r = Math.PI / 180, p1 = lat * r, p2 = KAABA[0] * r, dl = (KAABA[1] - lng) * r; return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / r + 360) % 360; }
  function dist(lat, lng) { const r = Math.PI / 180, a = Math.sin((KAABA[0] - lat) * r / 2) ** 2 + Math.cos(lat * r) * Math.cos(KAABA[0] * r) * Math.sin((KAABA[1] - lng) * r / 2) ** 2; return Math.round(6371 * 2 * Math.asin(Math.sqrt(a))); }
  const dirName = b => ['север', 'северо-восток', 'восток', 'юго-восток', 'юг', 'юго-запад', 'запад', 'северо-запад'][Math.round(b / 45) % 8];
  V.qibla = () => {
    const b = bearing(S.city.lat, S.city.lng), d = dist(S.city.lat, S.city.lng);
    let ticks = ''; for (let a = 0; a < 360; a += 10) { const big = a % 90 === 0, r1 = 141, r2 = big ? 125 : 132, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180); ticks += `<line x1="${145 + r1 * s}" y1="${145 - r1 * c}" x2="${145 + r2 * s}" y2="${145 - r2 * c}" stroke="rgba(255,255,255,${big ? .9 : .45})" stroke-width="${big ? 2 : 1.2}"/>`; }
    const L = [[0, 'С'], [90, 'В'], [180, 'Ю'], [270, 'З']].map(([a, t]) => `<text x="${145 + 110 * Math.sin(a * Math.PI / 180)}" y="${145 - 110 * Math.cos(a * Math.PI / 180)}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="${t === 'С' ? '#F3C766' : '#fff'}" font-family="Manrope">${t}</text>`).join('');
    const kx = 145 + 82 * Math.sin(b * Math.PI / 180), ky = 145 - 82 * Math.cos(b * Math.PI / 180);
    return `${top('Кибла', '#/', `<a href="#/settings" class="pill g press" style="padding:7px 11px;font-size:12px">${esc(S.city.name)}</a>`)}
      <div class="a" style="text-align:center"><div class="ar goldtxt" style="font-size:26px;font-weight:700">القبلة</div></div>
      <div class="dial gd a d1"><span class="arrow"></span><div class="rose" id="rose"><svg width="290" height="290" viewBox="0 0 290 290" style="position:absolute;inset:0">${ticks}${L}<line x1="145" y1="145" x2="${kx}" y2="${ky}" stroke="#F3C766" stroke-width="2" stroke-dasharray="3 5"/><circle cx="145" cy="145" r="5" fill="#F3C766"/></svg><img class="kaaba" src="img/ic/kaaba.png" alt="Кааба" style="left:${kx}px;top:${ky}px"></div></div>
      <div class="a d2 sh" style="text-align:center"><div style="font-size:46px;font-weight:300;font-variant-numeric:tabular-nums">${Math.round(b)}°</div><div class="muted" style="font-size:14px">на ${dirName(b)} · до Мекки ${d.toLocaleString('ru-RU')} км</div></div>
      <button class="btn gold press" id="qstart" style="width:100%;margin-top:16px">Включить компас</button>
      <div class="gd" style="padding:14px 16px;margin-top:12px;font-size:13.5px;line-height:1.5" id="qtip">Нажмите «Включить компас» и держите телефон ровно. Поворачивайтесь, пока значок Каабы не окажется вверху, у золотой стрелки. Держитесь подальше от металла и магнитов.</div>`;
  };
  let orientH;
  V.qibla.after = () => {
    const start = async () => {
      try { if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') { const s = await DeviceOrientationEvent.requestPermission(); if (s !== 'granted') throw 0; } } catch (e) { $('#qtip').textContent = 'Нет доступа к компасу. Разрешите его в настройках браузера или ориентируйтесь по градусам.'; return; }
      let got = false;
      orientH = e => { let h = e.webkitCompassHeading != null ? e.webkitCompassHeading : (e.absolute && e.alpha != null ? 360 - e.alpha : null); if (h == null) return; got = true; const el = $('#rose'); if (el) el.style.transform = `rotate(${-h}deg)`; };
      window.addEventListener('deviceorientationabsolute', orientH, true); window.addEventListener('deviceorientation', orientH, true);
      $('#qstart').textContent = 'Компас включён'; setTimeout(() => { if (!got) $('#qtip').textContent = 'На этом устройстве нет датчика компаса. Направление на Каабу: ' + Math.round(bearing(S.city.lat, S.city.lng)) + '° от севера по часовой стрелке.'; }, 2500);
    };
    $('#qstart').onclick = start;
  };

  /* викторина */
  let QZ = null;
  V.quiz = () => `${top('Викторина', '#/')}<div class="stack a">${AF.QUIZ.map(t => { const best = store.get('qb.' + t.id, null); return `<a href="#/qz/${t.id}" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);flex:none">${I(IC.quiz, 21, 1.6, '#F3C766')}</span><div class="grow"><div class="tt">${t.title}</div><div class="st">${t.qs.length} вопросов${best != null ? ' · лучший результат ' + best + '/' + t.qs.length : ''}</div></div>${I(IC.chev, 18, 1.8, 'rgba(255,255,255,.6)')}</a>`; }).join('')}</div>`;
  V.qz = (id) => `<div id="qv"></div>`;
  V.qz.after = (id) => {
    const t = AF.QUIZ.find(x => x.id === id); if (!t) return go('#/quiz');
    const shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    QZ = { t, i: 0, score: 0, qs: shuffle(t.qs).map(q => { const opts = shuffle(q[1].map((o, k) => ({ o, ok: k === q[2] }))); return { q: q[0], opts }; }) };
    const draw = () => {
      if (QZ.i >= QZ.qs.length) {
        const best = Math.max(store.get('qb.' + id, 0), QZ.score); store.set('qb.' + id, best);
        $('#qv').innerHTML = `${top(t.title, '#/quiz')}<div class="gd a" style="padding:28px 18px;text-align:center"><div class="goldtxt" style="font-size:56px;font-weight:700">${QZ.score}/${QZ.qs.length}</div><div style="font-size:17px;font-weight:600;margin-top:6px">${QZ.score === QZ.qs.length ? 'МашаАллах, без ошибок!' : QZ.score >= QZ.qs.length / 2 ? 'Хороший результат!' : 'Попробуйте ещё раз'}</div><div class="muted" style="margin-top:6px">Лучший результат: ${best}/${QZ.qs.length}</div></div><div class="row" style="gap:10px;margin-top:14px"><a class="btn g press" style="flex:1" href="#/quiz">Темы</a><button class="btn gold press" style="flex:1" onclick="location.hash='#/qz/${id}?'+Date.now()">Ещё раз</button></div>`;
        return;
      }
      const q = QZ.qs[QZ.i];
      $('#qv').innerHTML = `${top(t.title, '#/quiz', `<span class="g pill" style="padding:7px 11px;font-weight:700">${QZ.i + 1} / ${QZ.qs.length}</span>`)}
        <div class="segs" style="margin:-2px 2px 18px">${QZ.qs.map((x, i) => `<i class="${i < QZ.i ? 'done' : i === QZ.i ? 'cur' : ''}"></i>`).join('')}</div>
        <div class="gd a" style="padding:26px 18px;text-align:center;font-size:20px;font-weight:600;line-height:1.4">${esc(q.q)}</div>
        <div class="stack" style="margin-top:16px;gap:10px">${q.opts.map((o, k) => `<button class="opt g press" data-k="${k}">${esc(o.o)}<span></span></button>`).join('')}</div>`;
      $$('[data-k]').forEach(b => b.onclick = () => {
        if (QZ.lock) return; QZ.lock = true; const o = q.opts[+b.dataset.k];
        if (o.ok) { QZ.score++; b.classList.add('ok'); b.lastChild.innerHTML = '✓'; } else { b.classList.add('bad'); b.lastChild.innerHTML = '✕'; const okb = $$('[data-k]').find(x => q.opts[+x.dataset.k].ok); okb.classList.add('ok'); okb.lastChild.innerHTML = '✓'; }
        if (navigator.vibrate) navigator.vibrate(o.ok ? 15 : [40, 40, 40]);
        setTimeout(() => { QZ.lock = false; QZ.i++; draw(); }, 1100);
      });
    };
    draw();
  };

  /* ещё, настройки, обои, избранное */
  V.more = () => `${top('Ещё', '#/')}<div class="stack a" style="gap:8px">${[
    ['#/favorites', IC.bm, 'Избранное', 'Сохранённые аяты'], ['#/walls', IC.img, 'Обои', 'Фон главного экрана'], ['#/settings', IC.pin, 'Город и намазы', 'Местоположение, способ расчёта'],
    ['#/qibla', IC.compass, 'Кибла', 'Направление на Каабу'], ['#/quiz', IC.quiz, 'Викторина', 'Проверьте знания'], ['#/about', IC.info, 'О приложении', 'Источники и переводы']
  ].map(([h, ic, t, s]) => `<a href="${h}" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);flex:none">${I(ic, 21, 1.6, '#F3C766')}</span><div class="grow"><div class="tt">${t}</div><div class="st">${s}</div></div>${I(IC.chev, 18, 1.8, 'rgba(255,255,255,.6)')}</a>`).join('')}</div>`;

  V.favorites = () => { const f = store.get('favs', []); return `${top('Избранное', '#/more')}${f.length ? `<div class="stack">${f.map(x => `<div class="gd ayah"><div class="row" style="justify-content:space-between"><a class="num press" href="#/surah/${x.ref.split(':')[0]}">${esc(x.name)} · ${x.ref}</a><button class="press" data-del="${x.ref}" aria-label="Удалить">${I('<path d="M6 6l12 12M18 6L6 18"/>', 18, 1.8, 'rgba(255,255,255,.6)')}</button></div><div class="at qr" style="font-size:24px">${esc(x.ar)}</div><div class="tr">${esc(x.ru)}</div></div>`).join('')}</div>` : `<div class="gd" style="padding:24px;text-align:center"><div style="font-weight:600">Пока пусто</div><div class="muted" style="font-size:13.5px;margin-top:6px">Нажмите на закладку у аята, чтобы сохранить его сюда.</div></div>`}`; };
  V.favorites.after = () => $$('[data-del]').forEach(b => b.onclick = () => { store.set('favs', store.get('favs', []).filter(x => x.ref !== b.dataset.del)); render(); });

  V.walls = () => `${top('Обои', '#/more')}<div class="wgrid a">${AF.WALLS.map(w => `<button class="wall press ${S.wall === w.id ? 'on' : ''}" data-w="${w.id}" style="background-image:url(img/walls/${w.id}.jpg);background-position:${w.pos}" aria-label="${w.name}">${S.wall === w.id ? `<span class="ok">${I('<path d="M5 12l5 5 9-10"/>', 14, 3, '#2a1606')}</span>` : ''}</button>`).join('')}</div><div class="muted sh" style="font-size:12.5px;margin-top:12px;text-align:center">Фон меняется сразу на всех экранах</div>`;
  V.walls.after = () => $$('[data-w]').forEach(b => b.onclick = () => { S.wall = b.dataset.w; saveS(); applyWall(); render(); });

  V.settings = () => `${top('Город и намазы', '#/more')}
    <div class="gd" style="padding:16px"><div style="font-weight:600;margin-bottom:10px">Местоположение</div><button class="btn gold press" style="width:100%" id="geo">${I(IC.pin, 18, 2, '#2a1606')}Определить автоматически</button>
      <div class="muted" style="font-size:12.5px;margin:12px 0 8px">или выберите город:</div><div class="chips">${AF.CITIES.map((c, i) => `<button class="chip g press ${S.city.name === c.name ? 'on' : ''}" data-c="${i}">${c.name}</button>`).join('')}</div>
      <div class="muted" style="font-size:12.5px;margin-top:10px">Сейчас: <b style="color:#fff">${esc(S.city.name)}</b> (${S.city.lat.toFixed(3)}, ${S.city.lng.toFixed(3)})</div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600;margin-bottom:10px">Способ расчёта</div><select id="meth">${AF.METHODS.map(([k, n]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div style="font-weight:600;margin:14px 0 10px">Время Асра</div><div class="g seg2"><button data-m="Shafi" class="${S.madhab !== 'Hanafi' ? 'on' : ''}">Шафиитский и др.</button><button data-m="Hanafi" class="${S.madhab === 'Hanafi' ? 'on' : ''}">Ханафитский</button></div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600;margin-bottom:8px">Сегодня</div>${(() => { const t = times(); return PR.map(([k, n]) => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)"><span>${n}</span><b style="font-variant-numeric:tabular-nums">${hm(t[k])}</b></div>`).join(''); })()}</div>`;
  V.settings.after = () => {
    $$('[data-c]').forEach(b => b.onclick = () => { const c = AF.CITIES[+b.dataset.c]; S.city = { name: c.name, lat: c.lat, lng: c.lng }; S.method = c.method; saveS(); render(); toast('Город: ' + c.name); });
    $('#meth').onchange = e => { S.method = e.target.value; saveS(); render(); };
    $$('[data-m]').forEach(b => b.onclick = () => { S.madhab = b.dataset.m; saveS(); render(); });
    $('#geo').onclick = () => {
      if (!navigator.geolocation) return toast('Геолокация недоступна');
      $('#geo').textContent = 'Определяю…';
      navigator.geolocation.getCurrentPosition(p => { S.city = { name: 'Моё местоположение', lat: p.coords.latitude, lng: p.coords.longitude }; saveS(); render(); toast('Местоположение обновлено'); },
        () => { toast('Нет доступа к геолокации'); render(); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 6e5 });
    };
  };

  V.about = () => `${top('О приложении', '#/more')}<div class="gd" style="padding:18px;line-height:1.6;font-size:14px">
    <div style="text-align:center;margin-bottom:10px"><img src="img/mark.png" alt="" style="height:70px"><div style="font-weight:700;font-size:18px">Al-Furqan</div><div class="muted" style="font-size:12.5px">Версия 1.0</div></div>
    <b>Текст Корана:</b> «Усмани», через открытый сервис alquran.cloud (Tanzil).<br>
    <b>Перевод смыслов:</b> Эльмир Кулиев.<br>
    <b>Аудио:</b> mp3quran.net и islamic.network.<br>
    <b>Время намазов:</b> рассчитывается на телефоне по выбранному способу (библиотека Adhan).<br>
    <b>Азкары и дуа:</b> по сборнику «Крепость мусульманина»; источник указан у каждого поминания.<br>
    <span class="muted">Если заметите ошибку в тексте или переводе, сообщите — исправим.</span></div>`;

  /* ---------- роутер ---------- */
  const NAVS = [['#/', 'Главная', IC.home], ['#/quran', 'Коран', IC.book], ['#/ayah', 'Аят дня', IC.moon], ['#/azkar', 'Азкары', IC.zikr], ['#/more', 'Ещё', IC.more]];
  function drawNav(h) {
    const k = h === '#/' || h === '' ? 0 : NAVS.findIndex(n => n[0] !== '#/' && h.startsWith(n[0]));
    $('#nav').innerHTML = `<span class="hl" style="left:calc(${(Math.max(0, k) + .5) * 20}% - 35px);${k < 0 ? 'opacity:0' : ''}"></span>` + NAVS.map(([href, t, ic], i) => `<a href="${href}" class="${i === k ? 'on' : ''}">${I(ic, 24, 1.6)}<span>${t}</span></a>`).join('');
  }
  function go(h) { location.hash = h; }
  function render() {
    clearInterval(ticker);
    if (orientH) { window.removeEventListener('deviceorientationabsolute', orientH, true); window.removeEventListener('deviceorientation', orientH, true); orientH = null; }
    const h = location.hash.split('?')[0] || '#/'; const parts = h.replace(/^#\/?/, '').split('/'); const name = parts[0] || 'home'; const args = parts.slice(1);
    const fn = V[name] || V.home;
    document.body.className = name === 'home' || !V[name] ? 'home' : name === 'player' ? 'player' : 'inner';
    const app = $('#app'); app.innerHTML = `<div class="view">${fn(...args)}</div>`;
    drawNav(h); window.scrollTo(0, 0);
    if (fn.after) fn.after(...args);
    updPlayers();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act; e.preventDefault();
    if (a === 'toggle') toggle(); else if (a === 'prev') step(-1); else if (a === 'next') step(1);
    else if (a === 'rew') audio.currentTime = Math.max(0, audio.currentTime - 10); else if (a === 'fwd') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
    else if (a === 'repeat') { P.repeat = !P.repeat; b.classList.toggle('on', P.repeat); toast(P.repeat ? 'Повтор суры включён' : 'Повтор выключен'); }
    else if (a === 'speed') { const r = [1, 1.25, 1.5, 0.75]; P.rate = r[(r.indexOf(P.rate) + 1) % r.length]; audio.playbackRate = P.rate; b.textContent = P.rate + '×'; }
  });
  window.addEventListener('hashchange', render);
  applyWall(); render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (location.hash === '' || location.hash === '#/')) render(); });
})();
