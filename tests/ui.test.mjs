// Spielt die gebaute App im simulierten iPhone 13: Startseite, Level 1–3 mit echten Fingerzügen, Gewinn-Fenster,
// Level-Karte, Einstellungen, Sprachwechsel (auch Arabisch von rechts), Eis und Schloss, schweres Level 500,
// Rechtstexte. Im Browser gibt es weder Werbung noch Kauf: Der Knopf „Werbefrei“ muss fehlen.
// Bilder landen in tests/screenshots/ (nicht im Repo). Aufruf: npm run build && npm run ui
import { mkdirSync } from 'node:fs';
import { devices } from 'playwright';
import { browserStarten, seiteStarten } from '../scripts/browser.mjs';

const BILDER = 'tests/screenshots';
mkdirSync(BILDER, { recursive: true });
const { url, stopp } = await seiteStarten(4180);
const browser = await browserStarten();
const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'de-DE' });
await ctx.addInitScript(() => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem('gg_save', JSON.stringify({ ton: false })); } });
const page = await ctx.newPage();
const fehler = [];
page.on('pageerror', (e) => fehler.push(e.message));
page.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
page.on('response', (r) => r.status() >= 400 && fehler.push(r.status() + ' ' + r.url()));
let durchgefallen = 0;
const pruefe = (ok, text) => { console.log(`${ok ? 'OK  ' : 'FAIL'} ${text}`); if (!ok) durchgefallen++; };
const warte = (ms) => page.waitForTimeout(ms);
const bild = (name) => page.screenshot({ path: `${BILDER}/${name}.png` });
const sichtbar = (id) => page.evaluate((id) => !document.getElementById(id).hidden, id);

// Punkt im Spielfeld (Feld-Einheiten) → Bildschirm
const punkt = (x, y) => page.evaluate(([x, y]) => { const s = document.getElementById('feld'), p = s.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(s.getScreenCTM()); return [q.x, q.y]; }, [x, y]);
// Einen Zug des Lösers mit dem Finger ausführen: erst waagrecht, dann senkrecht, dann ggf. hinaus
async function ziehe(m) {
  const z = await page.evaluate((i) => { const { st } = FT.zustand(); return { k: st.bloecke[i], tore: st.tore, cols: st.cols, rows: st.rows }; }, m.i);
  const [cx, cy] = z.k.zellen[0], gx = z.k.x + cx + 0.5, gy = z.k.y + cy + 0.5, tx = m.x + cx + 0.5, ty = m.y + cy + 0.5;
  await page.mouse.move(...await punkt(gx, gy)); await page.mouse.down();
  const wege = [[tx, gy], [tx, ty]];
  if (m.raus !== undefined) {
    const s = z.tore[m.raus].seite, weit = 2 + Math.max(z.cols, z.rows);
    wege.push({ o: [tx, ty - weit], u: [tx, ty + weit], l: [tx - weit, ty], r: [tx + weit, ty] }[s]);
  }
  let [ax, ay] = [gx, gy];
  for (const [bx, by] of wege) {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 4));
    for (let k = 1; k <= n; k++) await page.mouse.move(...await punkt(ax + (bx - ax) * k / n, ay + (by - ay) * k / n));
    [ax, ay] = [bx, by];
  }
  await page.mouse.up(); await warte(80);
}
async function loeseLevel() {
  for (let runde = 0; runde < 60; runde++) {
    const z = await page.evaluate(() => { const { st } = FT.zustand(); const l = FT.loese(st, 20000); return l && l[0]; });
    if (!z) return;
    await ziehe(z);
    if (await page.evaluate(() => FT.zustand().st.bloecke.every((k) => k.weg))) return;
  }
}

await page.goto(url);
await warte(1200);
await bild('01-start');
pruefe(await sichtbar('start'), 'Startseite sichtbar');
pruefe((await page.textContent('#spielenBtn')) === 'Level 1', 'Knopf „Level 1“ auf Deutsch');
pruefe(!(await page.isVisible('#werbefreiBtn')), 'im Browser kein Kauf-Knopf');

