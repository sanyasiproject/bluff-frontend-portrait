// The knockout tree: a column per round, elbow lines, winners' paths in gold, my path cyan, the trophy at the end.
// Shared byte-identical in both apps. The layout is worked out here in em of the bracket's CSS font size (cups-bracket.css).
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useBack } from '../../lib/back';
import { cx } from '../../lib/cards';
import { reducedMotion } from '../../lib/motion';
import type { CupCore, CupMatchView, CupSrc, CupStageView, CupView } from '../../types';
import { SideAvatars, sideLabel, teamOf } from '../bits';
import { finalOf, ordinal, placeOrder, planCup, stageMembers, standings } from '../engine';
import { Trophy } from '../Trophy';
import { cupArt } from '../trophyArt';
import '../../styles/cups.css';
import '../../styles/cups-bracket.css';

export interface BracketProps {
  cup: CupView;
  meSide: string | null;
  onMatch: (id: string) => void;
  /** arranging who plays whom: tap two sides to swap them */
  editable?: { picked: string | null; onTap: (side: string) => void };
  fullscreen?: boolean;
}

// ---------- the model: boxes in columns ----------

type Kind = 'duel' | 'table' | 'bye' | 'group' | 'trophy';
type Tone = 'plain' | 'gold' | 'champ' | 'me' | 'sel';
type BoxStatus = 'live' | 'ready' | 'done' | 'waiting';

/** one line of a box: a side, or where it will come from */
interface Line {
  side: string | null;
  /** while the side isn't known: "Winner of QF 1", "Group A · 1st" */
  hint: string;
  /** a coloured source tag ("A1": Group A's 1st) */
  tag: { text: string; color: string } | null;
  /** at the right: series score, place, points */
  mark: string | null;
  /** group cards: the rank at the left */
  rank: number | null;
  win: boolean;
  out: boolean;
  /** "didn't come", "left" */
  note: string | null;
  /** group cards: inside the cut; cut: the dashed line under this line */
  goes: boolean;
  cut: boolean;
  /** just the hint, no face ("+3 more") */
  plain?: boolean;
  /** a free pass: "🎟️ Free pass" under the name */
  pass?: boolean;
}

interface Box {
  key: string;
  kind: Kind;
  match: CupMatchView | null;
  title: string;
  status: BoxStatus | null;
  /** head, right, while there is no status to show: "Best of 3", "Round 2 of 3" */
  note: string | null;
  lines: Line[];
  col: number;
  x: number;
  /** the centre */
  y: number;
  w: number;
  h: number;
}

interface Col {
  key: string;
  name: string;
  short: string;
  x: number;
  w: number;
}

interface Link {
  key: string;
  d: string;
  tone: Tone;
  dashed: boolean;
}

interface Layout {
  cols: Col[];
  boxes: Box[];
  links: Link[];
  width: number;
  height: number;
  /** the column to open on and the box to centre */
  now: number;
  focus: string | null;
  /** knockout games of 3 or 4: cards without lines; tap a player for their path */
  cards: boolean;
}

/** sizes in em of the bracket's font size (the CSS uses the same numbers) */
const EM = {
  row: 2.15,
  head: 1.6,
  bye: 2.7,
  duel: 11.6,
  table: 12.6,
  byeW: 10.4,
  group: 11.6,
  trophyW: 8.4,
  trophyH: 9.8,
  gapY: 1,
  gapX: 2.8,
  pad: 0.8,
  radius: 0.55,
  teamW: 1.4,
  leagueW: 1.6,
};

/** source tags and group cards: a colour per group, gold for the points table */
const STAGE_TONE: Record<string, string> = { gA: '#a585ff', gB: '#3ee6ff', gC: '#ff6fb5', gD: '#ff9a52', league: '#ffc531' };

const emptyLine = (over: Partial<Line>): Line => ({
  side: null,
  hint: '',
  tag: null,
  mark: null,
  rank: null,
  win: false,
  out: false,
  note: null,
  goes: false,
  cut: false,
  ...over,
});

/** each side's place in a decided match (tied sides share the better place) */
function placesOf(m: CupMatchView): Map<string, number> {
  const out = new Map<string, number>();
  let at = 1;
  for (const g of m.result?.places ?? []) {
    for (const s of g) out.set(s, at);
    at += g.length;
  }
  return out;
}

/** a match's own name; a label several matches share is "Match 7" (cards: "Table 2" of its round) */
function titleOf(core: CupCore, m: CupMatchView, cards: boolean): string {
  if (m.slots.length < 2) return 'Free pass';
  if (core.matches.filter((x) => x.label === m.label).length < 2) return m.label;
  if (!cards) return `Match ${m.no}`;
  const round = core.matches.filter((x) => x.stage === m.stage && x.round === m.round && x.slots.length > 1);
  return `Table ${round.indexOf(m) + 1}`;
}

