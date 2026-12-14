// Wann eine Vollbild-Anzeige kommen darf. Uebernommen aus LoonPop (dort seit 1.1
// im Store), dort zaehlt das Spielende, hier ein geschafftes Level.
//
// Reine Logik ohne Capacitor, damit sie testbar ist (werbetakt.test.ts).
// Werbung kommt nur nach jeder dritten Partie und fruehestens 90 Sekunden nach
// der letzten. Eine Anzeige nach jeder Partie wuerde das schnelle „Nochmal“
// bestrafen.
//
// ⚠ Gezeigt wird erst, wenn man „Nochmal“ oder „Menue“ tippt, nie im Moment des
// Spielendes: Der Moment und das Ende-Fenster gehoeren dem Spieler.

export const JEDER_WIEVIELTE = 3;
export const MINDESTABSTAND_MS = 90_000;

export type Takt = {
  /** Wie viele Partien seit dem Start zu Ende gingen. */
  partien: number;
  /** Steht eine Anzeige an (beim naechsten Tippen auf Nochmal/Menue)? */
  faellig: boolean;
  /** Wann die letzte Anzeige lief (ms), 0 = noch keine. */
  zuletzt: number;
};

export const neuerTakt = (): Takt => ({ partien: 0, faellig: false, zuletzt: 0 });

/** Eine Partie ist zu Ende: zaehlen und merken, ob danach eine Anzeige ansteht. */
export function partieZuEnde(t: Takt, jetzt: number): Takt {
  const partien = t.partien + 1;
  const wieder = t.zuletzt === 0 || jetzt - t.zuletzt >= MINDESTABSTAND_MS;
  return { ...t, partien, faellig: t.faellig || (partien % JEDER_WIEVIELTE === 0 && wieder) };
}

/**
 * Der Spieler verlaesst das Ende-Fenster. Gibt zurueck, ob JETZT eine Anzeige
 * laufen soll; die Faelligkeit ist danach verbraucht, ob gezeigt oder nicht.
 */
export function weiter(t: Takt, jetzt: number, werbefrei: boolean): { takt: Takt; zeigen: boolean } {
  if (!t.faellig) return { takt: t, zeigen: false };
  if (werbefrei) return { takt: { ...t, faellig: false }, zeigen: false };
  return { takt: { ...t, faellig: false, zuletzt: jetzt }, zeigen: true };
}

/**
 * Der Spieler hat freiwillig ein Video angesehen (Platz schaffen).
 * Eine faellige Vollbild-Anzeige entfaellt, und der Mindestabstand laeuft neu
 * an: Gleich nach einem Video noch eine Anzeige waere eine Strafe dafuer,
 * dass man eins geschaut hat.
 */
export function videoGesehen(t: Takt, jetzt: number): Takt {
  return { ...t, faellig: false, zuletzt: jetzt };
}
