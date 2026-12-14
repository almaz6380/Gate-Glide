// Prüft die 500 festen Level (levels-500.json, Kopie aus brainstorm/farbtor): jedes lösbar, Lösung gültig, Stichproben wiederholbar,
// Schwierigkeit steigt je Kapitel. Läuft mit npm test
import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { entpacke, packe, erzeugeLevel, loese, wende, fertig, belegung, erreichbar, torFuer, gesperrt, ANZAHL, KAPITEL } from "./levels.js";
const liste = JSON.parse(readFileSync(new URL("./levels-500.json", import.meta.url)));
const kurve = JSON.parse(readFileSync(new URL("./kurve.json", import.meta.url)));
test("500 feste Level: lösbar, verschieden, wiederholbar, Kapitel steigen an", () => {
let fehler = 0;
const melde = t => { console.log("FAIL " + t); fehler++; };
if (liste.length !== ANZAHL) melde(`${liste.length} statt ${ANZAHL} Level`);
const gesehen = new Set();
liste.forEach((d, j) => {
  const nr = j + 1, l = entpacke(nr, d), s = JSON.stringify(d.slice(3));
  if (gesehen.has(s)) melde(`Level ${nr} doppelt`); gesehen.add(s);
  if (JSON.stringify(packe(l)) !== JSON.stringify(d)) melde(`Level ${nr}: packen/entpacken uneinheitlich`);
  const z = loese(l, 40000);
  if (!z) return melde(`Level ${nr}: unlösbar`);
  let st = l, ok = true;
  for (const m of z) {
    const bel = belegung(st);
    if (gesperrt(st, m.i) || !erreichbar(st, bel, m.i).some(([x, y]) => x === m.x && y === m.y)) ok = false;
    if (m.raus !== undefined && torFuer(st, bel, m.i, m.x, m.y) !== m.raus) ok = false;
    st = wende(st, m);
  }
  if (!ok || !fertig(st)) melde(`Level ${nr}: Lösung ungültig`);
});
if (!entpacke(8, liste[7]).bloecke.some(k => k.eis)) melde("Level 8 ohne Eis");
if (!entpacke(15, liste[14]).bloecke.some(k => k.schloss != null)) melde("Level 15 ohne Schloss");
// Stichproben: aus Nummer und Variante kommt wieder genau dasselbe Level
for (const nr of [1, 8, 15, 77, 250, 499]) {
  if (JSON.stringify(packe(erzeugeLevel(nr, kurve[nr - 1].v))) !== JSON.stringify(liste[nr - 1])) melde(`Level ${nr} nicht wiederholbar`);
}
// Kapitel werden im Schnitt schwerer
const schnitt = c => kurve.slice(c * KAPITEL, (c + 1) * KAPITEL).reduce((a, x) => a + x.p, 0) / KAPITEL;
for (let c = 1; c < ANZAHL / KAPITEL; c++) if (schnitt(c) < schnitt(c - 1)) melde(`Kapitel ${c + 1} leichter als Kapitel ${c}`);
assert.equal(fehler, 0, `${fehler} Fehler`);
});
