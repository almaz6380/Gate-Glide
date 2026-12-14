// Vibration ueber @capacitor/haptics (iPhone: Taptic Engine). Im Browser tut es,
// was der Browser kann. Fehler werden geschluckt: Vibration darf das Spiel nie anhalten.
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

import { lies, schreib } from './speicher.ts';

let an = lies<boolean>('vibration', true);
export function vibrationAn(): boolean { return an; }
export function setzeVibration(v: boolean) { an = v; schreib('vibration', v); if (v) tippen(); }

export function tippen(): void { if (an) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {}); }
export function stoss(): void { if (an) Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}); }
export function schwer(): void { if (an) Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}); }
export function erfolg(): void { if (an) Haptics.notification({ type: NotificationType.Success }).catch(() => {}); }
export function warnung(): void { if (an) Haptics.notification({ type: NotificationType.Warning }).catch(() => {}); }
