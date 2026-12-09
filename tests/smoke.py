"""Ежедневная проверка Al-Furqan: открывает все экраны в мобильном Chromium, ловит ошибки JS,
проверяет листание азкаров/имён/мусхафа и доступность внешних источников. Запуск: python3 tests/smoke.py [url]"""
import asyncio, sys, urllib.request
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
EXT = ['https://api.alquran.cloud/v1/surah/1', 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/001.mp3',
       'https://everyayah.com/data/Alafasy_128kbps/001001.mp3', 'https://archive.org/download/makkah-live.-net-athkar-01/MakkahLive.Net_athkar_03.mp3']
problems = []
def bad(m): problems.append(m); print('ОШИБКА:', m)
for u in EXT:
    try:
        r = urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=30)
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
        await pg.evaluate("location.hash='#/look'"); await pg.wait_for_timeout(900)
        await pg.tap('button[data-th=white]'); await pg.wait_for_timeout(500); await pg.tap('button[data-th=glass]'); await pg.wait_for_timeout(500)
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
        await b.close()
asyncio.run(main())
print('ИТОГ:', 'ошибок нет' if not problems else f'{len(problems)} проблем'); sys.exit(1 if problems else 0)
