// dev only: ?learnPreview=barsaat opens a game's sample; &c=2&s=1 that case and step, &still no clock
import { gameInfo, type GameKind } from '../types';
import { LearnSheet } from './LearnSheet';

// read now: the app may tidy the address bar first
const q = new URLSearchParams(location.search);

export function LearnPreview() {
  const kind = gameInfo((q.get('learnPreview') || 'barsaat') as GameKind).kind;
  return <LearnSheet kind={kind} onClose={() => {}} onPlay={() => {}} start={{ c: Number(q.get('c') ?? 0), s: Number(q.get('s') ?? 0) }} still={q.has('still')} />;
}
