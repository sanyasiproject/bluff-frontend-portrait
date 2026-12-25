# Game Baithak frontend (portrait)

The upright twin of `bluff-frontend`: the same game and the same server, with the original portrait design (a copy of
`bluff-frontend` at `da3e670`, before the landscape and 3D-table redesign). Deployed as its own Vercel project.

**Deploying it as a second site:** import this repo into Vercel as a new project with the same `VITE_SERVER_URL`
as the landscape app, then add the new site's address to the backend's `CLIENT_ORIGIN` on Render
(comma separated, next to the landscape app's), or the server will refuse its connections.

Mobile-first React app for **Game Baithak**, a home for 2–4 player online games with friends: 18 games, among them 🎲 Ludo, 🐍 Saanp Seedhi, 👑 Raja Mantri Chor Sipahi, ♟️ Chess, ⚪ Carrom, 🃏 Bluff, 7️⃣ Crazy 7 and 🌈 Rang. Connects to `bluff-backend` over Socket.IO and reads every move aloud with the phone's built-in voice.

## Run locally

Start the backend first (`npm run dev` in `bluff-backend`), then:

```bash
npm install
npm run dev      # http://localhost:5173
```

Open it in several browser tabs (or a normal + private window) to play as different people. Each tab is its own player.

## Play on real phones over home Wi-Fi

1. Mac and phones on the same Wi-Fi.
2. `npm run dev` prints a **Network** address, e.g. `http://192.168.1.5:5173`. Open that on each phone.
3. The app finds the backend on port 3001 of the same Mac automatically. If macOS asks whether `node` may accept incoming connections, allow it.

## Deploy on Vercel (free)

1. Push this folder to its own GitHub repo.
2. Vercel → **Add New → Project** → import the repo. Framework **Vite** is detected (build `npm run build`, output `dist`).
3. Environment variable `VITE_SERVER_URL` = your Render URL, e.g. `https://bluff-backend.onrender.com`. Deploy.
4. Put the Vercel URL into the backend's `CLIENT_ORIGIN` on Render and redeploy it.

`VITE_SERVER_URL` is baked in at build time, so redeploy the frontend after changing it.

`VITE_OTHER_APP_URL` (optional) = the Wide app's address, for the button that opens it; without it the live Wide site is used.

`vercel.json` adds security headers (Content-Security-Policy, no framing, nosniff, Referrer-Policy, Permissions-Policy). Its `connect-src` names the Render backend (`https://` and `wss://`): **if the backend URL changes, update it there too**, or the app can't reach the server.

## Invite links

- The lobby has **WhatsApp**, **Share…** (phone share sheet) and **Copy**. They send `Join my Bluff game 🃏 Room code: ABCD` plus `https://<site>/?room=ABCD`.
- Opening the link joins that room directly: a phone that already had a seat there gets it back, a phone with a saved name joins at once, and a new phone only types a name and taps **Join room ABCD**.
- The `?room=` part is removed from the address bar once inside, so reloading or leaving never re-joins by itself.
- Shared links go through `/i/room/CODE`, `/i/cup/CODE` and `/i/friend/USERNAME` (`api/i.ts`): WhatsApp shows a picture with the game's name or the cup's prize, then the app opens.
- A cup's link opens the cup itself, also without an account: game, prize, who is in, when it starts. The account comes after **Join free**, and then you're in.
- Links carry who sent them: a new friend gets 1,000 coins after a first full game, and the sender a friend spin once that friend has played 5 games on 2 days (`src/bring/`).

## Switching to the Wide app

- One tap opens the Wide app with the same login and, in a room or a running game, the same seat: the **Wide** pill on Home, Settings, the end of the lobby page and the table's ⋯ menu.
- The first time it asks "Continue as Priya?" there; after that it goes straight in. Where another account is logged in, it asks first and can stay as it is.
- The link carries only a random key that works once and for two minutes; the login itself never goes into a link (`src/handoff/`).
- A friend's invite or a cup's link that wasn't used yet comes along too.
- Phones: Android opens the installed Wide app from Chrome 158 on, when both apps were installed with the same browser; otherwise its website opens. On an iPhone the website opens over this app.

## Accounts

- When the backend has a database, the home screen offers **Log in / Sign up**; otherwise only guest play is shown.
- Logged-in players play under their account name; wins, losses, stats and coins are saved. **My stats** shows lifetime numbers and the last 10 games.
- Admins get an **Admin** button: a **Guest play** On/Off switch (asks first; when off, guests see "Log in to play" instead of Create/Join), search all users, give or take coins (with a reason), make someone admin. The 📊 Stats tab also has a database space meter (used of 512 MB, red above 80%) and the biggest collections. The 🪙 Economy tab also has 🚨 **coin farming alerts** over the last 7 days (pair farming, gift funnelling, unusual gains; read only, names open the player) and 🎁 **Gift to everyone** (coins, everyone or accounts active in 7 / 30 days, a short message; players get it once, with a popup, the next time they open the app; Stop ends one early).
- Admin 🚪 **Rooms** tab: every room open on the server right now (game, code, playing / lobby, stake, 🔒 PIN on, seats with who's online, away or offline; refreshes every 10 s). 👀 **Watch** opens any room as a watcher (PIN-locked or mid-game, no host's yes), ✖ **Close room** ends it for everyone with no coins won or lost, ✕ by a seat removes that player without a forfeit; both ask first and go in the admin log. Players see "This room was closed by an admin." or "An admin removed you from this room." and land on Home.
- The login token is kept in the browser and sent as `Authorization: Bearer …` to the API and in the socket handshake.

## Coins, friends and hosting

- **Top-right corner:** coins + avatar (with level and a red count of friend requests) opens the full **Profile** page: level, XP and this season's ranked division (everyone starts at 🥉 Bronze) on top; tap the avatar to change it; then four tabs (`components/ProfileTabs.tsx`; the last one used is remembered per phone as `bluff.profileTab`): **📊 Stats** (rank, coins and daily rewards, missions, record, play style, achievements folded with a **Show ▾** pill, recent games), **👥 Social** (Online now, Friends, rivals, league), **🎨 Looks** (avatar, table and cards, coin shop) and **⚙️ Settings** (✏️ your name, invite notifications, friend alerts, Admin for admins, Log out). ✏️ Your name (`NameCard.tsx`): the first change any time, then once every 2 months (locked card with the date); admins any time. Home shows a one-time "Is your name right?" card after login (`HomeNameCard`, once per player per phone, never for admins). A red count on Social shows friend requests. Guests see **Log in**.
- **Daily rewards:** a popup shows the +200 login bonus; the Game over screen shows each player's stake result, the daily games reward they reached, and how many more games until the next one.
- **🎯 Missions** (`components/MissionsPage.tsx`, from the home screen and the profile): 4 daily and 4 weekly goals from a bigger pool (Bluff wins, lies, ranked games, 2v2 wins, Crazy 7 stacks and more), each set with one to play with a friend; progress bars, rewards paid the moment a goal is reached (coins and XP), one free 🎲 swap a day, when the next set comes, and the daily games ladder on the same screen. The Game over screen lists missions a game finished.
- **Season pass** (`components/SeasonPassPage.tsx`): a Home tile with an "N days left" pill and a red dot when a reward waits opens the pass page; nothing for guests. With two or more rewards ready, **Claim all** at the bottom takes them at once. Profile → Stats keeps its pass button.
- **🏆 Friends league** (`components/LeaguePage.tsx`, from the home screen and the profile): a weekly board of you and your friends that starts again on Monday, with 👑 Champion, 🕵️ CID of the week and 🤥 Jhootha No. 1 crowns, last week's winners, how points work and a "Hide me" switch.
- **❤️ Games together** (`components/Rivals.tsx`): a friend's card shows only ❤️ and your finished games together (1 minute or more); the friend(s) you've played with most get a glowing 💖 Most played, which moves when someone passes them. The 👥 Social tab lists friends by games together. Read from `GET /api/me/rivals`.
- **🏅 Ranked** (`components/Ranked.tsx`, `src/rank/`): every game is ranked, in rooms and cups, and there is no switch: your place moves your rank points (1st gains the most, the lowest places lose), whoever stops or leaves comes last, and everyone starts at 🥉 Bronze. Points move only between logged-in people (2 or more) in games of 15 seconds or longer; bots and guests can play but never count. The lobby has a gold "RANKED GAME · You: 🥇 Gold 3" strip with a place ladder (1st ▲ 2nd ▲ 3rd ▼), or a dashed one that says what is missing (`view.ranked`, `src/rank/RankBanner.tsx`), and each player row shows their division and tier (`PublicPlayer.rank`). In the game the room code chip turns gold ("🏅 JJKR"), the table gets a gold edge and seats show the division emoji; game over shows each person's change ("🏅 +12") or why nothing moved (`src/rank/RankResult.tsx`). Your division and rank points show on your profile and player card with **Past seasons** (`PastSeasons`: best season named, the last 3 as chips, "All N seasons" opens one row per season) and the 50-point protection line ("Protected in Gold: 30 more before Silver"), the rank card shows the season's day or "ends in N days", and the game-over screen shows what moved. Admins book the next season 7 days ahead from the Admin page (day count, the button lights up from day 23, Call off until it starts); when it starts everyone drops 1.5 divisions.
- **🤫 Secret mission cards** (`components/SecretMissions.tsx`): each game deals every person one secret card (like "Catch 2 liars" or "Say last card in time"), shown as a small pill by your hand with your progress; tap to fold it. At game over everyone's cards are turned over with ✓ or ✗, and a done card gives +25 XP in a game that counts (finished, 1 minute or more, logged in, not removed by the host). With Lie reveal off, only cards that can't give a lie away are dealt.
- **Stakes:** the host picks Free … 10L in the lobby; the lobby explains it in one line and the Start button says what's blocking (guests, not enough coins).
- **Friends:** search players by name (shows if they exist, their level, and online status for friends only) and tap **+ Add**; accept requests (a red count shows new ones live), see who's online (and, for offline friends, when they were last online: "seen 2 h ago" on its own line in Friends, "last online 2 h ago" on their card, from `lastSeen`), add players straight from the lobby, and **Invite** friends who aren't in a room. Online friends get a popup with a Join button.
- **💬 Private chat** (`components/DmPage.tsx`, 💬 on a friend in Friends): message friends; tap your own message → 🗑️ Delete for everyone to delete it for both of you; unfriending deletes the chat; messages older than 180 days go by themselves.
- **🔔 Invite notifications (on by default):** the phone asks "Allow notifications?" at login or sign-up; players already logged in get a one-time card on Home (`NotifyCard.tsx`); a phone that allowed them before is signed up silently at start (`autoPush`). Switching them Off in Profile is remembered per player on that phone and never undone by itself. An invite to a friend whose app is closed then arrives as a phone notification; tapping it opens `/?room=CODE` and joins. Works in Android browsers and the installed app; on iPhone only in the app added to the Home Screen (iOS 16.4+). Logging out turns it off for that phone. Admins can switch the whole feature off and on (Admin page, under Guest play). Code: `src/lib/push.ts`, `components/NotifyRow.tsx`, and the `push` / `notificationclick` handlers in `public/sw.js`.
- **Ready check:** everyone in the lobby except the host gets **👍 I'm ready** (tap again to ask for a minute: **✅ You're ready · tap to wait**). Rows show ✅ Ready / ⏳ Not ready, and the host's Start stays grey (**⏳ Waiting for N players**) with the names in a pill above it until everyone is ready. A new stake or game, or turning a twist on or off, asks everyone again (`room:ready`, `PublicPlayer.ready`).
- **Host tools:** ✕ next to a player in the lobby, or 👥 in the game, removes someone.
- **End game:** once someone finishes 1st, the host can end the game: 1st place wins, everyone else loses.
- **Leave game:** any player can leave from ⋯ during a game (asks first). It counts as a loss and still pays the stake; in 2v2 the team loses. They stay in the pot and show as 🚪 Left · Lost on the end screen.
- **Join requests:** after a game starts, newcomers see "Waiting for the host…" with Cancel. The host isn't interrupted: they hear a knock, see a short "Ravi wants to watch" note, and a pulsing 👀 button with a count appears in the top bar and opens the list (No / Let in / Let everyone in). Anyone still waiting gets in when the room goes back to the lobby. After asking, or a no, there's a 10 s wait before asking again.
- **Join a friend:** in Friends, a friend in a lobby shows **Join** and **👀 Watch**; once their game is on, **👀 Ask to watch** sends the host a request. Joining gives up your current lobby seat.
- **Bots:** the host taps **🤖 Add a bot** in the lobby (one per tap, any free seat; ✕ removes). Bots show 🤖 on their seat, think for a human-like moment, peek, call, lie and chat in their own style. With bots the stake is capped by their level: Normal bots play only free games, Hard up to 🪙 100, Expert (and Crazy 7 bots) up to 🪙 1K; bots put in nothing, a person who wins takes every seat's stake, and coins lost to a bot are gone. A person must always be playing.
  - **🤖 Bot level** (Bluff, host): once a bot is seated, it's the first thing in Game settings: three even buttons, Normal · Hard · Expert (default Expert), each showing what can be staked against it (Free only · Up to 🪙 100 · Up to 🪙 1K). Stakes above the cap are greyed out, and the stake box says why. Everyone else sees it as a chip (`config.botLevel`).
  - Bluff bots count cards (decks, every claim, discards), call big impossible claims and likely finishing lies almost every time, peek only when a look could change their call, and read each logged-in player's saved habits from past games (server-side only). After any play, people get at least 2 s to call it before a bot moves.
  - They're hard to read at every level: they lie often (more to people who never call bots), sometimes hold real cards back (now and then even passing while holding the rank), set the fake-now-real-later trap themselves, and change plans every few rounds. Hard and Expert see through that trap when a person uses it (from saved habits, or after being caught by it a few times in the room); Normal can still be fooled by it.
