"""Erzeugt public/datenschutz.html und public/impressum.html.

Aufruf:  python3 scripts/rechtstexte.py   (bzw. npm run rechtstexte)

Uebernommen aus LoonPop (scripts/rechtstexte.py, 14.12.2026): dieselben
Betreiberdaten, dasselbe Impressum. Die Datenschutzerklaerung ist auf
Gate Glide angepasst (Level-Fortschritt, Sterne, Video für Hammer/Tipp,
Browser-Version ueber GitHub Pages statt Cloudflare).

Eigene, statische Seiten statt einer Seite in der App: Beide Stores verlangen
eine Datenschutz-URL, die OHNE App erreichbar ist. Dieselben Dateien liegen im
App-Paket, die Einstellungen verlinken sie also auch offline.

⚠ Entwurf nach bestem Wissen, keine Rechtsberatung. Kommt eine
Datenverarbeitung dazu (Konten, Bestenliste), MUSS die Datenschutzerklaerung
mit, sonst stimmt sie nicht mehr, und die Store-Angaben zum Datenschutz auch nicht.
"""
from html import escape
from pathlib import Path

BETREIBER = {
    'name': 'Josef Gallab (Einzelunternehmen)',
    'adresse': 'Oberhofenweg 21b',
    'ort': '6380 St. Johann in Tirol, Österreich',
    # Dieselbe Adresse wie in LoonPop und Anigosha. Aendern? Hier und in docs/store.md.
    'mail': 'anigosha@wellbooked.at',
}
STAND = '14.12.2026'

B = BETREIBER
BETR_DE = f"{B['name']}<br>{B['adresse']}<br>{B['ort']}<br>E-Mail: <a href=\"mailto:{B['mail']}\">{B['mail']}</a>"
BETR_EN = BETR_DE.replace('E-Mail:', 'Email:').replace('Österreich', 'Austria')

