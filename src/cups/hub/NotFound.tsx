// Basic states of the cup page: "No cup with this code" (or can't reach it) and the loading skeleton
import { EmptyArt, Skeleton } from '../bits';

const MISSING = /no cup|not found|doesn't exist|does not exist|unknown|ended/i;

/** the code didn't open a cup: its letters, what went wrong, and a way on */
export function NotFound({ code, error, onBack, onRetry }: { code: string; error: string; onBack: () => void; onRetry: () => void }) {
  const missing = MISSING.test(error);
  return (
    <div className="cups-pane cup-hub-solo">
      <div className="cup-sec cup-missing">
        <div className="cup-missing-code" data-no-translate aria-label={`Code ${code}`}>
          {[...code].map((ch, i) => (
            <span key={i}>{ch}</span>
          ))}
        </div>
        <EmptyArt title={missing ? 'No cup with this code' : "Can't open this cup"} line={missing ? 'Check the 5 letters with your friend, or make your own cup.' : error}>
          <div className="cup-missing-actions">
            {!missing && (
              <button type="button" className="btn primary" onClick={onRetry}>
                Try again
              </button>
            )}
            <button type="button" className={missing ? 'btn primary' : 'btn ghost'} onClick={onBack}>
              🏆 My cups
            </button>
          </div>
        </EmptyArt>
      </div>
    </div>
  );
}

/** while the cup loads: the hero and the road on the left, three cards on the right (the kit's skeletons) */
export function HubLoading() {
  return (
    <>
      <div className="cups-pane cup-hub-left">
        <Skeleton kind="hero" />
        <Skeleton kind="row" />
      </div>
      <div className="cups-pane cup-hub-right">
        <Skeleton kind="line" />
        <Skeleton kind="card" count={3} />
      </div>
    </>
  );
}