- **🟢 Online now** (`components/OnlineFriends.tsx`, `lib/onlineFriends.ts`): a Home strip of friends online right now (free, in a lobby, in a game; Join for a lobby, tap for Friends), a green count next to the top-right avatar that opens Friends (in a lobby it sits on the Friends button instead, not counting friends already in the room), and Friends lists online friends first. One shared `GET /api/friends` read every 20 s while on screen and the tab is visible, plus once after `friend:online`.
- **👋 Friend alerts:** when a friend opens Game Baithak after 15+ seconds away (not if you're already in the same room), a card slides in at the top right on any screen with a soft chime; friends who come online together share one card, and in a lobby each row has **Invite** (`components/FriendOnline.tsx`, event `friend:online`). Each player can switch it off in Profile (`FriendAlertsRow.tsx`, saved per phone as `bluff.friendAlerts.<userId>`).
- **Avatars:** tap your picture on the Profile page to pick a girl or boy character or an emoji face, and a background (`AVATAR_CHARACTERS` / `AVATAR_FACES` / `AVATAR_BACKGROUNDS` in `src/types.ts`; looks in `src/lib/avatars.ts`, drawn by `components/Avatar.tsx`, picked in `AvatarPicker.tsx` with Girls · Boys · Emoji tabs). Characters are small SVG files in `public/avatars/`, drawn ahead of time with DiceBear (a dev dependency) from the fixed options in `src/lib/characters.ts` by `npm run avatars` (`tools/draw-characters.ts`), so phones download only the faces on screen. A new or changed character needs its id in `AVATAR_CHARACTERS` (both repos), its options in `CHARACTER_ART`, then `npm run avatars` and commit the SVGs (the script stops if the two lists differ). Rarer ones unlock with level (the server checks it on `POST /api/me/avatar`); gold, galaxy and rainbow shimmer. Everyone sees it on seats, lobby rows, Friends, profiles and Admin. Guests and players without one keep the first letter; bots stay 🤖.
- **🏅 Achievements** (`achievementsOf` in `lib/progress.ts`): 37 in ladders (games, wins, bluffs, bluffs never caught, bluffs caught, cards picked up, Crazy 7, level, coins), worked out from lifetime stats with nothing stored. The 11 originals keep their goals; the 26 harder tiers sit beside them and take weeks to months. **Never raise an existing goal**: it would take that badge away from players who have it. A player card shows only the highest earned badge of each ladder (`topEarned`).
- **Player profiles:** tap a player in the lobby or in Friends (list, requests, search) to see their public card: level, ranked division this season (🏅 Unranked before a ranked game; no level title), record, badges and a friend button. Not during a game.
- **Make host:** in the lobby the host taps a player → 👑 Make host (asks first).
- **Room extras:** 🔍 Peek power (No / 1–3), 🎲 Bet your call (coin games: one Bet button next to Bluff opens a sheet to pick the amount), 👥 Teams 2 vs 2 (team slots in the lobby: take an empty slot or ask to 🔄 swap; team colours, 🤝 partner's cards in the game, Shuffle) and 🤡 Saza for the loser (Bluff: the last player, or the bot holding the most cards when you go out first against 2+ bots, gets a random silly badge that wobbles on their seat and shows in the lobby and results until they win a Bluff game in the room; the winner can swap it on the game-over screen; `components/Saza.tsx`, event `room:saza`, `PublicPlayer.saza`, `RoomView.sazaPick`).
- **🤥 Lie reveal** (Bluff, on unless the host keeps lies secret in Extras, `config.secretLies`): the game-over screen turns up to 6 lies that got away face-up, boldest first (✗ on each fake, "survived a call" when a call turned a real card), then each player's lies out of their plays and how many were caught; tap a name to open every play they made (truths too, with the real cards) and the cards they still held (`components/LieRecap.tsx`, `RoomView.lieRecap`, event `room:plays`; never sent while the game runs).
- **🍀 House twists** (Bluff, host, both off by default; `config.kismat` / `config.seedhi`): **🍀 Kismat card** draws one random rank per game whose cards are wild (a chip by the Round chip, a small 🍀 on those cards, and reveals count them as real via `backsClaim`); **🪜 Seedhi** makes each follow claim one rank down, the same, or one up (three claim buttons in the action bar, `claimsAllowed`). The lobby's 🎭 Twists row sets both: Classic (off) or Chaos (on). Styles in `src/styles/twists.css`.
- **🛍️ Coin shop** (`components/ShopPage.tsx`; from Home and Profile → Looks, logged-in players only): rent XP boosts, a coin boost, auras, win bursts and entry flashes for a day or a week, and buy one-use 🛡️ Rank Shields; the balance card at the top also says coins are only for fun inside the app; there's no real money.
- **Phone back button:** closes one step at a time (sheet, page, lobby → home, in a game it opens the menu) and only leaves the app from the home page (`src/lib/back.ts`).
- **Motion:** cards deal out to every seat at the start, fly to the pile on each play and to whoever picks it up after a reveal; the turn seat gets a running gold ring; reveals land like a stamp; confetti when someone finishes, for a caught liar's caller and for winners; coins and XP count up. The lobby has floating suits. All of it turns off with the phone's reduce-motion setting.
- **Intro screen** while the app loads and the free server wakes up (`components/Splash.tsx`, with the same markup in `index.html` for the first paint).

## Crazy 7 (second game)

- **Pick the game:** at the top of the lobby the host chooses 🃏 Bluff (default) or 7️⃣ Crazy 7; the settings below follow the game and everyone else sees them as chips. Rooms, seats (2–5), bots, coins, invites, watching and host tools are shared.
- **Settings:** coins at stake, cards each (5 or 7), picks per turn (1–7), Stack 7s (On/Off), 1 or 2 decks.
- **Play:** match the top card's suit or number. Cards you can play lift and glow green, the rest fade; one tap plays a card. The deck glows when you may pick (tap it, or **Pick a card · n left**); **Pass** appears only when the room allows more than 1 pick a turn, after you've picked: it stops picking early. At the limit you must play a card that fits. With nothing to match, the first card is picked for you.
- **7s:** a big red banner shows the waiting pick ("Pick 4 or play a 7!"); only 7s glow; **Pick N** (or the deck, whose tip then says Pick N) takes it. With Stack 7s on, everyone hit by a 7 taps Pick N themselves, so nobody can tell who holds a 7; with it off the pick is taken for them.
- **📢 Last card** shows on your turn with 2 cards ("say it, then play") and right after you're down to 1; it turns red and shakes ("Say LAST CARD now!") while you're at risk. You're caught only when another player plays, picks or passes before you say it; if the turn just comes back to you, you can still say it or play your last card. Caught: next turn you pick 1 (plus any waiting 7) and miss it, and your hand shows 🙊 Missed. Seats show 📢, a red **1 card!** and 🙊. Bots wait at least 3.5 s when a person is at risk, and sometimes forget to say it themselves.
- **Table:** seats start from the player after you and that seat is tagged **next**; under the pile "Ravi played 7♠"; tapping a card off-turn says "Wait for your turn". A reload or rejoin mid-game doesn't replay the deal. If the host is offline anyone can Stop the game from ⋯.
- **Motion and sound:** the played card flies face up to the pile and lands (a 7 sends out a red shock ring and its own sting), picked cards fly from the deck, a bell rings for any Last card call, a buzz for a catch, a riffle when the pile is shuffled back in, and the winner gets confetti.
- If nobody can play and nothing is left to pick, the fewest cards wins. Leaving mid-game is a loss; in a 2-player game the other wins.
- Game over uses the same screen: the winner wins, everyone else lost (with cards left).

## Tutorial, looks and celebrations

- **📘 Practice tutorial** (`components/tutorial/`, `lib/tutorial.ts`): a scripted 1-minute game against Raju 🤖 for Bluff and for Crazy 7, with coach marks on what to tap. Offered once per account in the lobby before the first game of that kind (`user.tutorials`, `POST /api/me/tutorial`; guests per phone), and always from 📘 How to play on Home and in the lobby.
- **"? How to play"** (`src/learn/`): the "How to play" button on a game's box opens short played examples on its real board, case by case: how to play, how points go up and down with the sum, and the special cases. Every game has them, in English and Hindi. It also opens from every 📘 How to play, in the first-time offer and inside a running game. Bluff and Crazy 7 keep their 1-minute practice round, and every game its rules as text, on the same page. The phone's voice explains the pictures, and **Speed** (1x, 1.25x, 1.5x or 2x, remembered on that phone for every game) makes the voice and the pictures faster.
- **🎨 Table & cards** (`lib/look.ts`, `LookPicker.tsx`, `styles/looks.css`): felt themes and card backs unlocked by level, picked on the Profile page. Both are saved on the account and everyone at the table sees them. The **table** (`POST /api/me/table`, ids in `TABLE_THEMES` in `types.ts`) is the player's own felt (`data-table` on `<html>`) and, for everyone else, the background of that player's seat box (each seat carries `table`; `.seat[data-table]` sets `--seat-bg`). The **card back** (`POST /api/me/back`, ids in `CARD_BACKS`) shows on that player's cards: each seat carries `back`, and `pileTopBy` says who played each top pile card, so seat badges, Bluff pile cards, the call/peek sheets, the reveal and flying cards all get `data-back` of their owner. Cards nobody owns (Crazy 7 deck, practice, home screen) use the phone's own back from `data-back` on `<html>`. A look picked on a phone before this moves to the account once. Each back in `looks.css` is a block of variables (`--back-art`, edge, pad and frame colours, `--back-1/2` for seat badges) that `.card.back` in `styles.css` draws; felts are layered gradients plus a small SVG grain tile. Card faces (`PlayingCard.tsx`) use inline SVG suits, so they look the same on every phone, with framed J/Q/K. Avatar backgrounds and rings live in `lib/avatars.ts` and `styles/avatars.css`; character art in `lib/characters.ts` is drawn to `public/avatars/` with `npm run avatars`.
- **Celebrations** (`lib/celebrate.ts`, `lib/spotlight.ts`, `LevelUp.tsx`): one-card spotlight with a heartbeat, trophy + fireworks + crown on the winner and 🙈 on the losers, and a level-up screen that names newly unlocked looks.
- **Reactions on plays** (`PileReact.tsx`, `lib/pileReactions.ts`): hold the pile to drop an emoji on the last play (`chat:send` with `on: 'pile'`).

## Game screen

- Top bar: room code, pot, 👀 join requests (host, only when someone is waiting), 🔊 / 🎙️ live voice (ON / OFF), 💬 quick chat and ⋯ (sound, people, stop game, leave). Another player's chat message shows once, as a bubble on their seat; your own floats up.
- Quick chat is a small tray (emoji row + message pills); messages float up like emoji, wait a second at the top, and also show on the sender's seat.
- Tap an opponent's seat to throw an emoji at them (20: 🌹💋👏🎉😂🍅🥚💣😡🪓🩴👊💩🎂🍻😱🥺🙏😝🤡, 5 per row) or, for friends, send 🎁 coins. Everyone sees it wind up, arc and land with an animated hit and its own synthesized sound: 💣 fuse burns then blasts (screen flash, shock rings, smoke, scorch, nearby seats pushed back), 🍅 squashes into a splat and drips, 🥚 cracks open with a wobbling yolk, 💋 stamps lips and hearts, 🌹 drops petals, 👏 claps with applause, 😂 cries tears with HA HA HA, 🎉 bursts confetti, 😡 boils red with steam from the ears, 🪓 thunks in and sticks wobbling, 🩴 lands a "THAPP!" slap and bounces off, 👊 goes "DHISHOOM!" with dizzy stars, 💩 splats with buzzing flies, 🎂 smashes into frosting and its candles puff out, 🍻 mugs clink "CHEERS!" with foam, 😱 screams "AAAA!" with hair on end and a cold shiver, 🥺 begs "Pleaseee" with big shiny eyes, 🙏 bows twice with golden rays and "Plz yaar!", 😝 teases with its tongue out and two hands on its head, fingers flapping ("BLEHH!", nyah-nyah tune), 🤡 springs in with honks and "JOKER!". Hard hits on your own seat buzz on Android. New throws go at the end of `THROWS` (the index is what's sent), and the axe, chappal and egg are drawn in code (`fx/props.ts`, `fx/shapes.ts`) because Noto has no animated version, as are the teasing hands on 😝. `public/fx` is about 1.6 MB (about 208 KB compressed); each file loads only when its throw lands. Reduced motion: the emoji just appears on the person.
- Throw code: `components/Flyers.tsx` (loader) and `components/fx/` (effects, loaded with the first throw), sounds in `lib/throwSounds.ts`, styles in `styles/throws.css`. Animated emoji are Lottie files in `public/fx/`, played by `lottie-web` 5.13.0 (light build, no eval or workers, so it fits the CSP), each fetched only when that throw lands.
- **Credit:** character avatars use [Avataaars](https://avataaars.com/) by Pablo Stanley (free for personal and commercial use) and [Notionists](https://heyzoish.gumroad.com/l/notionists) by Zoish ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)), drawn with [DiceBear](https://www.dicebear.com/) (MIT); `src/lib/characters.ts` names both artists.
- **Credit:** animated emoji are [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/) by Google, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (unmodified; a credit line sits under the throw buttons). Keep the credit if the files change, and note any edits. `lottie-web` is MIT.
- Your turn: gold glow and a YOUR TURN bar above your cards. Seats show each player's last move (e.g. 3 × Q).
- Bluff is limited to 2 calls in a row; the button shows "last call", then "Bluff locked" until you play or pass. A player's last cards can always be called, so the button unlocks for them (the server sends `bluffCallsLeft` 1).

## Chat, watching and awards

- **🎧 Live voice** (`components/LiveVoice.tsx`, `lib/liveVoice.ts`): 🔊 hear and 🎙️ talk switches that say ON / OFF (game top bar; "Hear · On" / "Mic · Off" in the lobby row); every player's box shows their mic (green 🎙️ on, crossed out off, ⚠️ can't hear them yet, from `PublicPlayer.mic`). The old 7-second voice notes are gone. for logged-in seated players while the host's voice switch is on; watchers and guests never. Phones connect directly (WebRTC mesh, one offer and one answer per pair through `rtc:signal`, all routes in one message); the mic switches on and off without reconnecting. No popups: a seat shows 🎧 (in voice) or 🔇 (can't hear them yet), dropped connections retry quietly (2 s doubling to 30 s), and at most one line per room says this network can't connect. When the phone won't give the mic, the toast says why (`lib/micError.ts`: blocked in the browser, blocked by the phone's settings, busy in another app or call, no mic, or the game opened inside another app such as Instagram); when the phone takes the mic back mid-game (a call, another app), the mic turns off and the quiet line says "Your mic stopped. Tap 🎙️ to turn it on again". Cup voice does the same.
- **💬 Quick chat** (lobby and table): 8 emoji reactions and 26 quick messages float up on every screen with the sender's name (never the top banner). Edit the lists in `src/types.ts` (and the same file in the backend). Admin ⚙️ Switches → 💬 Chat (`components/AdminChatSwitches.tsx`) turns room chat, quick chat (emoji, quick lines, pile emoji) and private messages off for everyone (`PublicSettings.chat`, `chatOn` in `lib/appSettings.ts`); the input then shows "… turned off for now" and the rest of the screen works as usual.
- **✨ Paid extras** (`src/fun/`, prices in Admin → ⚙️ Switches; 0 switches one off): the chat tray's **Fun** side has 17 sounds everyone hears, a big message across every screen and one emoji thrown at everybody; someone threw at you: three of the same fly back; Bomb Pass: come back with one heart; Darts: throw that dart again; Sea Battle: buy a radar; Ludo with two dice (Friday to Sunday, on top of the game's price); one hard mission a week on the Missions page. Every one takes two taps, and only logged-in players can buy.
- **Watch mode:** joining when 5 are seated, or mid-game once the host lets you in, makes you a watcher: you see the table, hear the voice and can chat; you get a seat in the next game. In the lobby anyone can switch **🎮 Playing / 👀 Watching**; a chosen watcher keeps watching until they switch back. The host can also move anyone from their player card (Move to watching / playing).
  - Watchers see the real cards of each play face up (green = matches the claim, red = bluff).
  - Watchers see one player's hand at a time: it follows whoever's turn it is, or tap a player to stick to them ("Follow turn" goes back).
  - Only watchers' phones receive these cards; seated players never get anyone else's hand.