DATENSCHUTZ = {
 'de': ('Datenschutzerklärung', [
  ('Kurz gesagt', 'Gate Glide hat kein Konto, und dein Spielstand bleibt auf deinem Gerät. In der App für iPhone und Android zeigen wir Werbung von Google AdMob. Personalisiert ist sie nur, wenn du zustimmst. Mit einem einmaligen Kauf entfernst du die Werbung. Den Kauf wickeln Apple bzw. Google ab, RevenueCat verwaltet ihn für uns. Spielen kannst du auch ohne Internetverbindung; für Werbung und Kauf verbindet sich die App mit den genannten Diensten.'),
  ('Verantwortlich', BETR_DE),
  ('Was auf deinem Gerät gespeichert wird', 'Damit beim nächsten Start alles wieder da ist, speichert Gate Glide im lokalen Speicher deines Geräts: welches Level du erreicht hast, deine Sterne je Level, deine Hämmer und Tipps, welche Erklärungen du schon gesehen hast, und deine Einstellungen (Ton, Vibration, Zeitlimit, Aussehen, Sprache). Diese Daten verlassen dein Gerät nicht, wir haben keinen Zugriff darauf. Du löschst sie, indem du die App deinstallierst oder ihre Daten in den Einstellungen deines Geräts löschst.'),
  ('Werbung (Google AdMob)', 'In der App zeigen wir Anzeigen über Google AdMob (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland). Dafür verarbeitet Google Geräte- und Nutzungsdaten, etwa die Werbe-ID deines Geräts (IDFA bzw. Android-Werbe-ID), die IP-Adresse, Gerätetyp und Betriebssystem sowie Interaktionen mit Anzeigen, um Anzeigen auszuliefern, ihre Häufigkeit zu begrenzen, Betrug zu verhindern und die Leistung zu messen. Neben einem Banner auf der Startseite und der Level-Übersicht und gelegentlichen Vollbild-Anzeigen zwischen den Leveln kannst du freiwillig ein Video ansehen, um einen zusätzlichen Hammer oder Tipp zu bekommen; dafür gilt dasselbe. Beim ersten Start fragen wir dich im Europäischen Wirtschaftsraum, in Großbritannien und der Schweiz mit dem Einwilligungsdialog von Google (UMP), ob du personalisierter Werbung zustimmst. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 165 Abs. 3 TKG 2021). Ohne Einwilligung siehst du nur nicht personalisierte Werbung. Deine Wahl änderst du jederzeit in den Einstellungen unter „Werbe-Einstellungen“. Auf dem iPhone fragt zusätzlich iOS, ob Gate Glide dein Verhalten über Apps anderer Firmen hinweg verfolgen darf (App Tracking Transparency). Lehnst du ab, erhält Google keine IDFA. Google kann Daten in die USA übermitteln und ist nach dem EU-US Data Privacy Framework zertifiziert. Mehr: policies.google.com/privacy.'),
  ('Werbung entfernen (In-App-Kauf)', 'Kaufst du „Werbung entfernen“, wickeln Apple (App Store) bzw. Google (Google Play) die Zahlung ab. Wir erhalten keine Zahlungsdaten. Damit die App weiß, dass du gekauft hast, und den Kauf nach einer Neuinstallation wiederherstellen kann, nutzen wir RevenueCat (RevenueCat, Inc., USA) als Auftragsverarbeiter. RevenueCat erhält eine zufällige App-Kennung ohne Namen oder E-Mail-Adresse sowie den Kaufbeleg des Stores. Rechtsgrundlage ist die Erfüllung des Kaufvertrags (Art. 6 Abs. 1 lit. b DSGVO). Die Übermittlung in die USA stützt sich auf Standardvertragsklauseln. Ohne Kauf werden keine Daten an RevenueCat übertragen, außer der zufälligen Kennung beim Start, mit der geprüft wird, ob ein Kauf besteht.'),
  ('Bewertung im Store', 'Nach einigen geschafften Leveln bittet die App gelegentlich über die Bewertungsfunktion von Apple bzw. Google um eine Bewertung. Den Dialog zeigt das Betriebssystem. Ob und wie du bewertest, erfahren wir nicht; wir übermitteln dabei keine Daten. Es gelten die Datenschutzbestimmungen von Apple bzw. Google. Die App merkt sich nur auf deinem Gerät, wann sie zuletzt gefragt hat.'),
  ('Browser-Version', 'Spielst du Gate Glide im Browser, gibt es weder Werbung noch Käufe. Die Seite wird über GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA) ausgeliefert. Dabei verarbeitet GitHub technisch notwendige Verbindungsdaten wie die IP-Adresse, um die Seite auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren Betrieb (Art. 6 Abs. 1 lit. f DSGVO). GitHub ist nach dem EU-US Data Privacy Framework zertifiziert. Damit das Spiel auch offline läuft, legt dein Browser eine Kopie der Spieldateien auf deinem Gerät ab. Wir selbst werten keine Daten aus.'),
  ('Kinder', 'Gate Glide richtet sich an Spielerinnen und Spieler ab 13 Jahren. Personalisierte Werbung zeigen wir nur mit Einwilligung.'),
  ('Deine Rechte', 'Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO) sowie das Recht, eine Einwilligung jederzeit mit Wirkung für die Zukunft zu widerrufen. Wir selbst speichern keine Daten über dich. Fragen beantworten wir gern per E-Mail. Du kannst dich außerdem bei der Österreichischen Datenschutzbehörde beschweren (dsb.gv.at).'),
  ('Änderungen', 'Kommt eine neue Funktion dazu, die Daten verarbeitet, passen wir diese Erklärung vorher an.'),
 ]),
 'en': ('Privacy Policy', [
  ('In short', 'Gate Glide has no account, and your progress stays on your device. In the iPhone and Android app we show ads from Google AdMob, personalised only if you agree. A one-time purchase removes the ads. Apple or Google handle the purchase, and RevenueCat manages it for us. You can play without an internet connection; for ads and purchases the app connects to the services named below.'),
  ('Controller', BETR_EN),
  ('What is stored on your device', 'So that everything is still there next time, Gate Glide stores in your device’s local storage: which level you have reached, your stars per level, your hammers and hints, which explanations you have already seen, and your settings (sound, vibration, time limit, theme, language). This data never leaves your device and we have no access to it. You can delete it by uninstalling the app or clearing its data in your device settings.'),
  ('Advertising (Google AdMob)', 'In the app we show ads via Google AdMob (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland). For this, Google processes device and usage data such as your device’s advertising ID (IDFA or Android advertising ID), IP address, device type and operating system, and interactions with ads, in order to serve ads, limit their frequency, prevent fraud and measure performance. Besides a banner on the start screen and the level overview and occasional full-screen ads between levels, you can voluntarily watch a video to get an extra hammer or hint; the same applies to it. On first launch in the European Economic Area, the UK and Switzerland, Google’s consent dialog (UMP) asks whether you agree to personalised ads. The legal basis is your consent (Art. 6(1)(a) GDPR). Without consent you only see non-personalised ads. You can change your choice at any time in the settings under “Ad settings”. On iPhone, iOS additionally asks whether Gate Glide may track your activity across other companies’ apps (App Tracking Transparency). If you decline, Google does not receive the IDFA. Google may transfer data to the USA and is certified under the EU-US Data Privacy Framework. More: policies.google.com/privacy.'),
  ('Remove ads (in-app purchase)', 'If you buy “Remove ads”, Apple (App Store) or Google (Google Play) handle the payment. We do not receive any payment data. So that the app knows you have purchased and can restore the purchase after reinstalling, we use RevenueCat (RevenueCat, Inc., USA) as a processor. RevenueCat receives a random app identifier without name or email address and the store’s purchase receipt. The legal basis is the performance of the purchase contract (Art. 6(1)(b) GDPR). Transfers to the USA rely on standard contractual clauses. Without a purchase, no data is sent to RevenueCat except the random identifier at launch, used to check whether a purchase exists.'),
  ('Store rating', 'After a few solved levels, the app occasionally asks for a rating using Apple’s or Google’s rating feature. The dialog is shown by the operating system. We do not learn whether or how you rate, and we send no data. Apple’s or Google’s privacy policies apply. The app only remembers on your device when it last asked.'),
  ('Browser version', 'If you play Gate Glide in a web browser, there are no ads and no purchases. The page is delivered via GitHub Pages (GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA). GitHub processes technically necessary connection data such as your IP address to deliver the page and protect it from attacks. The legal basis is our legitimate interest in secure operation (Art. 6(1)(f) GDPR). GitHub is certified under the EU-US Data Privacy Framework. So that the game also works offline, your browser keeps a copy of the game files on your device. We do not analyse any data ourselves.'),
  ('Children', 'Gate Glide is intended for players aged 13 and over. We only show personalised ads with consent.'),
  ('Your rights', 'You have the right to access, rectification, erasure, restriction of processing, data portability and objection (Art. 15–21 GDPR), and the right to withdraw consent at any time with effect for the future. We do not store any data about you ourselves. We are happy to answer questions by email. You can also lodge a complaint with the Austrian Data Protection Authority (dsb.gv.at).'),
  ('Changes', 'If a new feature that processes data is added, we will update this policy beforehand.'),
 ]),
}

