"""Ежедневная проверка Al-Furqan: открывает все экраны в мобильном Chromium, ловит ошибки JS,
проверяет листание азкаров/имён/мусхафа и доступность внешних источников. Запуск: python3 tests/smoke.py [url]"""
import asyncio, sys, urllib.request
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
EXT = ['https://api.alquran.cloud/v1/surah/1', 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.mp3',
       'https://everyayah.com/data/Alafasy_128kbps/001001.mp3', 'https://archive.org/download/makkah-live.-net-athkar-01/MakkahLive.Net_athkar_03.mp3']
problems = []
def bad(m): problems.append(m); print('ОШИБКА:', m)
# каждый чтец: первая, средняя и последняя доступная сура, плюс отдельные аяты, если они есть
import re as _re
DATA = open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'js', 'data.js'), encoding='utf-8').read()
RECS = []
for m in _re.finditer(r"\{id:'(\w+)'[^\n]*?server:'([^']+)'[^\n]*", DATA):
    line = m.group(0); miss = _re.search(r"miss:\[([\d,]*)\]", line); ea = _re.search(r"ea:'([^']+)'", line)
    have = [n for n in range(1, 115) if not (miss and n in [int(x) for x in miss.group(1).split(',') if x])]
    np = 'np:1' in line
    RECS.append((m.group(1), m.group(2), np, have, ea.group(1) if ea else None))