- **Awards** on the Game over screen: Biggest liar, Smoothest liar, Best detective, Trust issues, Card collector. The voice also announces the Biggest liar.

## 🎲 Ludo (first registry game)

- Pick 🎲 Ludo on a Home tile or in the lobby. 2–4 players (2: red and yellow opposite), 2 vs 2 with exactly 4, bots Normal / Hard / Expert.
- Modes (lobby options, `config.opts`): Classic, Quick (gotis start open, 2 home wins), Timed (5 or 10 min, points), Master (home lane opens after your first kill).
- Joda (On/Off, off by default): two or more gotis of one colour on a square can't be cut by a single goti.
- The table is a flat top-down board with your colour at the bottom left: glossy gotis that hop square by square, a tumbling 3D dice, safe stars, captures with a "Kill!" burst, bonus-roll banners, a finish podium with fireworks and a kill recap.
- Board themes and goti styles unlock by level and are picked per phone (Profile → Looks, or at the table). Rules: `src/games/ludo/Rules.tsx`, also the 📘 How to play sheet.

## 🐍 Saanp Seedhi

- Snakes and ladders for 2–4 players (bots just roll). Host options, all on by default: Exact roll to 100 (bounce back), Need a 6 to start, Roll again on a 6 (three 6s lose the turn), Bite (land on a player: they go back 5).
- Flat 10×10 board with our own snakes and ladders (`src/games/snakes/`); gotis use each player's Ludo goti style and hop, bounce, slide down the snake's curve and climb ladders; podium with a ladders/snakes/bites recap.

