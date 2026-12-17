# CLAUDE.md – „Gate Glide“ (App für App Store und Google Play)

Der User (Josef) ist kein Programmierer, schreibt kurz auf Deutsch und arbeitet **nur am Handy**. Antworten auf
Deutsch, ohne Fachbegriffe, Ergebnisse als Bilder im Chat. Immer ehrlich sagen, was nur im simulierten Handy geprüft
ist und was auf einem echten Gerät noch nie lief.

## Worum es geht
Ein eigenes Schiebe-Puzzle: farbige Blöcke durch gleichfarbige Tore am Rand hinausschieben. Anstoß war eine
Bildschirmaufnahme des Users von einem fremden Spiel. Übernommen ist nur die **Spielidee**; Name, Grafiken, Level
und Aussehen des Originals sind tabu, auch in Store-Texten (keine fremden Spielnamen nennen).
Die Web-Fassung entstand in `almaz6380/brainstorm`, Ordner `farbtor/`. Die App ist nach dem Vorbild
**Planeten-Fusion** (`almaz6380/planeten`, dort aus LoonPop) aufgebaut.

- 500 feste Level in 10 Kapiteln (Lagune … Abgrund), Level-Karte, ab 501 Endlos (erzeugt).
- Sperren: Eis (ab Level 8), Schloss mit Schlüssel-Block (ab Level 15), Achsen-Blöcke, Formen (L/T).
- Hilfen: Zurück, Hammer, Tipp. Sterne nach Zügen. Zeitlimit zuschaltbar.
- Vier Looks (Ozean Standard, Nacht, Bonbon, Metall), vier Block-Stile (Matt Standard, Kristall, Kiesel, Würfel).
  Der User mag Ozean und matte Blöcke. **Abgelehnt, nicht zurückholen:** Kulleraugen auf Blöcken, Gemini-Kacheln,
  Gelee, Neon.
- Werbung (AdMob, **kein Banner** – Wunsch des Users: Vollbild frühestens nach jedem 3. Level und 90 s Abstand,
  freiwilliges Video = +1 Hammer bzw. +1 Tipp) und Kauf „Werbung entfernen“ (`gateglide_no_ads`,
  direkt über Apple/Google mit `@capgo/native-purchases`, kein RevenueCat, kein Server; `src/lib/kauf.ts`).
- 13 Sprachen: de, en, es, fr, it, pt, tr, pl, ru, ja, ko, zh, ar (Arabisch von rechts nach links).

## Feste Regeln
- **Branches:** gearbeitet wird auf `claude/app` (Standard-Branch; `main` gibt es noch nicht, die Webseite baut der
  Workflow `Webseite` per Start von Hand). Anlegen/Merge nach `main` und jeder
  Store-Schritt (Upload, Einreichen, Workflows ohne Trockenlauf) **nur nach ausdrücklichem „ja“ des Users**.
- **Keine Geheimnisse ins Repo** (öffentlich!). Signier-Schlüssel, Passwörter, `.p8`, Keystore nur als GitHub-Secrets.
  AdMob-IDs sind öffentlich und dürfen in den Code.
- **Nie die eigenen echten Anzeigen ansehen oder antippen** (AdMob sperrt sonst das Konto).
- **Level sind fest:** `src/spiel/levels-500.json` (erzeugt mit `npm run level:bauen`, ~6 min auf 4 Kernen). Wer
  `stufe()` oder den Erzeuger in `src/spiel/levels.js` ändert und neu baut, ändert alle Level: nur nach Rückfrage
  (Spieler haben Fortschritt). `levels.js` und `levels-500.json` gibt es auch in `brainstorm/farbtor/`; beide gleich halten.
- Alle Texte über `t()` aus `src/i18n/locales/*.json`, nie fest im Code. Texte des Spiels stehen in
  `scripts/texte-spiel.py` (eine Tabelle, schreibt alle 13 Dateien). `src/lib/sprache.test.ts` prüft Vollständigkeit.
- `localStorage`: Spielstand unter `gg_save` (`src/app.js`), alles andere über `src/lib/speicher.ts` (Präfix `gg_`),
  immer in try/catch.
- Capacitor-Plugins nie `await`en oder aus einer async-Funktion zurückgeben (Proxy, `.then` löst nie auf);
  nur in einer Hülle `{ AdMob }` bzw. `{ Purchases }` weiterreichen (Falle aus Anigosha).
- Bilder vom User (Gemini): Originale in `design/gemini/`, aufbereitet in `src/bilder/` (Hintergründe, Logo,
  Maskottchen). `npm run app:bilder` macht App-Symbol und Startbilder.
- Commits auf Deutsch.

## Aufbau
| Ordner/Datei | Inhalt |
| --- | --- |
| `src/spiel/` | `levels.js` (Erzeuger, Löser `loese`, Sperren), `levels-500.json`, `level-bauen.mjs`, Test |
| `src/app.js` | Ganzes Spiel: Brett (SVG), Steuerung, Start, Karte, Gewinn, Einstellungen, Werbung, Kauf |
| `src/stil.css`, `index.html` | Aussehen und Bildschirme |
| `src/lib/` | Speicher, Haptik, Werbung, Werbetakt, Kauf, Bewertung, Sprache (aus Planeten) |
| `public/` | Impressum, Datenschutz, Web-Manifest, Service Worker, Web-Symbole |
| `android/`, `ios/` | Capacitor-Projekte (nur Hochformat, nur iPhone, ATT in `SceneDelegate.swift`) |
| `scripts/` | Spieltexte, Bilder, Store-Texte, Store-Bilder, Rechtstexte, Upload zu Apple und Google |
| `.github/workflows/` | `pages.yml`, `android-release.yml`, `ios-release.yml`, `app-store.yml`, `play-eintrag.yml` |
| `docs/store.md` | Was nur der User tun kann, mit allen Antworten für die Formulare |
| `window.FT` | Zugriff für Tests und Bild-Skripte (`starteLevel`, `zeigeKarte`, `zustand`, `loese`, `zeigeGewinn`, …) |

## Befehle
- `npm test`: alle 500 Level lösbar und verschieden, Werbetakt, Bewertung, Sprachen, Store-Textlängen.
- `npm run build`, dann `npm run ui`: simuliertes iPhone (Playwright), Bilder in `tests/screenshots/`.
- `npm run app:bilder`, `npm run store:bilder` (nach `npm run build`), `npm run store:texte`, `npm run rechtstexte`.
- ⚠ Im Cloud-Container passt die Playwright-Version nicht zum vorinstallierten Chromium; `scripts/browser.mjs`
  nimmt dann `/opt/pw-browsers/…`. Nicht `playwright install` aufrufen.

## Stand und offene Punkte
Siehe `UEBERGABE.md` (17.12.2026: Version 1.0 bei Apple und Google eingereicht).
