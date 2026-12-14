# Gate Glide in die Stores bringen

Stand 14.12.2026. Alles, was ohne Konto geht, liegt im Repo: die App-Projekte für
Android und iOS, Icon, Startbilder, Texte und Screenshots in 13 Sprachen,
Datenschutz und Impressum sowie die Workflows zum Bauen und Hochladen. Was hier
steht, kann nur Josef selbst tun, weil es sein Konto, seine Unterschrift oder
seinen Schlüssel braucht. Vorlage ist Planeten-Fusion (`almaz6380/planeten`, docs/store.md), dort aus LoonPop.

**App:** `at.gallab.gateglide` · Name `Gate Glide` · Version 1.0.0 (Android
versionCode 1, iOS Build 1) · nur Hochformat · nur iPhone (kein iPad) · **mit
Werbung und dem Kauf „Werbung entfernen“ ab der ersten Version**

## Was im Repo liegt

| Was | Wo | neu erzeugen |
|---|---|---|
| Android-Projekt | `android/` | `npx cap sync android` |
| iOS-Projekt | `ios/` | `npx cap sync ios` |
| Icon, Android-Symbole, Startbilder, Web-Symbole | `store-assets/icon/`, `android/…/res/`, `ios/…/Assets.xcassets/`, `public/icons/` | `npm run build && npm run app:bilder` |
| Store-Texte, 13 Sprachen, beide Stores | `store-assets/texte/<code>.json` | `npm run store:texte` |
| Screenshots Play (1080×2160) | `store-assets/play/<code>/` | `npm run build && npm run store:bilder` |
| Screenshots iPhone 6,9" (1320×2868) | `store-assets/ios/<code>/` | ebenso |
| Vorstellungsgrafik Play (1024×500) | `store-assets/play/feature.png` | ebenso |
| Prüfungsbild für den Kauf (Apple) | `store-assets/ios/kauf-pruefung.png` | ebenso |
| Datenschutz, Impressum | `public/datenschutz.html`, `public/impressum.html` | `npm run rechtstexte` |

Öffentliche Adressen (für beide Konsolen):

- Datenschutz: https://almaz6380.github.io/gate-glide/datenschutz.html
- Support / Impressum: https://almaz6380.github.io/gate-glide/impressum.html
- Website: https://almaz6380.github.io/gate-glide/

⚠ Die Seiten sind erst erreichbar, wenn dieser Stand in `main` ist **und** unter
Settings → Pages die Quelle auf **„GitHub Actions“** steht (Workflow `Webseite`).

⚠ **Kontakt-E-Mail:** In den Rechtstexten steht `anigosha@wellbooked.at`, wie in
LoonPop. Eine eigene Adresse? In `scripts/rechtstexte.py` ändern und die Seiten
neu erzeugen. Dieselbe Adresse gehört in beide Konsolen.

⚠ `app-ads.txt` liegt schon unter https://almaz6380.github.io/app-ads.txt (derselbe
AdMob-Publisher wie LoonPop). In beiden Stores als Website dieselbe Domain angeben.

## Einmal einrichten (Reihenfolge)

### 0. GitHub-Projekt

Erledigt (14.12.2026): `almaz6380/gate-glide`, öffentlich. Gearbeitet wird auf Branch `claude/app`.

### 1. Apple

1. **developer.apple.com → Identifiers**: App ID `at.gallab.gateglide` (keine
   besonderen Fähigkeiten; In-App-Käufe sind immer an).
2. **Profiles**: Das App-Store-Profil **`gateglide AppStore`** legt der Workflow
   selbst an (`scripts/profil-holen.py`). Von Hand nur, wenn das scheitert.
3. **App Store Connect → Apps → +**: Neue App, iOS, Name `Gate Glide`,
   Hauptsprache Deutsch, Bundle-ID `at.gallab.gateglide`, SKU `gateglide`.
   ⚠ Erst hier zeigt sich, ob der Name frei ist. Wenn nicht: Bescheid geben,
   dann ändere ich ihn in `scripts/store-texte.py` (z. B. „Gate Glide: Block Puzzle“).
4. **Preis**: kostenlos, alle Länder (macht der Workflow `App Store` → `pflicht`).

### 2. Google Play Console

1. **App erstellen**: Name `Gate Glide`, Standardsprache Deutsch, **Spiel**,
   **kostenlos**.
2. **Nutzer und Berechtigungen** → Dienstkonto
   `play-upload@wellbooked-501311.iam.gserviceaccount.com` für Gate Glide
   freischalten (Admin). Sonst antwortet die API mit `403 PERMISSION_DENIED`.
3. **Store-Eintrag → Übersetzungen**: die Sprachen anlegen (de-DE, en-US,
   en-GB, es-ES, es-419, fr-FR, it-IT, pt-BR, pt-PT, tr-TR, pl-PL, ru-RU, ja-JP,
   ko-KR, zh-CN, ar). Danach füllt der Workflow alle Texte und Bilder aus.