for rid, srv, np, have, ea in RECS:
    for n in sorted({have[0], have[len(have) // 2], have[-1]}):
        EXT.append(srv + (str(n) if np else f'{n:03d}') + '.mp3')
    if ea: EXT.append(f'https://everyayah.com/data/{ea}/001001.mp3')
for u in EXT:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, headers={'Range': 'bytes=0-1'}), timeout=40)
        if r.status >= 400: bad(f'{u} -> {r.status}')
    except Exception as e: bad(f'{u} недоступен: {e}')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        c = await b.new_context(viewport={'width': 393, 'height': 800}, is_mobile=True, has_touch=True)
        pg = await c.new_page()
        pg.on('pageerror', lambda e: bad('JS: ' + str(e)))
        pg.on('console', lambda m: m.type == 'error' and 'net::' not in m.text and bad('console: ' + m.text))
        await pg.goto(URL); await pg.wait_for_timeout(1500)
        for h in ['#/', '#/quran', '#/listen', '#/reciter/lhd', '#/player', '#/ayah', '#/azkar', '#/az/morning/0', '#/names', '#/name/0',
                  '#/quiz', '#/qibla', '#/more', '#/look', '#/settings', '#/favorites', '#/about', '#/surah/1', '#/surah/114']:
            await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(1400)
            if not (await pg.evaluate("document.getElementById('app').innerText.trim().length")) and h != '#/surah/114': bad(f'пустой экран {h}')
        # все экраны во всех темах
        for th in ['white', 'red', 'graphite', 'glass']:
            await pg.evaluate("location.hash='#/look'"); await pg.wait_for_timeout(700)
            await pg.tap(f'button[data-th={th}]'); await pg.wait_for_timeout(400)
            for h in ['#/', '#/quran', '#/listen', '#/player', '#/azkar', '#/az/evening/0', '#/name/5', '#/quiz', '#/qibla', '#/settings', '#/about', '#/surah/36', '#/check/36/1']:
                await pg.evaluate(f"location.hash='{h}'"); await pg.wait_for_timeout(500)
                if not (await pg.evaluate("document.getElementById('app').innerText.trim().length")) and not h.startswith('#/surah'): bad(f'пустой экран {h} в теме {th}')
        # каждый чтец: аудио реально начинает загружаться в браузере
        for rid, srv, np, have, ea in RECS:
            u = srv + (str(have[0]) if np else f'{have[0]:03d}') + '.mp3'
            ok = await pg.evaluate("u=>new Promise(res=>{const a=new Audio();a.preload='metadata';const t=setTimeout(()=>res(false),25000);a.onloadedmetadata=()=>{clearTimeout(t);res(a.duration>0)};a.onerror=()=>{clearTimeout(t);res(false)};a.src=u})", u)
            if not ok: bad(f'чтец {rid}: аудио не загружается в браузере ({u})')
        for sel, nxt, hs in [('#/az/morning/0', '[data-znext]', '#/az/morning/2'), ('#/name/0', '[data-nnext]', '#/name/2')]:
            await pg.evaluate(f"location.hash='{sel}'"); await pg.wait_for_timeout(1200)
            for _ in range(2): await pg.tap(nxt); await pg.wait_for_timeout(800)
            if await pg.evaluate('location.hash') != hs: bad(f'кнопка «Далее» не листает на {sel}')
        # плеер: «следующая сура» должна менять название, а быстрые нажатия не давать «Не удалось воспроизвести»
        await pg.evaluate("location.hash='#/reciter/lhd'"); await pg.wait_for_timeout(1500)
        await pg.tap('[data-ps="10"]'); await pg.wait_for_timeout(1500)
        t0 = await pg.inner_text('.bigtitle')
        await pg.evaluate("window.__tt=[];const T=document.getElementById('toast');new MutationObserver(()=>{T.textContent&&__tt.push(T.textContent)}).observe(T,{childList:true,characterData:true,subtree:true})")
        for _ in range(4): await pg.tap('[data-act=next]'); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(2500)
        if await pg.inner_text('.bigtitle') == t0: bad('плеер: название суры не меняется при переключении')
        if [x for x in await pg.evaluate('__tt') if 'Не удалось' in x]: bad('плеер: ложная ошибка при быстром переключении сур')
        await pg.tap('[data-act=toggle]'); await pg.wait_for_timeout(300)
        await pg.evaluate("localStorage.setItem('af.readMode','\"mushaf\"')"); await pg.goto(URL + '#/surah/2'); await pg.reload()
        await pg.wait_for_selector('.mpage', timeout=20000)
        ov = await pg.evaluate("[...document.querySelectorAll('.mpage')].filter(p=>p.querySelector('.mtxt').scrollHeight>p.clientHeight+4).length")
        if ov: bad(f'мусхаф: {ov} страниц не помещаются в экран')
        await pg.evaluate("location.hash='#/quran'"); await pg.wait_for_timeout(700)
        ms = await pg.evaluate("()=>new Promise(res=>{const old=document.querySelector('#mp .mpage');const t0=performance.now();location.hash='#/surah/2';const iv=setInterval(()=>{const m=document.querySelector('#mp .mpage');if(m&&m!==old){clearInterval(iv);res(Math.round(performance.now()-t0))}},10)})")
        if ms > 500: bad(f'скорость: повторное открытие аль-Бакары в мусхафе {ms} мс (норма до 500)')
        await pg.wait_for_timeout(500)
        gaps = await pg.evaluate("(()=>{const mp=document.querySelector('#mp'); const ps=[...document.querySelectorAll('.mpage .mtxt')]; return ps.slice(0,-2).filter(t=>mp.clientHeight-20-t.scrollHeight>45).length})()")
        if gaps: bad(f'мусхаф: {gaps} страниц с пустым местом внизу')
        # скорость: после первого захода всё (фото чтецов, иконки) должно открываться из кэша, даже без сети
        if await pg.evaluate("!!navigator.serviceWorker && !!navigator.serviceWorker.controller"):
            await c.set_offline(True)
            for h in ['#/', '#/listen']:
                await pg.goto(URL + h); await pg.wait_for_timeout(700)
                n = await pg.evaluate("[...document.images].filter(i=>!(i.complete&&i.naturalWidth>0)).length")
                if n: bad(f'скорость: {n} картинок не из кэша на {h}')
            await c.set_offline(False)
        else: bad('скорость: service worker не подключился')
        # «Проверь себя»: имитация распознавания речи — верное чтение, замена и пропуск слова
        c3 = await b.new_context(viewport={'width': 393, 'height': 800})
        await c3.add_init_script("""window.__say='';class FR{start(){const me=this;setTimeout(()=>{const r=[[{transcript:window.__say}]];me.onresult&&me.onresult({results:r});setTimeout(()=>me.onend&&me.onend(),100)},50)}stop(){}abort(){}};window.webkitSpeechRecognition=FR;window.SpeechRecognition=FR;""")
        p3 = await c3.new_page(); p3.on('pageerror', lambda e: bad('JS (проверь себя): ' + str(e)))
        for say, want in [('الحمد لله رب العالمين', 'Без ошибок'), ('الحمد لله رب الناس', 'прозвучало'), ('الحمد رب العالمين', 'Пропущено')]:
            await p3.goto(URL + '#/check/1/2'); await p3.wait_for_timeout(2500)
            await p3.evaluate("t=>window.__say=t", say); await p3.click('#ckm'); await p3.wait_for_timeout(700)
            if await p3.evaluate("document.querySelector('#ckm').classList.contains('on')"): await p3.click('#ckm'); await p3.wait_for_timeout(500)
            if want not in await p3.inner_text('#ckr'): bad(f'проверь себя: на «{say}» нет итога «{want}»')
        await c3.close()
        # устойчивость: вредные и кривые адреса не ломают приложение
        for h in ['#/surah/999', '#/surah/abc', '#/__proto__', '#/reciter/%22%3E%3Csvg%20onload=alert(1)%3E', '#/name/9999', '#/az/nope/0']:
            await pg.evaluate("h=>location.hash=h", h); await pg.wait_for_timeout(700)
            if not (await pg.evaluate("document.getElementById('app').innerText.trim().length")): bad(f'устойчивость: пустой экран на {h}')
        if (await pg.evaluate("JSON.parse(localStorage.getItem('af.settings')||'{}').lastSurah")) not in range(1, 115): bad('устойчивость: кривой адрес испортил настройки')
        # обрыв сети: «Повторить» должен восстановить экран без перезапуска
        c2 = await b.new_context(viewport={'width': 393, 'height': 800}, service_workers='block'); p2 = await c2.new_page()
        await c2.route('**/api.alquran.cloud/**', lambda r: r.abort())
        await p2.goto(URL + '#/surah/67'); await p2.wait_for_timeout(2500)
        await c2.unroute('**/api.alquran.cloud/**')
        if await p2.locator('[data-retry]').count():
            await p2.click('[data-retry]'); await p2.wait_for_timeout(4000)
            if 'Al-Mulk' not in await p2.inner_text('#app'): bad('устойчивость: «Повторить» не восстанавливает экран после обрыва сети')
        else: bad('устойчивость: нет кнопки «Повторить» при обрыве сети')
        await c2.close()
        await b.close()
asyncio.run(main())
print('ИТОГ:', 'ошибок нет' if not problems else f'{len(problems)} проблем'); sys.exit(1 if problems else 0)
