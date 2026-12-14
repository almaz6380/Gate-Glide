import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Reverse-Domain nach Betreiber (Konvention wie at.gallab.loonpop, at.gallab.gateglide)
  appId: 'at.gallab.gateglide',
  appName: 'Gate Glide',
  webDir: 'dist',
  // Farbe des Ozeans, sonst blitzt beim Start kurz Weiss auf.
  backgroundColor: '#05202f',
};

export default config;
