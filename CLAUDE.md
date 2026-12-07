# bluff-frontend-portrait — guide for Claude

**This is the portrait (upright) twin of `bluff-frontend`.** It started as a copy of `bluff-frontend` at `da3e670`, the last
version before the landscape and 3D-table redesign, and keeps that original upright design. Both apps talk to the same
`bluff-backend`, so `src/types.ts` must stay identical in all three repos. A feature or fix wanted in both apps has to be
made in both repos; the landscape one lives in `../bluff-frontend`.


Phone-first React app for **Game Baithak** (`APP_NAME`), a free home for real-time 2–4 player games with friends: 21 games, 🃏 Bluff, 7️⃣ Crazy 7, 🌈 Rang (hand-wired) and 18 registry games (🎲 Ludo, 🐍 Saanp Seedhi, 👑 Raja Mantri Chor Sipahi, ♟️ Chess, Carrom and more; the list is `GAME_CATALOG`). Repo names, storage keys and socket paths still say bluff.
Deployed on Vercel (https://bluff-frontend-portrait.vercel.app, auto-deploys `main`). The server is the sibling repo
`bluff-backend` (Render). If both repos sit side by side, the parent folder's `CLAUDE.md` has the whole-project
guide, the feature list and the owner's working preferences. Read it first.

## Stack

React 18 + Vite 8 + TypeScript, socket.io-client, no UI library. Base styles are in `src/styles.css` (colour tokens in
`:root`, green felt theme); the rest are in `src/styles/*.css`, imported by `main.tsx` or by the screen or table that uses them. Voice: Web Speech API (`lib/speech.ts`); sounds: Web Audio (`lib/sounds.ts`); PWA via
`public/manifest.webmanifest` and `public/sw.js`.

## Map

| File | Role |
|---|---|
| `src/types.ts` | Copy of `bluff-backend/src/types.ts`. **Never edit here first**: change the backend file and copy it over |
| `src/App.tsx` | Picks the screen: intro (`Splash`) → admin → Home → Lobby → Table; popups |
| `src/useBluff.ts` | Socket connection, room state, every game/room action |
| `src/useAuth.ts` | Login state, coins, friend-request count, profile data |
| `components/Lobby.tsx` | Game picker (🃏 Bluff / 7️⃣ Crazy 7, host), players (bots get a 🤖 row and 🤖 Add a bot), settings per game (Bluff extras: Peek, Bet, Teams, and 🤖 Bot level once a bot is seated; Crazy 7: cards each, picks per turn, Stack 7s; stake capped with bots), 2v2 slots and swap popup, host tools via `PlayerSheet`; quick taps merge for 3 s but a refused one is dropped; the stake cap and bot name come from `stakeLevelOf` (chess: its bot level, and a weaker level lowers the stake in the same patch) |
| `components/AccountCorner.tsx`, `lib/roomChat.ts` | Coins/avatar corner (in a room, Log in and Profile → Log out wait: "Leave the room first", Hindi `hi.uprightFix.ts`); room chat copy kept to the last `ROOM_CHAT_MAX` lines |
| `components/FriendsSheet.tsx` | Search, requests, friends, invites; Ask to join / 👀 Watch a friend's room (they say yes in `JoinAsks`, top right) (`actions.joinFriend`) |
| `components/DmPage.tsx`, `lib/dm.ts`, `styles/dm.css` | Private chat; tap my bubble → 🗑️ Delete for everyone → confirm (removed only after the server says yes); `dm:deleted` drops a message live; `dm:cleared` closes the chat with that friend; unread counts refresh on `dm`, `dm:read`, `dm:deleted`, `dm:cleared`, `friends:changed` and reconnect; an open thread refetches its newest page on reconnect (merged by id, marked read when visible) |
| `components/OnlineFriends.tsx`, `lib/onlineFriends.ts` | 🟢 Home "Online now" strip and the online count (corner pill, lobby Friends button); one shared friends poll (`useOnlineFriends`) |
| `components/FriendOnline.tsx`, `FriendAlertsRow.tsx`, `lib/friendAlerts.ts` | "👋 came online" card (top right, every screen, mounted in `App`; groups arrivals; Invite in a lobby; chime) and its per-phone Profile switch |
| `components/Table.tsx` | The Bluff game: seats, pile, Bluff / Peek / Bet, partner cards, hand, menus, end game. Loaded lazily; the pieces other screens share (`Seat`, `SeatSheet`, `GameMenu`, `useOnChange`) live in `components/tableParts.tsx`, so import them from there, never from `Table.tsx` |
| `components/Crazy7Table.tsx` | The Crazy 7 game (`App` picks it when `view.config.game === 'crazy7'`): deck, pile, 7 penalty banner, playable cards glow (`Hand` `playable`/`dimRest`), Pick / Pass / 📢 Last card, move animations from view diffs |
| `components/Overlays.tsx` | `Backdrop` (every sheet/modal), rank/pick/peek/bet sheets, reveal, game over, people list |
| `components/ProfilePage.tsx`, `ProfileParts.tsx`, `ProfileTabs.tsx`, `XpGuide.tsx` | Your profile: header, then Stats · Social · Looks · Settings tabs (last tab remembered per phone); levels, achievements, games |
| `components/MissionsPage.tsx`, `SecretMissions.tsx`, `SeasonPassPage.tsx` | 🎯 Missions page and its Home/Profile button (daily and weekly sets, the daily swap, the games ladder); 🤫 secret mission card pill by the hand and its game-over reveal; the season pass page, its Profile button and the Home tile (`SeasonPassHomeButton`: days left, reward dot; nothing for guests) |
| `components/LeaguePage.tsx`, `Rivals.tsx`, `Ranked.tsx` | 🏆 Friends league page and button; ❤️ games together on friends' cards and the profile (💖 for the most played); 🏅 rank card (season day / countdown, past seasons), chip and game-over line |
| `components/LieRecap.tsx`, `Saza.tsx` | Game-over Lie reveal (tap a name for every play and leftover cards) and Saza badges (sticker, picker) |
| `components/LiveVoice.tsx`, `lib/liveVoice.ts` | 🎧 Live voice: hear/talk buttons, seat marks, the one quiet line; WebRTC peers (players and watchers with `live`, dropped as soon as the view says they left) kept in step with `RoomView` by `LiveVoiceSync` in `App`; `voiceAllowed` = logged-in seated player, or logged-in watcher while `watchTalk` is on, and never while the admin switch `settings.chat.voice` is false (buttons, lobby row and host setting hide, peers torn down) |
| `components/RemoveVote.tsx`, `styles/private-rooms.css` | 🗳️ Vote to remove (shown by `canStartRemoveVote`: seated non-hosts; the host as target only with 3+ seated) with its confirm, and `VoteBanner` (yes/needed, countdown, Yes/No when `canVote`; once everyone said yes `awaitingHost`: the host gets Remove / Keep → `actions.voteApprove`, the rest see "Waiting for the host…" with a bar). Kicked toasts in `useBluff` use `KICKED_TEXT` (vote: ban minutes, plus the forfeit line) |
| `components/WatchTalk.tsx`, `lib/watchTalk.ts` | Host's "🗣️ Watchers can talk" On/Off (`actions.setWatchTalk` → `room:watchTalk`) in the lobby and every table menu (`GameMenu`); muted watchers get "The host muted watchers" in place of the chat input, no quick chat or throws; Hindi for votes, watcher talk and the 15-second reward lines in `hi.private.ts` |
| `components/PlayerSheet.tsx` | Public card for any player (no private data) |
| `components/AdminPanel.tsx`, `AdminUserPage.tsx`, `AdminStats.tsx`, `AdminDbSpace.tsx` | Admin user list and user page; the 📊 Stats tab's database space bar (used / 512 MB, red above 80%) and its biggest collections, "unknown" when the server can't tell |
| `components/AccountSheet.tsx`, `ResetPasswordForm.tsx` | Log in / Sign up sheet; "Forgot password?" opens the admin-code form (username, 6-digit code, new password → `auth.resetPassword` → `POST /api/auth/reset`), logged in like Log in with a toast; Hindi `hi.account.ts` |
| `components/AdminUserAccount.tsx`, `styles/admin-account.css` | Admin user page (players only): 🔑 Reset code row (`/reset-code`; the code shows once in a big box with Copy, never kept) and 🗑️ Delete account (typed username confirm, `/delete`, then "Deleted account"); `AdminUserPage` also has "Lock name for 60 days" on rename (`lockName`) and shows the server's blocked-word `warning` |
| `components/AdminSwitches.tsx`, `AdminChatSwitches.tsx`, `AdminBlockedWords.tsx`, `AdminSwitchParts.tsx` | ⚙️ Switches tab: maintenance, banner, 💬 chat switches (room, quick, DMs, 🎧 Live voice), 🚫 Blocked words box (one per line or commas, `n/300`; `blockedWords` patched only when changed), games; one Save with a confirm |
| `components/AdminRooms.tsx`, `styles/admin-rooms.css`, `lib/i18n/hi.adminrooms.ts` | 🚪 Rooms tab (6th admin tab; the tab bar takes a column per tab): every open room (`GET /api/admin/rooms`, every 10 s while shown, ↻ Refresh) as stacked cards; 👀 Watch (`actions.adminWatch` → `admin:watch`, passed in from `App` as `onWatch`; leaving the room reopens the panel on Rooms), ✖ Close room and ✕ per seat, both with `ConfirmBox`; a 404 shows "Needs a newer server". Players told by `room:kicked` `admin` (`ADMIN_ROOM_TEXT`) |
| `components/AdminGifts.tsx`, `AdminAlerts.tsx`, `GiftPopup.tsx` | 🪙 Economy tab extras, one column (`styles/admin-gifts.css`, Hindi `hi.gifts.ts`): 🚨 coin farming alerts (`/api/admin/alerts`, read only; a `funnel` with `via: 'stakes'` shows as 🎲 Stake funnelling "via staked games", Hindi `hi.uprightFix.ts`; a name opens `AdminUserPage` via `onOpenUser`), then 🎁 Gift to everyone (coins, audience, message, confirm; recent gifts with Stop; `/api/admin/gifts`). `GiftPopup` shows admin gifts paid on `/api/me` (`auth.gifts`) once, after the daily bonus popup; the message is plain text |
| `components/ShopPage.tsx` | 🛍️ Coin shop (Home and Profile → Looks; hidden for guests): balance card with the "coins are only for fun, no real money" line, running rentals, then a section per item kind |
| `components/GameHub.tsx`, `lib/gamePick.ts` | Home game grid from `GAME_CATALOG` (tiles, category chips, last played per phone); a tapped tile sets the game the next created room starts in |
| `games/registry.tsx` | `GAME_UI`: registry game kind → lazy `Table` and `Rules`; `App` routes `isPlugged(view.config.game)` there |
| `games/ludo/` | Ludo: `LudoTable` (seats at the board corners, banners, game over), board, goti, dice, `looks.ts` + `LookPicker.tsx` (board themes, goti styles, per phone, by level), `Rules.tsx`; sounds are the `ludo*` entries in `lib/sounds.ts`, styles `styles/ludo.css`. Paired gotis under Joda get a colour plate (`GotiSpot.joda` from `layout`, `.ld-joda-ring` in `styles/ludo.css`); `Rules.tsx` explains the Joda option; Hindi is in `hi.ludo.ts`. Dev only: `?ludoPreview=1` (`Preview.tsx`, local game vs 3 bots, `window.ludoRoll = 6` forces a roll), `?ludoPreview=over` (podium), `?homePreview=1` (Home without a server) |
| `games/snakes/` | Saanp Seedhi: `SnakesTable` (Ludo's rows, seats and floating dice; flash lines and bursts), `Board` (SVG board, our own snakes and ladders from `SNAKES`/`LADDERS`), `Tokens` (hop, bounce, slide along the snake curve, climb, bite jump-back, all after `DICE_MS`), `geometry.ts`, `Podium`, `Rules`; gotis and dice reuse Ludo's `Goti`, `Dice` and looks; styles `styles/snakes.css` on top of `styles/ludo.css`; sounds `ladderClimb`/`snakeSlide`/`snakeBite`. Dev only: `?snakesPreview=1` (`window.snakesRoll`, `window.snakesAt`), `?snakesPreview=over` |
| `games/rmcs/` | Raja Mantri Chor Sipahi: `RmcsTable` (4 seats round a table, chits, Mantri guess, result effects), `Chit`, `Podium` (ranking + round history), `Rules`; styles `styles/rmcs.css`; sounds `chit*`/`rajaShown`/`chor*`. Dev only: `?rmcsPreview=1` (`window.rmcsRole`), `?rmcsPreview=over` |
| `games/chess/`, `src/chess/` | Chess: `src/chess/` is the shared rules/engine/analysis library (synced from the backend by `bluff-backend/tools/sync-chess.sh`, never edit here); `lib.ts` and `contract.ts` are the one import door each. `ChessTable` (player strips with clocks, `Board` with tap/drag, premove, promotion, pockets, marks, atomic blasts; `Controls`, offers, `ChessEnd`), `Options` (lobby: variant sheet with diagrams, time by speed, rated, colour, bot level), `Rules` + `diagrams.ts`, `Analysis` (review in a Web Worker: `engine/worker.ts`, `engine/useEngine.ts`, cached per game in localStorage), watcher engine lines, `ChessProfile` (Profile → Stats → ♟️ Chess ratings: perf cards, `RatingGraph`, games, leaderboards via `chessApi.ts`), `looks.ts` + `LooksSheet` (4 boards, 2 piece sets from `pieceArt.tsx`, copied byte-identical from `../bluff-frontend`), sounds `chess*` in `lib/sounds.ts`, Hindi `hi.chess.ts`/`hi.chessrules.ts`, styles `styles/chess-*.css`. Dev only: `?chessPreview=1` (vs a bot), `=over`, `=watch`, `=lobby`, `=analysis`, `=profile`; `&chessVariant=atomic&chessTime=3+2&chessFen=…` |
| `games/carrom/`, `src/carrom/` | Carrom: `src/carrom/` is the shared deterministic board + physics (synced from the backend by `bluff-backend/tools/sync-carrom.sh`, never edit here; `lib.ts` is the import door). `CarromTable` (board turned so my side is at the bottom, `useShotAnim` replays each shot with `CarromSim` at 60 fps then snaps to the server's board, sounds from its events), `Board` (wooden board in cm), `Pieces`, `Aim` (slide the striker, pull back; aim line to first contact, power ring), `geometry.ts`, `Podium`, `Rules`; styles `styles/carrom.css`; sounds `carrom*`. Dev only: `?carromPreview=1` (=4 2v2, =free, =over) |
| `games/bomb/` | Bomb Pass: `BombTable` (seats round a felt table, the bomb flies to the holder, BOOM with shake/soot/heart pop, ticks by `heat`), `BombArt`, `TaskCard` (big one-tap answers, arrow swipe), `Podium`, `Rules`; styles `styles/bomb.css` + `bomb-table.css`; sounds `bomb*`. Dev only: `?bombPreview=1` (=2, =over) |
| `games/seabattle/` | Sea Battle: `SeaTable` (big target sea, minis to switch target, powers bar, shooter → target arrow over the chips), `Sea` (grid, ships, marks, radar, fx), `ShipArt`, `Placement` (drag/turn/Shuffle/Ready), `Parts`, `Podium`, `Rules`; styles `styles/seabattle.css` + `seabattle-table.css`; sounds `sea*`. Dev only: `?seabattlePreview=1` (=2, =battle, =over) |
| `games/gomoku/`, `games/uttt/`, `games/wordhunt/` | Five in a Row (`StoneBoard`: wooden SVG board, glossy stones, ghost stone + tap twice or Place (per-phone `gomoku.confirm`), pinch/double-tap/🔍 zoom and one-finger pan in `usePanZoom`), Ultimate Tic-Tac-Toe (`UtttBoard`: chalkboard, glowing active boards, hold a cell for the send arrow or FREE, lift to play, stamps, big line), Word Grid Hunt (`LetterGrid`: drag through tiles, a tile joins inside its 70% inner circle, slide back to undo; word checked by `actions.gameMoveTry` and answered by `view.lastTry`; `WordReveal` columns, ★ unique, best word, missed; the last round's reveal shows before the podium). Each has `Podium`, `Rules`; styles `styles/gomoku.css`, `uttt.css`, `wordhunt.css`; sounds `gomoku*`, `uttt*`, `word*`; Hindi `hi.gomoku.ts`, `hi.uttt.ts`, `hi.wordhunt.ts`. Dev only: `?gomokuPreview=1` (=4 19×19, =over), `?ultimatePreview=1` (=mid, =over), `?wordhuntPreview=1` (=5, =reveal, =over; a tiny demo word list, the real dictionary is server-only) |
| `games/sikka/` | Sikka Line: `SikkaTable` (party chips, Jodi team pills, status strip, toasts for blocks / threats / the line), `Board` (SVG wooden stand with round holes; press a column for the ghost coin, slide to pick, lift to drop; coin falls with a bounce, last ring, winning glow and strike, full columns dim), `lib.ts` (runs, winning columns, block check: display only, the server decides), `Podium`, `Rules`; styles `styles/sikka.css`; sounds reuse `gomokuStone` / `gomokuFive` / `gomokuGhost`; Hindi `hi.sikka.ts` |
| `games/goti/` | Goti Kood (checkers): `GotiTable` (party chips with gotis left, status strip with forced-capture hints, board turned so my colour is at the bottom, watchers see White at the bottom), `Board` (wooden squares, glowing movable gotis, orange for must-capture, landing dots, red rings for capture landings; tap each landing or drag; one legal way on auto-completes), `useHops` (the last move hop by hop, taken gotis fade at the chain's end, crown flip), `Coin` (the carrom coins from `carrom/Pieces.tsx` with a gold crown for kings), `Tools` (⚑ Draw / Resign sheet with confirms, the draw offer Yes / No), `lib.ts` (reads the server's `legal` paths only, never rules of its own), `Podium`, `Rules`; styles `styles/goti.css`; Hindi `hi.goti.ts`
| `games/kanche/` | Kanche Jhatka (original marble-tilt game): `KancheTable` (party chips with score, marbles left, lost and last tilt; "Chakkar x/S" pill, gold Aakhri Chakkar; drop on a pulsing edge cell, ↩ Undo place, swipe the tray (it leans, drag back to cancel, side-edge dead zone) or the cross pad + ✓; Tilt preview ghosts, gold lock groups and the red GIFT chip; rolls replayed from `last.moves`, JAM GAYA / GIFT banners, +n flying to the chip, khatra glow, grey marbles, colour-blind marks), `Tray`, `Parts`, `Podium` (Kancha King, self vs gifted), `Rules` (sections + worked example on mini trays), `lib.ts` (preview and example, only the shared `kanche*` simulator in `types.ts`); styles `styles/kanche.css`; sounds reuse `gomoku*`/`carromClack`/`utttBoard`/`chessOffer`; Hindi `hi.kanche.ts` |
| `components/GameStats.tsx` | Profile Stats → 🎮 Games: a card per catalog game from `stats.perGame` (older totals as fallback) |
| `components/GameHistory.tsx`, `lib/gamePage.ts`, `styles/game-history.css`, `lib/i18n/hi.history.ts` | Saved games list on Profile → Stats (Recent games) and the admin user page: a chip per game played (`byGame`), a card per game (game art, real game name, Won / Lost / 2nd of 4 / Stopped pill, coins, ▶ replay; tap for players by place, stake, reward, Bluff or picks numbers, awards), ‹ Newer / Older › pages of `GAME_PAGE_SIZE` from `/api/me/games` or `/api/admin/users/:id/games`, a note that games are kept `GAME_HISTORY_DAYS`. `asGamePage` reads older servers that send only `games` |
| `components/AdminUserFriends.tsx`, `styles/admin-friends.css` | Admin user page 👥 Friends: friends and open requests with Remove / Cancel (confirm; their chat goes too), friend requests on/off for the account (`/friend-ban`), people this account may never be friends with (Allow) and Block someone by search (`/friend-blocks`); changes refresh Admin history (👥 lines) |
| `components/SeasonStrip.tsx`, `lib/season.ts`, `styles/season-strip.css` | The ranked season strip from `PublicSettings.season`: "Season N starts in X days" while booked (countdown each minute), "Season N has started!" for `SEASON_NEWS_DAYS`; big with ✕ on Home (closed per news, per phone), `compact` one-line pill in every lobby |
| `components/BannerSpotlight.tsx`, `styles/banner-spotlight.css` | A new admin banner opens once per phone as a big "📣 Announcement" card on Home (waits for other popups); the bar itself stays on Home, bigger and brighter |
| `components/ErrorBoundary.tsx` | "Something went wrong" screen (Reload, Back to Home) around the app and each screen/table (`App`, `main.tsx`); `LostGameCard` after a restart that lost the game (only after a restart, or the same room mid-game for a seated player; a dropped lobby seat or watcher gets the server's message as a toast); dev only: `window.bluffCrash = true` shows it |
| `components/Reconnecting.tsx` | Offline in a room: dimmed table with "Reconnecting… your seat is held"; `SeatHeld` strip with other players' held-seat countdowns (`PublicPlayer.seatMsLeft`) |
| `lib/lazyRetry.ts`, `lib/useTimeouts.ts` | Lazy chunks retried once before the error screen; table timers cleared on unmount (no sounds or confetti after leaving) |
| `lib/serverClock.ts`, `lib/fairPlay.ts`, `lib/i18n/hi.fairplay.ts` | Server clock offset for absolute countdowns (Ludo timed, Raja Mantri); Stop wording on staked/ranked tables (Stop = your forfeit); Hindi for forfeits, restarts and the error screen |
| `lib/back.ts` | `useBack(handler)`: the phone back button closes one step at a time |
| `lib/progress.ts` | Titles, level info, achievements, daily-ladder helpers |
| `lib/motion.ts` | `confetti` / `confettiAt`, `useCountUp`, `reducedMotion` |
| `components/Flyers.tsx`, `components/fx/`, `lib/throwSounds.ts`, `styles/throws.css`, `public/fx/` | Emoji throws and coin gifts: lazy-loaded effects engine, Noto animated emoji (Lottie, CC BY 4.0: keep the credit under the throw buttons) played by `lottie-web` light |
| `components/Ambient.tsx`, `Rolling.tsx`, `FlyingCards.tsx` | Floating suits behind the lobby; counting numbers; cards flying to the pile, seats and hand |
| `lib/common.ts` | Small shared helpers: `BUBBLE_MS`, `DAY_MS`, `MEDAL`, `plural` |

## How to add a new game (frontend side)

1. Backend first: add the `GAME_CATALOG` entry (options, colours, players), the `PluggedView` / `PluggedMove` variants and the kind in `PLUGGED_GAMES` in `bluff-backend/src/types.ts`, then copy the file here (keep line 1).
2. Make `src/games/<kind>/` with a `Table` (props `PluggedTableProps`; send moves with `actions.gameMove({ kind, move })`, read `view.plugged`) and a `Rules` component.
3. Add one line to `GAME_UI` in `src/games/registry.tsx`. `App`, the socket handshake (`games`) and the lobby follow by themselves: the game picker and the option rows come from the catalog.
4. Home tile, profile 🎮 Games card and per-game played / wins come from the catalog and `stats.perGame` automatically; add special counters to `GameStats.tsx` and achievements to `lib/progress.ts` if the game has its own.
5. Hindi: a `lib/i18n/hi.<kind>.ts` registered in `hi.ts`. Sounds: new entries in `sfx` (`lib/sounds.ts`).
6. Same steps in `../bluff-frontend`.

## Patterns to reuse

- Sheets and popups: `Backdrop` (bottom sheet, or `center` for a modal). Full-screen pages: `FullPage`. Both handle the phone back button.
- Risky actions get an in-app confirm popup (see `confirm-box` in Table / AdminUserPage), not `window.confirm`.
- Keep screens simple: few words, one button that opens a sheet rather than many inline controls, mobile width first (375px).
- `vercel.json` sets security headers. Its CSP `connect-src` lists the Render backend (https + wss): update it if the backend URL changes. No inline scripts (CSP `script-src 'self'`).
- Motion: animate only `transform` / `opacity` (the "motion pass" section at the end of `styles.css`). Containers that may hold fixed sheets use `backwards` fill so no transform is left behind. Everything stops under the phone's reduced-motion setting; JS motion checks `reducedMotion()`.
- `cx(...)` joins class names; coins are shown with `formatCoins` / `compactCoins` (Indian grouping).

## Commands

```bash
npm run dev
```
(Vite on :5173; it talks to `http://<same host>:3001` unless `VITE_SERVER_URL` is set)

```bash
npm run build
```
(type-checks, then builds; must pass before committing)

To try several players in one browser, use different addresses for separate storage: `http://localhost:5173`,
`http://127.0.0.1:5173`, `http://[::1]:5173`.

## Rules of thumb

- Commit or push only when the owner asks. Commit with the repo's configured identity and end messages with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Push after the backend:
  ```bash
  GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main
  ```
- Match the existing style; short one-line comments; no secrets in code.
