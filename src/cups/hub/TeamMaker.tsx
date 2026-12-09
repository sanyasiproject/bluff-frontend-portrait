// Team cups in the lobby: team cards in their colours, players without a partner, tap two to pair (host), 🎲 random teams
import { useState, type CSSProperties } from 'react';
import { Avatar } from '../../components/Avatar';
import { cx } from '../../lib/cards';
import { CUP_TEAM_LOOKS, type CupEntrant, type CupView } from '../../types';
import { Section } from '../bits';
import { cupToast } from '../kit';
import type { CupsSource } from '../source';

type Pair = [string, string];

/** the teams as pairs of account ids, in team order */
const pairsOf = (cup: CupView): Pair[] => cup.teams.map((t) => [t.members[0], t.members[1]] as Pair);

/** a new set of pairs after the host tapped a then b: pair two free players, swap a player in, or swap across teams */
export function repair(pairs: Pair[], free: string[], a: string, b: string): { pairs: Pair[]; free: string[] } {
  const at = (id: string) => pairs.findIndex((p) => p.includes(id));
  const ia = at(a);
  const ib = at(b);
  const next = pairs.map((p) => [...p] as Pair);
  let left = [...free];
  if (ia < 0 && ib < 0) {
    next.push([a, b]);
    left = left.filter((id) => id !== a && id !== b);
  } else if (ia >= 0 && ib >= 0) {
    if (ia === ib) {
      // two of one team: break it up
      next.splice(ia, 1);
      left.push(a, b);
    } else {
      next[ia][next[ia].indexOf(a)] = b;
      next[ib][next[ib].indexOf(b)] = a;
    }
  } else {
    const [inTeam, out, team] = ia >= 0 ? [a, b, ia] : [b, a, ib];
    next[team][next[team].indexOf(inTeam)] = out;
    left = [...left.filter((id) => id !== out), inTeam];
  }
  return { pairs: next, free: left };
}

/** everyone in random pairs (an odd one stays free) */
function randomPairs(ids: string[]): Pair[] {
  const pool = [...ids];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const out: Pair[] = [];
  for (let i = 0; i + 1 < pool.length; i += 2) out.push([pool[i], pool[i + 1]]);
  return out;
}

function Person({ e, meId, hostId, picked, onTap }: { e: CupEntrant | null; meId: string | null; hostId: string; picked: boolean; onTap?: () => void }) {
  if (!e)
    return (
      <span className="cup-tm-person empty">
        <i aria-hidden>?</i>
        <small>Partner left · pair again</small>
      </span>
    );
  const body = (
    <>
      <Avatar name={e.name} avatar={e.avatar} size="sm">
        {e.online && <i className="cup-online-dot" aria-hidden />}
      </Avatar>
      <b data-no-translate>{e.name}</b>
      {e.id === hostId && <span className="cup-crown" aria-label="Host">👑</span>}
      {e.id === meId && <em className="cup-you">You</em>}
    </>
  );
  return onTap ? (
    <button type="button" className={cx('cup-tm-person', picked && 'picked', e.id === meId && 'me')} aria-pressed={picked} onClick={onTap}>
      {body}
    </button>
  ) : (
    <span className={cx('cup-tm-person', e.id === meId && 'me')}>{body}</span>
  );
}

/** team cards with two spots each, then the players still free; the host taps two players to pair or swap them */
export function TeamMaker({ cup, meId, host, source }: { cup: CupView; meId: string | null; host: boolean; source: CupsSource }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const people = cup.entrants.filter((e) => !e.left);
  const byId = (id: string) => people.find((e) => e.id === id) ?? null;
  const paired = new Set(cup.teams.flatMap((t) => t.members));
  const free = people.filter((e) => !paired.has(e.id));
  const save = async (pairs: Pair[]) => {
    setBusy(true);
    try {
      await source.setTeams(cup.id, pairs.filter((p) => byId(p[0]) && byId(p[1])));
    } catch (err) {
      cupToast(err instanceof Error ? err.message : 'Could not change the teams');
    } finally {
      setBusy(false);
    }
  };
  const tap = (id: string) => {
    if (!host || busy) return;
    if (!picked) return setPicked(id);
    if (picked === id) return setPicked(null);
    setPicked(null);
    void save(repair(pairsOf(cup), free.map((e) => e.id), picked, id).pairs);
  };
  const onTap = (id: string) => () => tap(id);
  const hint = !host ? 'The host makes the teams' : picked ? 'Now tap a partner, or a player to swap' : free.length > 1 ? 'Tap two players to pair them' : 'Tap two players to swap them';
  return (
    <Section
      className="cup-tm"
      icon="🤝"
      title={`Teams · ${cup.teams.length}`}
      hint={hint}
      action={
        host && people.length >= 2 ? (
          <button type="button" className="btn small ghost" disabled={busy} onClick={() => void save(randomPairs(people.map((e) => e.id)))}>
            🎲 Random teams
          </button>
        ) : undefined
      }
    >
      <ul className="cup-tm-teams">
        {cup.teams.map((t, i) => {
          const look = CUP_TEAM_LOOKS[i] ?? t;
          return (
            <li key={t.id} className="cup-tm-team" style={{ '--team': t.color || look.color } as CSSProperties}>
              <span className="cup-tm-team-name" data-no-translate>
                <i aria-hidden>{t.emoji}</i>
                {t.name}
              </span>
              {t.members.map((id) => (
                <Person key={id} e={byId(id)} meId={meId} hostId={cup.hostId} picked={picked === id} onTap={host && byId(id) ? onTap(id) : undefined} />
              ))}
            </li>
          );
        })}
        {cup.teams.length === 0 && <li className="cup-tm-none">No teams yet</li>}
      </ul>
      {free.length > 0 && (
        <div className="cup-tm-free">
          <small>{free.length === 1 ? '1 player needs a partner' : `${free.length} players without a partner`}</small>
          <div className="cup-tm-free-list">
            {free.map((e) => (
              <Person key={e.id} e={e} meId={meId} hostId={cup.hostId} picked={picked === e.id} onTap={host ? onTap(e.id) : undefined} />
            ))}
          </div>
        </div>
      )}
    </Section>
  );
}
