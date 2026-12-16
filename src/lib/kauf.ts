// „Werbung entfernen“ direkt ueber Apple (StoreKit) und Google (Play Billing),
// ohne Vermittler-Dienst. Plugin: @capgo/native-purchases.
//
// Gate Glide hat kein Konto und keinen Server. Der Kauf haengt am Store-Konto
// des Handys: Beim Start fragt die App den Store, ob er schon gekauft ist, und
// nach einer Neuinstallation holt „Kaeufe wiederherstellen“ ihn zurueck (Apple
// verlangt den Knopf, 3.1.1). Zusaetzlich merkt sich das Handy den Kauf, damit
// die App auch ohne Netz werbefrei startet.
//
// Im Browser gibt es keinen Store, also auch keinen Kauf-Knopf.

import { Capacitor } from '@capacitor/core';

import { setzeWerbefrei } from './werbung.ts';

/** Kennung des Produkts in beiden Stores (einmaliger Kauf, nicht verbrauchbar). */
export const PRODUKT_ID = 'gateglide_no_ads';
const MERKER = 'gg_werbefrei';

export type KaufGrund = 'abgebrochen' | 'kein_angebot' | 'fehler';
export type KaufErgebnis = { ok: true; werbefrei: boolean } | { ok: false; grund: KaufGrund };

/**
 * `?kaufvorschau` zeigt die Kauf-Karte auch im Browser, mit festem Preis und
 * ohne Funktion. Nur fuer das Pruefungsbild, das Apple zum Kauf verlangt.
 * Spieler sehen diese Adresse nie.
 */
const VORSCHAU = typeof location !== 'undefined' && new URLSearchParams(location.search).has('kaufvorschau');

export function kaufMoeglich(): boolean {
  return VORSCHAU || Capacitor.isNativePlatform();
}

type Plugin = typeof import('@capgo/native-purchases')['NativePurchases'];
/**
 * ⚠ Das Plugin ist ein Capacitor-Proxy: Auch `.then` wird zum Plugin-Aufruf,
 * der nie antwortet. Aus einer async-Funktion zurueckgegeben oder `await`et,
 * haengt die Promise fuer immer (so war es bei Anigosha „Kauf haengt auf iOS“).
 * Deshalb nur in dieser Huelle weiterreichen.
 */
type Zugang = { np: Plugin; INAPP: string };
let laden: Promise<Zugang> | null = null;

function zugang(): Promise<Zugang> | null {
  if (!Capacitor.isNativePlatform()) return null;
  laden ??= import('@capgo/native-purchases')
    .then((m) => ({ np: m.NativePurchases, INAPP: m.PURCHASE_TYPE.INAPP }))
    .catch((e) => {
      laden = null;
      throw e;
    });
  return laden;
}

function merken(frei: boolean) {
  setzeWerbefrei(frei);
  try {
    if (frei) localStorage.setItem(MERKER, '1');
    else localStorage.removeItem(MERKER);
  } catch {
    /* Speicher gesperrt: dann eben nur fuer diese Sitzung */
  }
}

function gemerkt(): boolean {
  try {
    return localStorage.getItem(MERKER) === '1';
  } catch {
    return false;
  }
}

type Kauf = { productIdentifier?: string; purchaseState?: string };
/** Android meldet „1“ fuer bezahlt („2“ = wartet noch auf Bezahlung). iOS kennt das Feld nicht. */
const gueltig = (k: Kauf) =>
  k?.productIdentifier === PRODUKT_ID && (k.purchaseState === undefined || k.purchaseState === '1');

async function imStore(z: Zugang): Promise<boolean> {
  const { purchases } = await z.np.getPurchases({ productType: z.INAPP as never, onlyCurrentEntitlements: true });
  return (purchases ?? []).some(gueltig);
}

/** Beim Start: Ist dieses Handy schon werbefrei? Wirft nie. */
export async function werbefreiPruefen(): Promise<boolean> {
  const vorher = gemerkt();
  if (vorher) setzeWerbefrei(true);
  try {
    const z = await zugang();
    if (!z) return vorher;
    // Der Store hat das letzte Wort (z. B. nach einer Rueckerstattung).
    // Offline oder bei Store-Fehler gilt der Merker.
    const frei = await imStore(z);
    merken(frei);
    return frei;
  } catch {
    return vorher;
  }
}

/** Preis in der Waehrung des Spielers fuer die Beschriftung, z. B. „2,99 €“. */
export async function preisHolen(): Promise<string | null> {
  if (VORSCHAU) return '2,99 €';
  try {
    const z = await zugang();
    if (!z) return null;
    const { products } = await z.np.getProducts({ productIdentifiers: [PRODUKT_ID], productType: z.INAPP as never });
    return products?.[0]?.priceString ?? null;
  } catch {
    return null;
  }
}

export async function werbungEntfernen(): Promise<KaufErgebnis> {
  try {
    const z = await zugang();
    if (!z) return { ok: false, grund: 'fehler' };
    const { products } = await z.np.getProducts({ productIdentifiers: [PRODUKT_ID], productType: z.INAPP as never });
    if (!products?.length) return { ok: false, grund: 'kein_angebot' };
    const k = await z.np.purchaseProduct({ productIdentifier: PRODUKT_ID, productType: z.INAPP as never, quantity: 1 });
    const frei = gueltig(k as Kauf);
    if (frei) merken(true);
    return { ok: true, werbefrei: frei };
  } catch (e) {
    const f = e as { code?: string; message?: string };
    const text = `${f?.code ?? ''} ${f?.message ?? ''}`.toLowerCase();
    if (text.includes('cancel')) return { ok: false, grund: 'abgebrochen' };
    return { ok: false, grund: 'fehler' };
  }
}

export async function kaeufeWiederherstellen(): Promise<KaufErgebnis> {
  try {
    const z = await zugang();
    if (!z) return { ok: false, grund: 'fehler' };
    await z.np.restorePurchases();
    const frei = await imStore(z);
    merken(frei);
    return { ok: true, werbefrei: frei };
  } catch {
    return { ok: false, grund: 'fehler' };
  }
}
