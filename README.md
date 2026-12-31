# Autobusų spūstis

Žaidimas: https://arnoldasbud.github.io/autobusai/

Versija keičiama `index.html` (`VERSION`) ir `version.json`.

## Testai

Reikia Node 20+ ir Playwright su Chromium. Žaidžiama tikrame žaidimo puslapyje, telefono dydžio lange.

- `node tests/bot.mjs 9 13 28 51` – botas pereina nurodytus lygius (sprinto lygiams, pvz. 18, – `SPEED=2`)
- `node tests/tram.mjs` – tramvajaus laukimas: ženkliukas, pažymėta vieta stotelėje, antras paspaudimas; ar niekas nepravažiuoja kiaurai tramvajų
- `node tests/coop.mjs` – žaidimas dviese: du telefonai per vietinį ryšio serverį

`GAME=kelias` paleidžia tą patį su kita žaidimo kopija (palyginti su senesne versija).
