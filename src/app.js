
// Gate Glide als App: das Spiel aus brainstorm/farbtor/index.html, mit Übersetzungen (t()), Werbung, Kauf,
// Vibration und Einstellungen. Die Spielregeln stehen in ./spiel/levels.js (dieselbe Datei wie in der Web-Fassung).
import { FARBEN, holeLevel, setzeListe, KAPITEL, ANZAHL, belegung, frei, erreichbar, torFuer, masse, kopie, fertig, loese, gesperrt, draussen } from "./spiel/levels.js";
import LISTE from "./spiel/levels-500.json";
import { t, setzeSprache, sprache, beiSprachwechsel, zahl } from "./i18n/index.ts";
import { SPRACHEN } from "./lib/sprache.ts";
import * as haptik from "./lib/haptik.ts";
import { aufBannerHoehe, einwilligungAendern, einwilligungAenderbar, menueSichtbar, partieGezaehlt, starteWerbung, videoMoeglich, vielleichtVollbild, zeigeBelohnungsvideo } from "./lib/werbung.ts";
import { kaeufeWiederherstellen, kaufMoeglich, preisHolen, werbefreiPruefen, werbungEntfernen } from "./lib/kauf.ts";
import { vielleichtUmBewertungBitten } from "./lib/bewertung.ts";
import { Capacitor } from "@capacitor/core";
import pkg from "../package.json";
setzeListe(LISTE);

export function startApp() {
const $ = id => document.getElementById(id);
const NS = "http://www.w3.org/2000/svg";
const F = Object.fromEntries(FARBEN.map(f => [f.id, f]));
const param = new URLSearchParams(location.search);

/* ---------- Spielstand ---------- */
const LEER = { level: 1, sterne: 0, hammer: 2, tipp: 3, best: {}, ton: true, vibration: true, look: "ozean", stil: "matt", geschafft: 0 };
const LOOKS = { nacht: { name: "look.nacht", farbe: "#1d1537", punkte: ["#6c5bd0", "#ff4d6d"] }, bonbon: { name: "look.bonbon", farbe: "#ffd9e8", punkte: ["#ffc9de", "#ffbe0b"] }, ozean: { name: "look.ozean", farbe: "#0b3f55", punkte: ["#4cc3dc", "#2ec27e"] }, metall: { name: "look.metall", farbe: "#14171b", punkte: ["#e4e9ef", "#7b8592"] } };
let spiel;
try { spiel = { ...LEER, ...JSON.parse(localStorage.getItem("gg_save") || "{}") }; } catch { spiel = { ...LEER }; }
const sichere = () => { try { localStorage.setItem("gg_save", JSON.stringify(spiel)); } catch {} };

/* ---------- Ton ---------- */
let ac = null;
function ton() {
  if (!spiel.ton) return null;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch { ac = null; }
  return ac;
}
function klang(f, dauer = .08, typ = "sine", laut = .08, bis = null, verz = 0) {
  const a = ton(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + verz;
  o.type = typ; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(laut, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dauer);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dauer + .05);
}
// Vibration über das Haptik-Plugin (iPhone: Taptic Engine); ms bzw. Muster wählt nur die Stärke
const ruckel = ms => { if (!spiel.vibration) return; Array.isArray(ms) ? haptik.schwer() : ms >= 20 ? haptik.stoss() : haptik.tippen(); };

/* ---------- Symbole für die gezeichneten Stile Gelee und Neon ---------- */
const SYMBOL = {
  herz: "M0 .28C-.32 .05-.36-.2-.2-.3c.1-.06.17-.02.2.05.03-.07.1-.11.2-.05.16.1.12.35-.2.58z",
  tropfen: "M0-.32C.12-.12.24 0 .24.12A.24.24 0 0 1-.24.12C-.24 0-.12-.12 0-.32z",
  blatt: "M-.26.26C-.26-.1-.04-.3.3-.3.3.04.1.26-.26.26zM-.26.26L.08-.08",
  stern: "M0-.32l.09.2.22.02-.17.15.05.22L0 .16l-.19.11.05-.22-.17-.15.22-.02z",
  mond: "M.12-.3A.3.3 0 1 0 .3.12.24.24 0 0 1 .12-.3z",
  sonne: "M0-.14A.14.14 0 1 1 0 .14.14.14 0 1 1 0-.14zM0-.32v.08M0 .24v.08M-.32 0h.08M.24 0h.08M-.23-.23l.06.06M.17.17l.06.06M.23-.23l-.06.06M-.17.17l-.06.06",
  welle: "M-.3 0c.1-.12.2-.12.3 0s.2.12.3 0M-.3.16c.1-.12.2-.12.3 0s.2.12.3 0",
  blume: "M0-.1A.1.1 0 1 1 0 .1.1.1 0 1 1 0-.1zM0-.32a.1.1 0 0 1 0 .2.1.1 0 0 1 0-.2zM0 .12a.1.1 0 0 1 0 .2.1.1 0 0 1 0-.2zM-.32 0a.1.1 0 0 1 .2 0 .1.1 0 0 1-.2 0zM.12 0a.1.1 0 0 1 .2 0 .1.1 0 0 1-.2 0z",
};
const el = (name, attr = {}, kinder = []) => { const e = document.createElementNS(NS, name); for (const k in attr) e.setAttribute(k, attr[k]); kinder.forEach(c => e.append(c)); return e; };

// Abgerundetes Rechteck als Pfadstück; mehrere davon in einem Pfad ergeben eine zusammenhängende Form
const rr = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const R = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}z`;
function formPfad(zellen, rand = .09, rund = .22) {
  const z = new Set(zellen.map(c => c.join(","))), w = 1 - 2 * rand;
  let d = "";
  for (const [cx, cy] of zellen) {
    d += rr(cx + rand, cy + rand, w, w, rund);
    const re = z.has(`${cx + 1},${cy}`), un = z.has(`${cx},${cy + 1}`);
    if (re) d += R(cx + .5, cy + rand, 1, w);
    if (un) d += R(cx + rand, cy + .5, w, 1);
    if (re && un && z.has(`${cx + 1},${cy + 1}`)) d += R(cx + .5, cy + .5, 1, 1);
  }
  return d;
}

// Verläufe und Weichzeichner, die jedes Spielfeld-SVG braucht
function grundDefs(ziel, p) {
  const defs = el("defs");
  defs.append(el("filter", { id: p + "weich", x: "-.3", y: "-.3", width: "1.6", height: "1.6" }, [el("feGaussianBlur", { stdDeviation: ".07" })]));
  defs.append(el("filter", { id: p + "glut", x: "-1", y: "-1", width: "3", height: "3" }, [el("feGaussianBlur", { stdDeviation: ".1" })]));
  for (const f of FARBEN) {
    defs.append(el("linearGradient", { id: `${p}gl-${f.id}`, x1: 0, y1: 0, x2: 0, y2: 1 }, [
      el("stop", { offset: 0, "stop-color": f.hell }), el("stop", { offset: .45, "stop-color": f.farbe }), el("stop", { offset: 1, "stop-color": f.farbe })]));
  }
  for (const f of FARBEN) {
    defs.append(el("linearGradient", { id: `${p}kr-${f.id}`, x1: 0, y1: 0, x2: .8, y2: 1 }, [el("stop", { offset: 0, "stop-color": f.hell }), el("stop", { offset: .5, "stop-color": f.farbe }), el("stop", { offset: 1, "stop-color": f.dunkel })]));
    defs.append(el("linearGradient", { id: `${p}kr2-${f.id}`, x1: 0, y1: 0, x2: .8, y2: 1 }, [el("stop", { offset: 0, "stop-color": f.farbe }), el("stop", { offset: 1, "stop-color": f.hell })]));
    defs.append(el("radialGradient", { id: `${p}ki-${f.id}`, cx: .35, cy: .25, r: .9 }, [el("stop", { offset: 0, "stop-color": f.hell }), el("stop", { offset: .55, "stop-color": f.farbe }), el("stop", { offset: 1, "stop-color": f.dunkel })]));
    defs.append(el("linearGradient", { id: `${p}wu-${f.id}`, x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": f.hell }), el("stop", { offset: .25, "stop-color": f.farbe }), el("stop", { offset: 1, "stop-color": f.farbe })]));
  }
  defs.append(el("linearGradient", { id: p + "eisGl", x1: 0, y1: 0, x2: 1, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#f2fdff", "stop-opacity": .92 }), el("stop", { offset: .5, "stop-color": "#bfe9f7", "stop-opacity": .72 }), el("stop", { offset: 1, "stop-color": "#8fd2ec", "stop-opacity": .8 })]));
  defs.append(el("linearGradient", { id: p + "matt", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .1 }), el("stop", { offset: .5, "stop-color": "#fff", "stop-opacity": 0 }), el("stop", { offset: 1, "stop-color": "#000", "stop-opacity": .08 })]));
  defs.append(el("linearGradient", { id: p + "rahmenGl", x1: 0, y1: 0, x2: .25, y2: 1 }, [0, .3, .5, .72, 1].map((o, i) => el("stop", { offset: o, class: `s-m${i}` }))));
  defs.append(el("linearGradient", { id: p + "glanzGl", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#fff", "stop-opacity": .7 }), el("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": .05 })]));
  defs.append(el("linearGradient", { id: p + "innenSchatten", x1: 0, y1: 0, x2: 0, y2: 1 }, [el("stop", { offset: 0, "stop-color": "#000", "stop-opacity": .35 }), el("stop", { offset: 1, "stop-color": "#000", "stop-opacity": 0 })]));
  ziel.append(defs);
  return defs;
}

// Eis, Schloss und Schlüssel über den Block legen (z = Spielstand; ohne Spielstand, z. B. Startbild, nichts)
function sperrenZeichnen(g, k, p, z, sx, sy, w) {
  if (!z || k.weg) return;
  const i = z.bloecke.indexOf(k), eisRest = k.eis ? k.eis - draussen(z) : 0;
  if (eisRest > 0) {
    const d = formPfad(k.zellen, .04, .17);
    g.append(el("path", { d, fill: `url(#${p}eisGl)` }));
    const [cx, cy] = k.zellen[k.zellen.length - 1];
    g.append(el("path", { d: `M${cx + .22} ${cy + .3}l.16.12-.06.17.2.1M${cx + .38} ${cy + .42}l.18-.06`, stroke: "#fff", "stroke-width": .03, fill: "none", "stroke-linecap": "round", opacity: .9 }));
    const [bx, by] = k.zellen.filter(c => c[1] === Math.min(...k.zellen.map(c => c[1]))).sort((u, v) => v[0] - u[0])[0];
    const abz = el("g", { transform: `translate(${bx + .8} ${by + .2})` });
    abz.append(el("circle", { r: .17, fill: "#eafaff", stroke: "#4aa8cc", "stroke-width": .035 }));
    const t = el("text", { y: .085, "text-anchor": "middle", "font-size": .25, "font-weight": 800, fill: "#16607d", "font-family": "Baloo 2, sans-serif" }); t.textContent = eisRest;
    abz.append(t); g.append(abz);
  }
  const zu = k.schloss != null && !z.bloecke[k.schloss].weg;
  if (zu) {
    g.append(el("path", { d: formPfad(k.zellen, .055, .17), fill: "#06141d", opacity: .32 }));
    // Bei Achsen-Blöcken sitzen Schloss und Schlüssel klein in der Ecke, damit der Pfeil sie nicht verdeckt
    const sf = F[z.bloecke[k.schloss].farbe], s = el("g", { transform: k.achse ? `translate(${k.zellen[0][0] + .24} ${k.zellen[0][1] + .24}) scale(.5)` : `translate(${sx + .5} ${sy + .47})` });
    s.append(el("circle", { r: .3, fill: "#f4f7fa", opacity: .92 }));
    s.append(el("path", { d: "M-.09.0v-.07a.09.09 0 0 1 .18 0v.07", stroke: "#4b5560", "stroke-width": .05, fill: "none" }));
    s.append(el("rect", { x: -.14, y: -.01, width: .28, height: .2, rx: .05, fill: mische(sf.farbe, "#8a94a0", .22), stroke: "#4b5560", "stroke-width": .03 }));
    s.append(el("circle", { cy: .08, r: .03, fill: "#2b3238" }));
    g.append(s);
  }
  const schluessel = i >= 0 && z.bloecke.some(b => b.schloss === i && !b.weg);
  if (schluessel) {
    const s = el("g", { transform: k.achse ? `translate(${k.zellen[0][0] + .24} ${k.zellen[0][1] + .24}) scale(.5) rotate(-35)` : `translate(${sx + .5} ${sy + .5}) rotate(-35)` });
    s.append(el("circle", { r: .3, fill: "#fff8e0", opacity: .92 }));
    s.append(el("circle", { cx: -.1, r: .075, fill: "none", stroke: "#c48a00", "stroke-width": .05 }));
    s.append(el("path", { d: "M-.03 0H.17M.1 0v.07M.15 0v.06", stroke: "#c48a00", "stroke-width": .05, "stroke-linecap": "round", fill: "none" }));
    g.append(s);
  }
}

