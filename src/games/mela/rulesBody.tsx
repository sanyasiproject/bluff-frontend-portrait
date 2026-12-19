// Mela Maidan rules (both apps, byte-identical): a small table of the three rules, then short lines and the controls
import { cx } from '../../lib/cards';
import type { MelaRule } from '../../types';
import { melaColor, RULE_LABEL } from './geom';

const RULES: MelaRule[] = ['snort', 'col', 'ekrang'];
/** may a new stall touch [your own stall, a rival's stall] */
const MAY: Record<MelaRule, [boolean, boolean]> = { snort: [true, false], col: [false, true], ekrang: [false, false] };

const RULE_TEXT: Record<MelaRule, string> = {
  snort: "🚫 Mela: a new stall may not touch a rival's stall. Your own stalls may touch each other.",
  col: '🚫 Bikhre: your own stalls may never touch each other. Rival stalls may.',
  ekrang: "🚫 Ek Rang: no two stalls may touch at all, yours or a rival's.",
};

/** the short rules; one rule when the table's rule is known, else all three */
export function melaRuleLines(rule?: MelaRule): string[] {
  return [
    '🎪 The fairground has plots joined by paths. Each plot shows its coins, 1 to 4. Plots joined by a path touch.',
    '🏪 On your turn, open a stall on an empty plot.',
    ...(rule ? [RULE_TEXT[rule]] : ['The host picks one of three rules:', ...RULES.map((r) => RULE_TEXT[r])]),
    '⏭️ If no plot is open for you, your turn is skipped.',
    '🏁 The fair ends when nobody can open a stall. The coins under your stalls are your score: the most coins wins.',
    '🔁 Two players: after the first stall, the second player may swap instead of placing. The first stall becomes theirs and the first player moves again.',
    '🎟️ Three or more players: later seats start ahead. The second to move gets 1 coin, everyone after gets 2.',
    '👋 A player who leaves keeps their stalls and coins, but places no more.',
  ];
}

export const MELA_CONTROLS = [
  'Tap a glowing plot to see its coins and which plots it would close (✕).',
  'Tap it again, or press Open stall, to place it.',
  'Dark plots are closed to everyone.',
];

/** one small drawing: a stall, a path, and the new plot with a tick or a cross */
function Pair({ seat, ok }: { seat: number; ok: boolean }) {
  return (
    <svg className="ml-pair" viewBox="0 0 64 24" aria-hidden>
      <line x1="14" y1="12" x2="48" y2="12" stroke="rgba(246,233,200,0.55)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="4" y="3" width="18" height="18" rx="4" fill={melaColor(seat)} />
      <path d="M4 8H22" stroke="#fff8e6" strokeWidth="3" strokeDasharray="3 3" />
      <circle cx="50" cy="12" r="9" fill={ok ? '#e8d3a8' : '#3b3226'} stroke={ok ? '#f6c453' : '#8a6d4a'} strokeWidth="2" />
      <text x="50" y="16.5" textAnchor="middle" fontSize="12" fontWeight="900" fill={ok ? '#2a7a3a' : '#ff8a80'}>
        {ok ? '✓' : '✕'}
      </text>
    </svg>
  );
}

/** the three rules side by side: may a new stall touch your own stall, or a rival's */
export function MelaRuleGrid({ rule }: { rule?: MelaRule }) {
  return (
    <table className="ml-grid">
      <thead>
        <tr>
          <th />
          {RULES.map((r) => (
            <th key={r} className={cx(r === rule && 'on')}>
              {RULE_LABEL[r]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {['Next to your stall', "Next to a rival's"].map((row, k) => (
          <tr key={row}>
            <th scope="row">{row}</th>
            {RULES.map((r) => (
              <td key={r} className={cx(r === rule && 'on')} aria-label={MAY[r][k] ? 'Allowed' : 'Not allowed'}>
                <Pair seat={k === 0 ? 1 : 0} ok={MAY[r][k]} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** the whole rules body: the table, the lines and the controls */
export function MelaRulesBody({ rule }: { rule?: MelaRule }) {
  return (
    <div className="ml-rules">
      <MelaRuleGrid rule={rule} />
      <ul>
        {melaRuleLines(rule).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
      <section className="ml-rules-sec">
        <h4>Controls</h4>
        {MELA_CONTROLS.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </section>
    </div>
  );
}