## 👑 Raja Mantri Chor Sipahi

- Exactly 4 players (add bots), 5 or 10 rounds. Each round chits are dealt; tap yours to unfold it. The Raja shows himself, then the Mantri has 20 s to point at the Chor. Raja 1000, Mantri 800, Sipahi 500, Chor 0; a wrong guess swaps the Mantri's and the Chor's points.
- Table in `src/games/rmcs/`: flying chits, crown burst, Mantri spotlight, "Pakda gaya!" siren or "Chor bach gaya!" run-off, floating points, podium with a round-by-round table.
- Dev previews without a server: `?snakesPreview=1` / `=over`, `?rmcsPreview=1` / `=over`.

## 🏎️ Sadak Sprint

- A ghost race for 2–4 (bots too): everyone drives the same seeded road at once, three lanes, cones, oil, potholes and nitro cans; tap a side (or swipe, ←/→) to change lane, hold 💨 Nitro (or Space). Each phone drives its own car on the shared simulation and the server replays every car from its inputs; the others show as see-through ghosts. Host options: Short / Normal / Long, Normal / Busy road. Code in `src/games/sprint/`; dev preview `?sprintPreview=1` / `=over`.

## Install as an app

Game Baithak is a Progressive Web App: friends install it from the website, free, with no app store.