// Ein Block in einem von drei Stilen (spiel.stil), alle aus einem Stück und mit nur einem kleinen Symbol je Block:
// Kristall (farbiges Glas mit Schliff und Lichtstreif), Kiesel (weich, matt, sehr rund), Würfel (kräftiger Klotz mit sichtbarer Seite)
const STILE = { matt: "stil.matt", kristall: "stil.kristall", kiesel: "stil.kiesel", wuerfel: "stil.wuerfel" };
// Zwei Farben mischen (t = Anteil von b), für die gedämpften matten Töne
const mische = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
let clipNr = 0;
function blockForm(k, p, z = null) {
  const f = F[k.farbe], g = el("g", { class: "koerper" }), stil = STILE[spiel.stil] ? spiel.stil : "matt";
  const { w, h } = masse(k.zellen);
  // Symbol auf die Zelle, die der Blockmitte am nächsten liegt
  const [sx, sy] = k.zellen.reduce((a, c) => Math.hypot(c[0] + .5 - w / 2, c[1] + .5 - h / 2) < Math.hypot(a[0] + .5 - w / 2, a[1] + .5 - h / 2) ? c : a);
  const symbol = (farbe, op, dy = 0, sk = .55) => el("path", { d: SYMBOL[f.symbol], transform: `translate(${sx + .5} ${sy + .5 + dy}) scale(${sk})`,
    fill: f.symbol === "sonne" || f.symbol === "welle" ? "none" : farbe, stroke: ["sonne", "welle", "blatt"].includes(f.symbol) ? farbe : "none", "stroke-width": .09, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: op });
  if (stil === "matt") {
    const d = formPfad(k.zellen, .055, .17), grau = "#8a94a0", koerper = mische(f.farbe, grau, .22), kante = mische(f.dunkel, grau, .2);
    g.append(el("path", { d, class: "schatten", "pointer-events": "none", fill: "#000", opacity: .3, transform: "translate(.02 .12)", filter: `url(#${p}weich)` }));
    g.append(el("path", { d, fill: kante, transform: "translate(0 .07)" }));
    g.append(el("path", { d, fill: koerper }));
    g.append(el("path", { d, fill: `url(#${p}matt)` }));
    g.append(symbol(kante, .45, 0, .5));
  } else if (stil === "kristall") {
    const d = formPfad(k.zellen, .06, .16), innen = formPfad(k.zellen, .19, .1), id = `${p}clip${++clipNr}`;
    g.append(el("path", { d, class: "schatten", "pointer-events": "none", fill: f.dunkel, opacity: .55, transform: "translate(.03 .14)", filter: `url(#${p}weich)` }));
    g.append(el("path", { d, fill: f.dunkel, transform: "translate(0 .07)" }));
    g.append(el("path", { d, fill: "none", stroke: "#fff", "stroke-width": .05, opacity: .55 }));
    g.append(el("path", { d, fill: `url(#${p}kr-${f.id})` }));
    g.append(el("path", { d: innen, fill: "none", stroke: f.hell, "stroke-width": .06, opacity: .7 }));
    g.append(el("path", { d: innen, fill: `url(#${p}kr2-${f.id})` }));
    g.append(el("defs", {}, [el("clipPath", { id }, [el("path", { d })])]));
    const streif = el("g", { "clip-path": `url(#${id})` });
    const band = (c1, c2, op) => streif.append(el("path", { d: `M${c1 + 1} -1L${c2 + 1} -1L${c2 - h - 1} ${h + 1}L${c1 - h - 1} ${h + 1}z`, fill: "#fff", opacity: op }));
    band(.45, .8, .3); band(.98, 1.1, .22);
    g.append(streif);
    const [ex, ey] = k.zellen[0];
    g.append(el("path", { d: `M${ex + .25} ${ey + .14}l.035.085.085.035-.085.035-.035.085-.035-.085-.085-.035.085-.035z`, fill: "#fff", opacity: .95 }));
    g.append(symbol("#fff", .8));
  } else if (stil === "kiesel") {
    const d = formPfad(k.zellen, .07, .36);
    g.append(el("path", { d, class: "schatten", "pointer-events": "none", fill: "#000", opacity: .35, transform: "translate(.02 .12)", filter: `url(#${p}weich)` }));
    g.append(el("path", { d, fill: f.dunkel, transform: "translate(0 .04)" }));
    g.append(el("path", { d, fill: `url(#${p}ki-${f.id})` }));
    g.append(el("path", { d: formPfad(k.zellen, .2, .25), fill: f.hell, opacity: .22, filter: `url(#${p}weich)` }));
    g.append(symbol(f.dunkel, .45, .02, .5));
  } else {
    const d = formPfad(k.zellen, .05, .14), oben = .1;
    g.append(el("path", { d, class: "schatten", "pointer-events": "none", fill: "#000", opacity: .4, transform: "translate(.05 .14)", filter: `url(#${p}weich)` }));
    g.append(el("path", { d, fill: f.dunkel, transform: `translate(0 ${oben / 2})` }));
    g.append(el("path", { d, fill: f.dunkel, transform: `translate(0 ${-oben / 2})` }));
    const top = el("g", { transform: `translate(0 ${-oben})` });
    top.append(el("path", { d, fill: "none", stroke: f.hell, "stroke-width": .05 }));
    top.append(el("path", { d, fill: `url(#${p}wu-${f.id})` }));
    top.append(symbol(f.dunkel, .35, .03), symbol("#fff", .9));
    g.append(top);
  }
  sperrenZeichnen(g, k, p, z, sx, sy, w);
  if (k.achse) {
    const mx = w / 2, my = h / 2 - (stil === "wuerfel" ? .1 : 0), l = (k.achse === "h" ? w : h) / 2 - .22;
    const dd = k.achse === "h" ? `M${mx - l} ${my}H${mx + l}M${mx - l + .16} ${my - .14}L${mx - l} ${my}l.16 .14M${mx + l - .16} ${my - .14}L${mx + l} ${my}l-.16 .14`
      : `M${mx} ${my - l}V${my + l}M${mx - .14} ${my - l + .16}L${mx} ${my - l}l.14 .16M${mx - .14} ${my + l - .16}L${mx} ${my + l}l.14-.16`;
    g.append(el("path", { d: dd, stroke: f.dunkel, "stroke-width": .2, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: .6 }));
    g.append(el("path", { d: dd, stroke: "#fff", "stroke-width": .1, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }));
  }
  return g;
}