IMPRESSUM = {
 'de': ('Impressum', [
  ('Angaben gemäß § 5 ECG und § 25 MedienG', BETR_DE),
  ('Unternehmensgegenstand', 'Entwicklung und Betrieb von Software und mobilen Anwendungen.'),
  ('Gewerbe und berufsrechtliche Angaben', 'Freies Gewerbe: „Dienstleistungen in der automatischen Datenverarbeitung und Informationstechnik“<br>GISA-Zahl: 39801937<br>Mitglied der Wirtschaftskammer Tirol (Bezirksstelle Kitzbühel)<br>Aufsichts- und Gewerbebehörde: Bezirkshauptmannschaft Kitzbühel<br>Anwendbare Rechtsvorschrift: Gewerbeordnung (GewO), abrufbar unter ris.bka.gv.at<br>Umsatzsteuer: Kleinunternehmer gemäß § 6 Abs. 1 Z 27 UStG'),
  ('Anwendbares Recht', 'Es gilt österreichisches Recht.'),
  ('Verbraucherstreitbeilegung', 'Wir sind weder verpflichtet noch bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.'),
 ]),
 'en': ('Legal notice', [
  ('Information pursuant to § 5 ECG and § 25 MedienG (Austria)', BETR_EN),
  ('Business purpose', 'Development and operation of software and mobile applications.'),
  ('Trade information', 'Trade licence: “Services in automatic data processing and information technology”<br>GISA number: 39801937<br>Member of the Tyrolean Chamber of Commerce (Kitzbühel district office)<br>Supervisory authority: Bezirkshauptmannschaft Kitzbühel<br>Applicable law: Austrian Trade Regulation Act (GewO), available at ris.bka.gv.at<br>VAT: small business exemption pursuant to § 6(1)(27) UStG'),
  ('Applicable law', 'Austrian law applies.'),
  ('Consumer dispute resolution', 'We are neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board.'),
 ]),
}