/** the same in a few letters, for the spots it feeds: "QF 1", "SF 2", "Q1" */
function shortName(core: CupCore, m: CupMatchView, cards: boolean): string {
  const title = titleOf(core, m, cards);
  const qf = /^Quarter-final(?: (\d))?$/.exec(title);
  if (qf) return qf[1] ? `QF ${qf[1]}` : 'QF';
  const sf = /^Semi-final(?: (\d))?$/.exec(title);
  if (sf) return sf[1] ? `SF ${sf[1]}` : 'SF';
  const q = /^Qualifier (\d)$/.exec(title);
  return q ? `Q${q[1]}` : title;
}

/** the side a free pass already gives (known before the cup decides it) */
function passSide(core: CupCore, src: CupSrc | null): string | null {
  if (!src || !('match' in src)) return null;
  const m = core.matches.find((x) => x.id === src.match);
  return m && m.slots.length === 1 ? m.slots[0].side : null;
}

/** where an empty spot's side comes from, in a few words, with a coloured tag for table places */
function hintOf(core: CupCore, src: CupSrc | null, cards: boolean): { hint: string; tag: Line['tag'] } {
  if (!src) return { hint: 'To be decided', tag: null };
  if ('stage' in src) {
    const st = core.stages.find((x) => x.id === src.stage);
    const color = STAGE_TONE[src.stage] ?? STAGE_TONE.league;
    if (st?.kind === 'group') return { hint: `${st.name} · ${ordinal(src.rank)}`, tag: { text: `${st.name.slice(-1)}${src.rank}`, color } };
    return { hint: `Table · ${ordinal(src.rank)}`, tag: { text: `#${src.rank}`, color } };
  }
  const m = core.matches.find((x) => x.id === src.match);
  if (!m) return { hint: 'To be decided', tag: null };
  if (m.slots.length < 2) return hintOf(core, m.slots[0]?.src ?? null, cards);
  const name = shortName(core, m, cards);
  if (m.slots.length > 2 || m.advance > 1) return { hint: `${ordinal(src.place)} of ${name}`, tag: null };
  return { hint: src.place <= Math.max(1, m.advance) ? `Winner of ${name}` : `Loser of ${name}`, tag: null };
}

/** points as text, halves as ½ */
const ptsText = (n: number) => (Number.isInteger(n) ? String(n) : `${Math.floor(n) || ''}½`);

/** a match's lines: its spots, filled or with their source; once decided the places (cards best first) */
function matchLines(core: CupCore, m: CupMatchView, cards: boolean): Line[] {
  const done = m.status === 'done' && !!m.result;
  const how = m.result?.how;
  const places = placesOf(m);
  const absent = m.absent ?? [];
  const through =
    done && how !== 'void'
      ? placeOrder(core, m)
          .filter((s) => !absent.includes(s))
          .slice(0, Math.max(1, m.advance))
      : [];
  const last = m.games[m.games.length - 1];
  const table = m.slots.length > 2;
  const lines = m.slots.map((slot) => {
    const side = slot.side ?? passSide(core, slot.src);
    const { hint, tag } = hintOf(core, slot.src, cards);
    const away = !!side && absent.includes(side);
    const win = !!side && through.includes(side);
    let mark: string | null = null;
    if (side && done && table && !away) mark = ordinal(places.get(side) ?? m.slots.length);
    else if (side && m.slots.length === 2) {
      if (m.bestOf > 1 && m.games.length > 0) mark = String(m.score[side] ?? 0);
      else if (last?.pts && side in last.pts) mark = ptsText(last.pts[side]);
      else if (win) mark = how === 'toss' ? '🪙' : '✓';
    }
    const note = away ? "didn't come" : side && !done && core.gone.includes(side) ? 'left' : null;
    return emptyLine({ side, hint, tag: side ? null : tag, mark, win, out: done && !!side && !win && m.slots.length > 1, note, pass: m.slots.length === 1 });
  });
  if (table && done) {
    const at = (l: Line) => (l.side ? (places.get(l.side) ?? 99) : 99);
    lines.sort((a, b) => at(a) - at(b));
  }
  return lines;
}

function matchBox(core: CupCore, m: CupMatchView, cards: boolean, col: number, fs: number): Box {
  const kind: Kind = m.slots.length < 2 ? 'bye' : m.slots.length > 2 ? 'table' : 'duel';
  const lines = matchLines(core, m, cards);
  // team cups show two faces a side: a little wider
  const w = ((kind === 'bye' ? EM.byeW : kind === 'table' ? EM.table : EM.duel) + (core.settings.teams ? EM.teamW : 0)) * fs;
  const h = (kind === 'bye' ? EM.bye : EM.head + lines.length * EM.row) * fs;
  const note = m.result?.how === 'void' ? 'Nobody came' : m.bestOf > 1 ? `Best of ${m.bestOf}` : null;
  return { key: m.id, kind, match: m, title: titleOf(core, m, cards), status: m.status, note, lines, col, x: 0, y: 0, w, h };
}