/* ---------- Spielfeld zeichnen ---------- */
const svg = $("feld");
let L = null, st = null, gruppen = [], verlauf = [], zuege = 0, hammerAn = false, tippI = -1, geist = null;
const RAND = .72;
// Brett mit Rahmen, vertieften Feldern und Toren in ein SVG malen (Spielfeld und Startbild)
function malBrett(ziel, p, cols, rows, tore) {
  const defs = grundDefs(ziel, p), A = -.26;
  ziel.append(el("rect", { x: A, y: A + .18, width: cols - 2 * A, height: rows - 2 * A, rx: .46, fill: "#000", opacity: .35, filter: `url(#${p}weich)` }));
  ziel.append(el("rect", { x: A, y: A + .1, width: cols - 2 * A, height: rows - 2 * A, rx: .46, class: "f-r3" }));
  ziel.append(el("rect", { x: A, y: A, width: cols - 2 * A, height: rows - 2 * A, rx: .46, fill: `url(#${p}rahmenGl)` }));
  const clip = `clip${Math.random().toString(36).slice(2, 7)}`;
  defs.append(el("clipPath", { id: clip }, [el("rect", { x: 0, y: 0, width: cols, height: rows, rx: .26 })]));
  ziel.append(el("rect", { x: 0, y: 0, width: cols, height: rows, rx: .26, class: "f-feld" }));
  const innen = el("g", { "clip-path": `url(#${clip})` });
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    innen.append(el("circle", { cx: x + .5, cy: y + .52, r: .15, class: "f-kante" }));
    innen.append(el("circle", { cx: x + .5, cy: y + .5, r: .15, class: "f-zelle" }));
  }
  innen.append(el("rect", { x: 0, y: 0, width: cols, height: .3, fill: `url(#${p}innenSchatten)` }));
  ziel.append(innen);
  // Tore: zwei Pfosten im Rahmen mit Energie-Strahl dazwischen, Schimmer auf dem Feld, laufende Pfeile nach außen
  for (const t of tore) {
    const f = F[t.farbe], senk = t.seite === "o" || t.seite === "u", aussenSeite = t.seite === "o" || t.seite === "l";
    const lang = senk ? rows : cols;
    const grau = "#8a94a0", mk = mische(f.farbe, grau, .22), md = mische(f.dunkel, grau, .2), mh = mische(f.hell, grau, .2);
    const id = `sch${t.seite}${t.start}${clip}`, gr = el("linearGradient", { id, x1: 0, y1: 0, x2: senk ? 0 : 1, y2: senk ? 1 : 0 });
    gr.append(el("stop", { offset: 0, "stop-color": mk, "stop-opacity": aussenSeite ? .4 : 0 }), el("stop", { offset: 1, "stop-color": mk, "stop-opacity": aussenSeite ? 0 : .4 }));
    defs.append(gr);
    const tiefeS = .7, innenStart = aussenSeite ? 0 : lang - tiefeS;
    innen.append(el("rect", senk ? { x: t.start, y: innenStart, width: t.len, height: tiefeS, fill: `url(#${id})` } : { x: innenStart, y: t.start, width: tiefeS, height: t.len, fill: `url(#${id})` }));
    // Alles Sichtbare eines Tores in einer Gruppe, damit es beim Ziehen eines Blocks gleicher Farbe aufleuchten kann
    const tg = el("g", { class: "tor", "data-farbe": t.farbe }); ziel.append(tg);
    const mitte = aussenSeite ? A / 2 : lang - A / 2, von = t.start + .2, bis = t.start + t.len - .2;
    const linie = senk ? { x1: von, y1: mitte, x2: bis, y2: mitte } : { x1: mitte, y1: von, x2: mitte, y2: bis };
    tg.append(el("line", { ...linie, stroke: mk, "stroke-width": .34, "stroke-linecap": "round", filter: `url(#${p}glut)`, class: "tor-glut", opacity: .35 }));
    tg.append(el("line", { ...linie, stroke: md, "stroke-width": .2, "stroke-linecap": "round" }));
    tg.append(el("line", { ...linie, stroke: mk, "stroke-width": .12, "stroke-linecap": "round" }));
    tg.append(el("line", { ...linie, class: "strahl", stroke: "#fff", "stroke-width": .045, "stroke-linecap": "round", "stroke-dasharray": ".06 .16", opacity: .55 }));
    for (const q0 of [t.start, t.start + t.len]) {
      const q = q0 === 0 ? .16 : q0 === lang ? lang - .16 : q0, [cx, cy] = senk ? [q, mitte] : [mitte, q];
      tg.append(el("circle", { cx, cy: cy + .05, r: .19, fill: "#000", opacity: .3 }));
      tg.append(el("circle", { cx, cy, r: .19, fill: md }));
      tg.append(el("circle", { cx, cy: cy - .015, r: .145, fill: mk }));
    }
    const pf = { o: [0, -1], u: [0, 1], l: [-1, 0], r: [1, 0] }[t.seite];
    const kante = aussenSeite ? A - .2 : lang - A + .2;
    for (let k = 0; k < t.len; k++) {
      const m = t.start + k + .5, px = senk ? m : kante, py = senk ? kante : m;
      const d = senk ? `M${px - .11} ${py - pf[1] * .05}L${px} ${py + pf[1] * .07}L${px + .11} ${py - pf[1] * .05}` : `M${px - pf[0] * .05} ${py - .11}L${px + pf[0] * .07} ${py}L${px - pf[0] * .05} ${py + .11}`;
      const pe = el("path", { d, class: "pfeil", stroke: mh, "stroke-width": .065, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
      pe.style.setProperty("--dx", `${pf[0] * .16}px`); pe.style.setProperty("--dy", `${pf[1] * .16}px`); pe.style.animationDelay = `${k * .15}s`;
      tg.append(pe);
    }
  }
}
function zeichneBrett(neu = true) {
  svg.innerHTML = "";
  const { cols, rows } = st;
  svg.setAttribute("viewBox", `${-RAND} ${-RAND} ${cols + 2 * RAND} ${rows + 2 * RAND}`);
  malBrett(svg, "f", cols, rows, st.tore);
  geist = el("g", { opacity: 0 }); svg.append(geist);
  gruppen = st.bloecke.map((k, i) => {
    const g = el("g", { class: "blk" + (neu ? " neu" : ""), "data-i": i, role: "button", "aria-label": t("farbe." + k.farbe) });
    g.style.animationDelay = neu ? `${i * 45}ms` : "";
    g.append(blockForm(k, "f", st)); g.dataset.zu = gesperrt(st, i) ? 1 : 0;
    setzeLage(g, k.x, k.y);
    if (k.weg) g.style.display = "none";
    svg.append(g);
    return g;
  });
  // Blöcke weiter unten liegen vorne, damit Schatten nicht über darunterliegende Blöcke fallen
  [...gruppen].sort((p, q) => st.bloecke[+p.dataset.i].y - st.bloecke[+q.dataset.i].y).forEach(g => svg.append(g));
  passe();
}
const setzeLage = (g, x, y) => { g.style.transform = `translate(${x}px, ${y}px)`; };
function passe() {
  if (!st) return;
  const b = $("brett"), vw = st.cols + 2 * RAND, vh = st.rows + 2 * RAND;
  const s = Math.min((b.clientWidth - 8) / vw, (b.clientHeight - 20) / vh, 92);
  svg.style.width = vw * s + "px"; svg.style.height = vh * s + "px";
}
addEventListener("resize", passe);

/* ---------- Anzeige ---------- */
function sterneFuer(z) { return z <= L.par ? 3 : z <= L.par + Math.ceil(L.par * .5) ? 2 : 1; }
function anzeige() {
  $("levelText").textContent = t("allg.level", { n: L.nr });
  const s = sterneFuer(zuege);
  $("zuege").innerHTML = `<span class="zahl">${t("spiel.zuege", { n: zuege, ziel: L.par })}</span><span class="ziel">${[1, 2, 3].map(n => `<svg viewBox="0 0 24 24"><use href="#i-stern${n <= s ? "" : "-aus"}"/></svg>`).join("")}</span>`;
  $("hammerZahl").textContent = spiel.hammer; $("tippZahl").textContent = spiel.tipp;
  // Leer: im Browser gesperrt, in der App gibt es ein freiwilliges Video für +1
  $("hammerBtn").disabled = spiel.hammer <= 0 && !hammerAn && !videoMoeglich(); $("tippBtn").disabled = spiel.tipp <= 0 && !videoMoeglich();
  $("zurueckBtn").disabled = verlauf.length === 0;
  $("hammerBtn").classList.toggle("an", hammerAn);
  $("spiel").classList.toggle("hammerModus", hammerAn);
}
let hinweisZeit;
function hinweis(t, ms = 1800) { const h = $("hinweis"); h.textContent = t; h.classList.add("zeig"); clearTimeout(hinweisZeit); hinweisZeit = setTimeout(() => h.classList.remove("zeig"), ms); }

/* ---------- Ablauf ---------- */
function starteLevel(nr) {
  L = holeLevel(nr); st = kopie(L); verlauf = []; zuege = 0; hammerAn = false; tippI = -1;
  $("start").hidden = true; $("karte").hidden = true; $("spiel").hidden = false; $("gewonnen").hidden = true; $("zeitUm").hidden = true;
  ansicht = "spiel"; menueSichtbar(false);
  requestAnimationFrame(() => { zeichneBrett(true); anzeige(); });
  zeigeNeues(); zeitStart();
  if (nr === 1 && !spiel.best[1]) setTimeout(() => hinweis(t("hinweis.erster"), 3200), 500);
}
function zumStart() {
  zeitStop();
  $("spiel").hidden = true; $("gewonnen").hidden = true; $("zeitUm").hidden = true; $("neuKarte").hidden = true; $("karte").hidden = true; $("start").hidden = false;
  ansicht = "start";
  $("spielenBtn").textContent = t("allg.level", { n: spiel.level });
  $("sterneGesamt").textContent = zahl(spiel.sterne);
  $("werbefreiBtn").hidden = !kaufMoeglich() || werbefrei;
  menueSichtbar(true);
}
function gewonnen() {
  zeitStop();
  const s = sterneFuer(zuege), vorher = spiel.best[L.nr] || 0, neuSterne = Math.max(0, s - vorher);
  spiel.best[L.nr] = Math.max(vorher, s); spiel.sterne += neuSterne;
  const belohnung = [];
  if (L.nr === spiel.level) {
    spiel.level++;
    if (L.nr % 5 === 0) { spiel.hammer++; belohnung.push(t("gew.plusHammer")); }
    if (L.nr % 3 === 0) { spiel.tipp++; belohnung.push(t("gew.plusTipp")); }
  }
  spiel.geschafft = (spiel.geschafft || 0) + 1; letzteSterne = s;
  sichere(); partieGezaehlt();
  $("gewTitel").textContent = s === 3 ? t("gew.perfekt") : t("gew.geschafft");
  $("gewText").textContent = t("spiel.zuege", { n: zuege, ziel: L.par });
  $("sterne").innerHTML = [1, 2, 3].map(n => `<svg viewBox="0 0 24 24" class="${n <= s ? "an" : ""}"><use href="#i-stern${n <= s ? "" : "-aus"}"/></svg>`).join("");
  $("belohnung").textContent = [neuSterne ? t("gew.plusSterne", { n: neuSterne }) : "", ...belohnung].filter(Boolean).join(" · ");
  setTimeout(() => { $("hinweis").classList.remove("zeig"); $("gewonnen").hidden = false; konfetti(); [523, 659, 784, 1047].forEach((f, i) => klang(f, .25, "triangle", .08, null, i * .09)); }, 350);
}
$("spielenBtn").addEventListener("click", () => { ton(); starteLevel(spiel.level); });
// Nach dem Gewinn-Fenster: Vollbild-Anzeige höchstens nach jedem 3. Level (werbetakt.ts), danach evtl. die Bitte
// um eine Bewertung (nur nach 3 Sternen, nie zugleich mit einer Anzeige)
let letzteSterne = 0;
function nachGewinn() {
  const vollbild = vielleichtVollbild();
  if (letzteSterne === 3) void vielleichtUmBewertungBitten(spiel.geschafft, vollbild);
  letzteSterne = 0;
}
$("weiterBtn").addEventListener("click", () => { nachGewinn(); starteLevel(L.nr + 1 > spiel.level ? spiel.level : L.nr + 1); });
$("nochmalBtn").addEventListener("click", () => { nachGewinn(); starteLevel(L.nr); });
$("menuBtn").addEventListener("click", () => { if (!$("gewonnen").hidden) nachGewinn(); zumStart(); });
$("neuBtn").addEventListener("click", () => { st = kopie(L); verlauf = []; zuege = 0; hammerAn = false; zeichneBrett(true); anzeige(); zeitStart(); });
$("zeitNochmal").addEventListener("click", () => starteLevel(L.nr));
$("zeitZumStart").addEventListener("click", zumStart);
$("neuOk").addEventListener("click", () => { $("neuKarte").hidden = true; });

/* ---------- Zeitlimit (zuschaltbar): 20 s + 8 s je Zug der Musterlösung ---------- */
let zeitRest = 0, zeitMax = 1, zeitUhr = null;
function zeitStop() { clearInterval(zeitUhr); zeitUhr = null; }
function zeitZeigen() { $("zeitleiste").firstChild.style.width = Math.max(0, zeitRest / zeitMax * 100) + "%"; $("zeitleiste").classList.toggle("knapp", zeitRest < 10); }
function zeitStart() {
  zeitStop(); $("zeitleiste").hidden = !spiel.zeit; if (!spiel.zeit) return;
  zeitMax = zeitRest = 20 + L.par * 8; zeitZeigen();
  let vorher = performance.now();
  zeitUhr = setInterval(() => {
    const jetzt = performance.now(), dt = (jetzt - vorher) / 1000; vorher = jetzt;
    // Pause, solange eine Karte offen ist oder die Seite nicht sichtbar ist
    if (!$("neuKarte").hidden || !$("gewonnen").hidden || !$("videoKarte").hidden || !$("einstKarte").hidden || $("spiel").hidden || document.hidden) return;
    zeitRest -= dt; zeitZeigen();
    if (zeitRest <= 0) { zeitStop(); loslassen(); $("zeitUm").hidden = false; klang(220, .4, "triangle", .09, 110); ruckel([30, 40, 30]); }
  }, 100);
}

/* ---------- Erste Begegnung mit Eis oder Schloss: kurze Erklärkarte ---------- */
const NEUES = {
  eis: { titel: "neu.eis.titel", text: "neu.eis.text",
    z: { bloecke: [{ farbe: "blau", zellen: [[0, 0], [1, 0]], x: 1, y: 0, eis: 2 }] } },
  schloss: { titel: "neu.schloss.titel", text: "neu.schloss.text",
    z: { bloecke: [{ farbe: "gelb", zellen: [[0, 0], [1, 0]], x: 0, y: 0, schloss: 1 }, { farbe: "rot", zellen: [[0, 0]], x: 3, y: 0 }] } },
};
function zeigeNeues() {
  spiel.gesehen = spiel.gesehen || {};
  const art = L.bloecke.some(k => k.eis) && !spiel.gesehen.eis ? "eis" : L.bloecke.some(k => k.schloss != null) && !spiel.gesehen.schloss ? "schloss" : null;
  if (!art) return;
  spiel.gesehen[art] = true; sichere();
  const n = NEUES[art], b = $("neuBild");
  b.innerHTML = ""; b.setAttribute("viewBox", "-0.2 -0.2 4.4 1.6"); grundDefs(b, "n");
  for (const k of n.z.bloecke) { const g = el("g", { transform: `translate(${k.x} ${k.y + .15})` }); g.append(blockForm(k, "n", n.z)); b.append(g); }
  $("neuTitel").textContent = t(n.titel); $("neuText").textContent = t(n.text); $("neuKarte").hidden = false;
}
$("stilBtn").addEventListener("click", () => { const n = Object.keys(STILE); spiel.stil = n[(n.indexOf(spiel.stil) + 1) % n.length]; sichere(); zeigeStil(); klang(660, .1); });
function zeigeStil() {
  if (!STILE[spiel.stil]) spiel.stil = "matt";
  $("stilBtn").innerHTML = `<svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2.5" fill="#ff4d6d"/><rect x="13" y="3" width="8" height="8" rx="2.5" fill="#ffbe0b"/><rect x="3" y="13" width="8" height="8" rx="2.5" fill="#3a86ff"/><rect x="13" y="13" width="8" height="8" rx="2.5" fill="#2ec27e"/></svg>${t(STILE[spiel.stil])}`;
  malStartbild();
}
$("lookBtn").addEventListener("click", () => { const n = Object.keys(LOOKS); spiel.look = n[(n.indexOf(spiel.look) + 1) % n.length]; sichere(); zeigeLook(); klang(784, .1); });
function zeigeLook() {
  if (!LOOKS[spiel.look]) spiel.look = "ozean";
  const l = LOOKS[spiel.look];
  document.documentElement.dataset.look = spiel.look;
  document.querySelector('meta[name="theme-color"]').content = l.farbe;
  $("lookBtn").innerHTML = `<span class="punkte">${l.punkte.map(c => `<i style="background:${c}"></i>`).join("")}</span>${t(l.name)}`;
}
$("zurueckBtn").addEventListener("click", () => {
  if (!verlauf.length) return;
  const v = verlauf.pop(); st = v.st; zuege = v.zuege; zeichneBrett(false); anzeige(); klang(330, .1, "triangle", .06, 220);
});
$("hammerBtn").addEventListener("click", () => {
  if (!hammerAn && spiel.hammer <= 0) { videoAnbieten("hammer"); return; }
  hammerAn = !hammerAn; anzeige(); if (hammerAn) hinweis(t("hinweis.hammer"));
});
$("tippBtn").addEventListener("click", () => {
  if (spiel.tipp <= 0) { videoAnbieten("tipp"); return; }
  const z = loese(st, 15000);
  if (!z || !z.length) { hinweis(t("hinweis.keinTipp")); return; }
  spiel.tipp--; sichere(); anzeige();
  zeigeTipp(z[0]);
});
function zeigeTipp(m) {
  gruppen.forEach(g => g.classList.remove("tipp")); tippI = m.i; gruppen[m.i].classList.add("tipp");
  geist.innerHTML = ""; const k = st.bloecke[m.i];
  const umriss = el("g", { transform: `translate(${m.x} ${m.y})`, fill: "none", stroke: F[k.farbe].hell, "stroke-width": .06, "stroke-dasharray": ".14 .1" });
  for (const [cx, cy] of k.zellen) umriss.append(el("rect", { x: cx + .1, y: cy + .1, width: .8, height: .8, rx: .2 }));
  geist.append(umriss); geist.setAttribute("opacity", 1);
  const dort = m.x === k.x && m.y === k.y;
  hinweis(t(m.raus === undefined ? "tipp.dorthin" : dort ? "tipp.hinaus" : "tipp.dorthinRaus"), 2600);
}
function tippWeg() { if (tippI >= 0) { gruppen[tippI]?.classList.remove("tipp"); tippI = -1; geist.setAttribute("opacity", 0); } }

/* ---------- Ziehen ---------- */
let zug = null;
function punkt(e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
svg.addEventListener("pointerdown", e => {
  const g = e.target.closest(".blk"); if (!g || zug) return;
  const i = +g.dataset.i, k = st.bloecke[i]; if (k.weg) return;
  ton();
  if (hammerAn) { zerschlage(i); return; }
  if (gesperrt(st, i)) { neinSagen(i); return; }
  const p = punkt(e);
  zug = { i, g, sx: p.x, sy: p.y, x0: k.x, y0: k.y, vorher: { st: kopie(st), zuege }, id: e.pointerId, bel: belegung(st), spur: [] };
  svg.querySelectorAll(`.tor[data-farbe="${k.farbe}"]`).forEach(t => t.classList.add("aktiv"));
  svg.append(g); g.classList.add("zieht"); svg.setPointerCapture(e.pointerId);
});
svg.addEventListener("pointermove", e => {
  if (!zug || e.pointerId !== zug.id) return;
  const p = punkt(e), k = st.bloecke[zug.i];
  const zx = zug.x0 + p.x - zug.sx, zy = zug.y0 + p.y - zug.sy;
  // Schritt für Schritt Richtung Finger rutschen, solange Platz ist
  for (let n = 0; n < 40; n++) {
    const dx = Math.sign(Math.round(zx) - k.x) * (k.achse === "v" ? 0 : 1), dy = Math.sign(Math.round(zy) - k.y) * (k.achse === "h" ? 0 : 1);
    const erstX = Math.abs(zx - k.x) >= Math.abs(zy - k.y);
    const versuche = erstX ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
    let bewegt = false;
    for (const [ax, ay] of versuche) if ((ax || ay) && frei(st, zug.bel, zug.i, k.x + ax, k.y + ay)) { k.x += ax; k.y += ay; bewegt = true; klang(520 + Math.random() * 60, .03, "sine", .025); break; }
    if (!bewegt) break;
  }
  // Hinaus? Block steht am Rand vor seinem Tor und wird weiter Richtung Tor gezogen
  const t = torFuer(st, zug.bel, zug.i, k.x, k.y);
  if (t >= 0) {
    const tor = st.tore[t], { w, h } = masse(k.zellen);
    const amRand = { o: k.y === 0, u: k.y + h === st.rows, l: k.x === 0, r: k.x + w === st.cols }[tor.seite];
    const drueber = { o: k.y - zy, u: zy - k.y, l: k.x - zx, r: zx - k.x }[tor.seite];
    if (amRand && drueber > .45) { raus(t); return; }
  }
  // Stufenlos mitgleiten: bis zur halben Feldbreite, wenn das Nachbarfeld frei ist, sonst nur ein kleiner Gummi-Effekt
  zug.spur.push({ t: performance.now(), x: zx, y: zy }); if (zug.spur.length > 12) zug.spur.shift();
  const mit = (d, plus, minus) => d > 0 ? Math.min(d, plus ? .5 : .08) : Math.max(d, minus ? -.5 : -.08);
  const ox = zx - k.x, oy = zy - k.y, waag = Math.abs(ox) >= Math.abs(oy);
  let nachX = k.achse === "v" ? 0 : mit(ox, frei(st, zug.bel, zug.i, k.x + 1, k.y), frei(st, zug.bel, zug.i, k.x - 1, k.y));
  let nachY = k.achse === "h" ? 0 : mit(oy, frei(st, zug.bel, zug.i, k.x, k.y + 1), frei(st, zug.bel, zug.i, k.x, k.y - 1));
  if (waag) nachY = Math.max(-.08, Math.min(.08, nachY)); else nachX = Math.max(-.08, Math.min(.08, nachX));
  setzeLage(zug.g, k.x + nachX, k.y + nachY);
});
function loslassen(e) {
  if (!zug || (e && e.pointerId !== zug.id)) return;
  const k = st.bloecke[zug.i];
  torAus();
  // Von selbst hinaus: Der Weg zum Tor ist frei und der Block steht schon am Rand oder wurde mit Schwung Richtung Tor gezogen
  const t = torFuer(st, zug.bel, zug.i, k.x, k.y);
  if (t >= 0) {
    const tor = st.tore[t], { w, h } = masse(k.zellen), jetzt = performance.now();
    const amRand = { o: k.y === 0, u: k.y + h === st.rows, l: k.x === 0, r: k.x + w === st.cols }[tor.seite];
    const alt = zug.spur.find(q => jetzt - q.t < 160) || zug.spur[zug.spur.length - 1], neu = zug.spur[zug.spur.length - 1];
    const schwung = alt && neu ? { o: alt.y - neu.y, u: neu.y - alt.y, l: alt.x - neu.x, r: neu.x - alt.x }[tor.seite] : 0;
    // Am Rand vor dem eigenen Tor parken bringt nie etwas (Hinaus schadet nie), also gleitet er dann immer hinaus
    if (amRand || schwung > .3) { raus(t); return; }
  }
  zug.g.classList.remove("zieht"); setzeLage(zug.g, k.x, k.y);
  if (k.x !== zug.x0 || k.y !== zug.y0) { verlauf.push(zug.vorher); zuege++; tippWeg(); anzeige(); }
  zug = null;
}
svg.addEventListener("pointerup", loslassen); svg.addEventListener("pointercancel", loslassen);
addEventListener("blur", () => loslassen());

function raus(t) {
  const { i, g } = zug, k = st.bloecke[i], tor = st.tore[t], { w, h } = masse(k.zellen);
  verlauf.push(zug.vorher); zuege++; zug = null; tippWeg(); torAus();
  g.classList.remove("zieht"); g.classList.add("raus");
  const [dx, dy] = { o: [0, -(h + 1)], u: [0, h + 1], l: [-(w + 1), 0], r: [w + 1, 0] }[tor.seite];
  setzeLage(g, k.x + dx, k.y + dy); g.style.opacity = 0;
  k.weg = true;
  klang(300, .3, "triangle", .09, 900); ruckel(15);
  setTimeout(() => { g.style.display = "none"; }, 400);
  sperrenNeu();
  anzeige();
  if (fertig(st)) gewonnen();
}
const torAus = () => svg.querySelectorAll(".tor.aktiv").forEach(t => t.classList.remove("aktiv"));
// Gesperrter Block angetippt: kurz wackeln und erklären, warum er nicht geht
function neinSagen(i) {
  const k = st.bloecke[i], g = gruppen[i];
  g.classList.remove("nein"); void g.getBBox(); g.classList.add("nein"); setTimeout(() => g.classList.remove("nein"), 450);
  klang(180, .12, "triangle", .06, 140); ruckel(25);
  const rest = k.eis ? k.eis - draussen(st) : 0;
  if (rest > 0) hinweis(t(rest === 1 ? "hinweis.eis1" : "hinweis.eis", { n: rest }), 2400);
  else hinweis(t("hinweis.schloss"), 2400);
}
// Nach jedem Hinaus: Eis-Zahlen und Schlösser neu zeichnen, frei gewordene Blöcke hüpfen kurz
function sperrenNeu() {
  st.bloecke.forEach((k, j) => {
    if (k.weg || !(k.eis || k.schloss != null || st.bloecke.some(b => b.schloss === j))) return;
    const g = gruppen[j], war = g.dataset.zu === "1", jetzt = gesperrt(st, j);
    g.replaceChildren(blockForm(k, "f", st)); g.dataset.zu = jetzt ? 1 : 0;
    if (war && !jetzt) { g.classList.add("frei"); setTimeout(() => g.classList.remove("frei"), 700); klang(880, .15, "sine", .07, 1320, .25); }
  });
}
function zerschlage(i) {
  const g = gruppen[i], k = st.bloecke[i];
  verlauf.push({ st: kopie(st), zuege }); k.weg = true; spiel.hammer--; hammerAn = false; sichere(); tippWeg();
  const { w, h } = masse(k.zellen);
  g.style.transformOrigin = `${k.x + w / 2}px ${k.y + h / 2}px`; g.classList.add("weg"); g.style.transform += " scale(.2)";
  klang(140, .25, "square", .1, 60); ruckel([20, 30, 20]);
  setTimeout(() => { g.style.display = "none"; }, 320);
  sperrenNeu();
  anzeige();
  if (fertig(st)) gewonnen();
}

/* ---------- Konfetti ---------- */
function konfetti() {
  const c = $("konfetti"), g = c.getContext("2d"), dpr = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; g.scale(dpr, dpr);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const teile = Array.from({ length: 90 }, () => ({ x: innerWidth / 2, y: innerHeight * .4, vx: (Math.random() - .5) * 9, vy: -Math.random() * 11 - 3, r: Math.random() * 6, f: FARBEN[Math.floor(Math.random() * FARBEN.length)].farbe, s: 5 + Math.random() * 5 }));
  let t = 0;
  (function schritt() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of teile) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .15; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.f; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }
    if (++t < 110) requestAnimationFrame(schritt); else g.clearRect(0, 0, innerWidth, innerHeight);
  })();
}