4. **App-Inhalte**: Antworten unten unter „Formulare“. Wichtig: **Werbung: Ja**
   und **Werbe-ID: Ja** schon für die erste Version (anders als bei LoonPop 1.0).

### 3. AdMob (admob.google.com, dasselbe Konto wie LoonPop)

1. Apps → App hinzufügen → **iOS** → „Ist die App in einem Store?“ Nein → Name
   `Gate Glide` → App-ID kopieren (`ca-app-pub-…~…`).
2. In dieser App **drei** Anzeigenblöcke: **Banner**, **Interstitial** und
   **Belohnt** (Video für +1 Hammer bzw. +1 Tipp), je die ID kopieren (`ca-app-pub-…/…`).
3. Dasselbe für **Android**.
4. Die acht IDs (2 App-IDs + 6 Blöcke) an Claude schicken. Sie gehören nach
   `LIVE` in `src/lib/werbung.ts`, in `ios/App/App/Info.plist`
   (`GADApplicationIdentifier`) und `android/app/src/main/AndroidManifest.xml`.
   Dann `MIT_TESTANZEIGEN = false`. Bis dahin laufen Googles Testanzeigen, und
   `scripts/werbung-bereit.mjs` lässt keinen Upload in die Produktion bzw. zu
   Apple durch.
5. Datenschutz & Mitteilungen → DSGVO-Nachricht für Gate Glide (beide Apps)
   anlegen und **veröffentlichen**. ⚠ Ohne sie erscheint kein Einwilligungsdialog.
6. ⚠ Nie die eigenen echten Anzeigen ansehen oder antippen (Sperre des Kontos).
   Zum Ausprobieren am eigenen Handy: in AdMob als **Testgerät** eintragen.

### 4. RevenueCat (app.revenuecat.com)

1. Projekt `Gate Glide`, Apps: App Store (`at.gallab.gateglide`) und Play
   Store (`at.gallab.gateglide`, mit dem Dienstkonto wie bei LoonPop).
2. Entitlement **`no_ads`**, Produkt **`gateglide_no_ads`** (beide Stores) daran.
3. Offering `default` (aktuell), Paket **Lifetime** mit beiden Produkten.
   ⚠ Fehlt das Android-Produkt im Offering, meldet die App `CONFIGURATION_ERROR`.
4. Die beiden öffentlichen SDK-Schlüssel (`appl_…`, `goog_…`) als Repo-Secrets
   `REVENUECAT_IOS_KEY` und `REVENUECAT_ANDROID_KEY` anlegen (sie dürfen auch an
   Claude, sie landen ohnehin im App-Paket).

**Produkt „Werbung entfernen“:**
- Apple: legt RevenueCat an („Create new product“), Preis, Texte, Länder und
  Prüfungsbild setzt danach der Workflow `App Store` → `kauf`. Nicht
  verbrauchbar, 2,99 €. ⚠ Der Vertrag für kostenpflichtige Apps muss aktiv sein.
- Google: ⚠ Google legt den Kauf erst an, wenn ein Build mit Kauf-Berechtigung
  hochgeladen ist. Also zuerst `Android Release` in den internen Test, dann
  `Play-Eintrag` → `kauf` (2,49 € netto = 2,99 € brutto).

### 5. Schlüssel ins Repo (vom Handy, wie bei LoonPop)

Die Signier-Schlüssel liegen schon in `anigosha`. Dessen Workflow „Schluessel
nach …“ trägt sie hier ein. ⚠ Für Gate Glide braucht er einen neuen Eintrag in
anigosha: Den ergänze ich erst, wenn du „ja“ sagst (anderes Repo).
1. https://github.com/settings/personal-access-tokens/new: Name
   `gateglide-schluessel`, Ablauf 7 Tage, *Only select repositories* → `gate-glide`,
   *Repository permissions* → **Secrets: Read and write** → *Generate token* →
   kopieren.
2. https://github.com/almaz6380/anigosha/settings/secrets/actions/new: Name
   `GATEGLIDE_TOKEN`, Wert einfügen → *Add secret*.
3. Den Workflow „Schluessel nach gate-glide“ in anigosha starten.

Am Mac geht es auch mit `bash scripts/setup-release-secrets.sh`.

### 6. Webseite

Repo → Settings → Pages → Source: **GitHub Actions** (ein Klick). Danach baut der
Workflow `Webseite` bei jedem Stand auf `main` die Browser-Version.

## Ein Release

Alles läuft unter GitHub → **Actions** → Workflow wählen → **Run workflow**. Das
geht auch vom Handy. Jeder Workflow startet zuerst als Trockenlauf.

**Android**
1. `Android Release`, upload **an**, Track `internal` → das AAB landet im
   internen Test (Testanzeigen sind dort erlaubt). In der Play Console einmal die
   Testversion für dich freigeben und am Handy spielen.
2. `Play-Eintrag`: `kauf`, dann `texte`, `screenshots`, `grafiken`, jeweils mit
   Sprache `alle`, erst Trockenlauf, dann ohne.
