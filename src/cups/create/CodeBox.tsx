// Join with a code: five big letter boxes over one hidden input (auto caps, letters only, a pasted ?cup= link works too)
import { useState, type FormEvent } from 'react';
import { ApiError } from '../../lib/api';
import { cx } from '../../lib/cards';
import { CUPS } from '../../types';

/** the code in what was typed or pasted (a cup link too: ?cup=CODE or /i/cup/CODE), upper case, letters only */
function cleanCode(raw: string): string {
  const linked = /(?:[?&]cup=|\/i\/cup\/)([A-Za-z]+)/.exec(raw);
  return (linked ? linked[1] : raw)
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, CUPS.codeLength);
}

export interface CodeBoxProps {
  /** looks the code up; throws when there is no such cup */
  check: (code: string) => Promise<unknown>;
  /** opens the cup's page (join, watch or results are there) */
  onOpen: (code: string) => void;
  disabled?: boolean;
  className?: string;
}

export function CodeBox({ check, onOpen, disabled, className }: CodeBoxProps) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = code.length === CUPS.codeLength;
  const go = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!full || busy || disabled) return;
    setBusy(true);
    try {
      await check(code);
      onOpen(code);
    } catch (err) {
      // only "no such cup" stops here; anything else, the cup's page explains
      const missing = (err instanceof ApiError && err.status === 404) || (err instanceof Error && /no cup/i.test(err.message));
      if (missing) setError('No cup with this code');
      else onOpen(code);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form className={cx('cch-code', error && 'bad', className)} onSubmit={go}>
      <label className="cch-code-boxes">
        <input
          className="cch-code-input"
          value={code}
          inputMode="text"
          enterKeyHint="go"
          autoCapitalize="characters"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          aria-label="Cup code"
          disabled={disabled}
          onChange={(e) => {
            setCode(cleanCode(e.target.value));
            setError(null);
          }}
        />
        {Array.from({ length: CUPS.codeLength }, (_, i) => (
          <i key={i} className={cx('cch-code-box', i < code.length && 'full', (i === code.length || (full && i === code.length - 1)) && 'at')} aria-hidden data-no-translate>
            {code[i] ?? ''}
          </i>
        ))}
      </label>
      <button type="submit" className="btn primary cch-code-go" disabled={!full || busy || disabled}>
        {busy ? '…' : 'Join'}
      </button>
      {error && (
        <p className="cch-code-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
