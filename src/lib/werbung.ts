// Werbung ueber AdMob. Uebernommen aus LoonPop src/lib/werbung.ts (dort seit 1.1
// im Store, Vorlage war Anigosha).
//
// Zwei Formate, beide nie im laufenden Spiel. KEIN Banner (Wunsch des Users, 16.12.2026):
//   • Vollbild-Anzeige nach jeder dritten Partie, beim Tippen auf
//     „Nochmal“/„Menue“ (Regel in werbetakt.ts).
//   • Freiwilliges Video „+1 Hammer oder Tipp“, wenn Hammer oder Tipp leer sind.
//     Bleibt auch nach dem Kauf „Werbung entfernen“, weil es nur auf Wunsch laeuft.
//
// Echte Bloecke seit 16.12.2026 (MIT_TESTANZEIGEN = false). Zum Ausprobieren das
// eigene Handy in AdMob als TESTGERAET eintragen, dann kommen dort nur Testanzeigen.
// Die eigenen Live-Anzeigen niemals ansehen oder anklicken:
// Google wertet das als Betrug und sperrt im Zweifel das ganze Konto
// (pub-8860791993288062), an dem auch Anigosha, LoonPop, MyPeak und WELLbooked haengen.
//
// ⚠ iOS: Die Tracking-Abfrage (ATT) kommt NATIV aus dem AppDelegate, nie ueber
// das Plugin. Anigosha wurde am 12.08.2026 deswegen abgelehnt (Richtlinie 2.1):
// Der Plugin-Aufruf laeuft im Hintergrund, und iOS zeigt dort nichts. Hier
// wird nur auf die Antwort gewartet, weil Google sie VOR dem SDK-Start will.
//
// Im Browser (Testversion) passiert nichts: Das Plugin wird gar nicht geladen.

import { Capacitor } from '@capacitor/core';

import { partieZuEnde, neuerTakt, videoGesehen, weiter, type Takt } from './werbetakt.ts';

export const MIT_TESTANZEIGEN = false;

