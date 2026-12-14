// Farbtor – Regeln, Level-Erzeuger und Löser. Ohne DOM, läuft im Browser und in Node (Tests).
//
// Spielfeld: cols × rows Felder. Jeder Block besteht aus Zellen (relativ zu x, y) und hat eine Farbe.
// Tore liegen am Rand: Seite o (oben), u (unten), l (links), r (rechts), ab Feld `start`, `len` Felder lang.
// Ein Block verlässt das Feld durch ein Tor seiner Farbe, wenn seine ganze Breite in das Tor passt und
// der Weg von jeder seiner Zellen bis zum Rand frei ist. Blöcke mit `achse` bewegen sich nur waagrecht (h)
// oder senkrecht (v).

export const FARBEN = [
  { id: "rot",    name: "Rot",    hell: "#f27f80", farbe: "#ec3e40", dunkel: "#c01214", symbol: "herz" },
  { id: "blau",   name: "Blau",   hell: "#62b0e7", farbe: "#2492de", dunkel: "#166194", symbol: "tropfen" },
  { id: "gruen",  name: "Grün",   hell: "#77d65c", farbe: "#4ebd2f", dunkel: "#31771d", symbol: "blatt" },
  { id: "gelb",   name: "Gelb",   hell: "#fadd66", farbe: "#f8ce21", dunkel: "#bc9805", symbol: "stern" },
  { id: "lila",   name: "Lila",   hell: "#c380e2", farbe: "#a846d6", dunkel: "#7923a1", symbol: "mond" },
  { id: "orange", name: "Orange", hell: "#f7ad65", farbe: "#f48a21", dunkel: "#b55e08", symbol: "sonne" },
  { id: "tuerkis",name: "Türkis", hell: "#6ad5d7", farbe: "#35c3c5", dunkel: "#227f80", symbol: "welle" },
  { id: "pink",   name: "Pink",   hell: "#f8aecc", farbe: "#f36da2", dunkel: "#c8457b", symbol: "blume" },
];

