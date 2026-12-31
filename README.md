# Autobusų spūstis

Žaidimas: https://arnoldasbud.github.io/autobusai/

Versija keičiama `index.html` (`VERSION`) ir `version.json`.

## Progreso kopija

Progresas saugomas tik telefono naršyklėje, todėl nustatymuose („💾 Progreso kopija“) jį galima nusiųsti sau kaip tekstą su kodu ir vėliau iš jo viską atkurti, taip pat ir kitame telefone. Prieš atkuriant parodoma, kas yra dabar ir kas kopijoje, o po atkūrimo galima grąžinti, kas buvo. Kodo formatas `#autobusai1#…#` bendras visiems žaidimams ir aprašytas `index.html` prie „PROGRESO KOPIJA KODU“. Naujas `busjam.` įrašas į kopiją patenka savaime; jei jis skirtas tik šiam telefonui, įrašyk jį į `KP.own`.

## Testai

Reikia Node 20+ ir Playwright su Chromium. Žaidžiama tikrame žaidimo puslapyje, telefono dydžio lange.

- `node tests/bot.mjs 9 13 28 51` – botas pereina nurodytus lygius (sprinto lygiams, pvz. 18, – `SPEED=2`)
- `node tests/tram.mjs` – tramvajaus laukimas: ženkliukas, pažymėta vieta stotelėje, antras paspaudimas; ar niekas nepravažiuoja kiaurai tramvajų
- `node tests/coop.mjs` – žaidimas dviese: du telefonai per vietinį ryšio serverį
- `node tests/kopija.mjs` – progreso kopija: kodas, atkūrimas kitame telefone ir lygio viduryje, grąžinimas, sugadinti kodai, „atgal“ gestas, maži ekranai

`GAME=kelias` paleidžia tą patį su kita žaidimo kopija (palyginti su senesne versija).
