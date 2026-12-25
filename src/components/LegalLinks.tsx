import '../styles/legal.css';

// the static pages in public/ (vercel.json serves them at /terms and /privacy); data-leaves: the tap stays free of full screen
const open = { target: '_blank', rel: 'noopener', 'data-leaves': true } as const;

/** sign-up form: what making an account agrees to */
export function LegalLine() {
  return (
    <p className="muted small center-text legal-line">
      By making an account you agree to the{' '}
      <a href="/terms" {...open}>
        Rules
      </a>{' '}
      and the{' '}
      <a href="/privacy" {...open}>
        Privacy page
      </a>
    </p>
  );
}

/** Profile → Settings: one small row with both pages */
export function LegalRow() {
  return (
    <p className="muted small center-text legal-line legal-row">
      <a href="/terms" {...open}>
        Rules
      </a>
      {' · '}
      <a href="/privacy" {...open}>
        Privacy
      </a>
    </p>
  );
}
