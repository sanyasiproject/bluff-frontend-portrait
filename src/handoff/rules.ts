// What to do when this app is opened from the other one, apart from the screen so it can be tested (tools/handoff.test.ts)
import type { HandoffResponse } from '../types';

export interface Here {
  loggedIn: boolean;
  /** the account this phone knows here, if any: its login may have ended */
  userId: string | null;
  /** the link said that a seat comes along */
  seatSent: boolean;
  /** the token of the seat this tab holds, if any */
  seat: string | null;
}

/**
 * in: start as usual · failed: say what did not come along · enter: take it over ·
 * ask: it isn't this app's own (another login, or a guest's seat while someone is logged in here or sits at another table). They
 * say yes first, so a link from someone else can't quietly change the account or the table
 */
export function arrival(got: HandoffResponse | null, me: Here): 'in' | 'failed' | 'ask' | 'enter' {
  if (!got) return me.loggedIn && !me.seatSent ? 'in' : 'failed';
  const { login, same, here, seat } = got;
  // a guest's seat held back by the server: the account here sits in a room of its own
  if (me.seatSent && !login && !seat) return 'failed';
  const other = login ? login.user.id !== me.userId : !same && seat !== null && (here !== null || (me.seat !== null && me.seat !== seat.token));
  return other ? 'ask' : 'enter';
}
