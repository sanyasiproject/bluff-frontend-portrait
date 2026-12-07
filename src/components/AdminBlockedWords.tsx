// Admin ⚙️ Switches: 🚫 Blocked words for names, room chat and DMs (only admins see the list)
import { cx } from '../lib/cards';
import { BLOCKED_WORD_LEN, BLOCKED_WORDS_MAX, type AppSettings, type SettingsPatch } from '../types';

/** the box's text as the server keeps it: one word per line or comma separated, trimmed, lower case, no repeats */
export function parseBlocked(text: string): string[] {
  const out: string[] = [];
  for (const raw of text.split(/[\n,]/)) {
    const w = raw.trim().toLowerCase();
    if (w && !out.includes(w)) out.push(w);
  }
  return out;
}

/** the saved list as box text, one word per line */
export const blockedText = (s: AppSettings | null): string => (s?.blockedWords ?? []).join('\n');

/** adds the list to the patch only when it changed, with a "+added −removed" confirm line */
export function addBlockedDiff(saved: AppSettings, text: string, patch: SettingsPatch, lines: string[]): void {
  const before = saved.blockedWords ?? [];
  const next = parseBlocked(text);
  const added = next.filter((w) => !before.includes(w)).length;
  const removed = before.filter((w) => !next.includes(w)).length;
  if (added === 0 && removed === 0) return;
  patch.blockedWords = next;
  lines.push(`Blocked words: +${added} −${removed}`);
}

/** the 🚫 Blocked words box: a textarea, the count and the rules */
export function BlockedWordsEditor({ text, onChange }: { text: string; onChange: (text: string) => void }) {
  const words = parseBlocked(text);
  const bad = words.some((w) => w.length < 2 || w.length > BLOCKED_WORD_LEN);
  const many = words.length > BLOCKED_WORDS_MAX;
  return (
    <section className="panel as-panel">
      <h3>🚫 Blocked words</h3>
      <span className="muted small">
        Names with these words are refused, and chat shows them as ***. Hindi, English and Hinglish. Players never see this list.
      </span>
      <textarea
        className="input"
        rows={5}
        aria-label="Blocked words"
        placeholder="One word per line, or commas"
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        value={text}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className={cx('small', many ? 'danger-text' : 'muted')}>{`${words.length}/${BLOCKED_WORDS_MAX}`}</span>
      {bad && <p className="form-error">Each blocked word is 2 to 30 characters</p>}
      {many && <p className="form-error">Up to 300 blocked words</p>}
    </section>
  );
}
