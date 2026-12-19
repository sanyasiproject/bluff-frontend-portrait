// Khazana's rules for both apps: five small drawn maps (a tip, an answer, the leak, a find, a wrong dig), then short sections in plain words
import type { ReactNode } from 'react';
import { PARTY_COLORS, type KhazanaMark, type KhazanaTerrain } from '../../types';
import { CELLS } from './hex';
import { KhazanaMap } from './KhazanaMap';

// a tiny map: water in the middle of a patch of grass, forest and desert
const PATCH: Record<number, KhazanaTerrain> = { 11: 'forest', 12: 'forest', 13: 'grass', 14: 'desert', 15: 'desert', 21: 'forest', 22: 'grass', 23: 'water', 24: 'grass', 25: 'desert', 31: 'grass', 32: 'grass', 33: 'hills', 34: 'grass', 35: 'hills' };
const MAP = { terrain: Array.from({ length: CELLS }, (_, c) => PATCH[c] ?? 'grass'), forts: [] as number[], halts: [] as number[], rail: [] as number[] };
const CROP = Object.keys(PATCH).map(Number);
const NEAR_WATER = new Set([12, 13, 22, 23, 24, 32, 33]);
const SEATS = ['me', 'b', 'c'];
const colorOf = (id: string) => PARTY_COLORS[Math.max(0, SEATS.indexOf(id))];
const mark = (cell: number, playerId: string, kind: 'yes' | 'no'): KhazanaMark => ({ cell, playerId, kind });

function Pic({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <figure className="kz-rule-pic">
      <div aria-hidden>{children}</div>
      <figcaption>
        <b>{title}</b>
        <small>{sub}</small>
      </figcaption>
    </figure>
  );
}

/** the rules as five little maps */
export function KhazanaRulePics() {
  const base = { map: MAP, seats: SEATS, colorOf, crop: CROP, label: 'Example map' };
  return (
    <div className="kz-rule-pics">
      <Pic title="1 · Your tip" sub="“Within 1 step of water”: the ringed hexes">
        <KhazanaMap {...base} possible={NEAR_WATER} />
      </Pic>
      <Pic title="2 · Ask a rival" sub="Blue says yes (disc), green says no (cube)">
        <KhazanaMap {...base} jeeps={{ me: 22 }} marks={[mark(24, 'b', 'yes'), mark(13, 'c', 'no')]} sel={24} />
      </Pic>
      <Pic title="3 · After a no" sub="Put your own cube where your tip says no">
        <KhazanaMap {...base} jeeps={{ me: 22 }} marks={[mark(13, 'c', 'no')]} leak={new Set([11, 15, 25, 35])} sel={15} />
      </Pic>
      <Pic title="4 · Dig" sub="Nobody objects? The khazana is yours">
        <KhazanaMap {...base} jeeps={{ me: 22 }} marks={[mark(24, 'b', 'yes'), mark(23, 'me', 'yes')]} treasure={23} />
      </Pic>
      <Pic title="Wrong dig" sub="A rival's cube, and your jeep is stuck a turn">
        <KhazanaMap {...base} jeeps={{ me: 22 }} stuck={['me']} marks={[mark(23, 'me', 'yes'), mark(23, 'b', 'no')]} />
      </Pic>
    </div>
  );
}

const SECTIONS: [string, string[]][] = [
  ['🗺️ The map', ['10 × 8 hexes of grass, forest, water, desert and hills, with forts, a rail line and rail halts. The khazana is buried under one hex.']],
  ['🤫 Your secret tip', ['Everyone holds one secret tip, like “Within 1 step of water”. All the tips together fit exactly one hex: the khazana.']],
  ['🚙 Your turn', ['Drive your jeep up to 2 hexes (or stay put), then ask or dig on a hex within 2 hexes of it.']],
  ['❓ Ask', ['Ask a rival about a hex. They answer truthfully with a yes disc (their tip allows it) or a no cube (it doesn’t).', 'If they say no, you give something away too: put a no cube of your own on any hex your tip rules out.']],
  ['⛏️ Dig', ['Dig on a hex with no cubes that your own tip allows. Rivals check it in seat order.', 'If someone’s tip says no, they put a cube there, you give away a cube, and your jeep is stuck: you miss your next turn.', 'If nobody objects, you find the khazana and win.']],
  ['🧠 Read their tips', ['Every disc and cube tells you something about that rival’s tip. The 📜 Tips list shows every tip in the game and who could still hold it.']],
  ['⚙️ Options', ['Helper: gold dashed rings show the hexes still possible for you.', 'Hard tips: tips can also say where the khazana is not, like “Not within 1 step of water”.']],
  ['👆 Controls', ['Tap a hex to pick it. Too far? Tap a glowing jeep spot to drive closer, or Drive first.', 'Then tap Ask on a rival, or Dig here. After a no, tap a glowing hex for your cube.']],
];

export function KhazanaRulesBody() {
  return (
    <div className="kz-rules">
      <KhazanaRulePics />
      {SECTIONS.map(([h, lines]) => (
        <section key={h} className="kz-rules-sec">
          <h4>{h}</h4>
          {lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </section>
      ))}
    </div>
  );
}