/** a group's card (or the points table's): its sides by rank, the cut, how far it has got */
function stageBox(view: CupView, core: CupCore, st: CupStageView, col: number, fs: number): Box {
  const ms = core.matches.filter((m) => m.stage === st.id);
  const given = core === view ? view.tables?.[st.id] : undefined;
  const rows = given?.length ? given : standings(core, st.id);
  const started = rows.some((r) => r.played > 0);
  const order = started ? rows.map((r) => r.side) : stageMembers(core, st.id);
  const byId = new Map(rows.map((r) => [r.side, r] as const));
  const keep = order.length > 8 ? Math.max(st.cut + 1, 4) : order.length;
  const lines = order.slice(0, keep).map((side, i) => {
    const r = byId.get(side);
    const goes = started && !!r?.goesOn;
    return emptyLine({
      side,
      rank: started ? (r?.rank ?? i + 1) : null,
      mark: started ? ptsText(r?.points ?? 0) : null,
      goes,
      win: st.done && goes,
      out: st.done && !goes && st.cut > 0,
      cut: started && st.cut > 0 && i === st.cut - 1 && i < order.length - 1,
      note: core.gone.includes(side) ? 'left' : null,
    });
  });
  if (keep < order.length) lines.push(emptyLine({ hint: `+${order.length - keep} more`, plain: true }));
  const onRound = ms.find((m) => m.status !== 'done')?.round;
  const rounds = new Set(ms.map((m) => m.round)).size;
  const status: BoxStatus | null = st.done
    ? 'done'
    : ms.some((m) => m.status === 'live')
      ? 'live'
      : ms.some((m) => m.status === 'ready')
        ? 'ready'
        : started
          ? 'waiting'
          : null;
  const note = st.done || onRound === undefined || !rounds ? null : `Round ${onRound + 1} of ${rounds}`;
  const title = st.kind === 'league' ? 'Points table' : st.name;
  const w = (EM.group + (st.kind === 'league' ? EM.leagueW : 0) + (core.settings.teams ? EM.teamW : 0)) * fs;
  return { key: st.id, kind: 'group', match: null, title, status, note, lines, col, x: 0, y: 0, w, h: (EM.head + lines.length * EM.row) * fs };
}

/** a round's column name and chip ("Quarter-finals" · "QF"); playoffs go by their matches' names */
function colName(ms: CupMatchView[]): { name: string; short: string } {
  const real = ms.filter((m) => m.slots.length > 1 && m.label !== 'Third place');
  if (real.some((m) => m.phase === 'final')) return { name: 'Final', short: 'F' };
  const phase = real[0]?.phase ?? '';
  if (phase === 'semi') return { name: real.length > 1 ? 'Semi-finals' : 'Semi-final', short: 'SF' };
  if (phase === 'quarter') return { name: 'Quarter-finals', short: 'QF' };
  if (phase === 'r16') return { name: 'Round of 16', short: 'R16' };
  const r = /^r(\d+)$/.exec(phase);
  if (r) return { name: `Round ${r[1]}`, short: `R${r[1]}` };
  const names = [...new Set(real.map((m) => m.label.replace(/^Semi-final \d$/, 'Semi-finals')))];
  const SHORT: Record<string, string> = { 'Qualifier 1': 'Q1', 'Qualifier 2': 'Q2', Eliminator: 'E', 'Semi-finals': 'SF', 'Semi-final': 'SF' };
  const name = names.length > 1 ? names.map((n) => n.replace(/^Qualifier (\d)$/, 'Q$1')).join(' · ') : names[0];
  return { name: name || 'Playoffs', short: names.map((n) => SHORT[n] ?? n).join(' · ') || 'PO' };
}

/** a line right from (x1, y1) to mx, up or down to y2, then right to x2, with rounded corners */
function elbow(x1: number, y1: number, mx: number, y2: number, x2: number, r: number): string {
  const f = (n: number) => Math.round(n * 10) / 10;
  const dy = y2 - y1;
  if (Math.abs(dy) < 0.5) return `M${f(x1)} ${f(y1)}H${f(x2)}`;
  const s = dy > 0 ? 1 : -1;
  const k = Math.max(0, Math.min(r, Math.abs(dy) / 2, mx - x1, x2 - mx));
  return `M${f(x1)} ${f(y1)}H${f(mx - k)}Q${f(mx)} ${f(y1)} ${f(mx)} ${f(y1 + s * k)}V${f(y2 - s * k)}Q${f(mx)} ${f(y2)} ${f(mx + k)} ${f(y2)}H${f(x2)}`;
}

