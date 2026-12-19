// Barsaat's rules (byte-identical in Upright): both modes, the chosen one first, then the controls; lobby Help, Rules page and How to play
import type { BarsaatMode } from '../../types';
import { RulePic } from './RulePic';

export const NADI_RULES = [
  '🏝️ An island of squares, each 0 to 9 high. The sea round it is split into coasts, one colour each (with two players, two coasts each).',
  '🤫 Each round everyone secretly picks one land square and one action: Khodo (dig −1), Mitti daalo (pile +1) or Baandh (a dam, +3, once a game). Then lock in.',
  '🌧️ All the actions happen together (they add up on a shared square; heights stay 0 to 9). Then the rain falls.',
  '💧 Water runs to the lowest neighbour. Lakes fill and spill over their lowest rim. Equally low ways share the water evenly.',
  '🏆 After every round each square scores for the coast its water reaches, so halves happen. After 10 rounds (8 with 4 or 5 players), the most points wins.',
  '⛰️ A square changed 3 times turns to rock: nobody can change it again.',
];

export const BAANDH_RULES = [
  '🌾 A small board, all land. Water runs off its edges.',
  '🚩 First everyone picks fields in turn, in snake order: 3 each (2 each with five players).',
  '🧱 Then 8 rounds: everyone secretly drops 2 mud blocks (+1 each, blocks can stack) and locks in. Whoever is last when a round starts drops 3.',
  '🌧️ Monsoons after rounds 3, 6 and 8 score the water standing on your fields, times 1, 2 and 3.',
  '🏆 The most points after the last monsoon wins. Equal scores share the place.',
];

export const BOTH_RULES = ["⏱ 20 seconds a round. If you haven't locked in by then, a simple move is made for you.", '👋 A player who leaves scores no more.'];

export const NADI_CONTROLS = ['Tap a square, pick Khodo, Mitti or Baandh, see what you would drain, then Lock in.', 'White rings mark squares that would change coast.', 'The stripe under a square shows the coast it drains to. Blue squares are lakes.'];
export const BAANDH_CONTROLS = ['In the draft, tap a square, then Take field.', 'In a round, tap squares to drop blocks (tap again to stack), Clear to start over, then Lock in.'];

function Mode({ mode }: { mode: BarsaatMode }) {
  const nadi = mode === 'nadi';
  return (
    <section className="bs-rules-sec">
      <h4>{nadi ? '🌊 Nadi Chor' : '🧱 Baandh'}</h4>
      <RulePic mode={mode} />
      <ul>
        {(nadi ? NADI_RULES : BAANDH_RULES).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <h5>Controls</h5>
      {(nadi ? NADI_CONTROLS : BAANDH_CONTROLS).map((l) => (
        <p key={l}>{l}</p>
      ))}
    </section>
  );
}

/** both modes; the one picked in the lobby first */
export function BarsaatRulesBody({ first = 'nadi' }: { first?: BarsaatMode }) {
  const modes: BarsaatMode[] = first === 'baandh' ? ['baandh', 'nadi'] : ['nadi', 'baandh'];
  return (
    <div className="bs-rules">
      <p className="bs-rules-lead">Two modes: Nadi Chor (the usual one) and Baandh. The host picks one in the lobby.</p>
      {modes.map((m) => (
        <Mode key={m} mode={m} />
      ))}
      <ul className="bs-rules-both">
        {BOTH_RULES.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