/* ---------- Bild auf der Startseite: ein Block gleitet durch sein Tor ---------- */
function malStartbild() {
  const b = $("bild"); b.innerHTML = "";
  b.setAttribute("viewBox", `${-RAND} ${-RAND} ${3 + 2 * RAND} ${3 + 2 * RAND}`);
  malBrett(b, "s", 3, 3, [{ seite: "r", start: 0, len: 2, farbe: "gelb" }, { seite: "l", start: 1, len: 1, farbe: "blau" }, { seite: "u", start: 0, len: 1, farbe: "rot" }]);
  const deko = [{ farbe: "rot", zellen: [[0, 0], [0, 1]], x: 0, y: 0 }, { farbe: "blau", zellen: [[0, 0]], x: 1, y: 2 }];
  for (const k of deko) { const g = el("g", { transform: `translate(${k.x} ${k.y})` }); g.append(blockForm(k, "s")); b.append(g); }
  const wander = el("g"); wander.append(blockForm({ farbe: "gelb", zellen: [[0, 0], [1, 0], [0, 1], [1, 1]] }, "s"));
  wander.append(el("animateTransform", { attributeName: "transform", type: "translate", values: "1 0;1 0;1 0;4.3 0;4.3 0;1 0", keyTimes: "0;.3;.45;.75;.8;1", dur: "3.2s", repeatCount: "indefinite" }));
  wander.append(el("animate", { attributeName: "opacity", values: "1;1;1;0;0;1", keyTimes: "0;.3;.5;.72;.8;1", dur: "3.2s", repeatCount: "indefinite" }));
  b.append(wander);
}