/** the bracket for this cup (core: its matches, or a lobby plan) at font size fs: boxes in columns, their lines, where to open */
function buildLayout(view: CupView, core: CupCore, fs: number, meSide: string | null, sel: string | null): Layout | null {
  const s = core.settings;
  const px = (em: number) => em * fs;
  const cards = s.format === 'knockout' && !s.teams && s.koSize > 2;
  const mainId = s.format === 'league' ? 'po' : 'ko';
  const lead = core.stages.filter((st) => (s.format === 'groups' && st.kind === 'group') || (s.format === 'league' && st.kind === 'league'));
  const main = core.matches.filter((m) => m.stage === mainId);
  const cols: Col[] = [];
  const boxes: Box[] = [];
  if (lead.length) {
    cols.push({ key: 'lead', name: s.format === 'groups' ? 'Groups' : 'Points table', short: s.format === 'groups' ? 'Groups' : 'Table', x: 0, w: 0 });
    for (const st of lead) boxes.push(stageBox(view, core, st, 0, fs));
  }
  for (const round of [...new Set(main.map((m) => m.round))].sort((a, b) => a - b)) {
    const ms = main.filter((m) => m.round === round);
    cols.push({ key: `r${round}`, ...colName(ms), x: 0, w: 0 });
    for (const m of ms) boxes.push(matchBox(core, m, cards, cols.length - 1, fs));
  }
  if (!boxes.length) return null;
  const fin = finalOf(core);
  const finBox = fin?.stage === mainId ? boxes.find((b) => b.match?.id === fin.id) : main.length ? undefined : boxes.find((b) => b.kind === 'group');
  if (finBox) {
    cols.push({ key: 'trophy', name: 'Champion', short: '🏆', x: 0, w: 0 });
    const champ = core.championId ? [emptyLine({ side: core.championId, win: true })] : [];
    boxes.push({
      key: 'trophy',
      kind: 'trophy',
      match: null,
      title: 'Champion',
      status: champ.length ? 'done' : null,
      note: null,
      lines: champ,
      col: cols.length - 1,
      x: 0,
      y: 0,
      w: px(EM.trophyW),
      h: px(EM.trophyH),
    });
  }
  // columns side by side, each as wide as its widest box
  let x = px(EM.pad);
  cols.forEach((c, i) => {
    c.w = Math.max(0, ...boxes.filter((b) => b.col === i).map((b) => b.w));
    c.x = x;
    x += c.w + px(EM.gapX);
  });
  for (const b of boxes) b.x = cols[b.col].x;

  // heights: first boxes stacked (each column's stack centred), later ones midway between the boxes whose winners they take
  const byMatch = new Map(boxes.filter((b) => b.match).map((b) => [b.match!.id, b] as const));
  const feeders = (b: Box): Box[] => {
    const out: Box[] = [];
    if (cards || !b.match) return out;
    for (const { src } of b.match.slots) {
      const f = src && 'match' in src ? byMatch.get(src.match) : undefined;
      if (f && src && 'match' in src && f.col < b.col && src.place <= Math.max(1, f.match!.advance) && !out.includes(f)) out.push(f);
    }
    return out;
  };
  const third = (b: Box) => b.match?.label === 'Third place';
  const gap = px(EM.gapY);
  const leaves = (c: number) => boxes.filter((b) => b.col === c && b.kind !== 'trophy' && !third(b) && !feeders(b).length);
  const stack = (c: number) => leaves(c).reduce((n, b, i) => n + b.h + (i ? gap : 0), 0);
  const tall = Math.max(0, ...cols.map((_, c) => stack(c)));
  cols.forEach((_, c) => {
    const inCol = boxes.filter((b) => b.col === c);
    let at = (tall - stack(c)) / 2;
    const placed: Box[] = [];
    for (const b of inCol) {
      if (b.kind === 'trophy' || third(b)) continue;
      const from = feeders(b);
      if (from.length) b.y = from.reduce((n, f) => n + f.y, 0) / from.length;
      else {
        b.y = at + b.h / 2;
        at += b.h + gap;
      }
      placed.push(b);
    }
    placed.sort((a, b) => a.y - b.y);
    for (let i = 1; i < placed.length; i++) placed[i].y = Math.max(placed[i].y, placed[i - 1].y + (placed[i - 1].h + placed[i].h) / 2 + gap);
    for (const b of inCol) {
      if (third(b)) b.y = Math.max(0, ...placed.map((p) => p.y + p.h / 2)) + gap * 1.8 + b.h / 2;
      else if (b.kind === 'trophy') b.y = finBox ? finBox.y : tall / 2;
    }
  });
  const shift = px(EM.pad) - Math.min(...boxes.map((b) => b.y - b.h / 2));
  for (const b of boxes) b.y += shift;
  const height = Math.max(...boxes.map((b) => b.y + b.h / 2)) + px(EM.pad);
  const width = x - px(EM.gapX) + px(EM.pad);

  // lines: winners on to their next spot (gold once through), losers dashed (Qualifier 2), the final into the trophy
  const rowY = (b: Box, i: number) => (b.kind === 'bye' ? b.y : b.y - b.h / 2 + px(EM.head) + px(EM.row) * (i + 0.5));
  const lineOf = (b: Box, side: string | null) => (side ? b.lines.findIndex((l) => l.side === side) : -1);
  const into = (x1: number, y1: number, b: Box, y2: number) => elbow(x1, y1, b.x - px(EM.gapX) / 2, y2, b.x, px(EM.radius));
  const champ = core.championId;
  const toneOf = (side: string | null, through: boolean): Tone =>
    through && side && side === champ ? 'champ' : side && side === meSide ? 'me' : through ? 'gold' : 'plain';
  const links: Link[] = [];
  if (!cards) {
    for (const b of boxes) {
      if (!b.match) continue;
      const winners = feeders(b);
      b.match.slots.forEach(({ src }, i) => {
        const f = src && 'match' in src ? byMatch.get(src.match) : undefined;
        if (!f || !src || !('match' in src) || f.col >= b.col) return;
        const loser = src.place > Math.max(1, f.match!.advance);
        // a third-place match only takes losers: its spots say where they come from
        if (loser && !winners.length) return;
        const side = b.lines[i]?.side ?? null;
        const from = lineOf(f, side);
        const y1 = from >= 0 ? rowY(f, from) : f.y + (loser ? px(EM.row) / 2 : 0);
        const through = !!side && (f.kind === 'bye' || f.match!.status === 'done');
        links.push({
          key: `${f.key}-${b.key}-${i}`,
          d: into(f.x + f.w, y1, b, rowY(b, i)),
          tone: loser ? (side && side === meSide ? 'me' : 'plain') : toneOf(side, through),
          dashed: loser,
        });
      });
    }
  }
  const trophy = boxes.find((b) => b.kind === 'trophy');
  if (trophy && finBox) {
    const from = lineOf(finBox, champ);
    links.push({
      key: 'trophy',
      d: into(finBox.x + finBox.w, from >= 0 ? rowY(finBox, from) : finBox.y, trophy, trophy.y),
      tone: toneOf(champ, !!champ),
      dashed: false,
    });
  }

  // a player's path (the tapped one, else mine): cards have no lines, and group cards none into the knockout
  const pathSide = sel ?? meSide;
  if (pathSide && (cards || lead.length)) {
    const tone: Tone = pathSide === sel && pathSide !== meSide ? 'sel' : toneOf(pathSide, pathSide === champ);
    const hits = boxes.filter((b) => b.kind !== 'trophy' && lineOf(b, pathSide) >= 0).sort((a, b) => a.col - b.col);
    hits.forEach((b, k) => {
      const a = hits[k - 1];
      if (!a || b.col <= a.col || (!cards && a.kind !== 'group')) return;
      links.push({ key: `path-${a.key}-${b.key}`, d: into(a.x + a.w, rowY(a, lineOf(a, pathSide)), b, rowY(b, lineOf(b, pathSide))), tone, dashed: false });
    });
    // where it could still go: dashed to the spots its unfinished match or table feeds
    const last = hits[hits.length - 1];
    const lastLine = last?.lines[lineOf(last, pathSide)];
    if (last && lastLine && !lastLine.out && (cards || last.kind === 'group')) {
      for (const b of boxes) {
        if (!b.match || b.col <= last.col) continue;
        b.match.slots.forEach(({ side, src }, i) => {
          if (side || !src) return;
          const fromMatch = 'match' in src && last.match?.id === src.match && last.match.status !== 'done' && src.place <= Math.max(1, last.match.advance);
          const fromTable = 'stage' in src && last.kind === 'group' && src.stage === last.key;
          if (fromMatch || fromTable)
            links.push({ key: `next-${b.key}-${i}`, d: into(last.x + last.w, rowY(last, lineOf(last, pathSide)), b, rowY(b, i)), tone, dashed: true });
        });
      }
    }
  }
  const weight: Record<Tone, number> = { plain: 0, gold: 1, sel: 2, me: 3, champ: 4 };
  links.sort((a, b) => weight[a.tone] - weight[b.tone]);

  // open on the first column with a match to play (mine first), or the trophy once it's won
  const active = (b: Box) => b.status === 'live' || b.status === 'ready';
  const mine = (b: Box) => lineOf(b, meSide) >= 0;
  const minePlaying = boxes.find((b) => active(b) && mine(b));
  let now = minePlaying ? minePlaying.col : cols.findIndex((_, c) => boxes.some((b) => b.col === c && active(b)));
  if (champ || view.status === 'done' || view.status === 'ended') now = cols.length - 1;
  else if (now < 0)
    now = Math.max(
      0,
      cols.findIndex((_, c) => boxes.some((b) => b.col === c && b.kind !== 'trophy' && b.status !== 'done')),
    );
  const inNow = boxes.filter((b) => b.col === now);
  const focus = inNow.find((b) => active(b) && mine(b)) ?? inNow.find(active) ?? inNow.find(mine) ?? inNow[Math.floor((inNow.length - 1) / 2)];
  return { cols, boxes, links, width, height, now, focus: focus?.key ?? null, cards };
}

