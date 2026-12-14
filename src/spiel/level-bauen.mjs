// Erzeugt die 500 festen Level (levels-500.json). Je Level mehrere Varianten; gewählt wird nach Schwierigkeit:
// am Kapitelanfang eine leichtere, gegen Kapitelende eine schwerere, Atempausen (x5) die leichteste.
// Aufruf: npm run level:bauen   (Kopie aus brainstorm/farbtor/tools/level-bauen.mjs)   (nutzt alle Prozessorkerne, dauert einige Minuten)
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { writeFileSync } from "node:fs";
import { erzeugeLevel, loese, packe, punkte, schwere, ANZAHL } from "./levels.js";

const varianten = nr => nr === 1 ? 1 : nr <= 7 ? 16 : Math.round(8 + schwere(nr) * 10);
function waehle(nr) {
  const kand = [];
  for (let v = 0; v < varianten(nr); v++) {
    const l = erzeugeLevel(nr, v);
    if (!loese(l, 40000)) continue;
    if (nr === 8 && !l.bloecke.some(k => k.eis)) continue;
    if (nr === 15 && !l.bloecke.some(k => k.schloss != null)) continue;
    kand.push({ l, p: punkte(l) });
  }
  // Ab Level 3 nur Varianten, in denen am Anfang mindestens ein Block nicht direkt hinaus kann (wenn es solche gibt)
  const knifflig = kand.filter(k => (k.l.blockiert || 0) >= 1);
  const wahl = nr >= 3 && knifflig.length ? knifflig : kand;
  wahl.sort((a, b) => a.p - b.p || a.l.variante - b.l.variante);
  const t = ((nr - 1) % 50) / 49, q = nr % 10 === 5 ? .3 : .6 + .4 * t;
  return wahl[Math.round(q * (wahl.length - 1))];
}

if (isMainThread) {
  const n = availableParallelism(), erg = new Array(ANZAHL), t0 = Date.now();
  let fertig = 0;
  await Promise.all(Array.from({ length: n }, (_, w) => new Promise((ok, nein) => {
    const wk = new Worker(new URL(import.meta.url), { workerData: { w, n } });
    wk.on("message", m => { erg[m.nr - 1] = m; if (++fertig % 25 === 0) console.log(`${fertig}/${ANZAHL} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); });
    wk.on("error", nein); wk.on("exit", ok);
  })));
  if (erg.some(e => !e)) { console.log("FEHLER: nicht alle Level erzeugt"); process.exit(1); }
  const json = "[\n" + erg.map(e => JSON.stringify(e.daten)).join(",\n") + "\n]\n";
  writeFileSync(new URL("./levels-500.json", import.meta.url), json);
  writeFileSync(new URL("./kurve.json", import.meta.url), JSON.stringify(erg.map(e => ({ nr: e.nr, par: e.daten[2], p: e.p, b: e.daten[4].length, v: e.variante }))));
  console.log(`levels-500.json geschrieben (${(json.length / 1024).toFixed(0)} KB) in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} else {
  const { w, n } = workerData;
  // Schwere Level zuerst verteilen, damit alle Kerne gleich lange arbeiten
  for (let nr = ANZAHL - w; nr >= 1; nr -= n) {
    const k = waehle(nr);
    parentPort.postMessage({ nr, daten: packe(k.l), p: k.p, variante: k.l.variante });
  }
}