/* ---------- Level-Karte ----------
   10 Kapitel à 50 Level (Meeres-Namen passend zum Ozean-Look), danach Endlos. Spielbar ist jedes Level bis zum
   aktuellen. Level x5 = Atempause (grüner Punkt), Level x0 = Meilenstein (goldener Rand). */
const KAPITEL_NAMEN = ["lagune", "riff", "stroemung", "korallen", "gezeiten", "brandung", "perlen", "tiefsee", "sturm", "abgrund"].map(k => "kapitel." + k);
let kartenKapitel = 0;
function zeigeKarte(c = Math.floor((Math.min(spiel.level, ANZAHL + 1) - 1) / KAPITEL)) {
  zeitStop();
  const anzahlKap = KAPITEL_NAMEN.length + (spiel.level > ANZAHL ? 1 : 0);
  kartenKapitel = Math.max(0, Math.min(anzahlKap - 1, c));
  $("start").hidden = true; $("spiel").hidden = true; $("gewonnen").hidden = true; $("karte").hidden = false;
  ansicht = "karte"; menueSichtbar(true);
  $("karteSterne").textContent = spiel.sterne;
  const k = $("kapitel"); k.innerHTML = "";
  for (let i = 0; i < anzahlKap; i++) {
    const b = document.createElement("button"), erstes = i * KAPITEL + 1, endlos = i === KAPITEL_NAMEN.length;
    const sterne = endlos ? 0 : Array.from({ length: KAPITEL }, (_, j) => spiel.best[erstes + j] || 0).reduce((a, x) => a + x, 0);
    b.innerHTML = `${endlos ? t("karte.endlos") : i + 1 + " · " + t(KAPITEL_NAMEN[i])}<small>${endlos ? t("karte.ab", { n: ANZAHL + 1 }) : sterne + " / " + KAPITEL * 3 + " ★"}</small>`;
    b.className = (i === kartenKapitel ? "an" : "") + (erstes > spiel.level ? " zu" : "");
    b.addEventListener("click", () => { if (erstes > spiel.level) { hinweis(t("karte.erst", { n: erstes - 1 })); return; } klang(660); zeigeKarte(i); });
    k.append(b);
  }
  k.children[kartenKapitel]?.scrollIntoView({ inline: "center", block: "nearest" });
  const endlos = kartenKapitel === KAPITEL_NAMEN.length;
  $("karteTitel").textContent = endlos ? t("karte.endlos") : t("karte.kapitel", { n: kartenKapitel + 1, name: t(KAPITEL_NAMEN[kartenKapitel]) });
  const g = $("kacheln"); g.innerHTML = "";
  const von = endlos ? ANZAHL + 1 : kartenKapitel * KAPITEL + 1, bis = endlos ? Math.max(spiel.level, von) + 4 : von + KAPITEL - 1;
  for (let nr = von; nr <= bis; nr++) {
    const b = document.createElement("button"), s = spiel.best[nr] || 0, zu = nr > spiel.level && !s;
    b.className = "kachel" + (zu ? " zu" : "") + (nr === spiel.level ? " jetzt" : "") + (nr % 10 === 5 ? " pause" : "") + (nr % 10 === 0 ? " mark" : "");
    b.innerHTML = `${nr}<span class="st">${s ? [1, 2, 3].map(n => `<svg viewBox="0 0 24 24"><use href="#i-stern${n <= s ? "" : "-aus"}"/></svg>`).join("") : ""}</span>`;
    b.setAttribute("aria-label", zu ? t("karte.gesperrt", { n: nr }) : t("karte.kachel", { n: nr, s }));
    b.addEventListener("click", () => { if (zu) { hinweis(t("karte.zu")); return; } ton(); starteLevel(nr); });
    g.append(b);
  }
  g.querySelector(".jetzt")?.scrollIntoView({ block: "center" });
  $("karteFuss").textContent = endlos ? t("karte.endlosText", { n: ANZAHL }) : t("allg.level", { n: `${von}–${bis}` });
}
$("karteBtn").addEventListener("click", () => { ton(); zeigeKarte(); });
$("karteZurueck").addEventListener("click", zumStart);