- **Android (Chrome):** tap **Install** on the home screen card, or browser menu ⋮ → **Install app**.
- **iPhone (Safari):** Share ⬆ → **Add to Home Screen** → **Add**. The Install card shows these steps.
- It then opens full screen from its own icon and updates itself after every Vercel deploy.
- `public/sw.js` loads fresh files first and keeps a copy only so the app can open without internet. `public/icons/app-icon.svg` is the source of the PNG icons. `public/icons/badge-96.png` is the notification's status-bar icon: white on transparent, because Android uses only its shape.
- Install **before** joining a game: on iPhone the installed app has its own storage, so a seat taken in Safari isn't carried over.

## Voice

- Uses the browser's speech feature: no audio files, no paid service.
- **Girl voice is the default.** Each phone can switch Girl / Boy in the lobby; the choice is remembered on that phone and the voice name is shown under it.
- Browsers don't report a voice's gender, so the app matches known voice names (Samantha, Heera, Google UK English Female…). Android voice names don't say the gender, so there it uses the phone's Indian-English voice with a slightly higher pitch; for a different voice, change the voice in Android's text-to-speech settings.
- iPhone allows speech only after the first tap; any tap in the app unlocks it. "Test" in the lobby checks it.
- If nothing is heard on iPhone, check the silent switch and volume. 🔊 / 🔇 in the game header turns the voice on or off for that phone.