// Level 1–3 mit dem Finger
await page.tap('#spielenBtn'); await warte(600);
await bild('02-level1');
for (let nr = 1; nr <= 3; nr++) {
  await loeseLevel(); await warte(700);
  pruefe(await sichtbar('gewonnen'), `Level ${nr} mit Fingerzügen gelöst`);
  if (nr === 1) await bild('03-geschafft');
  await page.tap('#weiterBtn'); await warte(600);
}
pruefe(await page.evaluate(() => JSON.parse(localStorage.getItem('gg_save')).level === 4), 'Fortschritt gespeichert (Level 4)');

// Level-Karte
await page.tap('#menuBtn'); await warte(300);
await page.tap('#karteBtn'); await warte(500);
await bild('04-karte');
const karte = await page.evaluate(() => ({ k: document.querySelectorAll('#kacheln .kachel').length, zu: document.querySelectorAll('#kacheln .kachel.zu').length, kap: document.querySelectorAll('#kapitel button').length }));
pruefe(karte.k === 50 && karte.zu === 46 && karte.kap === 10, `Level-Karte: 10 Kapitel, 50 Kacheln, 46 gesperrt (${JSON.stringify(karte)})`);
await page.tap('#kacheln .kachel:nth-child(2)'); await warte(500);
pruefe(await page.evaluate(() => FT.zustand().L.nr === 2), 'Level 2 aus der Karte gestartet');

// Eis (Level 8) und Schloss (Level 15)
await page.evaluate(() => FT.starteLevel(8)); await warte(700);
pruefe(await sichtbar('neuKarte'), 'Erklärkarte „Neu: Eisblock“');
await bild('05-neu-eis');
await page.tap('#neuOk'); await warte(200);
await loeseLevel(); await warte(700);
pruefe(await sichtbar('gewonnen'), 'Level 8 mit Eis gelöst');
await page.evaluate(() => FT.starteLevel(15)); await warte(700);
await page.tap('#neuOk'); await warte(200);
await loeseLevel(); await warte(700);
pruefe(await sichtbar('gewonnen'), 'Level 15 mit Schloss gelöst');

// Schweres Level aus der festen Liste
await page.evaluate(() => FT.starteLevel(500)); await warte(900);
await bild('06-level500');
pruefe(await page.evaluate(() => FT.zustand().L.bloecke.length >= 12), 'Level 500 geladen');

// Einstellungen und Sprachen
await page.tap('#menuBtn'); await warte(300);
await page.tap('#einstBtn'); await warte(300);
pruefe(await sichtbar('einstKarte'), 'Einstellungen öffnen sich');
await bild('07-einstellungen');
await page.selectOption('#einstListe select', 'en'); await warte(300);
pruefe((await page.textContent('#einstTitel')) === 'Settings', 'Sprache Englisch: Einstellungen heißen „Settings“');
await page.selectOption('#einstListe select', 'ar'); await warte(300);
pruefe(await page.evaluate(() => document.documentElement.dir === 'rtl'), 'Arabisch liest von rechts');
await page.tap('#einstOk'); await warte(300);
await bild('08-arabisch');
pruefe((await page.textContent('#spielenBtn')).includes('المستوى'), 'Startknopf auf Arabisch');
await page.tap('#einstBtn'); await warte(200);
await page.selectOption('#einstListe select', 'de'); await page.tap('#einstOk'); await warte(200);

// Rechtstexte erreichbar
for (const s of ['impressum.html', 'datenschutz.html']) {
  const r = await page.request.get(new URL(s, url).href);
  pruefe(r.ok() && (await r.text()).includes('Gate Glide'), `${s} erreichbar und nennt Gate Glide`);
}

pruefe(fehler.length === 0, `keine Fehler in der Konsole ${fehler.join(' | ')}`);
await browser.close();
await stopp();
console.log(durchgefallen ? `\n${durchgefallen} Prüfung(en) fehlgeschlagen` : '\nAlle Prüfungen bestanden');
process.exit(durchgefallen ? 1 : 0);
