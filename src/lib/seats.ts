import type { PublicPlayer, RoomView, WatcherView } from '../types';

// Shared seats (👥 Pair up): two people play one game seat. Tables read meId as the seat I play for;
// selfId keeps who I am, for chat, voice, host checks, my own results and anything else about me as a person.

/** what a table gets: meId is my seat (my own id, or my side's owner's); selfId is me when they differ */
export type TableView = RoomView & { selfId?: string };

/** the view tables draw: in a game where I share someone's seat, meId becomes that seat (one place: App) */
export function tableViewOf(view: RoomView): TableView {
  if (view.phase === 'lobby' || !view.seatId || view.seatId === view.meId) return view;
  return { ...view, meId: view.seatId, selfId: view.meId };
}

/** me as a person, from the room's view or a table's */
export const selfIdOf = (view: RoomView): string => (view as TableView).selfId ?? view.meId;

/** the seat a member plays for: their own, the seat they share, or null */
export function seatOfMember(view: Pick<RoomView, 'players'>, id: string): string | null {
  if (view.players.some((p) => p.id === id)) return id;
  return view.players.find((p) => p.partners?.includes(id))?.id ?? null;
}

/** the people playing a seat who aren't its entry in players (own name, avatar, voice); empty otherwise */
export const matesOf = (view: Pick<RoomView, 'mates'>) => view.mates ?? [];

/** whose mic a seat's mark shows: the first of its people (entry, then partners) with the mic on, else the entry, else a partner in voice */
export function seatVoiceOf(view: Pick<RoomView, 'mates' | 'sides'> | null | undefined, player: PublicPlayer): PublicPlayer | WatcherView {
  const mates = view ? matesOf(view) : [];
  if (!mates.length) return player;
  // in a game sides[i][0] is the seat; without sides, the seat's partners
  const ids = view?.sides?.find((s) => s[0] === player.id) ?? [player.id, ...(player.partners ?? [])];
  const people = [player, ...mates.filter((m) => m.id !== player.id && ids.includes(m.id))];
  return people.find((p) => p.live && p.mic !== false) ?? (player.live ? player : (people.find((p) => p.live) ?? player));
}

/** a member who shares someone else's seat in this game */
export const sharesSeat = (view: Pick<RoomView, 'players'>, id: string): boolean => view.players.some((p) => p.partners?.includes(id));

/** I play in this game (my own seat or a shared one) */
export const seatedIn = (view: RoomView): boolean => view.players.some((p) => p.id === (view.seatId || view.meId));

/** the watchers who really watch (an older or newer server may list seat partners there too) */
export const watchersOnly = (view: Pick<RoomView, 'players' | 'watchers'>) => view.watchers.filter((w) => !sharesSeat(view, w.id));

/** a member's name as the view has it (a seat partner with no entry of their own: their side's name) */
export function memberName(view: RoomView, id: string): string | null {
  const p = [...view.players, ...view.leftPlayers, ...matesOf(view), ...view.watchers].find((x) => x.id === id);
  return p?.name ?? view.players.find((x) => x.partners?.includes(id))?.name ?? null;
}

/** my own level (a seat partner's own, not the seat owner's) */
export const selfLevelOf = (view: RoomView): number | null => {
  const id = selfIdOf(view);
  return [...view.players, ...matesOf(view), ...view.watchers].find((p) => p.id === id)?.level ?? null;
};

/** my own coin result once the game is saved (every partner of a shared seat has one) */
export const selfResultOf = (view: RoomView) => view.coinResults?.find((r) => r.playerId === selfIdOf(view));

// own names seen in this room (the lobby lists everyone by their own name; in a game a shared seat carries the side's name)
const ownNames = new Map<string, string>();

/** keeps people's own names, so a game can still say "You & Asha"; App calls it with every view */
export function rememberNames(view: RoomView): void {
  for (const p of view.players) if (!p.partners?.length) ownNames.set(p.id, p.name);
  for (const w of [...matesOf(view), ...view.watchers]) ownNames.set(w.id, w.name);
}

/** the others on my seat by their own names ("Asha"); empty when I don't share a seat or their names are unknown */
export function seatMatesOf(view: RoomView): string[] {
  const me = selfIdOf(view);
  const seat = view.players.find((p) => p.id === view.meId || p.partners?.includes(me));
  if (!seat?.partners?.length) return [];
  return [seat.id, ...seat.partners].filter((id) => id !== me).map((id) => ownNames.get(id) ?? '').filter(Boolean);
}

/** "👥 You & Asha" on a shared seat, else null */
export function pairTagOf(view: RoomView): string | null {
  const me = selfIdOf(view);
  const seat = view.players.find((p) => p.id === view.meId || p.partners?.includes(me));
  if (!seat?.partners?.length) return null;
  const mates = seatMatesOf(view);
  return mates.length ? `👥 You & ${mates.join(' & ')}` : '👥 Shared side';
}

/** how many people pay the stake: every seat plus its partners, and those who left */
export const payersOf = (view: Pick<RoomView, 'players' | 'leftPlayers'>): number =>
  view.players.reduce((n, p) => n + 1 + (p.partners?.length ?? 0), 0) + view.leftPlayers.length;

/** a throw or gift between members lands on the seats they play (a partner's on the seat they share) */
export function flightOf(view: RoomView | null, from: string, to: string): { from: string; to: string } {
  if (!view || view.phase === 'lobby') return { from, to };
  return { from: seatOfMember(view, from) ?? from, to: seatOfMember(view, to) ?? to };
}

/** a member's own name ("Asha", never the side's "Asha & Ravi" when it can be helped) */
export const ownNameOf = (view: RoomView, id: string): string | null => ownNames.get(id) ?? memberName(view, id);