export function mulberry32(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Formen ---------- */
const GRUND = {
  I2: [[0, 0], [1, 0]], I3: [[0, 0], [1, 0], [2, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]],
  L3: [[0, 0], [0, 1], [1, 1]], R6: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  L4: [[0, 0], [0, 1], [0, 2], [1, 2]], T4: [[0, 0], [1, 0], [2, 0], [1, 1]], I1: [[0, 0]],
};
const norm = z => { const mx = Math.min(...z.map(c => c[0])), my = Math.min(...z.map(c => c[1])); return z.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const schluessel = z => z.map(c => c.join(",")).join(";");
function varianten(z) {
  const aus = new Map(); let v = z;
  for (let i = 0; i < 4; i++) { v = v.map(([x, y]) => [-y, x]); for (const w of [v, v.map(([x, y]) => [-x, y])]) { const n = norm(w); aus.set(schluessel(n), n); } }
  return [...aus.values()];
}
const FORMEN = Object.fromEntries(Object.entries(GRUND).map(([k, z]) => [k, varianten(z)]));
export const masse = z => ({ w: Math.max(...z.map(c => c[0])) + 1, h: Math.max(...z.map(c => c[1])) + 1 });

/* ---------- Spielfeld-Hilfen ---------- */
export function belegung(st) {
  const b = new Int16Array(st.cols * st.rows).fill(-1);
  st.bloecke.forEach((k, i) => { if (!k.weg) for (const [cx, cy] of k.zellen) b[(k.y + cy) * st.cols + k.x + cx] = i; });
  return b;
}
export function frei(st, bel, i, x, y) {
  for (const [cx, cy] of st.bloecke[i].zellen) {
    const ax = x + cx, ay = y + cy;
    if (ax < 0 || ay < 0 || ax >= st.cols || ay >= st.rows) return false;
    const v = bel[ay * st.cols + ax]; if (v !== -1 && v !== i) return false;
  }
  return true;
}
// Sperren: Eis taut auf, wenn k.eis andere Blöcke draußen sind. Ein Schloss springt auf, wenn der Schlüssel-Block
// (Index k.schloss) draußen ist. Beides hängt nur vom Spielstand ab, darum bleibt „Hinausschieben schadet nie“ wahr.
export const draussen = st => st.bloecke.reduce((n, k) => n + (k.weg ? 1 : 0), 0);
export function gesperrt(st, i) {
  const k = st.bloecke[i];
  if (k.eis && draussen(st) < k.eis) return true;
  if (k.schloss != null && !st.bloecke[k.schloss].weg) return true;
  return false;
}
// Alle Lagen, die Block i durch Schieben erreicht (Wege über freie Felder); gesperrte Blöcke bleiben, wo sie sind
export function erreichbar(st, bel, i) {
  const k = st.bloecke[i], start = [k.x, k.y], gesehen = new Set([start.join(",")]), liste = [start];
  if (gesperrt(st, i)) return liste;
  const schritte = k.achse === "h" ? [[1, 0], [-1, 0]] : k.achse === "v" ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let q = 0; q < liste.length; q++) {
    const [x, y] = liste[q];
    for (const [dx, dy] of schritte) {
      const n = [x + dx, y + dy], s = n.join(",");
      if (!gesehen.has(s) && frei(st, bel, i, n[0], n[1])) { gesehen.add(s); liste.push(n); }
    }
  }
  return liste;
}
// Kann Block i aus Lage (x, y) durch ein Tor hinaus? Liefert den Index des Tores oder -1
export function torFuer(st, bel, i, x, y) {
  const k = st.bloecke[i], { w, h } = masse(k.zellen);
  if (gesperrt(st, i)) return -1;
  for (let t = 0; t < st.tore.length; t++) {
    const tor = st.tore[t];
    if (tor.farbe !== k.farbe) continue;
    const senk = tor.seite === "o" || tor.seite === "u";
    if (k.achse && (k.achse === "v") !== senk) continue;
    const von = senk ? x : y, breite = senk ? w : h;
    if (von < tor.start || von + breite > tor.start + tor.len) continue;
    let ok = true;
    for (const [cx, cy] of k.zellen) {
      let ax = x + cx, ay = y + cy;
      const [dx, dy] = { o: [0, -1], u: [0, 1], l: [-1, 0], r: [1, 0] }[tor.seite];
      for (;;) {
        ax += dx; ay += dy;
        if (ax < 0 || ay < 0 || ax >= st.cols || ay >= st.rows) break;
        const v = bel[ay * st.cols + ax]; if (v !== -1 && v !== i) { ok = false; break; }
      }
      if (!ok) break;
    }
    if (ok) return t;
  }
  return -1;
}
export const kopie = st => ({ ...st, bloecke: st.bloecke.map(k => ({ ...k })) });
export const fertig = st => st.bloecke.every(k => k.weg);

/* ---------- Löser ----------
   Hinausschieben schadet nie (es macht nur Platz). Deshalb: Kann ein Block hinaus, sofort raus.
   Sonst Breitensuche nach der kürzesten Zugfolge, nach der irgendein Block hinaus kann. */
export function loese(start, maxKnoten = 40000) {
  let st = kopie(start); const zuege = [];
  while (!fertig(st)) {
    const raus = direktRaus(st);
    if (raus) { zuege.push(raus); st = wende(st, raus); continue; }
    const weg = sucheBisRaus(st, maxKnoten);
    if (!weg) return null;
    for (const z of weg) { zuege.push(z); st = wende(st, z); }
  }
  return zuege;
}
function direktRaus(st) {
  const bel = belegung(st);
  for (let i = 0; i < st.bloecke.length; i++) {
    if (st.bloecke[i].weg) continue;
    for (const [x, y] of erreichbar(st, bel, i)) { const t = torFuer(st, bel, i, x, y); if (t >= 0) return { i, x, y, raus: t }; }
  }
  return null;
}
const lageText = st => st.bloecke.map(k => k.weg ? "-" : k.x + "," + k.y).join("|");
function sucheBisRaus(st0, maxKnoten) {
  const gesehen = new Set([lageText(st0)]), schlange = [{ st: st0, weg: [] }];
  for (let q = 0; q < schlange.length && gesehen.size < maxKnoten; q++) {
    const { st, weg } = schlange[q], bel = belegung(st);
    for (let i = 0; i < st.bloecke.length; i++) {
      const k = st.bloecke[i]; if (k.weg) continue;
      for (const [x, y] of erreichbar(st, bel, i)) {
        if (x === k.x && y === k.y) continue;
        const n = wende(st, { i, x, y }), s = lageText(n);
        if (gesehen.has(s)) continue; gesehen.add(s);
        const nw = [...weg, { i, x, y }];
        if (direktRaus(n)) return nw;
        schlange.push({ st: n, weg: nw });
      }
    }
  }
  return null;
}
export function wende(st, z) {
  const n = kopie(st), k = n.bloecke[z.i];
  k.x = z.x; k.y = z.y; if (z.raus !== undefined) k.weg = true;
  return n;
}

/* ---------- Level-Erzeuger ----------
   Rückwärts gebaut: Start mit leerem Feld. Blöcke kommen durch ihr Tor herein und rutschen an eine erreichbare
   Stelle, dazwischen werden vorhandene Blöcke verschoben. Jeder Schritt ist umkehrbar, also ist das Level lösbar. */
// Schwierigkeit 0–1 über 500 Level: 10 Kapitel à 50 Level. Jedes Kapitel startet etwas schwerer als das vorige
// und steigt bis zu seinem Ende an. Level x5 ist eine Atempause, Level x0 ein etwas härteres „Meilenstein“-Level.
export const KAPITEL = 50, ANZAHL = 500;
export function schwere(nr) {
  const n = Math.min(nr, ANZAHL), c = Math.floor((n - 1) / KAPITEL), t = ((n - 1) % KAPITEL) / (KAPITEL - 1);
  let d = .2 + c * .08 + t * .2;
  if (n % 10 === 5) d -= .12; else if (n % 10 === 0) d += .05;
  return Math.max(0, Math.min(1, d));
}
export function stufe(nr) {
  // Einstieg: die ersten Level sind von Hand abgestimmt
  if (nr <= 7) return {
    cols: nr <= 2 ? 4 : 5, rows: nr <= 2 ? 5 : 6,
    farben: nr === 1 ? 1 : nr === 2 ? 2 : nr <= 4 ? 3 : 4,
    bloecke: nr === 1 ? 1 : nr === 2 ? 4 : 4 + nr,
    mischen: nr <= 2 ? 0 : 2, achsen: 0, eis: 0, schloss: 0,
    formen: nr <= 4 ? ["I2", "I3", "O", "I1"] : ["I2", "I3", "O", "L3", "R6"],
  };
  const d = schwere(nr);
  return {
    cols: d < .1 ? 6 : 7,
    rows: d < .1 ? 7 : d < .45 ? 8 : 9,
    farben: Math.min(8, Math.round(4 + d * 4)),
    bloecke: Math.round(7 + d * 11),
    mischen: Math.round(2 + d * 3),
    achsen: nr >= 10 ? .1 + d * .3 : 0,
    eis: nr < 8 ? 0 : nr === 8 ? 1 : Math.round(1 + d * 2.5),
    schloss: nr < 15 ? 0 : nr === 15 ? 1 : nr < 30 ? 1 : Math.round(1 + d * 2),
    formen: d < .08 ? ["I2", "I3", "O", "L3", "R6"] : d < .2 ? ["I2", "I3", "O", "L3", "R6", "L4"] : ["I2", "I3", "O", "L3", "R6", "L4", "T4"],
  };
}

// Eis und Schlösser verteilen. Jede Sperre wird mit dem Löser geprüft und wieder entfernt, wenn das Level sonst
// unlösbar wäre. Level 8 (erstes Eis) und 15 (erstes Schloss) bekommen sie auf jeden Fall, wenn es irgendwie geht.
function sperrenSetzen(st, nr, p, r) {
  const n = st.bloecke.length, frei = i => !st.bloecke[i].eis && st.bloecke[i].schloss == null;
  const pflicht = x => nr === 8 && x === "eis" || nr === 15 && x === "schloss";
  for (let e = 0; e < p.eis && n > 2; e++) {
    if (!pflicht("eis") && r() < .3) continue;
    for (let versuch = 0; versuch < 6; versuch++) {
      const i = Math.floor(r() * n); if (!frei(i)) continue;
      let ok = false;
      for (let w = Math.min(3, n - 1, 1 + Math.floor(r() * 3)); w >= 1 && !ok; w--) { st.bloecke[i].eis = w; ok = !!loese(st, 6000); }
      if (ok) break;
      delete st.bloecke[i].eis;
    }
  }
  for (let e = 0; e < p.schloss && n > 2; e++) {
    if (!pflicht("schloss") && r() < .4) continue;
    for (let versuch = 0; versuch < 8; versuch++) {
      const i = Math.floor(r() * n), j = Math.floor(r() * n);
      // Schlüssel-Block j darf selbst nicht verschlossen sein und nicht schon Schlüssel sein
      if (i === j || !frei(i) || st.bloecke[j].schloss != null || st.bloecke.some(k => k.schloss === j)) continue;
      st.bloecke[i].schloss = j;
      if (loese(st, 6000)) break;
      delete st.bloecke[i].schloss;
    }
  }
}

// variante: andere Startzahl für den Zufall (die Level-Liste wählt je Level die passendste von mehreren).
export function erzeugeLevel(nr, variante = 0) {
  let bestes = null;
  for (let versuch = 0; versuch < 12; versuch++) {
    const l = baue(nr, versuch + variante * 12);
    if (!bestes || l.bloecke.length > bestes.bloecke.length) bestes = l;
    if (l.bloecke.length >= stufe(nr).bloecke && (nr < 3 || l.blockiert >= Math.min(2, l.bloecke.length - 1))) return l;
  }
  return bestes;
}

function baue(nr, versuch) {
  const r = mulberry32(nr * 7919 + versuch * 104729 + 17), p = stufe(nr);
  const nimm = a => a[Math.floor(r() * a.length)];
  const { cols, rows } = p;
  // Farben und Tore: jede Farbe ein Tor, Länge 2 bis 3, nicht überlappend
  const farbIds = [...FARBEN.map(f => f.id)].sort(() => r() - .5).slice(0, p.farben);
  const tore = [], belegtRand = new Set();
  for (const farbe of farbIds) {
    for (let t = 0; t < 40; t++) {
      const seite = nimm(["o", "u", "l", "r"]), lang = (seite === "o" || seite === "u") ? cols : rows;
      const len = Math.min(lang - 1, nr <= 2 ? 3 : 2 + (r() < .45 ? 1 : 0)), start = Math.floor(r() * (lang - len + 1));
      const felder = Array.from({ length: len }, (_, k) => seite + (start + k));
      // ein Feld Abstand zu anderen Toren auf derselben Seite
      const nah = [seite + (start - 1), seite + (start + len)];
      if ([...felder, ...nah].some(f => belegtRand.has(f))) continue;
      felder.forEach(f => belegtRand.add(f)); tore.push({ seite, start, len, farbe }); break;
    }
  }
  const st = { cols, rows, tore, bloecke: [] };
  let zuege = 0;
  for (let n = 0, fehl = 0; n < p.bloecke && fehl < 60; fehl++) {
    const tor = nimm(tore), senk = tor.seite === "o" || tor.seite === "u";
    let zellen = nimm(FORMEN[nimm(p.formen)]);
    const { w, h } = masse(zellen), breite = senk ? w : h, tiefe = senk ? h : w;
    if (breite > tor.len || tiefe > (senk ? rows : cols) - 1) continue;
    const achse = r() < p.achsen ? (senk ? "v" : "h") : null;
    const off = tor.start + Math.floor(r() * (tor.len - breite + 1));
    const x = senk ? off : tor.seite === "l" ? 0 : cols - w, y = senk ? (tor.seite === "o" ? 0 : rows - h) : off;
    const k = { id: st.bloecke.length, farbe: tor.farbe, zellen, x, y, achse, weg: false };
    st.bloecke.push(k);
    const i = st.bloecke.length - 1;
    let bel = belegung({ ...st, bloecke: st.bloecke.map((b, j) => j === i ? { ...b, weg: true } : b) });
    if (!frei(st, bel, i, x, y)) { st.bloecke.pop(); continue; }
    // hereinrutschen: eine erreichbare Lage, bevorzugt weit weg vom Tor
    bel = belegung(st);
    const ziele = erreichbar(st, bel, i).map(([a, b]) => ({ a, b, d: Math.abs(a - x) + Math.abs(b - y) }));
    ziele.sort((m, q) => q.d - m.d);
    const z = ziele[Math.floor(r() * Math.min(ziele.length, 3))];
    k.x = z.a; k.y = z.b; zuege++; n++; fehl = 0;
    // andere Blöcke etwas verschieben
    for (let m = 0; m < p.mischen; m++) {
      const j = Math.floor(r() * st.bloecke.length), b2 = belegung(st);
      const lagen = erreichbar(st, b2, j).filter(([a, b]) => a !== st.bloecke[j].x || b !== st.bloecke[j].y);
      if (lagen.length) { const [a, b] = nimm(lagen); st.bloecke[j].x = a; st.bloecke[j].y = b; zuege++; }
    }
  }
  // Wie viele Blöcke können am Anfang nicht direkt hinaus?
  const bel = belegung(st);
  const blockiert = st.bloecke.filter((k, i) => !erreichbar(st, bel, i).some(([x, y]) => torFuer(st, bel, i, x, y) >= 0)).length;
  st.bloecke.forEach((k, i) => (k.id = i));
  sperrenSetzen(st, nr, p, r);
  // Par = Züge der Musterlösung (Hinausschieben zählt wie ein Zug)
  const loesung = loese(st, 20000);
  return { nr, ...st, par: loesung ? loesung.length : zuege + st.bloecke.length, blockiert, variante: Math.floor(versuch / 12) };
}

/* ---------- Fertige Level-Liste (levels-500.json) ----------
   Level 1–500 werden vorab mit tools/level-bauen.mjs erzeugt, geprüft und kompakt gespeichert. Danach (Endlos-Modus)
   erzeugt das Spiel weiter mit erzeugeLevel(). Ein Level: [cols, rows, par, tore, bloecke]
   Tor: [seite, start, länge, farbNr]  ·  Block: [farbNr, "xy xy …", x, y, achse|0, eis|0, schlossBlock|-1] */
const FNR = Object.fromEntries(FARBEN.map((f, i) => [f.id, i]));
export function packe(l) {
  return [l.cols, l.rows, l.par,
    l.tore.map(t => [t.seite, t.start, t.len, FNR[t.farbe]]),
    l.bloecke.map(k => [FNR[k.farbe], k.zellen.map(([x, y]) => "" + x + y).join(" "), k.x, k.y, k.achse || 0, k.eis || 0, k.schloss ?? -1])];
}
export function entpacke(nr, d) {
  const [cols, rows, par, tore, bloecke] = d;
  return {
    nr, cols, rows, par,
    tore: tore.map(([seite, start, len, f]) => ({ seite, start, len, farbe: FARBEN[f].id })),
    bloecke: bloecke.map(([f, z, x, y, achse, eis, schloss], id) => {
      const k = { id, farbe: FARBEN[f].id, zellen: z.split(" ").map(c => [+c[0], +c[1]]), x, y, achse: achse || null, weg: false };
      if (eis) k.eis = eis;
      if (schloss >= 0) k.schloss = schloss;
      return k;
    }),
  };
}
let LISTE = null;
export function setzeListe(liste) { LISTE = liste; }
// Level holen: aus der fertigen Liste, sonst (nach 500 oder ohne Liste) frisch erzeugt
export function holeLevel(nr) {
  if (LISTE && nr <= LISTE.length) return entpacke(nr, LISTE[nr - 1]);
  return erzeugeLevel(nr);
}

// Wie schwer ein Level ist (für die Auswahl beim Vorab-Erzeugen): Umwege, anfangs blockierte Blöcke, Sperren
export function punkte(l) {
  const umwege = l.par - l.bloecke.length, eis = l.bloecke.filter(k => k.eis).length, schl = l.bloecke.filter(k => k.schloss != null).length;
  return umwege * 3 + (l.blockiert || 0) + eis * 1.5 + schl * 2;
}