/* ---------- Freiwilliges Video: +1 Hammer oder +1 Tipp ---------- */
let videoFuer = null;
function videoAnbieten(was) {
  if (!videoMoeglich()) return;
  videoFuer = was;
  $("videoTitel").textContent = t(was === "hammer" ? "video.hammerTitel" : "video.tippTitel");
  $("videoText").textContent = t("video.text");
  $("videoKarte").hidden = false;
}
$("videoNein").addEventListener("click", () => { $("videoKarte").hidden = true; });
$("videoJa").addEventListener("click", async () => {
  $("videoJa").disabled = true;
  const r = await zeigeBelohnungsvideo();
  $("videoJa").disabled = false; $("videoKarte").hidden = true;
  if (r === "earned") {
    if (videoFuer === "hammer") spiel.hammer++; else spiel.tipp++;
    sichere(); anzeige(); klang(880, .2, "triangle", .08, 1320);
    hinweis(t(videoFuer === "hammer" ? "gew.plusHammer" : "gew.plusTipp"));
  } else if (r === "unavailable") hinweis(t("video.fehler"), 2600);
});

/* ---------- Kauf „Werbung entfernen“ ---------- */
let werbefrei = false;
async function kaufZeigen() {
  $("kaufJa").textContent = t("kauf.knopfOhnePreis"); $("kaufKarte").hidden = false;
  const preis = await preisHolen(); if (preis) $("kaufJa").textContent = t("kauf.knopf", { preis });
}
$("werbefreiBtn").addEventListener("click", () => { ton(); void kaufZeigen(); });
$("kaufNein").addEventListener("click", () => { $("kaufKarte").hidden = true; });
$("kaufJa").addEventListener("click", async () => {
  $("kaufJa").disabled = true;
  const r = await werbungEntfernen();
  $("kaufJa").disabled = false;
  if (r.ok && r.werbefrei) { werbefrei = true; $("kaufKarte").hidden = true; hinweis(t("kauf.danke"), 3000); zumStart(); }
  else hinweis(t(r.ok ? "kauf.fehler" : r.grund === "abgebrochen" ? "kauf.abgebrochen" : "kauf.fehler"), 2600);
});

