// dev only: ?learnPreview=barsaat opens a game's sample; &c=2&s=1 that case and step, &still no clock. The event "lx" with [case, step] jumps there
import { useEffect, useState } from 'react';
import { gameInfo, type GameKind } from '../types';
import { LearnSheet } from './LearnSheet';

// read now: the app may tidy the address bar first
const q = new URLSearchParams(location.search);

export function LearnPreview() {
  const kind = gameInfo((q.get('learnPreview') || 'barsaat') as GameKind).kind;
  const [at, setAt] = useState({ c: Number(q.get('c') ?? 0), s: Number(q.get('s') ?? 0) });
  useEffect(() => {
    const jump = (e: Event) => {
      const [c, s] = (e as CustomEvent<[number, number]>).detail;
      setAt({ c, s });
    };
    window.addEventListener('lx', jump);
    return () => window.removeEventListener('lx', jump);
  }, []);
  return <LearnSheet key={`${at.c}.${at.s}`} kind={kind} onClose={() => {}} onPlay={() => {}} start={at} still={q.has('still')} />;
}
