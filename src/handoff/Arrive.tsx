import { useEffect, useState, type ReactNode } from 'react';
import { APP_FULL_NAME, APP_VARIANT } from '../art/appVariant';
import { BaithakLogo, BaithakWordmark } from '../art/BaithakLogo';
import { Avatar } from '../components/Avatar';
import { Splash } from '../components/Splash';
import { socket } from '../lib/socket';
import { loadAuthToken } from '../lib/storage';
import { loadCachedUser } from '../lib/userCache';
import type { AuthResponse, HandoffResponse, HandoffSeat } from '../types';
import { APP_NAMES, OTHER, otherLink } from './link';
import { arrival } from './rules';
import { arriving, ownSeat, refuse, seatSent, settle } from './swap';
import '../styles/handoff.css';

type Step =
  | { at: 'wait' }
  | { at: 'failed' }
  | { at: 'in' }
  /** what came along isn't this app's own (rules.ts): they say yes first */
  | { at: 'ask'; login: AuthResponse | null; seat: HandoffSeat | null; here: HandoffResponse['here'] };

/** opened from Wide, the phone is still sideways */
const sideways = () => APP_VARIANT === 'upright' && matchMedia('(orientation: landscape) and (max-height: 500px)').matches;

/** the app's intro with a question in place of the loader (the classes of both apps' Splash) */
const Card = ({ children }: { children: ReactNode }) => (
  <main className="splash nt-night nt-splash handoff">
    <BaithakLogo size={96} className="nt-splash-logo splash-mark" />
    <BaithakWordmark size={40} className="nt-splash-word splash-word" title={APP_FULL_NAME} showVariant />
    <section className="handoff-card">
      {children}
      {APP_VARIANT === 'upright' && <p className="muted handoff-turn">Now hold your phone upright</p>}
    </section>
  </main>
);

/** the app starts once the login and the seat from the other app are in place; opened any other way, right away */
export function Arrive({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<Step>(() => ({ at: arriving ? 'wait' : 'in' }));

  const enter = async (login: AuthResponse | null, seat: HandoffSeat | null) => {
    setStep({ at: 'wait' });
    await settle(login, seat);
    setStep({ at: 'in' });
  };

  useEffect(() => {
    let live = true;
    void arriving?.then((got) => {
      if (!live) return;
      const at = arrival(got, { loggedIn: !!loadAuthToken(), userId: loadCachedUser()?.id ?? null, seatSent: !!seatSent, seat: ownSeat()?.token ?? null });
      if (at === 'in' || at === 'failed' || !got) return setStep({ at: at === 'in' ? 'in' : 'failed' });
      const { login, here, seat } = got;
      if (at === 'ask') setStep({ at, login, seat, here });
      else void enter(login, seat);
    });
    return () => {
      live = false;
    };
  }, []);

  // the app's own effects ran before this one, so it hears everything from the first word (swap.ts held the connection back)
  useEffect(() => {
    if (arriving && step.at === 'in') socket.connect();
  }, [step.at]);

  if (step.at === 'in') return <>{children}</>;
  if (step.at === 'wait') return <Splash status="connecting" line={sideways() ? 'Now hold your phone upright' : `Coming over from ${APP_NAMES[OTHER]}…`} />;
  if (step.at === 'failed' && seatSent) {
    return (
      <Card>
        <h2>Your seat could not come along</h2>
        <p className="muted">{`Go back to ${APP_NAMES[OTHER]} to keep playing`}</p>
        <div className="handoff-actions">
          {/* opened over an installed iPhone app: closing this page is the way back */}
          {seatSent !== 'over' && (
            <a className="btn primary" href={otherLink()} target="_top" rel="noopener" data-leaves>
              {`Back to ${APP_NAMES[OTHER]}`}
            </a>
          )}
          <button className="btn ghost" onClick={() => setStep({ at: 'in' })}>
            Stay here
          </button>
        </div>
      </Card>
    );
  }
  if (step.at === 'failed') {
    return (
      <Card>
        <h2>Log in here once</h2>
        <p className="muted">Your login could not come along this time. Log in here and this app remembers you.</p>
        <p className="muted">{`Or go back to ${APP_NAMES[OTHER]} and tap the button again in a minute`}</p>
        <button className="btn primary" onClick={() => setStep({ at: 'in' })}>
          {`Open ${APP_NAMES[APP_VARIANT]}`}
        </button>
      </Card>
    );
  }

  const { login, seat, here } = step;
  const mine = ownSeat();
  return (
    <Card>
      <div className="handoff-who">
        {login && <Avatar name={login.user.displayName} avatar={login.user.avatar} size="lg" />}
        <div>
          <h2>{login ? `Continue as ${login.user.displayName}?` : `Take your seat in room ${seat?.code}?`}</h2>
          {/* someone else can have the same name, never the same username */}
          {login && (
            <p className="muted" data-no-translate>
              @{login.user.username}
            </p>
          )}
        </div>
      </div>
      {here && <p className="muted">{`You're logged in here as ${here.name} (@${here.username})`}</p>}
      {login && seat && <p className="muted">{`Your seat in room ${seat.code} comes along`}</p>}
      {here?.room && <p className="muted">{`${here.name} leaves the table in room ${here.room}`}</p>}
      {!here && seat && mine && mine.token !== seat.token && <p className="muted">{`You leave the table in room ${mine.code}`}</p>}
      <div className="handoff-actions">
        <button className="btn primary" onClick={() => void enter(login, seat)}>
          Yes, continue
        </button>
        <button
          className="btn ghost"
          onClick={() => {
            if (login) refuse(login);
            setStep({ at: 'in' });
          }}
        >
          {!login ? 'Not now' : here ? `Stay as ${here.name}` : 'Not me'}
        </button>
      </div>
    </Card>
  );
}