// ---------- drawing ----------

/** the bracket's font size in px (its CSS sets it from the screen size) */
function useFontSize(ref: RefObject<HTMLElement>): number {
  const [fs, setFs] = useState(12);
  useLayoutEffect(() => {
    const read = () => {
      const v = ref.current ? parseFloat(getComputedStyle(ref.current).fontSize) : 0;
      if (v > 0) setFs((old) => (Math.abs(old - v) > 0.2 ? v : old));
    };
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [ref]);
  return fs;
}

/** an element's inner width and height, kept up to date (on: the element is mounted) */
function useSize(ref: RefObject<HTMLElement>, on: boolean): { w: number; h: number } {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setSize((old) => (old.w === el.clientWidth && old.h === el.clientHeight ? old : { w: el.clientWidth, h: el.clientHeight }));
    read();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, on]);
  return size;
}

/** the cup's matches, or in the lobby a plan of who would play whom in the order so far */
function coreOf(cup: CupView): CupCore | null {
  if (cup.matches.length) return cup;
  const order = cup.sides.length ? cup.sides : cup.settings.teams ? cup.teams.map((t) => t.id) : cup.entrants.filter((e) => !e.left).map((e) => e.id);
  if (order.length < 2) return null;
  try {
    return planCup(cup.settings, order, () => 0);
  } catch {
    return null;
  }
}