## Code map

| File | What it does |
|---|---|
| `src/useBluff.ts` | Connection, auto-rejoin, announcements, all player actions |
| `src/components/Table.tsx` | Game screen: seats, pile, bluff button, action bar (loaded lazily; shared seat and menu pieces are in `tableParts.tsx`) |
| `src/components/Crazy7Table.tsx` | Crazy 7 game screen: seats, deck, pile, penalty banner, playable glow, Pick / Pass / Last card |
| `src/components/Lobby.tsx` | Game picker (from `GAME_CATALOG`), settings for each game (registry games: drawn from their catalog options), players, bots, teams |
| `src/components/GameHub.tsx`, `src/lib/gamePick.ts` | Home game grid: a tile per catalog game, my favourites, then new games, then the most played, category chips, a Filter button (`src/hub/`, the same as Wide; nothing is saved), last played on this phone; a tapped tile picks the game for the next room |
| `src/games/registry.tsx` | Registry games: kind → lazy `Table` and `Rules` |
| `src/games/ludo/` | Ludo: `LudoTable` (board, gotis, dice, seats, game over), `looks.ts` + `LookPicker.tsx` (board themes, goti styles per phone), `Rules.tsx`. Paired gotis under Joda get a colour plate (`GotiSpot.joda` from `layout`, `.ld-joda-ring` in `styles/ludo.css`); `Rules.tsx` explains the Joda option; Hindi is in `hi.ludo.ts` |
| `src/games/snakes/` | Saanp Seedhi: `SnakesTable` (seats, floating dice, banners), `Board` (SVG board, snakes, ladders), `Tokens` (move animation), `geometry.ts`, `Podium`, `Rules`, `Preview` (dev) |
| `src/games/rmcs/` | Raja Mantri Chor Sipahi: `RmcsTable` (seats round the table, chits, guess, result effects), `Chit`, `Podium` (ranking + round history), `Rules`, `Preview` (dev) |
| `src/components/GameStats.tsx` | Profile 🎮 Games: played / wins / win rate per game, Ludo kills, home, sixes |
| `src/components/Hand.tsx` | Fits any hand size into overlapping rows |
| `src/components/Overlays.tsx` | Rank picker, pick-one sheet, bluff reveal, game over |
| `src/lib/speech.ts` | Voice queue and iPhone unlock |
| `src/types.ts` | Copy of `bluff-backend/src/types.ts`; keep both in sync |