// Offizielle Test-Anzeigenbloecke von Google (oeffentlich dokumentiert).
const TEST = {
  ios: {
    vollbild: 'ca-app-pub-3940256099942544/4411468910',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
  android: {
    vollbild: 'ca-app-pub-3940256099942544/1033173712',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
};

// Die echten Bloecke traegt Claude ein, sobald sie in AdMob angelegt sind
// (docs/store.md). Leer = dieser Block fehlt noch.
// AdMob-Apps „Gate Glide Puzzle“ (16.12.2026): iOS ca-app-pub-8860791993288062~4678605743,
// Android ca-app-pub-8860791993288062~1533713441.
export const LIVE = {
  ios: { vollbild: 'ca-app-pub-8860791993288062/4570794534', rewarded: 'ca-app-pub-8860791993288062/4566925109' },
  android: { vollbild: 'ca-app-pub-8860791993288062/3968305092', rewarded: 'ca-app-pub-8860791993288062/9029060081' },
};

const nativ = Capacitor.isNativePlatform();

function bloecke() {
  const p = Capacitor.getPlatform() === 'ios' ? 'ios' : 'android';
  return (MIT_TESTANZEIGEN ? TEST : LIVE)[p];
}
/** Ohne Block (leere ID) gibt es dieses Format einfach nicht. */
const hat = (art: 'vollbild' | 'rewarded') => bloecke()[art] !== '';

type AdMobPlugin = typeof import('@capacitor-community/admob')['AdMob'];
/**
 * ⚠ Das Plugin nur in dieser Huelle weiterreichen, nie aus einer async-Funktion
 * zurueckgeben oder direkt `await`en. Capacitor-Plugins sind Proxys, deren
 * `.then` nie aufloest (Anigosha, „Kauf haengt“, Build 1–10).
 */
let zugang: { AdMob: AdMobPlugin } | null = null;
let bereit = false;
let werbefrei = false;
let initLauf: Promise<void> | null = null;
let datenschutzOptionen: string | null = null;
let takt: Takt = neuerTakt();

export function setzeWerbefrei(frei: boolean) {
  werbefrei = frei;
}

async function warteAufTrackingAntwort(AdMob: AdMobPlugin) {
  if (Capacitor.getPlatform() !== 'ios') return;
  // Hoechstens ~6 s: Eine haengende Abfrage darf die Werbung nicht blockieren.
  for (let i = 0; i < 20; i += 1) {
    try {
      const { status } = await AdMob.trackingAuthorizationStatus();
      if (status !== 'notDetermined') return;
    } catch {
      return;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}

export function starteWerbung(): Promise<void> {
  if (!nativ) return Promise.resolve();
  initLauf ??= (async () => {
    try {
      const { AdMob } = await import('@capacitor-community/admob');
      zugang = { AdMob };
      await warteAufTrackingAntwort(AdMob);
      await AdMob.initialize({ initializeForTesting: MIT_TESTANZEIGEN });
      // DSGVO-Einwilligung (UMP). ⚠ Der Dialog erscheint nur, wenn in AdMob
      // unter „Datenschutz & Mitteilungen“ eine Nachricht VEROEFFENTLICHT ist.
      try {
        const info = await AdMob.requestConsentInfo();
        datenschutzOptionen = info.privacyOptionsRequirementStatus ?? null;
        if (info.isConsentFormAvailable && info.status === 'REQUIRED') await AdMob.showConsentForm();
      } catch (e) {
        console.warn('Einwilligung fehlgeschlagen:', e);
      }
      bereit = true;
    } catch (e) {
      console.warn('AdMob-Start fehlgeschlagen:', e);
    }
  })();
  return initLauf;
}

/** Eine Partie ist zu Ende. */
export function partieGezaehlt() {
  takt = partieZuEnde(takt, Date.now());
}

/**
 * Der Spieler tippt im Ende-Fenster weiter. Zeigt bei Bedarf eine Vollbild-
 * Anzeige und gibt SOFORT zurueck, ob eine kommt (die Anzeige selbst laeuft
 * im Hintergrund). Die Bewertungsbitte richtet sich danach (bewertung.ts).
 */
export function vielleichtVollbild(): boolean {
  const r = weiter(takt, Date.now(), werbefrei || !bereit);
  takt = r.takt;
  if (!r.zeigen || !zugang || !hat('vollbild')) return false;
  const { AdMob } = zugang;
  void (async () => {
    try {
      await AdMob.prepareInterstitial({ adId: bloecke().vollbild });
      await AdMob.showInterstitial();
    } catch (e) {
      console.warn('Vollbild-Anzeige fehlgeschlagen:', e);
    }
  })();
  return true;
}

// --- Video „+1 Hammer oder Tipp“ ---------------------------------------------------

export type VideoErgebnis = 'earned' | 'aborted' | 'unavailable';

/** Notbremse, falls das Video haengt oder offen bleibt. */
const VIDEO_NOTBREMSE_MS = 180_000;
/** Belohnung ist sicher, „Dismissed“ kommt aber nicht: nicht ewig warten. */
const NACH_BELOHNUNG_MS = 15_000;
/** Kurze Nachfrist nach dem Schliessen fuer ein spaetes „Rewarded“. */
const NACH_SCHLIESSEN_MS = 400;

let videoLaeuft = false;

/**
 * Gibt es das Video ueberhaupt? Nur in der App, und nur mit einer
 * Anzeigen-ID. ⚠ Mit „Werbung entfernen“ bleibt es verfuegbar: Es laeuft nur,
 * wenn der Spieler es will.
 */
export function videoMoeglich(): boolean {
  return nativ && hat('rewarded');
}

/**
 * Zeigt das Video und wartet, bis es vorbei ist.
 *
 * ⚠ `showRewardVideoAd()` loest im Plugin NUR auf, wenn die Belohnung verdient
 * ist (iOS `userDidEarnRewardHandler`, Android `onUserEarnedReward`). Bricht
 * der Spieler ab, kommt nie eine Antwort — ein blankes `await` haengt fuer
 * immer (Mahjong Royale, 31.07.2026; LoonPop uebernommen). Deshalb hoeren wir zusaetzlich auf
 * Showed/Dismissed/FailedToShow und begrenzen hart auf Zeit. Eine zweite
 * gleichzeitige Anfrage (Doppeltipp) wird verworfen.
 */
export async function zeigeBelohnungsvideo(): Promise<VideoErgebnis> {
  if (!videoMoeglich()) return 'unavailable';
  if (videoLaeuft) return 'unavailable';
  videoLaeuft = true;
  const griffe: Array<{ remove: () => Promise<void> }> = [];
  let verdient = false;
  let gezeigt = false;
  let fertig!: () => void;
  const vorbei = new Promise<void>((r) => { fertig = r; });
  let uhr = setTimeout(() => fertig(), VIDEO_NOTBREMSE_MS);
  const neuStellen = (ms: number) => { clearTimeout(uhr); uhr = setTimeout(() => fertig(), ms); };

  try {
    await starteWerbung();
    if (!bereit || !zugang) return 'unavailable';
    const { AdMob } = zugang;
    const { RewardAdPluginEvents } = await import('@capacitor-community/admob');
    griffe.push(await AdMob.addListener(RewardAdPluginEvents.Showed, () => { gezeigt = true; }));
    griffe.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => {
      verdient = true;
      neuStellen(NACH_BELOHNUNG_MS);
    }));
    griffe.push(await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => neuStellen(NACH_SCHLIESSEN_MS)));
    griffe.push(await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => fertig()));

    try {
      await AdMob.prepareRewardVideoAd({ adId: bloecke().rewarded });
    } catch (e) {
      console.warn('Video konnte nicht geladen werden:', e);
      return 'unavailable';
    }
    // Bewusst ohne await (siehe oben): Die Promise kann ewig offen bleiben.
    AdMob.showRewardVideoAd()
      .then(() => { verdient = true; neuStellen(NACH_BELOHNUNG_MS); })
      .catch((e: unknown) => { console.warn('Video fehlgeschlagen:', e); fertig(); });

    await vorbei;
    if (verdient) takt = videoGesehen(takt, Date.now());
    return verdient ? 'earned' : gezeigt ? 'aborted' : 'unavailable';
  } catch (e) {
    console.warn('Video fehlgeschlagen:', e);
    return 'unavailable';
  } finally {
    videoLaeuft = false;
    clearTimeout(uhr);
    for (const g of griffe) {
      try { await g.remove(); } catch { /* schon weg */ }
    }
  }
}

/** Gibt es fuer dieses Land ein Formular, um die Einwilligung zu aendern (EWR, UK)? */
export async function einwilligungAenderbar(): Promise<boolean> {
  if (initLauf) await initLauf;
  return bereit && datenschutzOptionen === 'REQUIRED';
}

export async function einwilligungAendern() {
  if (!zugang) return;
  try {
    await zugang.AdMob.showPrivacyOptionsForm();
  } catch (e) {
    console.warn('Datenschutz-Optionen fehlgeschlagen:', e);
  }
}
