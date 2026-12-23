// The lines over a room's screens: big messages, sounds and throwing back (Hindi: lib/i18n/hi.funLayer.ts). The same file in both apps.
import { THROW_BACK_COUNT } from '../types';

export const LAYER_UI = {
  threw: (name: string) => `${name} threw this`,
  back: `Throw ${THROW_BACK_COUNT} back`,
  close: 'Close',
} as const;
