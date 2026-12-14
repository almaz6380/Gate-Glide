// Alle Texte laufen hierueber, nie fest im Code (Regel wie in den anderen Apps).
// Bewusst ohne i18next: flache JSON-Dateien und eine kleine t()-Funktion reichen.
// Neue Sprache: JSON in locales/ anlegen, hier und in src/lib/sprache.ts eintragen.
// src/lib/sprache.test.ts prueft, dass jede Datei alle Schluessel hat.
import { istRtl, RUECKFALL, waehleSprache } from '../lib/sprache.ts';
import { lies, schreib } from '../lib/speicher.ts';
import de from './locales/de.json';
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import it from './locales/it.json';
import pt from './locales/pt.json';
import tr from './locales/tr.json';
import pl from './locales/pl.json';
import ru from './locales/ru.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import zh from './locales/zh.json';
import ar from './locales/ar.json';

type Texte = Record<string, string>;
const ALLE: Record<string, Texte> = { de, en, es, fr, it, pt, tr, pl, ru, ja, ko, zh, ar };

let code = waehleSprache(lies<string | null>('sprache', null), typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : []);
const hoerer = new Set<() => void>();

function seiteAnpassen() {
  document.documentElement.lang = code;
  document.documentElement.dir = istRtl(code) ? 'rtl' : 'ltr';
}
seiteAnpassen();

export function sprache(): string { return code; }
export function setzeSprache(neu: string) {
  if (!ALLE[neu]) return;
  code = neu; schreib('sprache', neu); seiteAnpassen();
  hoerer.forEach((f) => f());
}
export function beiSprachwechsel(f: () => void) { hoerer.add(f); }

export function t(k: string, werte: Record<string, string | number> = {}): string {
  const roh = ALLE[code]?.[k] ?? ALLE[RUECKFALL][k] ?? k;
  return roh.replace(/\{\{(\w+)\}\}/g, (_, n: string) => String(werte[n] ?? ''));
}

/** Zahlen im Format der Sprache (1.234 bzw. 1,234). */
export function zahl(n: number): string {
  try { return n.toLocaleString(code + '-u-nu-latn'); } catch { return String(n); }
}
