// Hadd's rules for both apps: six little fields (reach, claim, fortify, chip, clash, block), then short sections in plain words
import type { ReactNode } from 'react';
import type { HaddResult } from '../../types';
import { HaddBoard, type HaddFx } from './HaddBoard';

const SIZE = 4;
const VALUE = [2, 3, 3, 2, 3, 5, 5, 3, 3, 5, 5, 3, 2, 3, 3, 2];
const MARKS = ['Y', 'R'];
const NAMES = ['You', 'Rival'];
const fill = (cells: Record<number, [number, number]>) => {
  const owner = new Array<number>(SIZE * SIZE).fill(-1);
  const level = new Array<number>(SIZE * SIZE).fill(0);
  for (const [k, [o, l]] of Object.entries(cells)) {
    owner[Number(k)] = o;
    level[Number(k)] = l;
  }
  return { owner, level };
};
const fx = (picks: number[], results: HaddResult[]): HaddFx => ({ turn: 1, picks, results });

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="hd-rule-pic">
      <div className="hd-frame" aria-hidden>
        {children}
      </div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the rules as six little fields */
export function HaddRulePics() {
  const base = { size: SIZE, value: VALUE, marks: MARKS, names: NAMES, me: 0, small: true, label: 'Example field' };
  const reach = fill({ 4: [0, 1], 5: [0, 2], 9: [1, 1] });
  return (
    <div className="hd-rule-pics">
      <Pic title="1 · Your reach" sub="Your land joined to your piece, and one step outside it">
        <HaddBoard {...base} {...reach} pos={[5, 9]} reach={new Set([0, 1, 4, 5, 6, 8, 9])} />
      </Pic>
      <Pic title="2 · Claim" sub="An empty cell becomes yours at level 1">
        <HaddBoard {...base} {...fill({ 5: [0, 1], 6: [0, 1] })} pos={[6, -1]} fx={fx([6, -1], ['claim', 'none'])} />
      </Pic>
      <Pic title="3 · Fortify" sub="Your own cell goes up a level (3 at most)">
        <HaddBoard {...base} {...fill({ 5: [0, 3], 6: [0, 1] })} pos={[5, -1]} fx={fx([5, -1], ['fortify', 'none'])} />
      </Pic>
      <Pic title="4 · Chip" sub="A rival's cell drops a level; at zero it is yours">
        <HaddBoard {...base} {...fill({ 5: [0, 1], 6: [1, 1], 7: [1, 1] })} pos={[5, 7]} fx={fx([6, -1], ['chip', 'none'])} />
      </Pic>
      <Pic title="5 · Clash" sub="Two pieces pick one cell: both bounce">
        <HaddBoard {...base} {...fill({ 5: [0, 1], 7: [1, 1] })} pos={[5, 7]} fx={fx([6, 6], ['bounce', 'bounce'])} />
      </Pic>
      <Pic title="6 · Blocked" sub="A cell with a piece on it can't be chipped">
        <HaddBoard {...base} {...fill({ 5: [0, 1], 6: [1, 2] })} pos={[5, 6]} fx={fx([6, -1], ['blocked', 'none'])} />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['🗺️ The field', ['8 × 8 cells (9 × 9 for 4 or 5 players). Each cell holds 1 to 5 grain sacks, mirrored so every start sees the same field.']],
  ['🚩 Your piece', ['Everyone has one surveyor piece on their start cell. Each turn pick a cell of your land joined to your piece, or one step outside it.']],
  ['🤫 All at once', ['Everyone picks in secret and locks in. When all have locked, or the clock runs out, every pick happens together.']],
  ['🏗️ What a pick does', ['Empty cell: you claim it at level 1. Your own cell: one level up (3 at most), else your piece just moves there.', "A rival's cell: one level down. At zero it becomes yours at level 1."]],
  ['💥 Clashes', ["Pieces that pick the same cell all bounce, except that cell's owner.", "A rival's cell with any piece standing on it is blocked."]],
  ['🏆 Score', ['Each cell scores sacks × level. Most points after the last turn wins; a tie goes to more cells.', '24 turns for 2 players, 28 for 3, 30 for 4 or 5.']],
  ['⏱️ Time', ['12 seconds a turn. No lock in time? A simple pick is made for you.']],
  ['👆 Controls', ['Tap a glowing cell to see what it does, then Lock in. With "Tap again to place" on, a second tap locks it.']],
];

export function HaddRulesBody() {
  return (
    <div className="hd-rules">
      <HaddRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="hd-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
