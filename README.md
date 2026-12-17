# Gate Glide

Ein Schiebe-Puzzle für iPhone, Android und den Browser: Schieb jeden farbigen Block durch das Tor seiner Farbe.

- 500 Level in 10 Kapiteln, danach endlos neue Level.
- Eis, Schlüssel und Schloss, Blöcke, die nur in eine Richtung gleiten.
- Hilfen: Zurück, Hammer, Tipp. Sterne für wenige Züge, zuschaltbares Zeitlimit.
- Vier Looks, vier Block-Stile, 13 Sprachen, offline spielbar.

Im Browser: https://almaz6380.github.io/Gate-Glide/

## Entwickeln

```bash
npm install
npm run dev                   # lokal ausprobieren
npm test                      # Level, Sprachen, Store-Texte
npm run build && npm run ui   # simuliertes iPhone, Bilder in tests/screenshots/
```

Vite + TypeScript, Capacitor 8 für die Apps. Wie die App in die Stores kommt: `docs/store.md`.
Arbeitsanweisung für Claude Code: `CLAUDE.md`, Stand: `UEBERGABE.md`.

Schrift: Baloo 2 (SIL Open Font License, über `@fontsource/baloo-2`). Bilder: eigene, mit Gemini erstellt.