/* ---------- Einstellungen ---------- */
function zeile(text, inhalt) {
  const z = document.createElement("div"); z.className = "zeile";
  const l = document.createElement("span"); l.textContent = text; z.append(l, inhalt); return z;
}
function schalter(an, aendern) {
  const b = document.createElement("button"); b.className = "schalter"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(an));
  b.addEventListener("click", () => { const neu = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(neu)); aendern(neu); });
  return b;
}
function wahl(text, weiter) {
  const b = document.createElement("button"); b.className = "wahl"; b.textContent = text;
  b.addEventListener("click", () => { weiter(); einstellungen(); }); return b;
}
function einstellungen() {
  const liste = $("einstListe"); liste.innerHTML = "";
  liste.append(zeile(t("einst.ton"), schalter(spiel.ton, v => { spiel.ton = v; sichere(); if (v) klang(660); })));
  liste.append(zeile(t("einst.vibration"), schalter(spiel.vibration, v => { spiel.vibration = v; sichere(); ruckel(15); })));
  liste.append(zeile(t("einst.zeit"), schalter(!!spiel.zeit, v => { spiel.zeit = v; sichere(); })));
  liste.append(zeile(t("start.stil"), wahl(t(STILE[spiel.stil]), () => { const n = Object.keys(STILE); spiel.stil = n[(n.indexOf(spiel.stil) + 1) % n.length]; sichere(); zeigeStil(); })));
  liste.append(zeile(t("start.look"), wahl(t(LOOKS[spiel.look].name), () => { const n = Object.keys(LOOKS); spiel.look = n[(n.indexOf(spiel.look) + 1) % n.length]; sichere(); zeigeLook(); })));
  const sel = document.createElement("select"); sel.setAttribute("aria-label", t("einst.sprache"));
  for (const sp of SPRACHEN) { const o = document.createElement("option"); o.value = sp.code; o.textContent = sp.name; o.selected = sp.code === sprache(); sel.append(o); }
  sel.addEventListener("change", () => setzeSprache(sel.value));
  liste.append(zeile(t("einst.sprache"), sel));
  $("wiederherBtn").hidden = !kaufMoeglich();
  void einwilligungAenderbar().then(ja => { $("werbeEinstBtn").hidden = !ja; });
  $("versionText").textContent = t("einst.version", { v: pkg.version });
}
$("einstBtn").addEventListener("click", () => { ton(); einstellungen(); $("einstKarte").hidden = false; });
$("einstOk").addEventListener("click", () => { $("einstKarte").hidden = true; zumStart(); });
$("werbeEinstBtn").addEventListener("click", () => void einwilligungAendern());
$("wiederherBtn").addEventListener("click", async () => {
  const r = await kaeufeWiederherstellen();
  if (r.ok && r.werbefrei) { werbefrei = true; hinweis(t("kauf.wiederhergestellt")); } else hinweis(t(r.ok ? "kauf.nichtsGefunden" : "kauf.fehler"));
});

