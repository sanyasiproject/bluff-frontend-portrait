import { LOGIN_ALERT_TEXT, PASSWORD_REQUEST_TEXT, SUPPORT_ID, SUPPORT_NAME, type PublicUser, type SupportChat } from '../types';
import type { Auth } from '../useAuth';
import { Backdrop } from './Overlays';
import { ContactCard } from './ContactAdmin';
import { PasswordRequestCard } from './PasswordAsk';
import { ResetPasswordForm } from './ResetPasswordForm';
import { SupportChats } from './SupportChats';

// Dev only (?homePreview=1&supportPreview=card | asked | forgot | player | admin): the password ask and support chats
// on made-up data, no server (sending answers "No connection" or similar)
// since Contact admin: card and asked show the Change password and Contact admin cards, player the one Support chat
// since 2026-12-26: card has 3 of today's messages left, limit has none, asked is an older server (one a day); the request card shows above

const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const msg = (from: string, to: string, text: string, h: number) => ({ id: `${from}${h}`, from, to, text, at: ago(h), read: false });

/** what a player sees: two admins, one wrote back */
// since the one Support thread: one chat, here with the game's login notice as its last line
const PLAYER_CHATS: SupportChat[] = [
  { id: SUPPORT_ID, username: SUPPORT_ID, displayName: SUPPORT_NAME, avatar: null, admin: true, last: msg(SUPPORT_ID, 'me', LOGIN_ALERT_TEXT, 1), unread: 1, passwordRequestAt: null, open: true },
];
/** what an admin sees: two players asked */
const ADMIN_CHATS: SupportChat[] = [
  { id: 'p1', username: 'ravi_07', displayName: 'Ravi', avatar: null, admin: false, last: msg('p1', 'me', PASSWORD_REQUEST_TEXT, 0.2), unread: 1, passwordRequestAt: ago(0.2), open: true },
  { id: 'p2', username: 'meera', displayName: 'Meera Sharma', avatar: null, admin: false, last: msg('me', 'p2', 'Done, your code is 482913', 30), unread: 0, passwordRequestAt: null, open: true },
];

export function SupportPreview({ auth, mode }: { auth: Auth; mode: string }) {
  const user = {
    ...(auth.user ?? {}),
    id: 'me',
    username: 'ravi_07',
    displayName: 'Ravi',
    role: mode === 'admin' ? 'admin' : 'player',
    resetCodeOn: false,
    passwordRequestAt: mode === 'asked' ? ago(2) : null,
    contactLeft: mode === 'asked' ? undefined : mode === 'limit' ? 0 : 3,
  } as PublicUser;
  const fake = { ...auth, user } as Auth;
  const back = () => history.back();
  if (mode === 'forgot')
    return (
      <Backdrop onClose={back}>
        <ResetPasswordForm auth={fake} onDone={back} onBack={back} />
      </Backdrop>
    );
  if (mode === 'player' || mode === 'admin')
    return (
      <Backdrop onClose={back}>
        <h3>Friends</h3>
        <SupportChats auth={fake} demo={mode === 'admin' ? ADMIN_CHATS : PLAYER_CHATS} />
      </Backdrop>
    );
  return (
    <main className="screen" style={{ padding: 16 }}>
      <PasswordRequestCard auth={fake} />
      <ContactCard auth={fake} />
    </main>
  );
}