/** knockout rounds as columns with lines between them and the trophy at the end; ⤢ opens it over the whole screen */
export function Bracket(props: BracketProps) {
  const { cup, meSide, onMatch, editable, fullscreen } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fs = useFontSize(rootRef);
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [at, setAt] = useState(0);
  const core = useMemo(() => coreOf(cup), [cup]);
  const layout = useMemo(() => (core ? buildLayout(cup, core, fs, meSide, editable ? null : sel) : null), [cup, core, fs, meSide, sel, editable]);
  const size = useSize(scrollRef, !!layout);
  const fits = !!layout && size.w > 0 && layout.width <= size.w + 1;
  // a bracket smaller than its field sits in the middle of it
  const offX = layout && fits ? Math.floor((size.w - layout.width) / 2) : 0;
  const offY = layout ? Math.max(0, Math.floor((size.h - 2 * fs - layout.height) / 2)) : 0;
  const frame = useRef(0);
  const opened = useRef('');

  /** scrolls column i to the middle, and its focus box (or the given one) to mid-height */
  const show = (i: number, smooth: boolean, focus?: string | null) => {
    const el = scrollRef.current;
    const c = layout?.cols[i];
    if (!el || !layout || !c) return;
    const inCol = layout.boxes.filter((b) => b.col === i);
    const box = inCol.find((b) => b.key === focus) ?? inCol[Math.floor((inCol.length - 1) / 2)];
    // as little scrolling as shows the whole column under the round names, else its focus box in the middle
    const room = el.clientHeight - 2 * fs;
    const lo = Math.min(...inCol.map((b) => b.y - b.h / 2));
    const hi = Math.max(...inCol.map((b) => b.y + b.h / 2));
    const whole = hi - lo <= room || !box;
    const top = !inCol.length
      ? el.scrollTop
      : whole
        ? Math.min(offY + lo - fs / 2, Math.max(0, offY + hi - room + fs / 2))
        : offY + Math.min(box.y - room / 2, box.y - box.h / 2 - fs / 2);
    el.scrollTo({
      left: Math.max(0, offX + c.x + c.w / 2 - el.clientWidth / 2),
      top: Math.max(0, top),
      behavior: smooth && !reducedMotion() ? 'smooth' : 'auto',
    });
    setAt(i);
  };

  // open on the round being played (again when play moves on, or once a hidden bracket gets its size)
  useLayoutEffect(() => {
    if (!layout || !size.w) return;
    const key = `${layout.now}|${fs}|${layout.cols.length}`;
    if (opened.current === key) return;
    opened.current = key;
    show(layout.now, false, layout.focus);
  });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** the chip of the column nearest the middle */
  const onScroll = () => {
    if (frame.current || !layout) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = scrollRef.current;
      if (!el) return;
      const mid = el.scrollLeft + el.clientWidth / 2;
      const off = (c: Col) => Math.abs(c.x + c.w / 2 - mid);
      setAt(layout.cols.reduce((best, c, i) => (off(c) < off(layout.cols[best]) ? i : best), 0));
    });
  };

  if (!layout) {
    const lobby = cup.status === 'lobby';
    const text = !lobby ? 'No knockout in this cup' : cup.settings.teams ? 'Make 2 teams to see who plays whom' : 'Who plays whom shows once 2 have joined';
    return (
      <div ref={rootRef} className={cx('cup-bk', 'is-empty', fullscreen && 'is-full')}>
        <p className="cup-bk-empty">{text}</p>
      </div>
    );
  }
  const tap = (side: string) => (editable ? editable.onTap(side) : setSel((cur) => (cur === side ? null : side)));
  const mode = editable ? 'edit' : layout.cards ? 'cards' : 'view';
  // arranging: the page says what to tap, so the bar only does over the whole screen
  const hint = editable
    ? fullscreen
      ? cup.settings.teams
        ? 'Tap two teams to swap them'
        : 'Tap two players to swap them'
      : null
    : layout.cards || layout.boxes.some((b) => b.kind === 'group')
      ? 'Tap a player to see their path'
      : null;
  return (
    <div ref={rootRef} className={cx('cup-bk', fullscreen && 'is-full', editable && 'is-edit', layout.cards && 'is-cards', sel && !editable && 'has-sel')}>
      {(!fits || hint || !fullscreen) && (
        <div className="cup-bk-bar">
          {!fits && (
            <div className="cup-bk-chips" role="tablist" aria-label="Rounds">
              {layout.cols.map((c, i) => (
                <button
                  key={c.key}
                  type="button"
                  role="tab"
                  aria-selected={i === at}
                  title={c.name}
                  className={cx('cup-bk-chip', i === at && 'on', i === layout.now && 'now')}
                  onClick={() => show(i, true)}
                >
                  <span data-no-translate={/[a-z]/.test(c.short) ? undefined : true}>{c.short}</span>
                </button>
              ))}
            </div>
          )}
          {hint && <span className="cup-bk-hint">{hint}</span>}
          {!fullscreen && (
            <button type="button" className="cup-bk-max" onClick={() => setFull(true)} aria-label="Full screen" title="Full screen">
              ⤢
            </button>
          )}
        </div>
      )}
      <div ref={scrollRef} className="cup-bk-scroll" onScroll={onScroll}>
        <div className="cup-bk-heads" style={{ width: layout.width }}>
          {layout.cols.map((c, i) =>
            c.key === 'trophy' ? null : (
              <span key={c.key} className={cx('cup-bk-colname', i === layout.now && 'now')} style={{ left: offX + c.x, width: c.w }}>
                {c.name}
              </span>
            ),
          )}
        </div>
        <div className="cup-bk-canvas" style={{ width: layout.width, height: layout.height, marginLeft: offX, marginTop: offY }}>
          <svg className="cup-bk-lines" width={layout.width} height={layout.height} aria-hidden>
            {layout.links.map((l) => (
              <path key={l.key} d={l.d} className={cx('cup-bk-link', `t-${l.tone}`, l.dashed && 'dash')} />
            ))}
          </svg>
          {layout.cols.map((c) => (
            <i key={c.key} className="cup-bk-snap" style={{ left: c.x, width: c.w }} aria-hidden />
          ))}
          {layout.boxes.map((b) => (
            <BoxView
              key={b.key}
              view={cup}
              b={b}
              meSide={meSide}
              sel={editable ? null : sel}
              picked={editable?.picked ?? null}
              mode={mode}
              onMatch={onMatch}
              onTap={tap}
            />
          ))}
        </div>
      </div>
      {full && <FullBracket {...props} onClose={() => setFull(false)} />}
    </div>
  );
}

