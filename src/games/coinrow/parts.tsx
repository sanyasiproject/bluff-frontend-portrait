// Upright pieces shared by the coin, pile, chocolate and domino tables: the strip's toast, a share bar and the podium for totals
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { RoomView } from '../../types';
import { PartyPodium } from '../dots/PartyPodium';
import type { PartyToast } from '../dots/party';

/** a short toast for the strip, cleared after a moment */
export function useSay(ms = 1900): [PartyToast | null, (text: string, tone: PartyToast['tone']) => void] {
  const [toast, setToast] = useState<PartyToast | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), ms);
    return () => window.clearTimeout(id);
  }, [toast]);
  return [toast, (text, tone) => setToast({ key: ++seq.current, text, tone })];
}

/** each player's share of everything taken, in their colours */
export function ShareStrip({ parts, total }: { parts: { id: string; n: number; color: string }[]; total: number }) {
  const rest = total - parts.reduce((a, p) => a + p.n, 0);
  return (
    <div className="rc-share" aria-hidden>
      {parts.map((p) => (p.n > 0 ? <i key={p.id} style={{ flexGrow: p.n, background: p.color } as CSSProperties}><b>{p.n}</b></i> : null))}
      {rest > 0 && <i className="rest" style={{ flexGrow: rest }} />}
    </div>
  );
}

/** the podium in seat colours: players by place, a line each, the game's recap under it */
export function MindPodium({ view, order, placeOf, colorOf, sub, recap, onDone }: { view: RoomView; order: string[]; placeOf: (id: string) => number; colorOf: (id: string) => string; sub: (id: string) => string; recap: ReactNode; onDone: () => void }) {
  const ranking = [...order].sort((a, b) => placeOf(a) - placeOf(b) || order.indexOf(a) - order.indexOf(b));
  return <PartyPodium view={view} ranking={ranking} colorOf={colorOf} sub={sub} onDone={onDone} recap={recap} />;
}
