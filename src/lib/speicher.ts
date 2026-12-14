// Lokaler Speicher mit Praefix „gg_“. ⚠ Immer in try/catch: Im privaten Modus
// mancher Browser wirft schon der Zugriff, und das Spiel muss trotzdem laufen.
export function lies<T>(k: string, d: T): T {
  try { const v = localStorage.getItem('gg_' + k); return v === null ? d : (JSON.parse(v) as T); } catch { return d; }
}
export function schreib(k: string, v: unknown): void {
  try { localStorage.setItem('gg_' + k, JSON.stringify(v)); } catch { /* ohne Speicher weiter */ }
}