3. `Play-Eintrag` mit `produktion` (versionCode 1). Solange die App nie
   veröffentlicht war, nimmt Google nur einen **Entwurf** an: einmal in der Play
   Console abschicken (Produktion → Release überprüfen → Roll-out starten).

⚠ Google verlangt bei **neuen privaten Entwicklerkonten** vor der Produktion einen
geschlossenen Test mit 12 Testern über 14 Tage. Josefs Konto hat schon Apps im
Store; gilt die Regel trotzdem, meldet die Konsole es beim Hochstufen.

**iOS**
1. `iOS Release`, upload **an** → der Build erscheint nach ~15 min in App Store
   Connect (TestFlight).
2. `App Store`: `texte` → `screenshots` → `build` (Nummer 1) → `pflicht` → `kauf`
   → `status`, jeweils erst als Trockenlauf.
3. ⚠ **App-Datenschutz** geht nicht über die API: einmal in ASC ausfüllen (unten)
   und **veröffentlichen**.
4. `App Store`: `einreichen`.

**Vor jedem weiteren Release**: `versionCode` in `android/app/build.gradle` und
`CURRENT_PROJECT_VERSION` (2 Stellen) in `ios/App/App.xcodeproj/project.pbxproj`
um eins erhöhen, dazu `versionName` bzw. `MARKETING_VERSION` und `package.json`.

## Apple 4.3(a) „Spam“ vermeiden

LoonPop wurde am 30.10.2026 nach 4.3(a) abgelehnt („ähnliches Konzept“). Schiebe-Puzzles mit Farbtoren gibt es
viele. Darum zeigt Gate Glide zuerst, was es so nur hier gibt:
- Tore aus zwei Pfosten mit Energie-Strahl, Brett mit runden Mulden, eigenes Maskottchen, Ozean-Look.
- **Eis** (taut, wenn andere Blöcke draußen sind) und **Schloss mit Schlüssel-Block**, Achsen-Blöcke.
- 500 feste Level in 10 Kapiteln mit Meeres-Namen, Level-Karte, danach Endlos-Level.
- Vier Looks und vier Block-Stile, zuschaltbares Zeitlimit.
- Store-Texte und das erste Bild zeigen zuerst Tore und Sperren.
- Prüfnotiz: `PRUEF_NOTIZ` in `scripts/asc.py` (wird mit `pflicht` gesetzt).
Wird trotzdem abgelehnt: Antwort im Resolution Center mit genau diesen Punkten.

## Formulare (Version 1.0, mit Werbung und Kauf)

Gate Glide hat kein Konto und keine Analyse. Spielstand, Sterne und Einstellungen
bleiben auf dem Gerät. Daten fließen nur über AdMob (Werbung) und RevenueCat
(Kauf).

**Apple → App-Datenschutz**
- Tracking: **ja** (AdMob mit IDFA, nur nach ATT-Zustimmung).
- Erfasst: Kennungen → Geräte-ID (Werbung von Drittanbietern, Tracking);
  Nutzungsdaten → Werbedaten und Produktinteraktion (Werbung von
  Drittanbietern); Standort → Ungefährer Standort (Werbung von Drittanbietern);
  Käufe → Kaufverlauf (App-Funktionalität, nicht verknüpft).
- ⚠ Drei Dinge müssen zusammen stimmen: diese Angabe, die ATT-Abfrage in
  `SceneDelegate.swift` und `NSUserTrackingUsageDescription` in der `Info.plist`.

**Apple → Alterseinstufung**
- Workflow `App Store` → `pflicht`: alles „keine“ bzw. „nein“, nur **Werbung: ja**.
  Was er nicht kennt, nennt er; das bitte von Hand.

**Apple → Exportbestimmungen**
- Keine eigene Verschlüsselung (`ITSAppUsesNonExemptEncryption = false` in der
  `Info.plist`).

**Play → App-Inhalte**
- Werbung: **ja**. Werbe-ID: **ja** (Werbung oder Marketing).
- Datensicherheit: erhebt Daten → Geräte- oder andere IDs, App-Interaktionen,
  ungefährer Standort (Zweck Werbung, geteilt mit Google); Kaufverlauf
  (App-Funktionalität). Verschlüsselt übertragen: ja. Löschung anfordern: nein
  (keine Konten).
- Inhaltsbewertung (IARC): Spiel (Puzzle), Gewalt/Angst/Sex/Drogen/Glücksspiel/
  Schimpfwörter alles **nein**, Nutzer interagieren nicht, **Digitale Käufe: ja**.
  Erwartet: PEGI 3 / USK 0.
- Zielgruppe: **13 und älter** (sonst Googles Familienprogramm mit strengeren
  Werbe-Regeln).
- Zugriff für Prüfer: alles ohne Anmeldung.

## Was noch nicht drin ist (bewusst)

- **iPad**: nur iPhone. Für iPad bräuchte es eigene Screenshots (2048×2732).
- **Konten, Bestenliste, Tages-Herausforderung**: Ideen für später. Kommt etwas
  davon, müssen Datenschutzerklärung, beide Formulare und Store-Texte mit.
