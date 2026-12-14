// Store-Screenshots, Vorstellungsgrafik und Prüfungsbild für den Kauf, aus der laufenden App.
//
//   npm run build && npm run store:bilder           alle 13 Sprachen
//   SPRACHEN=de,en npm run store:bilder             nur diese
//
// Ergebnis:
//   store-assets/ios/<code>/1-tore.jpg …   1320×2868 (iPhone 6,9", deckt die kleineren ab)
//   store-assets/play/<code>/1-tore.jpg …  1080×2160 (Google Play, ≤ 2:1)
//   store-assets/play/feature.png          1024×500  (Vorstellungsgrafik)
//   store-assets/ios/kauf-pruefung.png     Kauf-Karte (Apple verlangt ein Bild je Kauf)
//
// ⚠ Apple 4.3(a): Das erste Bild zeigt, was es so nur hier gibt (Tore mit Strahl, Eis, Schloss).
// ⚠ Nur iPhone-Bilder: TARGETED_DEVICE_FAMILY = 1, sonst verlangt Apple iPad-Bilder.
import { mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { browserStarten, seiteStarten } from './browser.mjs';

const ALLE = ['de', 'en', 'es', 'fr', 'it', 'pt', 'tr', 'pl', 'ru', 'ja', 'ko', 'zh', 'ar'];
const SPRACHEN = process.env.SPRACHEN ? process.env.SPRACHEN.split(',') : ALLE;
const FORMATE = { ios: { breite: 1320, hoehe: 2868 }, play: { breite: 1080, hoehe: 2160 } };

const UEBERSCHRIFT = {
  de: ['Schieb jeden Block durch sein Tor', 'Eis, Schlüssel und Schloss', '500 Level in 10 Kapiteln', 'Sammle alle Sterne', 'Dein Look, deine Blöcke'],
  en: ['Slide every block through its gate', 'Ice, keys and locks', '500 levels in 10 chapters', 'Collect all the stars', 'Your theme, your blocks'],
  es: ['Desliza cada bloque por su puerta', 'Hielo, llaves y candados', '500 niveles en 10 capítulos', 'Consigue todas las estrellas', 'Tu tema, tus bloques'],
  fr: ['Fais sortir chaque bloc par sa porte', 'Glace, clés et cadenas', '500 niveaux en 10 chapitres', 'Gagne toutes les étoiles', 'Ton thème, tes blocs'],
  it: ['Fai uscire ogni blocco dalla sua porta', 'Ghiaccio, chiavi e lucchetti', '500 livelli in 10 capitoli', 'Raccogli tutte le stelle', 'Il tuo tema, i tuoi blocchi'],
  pt: ['Deslize cada bloco pelo seu portão', 'Gelo, chaves e cadeados', '500 níveis em 10 capítulos', 'Junte todas as estrelas', 'Seu tema, seus blocos'],
  tr: ['Her bloğu kendi kapısından çıkar', 'Buz, anahtar ve kilit', '10 bölümde 500 seviye', 'Bütün yıldızları topla', 'Senin temanın, senin blokların'],
  pl: ['Wyprowadź każdy klocek przez bramę', 'Lód, klucze i kłódki', '500 poziomów w 10 rozdziałach', 'Zbierz wszystkie gwiazdki', 'Twój motyw, twoje klocki'],
  ru: ['Выведи каждый блок в его ворота', 'Лёд, ключи и замки', '500 уровней в 10 главах', 'Собери все звёзды', 'Твоя тема, твои блоки'],
  ja: ['ブロックを同じ色の門へ', '氷、カギ、ロック', '10章・500レベル', '星をぜんぶ集めよう', 'テーマもブロックも選べる'],
  ko: ['블록을 같은 색 게이트로', '얼음, 열쇠, 자물쇠', '10개 장, 500개 레벨', '별을 모두 모아요', '테마와 블록을 내 마음대로'],
  zh: ['把每个方块推出同色的门', '冰块、钥匙和锁', '10章，500关', '收集所有星星', '主题和方块随你选'],
  ar: ['أخرج كل مكعب من بوابته', 'جليد ومفاتيح وأقفال', '500 مستوى في 10 فصول', 'اجمع كل النجوم', 'مظهرك ومكعباتك'],
};
const NAMEN = ['1-tore', '2-eis-schloss', '3-karte', '4-sterne', '5-looks'];

const { url, stopp } = await seiteStarten(4181);
const browser = await browserStarten();

// Spielstand für die Bilder: weit fortgeschritten, viele Sterne
const STAND = (() => {
  const best = {};
  for (let i = 1; i < 137; i++) best[i] = i % 7 === 0 ? 2 : 3;
  return { level: 137, sterne: 380, hammer: 4, tipp: 6, best, ton: false, look: 'ozean', stil: 'matt', gesehen: { eis: true, schloss: true } };
})();

/** Bereitet die App für Bild i vor. */
async function szene(seite, i) {
  await seite.evaluate((i) => {
    document.querySelectorAll('.dialog').forEach((d) => { d.hidden = true; });
    if (i === 0) FT.starteLevel(44);
    else if (i === 1) FT.starteLevel(26);
    else if (i === 2) FT.zeigeKarte(2);
    else if (i === 3) FT.starteLevel(3);
    else { FT.spiel.look = 'nacht'; FT.spiel.stil = 'kristall'; FT.starteLevel(61); }
  }, i);
  await seite.waitForTimeout(900);
  if (i === 0) {
    // Einen Block greifen: die Tore seiner Farbe leuchten auf
    await seite.evaluate(() => {
      const g = document.querySelector('#feld .blk'), f = FT.zustand().st.bloecke[+g.dataset.i].farbe;
      document.querySelectorAll(`#feld .tor[data-farbe="${f}"]`).forEach((t) => t.classList.add('aktiv'));
      g.classList.add('zieht');
    });
  }
  if (i === 3) {
    // Gewinn-Fenster mit drei Sternen
    await seite.evaluate(() => FT.zeigeGewinn());
    await seite.waitForTimeout(1600);
  }
}

async function zusammensetzen(roh, text, f, rtl) {
  // Bild der App in einen Rahmen mit Überschrift setzen (eigene leere Seite)
  const bild = await browser.newPage({ viewport: { width: f.breite, height: f.hoehe }, deviceScaleFactor: 1 });
  const b64 = roh.toString('base64'), rand = Math.round(f.breite * 0.07), kopf = Math.round(f.hoehe * 0.16);
  const appB = f.breite - 2 * rand, appH = f.hoehe - kopf - rand;
  await bild.setContent(`<html dir="${rtl ? 'rtl' : 'ltr'}"><body style="margin:0;width:${f.breite}px;height:${f.hoehe}px;overflow:hidden;
    background:linear-gradient(165deg,#1fa3c2,#0b3f55 50%,#05202f);font-family:'Baloo 2',system-ui,sans-serif">
    <div style="height:${kopf}px;display:flex;align-items:center;justify-content:center;padding:0 ${rand}px;box-sizing:border-box;
      color:#fff;font-weight:800;font-size:${Math.round(f.breite * 0.066)}px;text-align:center;line-height:1.15;text-wrap:balance;text-shadow:0 4px 14px rgba(0,0,0,.35)">${text}</div>
    <div style="margin:0 ${rand}px;width:${appB}px;height:${appH}px;border-radius:${Math.round(f.breite * 0.06)}px;overflow:hidden;
      box-shadow:0 0 0 ${Math.round(f.breite * 0.008)}px rgba(255,255,255,.35),0 30px 80px rgba(0,0,0,.45);
      background:url(data:image/png;base64,${b64}) center/cover no-repeat"></div></body></html>`);
  await bild.evaluate(() => document.fonts.ready);
  const aus = await bild.screenshot({ type: 'jpeg', quality: 90 });
  await bild.close();
  return aus;
}

for (const [store, f] of Object.entries(FORMATE)) {
  // App-Bildschirm im Seitenverhältnis des Rahmens, 3-fach scharf
  const rand = Math.round(f.breite * 0.07), kopf = Math.round(f.hoehe * 0.16);
  const cssB = 390, cssH = Math.round((cssB * (f.hoehe - kopf - rand)) / (f.breite - 2 * rand));
  for (const code of SPRACHEN) {
    const ctx = await browser.newContext({ viewport: { width: cssB, height: cssH }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
    await ctx.addInitScript(([code, stand]) => {
      localStorage.setItem('gg_sprache', JSON.stringify(code));
      localStorage.setItem('gg_save', JSON.stringify(stand));
    }, [code, STAND]);
    const seite = await ctx.newPage();
    await seite.goto(url);
    await seite.waitForFunction(() => window.FT);
    await seite.evaluate(() => document.fonts.ready);
    mkdirSync(`store-assets/${store}/${code}`, { recursive: true });
    for (let i = 0; i < NAMEN.length; i++) {
      await szene(seite, i);
      const roh = await seite.screenshot();
      writeFileSync(`store-assets/${store}/${code}/${NAMEN[i]}.jpg`, await zusammensetzen(roh, UEBERSCHRIFT[code][i], f, code === 'ar'));
    }
    await ctx.close();
    console.log(`${store}/${code}`);
  }
}

// Vorstellungsgrafik (Google Play): Ozean, Logo, Maskottchen und ein echtes Spielfeld
{
  const seite = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await seite.addInitScript((stand) => { localStorage.setItem('gg_sprache', JSON.stringify('de')); localStorage.setItem('gg_save', JSON.stringify(stand)); }, STAND);
  await seite.goto(url);
  await seite.waitForFunction(() => window.FT);
  await seite.evaluate(() => { FT.starteLevel(26); });
  await seite.waitForTimeout(900);
  // Nur das Brett, ohne Seitenhintergrund (sonst schwarze Ecken)
  await seite.addStyleTag({ content: 'html,body,#spiel,.spielflaeche{background:none!important} html::before,html::after,body::before,body::after{display:none!important}' });
  await seite.waitForTimeout(200);
  mkdirSync('store-assets/play', { recursive: true });
  await seite.locator('#feld').screenshot({ path: 'store-assets/play/.brett.png', omitBackground: true });
  execFileSync('python3', ['-c', `
from PIL import Image
bg = Image.open('src/bilder/ozean.jpg').convert('RGBA'); s = max(1024 / bg.width, 500 / bg.height)
bg = bg.resize((round(bg.width * s), round(bg.height * s)), Image.LANCZOS); bg = bg.crop(((bg.width - 1024) // 2, 0, (bg.width - 1024) // 2 + 1024, 500))
logo = Image.open('src/bilder/logo.webp').convert('RGBA'); lb = 520; logo = logo.resize((lb, round(logo.height * lb / logo.width)), Image.LANCZOS)
bg.alpha_composite(logo, (40, (500 - logo.height) // 2))
m = Image.open('src/bilder/maskottchen.webp').convert('RGBA'); m = m.resize((150, round(m.height * 150 / m.width)), Image.LANCZOS)
bg.alpha_composite(m, (40 + lb - 110, (500 + logo.height) // 2 - m.height + 20))
b = Image.open('store-assets/play/.brett.png').convert('RGBA'); h = 440; b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS)
bg.alpha_composite(b, (1024 - b.width - 40, 30))
bg.convert('RGB').save('store-assets/play/feature.png')
import os; os.remove('store-assets/play/.brett.png')
`]);
  // Prüfungsbild für den Kauf (Apple): die Kauf-Karte mit festem Vorschaupreis
  await seite.goto(url + '?kaufvorschau');
  await seite.waitForFunction(() => window.FT);
  await seite.evaluate(() => document.fonts.ready);
  await seite.click('#werbefreiBtn');
  await seite.waitForTimeout(800);
  mkdirSync('store-assets/ios', { recursive: true });
  await seite.screenshot({ path: 'store-assets/ios/kauf-pruefung.png' });
  await seite.close();
  console.log('play/feature.png, ios/kauf-pruefung.png');
}
await browser.close(); await stopp();
