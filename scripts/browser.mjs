// Gemeinsam fuer Bild-Skripte und UI-Test: Chromium starten und die gebaute Seite
// (dist/) ueber `vite preview` bereitstellen.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { preview } from 'vite';

/** ⚠ Im Cloud-Container passt die Playwright-Version nicht zum vorinstallierten Browser. */
export async function browserStarten() {
  try { return await chromium.launch(); } catch (e) {
    const pfad = '/opt/pw-browsers/chromium';
    if (!existsSync(pfad)) throw e;
    const kandidaten = [pfad, ...['chrome-linux/chrome', 'chrome-linux64/chrome'].map((p) => `${pfad}/${p}`)];
    for (const k of kandidaten) { try { return await chromium.launch({ executablePath: k }); } catch { /* naechster */ } }
    const { readdirSync } = await import('node:fs');
    for (const d of readdirSync('/opt/pw-browsers')) {
      for (const p of ['chrome-linux/chrome', 'chrome-linux64/chrome']) {
        const k = `/opt/pw-browsers/${d}/${p}`;
        if (existsSync(k)) return chromium.launch({ executablePath: k });
      }
    }
    throw e;
  }
}

/** Startet `vite preview` auf dist/ und gibt Adresse und Stopp zurueck. */
export async function seiteStarten(port = 4179) {
  if (!existsSync('dist/index.html')) throw new Error('Erst bauen: npm run build');
  const server = await preview({ preview: { port, strictPort: false }, logLevel: 'warn' });
  const url = server.resolvedUrls.local[0];
  return { url, stopp: () => new Promise((r) => server.httpServer.close(r)) };
}
