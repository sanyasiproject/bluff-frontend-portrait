// Bluff, Crazy 7 and Rang in short lines, for the room's own settings: the lobby's How to play box and the in-game 📘 How to play
import type { GameConfig } from '../types';

/** the hand-wired card games' rules (registry games bring their own Rules) */
export function CardRules({ config }: { config: GameConfig }) {
  if (config.game === 'rang')
    return (
      <ul>
        <li>Play one card that matches the colour or the number/symbol on top (on a red 5: any red card or any 5).</li>
        <li>⊘ Skip: the next player misses a turn. ⇄ Reverse: play turns the other way. +2: the next player picks 2 and misses a turn.</li>
        <li>✦ Wild: name the next colour. +4 Wild: name the colour and the next player picks 4 and misses a turn.</li>
        {/* each line one piece of text, so the Hindi tables match it whole */}
        <li>{`Nothing fits? One card is picked for you${(config.rangPicks ?? 1) > 1 ? `; keep picking (up to ${config.rangPicks} a turn), play a card that fits, or Pass.` : '; play it if it fits, or Pass.'}`}</li>
        {config.rangStack !== false && <li>➕ Hit by a +2 or +4? Answer with your own (+2 on +2, +4 on either) and the next player picks the total.</li>}
        {config.rangChallenge !== false && <li>⚔️ Hit by a +4? Challenge it: if they held the colour in play, they take the +4 back and pick 4; if not, you pick 6.</li>}
        {config.rangSwap && <li>🔄 A 7 swaps hands with a player you pick; a 0 passes every hand on in the direction of play.</li>}
        {config.rangDoubles && <li>👯 Doubles: when the top card is a number, put down all your cards of that number at once and pick which colour goes on top. On any other card, one card at a time.</li>}
        {config.rangForce && <li>⚡ Force play: a card you pick that fits is played at once.</li>}
        {config.teams && <li>👥 2 vs 2: partners sit opposite. When one of you goes out, your team wins.</li>}
        {(config.rangTime ?? 0) > 0 && <li>{`⏱ ${config.rangTime} minute game: if nobody is out by then, the fewest points left win (equal points share the place).`}</li>}
        <li>{`With 2 cards on your turn, tap 📢 Last card, then play. Forget it and someone moves first: you pick ${config.rangMissed ?? 2} and miss a turn.`}</li>
        <li>First to empty their hand wins. The rest are ranked by points left (numbers face value, Skip/Reverse/+2 20, wilds 50); the highest loses.</li>
      </ul>
    );
  if (config.game === 'crazy7')
    return (
      <ul>
        <li>Play one card that matches the top card's suit or number (on 5♥: any ♥ or any 5).</li>
        <li>
          Nothing matches? One card is picked for you, then play it if it fits.
          {config.maxPicks > 1
            ? ` You may pick more (up to ${config.maxPicks} a turn) or Pass to stop early; at the limit you must play a card that fits.`
            : ' No passing: one pick a turn.'}
        </li>
        <li>
          A 7 makes the next player pick 2 and miss their turn
          {config.stack7 ? ', unless they answer with their own 7 (then 4, 6…). Hit by a 7? Tap Pick 2 (or play a 7)' : ''}.
        </li>
        {config.c7Power && <li>⚡ Power cards: J goes on anything (but not when you must pick 2 or more) and you name the next suit · 8 skips the next player · A reverses the direction · 2 makes the next player pick 2 (answer it with a 2 or a 7).</li>}
        <li>
          With 2 cards on your turn, tap 📢 Last card, then play. Forget it and someone moves before you say it: you pick 1 and miss your next
          turn.
        </li>
        <li>The first player to empty their hand wins. The rest are ranked by card value left (A 1 … K 13); the highest loses. Stuck with nothing to play or pick: fewest cards wins.</li>
      </ul>
    );
  return (
    <ul>
      <li>On your turn put one or more cards face down and call a rank. You can lie.</li>
      <li>
        {config.seedhi
          ? 'Everyone after you calls one rank down, the same, or one up from the last call (K and A wrap), or passes.'
          : 'Everyone after you must call the same rank, or pass.'}
      </li>
      {config.kismat && <li>🍀 Kismat card: one random rank is wild all game. Its cards back up any call.</li>}
      <li>Anyone can shout Bluff on the last play. Liar picks up the whole pile; if it was true, the caller does.</li>
      <li>If everyone passes, the pile is cleared and the last player starts a new round.</li>
      <li>Empty your hand first to win. The last player holding cards loses.</li>
    </ul>
  );
}