/** a match, a free pass, a group's card or the trophy, placed on the canvas */
function BoxView({
  view,
  b,
  meSide,
  sel,
  picked,
  mode,
  onMatch,
  onTap,
}: {
  view: CupView;
  b: Box;
  meSide: string | null;
  sel: string | null;
  picked: string | null;
  mode: 'edit' | 'cards' | 'view';
  onMatch: (id: string) => void;
  onTap: (side: string) => void;
}) {
  const style: CSSProperties = { left: b.x, top: b.y - b.h / 2, width: b.w, height: b.h };
  if (b.kind === 'trophy') return <TrophyBox view={view} b={b} style={style} />;
  const id = b.match && b.kind !== 'bye' ? b.match.id : null;
  const open = id ? () => onMatch(id) : undefined;
  // a whole match opens it; cards and group rows pick a player; arranging swaps
  const whole = mode === 'view' && open;
  const rowTap = mode !== 'view' || b.kind === 'group' ? onTap : undefined;
  const mine = !!meSide && b.lines.some((l) => l.side === meSide);
  const onKey = (e: KeyboardEvent) => {
    if (open && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      open();
    }
  };
  const lines = b.lines.map((l, i) => (
    <LineView
      key={l.side ?? `${b.key}-${i}`}
      view={view}
      line={l}
      me={!!meSide && l.side === meSide}
      picked={!!picked && l.side === picked}
      dim={!!sel && l.side !== sel}
      onTap={rowTap}
    />
  ));
  const tone = b.kind === 'group' ? STAGE_TONE[b.key] : undefined;
  return (
    <div
      className={cx('cup-bk-box', `k-${b.kind}`, b.status && `is-${b.status}`, mine && 'mine', whole && 'tap')}
      style={tone ? ({ ...style, '--tone': tone } as CSSProperties) : style}
      role={whole ? 'button' : undefined}
      tabIndex={whole ? 0 : undefined}
      onClick={whole ? open : undefined}
      onKeyDown={whole ? onKey : undefined}
    >
      {b.kind !== 'bye' && (
        <div className="cup-bk-head">
          {mode === 'cards' && open ? (
            <button type="button" className="cup-bk-title" onClick={open}>
              {b.title}
            </button>
          ) : (
            <span className="cup-bk-title">{b.title}</span>
          )}
          <StatusTag b={b} />
        </div>
      )}
      {lines}
    </div>
  );
}