SEITE = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="./icons/icon-192.png">
<title>Gate Glide · {titel}</title>
<style>
  :root {{ color-scheme: light dark; --grund: #f4f8fc; --text: #13203f; --leise: #5a6787; --karte: #fff; --akzent: #2f5cb4; }}
  @media (prefers-color-scheme: dark) {{ :root {{ --grund: #070a1f; --text: #f3f5ff; --leise: #a9b3e0; --karte: #121842; --akzent: #8fd3ff; }} }}
  body {{ margin: 0; background: var(--grund); color: var(--text); font: 16px/1.6 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }}
  main {{ max-width: 680px; margin: 0 auto; padding: 32px 16px 64px; }}
  nav {{ display: flex; gap: 12px; flex-wrap: wrap; font-size: 14px; margin-bottom: 24px; }}
  a {{ color: var(--akzent); }}
  section {{ background: var(--karte); border-radius: 16px; padding: 8px 20px 16px; margin-bottom: 24px; }}
  h1 {{ font-size: 26px; margin: 16px 0 4px; }}
  h2 {{ font-size: 17px; margin: 20px 0 4px; }}
  p {{ margin: 0; }}
  .stand {{ color: var(--leise); font-size: 14px; }}
</style>
</head>
<body><main>
<nav><a href="./">← Gate Glide</a><a href="#de">Deutsch</a><a href="#en">English</a><a href="{andere_url}">{andere}</a></nav>
{inhalt}
</main></body>
</html>
"""


def seite(texte: dict, datei: str, andere: tuple[str, str]) -> None:
    teile = []
    for code, (titel, abschnitte) in texte.items():
        stand = ('Stand' if code == 'de' else 'Last updated') + ': ' + STAND
        koerper = ''.join(f'<h2>{escape(k)}</h2><p>{v}</p>' for k, v in abschnitte)
        teile.append(f'<section id="{code}" lang="{code}"><h1>{escape(titel)}</h1>'
                     f'<p class="stand">{stand}</p>{koerper}</section>')
    titel = texte['de'][0] + ' / ' + texte['en'][0]
    Path('public', datei).write_text(SEITE.format(titel=titel, inhalt='\n'.join(teile),
                                                  andere_url=andere[0], andere=andere[1]))


seite(DATENSCHUTZ, 'datenschutz.html', ('impressum.html', 'Impressum / Legal notice'))
seite(IMPRESSUM, 'impressum.html', ('datenschutz.html', 'Datenschutz / Privacy'))
print('public/datenschutz.html, public/impressum.html')
