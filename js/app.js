/* Al-Furqan — приложение */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad3 = n => String(n).padStart(3, '0');
  const API = 'https://api.alquran.cloud/v1/';
  const AYAH_AUDIO = (r, s, n) => 'https://everyayah.com/data/' + r.ea + '/' + String(s).padStart(3, '0') + String(n).padStart(3, '0') + '.mp3';
  const AR_DIG = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

  /* ---------- хранилище ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('af.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('af.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const S = Object.assign({ wall: 'w6', city: AF.CITIES[0], method: 'UmmAlQura', madhab: 'Shafi', reciter: 'afs', lastSurah: 1, theme: 'glass', mtheme: 'same', hijri: false, zkRec: 'afs', qs: 28, qf: 'sch', azs: 1, aztr: true, azru: true }, store.get('settings', {}));
  if (!(S.lastSurah >= 1 && S.lastSurah <= 114)) S.lastSurah = 1;
  if (!S.city || typeof S.city.lat !== 'number' || typeof S.city.lng !== 'number') S.city = AF.CITIES[0];
  const saveS = () => store.set('settings', S);
  const QF = { sch: "'Scheherazade New'", amq: "'Amiri Quran'" };
  function sUrl(r, n) { return r.server + (r.np ? n : pad3(n)) + '.mp3'; }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function applyQ() { const r = document.documentElement.style; r.setProperty('--qs', (S.qs || 28) + 'px'); r.setProperty('--qf', QF[S.qf] || QF.sch); }
  applyQ();
  /* запрет масштабирования щипком и двойным касанием */
  document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  document.addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });

  /* ---------- иконки ---------- */
  const I = (p, s = 22, sw = 1.7, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" style="color:${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const F = (d, s = 22, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" style="color:${c}"><path d="${d}" fill="currentColor"/></svg>`;
  const IC = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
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
    if (r.photo) return `<img class="rph" src="img/rec/${r.id}.jpg" alt="" width="${size}" height="${size}" style="width:${size}px;height:${size}px">`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" style="flex:none"><defs><radialGradient id="mr${r.id}${size}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#C9963E"/><stop offset=".55" stop-color="#6a4416"/><stop offset="1" stop-color="#2a1606"/></radialGradient><linearGradient id="mt${r.id}${size}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1CF"/><stop offset="1" stop-color="#F0C46A"/></linearGradient></defs><circle cx="50" cy="50" r="47" fill="url(#mr${r.id}${size})" stroke="url(#mt${r.id}${size})" stroke-width="2.5"/><circle cx="50" cy="50" r="40" fill="none" stroke="url(#mt${r.id}${size})" stroke-opacity=".35"/><text x="50" y="53" text-anchor="middle" dominant-baseline="central" font-family="Amiri" font-weight="700" font-size="46" fill="url(#mt${r.id}${size})">${r.l}</text></svg>`;
  }
  const top = (title, back = '#/', right = '') => `<div class="top"><a href="${back}" data-back class="ib g press" aria-label="Назад">${I(IC.back, 18, 2)}</a><div class="t sh">${esc(title)}</div><div style="min-width:42px;display:flex;justify-content:flex-end">${right}</div></div>`;
  let toastT;
  function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2200); }

  /* ---------- фон ---------- */
  function applyWall() {
    const w = AF.WALLS.find(x => x.id === S.wall) || AF.WALLS[0];
    const bg = $('#bg'), b2 = $('#bg2'), bb = $('#bgb'), x = w.pos.split(' ')[0], url = `url(img/walls/${w.id}.jpg)`;
    bg.style.backgroundImage = b2.style.backgroundImage = bb.style.backgroundImage = url; bg.style.backgroundPosition = w.pos; bb.style.backgroundPosition = w.pos;
    document.documentElement.style.setProperty('--wx', x);
    document.documentElement.classList.toggle('lw', !!w.light);
    if (w.H) { document.documentElement.style.setProperty('--wH', w.H + 'vh'); document.documentElement.style.setProperty('--wT', w.top + 'vh'); bg.classList.add('fit'); b2.classList.add('fit'); }
    else { bg.classList.remove('fit'); b2.classList.remove('fit'); }
  }
  const THEMES = [['glass', 'Прозрачная', 'linear-gradient(160deg,#6b5a45,#2a2018)', 'rgba(255,255,255,.22)'], ['red', 'Красная', 'radial-gradient(120% 60% at 90% 0%,#7a0f19,#0a0405 70%)', '#C8102E'],
    ['white', 'Светлая', 'linear-gradient(180deg,#F8F2E7,#EFE5D3)', '#C29447'], ['graphite', 'Графит', 'radial-gradient(100% 50% at 50% 0%,#5a3d18,#151413 70%)', '#F09A2E']];

  /* ---------- сеть с кэшем ---------- */
  // тексты сур держим в памяти и в кэше service worker (af-api), а не в localStorage: оно маленькое (≈5 МБ), и при переполнении переставали бы сохраняться настройки
  const MEM = {};
  try { Object.keys(localStorage).forEach(k => { if (/^af\.c\.[sa]\d/.test(k)) localStorage.removeItem(k); }); } catch (e) {}
  async function getJSON(url, key) {
    if (key && MEM[key]) return MEM[key];
    const small = key === 'surahs';
    const c = small && store.get('c.' + key);
    if (c) return (MEM[key] = c);
    const r = await fetch(url); if (!r.ok) throw new Error('net');
    const j = await r.json(); if (j.code !== 200) throw new Error('api');
    if (key) { MEM[key] = j.data; if (small) store.set('c.' + key, j.data); }
    return j.data;
  }
  const surahList = () => getJSON(API + 'surah', 'surahs');
  const LG = AF.LANG || 'ru', TRE = { ru: 'ru.kuliev', en: 'en.sahih', ar: 'ar.muyassar' }[LG];
  const CREDIT = { ru: 'перевод Э. Кулиева', en: 'translation: Saheeh International', ar: 'التفسير الميسر' }[LG];
  const surahText = n => getJSON(API + 'surah/' + n + '/editions/quran-uthmani,' + TRE, 's' + n + LG);
  const ayahText = ref => getJSON(API + 'ayah/' + ref + '/editions/quran-uthmani,' + TRE, 'a' + ref + LG);
  /* название суры (смысл) и имя чтеца на языке приложения */
  const snm = n => LG === 'en' ? AF.SURA_EN[n - 1] : LG === 'ar' ? 'سورة ' + AF.SURA_AR[n - 1] : AF.SURA_RU[n - 1];
  const stl = sn => !sn ? '' : LG === 'ar' ? sn.name.replace('سُورَةُ ', '') : sn.englishName;
  const rn = r => !r ? '' : LG === 'en' ? (AF.REC_EN[r.id] || r.ru) : LG === 'ar' ? (r.ar || AF.REC_AR[r.id] || r.ru) : r.ru;
  /* содержимое на языке приложения: азкары, имена Аллаха, викторина */
  if (LG !== 'ru') {
    AF.AZKAR.forEach(c => { c.title = AF.t(c.title); c.sub = AF.t(c.sub);
      c.items = c.items.map(it => Object.assign({}, it, { title: it.title && AF.t(it.title), src: AF.SRC(it.src), ru: it.ru && (LG === 'en' ? (AF.AZ_EN[it.ru] || it.ru) : ''), tr: it.tr && (LG === 'en' ? AF.lat(it.tr) : '') })); });
    const NM = LG === 'en' ? AF.NAMES_EN : AF.NAMES_AR;
    if (NM && NM.length === AF.NAMES.length) { AF.NAMES = AF.NAMES.map((x, i) => LG === 'en' ? [x[0], NM[i][0], NM[i][1]] : [x[0], '', NM[i][0]]); AF.NAMES_D = NM.map(x => LG === 'en' ? x[2] : x[1]); }
    const QZ_ = LG === 'en' ? AF.QUIZ_EN : AF.QUIZ_AR; if (QZ_) AF.QUIZ = QZ_;
  }
  const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
  function cleanAyah(text, surah, idx) {
    let t = text.replace(/^﻿/, '');
    if (idx === 0 && surah !== 1 && surah !== 9 && t.startsWith('بِسْمِ')) { const w = t.split(' '); if (w.length > 4) t = w.slice(4).join(' '); }
    return t;
  }
  const errBox = (msg = 'Нет соединения. Проверьте интернет и попробуйте снова.') => `<div class="gd a" style="padding:18px;text-align:center"><div style="font-weight:600">Не удалось загрузить</div><div class="muted" style="font-size:13.5px;margin-top:6px">${msg}</div><button class="btn gold press" style="width:100%;margin-top:14px" data-retry>Повторить</button></div>`;

  /* ---------- намазы ---------- */
  const PR = [['fajr', 'Фаджр'], ['sunrise', 'Восход'], ['dhuhr', 'Зухр'], ['asr', 'Аср'], ['maghrib', 'Магриб'], ['isha', 'Иша']];
  function times(date) {
    const coords = new adhan.Coordinates(S.city.lat, S.city.lng);
    const p = (adhan.CalculationMethod[S.method] || adhan.CalculationMethod.UmmAlQura)();
    p.madhab = S.madhab === 'Hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
    return new adhan.PrayerTimes(coords, date || new Date(), p);
  }
  const hm = d => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', hour12: false });
  const SOON = 30 * 60e3; // за 30 минут до намаза ячейка начинает светиться
  function nextPrayer() {
    const now = new Date(); const t = times(now);
    for (const [k, nm] of PR) { if (k !== 'sunrise' && t[k] > now) { const c = t.currentPrayer(); return { k, nm, at: t[k], cur: c === 'none' ? 'isha' : c }; } }
    const tm = new Date(now.getTime() + 864e5); const t2 = times(tm);
    return { k: 'fajr', nm: 'Фаджр', at: t2.fajr, cur: 'isha' };
  }
  function hijri() {
    try { return new Intl.DateTimeFormat({ ru: 'ru-RU', en: 'en-GB', ar: 'ar-SA' }[LG] + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()).replace(' г. х.', ' г.х.'); } catch (e) { return ''; }
  }
  const fmtLeft = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':'); };

  /* ---------- аудио ---------- */
  const audio = new Audio(); audio.preload = 'none';
  // запуск с защитой: прерывание старого запуска при быстром переключении — не ошибка; настоящий сбой — одна повторная попытка
  function safePlay() {
    const src = audio.src;
    return audio.play().catch(e => {
      if (e && e.name === 'AbortError') return;
      if (e && e.name === 'NotAllowedError') { updPlayers(); return; }
      setTimeout(() => { if (audio.src !== src || !audio.paused) return; audio.load(); audio.play().catch(e2 => { if (!e2 || e2.name !== 'AbortError') toast('Не удалось воспроизвести, проверьте интернет'); }); }, 800);
    });
  }
  const P = { mode: null, reciter: null, surah: null, ayahs: null, ayahIdx: -1, repeat: false, rate: 1, zk: null };
  const ZK_BASE = 'https://archive.org/download/makkah-live.-net-athkar-01/MakkahLive.Net_athkar_';
  const ZK_REC = [{ id: 'afs', ru: 'Мишари аль-Афаси', f: { morning: '03', evening: '04', sleep: '11' } }, { id: 'fab', ru: 'Фарес Аббад', f: { morning: '05', evening: '06' } }, { id: 'jbr', ru: 'Мухаммад Джибриль', f: { morning: '07', evening: '08' } }];
  const zkRec = () => ZK_REC.find(r => r.id === S.zkRec) || ZK_REC[0];
  const zkFile = (cat, r) => { r = r || zkRec(); const f = r.f[cat] || ZK_REC[0].f[cat]; return f ? ZK_BASE + f + '.mp3' : null; };
  const zkRecFor = cat => { const r = zkRec(); return r.f[cat] ? r : ZK_REC[0]; };
  const ZK_T = { morning: 'Утренние азкары', evening: 'Вечерние азкары', sleep: 'Азкары перед сном' };
  function playZk(cat) {
    const u = zkFile(cat); if (!u) return;
    if (P.mode === 'zk' && P.zk === cat) { toggle(); return; }
    Object.assign(P, { mode: 'zk', zk: cat, ayahs: null, ayahIdx: -1 });
    audio.src = u; audio.playbackRate = 1; safePlay();
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: ZK_T[cat], artist: rn(zkRecFor(cat)), album: 'Al-Furqan', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    updPlayers();
  }
  const HISN = id => 'https://www.hisnmuslim.com/audio/ar/' + id + '.mp3';
  function zkItemUrls(cat, k) {
    const c = AF.AZKAR.find(x => x.id === cat), it = c && c.items[k]; if (!it) return [];
    const au = (AF.AZ_AU[cat] || {})[k]; if (au) return [HISN(au)];
    if (!it.q) return [];
    const r0 = recById(S.reciter), r = r0.ea ? r0 : recById('afs');
    if (it.q.includes(':')) { const [a, b] = it.q.split(':'); return [AYAH_AUDIO(r, +a, +b)]; }
    const n = +it.q, cnt = { 112: 4, 113: 5, 114: 6 }[n] || 0;
    return [AYAH_AUDIO(r, 1, 1)].concat(Array.from({ length: cnt }, (_, i) => AYAH_AUDIO(r, n, i + 1)));
  }
  function playZkItem(cat, k) {
    const key = cat + '/' + k;
    if (P.mode === 'zki' && P.zk === key) { audio.paused ? audio.play() : audio.pause(); return; }
    const q = zkItemUrls(cat, k); if (!q.length) return toast('Для этого поминания нет озвучки');
    Object.assign(P, { mode: 'zki', zk: key, queue: q, qi: 0, ayahs: null, ayahIdx: -1 });
    audio.src = q[0]; audio.playbackRate = 1; safePlay();
    updPlayers();
  }
  const recById = id => AF.RECITERS.find(r => r.id === id) || AF.RECITERS[0];
  const hasSurah = (r, n) => !(r.miss && r.miss.includes(n));
  function playSurah(n, recId) {
    const r = recById(recId || S.reciter);
    if (!hasSurah(r, n)) { toast(AF.tx('У чтеца ' + rn(r) + ' нет записи этой суры')); return; } S.reciter = r.id; S.lastSurah = n; saveS();
    Object.assign(P, { mode: 'surah', reciter: r, surah: n, ayahs: null, ayahIdx: -1 });
    audio.src = sUrl(r, n); audio.playbackRate = P.rate; safePlay();
    mediaMeta(); updPlayers();
    if (/^#\/player/.test(location.hash)) render(true);
  }
  const curRec = () => P.reciter || recById(S.reciter);
  const wholeTold = {};
  const REPS = [1, 3, 5, 10, 0];
  const rptLbl = () => { const r = S.rep == null ? 1 : S.rep; return r === 0 ? '∞' : r + '×'; };
  const rptBtn = sz => `<button class="rpt press${(S.rep == null ? 1 : S.rep) !== 1 ? ' on' : ''}" data-rpt aria-label="Повтор аята" style="width:${sz}px;height:${sz}px">${I('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>', 15, 2)}<b>${rptLbl()}</b></button>`;
  function playAyahs(n, ayahs, idx) {
    const r = recById(S.reciter);
    if (!r.ea) { if (!(P.mode === 'surah' && P.surah === n && P.reciter && P.reciter.id === r.id)) { playSurah(n, r.id); if (!wholeTold[r.id]) { wholeTold[r.id] = 1; toast(AF.tx(rn(r) + ' читает суру целиком: включил её с начала')); } } else if (audio.paused) audio.play(); return; }
    Object.assign(P, { mode: 'ayah', reciter: r, surah: n, ayahs, ayahIdx: idx, played: 1 });
    audio.src = AYAH_AUDIO(r, n, ayahs[idx].n); audio.playbackRate = P.rate; safePlay();
    mediaMeta(); updPlayers(); hlAyah();
  }
  function changeReciter(id) {
    const r = recById(id), was = !audio.paused; S.reciter = r.id; saveS();
    if (P.mode === 'surah' && P.surah) { P.reciter = r; audio.src = sUrl(r, P.surah); audio.playbackRate = P.rate; if (was) audio.play().catch(() => {}); mediaMeta(); }
    else if (P.mode === 'ayah' && P.ayahs) {
      if (r.ea) { P.reciter = r; audio.src = AYAH_AUDIO(r, P.surah, P.ayahs[Math.max(0, P.ayahIdx)].n); audio.playbackRate = P.rate; if (was) audio.play().catch(() => {}); mediaMeta(); }
      else { Object.assign(P, { mode: 'surah', reciter: r, ayahs: null, ayahIdx: -1 }); audio.src = sUrl(r, P.surah); if (was) audio.play().catch(() => {}); hlAyah(); mediaMeta(); }
    } else if (P.mode !== 'zk' && P.mode !== 'zki') P.reciter = null;
    updPlayers();
    if (/^#\/(player|listen)/.test(location.hash)) render(true);
  }
  function pickRec() {
    const cur = curRec().id; const old = $('.sheetW'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'sheetW';
    el.innerHTML = `<div class="sheetBg"></div><div class="sheet"><div class="sgrab"></div><div style="font-weight:700;font-size:17px;text-align:center;margin-bottom:14px">Выберите чтеца</div><div class="ngrid">${AF.RECITERS.map(x => `<button class="g press rcell ${x.id === cur ? 'on' : ''}" data-rid="${x.id}">${mono(x, 60)}<div class="rn">${esc(rn(x))}</div>${x.ea ? '' : '<div class="muted" style="font-size:10.5px">только суры целиком</div>'}</button>`).join('')}</div></div>`;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
    const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 260); };
    $('.sheetBg', el).onclick = close;
    $$('[data-rid]', el).forEach(b => b.onclick = () => { changeReciter(b.dataset.rid); close(); toast(AF.tx('Чтец: ' + rn(recById(b.dataset.rid)))); });
  }
  /* плавная прокрутка карусели кнопками (без рывков на Android) */
  function glide(el, to) {
    const from = el.scrollLeft, d = to - from; if (Math.abs(d) < 2) return;
    el.style.scrollSnapType = 'none'; const t0 = performance.now(), D = 340;
    const st = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.scrollLeft = from + d * e; if (p < 1) requestAnimationFrame(st); else { el.style.scrollSnapType = ''; el.scrollLeft = to; requestAnimationFrame(() => { if (Math.abs(el.scrollLeft - to) > 2) el.scrollLeft = to; el.dispatchEvent(new Event('scroll')); }); } };
    requestAnimationFrame(st);
  }
  function toggle() { if (!audio.src || ((P.mode === 'zk' || P.mode === 'zki') && !location.hash.startsWith('#/az'))) { playSurah(S.lastSurah || 1); return; } audio.paused ? audio.play() : audio.pause(); }
  function step(d) {
    if (P.mode === 'zk' || P.mode === 'zki') return;
    if (P.mode === 'ayah' && P.ayahs) { const i = P.ayahIdx + d; if (i >= 0 && i < P.ayahs.length) playAyahs(P.surah, P.ayahs, i); return; }
    let n = (P.surah || S.lastSurah || 1) + d; while (n >= 1 && n <= 114 && !hasSurah(curRec(), n)) n += d; if (n >= 1 && n <= 114) playSurah(n);
  }
  audio.addEventListener('ended', () => {
    if (P.mode === 'ayah' && P.ayahs) { const rp = S.rep == null ? 1 : S.rep; if (rp === 0 || (P.played || 1) < rp) { P.played = (P.played || 1) + 1; audio.currentTime = 0; safePlay(); hlAyah(); return; } if (P.ayahIdx + 1 < P.ayahs.length) playAyahs(P.surah, P.ayahs, P.ayahIdx + 1); else { P.ayahIdx = -1; hlAyah(); updPlayers(); } return; }
    if (P.mode === 'zk') { updPlayers(); return; }
    if (P.mode === 'zki') { if (P.queue && P.qi + 1 < P.queue.length) { P.qi++; audio.src = P.queue[P.qi]; audio.play().catch(() => {}); } else updPlayers(); return; }
    if (P.repeat) { audio.currentTime = 0; audio.play(); } else if (P.surah < 114) { let m = P.surah + 1; while (m <= 114 && !hasSurah(P.reciter, m)) m++; if (m <= 114) playSurah(m, P.reciter.id); }
  });
  ['play', 'pause'].forEach(e => audio.addEventListener(e, updPlayers));
  audio.addEventListener('timeupdate', updProg);
  let stallT = 0;
  audio.addEventListener('waiting', () => { if (P.mode === 'zk') toast('Аудио загружается…'); });
  audio.addEventListener('stalled', () => { if (P.mode !== 'zk' || audio.paused || Date.now() - stallT < 15000) return; stallT = Date.now(); const t = audio.currentTime; audio.load(); audio.currentTime = t; audio.play().catch(() => {}); });
  let errSrc = '';
  audio.addEventListener('error', () => { if (!audio.src) return; if (errSrc !== audio.src) { errSrc = audio.src; setTimeout(() => { if (errSrc === audio.src) { audio.load(); audio.play().catch(() => {}); } }, 800); return; } toast('Аудио недоступно, проверьте интернет'); });
  function mediaMeta() {
    if (!('mediaSession' in navigator) || !P.surah) return;
    const sn = (store.get('c.surahs') || [])[P.surah - 1];
    navigator.mediaSession.metadata = new MediaMetadata({ title: P.surah + '. ' + (sn ? stl(sn) : AF.t('Сура')), artist: rn(P.reciter), album: 'Al-Furqan', artwork: [{ src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }] });
    navigator.mediaSession.setActionHandler('play', () => audio.play());
    navigator.mediaSession.setActionHandler('pause', () => audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
  }
  function updPlayers() {
    $$('[data-pp]').forEach(b => b.innerHTML = F(audio.paused ? PLAY : PAUSE, +b.dataset.pp || 20, b.dataset.c || 'currentColor'));
    $$('[data-zki]').forEach(b => { const on = P.mode === 'zki' && P.zk === b.dataset.zki && !audio.paused; b.innerHTML = F(on ? PAUSE : PLAY, 20); b.classList.toggle('on', on); });
    $$('[data-zkpp]').forEach(b => { const on = P.mode === 'zk' && P.zk === b.dataset.zkpp && !audio.paused; b.innerHTML = F(on ? PAUSE : PLAY, +b.dataset.s || 18) + (b.dataset.lb ? `<span>${b.dataset.lb}</span>` : ''); b.classList.toggle('on', on); });
    $$('[data-ptitle]').forEach(e => { const sn = (store.get('c.surahs') || [])[(P.surah || S.lastSurah || 1) - 1]; e.textContent = (P.surah || S.lastSurah || 1) + '. ' + (sn ? stl(sn) : AF.t('Аль-Фатиха')); });
    const cr = curRec();
    $$('[data-prec]').forEach(e => e.textContent = rn(cr)); $$('[data-recar]').forEach(e => e.textContent = cr.ar);
    $$('[data-recav]').forEach(e => { if (e.dataset.rid !== cr.id) { e.dataset.rid = cr.id; e.innerHTML = mono(cr, +e.dataset.recav); } });
  }
  function updProg() {
    const d = audio.duration || 0, c = audio.currentTime || 0, p = d ? c / d * 100 : 0;
    $$('[data-prog] i').forEach(e => e.style.width = p + '%'); $$('[data-prog] b').forEach(e => e.style.left = p + '%');
    const f = s => isFinite(s) ? (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + String(Math.floor(s % 3600 / 60)).padStart(s >= 3600 ? 2 : 1, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
    $$('[data-tcur]').forEach(e => e.textContent = f(c)); $$('[data-tdur]').forEach(e => e.textContent = f(d));
  }
  function hlAyah() {
    $$('[data-ai]').forEach(e => e.classList.toggle('cur', P.mode === 'ayah' && +e.dataset.s === P.surah && +e.dataset.ai === P.ayahIdx));
    const cur = $('[data-ai].cur');
    if (cur) {
      const pg = cur.closest('.mpage');
      if (pg) { const mp = pg.parentNode, idx = $$('.mpage', mp).indexOf(pg); glide(mp, -idx * mp.clientWidth); }
      else cur.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    $$('[data-aylabel]').forEach(e => e.textContent = P.mode === 'ayah' && P.ayahIdx >= 0 ? ((S.rep == null ? 1 : S.rep) !== 1 ? 'Аят ' : 'Читается аят ') + (P.ayahIdx + 1) + ' из ' + P.ayahs.length + ((S.rep == null ? 1 : S.rep) !== 1 ? ' · ' + (P.played || 1) + (S.rep ? '/' + S.rep : '') : '') : 'Нажмите на аят, чтобы слушать');
  }

  /* ---------- экраны ---------- */
  const V = {};
  let ticker;

  V.home = () => {
    const np = nextPrayer(), t = times();
    // одна подсветка на табло: за 30 минут до намаза светится он; иначе — намаз, время которого идёт сейчас; после восхода — следующий (Зухр)
    const soon = np.at - new Date() <= SOON;
    const hk = soon ? np.k : (np.cur && np.cur !== 'sunrise' && np.cur !== 'none' ? np.cur : np.k);
    const cells = PR.map(([k, nm]) => `<div class="c ${hk === k ? (soon ? 'on soon' : 'on') : ''}">${I(PRAYER_IC[k], 24, 1.7, hk === k ? 'var(--gold)' : 'var(--text)')}<span class="tm sh">${hm(t[k])}</span><span class="nm sh">${nm}</span><span class="bar"></span></div>`).join('');
    const tiles = [['quran', 'Коран', '#/quran'], ['listen', 'Слушать', '#/listen'], ['tasbih', 'Азкары', '#/azkar'], ['names', '99 имён', '#/names'], ['kaaba', 'Кааба', '#/qibla'], ['quiz', 'Викторина', '#/quiz'], ['tajweed', 'Таджвид', '#/tajweed'], ['find', 'Найти аят', '#/find']]
      .map(([i, l, h], k) => `<a href="${h}" class="tile g press a d${3 + (k > 3 ? 1 : 0)}"><img src="img/ic/${i}.png" alt=""><span class="sh">${l}</span></a>`).join('');
    const r = curRec();
    return `<div class="homeWrap"><div class="hhead"><img class="logo" src="img/mark.png" alt="Al-Furqan"><a href="#/settings" class="pill g press sh">${I(IC.pin, 16, 1.8, 'var(--gold)')}${esc(S.city.name)}</a></div>
      <div class="count sh"><span class="lb">до ${np.nm === 'Фаджр' ? 'Фаджра' : np.nm === 'Зухр' ? 'Зухра' : np.nm === 'Аср' ? 'Асра' : np.nm === 'Магриб' ? 'Магриба' : 'Иши'} · ${hm(np.at)}</span><span class="n" id="left">${fmtLeft(np.at - new Date())}</span></div>
      ${S.hijri ? `<div class="hijri sh muted">${hijri()}</div>` : ''}
      <div class="homeSpacer"></div>
      <div class="stack">
        <div class="g pray a d1">${cells}</div>
        <div class="g mini a d2"><button class="cover press" data-pickrec aria-label="Сменить чтеца" style="background:radial-gradient(circle at 35% 30%,#3b2e1c,#120d07);box-shadow:inset 0 0 0 1.5px rgba(243,199,102,.5)"><span data-recav="56" data-rid="${r.id}">${mono(r, 56)}</span></button>
          <a href="#/player" class="grow sh press"><div style="font-size:16px;font-weight:600" data-ptitle></div><div class="muted" style="font-size:12.5px;margin-top:2px" data-prec></div></a>
          <button class="rb press" data-act="prev" aria-label="Назад">${F('M5 4h2.6v16H5zM20 4.6v14.8L8.6 12z', 15)}</button>
          <button class="playb press" data-act="toggle" data-pp="20" aria-label="Играть"></button>
          <button class="rb press" data-act="next" aria-label="Вперёд">${F('M16.4 4H19v16h-2.6zM4 4.6v14.8L15.4 12z', 15)}</button></div>
        <a href="#/check" class="g chkban press a d3"><span class="mic">${I(IC.mic, 22, 1.9, '#1a1208')}</span><span class="grow"><b class="sh">Проверь своё чтение</b><span class="muted">Читайте аят, приложение найдёт ошибки</span></span>${I(IC.chev, 18, 1.8, 'var(--dim)')}</a>
        <div class="tiles">${tiles}</div></div></div>`;
  };
  V.home.after = () => {
    clearInterval(ticker);
    let np = nextPrayer();
    ticker = setInterval(() => { const el = $('#left'); if (!el) return clearInterval(ticker); const ms = np.at - new Date(); if (ms <= 0 || (ms <= SOON && !$('.pray .soon'))) { render(true); return; } el.textContent = fmtLeft(ms); }, 1000);
    surahList().then(updPlayers).catch(() => {});
  };

  V.quran = () => `${top('Коран', '#/')}<label class="search g"><span class="dim">${I(IC.search, 18)}</span><input id="q" type="search" placeholder="Поиск по сурам" autocomplete="off"><a href="#/find" class="vmic press" aria-label="Найти аят голосом">${I(IC.mic, 19, 1.9, 'var(--gold)')}</a></label>
    <div id="slist" class="stack" style="margin-top:12px"><div class="spin"></div></div>`;
  V.quran.after = async () => {
    try {
      const list = await surahList();
      const draw = q => {
        q = (q || '').trim().toLowerCase();
        $('#slist').innerHTML = list.filter(s => !q || String(s.number) === q || s.englishName.toLowerCase().includes(q) || snm(s.number).toLowerCase().includes(q) || s.name.includes(q)).map(s =>
          `<a href="#/surah/${s.number}" class="g li sl press">${medal(s.number, 46)}<div class="grow"><div class="tt">${esc(s.englishName)}</div><div class="st">${esc(snm(s.number))}</div>
           <div style="display:flex;gap:8px;margin-top:9px"><span class="badge gold">${s.numberOfAyahs} ${ayW(s.numberOfAyahs)}</span><span class="badge">${s.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div></div>
           <span class="ar goldtxt sname" style="font-weight:700">${esc(s.name.replace('سُورَةُ ', ''))}</span></a>`).join('') || '<div class="muted" style="text-align:center;padding:20px">Ничего не найдено</div>';
      };
      draw(); $('#q').addEventListener('input', e => draw(e.target.value));
    } catch (e) { $('#slist').innerHTML = errBox(); }
  };
  const ayW = n => { const m = n % 100, k = n % 10; return (m >= 11 && m <= 14) ? 'аятов' : k === 1 ? 'аят' : (k >= 2 && k <= 4) ? 'аята' : 'аятов'; };

  let readMode = store.get('readMode', 'cards');
  V.surah = (n) => `<div id="sv"><div class="spin"></div></div>`;
  let jumpTo = null; // открыть суру сразу на нужном аяте: #/surah/N/A
  V.surah.after = async (n, an) => {
    if (an) jumpTo = { n: +n, i: Math.max(0, +an - 1) };
    n = +n; if (!(n >= 1 && n <= 114 && n % 1 === 0)) { location.replace('#/quran'); return; }
    S.lastSurah = n; saveS();
    try {
      const [ar, ru] = await surahText(n); const favs = store.get('favs', []);
      if (!$('#sv')) return;
      const ayahs = ar.ayahs.map((a, i) => ({ number: a.number, n: a.numberInSurah, page: a.page, ar: cleanAyah(a.text, n, i), ru: ru.ayahs[i].text }));
      const snav = `<div class="snav">${n > 1 ? `<a class="g pill press" data-rep href="#/surah/${n - 1}">‹ Предыдущая</a>` : '<span></span>'}${n < 114 ? `<a class="g pill press" data-rep href="#/surah/${n + 1}">Следующая ›</a>` : ''}</div>`;
      const sname = esc(ar.name.replace('سُورَةُ ', ''));
      let html;
      if (readMode === 'mushaf') {
        const mt = S.mtheme === 'same' ? '' : ` data-mt="${S.mtheme}"`;
        html = '';
        $('#dockHost').innerHTML = `<div class="mfull"${mt}><div class="mbar"><a href="#/quran" data-back class="ib g press" aria-label="Назад">${I(IC.back, 18, 2)}</a>
          <div class="grow" style="min-width:0;text-align:center"><div style="font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(ar.englishName)}</div><div class="muted" style="font-size:12px;white-space:nowrap">${esc(snm(n))}</div></div>
          <button class="ib g press" data-mode="cards" aria-label="Читать по аятам с переводом">${I('<path d="M4 6h16M4 12h16M4 18h10"/>', 18, 2)}</button><span class="g pill pgpill" id="pgi">${ayahs[0].page} / 604</span></div>
          <div class="mpages" id="mp"></div>
          <div class="mfab"><button class="cover press" data-pickrec aria-label="Сменить чтеца" style="width:46px;height:46px"><span data-recav="46" data-rid="${curRec().id}">${mono(curRec(), 46)}</span></button>${rptBtn(46)}<button class="playb press" data-act="ayplay" data-pp="18" aria-label="Слушать"></button></div></div>`;
        mState = { n, ayahs, head: `<div class="shead"><span>سورة ${sname}</span></div>${n !== 1 && n !== 9 ? `<div class="bism qr">${BISM}</div>` : ''}` };
      } else {
        html = `${top(ar.englishName, '#/quran')}
        <div style="text-align:center;margin:-4px 0 14px"><div class="ar goldtxt" style="font-size:42px;font-weight:700;line-height:1.35">${esc(ar.name)}</div>
        <div class="muted sh" style="font-size:13.5px">${esc(snm(n))}</div><div style="display:flex;gap:6px;justify-content:center;margin-top:8px"><span class="badge gold">${ar.numberOfAyahs} ${ayW(ar.numberOfAyahs)}</span><span class="badge">${ar.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div>
        <div class="g seg2" style="margin:14px auto 0;max-width:260px"><button data-mode="cards" class="on">По аятам</button><button data-mode="mushaf">Мусхаф</button></div></div>
        <div class="stack">${n !== 1 && n !== 9 ? `<div class="bism qr sh">${BISM}</div>` : ''}${ayahs.map((a, i) => `<div class="gd ayah" data-s="${n}" data-ai="${i}">
            <div class="row" style="justify-content:space-between"><span class="num">${n}:${a.n}</span><span class="row" style="gap:14px"><button class="press" data-share="${i}" aria-label="Поделиться">${I(IC.share, 18, 1.7, 'var(--dim)')}</button><button class="press" data-fav="${n}:${a.n}" aria-label="В избранное">${I(IC.bm, 18, 1.7, favs.some(f => f.ref === n + ':' + a.n) ? 'var(--gold)' : 'var(--dim)')}</button></span></div>
            <div class="at qr">${esc(a.ar)} <span class="am">﴿${AR_DIG(a.n)}﴾</span></div><div class="tr">${esc(a.ru)}</div></div>`).join('')}</div>${snav}`;
      }
      $('#sv').innerHTML = html;
      if (readMode === 'mushaf') { document.body.classList.add('noNav', 'mread'); const go = () => { if ($('#mp')) paginate(); }; let f = null; try { f = document.fonts && document.fonts.load((S.qs || 28) + 'px ' + (QF[S.qf] || QF.sch), 'بسم'); } catch (e) {} if (f) Promise.race([f, new Promise(r => setTimeout(r, 1500))]).then(go, go); else go(); }
      else {
        $('#dockHost').innerHTML = `<div class="dock"><div class="g mini"><button class="cover press" data-pickrec aria-label="Сменить чтеца" style="width:44px;height:44px"><span data-recav="44" data-rid="${curRec().id}">${mono(curRec(), 44)}</span></button><a href="#/player" class="grow press" style="min-width:0" aria-label="Открыть плеер"><div style="font-size:14px;font-weight:600" data-prec>${esc(rn(curRec()))}</div><div class="muted" style="font-size:12px" data-aylabel></div></a>${rptBtn(44)}<button class="playb press" data-act="ayplay" data-pp="18" aria-label="Играть"></button></div></div>`;
        document.body.classList.add('noNav', 'hasDock');
      }
      if (readMode !== 'mushaf') $$('[data-ai]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('button')) return; playAyahs(n, ayahs, +el.dataset.ai); }));
      $$('[data-mode]').forEach(b => b.onclick = () => { if (readMode === b.dataset.mode) return; readMode = b.dataset.mode; store.set('readMode', readMode); render(true); });
      $$('[data-fav]').forEach(b => b.onclick = () => {
        const ref = b.dataset.fav, i = ayahs.findIndex(a => n + ':' + a.n === ref); let f = store.get('favs', []);
        if (f.some(x => x.ref === ref)) { f = f.filter(x => x.ref !== ref); toast('Убрано из избранного'); } else { f.unshift({ ref, ar: ayahs[i].ar, ru: ayahs[i].ru, name: ar.englishName }); toast('Добавлено в избранное'); }
        store.set('favs', f); b.innerHTML = I(IC.bm, 18, 1.7, f.some(x => x.ref === ref) ? 'var(--gold)' : 'var(--dim)');
      });
      $$('[data-share]').forEach(b => b.onclick = () => shareAyah(ayahs[+b.dataset.share].ar, ayahs[+b.dataset.share].ru, ar.englishName + ', ' + n + ':' + ayahs[+b.dataset.share].n));
      $('[data-act=ayplay]').onclick = e => { e.stopPropagation(); if ((P.mode === 'ayah' && P.surah === n && P.ayahIdx >= 0) || (P.mode === 'surah' && P.surah === n && P.reciter && P.reciter.id === S.reciter)) toggle(); else playAyahs(n, ayahs, 0); };
      updPlayers(); hlAyah();
      if (jumpTo && jumpTo.n === n && readMode !== 'mushaf') { const el = $('.stack [data-ai="' + jumpTo.i + '"]'); jumpTo = null; if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('jump'); setTimeout(() => el.classList.remove('jump'), 2200); } }
    } catch (e) { if ($('#sv')) $('#sv').innerHTML = top('Коран', '#/quran') + errBox(); }
  };
  /* мусхаф: высота страницы по экрану, шрифт подгоняется, чтобы страница помещалась целиком */
  /* мусхаф: текст раскладывается по экранам так, чтобы каждый экран помещался целиком (без внутренней прокрутки) */
  let mState = null;
  // запомненная разбивка сур на экраны (по размеру экрана и шрифту), чтобы повторное открытие было мгновенным
  const layCache = {
    m: null,
    load() { if (!this.m) this.m = store.get('mlay', {}); return this.m; },
    get(k) { return this.load()[k] || null; },
    set(k, v) { const m = this.load(); m[k] = v; v.t = Date.now(); const ks = Object.keys(m); if (ks.length > 60) ks.sort((a, b) => (m[a].t || 0) - (m[b].t || 0)).slice(0, ks.length - 60).forEach(x => delete m[x]); store.set('mlay', m); }
  };
  function paginate() {
    const mp = $('#mp'); if (!mp || !mState) return;
    const { n, ayahs, head } = mState;
    const keep = $('[data-ai].cur') ? +$('[data-ai].cur').dataset.ai : null;
    const W = mp.clientWidth - 36, H = mp.clientHeight - 12 - 8;
    const qs = S.qs || 28, HU = H - 22; let lines = Math.max(6, Math.round(HU / (qs * 2.05))); if (HU / lines < qs * 1.92) lines = Math.max(6, Math.floor(HU / (qs * 2.05))); const lh = Math.floor(HU / lines * 100) / 100;
    mp.style.setProperty('--mlh', lh + 'px');
    const mbox = document.createElement('div'); mbox.className = 'mpage mmeas'; mbox.style.cssText = 'height:auto;padding:0;width:' + W + 'px'; const meas = document.createElement('div'); meas.className = 'mtxt qr'; meas.lang = 'ar'; meas.style.setProperty('--mlh', lh + 'px'); mbox.appendChild(meas); mp.appendChild(mbox);
    const fits = h => { meas.innerHTML = h; return meas.scrollHeight <= H; };
    const seg = (a, i, w, last) => `<span class="seg" data-s="${n}" data-ai="${i}">${esc(w)}${last ? `\u00A0<span class="am">﴿${AR_DIG(a.n)}﴾</span>` : ''}</span>`;
    const end = `<div class="mend">${n < 114 ? `<a class="btn gold press" data-rep href="#/surah/${n + 1}">Следующая сура ›</a>` : ''}${n > 1 ? `<a class="btn g press" data-rep href="#/surah/${n - 1}">‹ Предыдущая</a>` : ''}</div>`;
    let scr = null;
    try { scr = fastPages(); } catch (e) { scr = null; }
    if (!scr) scr = slowPages();
    // быстрая раскладка: текст выкладывается один раз, строки режутся на экраны по их положению
    function fastPages() {
      const units = []; ayahs.forEach((a, i) => { const ws = a.ar.split(' '); ws.forEach((w, k) => units.push({ i, w, last: k === ws.length - 1 })); });
      const lkey = ['L2', n, W, H, qs, S.qf || 'sch', lh, units.length].join('.');
      let lay = layCache.get(lkey);
      if (!lay) {
        meas.innerHTML = '<span class="seg">ا</span>';
        const c0 = meas.firstChild.getBoundingClientRect().top - meas.getBoundingClientRect().top;
        meas.innerHTML = end; const endH = meas.scrollHeight;
        meas.innerHTML = head + units.map((u, k) => `<span class="seg" data-k="${k}">${esc(u.w)}${u.last ? `\u00A0<span class="am">﴿${AR_DIG(ayahs[u.i].n)}﴾</span>` : ''}</span>`).join(' ');
        const top0 = meas.getBoundingClientRect().top, sp = meas.querySelectorAll('[data-k]');
        const lines = []; let lt = null;
        sp.forEach((el, k) => { const t = el.getBoundingClientRect().top - top0; if (lt === null || Math.abs(t - lt) > lh / 2) { lines.push({ t, a: k, b: k }); lt = t; } else lines[lines.length - 1].b = k; });
        if (!lines.length) return null;
        const out = []; let s0 = 0;
        while (s0 < lines.length) {
          const base = s0 === 0 ? 0 : lines[s0].t - c0; let e = s0;
          while (e + 1 < lines.length && lines[e + 1].t - c0 + lh - base <= H - 1) e++;
          out.push([lines[s0].a, lines[e].b, s0 === 0 ? 0 : 1]); s0 = e + 1;
        }
        const lp = out[out.length - 1], le = lines.length - 1, ls = lines.findIndex(l => l.a === lp[0]);
        const used = lines[le].t - c0 + lh - (ls === 0 ? 0 : lines[ls].t - c0);
        lay = { p: out, eo: used + endH > H - 1 ? 1 : 0, fresh: 1 };
      }
      const pages = lay.p.map((r, j) => {
        let h = '', ca = -1, buf = [], ll = false;
        const put = () => { if (buf.length) h += (h ? ' ' : '') + seg(ayahs[ca], ca, buf.join(' '), ll); buf = []; };
        for (let k = r[0]; k <= r[1]; k++) { const u = units[k]; if (u.i !== ca) { put(); ca = u.i; } buf.push(u.w); ll = u.last; }
        put();
        return { p: ayahs[units[r[0]].i].page, h: (j === 0 ? head : '') + h + (j === lay.p.length - 1 && !lay.eo ? end : '') };
      }).concat(lay.eo ? [{ p: ayahs[ayahs.length - 1].page, h: end }] : []);
      pages.lkey = lkey; pages.lay = lay;
      return pages;
    }
    // прежняя раскладка (запасной вариант)
    function slowPages() {
    const scr = []; let pre = head, cur = '', pg = null;
    const flush = () => { if (pre || cur) scr.push({ p: pg || ayahs[0].page, h: pre + cur }); pre = ''; cur = ''; pg = null; };
    ayahs.forEach((a, i) => {
      if (pg == null) pg = a.page;
      const full = seg(a, i, a.ar, true);
      if (fits(pre + cur + ' ' + full)) { cur += ' ' + full; return; }
      let words = a.ar.split(' ');
      while (words.length) {
        let lo = 1, hi = words.length, best = 0;
        while (lo <= hi) { const m = (lo + hi) >> 1; if (fits(pre + cur + ' ' + seg(a, i, words.slice(0, m).join(' '), m === words.length))) { best = m; lo = m + 1; } else hi = m - 1; }
        if (!best) { if (pre || cur) { flush(); pg = a.page; continue; } best = 1; }
        if (pg == null) pg = a.page;
        cur += ' ' + seg(a, i, words.slice(0, best).join(' '), best === words.length); words = words.slice(best);
        if (words.length) { flush(); pg = a.page; }
      }
    });
    if (fits(pre + cur + end)) cur += end; else { flush(); cur = end; }
    flush(); return scr;
    }
    mbox.remove();
    mp.innerHTML = scr.map(x => `<div class="mpage" data-pg="${x.p}"><div class="mtxt qr" lang="ar">${x.h}</div></div>`).join('');
    const fresh = !scr.lay || scr.lay.fresh;
    if (scr.lay && fresh && !$$('.mpage .mtxt', mp).some(t => t.scrollHeight > H + 4)) { delete scr.lay.fresh; layCache.set(scr.lkey, scr.lay); }
    else if (fresh && $$('.mpage .mtxt', mp).some(t => t.scrollHeight > H + 4)) { mp.dataset.slow = 1; mp.appendChild(mbox); scr = slowPages(); mbox.remove(); mp.innerHTML = scr.map(x => `<div class="mpage" data-pg="${x.p}"><div class="mtxt qr" lang="ar">${x.h}</div></div>`).join(''); }
    const HH = mp.clientHeight - 20; const pgs = $$('.mpage', mp);
    pgs.forEach((p, i) => { const t = p.querySelector('.mtxt'); if (i < pgs.length - 1 && !t.querySelector('[data-ai="' + (ayahs.length - 1) + '"] .am')) t.classList.add('mfillx'); const sh = t.querySelector('.shead'); if (!sh || i === pgs.length - 1) return;
      const extra = HH - 8 - t.scrollHeight; if (extra > 2) { sh.style.paddingTop = (extra / 2).toFixed(1) + 'px'; sh.style.paddingBottom = (extra / 2).toFixed(1) + 'px'; } });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) { const el = $('#pgi'); if (el) el.textContent = e.target.dataset.pg + ' / 604'; } }), { root: mp, threshold: [.6] });
    $$('.mpage', mp).forEach(p => io.observe(p));
    $$('[data-ai]', mp).forEach(el => el.addEventListener('click', () => playAyahs(n, ayahs, +el.dataset.ai)));
    if (keep != null || (P.mode === 'ayah' && P.surah === n)) hlAyah();
    if (jumpTo && jumpTo.n === n) { const el = mp.querySelector('[data-ai="' + jumpTo.i + '"]'); jumpTo = null; const pg = el && el.closest('.mpage'); if (pg) { const idx = $$('.mpage', mp).indexOf(pg); mp.scrollLeft = -idx * mp.clientWidth; mp.querySelectorAll('[data-ai="' + el.dataset.ai + '"]').forEach(x => { x.classList.add('jump'); setTimeout(() => x.classList.remove('jump'), 2200); }); } }
  }

  /* ---------- «Проверь себя»: чтение аята с проверкой огласовок, букв и правил таджвида (модель работает на телефоне) ---------- */
  let CK = null;
  function stopCheck() { if (!CK) return; CK.dead = true; try { CK.rec && CK.rec.stop(); } catch (e) {} try { CK.au && CK.au.pause(); } catch (e) {} clearInterval(CK.vu); clearInterval(CK.live); CK = null; }
  V.check = (sn, an) => {
    const n = Math.min(114, Math.max(1, +sn || 1)), list = store.get('c.surahs') || [];
    const opts = Array.from({ length: 114 }, (_, k) => `<option value="${k + 1}"${k + 1 === n ? ' selected' : ''}>${k + 1}. ${esc(list[k] ? list[k].englishName : snm(k + 1))} · ${esc(snm(k + 1))}</option>`).join('');
    const hide = store.get('ckHide', false);
    return `${top('Проверь себя', '#/')}
      <div class="g chkset a"><select id="cks" aria-label="Сура">${opts}</select><div class="row" style="gap:8px;margin-top:8px"><select id="cka" aria-label="Аят" style="flex:1"><option>…</option></select>
      <button class="chip g press${hide ? ' on' : ''}" id="ckh" aria-pressed="${hide}">${hide ? 'По памяти' : 'С текстом'}</button></div></div>
      <div class="g chkbox a d1"><div id="ckt" class="cktxt qr" lang="ar" dir="rtl"><div class="spin"></div></div><div id="ckr" class="ckres"></div></div>
      <div class="ckctl a d2"><button class="ckmic press" id="ckm" aria-label="Начать чтение">${I(IC.mic, 30, 2, '#1a1208')}</button><div id="ckst" class="muted ckst">Нажмите и читайте аят вслух</div></div>
      <div class="row a d2" style="gap:8px;justify-content:center;margin-top:10px"><button class="btn g press" id="ckp" style="flex:1">▶ Послушать</button><button class="btn gold press" id="ckn" style="flex:1">Следующий аят ›</button></div>
      <div class="muted" style="font-size:12px;text-align:center;margin:14px 6px 0;line-height:1.45">Проверяются огласовки и танвин, буквы (в том числе твёрдые и мягкие), пропуски, мадды, гунна, ихфа, икляб, идгам, шадда и калькаля. Тафхим буквы ر и лям в слове «Аллах» пока не проверяются. Проверка работает на телефоне, запись никуда не отправляется. Это помощник для самопроверки и не заменяет учителя.</div>`;
  };
  V.check.after = async (sn, an) => {
    const n = Math.min(114, Math.max(1, +sn || 1));
    let data; try { data = await AFTJ.refSurah(n); } catch (e) { $('#ckt').innerHTML = errBox(); return; }
    if (!$('#ckt')) return;
    let ai = Math.min(data.length - 1, Math.max(0, (+an || 1) - 1));
    const ay = data[ai], W = ay.w.length;
    $('#cka').innerHTML = data.map((_, k) => `<option value="${k + 1}"${k === ai ? ' selected' : ''}>Аят ${k + 1} из ${data.length}</option>`).join('');
    $('#cks').onchange = e => { navSoft = true; location.replace('#/check/' + e.target.value + '/1'); };
    $('#cka').onchange = e => { navSoft = true; location.replace('#/check/' + n + '/' + e.target.value); };
    let hide = store.get('ckHide', false);
    stopCheck(); const ck = CK = { rec: null, au: new Audio(), parts: [], busy: Promise.resolve(), reach: -1, res: null, on: false };
    const setSt = t => { const e = $('#ckst'); if (e) e.textContent = t; };
    function paint() {
      const res = ck.res;
      $('#ckt').innerHTML = ay.w.map((t, k) => {
        let c = 'pend';
        if (res) c = res[k].notes.some(x => x.rule === 'word') ? 'miss' : res[k].jali ? 'bad' : !res[k].ok ? 'near' : 'ok';
        else if (k <= ck.reach) c = 'read';
        return `<span class="w ${c}${hide && c === 'pend' ? ' hid' : ''}" data-k="${k}">${esc(t)}</span>`;
      }).join(' ') + ` <span class="am">﴿${AR_DIG(ai + 1)}﴾</span>`;
      if (!res) { $('#ckr').innerHTML = ''; return; }
      const bad = res.filter(r => r.jali).length, fine = res.filter(r => !r.ok && !r.jali).length, ok = res.filter(r => r.ok).length;
      const head = !bad && !fine ? `<div class="ckgood">Ма шаа Аллах! Ошибок не найдено</div>` : `<div class="ckscore"><b>${ok}</b> из ${W} слов без замечаний${bad ? ` · явных ошибок: ${bad}` : ''}${fine ? ` · тонкостей таджвида: ${fine}` : ''}</div>`;
      const lines = res.map((r, k) => ({ r, k })).filter(x => !x.r.ok).slice(0, 12).map(x => `<div class="ckerr ${x.r.jali ? 'j' : 'k'}" data-k="${x.k}"><span class="qr" lang="ar">${esc(x.r.word)}</span><span>${x.r.notes.map(q => esc(q.msg)).join('<br>')}</span></div>`).join('');
      $('#ckr').innerHTML = head + lines + (bad || fine ? '<div class="muted" style="font-size:12px;margin-top:8px">Красным — явные ошибки, жёлтым — тонкости таджвида. Нажмите «Послушать», чтобы сравнить с чтецом</div>' : '');
    }
    paint();
    $('#ckh').onclick = () => { hide = !hide; store.set('ckHide', hide); $('#ckh').classList.toggle('on', hide); $('#ckh').textContent = hide ? 'По памяти' : 'С текстом'; paint(); };
    const mic = $('#ckm');
    const heardNow = () => ck.parts.length ? AFTJ.joinHeard(ck.parts) : null;
    const segment = (a, z) => {
      const rec = ck.rec, t0 = rec.t(a);
      ck.busy = ck.busy.then(async () => {
        if (ck.dead) return;
        const pcm = await rec.slice(a, z); if (pcm.length < 1600) return;
        const h = await AFTJ.hear(pcm); h.t0 = t0; ck.parts.push(h);
        ck.prov = null; const hn = heardNow(); ck.reach = Math.max(ck.reach, AFTJ.reached(ay, hn.s));
        if (!ck.dead && !ck.res) paint();
        if (ck.on && ck.reach >= W - 1) { ck.endB = z; finish(); }
      }).catch(e => console.error('ckseg', e && e.stack || e));
    };
    async function finish() {
      if (!ck.on) return; ck.on = false; clearInterval(ck.vu); clearInterval(ck.live); mic.classList.remove('on'); mic.style.removeProperty('--lv');
      const total = Math.min(ck.endB || Infinity, ck.rec.finish()[1]);
      setSt('Проверяю…'); await ck.busy; if (ck.dead) return;
      // итог — по всей записи целиком (без разрезов внутри слов); длинный аят модуль сам делит по самым тихим местам
      let h = null; try { const pcm = await ck.rec.slice(0, total); if (pcm.length > 3200) h = await AFTJ.hear(pcm); } catch (e) { h = heardNow(); }
      if (ck.dead) return;
      if (!h || h.s.length < 3) { setSt('Ничего не услышано. Нажмите и читайте громче'); ck.reach = -1; paint(); return; }
      const ref = AFTJ.recited(ay, h.s); ck.res = AFTJ.listen(ref, h.s, h.probs, h.times);
      paint(); setSt('Нажмите, чтобы прочитать ещё раз'); buzz(ck.res.some(r => r.jali) ? [60, 40, 60] : 20);
    }
    async function start() {
      try { audio.pause(); } catch (e) {} try { ck.au.pause(); } catch (e) {}
      if (!AFTJ.ready() && !(await AFTJ.cached()) && !ck.okDl) { ck.okDl = true; setSt('Один раз нужно скачать модуль проверки (около 20 МБ). Нажмите микрофон ещё раз, чтобы скачать и начать'); return; }
      if (!AFTJ.ready()) { mic.disabled = true; try { await AFTJ.loadModel(p => setSt('Загружаю модуль проверки: ' + Math.round(p * 100) + '%')); } catch (e) { mic.disabled = false; setSt('Не удалось загрузить модуль. Проверьте интернет и попробуйте снова'); return; } mic.disabled = false; if (ck.dead) return; }
      ck.parts = []; ck.res = null; ck.reach = -1; ck.endB = 0; ck.busy = Promise.resolve();
      try { ck.rec = await AFTJ.recorder(segment); } catch (e) { setSt(e && e.name === 'NotAllowedError' ? 'Разрешите доступ к микрофону для этого приложения' : 'Не удалось включить микрофон'); return; }
      if (ck.dead) { ck.rec.stop(); return; }
      ck.on = true; paint(); mic.classList.add('on'); setSt('Слушаю… читайте аят, в конце нажмите ещё раз');
      ck.vu = setInterval(() => { if (ck.rec) mic.style.setProperty('--lv', Math.min(1, ck.rec.level()).toFixed(2)); if (ck.rec && ck.rec.seconds() > 150) finish(); }, 120);
      // пока фраза ещё читается: предварительное распознавание раз в ~2,5 с, чтобы слова открывались на ходу
      ck.live = setInterval(() => {
        if (!ck.on || ck.provBusy) return; const [a, z] = ck.rec.pending(); if (ck.rec.t(z - a) < 1.5) return;
        ck.provBusy = true;
        ck.busy.then(async () => { const pcm = await ck.rec.slice(a, z); const h = await AFTJ.hear(pcm); const all = AFTJ.joinHeard(ck.parts.concat([Object.assign(h, { t0: 0 })]));
          const r = AFTJ.reached(ay, all.s); if (!ck.dead && ck.on && r > ck.reach) { ck.reach = r; paint(); } }).catch(() => {}).then(() => { ck.provBusy = false; });
      }, 2500);
    }
    mic.onclick = () => { if (ck.on) finish(); else start(); };
    const rr = curRec().ea ? curRec() : recById('afs');
    $('#ckp').onclick = () => { if (ck.on) finish(); try { audio.pause(); } catch (e) {} ck.au.src = AYAH_AUDIO(rr, n, ai + 1); ck.au.play().catch(() => toast('Не удалось воспроизвести, проверьте интернет')); setSt(AF.tx('Читает ' + rn(rr))); };
    $('#ckr').onclick = e => { const el = e.target.closest('[data-k]'); if (!el) return; const w = $('#ckt [data-k="' + el.dataset.k + '"]'); if (w) { w.classList.add('flash'); setTimeout(() => w.classList.remove('flash'), 900); } };
    const nx = ai + 1 < data.length ? `#/check/${n}/${ai + 2}` : n < 114 ? `#/check/${n + 1}/1` : '';
    if (nx) $('#ckn').onclick = () => { navSoft = true; location.replace(nx); }; else $('#ckn').style.display = 'none';
  };

  /* ---------- найти аят голосом (та же модель, работает на телефоне) ---------- */
  V.find = () => `${top('Найти аят голосом', '#/quran')}
    <div class="ckctl a" style="margin-top:22px"><button class="ckmic press" id="fdm" aria-label="Начать">${I(IC.mic, 30, 2, '#1a1208')}</button><div id="fdst" class="muted ckst">Нажмите и прочитайте отрывок аята, 3–10 секунд</div></div>
    <div id="fdr" class="stack a d1" style="margin-top:16px"></div>
    <div class="muted" style="font-size:12px;text-align:center;margin:16px 6px 0;line-height:1.45">Распознавание работает на телефоне, запись никуда не отправляется. Короткие и часто повторяющиеся аяты (например, «فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ») встречаются в Коране несколько раз: смотрите все найденные варианты.</div>`;
  V.find.after = () => {
    stopCheck(); const ck = CK = { rec: null, au: null, on: false };
    const mic = $('#fdm'), st = t => { const e = $('#fdst'); if (e) e.textContent = t; };
    async function finish() {
      if (!ck.on) return; ck.on = false; clearInterval(ck.vu); mic.classList.remove('on');
      const total = ck.rec.finish()[1]; st('Ищу…');
      try {
        const pcm = await ck.rec.slice(0, total); if (ck.dead) return;
        const h = await AFTJ.hear(pcm); if (ck.dead) return;
        const res = h.s.length >= 3 ? await AFTJ.find(h.s) : [];
        if (!res.length || res[0][2] < .45) { st('Не удалось узнать аят. Прочитайте отрывок подлиннее и чётче'); $('#fdr').innerHTML = ''; return; }
        st(res[0][2] >= .75 ? 'Найдено' : 'Возможно, это один из этих аятов');
        const top3 = res.filter((r, i) => i === 0 || r[2] >= Math.max(.45, res[0][2] - .2)).slice(0, 4);
        const list = store.get('c.surahs') || [];
        const cards = await Promise.all(top3.map(async ([sn, an, sc]) => { let ar = '', ru = ''; try { const [A, R] = await surahText(sn); ar = cleanAyah(A.ayahs[an - 1].text, sn, an - 1); ru = R.ayahs[an - 1].text; } catch (e) {}
          return `<div class="gd ayah"><div class="row" style="justify-content:space-between"><span class="num">${sn}:${an} · ${esc(list[sn - 1] ? list[sn - 1].englishName : snm(sn))}</span><span class="badge gold">совпадение ${Math.round(sc * 100)}%</span></div>
            ${ar ? `<div class="at qr">${esc(ar)}</div>` : ''}${ru ? `<div class="tr">${esc(ru)}</div>` : ''}
            <div class="row" style="gap:8px;margin-top:12px"><a class="btn gold press" style="flex:1;height:42px" href="#/surah/${sn}/${an}">Открыть</a><a class="btn g press" style="flex:1;height:42px" href="#/check/${sn}/${an}">Проверить чтение</a></div></div>`; }));
        if (!ck.dead) $('#fdr').innerHTML = cards.join('');
      } catch (e) { st('Не получилось. Проверьте интернет при первом запуске и попробуйте снова'); }
    }
    async function start() {
      try { audio.pause(); } catch (e) {}
      if (!AFTJ.ready() && !(await AFTJ.cached()) && !ck.okDl) { ck.okDl = true; st('Один раз нужно скачать модуль распознавания (около 20 МБ). Нажмите микрофон ещё раз'); return; }
      if (!AFTJ.ready()) { mic.disabled = true; try { await AFTJ.loadModel(p => st('Загружаю модуль: ' + Math.round(p * 100) + '%')); } catch (e) { mic.disabled = false; st('Не удалось загрузить модуль. Проверьте интернет'); return; } mic.disabled = false; if (ck.dead) return; }
      $('#fdr').innerHTML = '';
      try { ck.rec = await AFTJ.recorder(() => { if (ck.on && ck.rec.seconds() > 2.5) finish(); }); } catch (e) { st(e && e.name === 'NotAllowedError' ? 'Разрешите доступ к микрофону для этого приложения' : 'Не удалось включить микрофон'); return; }
      if (ck.dead) { ck.rec.stop(); return; }
      ck.on = true; mic.classList.add('on'); st('Слушаю… прочитайте отрывок');
      ck.vu = setInterval(() => { if (ck.rec) mic.style.setProperty('--lv', Math.min(1, ck.rec.level()).toFixed(2)); if (ck.rec && ck.rec.seconds() > 20) finish(); }, 120);
    }
    mic.onclick = () => { if (ck.on) finish(); else start(); };
  };

  /* ---------- уроки таджвида ---------- */
  let TJL = null;
  const lessons = () => TJL || (TJL = fetch('data/tajweed-lessons' + (LG === 'ru' ? '' : '.' + LG) + '.json').then(r => { if (!r.ok) throw new Error('net'); return r.json(); }).catch(e => { TJL = null; throw e; }));
  // арабские вставки внутри русского текста: отдельный блок с арабским шрифтом и своим направлением
  const arIn = t => esc(t).replace(/[\u0600-\u06FF](?:[\u0600-\u06FF\u0750-\u077F\s]*[\u0600-\u06FF])?/g, m => `<bdi class="arin" lang="ar">${m}</bdi>`);
  const ring = (pc, sz) => { const r = sz / 2 - 3, c = 2 * Math.PI * r; return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="4"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="var(--gold)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pc / 100)}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="${sz * .27}" font-weight="700" fill="currentColor">${pc}%</text></svg>`; };
  V.tajweed = () => `${top('Уроки таджвида', '#/more')}<div id="tjl" class="stack a" style="gap:8px"><div class="spin"></div></div>
    <div class="muted" style="font-size:12px;text-align:center;margin:14px 6px 0;line-height:1.45">Уроки составлены по общепринятым правилам чтения Хафс от Асыма. Каждый пример взят из текста мусхафа и проверен. Для полного освоения таджвида нужен учитель.</div>`;
  V.tajweed.after = async () => {
    try { const L = await lessons(), sc = store.get('tjScore', {});
      $('#tjl').innerHTML = L.map((l, i) => `<a href="#/lesson/${i}" class="g li press"><span class="tjring" style="color:var(--text)">${ring(sc[l.id] || 0, 46)}</span><div class="grow"><div class="tt">${i + 1}. ${esc(l.t)}</div><div class="st">${esc(l.s)}</div></div>${I(IC.chev, 18, 1.8, 'var(--dim)')}</a>`).join('');
    } catch (e) { $('#tjl').innerHTML = errBox(); }
  };
  V.lesson = i => `<div id="lsv"><div class="spin"></div></div>`;
  V.lesson.after = async i => {
    let L; try { L = await lessons(); } catch (e) { $('#lsv').innerHTML = top('Урок', '#/tajweed') + errBox(); return; }
    i = Math.max(0, Math.min(L.length - 1, +i || 0)); const l = L[i]; if (!$('#lsv')) return;
    const hr = recById('hsr');
    const exHtml = await Promise.all(l.ex.map(async (e, k) => { let ar = '', ru = ''; try { const [A, R] = await surahText(e.s); ar = cleanAyah(A.ayahs[e.a - 1].text, e.s, e.a - 1); ru = R.ayahs[e.a - 1].text; } catch (x) {}
      const txt = ar ? ar.split(' ').map(t => t === e.w ? `<mark class="tjw">${esc(t)}</mark>` : esc(t)).join(' ') : `<mark class="tjw">${esc(e.w)}</mark>`;
      return `<div class="gd ayah"><div class="row" style="justify-content:space-between"><span class="num">${e.s}:${e.a}</span></div><div class="at qr">${txt}</div><div class="tjnote">${arIn(e.n)}</div>
        <div class="row" style="gap:8px;margin-top:12px"><button class="btn g press" style="flex:1;height:42px" data-lplay="${k}">▶ Послушать</button><a class="btn gold press" style="flex:1;height:42px" href="#/check/${e.s}/${e.a}">${I(IC.mic, 16, 2, '#1a1208')} Проверить себя</a></div></div>`; }));
    $('#lsv').innerHTML = `${top('Урок ' + (i + 1), '#/tajweed')}
      <div class="a"><div class="sh" style="font-size:22px;font-weight:700;line-height:1.25">${esc(l.t)}</div><div class="muted" style="margin-top:4px">${esc(l.s)}</div></div>
      <div class="gd a d1 tjbody">${l.b.map(p => `<p>${arIn(p)}</p>`).join('')}</div>
      <div class="sec sh">Примеры из Корана</div><div class="stack a d2">${exHtml.join('')}</div>
      <div class="sec sh">Тест</div><div class="gd tjq" id="tjq"></div>
      <div class="snav">${i > 0 ? `<a class="g pill press" data-rep href="#/lesson/${i - 1}">‹ Назад</a>` : '<span></span>'}${i + 1 < L.length ? `<a class="g pill press" data-rep href="#/lesson/${i + 1}">Следующий урок ›</a>` : ''}</div>`;
    const au = new Audio(); stopCheck(); CK = { au, dead: false };
    $$('[data-lplay]').forEach(b => b.onclick = () => { const e = l.ex[+b.dataset.lplay]; try { audio.pause(); } catch (x) {} au.src = AYAH_AUDIO(hr, e.s, e.a); au.play().catch(() => toast('Не удалось воспроизвести, проверьте интернет')); });
    // тест: по одному вопросу, результат сохраняется
    let qi = 0, right = 0;
    const drawQ = () => {
      const box = $('#tjq'); if (!box) return;
      if (qi >= l.q.length) { const pc = Math.round(100 * right / l.q.length), sc = store.get('tjScore', {}); if (pc > (sc[l.id] || 0)) { sc[l.id] = pc; store.set('tjScore', sc); }
        box.innerHTML = `<div style="text-align:center"><div style="color:var(--text);display:inline-block">${ring(pc, 72)}</div><div style="font-weight:700;margin-top:6px">${pc === 100 ? 'Ма шаа Аллах! Всё верно' : 'Верно ' + right + ' из ' + l.q.length}</div><button class="btn g press" style="width:100%;margin-top:12px" id="tjre">Пройти ещё раз</button></div>`;
        $('#tjre').onclick = () => { qi = 0; right = 0; drawQ(); }; return; }
      const q = l.q[qi];
      box.innerHTML = `<div class="muted" style="font-size:12px">Вопрос ${qi + 1} из ${l.q.length}</div><div style="font-weight:600;margin:6px 0 10px">${arIn(q.q)}</div><div class="stack" style="gap:8px">${q.o.map((o, k) => `<button class="opt g press" data-o="${k}">${arIn(o)}</button>`).join('')}</div>`;
      $$('[data-o]', box).forEach(b => b.onclick = () => { if (box.dataset.lock) return; box.dataset.lock = 1; const k = +b.dataset.o, ok = k === q.c; if (ok) right++; buzz(ok ? 20 : [70, 50, 70]);
        b.classList.add(ok ? 'ok' : 'bad'); if (!ok) $$('[data-o]', box)[q.c].classList.add('ok'); setTimeout(() => { delete box.dataset.lock; qi++; drawQ(); }, ok ? 700 : 1500); });
    };
    drawQ();
  };

  function shareAyah(ar, ru, ref) {
    const text = ar + '\n\n' + ru + '\n\n— ' + ref + ' (' + CREDIT + ')\nAl-Furqan';
    if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('Скопировано'); }
  }

  V.listen = () => {
    const r = recById(S.reciter); const sn = (store.get('c.surahs') || [])[(S.lastSurah || 1) - 1];
    return `${top('Слушать Коран', '#/')}
      <a href="#/player" class="g mini press a" style="margin-bottom:6px">${mono(r, 56)}<div class="grow"><div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);font-weight:700">Продолжить</div><div style="font-size:15.5px;font-weight:600" data-ptitle>${S.lastSurah}. ${sn ? esc(stl(sn)) : ''}</div><div class="muted" style="font-size:12px" data-prec>${esc(rn(r))}</div></div><span class="playb" data-pp="18" data-c="#fff"></span></a>
      <div class="sec sh">Чтецы</div>
      <div class="ngrid a d1">${AF.RECITERS.map(x => `<a href="#/reciter/${x.id}" class="g press" style="padding:14px 6px 12px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px">${mono(x, 64)}<div style="font-size:13px;font-weight:600;line-height:1.25">${esc(rn(x))}</div>${LG === 'ar' ? '' : `<div class="ar" style="font-size:14px;color:var(--gold);line-height:1.2">${esc(x.ar)}</div>`}</a>`).join('')}</div>`;
  };
  V.listen.after = () => updPlayers();

  V.reciter = (id) => {
    const r = recById(id);
    return `${top('Чтец', '#/listen')}<div class="a" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px">
      <div style="border-radius:50%;box-shadow:0 0 40px rgba(243,199,102,.35)">${mono(r, 104)}</div><div class="sh" style="font-size:21px;font-weight:700;margin-top:4px">${esc(rn(r))}</div>${LG === 'ar' ? '' : `<div class="ar goldtxt" style="font-size:20px;font-weight:700">${esc(r.ar)}</div>`}<div class="muted" style="font-size:12px">Чтение по Хафсу от Асыма · ${114 - (r.miss ? r.miss.length : 0)} сур</div>${r.credit ? `<a class="muted" style="font-size:12px;text-decoration:underline" href="${r.credit.u}" target="_blank" rel="noopener">Аудио: ${esc(r.credit.t)}</a>` : ''}</div>
      <div class="row" style="margin:14px 0 10px"><button class="btn gold press grow" data-playall>${F(PLAY, 16, '#2a1606')}Слушать всё</button></div>
      <div id="rl" class="stack" style="gap:8px"><div class="spin"></div></div>`;
  };
  V.reciter.after = async (id) => {
    const r = recById(id);
    $('[data-playall]').onclick = () => { playSurah(1, r.id); location.hash = '#/player'; };
    try {
      const list = await surahList();
      $('#rl').innerHTML = list.map(s => `<button class="g li press" style="text-align:left;width:100%;${hasSurah(r, s.number) ? '' : 'opacity:.4'}" data-ps="${s.number}">${medal(s.number, 34)}<div class="grow"><div class="tt" style="font-size:14.5px">${esc(s.englishName)}</div><div class="st">${esc(snm(s.number))}</div></div><span class="ar" style="font-size:19px;color:var(--gold)">${esc(s.name.replace('سُورَةُ ', ''))}</span></button>`).join('');
      $$('[data-ps]').forEach(b => b.onclick = () => { playSurah(+b.dataset.ps, r.id); location.hash = '#/player'; });
    } catch (e) { $('#rl').innerHTML = errBox(); }
  };

  V.player = () => {
    const n = P.surah || S.lastSurah || 1; const r = curRec(); const sn = (store.get('c.surahs') || [])[n - 1];
    return `<div style="display:flex;flex-direction:column;min-height:calc(100vh - 60px - var(--safe-t) - var(--safe-b))">
      ${top('', '#/listen', `<button class="ib g press" data-act="speed" aria-label="Скорость" style="font-size:12.5px;font-weight:700;color:var(--gold)">${P.rate}×</button>`)}
      <div class="a" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;margin-top:8px">
        <div style="filter:drop-shadow(0 0 16px rgba(255,200,120,.35))">${medal(n, 64)}</div>
        <div class="bigtitle sh" style="margin-top:10px">${sn ? esc(stl(sn)) : 'Сура ' + n}</div>
        ${LG === 'ar' ? '' : `<div class="ar goldtxt bigar" style="font-weight:700">${sn ? esc(sn.name.replace('سُورَةُ ', '')) : ''}</div>`}
        <div class="sh" style="font-size:16px;color:var(--text2)">${esc(snm(n))}</div>
        ${sn ? `<div style="display:flex;gap:8px;margin-top:6px"><span class="badge" style="font-size:13px;padding:6px 14px">${sn.numberOfAyahs} ${ayW(sn.numberOfAyahs)}</span><span class="badge" style="font-size:13px;padding:6px 14px">${sn.revelationType === 'Meccan' ? 'Мекканская' : 'Мединская'}</span></div>` : ''}
        ${P.mode === 'ayah' ? `<div class="badge gold" style="font-size:13px;padding:6px 14px;margin-top:4px" data-aylabel></div>` : ''}</div>
      <div style="flex:1;min-height:24px"></div>
      <div class="stack" style="gap:16px">
        <button data-pickrec class="g press" style="width:100%;text-align:left;display:flex;align-items:center;gap:14px;padding:12px 14px 12px 12px;border-radius:24px"><span data-recav="68" data-rid="${r.id}">${mono(r, 68)}</span><div class="grow"><div style="font-size:18px;font-weight:700" data-prec>${esc(rn(r))}</div>${LG === 'ar' ? '' : `<div class="ar" style="font-size:17px;color:var(--gold);text-align:left" data-recar>${esc(r.ar)}</div>`}<div class="muted" style="font-size:12px;margin-top:2px">Нажмите, чтобы сменить чтеца</div>${r.credit ? `<div class="muted" style="font-size:11px;margin-top:2px">Аудио: ${esc(r.credit.t)}</div>` : ''}</div>${I('<path d="M7 9l5 5 5-5"/>', 22, 2)}</button>
        <div><div class="prog" data-prog><i></i><b style="left:0"></b></div><div class="times"><span data-tcur>0:00</span><span data-tdur>0:00</span></div></div>
        <div class="ctl"><button class="cb press" data-act="prev" aria-label="Предыдущая сура">${F('M5 4h2.6v16H5zM20 4.6v14.8L8.6 12z', 24)}</button><button class="cb press" data-act="rew" aria-label="Назад 10 секунд">${F('M12 12l9 6V6zM2.5 12l9 6V6z', 24)}</button>
          <button class="cb big press" data-act="toggle" data-pp="32" aria-label="Играть"></button>
          <button class="cb press" data-act="fwd" aria-label="Вперёд 10 секунд">${F('M12 12L3 18V6zM21.5 12l-9 6V6z', 24)}</button><button class="cb press" data-act="next" aria-label="Следующая сура">${F('M16.4 4H19v16h-2.6zM4 4.6v14.8L15.4 12z', 24)}</button></div>
        <div style="display:flex;justify-content:center;gap:22px;margin:4px 0 8px"><button class="cb sm press ${P.repeat ? 'on' : ''}" data-act="repeat" aria-label="Повтор">${I(IC.rep, 24, 2.2)}</button>
          <a class="cb sm press" href="#/surah/${n}" aria-label="Читать суру">${I(IC.book, 22, 2)}</a>
          <a class="cb sm green press" href="${sUrl(r, n)}" target="_blank" rel="noopener" aria-label="Скачать">${I(IC.dl, 24, 2.4)}</a></div></div></div>`;
  };
  V.player.after = () => {
    document.body.classList.add('noNav');
    if (!store.get('c.surahs')) surahList().then(() => { if ($('.bigtitle') && $('.bigtitle').textContent.startsWith('Сура')) render(true); }).catch(() => {});
    hlAyah();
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
  const ringSvg = (p, size, sw, col) => { const r = (size - sw) / 2, c = 2 * Math.PI * r; return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="position:absolute;inset:0" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="${sw}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg>`; };
  V.azkar = () => {
    const sm = (id) => { const c = AF.AZKAR.find(x => x.id === id), p = azProg(id); const d = c.items.filter((it, i) => (p[i] || 0) >= it.n).length; return [d, c.items.length]; };
    const [md, mt] = sm('morning'), [ed, et] = sm('evening'); const st = streak();
    const ring = (d, t, ic) => `<div style="position:relative;width:54px;height:54px;flex:none">${ringSvg(d / t, 54, 5, d === t ? '#4CC38A' : 'var(--gold)')}<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center">${I(ic, 20, 1.7, 'var(--gold)')}</div></div>`;
    return `${top('Азкары', '#/')}
      <div class="g a" style="padding:14px;display:flex;gap:12px"><a href="#/az/morning/0" class="row grow press">${ring(md, mt, IC.sun)}<div><div style="font-size:14px;font-weight:600">Утренние</div><div class="muted" style="font-size:12px">${md} из ${mt}${md === mt ? ' ✓' : ''}</div></div></a>
      <a href="#/az/evening/0" class="row grow press">${ring(ed, et, IC.moon)}<div><div style="font-size:14px;font-weight:600">Вечерние</div><div class="muted" style="font-size:12px">${ed} из ${et}${ed === et ? ' ✓' : ''}</div></div></a></div>
      ${st ? `<div class="sh row" style="gap:8px;font-size:13px;margin:10px 2px">${I('<path d="M12 3c1 3 4 4.5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/>', 18, 1.7, 'var(--gold)')}<span><b>${st} ${st % 10 === 1 && st % 100 !== 11 ? 'день' : (st % 10 >= 2 && st % 10 <= 4 && (st % 100 < 12 || st % 100 > 14)) ? 'дня' : 'дней'} подряд</b> <span class="muted">читаете утренние азкары</span></span></div>` : '<div style="height:12px"></div>'}
      <div class="g zk" style="margin-bottom:10px"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--chip);flex:none">${I('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>', 21, 1.6, 'var(--gold)')}</span>
        <div class="grow"><div class="tt" style="font-size:15px;font-weight:600">Слушать азкары</div><button class="muted press" data-zkrec style="font-size:12.5px;text-align:left">Чтец: <b style="color:var(--gold)">${esc(rn(zkRec()))}</b> ▾</button></div>
        <div class="col" style="gap:6px">${[['morning', 'Утро'], ['evening', 'Вечер']].map(([c, l]) => `<button class="zkb press" data-zkpp="${c}" data-s="14" data-lb="${l}" aria-label="${ZK_T[c]}"></button>`).join('')}</div></div>
      <div class="stack" style="gap:8px">${AF.AZKAR.map(c => `<a href="#/az/${c.id}/0" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--chip);flex:none">${I(IC[c.icon], 21, 1.6, 'var(--gold)')}</span><div class="grow"><div class="tt">${c.title}</div><div class="st">${c.items.length} · ${c.sub}</div></div>${I(IC.chev, 18, 1.8, 'var(--dim)')}</a>`).join('')}</div>`;
  };
  V.azkar.after = () => {
    $$('[data-zkpp]').forEach(b => b.onclick = () => playZk(b.dataset.zkpp));
    $('[data-zkrec]').onclick = () => { const i = ZK_REC.indexOf(zkRec()); S.zkRec = ZK_REC[(i + 1) % ZK_REC.length].id; saveS(); $('[data-zkrec] b').textContent = rn(zkRec()); if (P.mode === 'zk') { const c = P.zk; P.zk = null; audio.pause(); playZk(c); } toast(AF.tx('Чтец азкаров: ' + rn(zkRec()))); };
    updPlayers();
  };
  V.az = () => `<div id="azv" class="azv"><div class="spin"></div></div>`;
  V.az.after = (id, idx0) => {
    const c = AF.AZKAR.find(x => x.id === id); if (!c) return go('#/azkar');
    document.body.classList.add('noNav');
    const N = c.items.length; let idx = Math.max(0, Math.min(N - 1, +idx0 || 0)), cnt = 0;
    const T = c.items.map(it => ({ ar: it.ar, ru: it.ru, tr: it.tr, wait: !!it.q }));
    const RS = 150, RW = 7, RR = (RS - RW) / 2, RC = 2 * Math.PI * RR;
    const inner = k => { const it = c.items[k], t = T[k];
      return `<div class="azin"><div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);font-weight:700">${esc(it.title || 'Поминание №' + (k + 1))}${it.n > 1 ? ' · ' + it.n + ' раз' : ''}</div>
        ${t.wait ? '<div class="spin"></div>' : t.ar ? `<div class="azar" lang="ar" style="font-size:calc(${t.ar.length > 400 ? 26 : t.ar.length > 160 ? 30 : 36}px * var(--azs,1))">${esc(t.ar)}</div>` : ''}
        ${t.tr ? `<div class="aztr" style="font-size:calc(14.5px * var(--azs,1));font-weight:600;color:var(--gold);margin-top:4px;line-height:1.45">${esc(t.tr)}</div>` : ''}
        ${t.wait ? '' : `<div class="azru" style="font-size:calc(15px * var(--azs,1));line-height:1.55;color:var(--text2);margin-top:8px">${esc(t.ru)}</div>`}
        <div style="display:inline-block;font-size:11.5px;color:var(--muted);margin-top:10px;padding:4px 10px;border-radius:10px;background:var(--chip)">Источник: ${esc(it.src)}</div></div>`; };
    const azv = $('#azv'); const azOpt = () => { azv.style.setProperty('--azs', S.azs || 1); azv.classList.toggle('notr', !S.aztr); azv.classList.toggle('noru', !S.azru); }; azOpt();
    azv.innerHTML = `${top(c.title, '#/azkar', `<span class="row" style="gap:8px"><span class="g pill pgpill" id="azl">${idx + 1} / ${N}</span><button class="ib g press" data-azm aria-label="Настройки текста">${I(IC.more, 20, 2)}</button></span>`)}
      <div class="segs" style="margin:0 2px 10px">${c.items.map(() => '<i></i>').join('')}</div>
      <div class="hcar" id="azc">${c.items.map((_, k) => `<div class="sl1 azs"><div class="gd azcard">${inner(k)}</div></div>`).join('')}</div>
      <button class="counter" id="cnt" aria-label="Считать"><div class="in gd"></div><svg class="ring" style="width:100%;height:100%" viewBox="0 0 ${RS} ${RS}" aria-hidden="true"><circle cx="${RS / 2}" cy="${RS / 2}" r="${RR}" fill="none" stroke="var(--track)" stroke-width="${RW}"/><circle id="rg" cx="${RS / 2}" cy="${RS / 2}" r="${RR}" fill="none" stroke-width="${RW}" stroke-linecap="round" transform="rotate(-90 ${RS / 2} ${RS / 2})"/></svg>
        <div class="v sh"><b id="cv">0</b><div class="muted" style="font-size:13px;margin-top:4px" id="cof"></div><div id="ch" style="font-size:11px;color:var(--gold);margin-top:6px"></div></div></button>
      <div class="ctlr"><button class="cb sm press" data-reset aria-label="Сбросить">${I(IC.reset, 22, 2)}</button><button class="cb sm press" data-zki="${id}/${idx}" aria-label="Слушать это поминание">${F(PLAY, 20)}</button><button class="cb sm press" data-share aria-label="Поделиться">${I(IC.share, 22, 2)}</button></div>
      <div class="navr"><button class="btn g press" style="flex:1" data-zprev>‹ Назад</button><button class="btn gold press" style="flex:2" data-znext>Следующее ›</button></div>`;
    const car = $('#azc'), slides = $$('.azs .azcard', car);
    // тексты сур и аятов подгружаются из сети
    c.items.forEach((it, k) => { if (!it.q) return; (async () => {
      try {
        if (it.q.includes(':')) { const [a, r] = await ayahText(it.q); T[k].ar = a.text.replace(/^﻿/, ''); T[k].ru = r.text; }
        else { const [a, r] = await surahText(+it.q); T[k].ar = BISM + ' ' + a.ayahs.map((x, i) => cleanAyah(x.text, +it.q, i) + ' ﴿' + AR_DIG(x.numberInSurah) + '﴾').join(' '); T[k].ru = r.ayahs.map(x => x.text).join(' '); }
        T[k].tr = ''; if (LG !== 'ar') T[k].ru += ' (' + CREDIT + ')'; else T[k].ru = '';
      } catch (e) { T[k].ar = ''; T[k].ru = 'Нет соединения. Текст загрузится, когда появится интернет.'; }
      T[k].wait = false; if (slides[k] && slides[k].isConnected) slides[k].innerHTML = inner(k);
    })(); });
    const upd = bump => {
      const it = c.items[idx], done = cnt >= it.n, rg = $('#rg');
      rg.setAttribute('stroke', done ? '#4CC38A' : 'var(--gold)'); rg.setAttribute('stroke-dasharray', (RC * Math.min(1, cnt / it.n)).toFixed(1) + ' ' + RC.toFixed(1));
      const v = $('#cv'); v.textContent = cnt; if (bump) { v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump'); }
      $('#cof').textContent = 'из ' + it.n; $('#ch').textContent = done ? 'готово ✓' : 'нажмите для счёта';
      const p = azProg(id); $$('.segs i').forEach((e, k) => e.className = k === idx ? (done ? 'done cur' : 'cur') : (p[k] || 0) >= c.items[k].n ? 'done' : '');
    };
    const setIdx = k => {
      idx = k; cnt = azProg(id)[k] || 0; $('#azl').textContent = (k + 1) + ' / ' + N;
      $('[data-zprev]').disabled = k === 0;
      const zb = $('[data-zki]'); if (zb) { if (P.mode === 'zki' && P.zk !== id + '/' + k && !audio.paused) audio.pause(); zb.dataset.zki = id + '/' + k; zb.style.visibility = zkItemUrls(id, k).length ? '' : 'hidden'; } $('[data-znext]').innerHTML = k === N - 1 ? 'Готово ✓' : 'Следующее ›';
      const h = `#/az/${id}/${k}`; if (location.hash !== h) { history.replaceState(null, '', h); if (hist.length) hist[hist.length - 1] = h; }
      upd(false);
    };
    car.scrollLeft = idx * car.clientWidth; setIdx(idx);
    let sT; car.addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => { const k = Math.round(car.scrollLeft / car.clientWidth); if (k !== idx && k >= 0 && k < N) setIdx(k); }, 70); }, { passive: true });
    const goK = k => glide(car, k * car.clientWidth);
    $('[data-zprev]').onclick = () => goK(Math.max(0, idx - 1));
    $('[data-znext]').onclick = () => { if (idx < N - 1) goK(idx + 1); else if (hist.length >= 2) history.back(); else location.replace('#/azkar'); };
    $('#cnt').onclick = () => {
      const it = c.items[idx];
      if (cnt >= it.n) { buzz(15); return; }
      cnt++; setAzProg(id, idx, cnt); buzz(cnt >= it.n ? [45, 70, 45] : 35); upd(true);
      if (cnt >= it.n && idx < N - 1) { const at = idx; setTimeout(() => { if (idx === at && $('#azc') === car) goK(at + 1); }, 650); }
    };
    $('[data-reset]').onclick = () => { cnt = 0; setAzProg(id, idx, 0); upd(false); };
    $('[data-zki]').onclick = () => playZkItem(id, idx);
    $('[data-azm]').onclick = () => {
      const old = $('.sheetW'); if (old) old.remove();
      const el = document.createElement('div'); el.className = 'sheetW';
      const tg = (k, l) => `<button class="row press azopt" data-o="${k}" style="width:100%;justify-content:space-between;padding:14px 4px;border-bottom:1px solid var(--line)"><span style="font-size:15.5px">${l}</span><span class="sw ${S[k] ? 'on' : ''}"></span></button>`;
      el.innerHTML = `<div class="sheetBg"></div><div class="sheet"><div class="sgrab"></div><div style="font-weight:700;font-size:17px;text-align:center;margin-bottom:10px">Текст азкаров</div>
        <div class="row" style="justify-content:space-between;padding:10px 4px;border-bottom:1px solid var(--line)"><span style="font-size:15.5px">Размер шрифта</span><span class="row" style="gap:10px"><button class="cb sm press" data-fs="-1" aria-label="Меньше" style="font-weight:700;font-size:18px">A−</button><b id="fsv" style="min-width:44px;text-align:center">${Math.round((S.azs || 1) * 100)}%</b><button class="cb sm press" data-fs="1" aria-label="Больше" style="font-weight:700;font-size:18px">A+</button></span></div>
        ${tg('aztr', 'Транскрипция')}${tg('azru', 'Перевод')}<button class="btn gold press" data-cl style="width:100%;margin-top:14px">Готово</button></div>`;
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
      const close = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 260); };
      $('.sheetBg', el).onclick = close; $('[data-cl]', el).onclick = close;
      $$('[data-fs]', el).forEach(b => b.onclick = () => { S.azs = Math.max(.8, Math.min(1.6, Math.round(((S.azs || 1) + .1 * +b.dataset.fs) * 10) / 10)); saveS(); azOpt(); $('#fsv', el).textContent = Math.round(S.azs * 100) + '%'; });
      $$('[data-o]', el).forEach(b => b.onclick = () => { const k = b.dataset.o; S[k] = !S[k]; saveS(); azOpt(); $('.sw', b).classList.toggle('on', S[k]); });
    };
    $('[data-share]').onclick = () => { const it = c.items[idx], t = T[idx]; const text = (t.ar ? t.ar + '\n\n' : '') + (t.tr ? t.tr + '\n\n' : '') + t.ru + '\n\n' + AF.tx('Источник: ' + it.src) + '\nAl-Furqan'; if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('Скопировано'); } };
    updPlayers();
  };

  /* имена Аллаха: «Аллах» и 99 имён */
  const nLabel = i => i === 0 ? 'Аллах' : i + ' / 99';
  let sayBtn = null; const nAudio = new Audio(); nAudio.preload = 'none';
  function stopSay() { try { nAudio.pause(); } catch (e) {} if (sayBtn) { sayBtn.classList.remove('on'); sayBtn.innerHTML = F(PLAY, 26); sayBtn = null; } }
  nAudio.addEventListener('ended', stopSay);
  function say(k, btn) {
    if (sayBtn === btn) return stopSay();
    stopSay(); if (!audio.paused) audio.pause();
    nAudio.src = 'audio/names/' + k + '.mp3'; sayBtn = btn; btn.classList.add('on'); btn.innerHTML = F(PAUSE, 26);
    nAudio.play().catch(() => { stopSay(); toast('Не удалось воспроизвести'); });
  }
  V.names = () => `${top('Имена Аллаха', '#/')}<div class="ngrid nm a">${AF.NAMES.map((x, i) => `<a href="#/name/${i}" class="g ncell press"><div class="ar goldtxt" style="font-weight:700">${x[0]}</div><div class="tl">${esc(x[1])}</div><div class="mn">${esc(x[2])}</div></a>`).join('')}</div>`;
  V.name = (i) => {
    const n = AF.NAMES.length; i = Math.max(0, Math.min(n - 1, +i || 0));
    return `<div class="nmv">${top('Имена Аллаха', '#/names', `<button class="ib g press" data-nshare aria-label="Поделиться">${I(IC.share, 18, 2)}</button>`)}
      <div class="dots"><span class="g pill pgpill" id="nlbl">${nLabel(i)}</span></div>
      <div class="hcar" id="nc">${AF.NAMES.map((x, k) => `<div class="sl1 nsl"><div class="nar">${x[0]}</div><div class="ntl">${esc(x[1])}</div><div class="nmn">${esc(x[2])}</div><div class="nd">${esc(AF.NAMES_D[k] || '')}</div><button class="nplay press" data-say="${k}" aria-label="Послушать произношение">${F(PLAY, 26)}</button></div>`).join('')}</div>
      <div class="navr" style="display:flex;gap:10px;margin-top:12px"><button class="btn g press" style="flex:1" data-nprev>‹ Назад</button><button class="btn gold press" style="flex:1" data-nnext>Далее ›</button></div></div>`;
  };
  V.name.after = (i0) => {
    document.body.classList.add('noNav');
    const nc = $('#nc'), n = AF.NAMES.length; let cur = Math.max(0, Math.min(n - 1, +i0 || 0));
    const btns = () => { $('[data-nprev]').disabled = cur === 0; $('[data-nnext]').disabled = cur === n - 1; };
    const setCur = k => { if (k === cur || k < 0 || k >= n) return; cur = k; $('#nlbl').textContent = nLabel(k); const h = '#/name/' + k; history.replaceState(null, '', h); if (hist.length) hist[hist.length - 1] = h; btns(); stopSay(); };
    nc.scrollLeft = cur * nc.clientWidth; btns();
    let sT; nc.addEventListener('scroll', () => { clearTimeout(sT); sT = setTimeout(() => setCur(Math.round(nc.scrollLeft / nc.clientWidth)), 70); }, { passive: true });
    const goK = k => glide(nc, k * nc.clientWidth);
    $('[data-nprev]').onclick = () => goK(Math.max(0, cur - 1));
    $('[data-nnext]').onclick = () => goK(Math.min(n - 1, cur + 1));
    $$('[data-say]').forEach(b => b.onclick = () => say(+b.dataset.say, b));
    $('[data-nshare]').onclick = () => { const x = AF.NAMES[cur]; const text = x[0] + '\n' + x[1] + ' — ' + x[2] + '\n\n' + (AF.NAMES_D[cur] || '') + '\n\nAl-Furqan'; if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) { navigator.clipboard.writeText(text); toast('Скопировано'); } };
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
        <div style="width:60px;height:1px;background:var(--hl);margin:12px auto"></div><div style="font-size:15px;line-height:1.6;color:var(--text2)">${esc(r.text)}</div>
        <div class="dim" style="font-size:12px;margin-top:10px">Перевод смыслов: Э. Кулиев</div></div>
        <div class="row" style="justify-content:center;gap:18px;margin-top:16px"><button class="cb sm press" data-a="play" aria-label="Слушать">${F(PLAY, 22)}</button><button class="cb sm press ${fav ? 'on' : ''}" data-a="fav" aria-label="В избранное">${I(IC.bm, 22, 2)}</button><button class="cb sm press" data-a="share" aria-label="Поделиться">${I(IC.share, 22, 2)}</button></div>
        <div class="row" style="gap:10px;margin-top:16px"><a class="btn g press" style="flex:1" href="#/surah/${sn.number}">Открыть суру</a><button class="btn gold press" style="flex:1" data-a="next">Другой аят</button></div>`;
      $('[data-a=play]').onclick = () => { audio.src = AYAH_AUDIO(a.number); P.mode = null; safePlay(); };
      $('[data-a=share]').onclick = () => shareAyah(txt, r.text, sn.englishName + ', ' + ref);
      $('[data-a=next]').onclick = () => { ayahShift++; navDir = 'fwd'; render(); };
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
    let ticks = ''; for (let a = 0; a < 360; a += 10) { const big = a % 90 === 0, r1 = 141, r2 = big ? 125 : 132, s = Math.sin(a * Math.PI / 180), c = Math.cos(a * Math.PI / 180); ticks += `<line x1="${145 + r1 * s}" y1="${145 - r1 * c}" x2="${145 + r2 * s}" y2="${145 - r2 * c}" stroke="currentColor" stroke-opacity="${big ? .9 : .45}" stroke-width="${big ? 2 : 1.2}"/>`; }
    const L = [[0, AF.t('С')], [90, AF.t('В')], [180, AF.t('Ю')], [270, AF.t('З')]].map(([a, t]) => `<text x="${145 + 110 * Math.sin(a * Math.PI / 180)}" y="${145 - 110 * Math.cos(a * Math.PI / 180)}" text-anchor="middle" dominant-baseline="central" font-size="15" font-weight="700" fill="${t === AF.t('С') ? 'var(--gold)' : 'var(--text)'}" font-family="Manrope">${t}</text>`).join('');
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
  V.quiz = () => `${top('Викторина', '#/')}<div class="stack a">${AF.QUIZ.map(t => { const best = store.get('qb.' + t.id, null); return `<a href="#/qz/${t.id}" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--chip);flex:none">${I(IC.quiz, 21, 1.6, 'var(--gold)')}</span><div class="grow"><div class="tt">${t.title}</div><div class="st">${t.qs.length} вопросов${best != null ? ' · лучший результат ' + best + '/' + t.qs.length : ''}</div></div>${I(IC.chev, 18, 1.8, 'var(--dim)')}</a>`; }).join('')}</div>`;
  V.qz = (id) => `<div id="qv"></div>`;
  V.qz.after = (id) => {
    const t = AF.QUIZ.find(x => x.id === id); if (!t) return go('#/quiz');
    const shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    QZ = { t, i: 0, score: 0, qs: shuffle(t.qs).map(q => { const opts = shuffle(q[1].map((o, k) => ({ o, ok: k === q[2] }))); return { q: q[0], opts }; }) };
    const draw = () => {
      if (QZ.i >= QZ.qs.length) {
        const best = Math.max(store.get('qb.' + id, 0), QZ.score); store.set('qb.' + id, best);
        $('#qv').innerHTML = `${top(t.title, '#/quiz')}<div class="gd a" style="padding:28px 18px;text-align:center"><div class="goldtxt" style="font-size:56px;font-weight:700">${QZ.score}/${QZ.qs.length}</div><div style="font-size:17px;font-weight:600;margin-top:6px">${QZ.score === QZ.qs.length ? 'МашаАллах, без ошибок!' : QZ.score >= QZ.qs.length / 2 ? 'Хороший результат!' : 'Попробуйте ещё раз'}</div><div class="muted" style="margin-top:6px">Лучший результат: ${best}/${QZ.qs.length}</div></div><div class="row" style="gap:10px;margin-top:14px"><a class="btn g press" style="flex:1" href="#/quiz">Темы</a><button class="btn gold press" style="flex:1" data-again>Ещё раз</button></div>`;
        $('[data-again]').onclick = () => { navDir = 'fwd'; render(); };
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
        buzz(o.ok ? 20 : [70, 50, 70]);
        setTimeout(() => { QZ.lock = false; QZ.i++; draw(); }, 1100);
      });
    };
    draw();
  };

  /* ещё, настройки, обои, избранное */
  V.more = () => `${top('Ещё', '#/')}<div class="stack a" style="gap:8px">${[
    ['#/favorites', IC.bm, 'Избранное', 'Сохранённые аяты'], ['#/look', IC.img, 'Оформление', 'Тема, мусхаф, обои, дата по хиджре'], ['#/settings', IC.pin, 'Город и намазы', 'Местоположение, способ расчёта'],
    ['#/adhan', '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', 'Азан', 'Звук азана в момент намаза'], ['#/qibla', IC.compass, 'Кибла', 'Направление на Каабу'], ['#/tajweed', IC.quran || IC.bm, 'Уроки таджвида', '14 уроков с примерами, озвучкой и тестами'], ['#/check', IC.mic, 'Проверь себя', 'Чтение Корана с проверкой ошибок'], ['#/find', IC.search, 'Найти аят голосом', 'Прочитайте отрывок, и приложение найдёт аят'], ['#/quiz', IC.quiz, 'Викторина', 'Проверьте знания'], ['#/lang', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9s1.3-6.3 3.8-9z"/>', 'Язык', 'Русский, English, العربية'], ['#/about', IC.info, 'О приложении', 'Источники и переводы']
  ].map(([h, ic, t, s]) => `<a href="${h}" class="g li press"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--chip);flex:none">${I(ic, 21, 1.6, 'var(--gold)')}</span><div class="grow"><div class="tt">${t}</div><div class="st">${s}</div></div>${I(IC.chev, 18, 1.8, 'var(--dim)')}</a>`).join('')}</div>`;

  /* ---------- азан: в приложении для Android звучит по расписанию даже при закрытом приложении; на сайте — пока открыт ---------- */
  const NAT = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const LN = NAT && Capacitor.Plugins && Capacitor.Plugins.LocalNotifications;
  const APK = 'https://ecc67616-afk.github.io/al-furqan/app/al-furqan.apk';
  // студийные записи известных муаззинов (Internet Archive, помечены загрузившими как свободные); старые уличные записи убраны
  const AZV = [
    { id: 'afasy', ru: 'Мишари Рашид аль-Афаси', en: 'Mishary Rashid Alafasy', ar: 'مشاري راشد العفاسي', c: { ru: 'Кувейт', en: 'Kuwait', ar: 'الكويت' } },
    { id: 'imadi', ru: 'Ахмад аль-Имади', en: 'Ahmed Al-Imadi', ar: 'أحمد العمادي', c: { ru: 'Катар', en: 'Qatar', ar: 'قطر' } },
    { id: 'surayhi', ru: 'Абдульмаджид ас-Сурейхи', en: 'Abdulmajeed Al-Surayhi', ar: 'عبدالمجيد السريحي', c: { ru: 'Мечеть Куба', en: 'Quba Mosque', ar: 'مسجد قباء' } },
    { id: 'numan', ru: 'Абдульмалик ан-Нуман', en: 'Abdulmalik Al-Numan', ar: 'عبدالملك النعمان', c: { ru: 'Мечеть Пророка, Медина', en: "Prophet's Mosque, Madinah", ar: 'المسجد النبوي' } },
    { id: 'mulla', ru: 'Абдульмалик аль-Мулла', en: 'Abdulmalik Al-Mulla', ar: 'عبدالملك الملا', c: { ru: 'Мекка', en: 'Makkah', ar: 'مكة المكرمة' } },
    { id: 'khashoggi', ru: 'Абдуррахман Хашогги', en: 'Abdulrahman Khashoggi', ar: 'عبدالرحمن خاشقجي', c: { ru: 'Мекка', en: 'Makkah', ar: 'مكة المكرمة' } },
    { id: 'harak', ru: 'Абдуннасир Харак', en: 'Abdulnasser Harak', ar: 'عبدالناصر حرك', c: { ru: 'Египет', en: 'Egypt', ar: 'مصر' } },
    { id: 'rajab', ru: 'Хусейн Раджаб', en: 'Hussein Rajab', ar: 'حسين رجب' },
    { id: 'najdi', ru: 'Абдульмутталиб Наджди', en: 'Abdulmuttalib Najdi', ar: 'عبدالمطلب نجدي' },
    { id: 'sattar', ru: 'Хасан Абдуссаттар', en: 'Hassan Abdulsattar', ar: 'حسن عبد الستار' },
    { id: 'diwali', ru: 'Сами Дивали', en: 'Sami Diwali', ar: 'سامي ديولي' },
    { id: 'hakim', ru: 'Маджид Хаким', en: 'Majid Hakim', ar: 'ماجد حكيم' }
  ];
  // азан Фаджра со словами «ас-саляту хайрун мин ан-наум»
  const AZF = [
    { id: 'afasy_fajr', ru: 'Мишари Рашид аль-Афаси', en: 'Mishary Rashid Alafasy', ar: 'مشاري راشد العفاسي', c: { ru: 'Азан Фаджра', en: 'Fajr adhan', ar: 'أذان الفجر' } },
    { id: 'afifi_fajr', ru: 'Хусейн Афифи', en: 'Hussein Afifi', ar: 'حسين عفيفي', c: { ru: 'Азан Фаджра · Мекка', en: 'Fajr adhan · Makkah', ar: 'أذان الفجر · مكة' } }
  ];
  const AZP = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const azS = () => { const a = Object.assign({ on: false, v: 'afasy', vf: 'afasy_fajr', p: { fajr: 1, dhuhr: 1, asr: 1, maghrib: 1, isha: 1 } }, S.azan || {}); if (!AZV.some(x => x.id === a.v)) a.v = 'afasy'; if (a.vf !== 'same' && !AZF.some(x => x.id === a.vf)) a.vf = 'afasy_fajr'; return a; };
  const azFor = (a, k) => k === 'fajr' && a.vf !== 'same' ? a.vf : a.v;
  const azName = v => { const x = AZV.concat(AZF).find(x => x.id === v) || AZV[0]; return x[LG] || x.ru; };
  const PRN = k => { const r = PR.find(x => x[0] === k); return r ? AF.t(r[1]) : k; };
  const azTitle = k => LG === 'en' ? 'Time for ' + PRN(k) : LG === 'ar' ? 'حان وقت صلاة ' + PRN(k) : 'Время намаза ' + PRN(k);
  async function azSchedule() {
    if (!LN) return;
    const a = azS();
    try {
      const pend = await LN.getPending(); if (pend && pend.notifications && pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
      if (!a.on) return;
      const perm = await LN.checkPermissions(); if (perm.display !== 'granted') { const r = await LN.requestPermissions(); if (r.display !== 'granted') return; }
      const chOf = id => 'adhan_' + id + '_v2';
      try { const cl = await LN.listChannels(); const keep = new Set([a.v, azFor(a, 'fajr')].map(chOf)); for (const c of (cl && cl.channels) || []) if (/^adhan_/.test(c.id) && !keep.has(c.id)) await LN.deleteChannel({ id: c.id }); } catch (e) {}
      for (const id of new Set([a.v, azFor(a, 'fajr')])) await LN.createChannel({ id: chOf(id), name: (LG === 'en' ? 'Adhan' : LG === 'ar' ? 'الأذان' : 'Азан') + ' · ' + azName(id), description: azName(id), importance: 5, visibility: 1, sound: 'adhan_' + id + '.mp3', vibration: true });
      const list = [], now = Date.now();
      for (let d = 0; d < 7; d++) { const day = new Date(); day.setDate(day.getDate() + d); const t = times(day);
        AZP.forEach((k, i) => { if (!a.p[k]) return; const at = t[k]; if (at.getTime() > now + 5000) list.push({ id: 100 + d * 10 + i, title: azTitle(k), body: hm(at) + ' · ' + AF.t(S.city.name), schedule: { at, allowWhileIdle: true }, channelId: chOf(azFor(a, k)), smallIcon: 'ic_stat_adhan' }); }); }
      if (list.length) await LN.schedule({ notifications: list });
    } catch (e) { console.error('azan', e); }
  }
  /* на сайте: азан звучит, если приложение открыто в момент намаза */
  const azAudio = new Audio(); azAudio.preload = 'none';
  setInterval(() => {
    const a = azS(); if (NAT || !a.on || document.hidden) return;
    const t = times(), now = Date.now();
    AZP.forEach(k => { if (!a.p[k]) return; const at = t[k].getTime(); const key = 'azp.' + k + '.' + today(); if (now >= at && now - at < 90e3 && !sessionStorage.getItem(key)) { sessionStorage.setItem(key, 1); try { audio.pause(); } catch (e) {} azAudio.src = 'audio/adhan/' + azFor(a, k) + '.mp3'; azAudio.play().catch(() => {}); toast(azTitle(k)); } });
  }, 15000);
  let azPrev = null;
  const azRow = (v, on, attr, noPlay) => `<div class="g li adv ${on ? 'on' : ''}" ${attr}="${v.id}" style="cursor:pointer">${noPlay ? `<span class="cb sm" style="opacity:.45">${I('<path d="M4 11a8 8 0 0 1 14-4.5L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.5L4 15M4 20v-5h5"/>', 16, 1.8)}</span>` : `<button class="cb sm press" data-azpl="${v.id}" aria-label="Послушать">${F(PLAY, 18)}</button>`}<div class="grow" style="margin:0 6px"><div class="tt" data-noi18n>${esc(v[LG] || v.ru)}</div>${v.c ? `<div class="st" data-noi18n>${esc(v.c[LG] || v.c.ru)}</div>` : ''}</div>${on ? `<span style="width:26px;height:26px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center;flex:none">${I('<path d="M5 12l5 5 9-10"/>', 14, 3, '#2a1606')}</span>` : ''}</div>`;
  V.adhan = () => { const a = azS();
    return `${top('Азан', '#/more')}
    <button class="gd row press" data-azon style="width:100%;padding:16px;text-align:left"><span style="width:42px;height:42px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:var(--chip);flex:none">${I('<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', 21, 1.7, 'var(--gold)')}</span><div class="grow" style="margin:0 10px"><div style="font-weight:600">Включить азан</div><div class="muted" style="font-size:12.5px;margin-top:2px">Азан прозвучит в момент каждого намаза</div></div><span class="sw ${a.on ? 'on' : ''}"></span></button>
    <div class="sec sh">Выбор азана</div>
    <div class="stack" style="gap:8px">${AZV.map(v => azRow(v, a.v === v.id, 'data-azv')).join('')}</div>
    <div class="sec sh">Азан на Фаджр</div>
    <div class="muted" style="font-size:12.5px;margin:-4px 4px 10px;line-height:1.45">В азане Фаджра есть слова «ас-саляту хайрун мин ан-наум»</div>
    <div class="stack" style="gap:8px">${azRow({ id: 'same', ru: 'Как для остальных намазов', en: 'Same as other prayers', ar: 'مثل باقي الصلوات', c: { ru: azName(a.v), en: azName(a.v), ar: azName(a.v) } }, a.vf === 'same', 'data-azf', true)}${AZF.map(v => azRow(v, a.vf === v.id, 'data-azf')).join('')}</div>
    <div class="sec sh">Для каких намазов</div>
    <div class="chips">${AZP.map(k => `<button class="chip g press ${a.p[k] ? 'on' : ''}" data-azp="${k}">${PR.find(x => x[0] === k)[1]}</button>`).join('')}</div>
    <div class="gd" style="padding:14px 16px;margin-top:14px;font-size:13.5px;line-height:1.5">${NAT ? `Азан прозвучит в момент намаза, даже если приложение закрыто. Время считается по выбранному городу.<div id="azex"></div>` : `Сейчас азан звучит, только пока приложение открыто. Чтобы он звучал всегда, даже при закрытом приложении, установите приложение для Android.<a class="btn gold press" href="${APK}" style="width:100%;margin-top:12px">${I(IC.dl, 18, 2.2, '#2a1606')} Скачать приложение для Android</a>`}</div>`; };
  V.adhan.after = async () => {
    const save = a => { S.azan = a; saveS(); azSchedule(); };
    $('[data-azon]').onclick = () => { const a = azS(); a.on = !a.on; save(a); render(true); toast(a.on ? 'Азан включён' : 'Азан выключен'); };
    $$('[data-azv]').forEach(el => el.onclick = e => { if (e.target.closest('[data-azpl]')) return; const a = azS(); a.v = el.dataset.azv; save(a); render(true); });
    $$('[data-azf]').forEach(el => el.onclick = e => { if (e.target.closest('[data-azpl]')) return; const a = azS(); a.vf = el.dataset.azf; save(a); render(true); });
    $$('[data-azp]').forEach(b => b.onclick = () => { const a = azS(); a.p[b.dataset.azp] = a.p[b.dataset.azp] ? 0 : 1; save(a); b.classList.toggle('on', !!a.p[b.dataset.azp]); });
    $$('[data-azpl]').forEach(b => b.onclick = e => { e.stopPropagation(); const v = b.dataset.azpl;
      if (azPrev === v && !azAudio.paused) { azAudio.pause(); return; }
      try { audio.pause(); } catch (e) {} azPrev = v; azAudio.src = 'audio/adhan/' + v + '.mp3';
      // прерванный запуск (нажали другой азан или паузу) — не ошибка; при настоящем сбое одна повторная попытка
      const go = (n) => azAudio.play().catch(e => { if (!e || e.name === 'AbortError' || azPrev !== v) return; if (n) { azAudio.load(); setTimeout(() => go(0), 600); } else if (!navigator.onLine) toast('Нет интернета: азан загрузится, когда появится связь'); });
      go(1); $$('[data-azpl]').forEach(x => x.innerHTML = F(x === b ? PAUSE : PLAY, 18)); });
    azAudio.onpause = azAudio.onended = () => $$('[data-azpl]').forEach(x => x.innerHTML = F(PLAY, 18));
    if (LN && LN.checkExactNotificationSetting) { try { const ex = await LN.checkExactNotificationSetting(); if (ex && ex.exact_alarm !== 'granted' && $('#azex')) { $('#azex').innerHTML = `<div style="margin-top:10px;color:var(--gold)">Разрешите точные будильники, чтобы азан звучал минута в минуту</div><button class="btn g press" id="azexb" style="width:100%;margin-top:8px">Разрешить</button>`; $('#azexb').onclick = async () => { try { await LN.changeExactNotificationSetting(); } catch (e) {} azSchedule(); }; } } catch (e) {} }
  };
  if (NAT) { azSchedule(); document.addEventListener('visibilitychange', () => { if (!document.hidden) azSchedule(); }); }

  V.lang = () => `${top('Язык приложения', '#/more')}<div class="stack a" style="gap:8px">${[['ru', 'Русский', 'Russian'], ['en', 'English', 'English'], ['ar', 'العربية', 'Arabic']].map(([k, nm, sub]) => `<button class="g li press" data-lang="${k}" data-noi18n style="width:100%;text-align:start"><div class="grow"><div class="tt" ${k === 'ar' ? 'lang="ar" dir="rtl"' : ''}>${nm}</div><div class="st">${sub}</div></div>${LG === k ? `<span class="ok" style="width:26px;height:26px;border-radius:50%;background:var(--gold);display:flex;align-items:center;justify-content:center">${I('<path d="M5 12l5 5 9-10"/>', 14, 3, '#2a1606')}</span>` : ''}</button>`).join('')}</div>`;
  V.lang.after = () => $$('[data-lang]').forEach(b => b.onclick = () => { if (b.dataset.lang !== LG) AF.setLang(b.dataset.lang); });
  V.favorites = () => { const f = store.get('favs', []); return `${top('Избранное', '#/more')}${f.length ? `<div class="stack">${f.map(x => `<div class="gd ayah"><div class="row" style="justify-content:space-between"><a class="num press" href="#/surah/${x.ref.split(':')[0]}">${esc(x.name)} · ${esc(x.ref)}</a><button class="press" data-del="${esc(x.ref)}" aria-label="Удалить">${I('<path d="M6 6l12 12M18 6L6 18"/>', 18, 1.8, 'var(--dim)')}</button></div><div class="at qr" style="font-size:24px">${esc(x.ar)}</div><div class="tr">${esc(x.ru)}</div></div>`).join('')}</div>` : `<div class="gd" style="padding:24px;text-align:center"><div style="font-weight:600">Пока пусто</div><div class="muted" style="font-size:13.5px;margin-top:6px">Нажмите на закладку у аята, чтобы сохранить его сюда.</div></div>`}`; };
  V.favorites.after = () => $$('[data-del]').forEach(b => b.onclick = () => { store.set('favs', store.get('favs', []).filter(x => x.ref !== b.dataset.del)); render(true); });

  V.look = () => {
    const sw = (on) => `<span class="sw ${on ? 'on' : ''}"></span>`;
    const thBtn = (attr, cur, [id, nm, bg, ac], extra = '') => `<button class="th press ${cur === id ? 'on' : ''}" ${attr}="${id}" style="background:${bg};color:${id === 'white' ? '#2B2218' : '#fff'}"><i style="top:14%;background:${id === 'white' ? '#fff' : 'rgba(255,255,255,.12)'}"></i><i style="top:34%;background:${id === 'white' ? '#fff' : 'rgba(255,255,255,.12)'}"></i><i style="top:56%;left:30%;right:30%;height:10%;border-radius:50%;background:${ac}"></i><span style="position:relative">${nm}</span></button>`;
    return `${top('Оформление', '#/more')}
    <div class="gd" style="padding:16px"><div style="font-weight:600">Тема приложения</div><div class="muted" style="font-size:12.5px;margin:4px 0 12px">Для всех разделов. На главном экране сверху остаётся фото Каабы</div><div class="thg">${THEMES.map(t => thBtn('data-th', S.theme, t)).join('')}</div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600">Тема мусхафа</div><div class="muted" style="font-size:12.5px;margin:4px 0 12px">Можно читать Коран в другом цвете, чем остальное приложение</div>
      <div class="chips"><button class="chip g press ${S.mtheme === 'same' ? 'on' : ''}" data-mt="same">Как в приложении</button>${THEMES.map(([id, nm]) => `<button class="chip g press ${S.mtheme === id ? 'on' : ''}" data-mt="${id}">${nm}</button>`).join('')}</div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600">Текст Корана</div><div class="muted" style="font-size:12.5px;margin:4px 0 12px">Шрифт и размер для мусхафа, аятов и азкаров</div>
      <div class="chips">${[['sch', 'Шахеразада (чёткий)'], ['amq', 'Амири']].map(([k, nm]) => `<button class="chip g press ${S.qf === k ? 'on' : ''}" data-qf="${k}">${nm}</button>`).join('')}</div>
      <div class="chips" style="margin-top:8px">${[[24, 'Обычный'], [28, 'Крупный'], [32, 'Очень крупный'], [36, 'Максимум']].map(([k, nm]) => `<button class="chip g press ${S.qs === k ? 'on' : ''}" data-qs="${k}">${nm}</button>`).join('')}</div>
      <div class="qr" lang="ar" style="font-size:var(--qs);line-height:2;text-align:center;margin-top:10px">${BISM}</div></div>
    <button class="gd row press" data-hij style="width:100%;padding:16px;margin-top:12px;text-align:left"><div class="grow"><div style="font-weight:600">Дата по хиджре</div><div class="muted" style="font-size:12.5px;margin-top:2px">Показывать на главном экране</div></div>${sw(S.hijri)}</button>
    <div class="sec sh">Обои главного экрана</div>
    <div class="wgrid">${AF.WALLS.map(w => `<button class="wall press ${S.wall === w.id ? 'on' : ''}" data-w="${w.id}" style="background-image:url(img/walls/${w.id}.jpg);background-position:${w.pos}" aria-label="${w.name}">${S.wall === w.id ? `<span class="ok">${I('<path d="M5 12l5 5 9-10"/>', 14, 3, '#2a1606')}</span>` : ''}</button>`).join('')}</div>`;
  };
  V.look.after = () => {
    $$('button[data-th]').forEach(b => b.onclick = () => { S.theme = b.dataset.th; saveS(); render(true); });
    $$('button[data-mt]').forEach(b => b.onclick = () => { S.mtheme = b.dataset.mt; saveS(); render(true); toast('Тема мусхафа сохранена'); });
    $$('[data-qf]').forEach(b => b.onclick = () => { S.qf = b.dataset.qf; saveS(); applyQ(); render(true); });
    $$('[data-qs]').forEach(b => b.onclick = () => { S.qs = +b.dataset.qs; saveS(); applyQ(); render(true); });
    $('[data-hij]').onclick = () => { S.hijri = !S.hijri; saveS(); render(true); };
    $$('[data-w]').forEach(b => b.onclick = () => { S.wall = b.dataset.w; saveS(); applyWall(); render(true); });
  };
  V.walls = () => `${top('Обои', '#/more')}<div class="wgrid a">${AF.WALLS.map(w => `<button class="wall press ${S.wall === w.id ? 'on' : ''}" data-w="${w.id}" style="background-image:url(img/walls/${w.id}.jpg);background-position:${w.pos}" aria-label="${w.name}">${S.wall === w.id ? `<span class="ok">${I('<path d="M5 12l5 5 9-10"/>', 14, 3, '#2a1606')}</span>` : ''}</button>`).join('')}</div><div class="muted sh" style="font-size:12.5px;margin-top:12px;text-align:center">Фон меняется сразу на всех экранах</div>`;
  V.walls.after = () => $$('[data-w]').forEach(b => b.onclick = () => { S.wall = b.dataset.w; saveS(); applyWall(); render(); });

  V.settings = () => `${top('Город и намазы', '#/more')}
    <div class="gd" style="padding:16px"><div style="font-weight:600;margin-bottom:10px">Местоположение</div><button class="btn gold press" style="width:100%" id="geo">${I(IC.pin, 18, 2, '#2a1606')}Определить автоматически</button>
      <div class="muted" style="font-size:12.5px;margin:12px 0 8px">или выберите город:</div><div class="chips">${AF.CITIES.map((c, i) => `<button class="chip g press ${S.city.name === c.name ? 'on' : ''}" data-c="${i}">${c.name}</button>`).join('')}</div>
      <div class="muted" style="font-size:12.5px;margin-top:10px">Сейчас: <b>${esc(S.city.name)}</b> (${S.city.lat.toFixed(3)}, ${S.city.lng.toFixed(3)})</div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600;margin-bottom:10px">Способ расчёта</div><select id="meth">${AF.METHODS.map(([k, n]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div style="font-weight:600;margin:14px 0 10px">Время Асра</div><div class="g seg2"><button data-m="Shafi" class="${S.madhab !== 'Hanafi' ? 'on' : ''}">Шафиитский и др.</button><button data-m="Hanafi" class="${S.madhab === 'Hanafi' ? 'on' : ''}">Ханафитский</button></div></div>
    <div class="gd" style="padding:16px;margin-top:12px"><div style="font-weight:600;margin-bottom:8px">Сегодня</div>${(() => { const t = times(); return PR.map(([k, n]) => `<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line)"><span>${n}</span><b style="font-variant-numeric:tabular-nums">${hm(t[k])}</b></div>`).join(''); })()}</div>`;
  V.settings.after = () => {
    $$('[data-c]').forEach(b => b.onclick = () => { const c = AF.CITIES[+b.dataset.c]; S.city = { name: c.name, lat: c.lat, lng: c.lng }; S.method = c.method; saveS(); render(true); toast('Город: ' + c.name); });
    $('#meth').onchange = e => { S.method = e.target.value; saveS(); render(true); };
    $$('[data-m]').forEach(b => b.onclick = () => { S.madhab = b.dataset.m; saveS(); render(true); });
    $('#geo').onclick = () => {
      if (!navigator.geolocation) return toast('Геолокация недоступна');
      $('#geo').textContent = 'Определяю…';
      navigator.geolocation.getCurrentPosition(p => { S.city = { name: 'Моё местоположение', lat: p.coords.latitude, lng: p.coords.longitude }; saveS(); render(); toast('Местоположение обновлено'); },
        () => { toast('Нет доступа к геолокации'); render(); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 6e5 });
    };
  };

  V.about = () => `${top('О приложении', '#/more')}<div class="gd" style="padding:18px;line-height:1.6;font-size:14px">
    <div style="text-align:center;margin-bottom:10px"><img src="img/${S.theme==='white'?'mark-ink':'mark'}.png" alt="" style="height:70px"><div style="font-weight:700;font-size:18px">Al-Furqan</div><div class="muted" style="font-size:12.5px">Версия 1.14</div></div>
    <b>Текст Корана:</b> «Усмани», через открытый сервис alquran.cloud (Tanzil).<br>
    <b>Перевод смыслов:</b> Эльмир Кулиев.<br>
    <b>Аудио:</b> суры — mp3quran.net, Умар Сильдинский, Юсуф ас-Сакир и Мухаммад аль-Люхайдан — Way2Quran (way2quran.com), аяты — everyayah.com; азкары: каждое поминание — hisnmuslim.com, целиком утро/вечер — makkahlive.net (Internet Archive).<br>
    <b>Шрифт Корана:</b> Scheherazade New (SIL, лицензия OFL).<br>
    <b>Проверка чтения и голосовой поиск:</b> модель HisnLabs Tajweed v2 (Apache-2.0) на основе Quran Muaalem (MIT) и tarteel-ai/whisper-base-ar-quran (Apache-2.0); эталон произношения — quran-transcript (MIT); движок ONNX Runtime Web (MIT). Всё работает на телефоне, запись не отправляется.<br>
    <b>Имена Аллаха:</b> озвучка синтезом речи (голос Piper «kareem», арабский).<br>
    <b>Время намазов:</b> рассчитывается на телефоне по выбранному способу (библиотека Adhan).<br>
    <b>Азкары и дуа:</b> по сборнику «Крепость мусульманина»; источник указан у каждого поминания.<br>
    <span class="muted">Если заметите ошибку в тексте или переводе, сообщите — исправим.</span></div>`;

  /* ---------- роутер ---------- */
  const NAVS = [['#/', 'Главная', IC.home], ['#/quran', 'Коран', IC.book], ['#/ayah', 'Аят дня', IC.moon], ['#/azkar', 'Азкары', IC.zikr], ['#/more', 'Ещё', IC.more]];
  function drawNav(h) {
    const k = h === '#/' || h === '' ? 0 : NAVS.findIndex(n => n[0] !== '#/' && h.startsWith(n[0]));
    $('#nav').innerHTML = NAVS.map(([href, t, ic], i) => `<a href="${href}" class="${i === k ? 'on' : ''}">${I(ic, 24, 1.6)}<span>${t}</span></a>`).join('');
  }
  function go(h) { location.hash = h; }
  /* история переходов: направление анимации и кнопка «назад» */
  const hist = []; let navDir = null, navSoft = false;
  const ROOTS = ['#/', '#/quran', '#/ayah', '#/azkar', '#/more'];
  function render(soft) {
    clearInterval(ticker); stopSay(); stopCheck(); try { azAudio.pause(); } catch (e) {} { const sh = $('.sheetW'); if (sh) sh.remove(); }
    if (orientH) { window.removeEventListener('deviceorientationabsolute', orientH, true); window.removeEventListener('deviceorientation', orientH, true); orientH = null; }
    const h = location.hash.split('?')[0] || '#/'; const parts = h.replace(/^#\/?/, '').split('/'); const name = parts[0] || 'home'; const args = parts.slice(1);
    let dir = 'tab';
    if (navSoft) { navSoft = false; soft = true; if (hist.length) hist[hist.length - 1] = h; else hist.push(h); }
    if (soft !== true) {
      const prev = hist[hist.length - 1];
      if (navDir) { dir = navDir; if (prev !== h) { if (hist.length) hist[hist.length - 1] = h; else hist.push(h); } }
      else if (hist.length >= 2 && hist[hist.length - 2] === h) { hist.pop(); dir = 'back'; }
      else if (prev !== h) { hist.push(h); if (hist.length > 60) hist.shift(); dir = ROOTS.includes(h) && (!prev || ROOTS.includes(prev)) ? 'tab' : 'fwd'; }
      navDir = null;
    }
    const own = Object.prototype.hasOwnProperty.call(V, name);
    const fn = own ? V[name] : V.home;
    const home = name === 'home' || !own;
    document.body.onclick = null;
    document.body.className = home ? 'home' : name === 'player' ? 'player' : 'inner';
    if (S.theme !== 'glass') document.body.dataset.th = S.theme; else delete document.body.dataset.th;
    $('#dockHost').innerHTML = '';
    let body; try { body = fn(...args); } catch (e) { console.error(e); body = top('Al-Furqan', '#/') + errBox('Что-то пошло не так на этом экране. Нажмите «Повторить».'); }
    const app = $('#app'); app.innerHTML = `<div class="view ${soft === true ? '' : dir}">${body}</div>`;
    drawNav(h); if (soft !== true) window.scrollTo(0, 0);
    const fail = e => { console.error(e); const v = $('#app .view'); if (v && !v.innerText.trim()) v.innerHTML = top('Al-Furqan', '#/') + errBox('Что-то пошло не так на этом экране. Нажмите «Повторить».'); };
    try { const r = fn.after && fn.after(...args); if (r && r.catch) r.catch(fail); } catch (e) { fail(e); }
    updPlayers();
  }
  document.addEventListener('click', e => {
    const rb = e.target.closest('[data-rpt]');
    if (rb) { e.preventDefault(); if (!recById(S.reciter).ea) { toast('У этого чтеца только суры целиком: для повтора аята выберите другого чтеца'); return; }
      const cur = S.rep == null ? 1 : S.rep; S.rep = REPS[(REPS.indexOf(cur) + 1) % REPS.length]; saveS(); P.played = 1;
      $$('[data-rpt]').forEach(x => { x.classList.toggle('on', S.rep !== 1); x.querySelector('b').textContent = rptLbl(); });
      toast(S.rep === 1 ? 'Без повтора' : S.rep === 0 ? 'Каждый аят повторяется бесконечно' : 'Каждый аят прозвучит ' + S.rep + ' раза'.replace('10 раза', '10 раз').replace('5 раза', '5 раз')); hlAyah(); return; }
    if (e.target.closest('[data-retry]')) { e.preventDefault(); for (const k in MEM) if (k !== 'surahs') delete MEM[k]; render(true); return; }
    const bk = e.target.closest('[data-back]');
    if (bk) { e.preventDefault(); if (hist.length >= 2) history.back(); else { navDir = 'back'; location.replace(bk.getAttribute('href')); } return; }
    if (e.target.closest('[data-pickrec]')) { e.preventDefault(); pickRec(); return; }
    const rp = e.target.closest('a[data-rep]');
    if (rp) { e.preventDefault(); const to = rp.getAttribute('href'); const cur = location.hash; const num = s => +(s.split('/').pop()) || 0; navDir = num(to) < num(cur) ? 'back' : 'fwd'; location.replace(to); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act; if (a === 'ayplay') return; e.preventDefault();
    if (a === 'toggle') toggle(); else if (a === 'prev') step(-1); else if (a === 'next') step(1);
    else if (a === 'rew') audio.currentTime = Math.max(0, audio.currentTime - 10); else if (a === 'fwd') audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
    else if (a === 'repeat') { P.repeat = !P.repeat; b.classList.toggle('on', P.repeat); toast(P.repeat ? 'Повтор суры включён' : 'Повтор выключен'); }
    else if (a === 'speed') { const r = [1, 1.25, 1.5, 0.75]; P.rate = r[(r.indexOf(P.rate) + 1) % r.length]; audio.playbackRate = P.rate; b.textContent = P.rate + '×'; }
  });
  // весь текст Корана заранее скачивается в фоне (по Wi-Fi), чтобы суры открывались сразу и читались без интернета
  function prefetchQuran() {
    const cn = navigator.connection; if (!('caches' in window) || (cn && (cn.saveData || cn.type === 'cellular'))) return;
    let n = 1;
    const step = async () => {
      if (n > 114) return; const url = API + 'surah/' + n + '/editions/quran-uthmani,' + TRE; n++;
      try { const c = await caches.open('af-api'); if (!(await c.match(url))) await fetch(url); } catch (e) {}
      setTimeout(step, document.hidden ? 1500 : 350);
    };
    step();
  }
  window.addEventListener('hashchange', render);
  applyWall(); render();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { const had = !!navigator.serviceWorker.controller; let rl = false; const doRl = () => { if (!rl) { rl = true; location.reload(); } };
    // новая версия применяется незаметно: когда приложение свёрнуто или при переходе между экранами, и только если ничего не играет
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had) return; if (document.hidden) return doRl(); window.__afUpd = 1; });
    document.addEventListener('visibilitychange', () => { if (window.__afUpd && document.hidden && audio.paused) doRl(); });
    window.addEventListener('hashchange', () => { if (window.__afUpd && audio.paused) doRl(); }); navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { setTimeout(prefetchQuran, 8000); r.update().catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(() => {}); }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (location.hash === '' || location.hash === '#/')) render(true); });
  let rsT, lastW = window.innerWidth, lastH = window.innerHeight; window.addEventListener('resize', () => { clearTimeout(rsT); rsT = setTimeout(() => { if ($('#mp') && (Math.abs(window.innerWidth - lastW) > 30 || Math.abs(window.innerHeight - lastH) > 120)) paginate(); lastW = window.innerWidth; lastH = window.innerHeight; }, 250); });
})();