/** LIVE, READY, ✓ or a note at the right of a box's head */
function StatusTag({ b }: { b: Box }) {
  if (b.kind === 'group' && b.note && b.status !== 'done')
    return (
      <span className={cx('cup-bk-st', b.status === 'live' && 'live')}>
        {b.status === 'live' && <i className="cup-live-dot" aria-hidden />}
        {b.note}
      </span>
    );
  if (b.status === 'live')
    return (
      <span className="cup-bk-st live">
        <i className="cup-live-dot" aria-hidden />
        LIVE
      </span>
    );
  if (b.status === 'ready') return <span className="cup-bk-st ready">READY</span>;
  if (b.status === 'done' && b.match?.result?.how !== 'void')
    return (
      <span className="cup-bk-st done" aria-label="Done">
        ✓
      </span>
    );
  return b.note ? <span className="cup-bk-st">{b.note}</span> : null;
}

/** one side in a box (face, name, score), or where it will come from */
function LineView({
  view,
  line,
  me,
  picked,
  dim,
  onTap,
}: {
  view: CupView;
  line: Line;
  me: boolean;
  picked: boolean;
  dim: boolean;
  onTap?: (side: string) => void;
}) {
  const team = teamOf(view, line.side);
  const cls = cx(
    'cup-bk-line',
    !line.side && 'tbd',
    line.plain && 'plain',
    line.win && 'win',
    line.out && 'out',
    line.note && 'noted',
    me && 'me',
    picked && 'picked',
    dim && 'dim',
    line.goes && 'goes',
    line.cut && 'cut',
    team && 'team',
  );
  const style = team ? ({ '--team': team.color } as CSSProperties) : undefined;
  const body = (
    <>
      {line.rank !== null && <span className="cup-bk-rank">{line.rank}</span>}
      {line.side ? (
        <SideAvatars cup={view} side={line.side} size="sm" />
      ) : line.tag ? (
        <b className="cup-bk-tag" style={{ '--tag': line.tag.color } as CSSProperties}>
          {line.tag.text}
        </b>
      ) : line.plain ? null : (
        <SideAvatars cup={view} side={null} size="sm" />
      )}
      <span className="cup-bk-name">{line.side ? <b data-no-translate>{sideLabel(view, line.side)}</b> : <i>{line.hint}</i>}</span>
      {line.note && <small className="cup-bk-note">{line.note}</small>}
      {line.pass && <small className="cup-bk-pass">Free pass</small>}
      {line.mark && <span className="cup-bk-mark">{line.mark}</span>}
    </>
  );
  if (!onTap || !line.side)
    return (
      <div className={cls} style={style}>
        {body}
      </div>
    );
  const side = line.side;
  return (
    <button
      type="button"
      className={cls}
      style={style}
      aria-pressed={picked || undefined}
      onClick={(e) => {
        e.stopPropagation();
        onTap(side);
      }}
    >
      {body}
    </button>
  );
}

/** the end of the bracket: the cup's trophy, and the champion under it once there is one */
function TrophyBox({ view, b, style }: { view: CupView; b: Box; style: CSSProperties }) {
  const champ = b.lines[0]?.side ?? null;
  const ended = !champ && view.status === 'ended';
  return (
    <div className={cx('cup-bk-box', 'k-trophy', champ && 'won', ended && 'ended')} style={style}>
      <Trophy {...cupArt(view)} size={Math.round(b.w * 0.56)} glow={!!champ} shine={!!champ} />
      {champ && <SideAvatars cup={view} side={champ} size="sm" />}
      {champ && (
        <b className="cup-bk-champ" data-no-translate>
          {sideLabel(view, champ)}
        </b>
      )}
      <small>{ended ? 'Cup ended' : 'Champion'}</small>
    </div>
  );
}

/** the bracket over the whole screen; the phone's back button, Escape or ✕ close it */
function FullBracket({ onClose, ...props }: BracketProps & { onClose: () => void }) {
  useBack(onClose);
  useEffect(() => {
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return createPortal(
    <div className="cup-bk-full nt-scope" role="dialog" aria-modal aria-label="Bracket">
      <header className="cup-bk-full-head">
        <Trophy {...cupArt(props.cup)} size={30} />
        <b data-no-translate>{props.cup.settings.name}</b>
        <button type="button" className="cup-bk-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </header>
      <Bracket {...props} fullscreen />
    </div>,
    document.body,
  );
}
