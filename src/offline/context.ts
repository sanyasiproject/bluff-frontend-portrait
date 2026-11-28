import { createContext, useContext } from 'react';

// Tables ask this to hide what needs a server (chat, throws, voice) and to name the end buttons for one phone

export interface OfflineInfo {
  /** chess with "Turn the board" off: the board stays on this seat's side */
  orientSeat: string | null;
}

export const OfflineContext = createContext<OfflineInfo | null>(null);

/** set inside an offline game, null online */
export const useOffline = (): OfflineInfo | null => useContext(OfflineContext);
