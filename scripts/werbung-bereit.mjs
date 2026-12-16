#!/usr/bin/env node
// Prueft vor einem Store-Upload, ob Werbung und Kauf scharf geschaltet sind
// (aus LoonPop uebernommen, 07.12.2026).
//
//   node scripts/werbung-bereit.mjs android|ios
//
// ⚠ Ein Build mit Googles Test-IDs im Store zeigt allen Spielern Testanzeigen
// und verdient nichts. Das faellt erst auf, wenn die Version schon live ist,
// deshalb bricht der Workflow ab. Der Kauf „Werbung entfernen“ laeuft direkt
// ueber Apple/Google und braucht keinen Schluessel (16.12.2026).
import { readFileSync } from 'node:fs';

const plattform = process.argv[2];
if (!['android', 'ios'].includes(plattform)) {
  console.error('Aufruf: node scripts/werbung-bereit.mjs android|ios');
  process.exit(2);
}

const TEST_KONTO = 'ca-app-pub-3940256099942544';
const fehler = [];
const werbung = readFileSync('src/lib/werbung.ts', 'utf8');

if (/const MIT_TESTANZEIGEN = true/.test(werbung)) {
  fehler.push('src/lib/werbung.ts: MIT_TESTANZEIGEN steht noch auf true');
}
const live = werbung.match(/const LIVE = \{[\s\S]*?\n\};/)?.[0] ?? '';
const block = live.match(new RegExp(`${plattform}: \\{([^}]*)\\}`))?.[1] ?? '';
for (const art of ['vollbild']) {  // kein Banner (16.12.2026)
  const id = block.match(new RegExp(`${art}: '([^']*)'`))?.[1] ?? '';
  if (!/^ca-app-pub-\d+\/\d+$/.test(id)) fehler.push(`src/lib/werbung.ts: LIVE.${plattform}.${art} fehlt`);
}
// Das Video „+1 Hammer/Tipp“ ist freiwillig: Ohne ID fehlt nur der Knopf.
// Deshalb nur eine Warnung, kein Abbruch (22.11.2026).
const rewarded = block.match(/rewarded: '([^']*)'/)?.[1] ?? '';
if (!rewarded) {
  console.warn(`Hinweis: LIVE.${plattform}.rewarded ist leer — das Video für Extras fehlt in diesem Build.`);
} else if (!/^ca-app-pub-\d+\/\d+$/.test(rewarded)) {
  fehler.push(`src/lib/werbung.ts: LIVE.${plattform}.rewarded hat kein gueltiges Format`);
}

const nativ = plattform === 'android'
  ? readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8')
  : readFileSync('ios/App/App/Info.plist', 'utf8');
if (nativ.includes(TEST_KONTO)) {
  fehler.push(plattform === 'android'
    ? 'AndroidManifest.xml: AdMob-App-ID ist noch Googles Test-ID'
    : 'Info.plist: GADApplicationIdentifier ist noch Googles Test-ID');
}

if (fehler.length) {
  console.error('Werbung/Kauf nicht bereit fuer den Store:\n  - ' + fehler.join('\n  - '));
  process.exit(1);
}
console.log(`Werbung und Kauf fuer ${plattform} bereit.`);
