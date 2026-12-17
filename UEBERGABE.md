# Übergabe – Stand 14.12.2026

## Fertig (Projekt `almaz6380/gate-glide`, Branch `claude/app`, noch NICHT in `main`)
- App-Gerüst nach Planeten-Fusion: Vite + TypeScript + Capacitor 8, Projekte für iPhone und Android
  (`at.gallab.gateglide`, Version 1.0.0, Build 1).
- Spiel aus der Web-Fassung übernommen: 500 feste Level, Level-Karte, Endlos ab 501, Eis, Schloss, Looks, Stile,
  Zeitlimit, Hammer, Tipp.
- 13 Sprachen (Arabisch von rechts nach links), Store-Texte in 13 Sprachen, Store-Bilder für beide Stores,
  Vorstellungsgrafik, Prüfungsbild für den Kauf, App-Symbol und Startbilder.
- Werbung, Kauf und Bewertungsbitte aus Planeten; echte AdMob-Blöcke (ohne Banner); Kauf
  direkt über Apple/Google (kein RevenueCat, 16.12.).
- Impressum und Datenschutz angepasst. Workflows für Webseite, Android, iOS, App Store Connect, Play-Eintrag.

## Geprüft
- `npm test`, `npm run build`, `npm run ui` (simuliertes iPhone 13 in Chromium): alle grün.
- ⚠ **Auf einem echten Handy lief die App noch nie**, und die nativen Builds (Android, iOS) liefen noch nie, weil
  hier kein Android- und kein Apple-Werkzeug installiert ist. Das zeigt erst der erste Lauf der Workflows.

## Offen (braucht den User, Details in `docs/store.md`)
0. ~~GitHub-Projekt anlegen~~ erledigt: `almaz6380/gate-glide`.
1. ~~Apple~~ erledigt: App-ID selbst angelegt, App in App Store Connect als „Gate Glide Puzzle“ (15.12.).
2. Google Play: App anlegen, Dienstkonto freischalten, Übersetzungen anlegen.
3. AdMob (ohne Banner): iOS und Android eingetragen (16.12.), echte Anzeigen an; offen: DSGVO-Nachricht veröffentlichen, eigene Handys als Testgeräte.
4. EINGEREICHT (17.12.): Apple Version 1.0 + Kauf WAITING_FOR_REVIEW; Google Produktion zur Prüfung gesendet (User).
   Erster Kauf musste in ASC über die Kauf-Seite „Zur Prüfung hinzufügen“ in den Entwurf, Version legt `einreichen` dazu.
   Produktion (16.12.): iOS Build 1 hochgeladen + zugewiesen, `pflicht` gelaufen; Android versionCode 1 als
   Produktions-Entwurf, Play-Kauf/Texte/Bilder/Grafiken eingetragen. Offen: Pages-Klick, ASC App-Datenschutz +
   Rest-Alterseinstufung, Play-Formulare + Roll-out, dann `App Store` → `einreichen`.
   Apple (16.12.): Texte 13 Sprachen + Bilder eingetragen, Kauf `gateglide_no_ads` angelegt (2,99 €, READY_TO_SUBMIT).
   ~~RevenueCat~~ entfällt: Kauf direkt über Apple/Google; Apple-Kauf legt `App Store` → `kauf` an, Google-Kauf `Play-Eintrag` → `kauf` (nach erstem Upload).
5. Schlüssel ins Repo (Workflow in anigosha braucht einen neuen Eintrag, nur mit „ja“).
6. GitHub Pages auf „GitHub Actions“ umstellen, dann Merge nach `main` (nur mit „ja“).

## Ideen für später
Tagesrätsel, Bestenliste, iPad.
