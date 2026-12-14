import '@fontsource/baloo-2/latin-500.css';
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/latin-800.css';
import './stil.css';
import { Capacitor } from '@capacitor/core';
import { startApp } from './app.js';

startApp();

// Offline im Browser: Service Worker nur auf der Webseite, nie in der App
// (dort liegen die Dateien ohnehin im Paket).
if (!Capacitor.isNativePlatform() && 'serviceWorker' in navigator && location.protocol === 'https:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