/* ---------- Texte in der Seite (data-t, data-ta) ---------- */
function texteSetzen() {
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll("[data-ta]").forEach(e => { e.setAttribute("aria-label", t(e.dataset.ta)); });
}
beiSprachwechsel(() => {
  texteSetzen(); zeigeStil(); zeigeLook(); einstellungen();
  if (ansicht === "karte") zeigeKarte(kartenKapitel); else if (ansicht === "spiel") anzeige(); else zumStart();
});

/* ---------- Start ---------- */
let ansicht = "start";
if (param.get("level")) { spiel.level = Math.max(spiel.level, +param.get("level")); }
texteSetzen();
zeigeLook();
zeigeStil();
zumStart();
// Werbung und Kauf nur in der App; der Banner steht nur auf Start und Level-Karte
aufBannerHoehe(px => document.documentElement.style.setProperty("--banner", px + "px"));
void starteWerbung().then(() => menueSichtbar(ansicht !== "spiel"));
void werbefreiPruefen().then(frei => { if (frei) { werbefrei = true; if (ansicht === "start") zumStart(); } });
// Android: Zurück-Taste führt Schritt für Schritt zum Start, dort schließt sie die App
if (Capacitor.isNativePlatform()) {
  void import("@capacitor/app").then(({ App }) => App.addListener("backButton", () => {
    const offen = ["einstKarte", "kaufKarte", "videoKarte", "neuKarte"].find(id => !$(id).hidden);
    if (offen) { $(offen).hidden = true; return; }
    if (ansicht === "start") void App.exitApp(); else zumStart();
  }));
}
window.FT = { spiel, starteLevel, zeigeKarte, einstellungen, zustand: () => ({ st, zuege, L }), loese, gesperrt, setzeZeit: s => { zeitRest = s; },
  // nur für Store-Bilder und Tests: Gewinn-Fenster mit Zügen = Ziel zeigen
  zeigeGewinn: () => { zuege = L.par; gewonnen(); } };
}
