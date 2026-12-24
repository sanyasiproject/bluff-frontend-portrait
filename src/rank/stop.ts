// Stop and Leave: whoever gives up a game comes last in rank, so the confirms say it before the tap. The same file in both apps.
import type { RoomView } from '../types';
import { RANK_UI } from './text';

interface StopWords {
  title: string;
  body: string;
  action: string;
}

/** the app's own Stop words with the rank cost in them, when stopping would place me last (older servers: never) */
export function withRank<T extends StopWords>(view: Pick<RoomView, 'stopCostsRank' | 'stopEndsAll' | 'strict' | 'fee'>, words: T, priced?: string): T {
  if (!view.stopCostsRank) return words;
  // a stake or a cup has its own words about what stopping costs
  if (view.stopEndsAll || view.strict) return { ...words, body: `${words.body} ${RANK_UI.alsoLast}` };
  return { ...words, title: RANK_UI.stopTitle, body: priced ? `${RANK_UI.stopBody} ${priced}` : RANK_UI.stopBody };
}

/** the Leave confirm's extra words, or null when leaving moves no rank */
export const leaveRank = (view: Pick<RoomView, 'stopCostsRank'>): string | null => (view.stopCostsRank ? RANK_UI.leave : null);
