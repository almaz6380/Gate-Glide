# Übergabe – Stand 17.12.2026

## Stand: eingereicht
- **Apple:** „Gate Glide Puzzle“ (id 6847710377) Version 1.0, Build 1, und Kauf `gateglide_no_ads` (2,99 €)
  warten seit 17.12. auf die Prüfung. „Automatisch veröffentlichen“ ist an.
- **Google Play:** versionCode 1 in Produktion, vom User zur Prüfung gesendet (17.12.).
- Webseite (Datenschutz, Impressum): https://almaz6380.github.io/Gate-Glide/ (Groß-/Kleinschreibung beachten!).
  Pages steht auf „GitHub Actions“; gebaut wurde per Workflow `Webseite` von `claude/app` aus.
- Store-Formulare (Apple App-Datenschutz, Alterseinstufung; Play App-Inhalte) und AdMob-DSGVO-Nachricht hat der
  User ausgefüllt. Werte stehen in `docs/store.md` → „Formulare“.

## Was im Projekt steckt
- Vite + TypeScript + Capacitor 8 (`at.gallab.gateglide`, 1.0.0, Build 1), 500 feste Level, Karte, Endlos ab 501.
- 13 Sprachen, Store-Texte und -Bilder für beide Stores, Kauf-Prüfungsbild.
- Werbung AdMob ohne Banner (echte IDs); Kauf direkt über Apple/Google (`@capgo/native-purchases`, kein RevenueCat).
- Workflows: `Webseite`, `Android Release` (mit Schalter `entwurf`), `iOS Release`, `App Store` (Modi), `Play-Eintrag`.

## Gelernt
- Der allererste Kauf einer App lässt sich bei Apple nicht per API einreichen
  (FIRST_NON_CONSUMABLE_MUST_BE_SUBMITTED_ON_VERSION): in ASC auf der Kauf-Seite „Zur Prüfung hinzufügen“, dann
  `App Store` → `einreichen` (legt die Version in denselben Entwurf und schickt ab).
- Google nimmt bei einer nie veröffentlichten App nur Entwürfe an → `Android Release` mit `entwurf` = an.

## Geprüft / ehrlich offen
- `npm test` (40/40), `npm run build`, `npm run ui` grün; native Builds auf GitHub grün.
- ⚠ **Auf keinem echten Handy getestet**, der Kauf nie echt ausprobiert.

## Nächste Schritte
- Antworten von Apple/Google abwarten; Ablehnungen hier abarbeiten.
- Nächstes Update: `versionCode` (android/app/build.gradle), `CURRENT_PROJECT_VERSION` + `MARKETING_VERSION`
  (ios/App/App.xcodeproj/project.pbxproj) und `package.json` erhöhen; dann ohne `entwurf`.
- Optional: `main` anlegen (nur nach „ja“), damit `Webseite` bei jedem Push von selbst baut.

## Ideen für später
Tagesrätsel, Bestenliste, iPad.
