import type { Dict, Pattern } from './types';

// Staircase: catalog, lobby options, table, rules, announcer, server errors
export const D: Dict = {
  'Staircase Nim': 'सीढ़ी निम',
  'Move coins down the stairs. Make the last move': 'सिक्के सीढ़ियों से नीचे उतारो। आख़िरी चाल आप चलो',
  // table
  'Move coins from one step down one step · from step 1 they leave · last move wins': 'एक सीढ़ी के सिक्के एक सीढ़ी नीचे उतारो · सीढ़ी 1 से वो बाहर जाते हैं · आख़िरी चाल जीतती है',
  'Move coins from one step down one step': 'एक सीढ़ी के सिक्के एक सीढ़ी नीचे उतारो',
  'from step 1 they leave': 'सीढ़ी 1 से वो बाहर जाते हैं',
  'last move wins': 'आख़िरी चाल जीतती है',
  Ground: 'ज़मीन',
  'Tap a step with coins': 'सिक्कों वाली सीढ़ी टैप करो',
  'Pick a step, then how many go down': 'एक सीढ़ी चुनो, फिर कितने नीचे जाएँ',
  'Step 1, step 3 and step 5 decide the game': 'सीढ़ी 1, 3 और 5 से गेम तय होता है',
  'Coins moved onto an odd step can be moved down again': 'विषम सीढ़ी पर आए सिक्कों को फिर नीचे उतारा जा सकता है',
  'Coins on step 2 and step 4 are only waiting': 'सीढ़ी 2 और 4 के सिक्के बस इंतज़ार में हैं',
  'Made the last move': 'आख़िरी चाल चली',
  'No coin left to move': 'चलाने को कोई सिक्का नहीं बचा',
  // rules
  '1 · Down one step': '1 · एक सीढ़ी नीचे',
  'Step 3 to step 2': 'सीढ़ी 3 से सीढ़ी 2',
  '2 · Off the stairs': '2 · सीढ़ियों से बाहर',
  'From step 1 to the ground': 'सीढ़ी 1 से ज़मीन पर',
  'Last move wins': 'आख़िरी चाल जीतती है',
  'All coins on the ground': 'सारे सिक्के ज़मीन पर',
  'Coins sit on a staircase of 4 to 6 steps. Step 1 is the lowest.': 'सिक्के 4 से 6 सीढ़ियों पर रखे हैं। सीढ़ी 1 सबसे नीचे है।',
  'On your turn, pick a step with coins and move one or more of them down one step.': 'अपनी बारी पर सिक्कों वाली एक सीढ़ी चुनो और उसके एक या ज़्यादा सिक्के एक सीढ़ी नीचे उतारो।',
  'Coins moved down from step 1 leave the stairs for the ground.': 'सीढ़ी 1 से उतरे सिक्के सीढ़ियाँ छोड़कर ज़मीन पर चले जाते हैं।',
  'Whoever makes the last move (all coins on the ground) wins.': 'जो आख़िरी चाल चले (सारे सिक्के ज़मीन पर), वो जीते।',
  'Steps: 4, 5 or 6 steps.': 'सीढ़ियाँ: 4, 5 या 6।',
  'Coins: Few is 1 to 4 coins a step, More is 2 to 7 coins a step.': 'सिक्के: कम में हर सीढ़ी पर 1 से 4, ज़्यादा में 2 से 7।',
  'Tap a step with coins.': 'सिक्कों वाली सीढ़ी टैप करो।',
  'Then tap Move.': 'फिर "उतारो" टैप करो।',
  // server errors
  'Pick a step with coins': 'सिक्कों वाली सीढ़ी चुनो',
  'Move 1 coin': '1 सिक्का उतारो',
  'Staircase Nim needs 2 players': 'सीढ़ी निम के लिए 2 खिलाड़ी चाहिए',
};

export const P: Pattern[] = [
  [/^(\d+) to (\d+) a step$/, 'हर सीढ़ी पर $1 से $2'],
  [/^Step (\d+)$/, 'सीढ़ी $1'],
  [/^Step (\d+): (\d+) coins?$/, 'सीढ़ी $1: $2 सिक्के'],
  [/^Move (\d+) down$/, '$1 नीचे उतारो'],
  [/^Move (\d+) off$/, '$1 बाहर उतारो'],
  [/^Move 1 to (\d+) coins$/, '1 से $1 सिक्के उतारो'],
  [/^(.+) moved (1 coin|\d+ coins) from step (\d+) to (\d+)$/, (m, tr) => `${m[1] === 'You' ? 'आप' : m[1]} ने ${tr(m[2])} सीढ़ी ${m[3]} से ${m[4]} पर उतारे`],
  [/^(.+) moved (1 coin|\d+ coins) off the stairs$/, (m, tr) => `${m[1] === 'You' ? 'आप' : m[1]} ने ${tr(m[2])} सीढ़ियों से बाहर उतारे`],
  [/^🪜 (\d+) coins on the stairs$/, '🪜 सीढ़ियों पर $1 सिक्के'],
  [/^(\d+) on the ground$/, 'ज़मीन पर $1'],
  [/^Every coin is down\. (.+) made the last move and wins 🎉$/, 'सारे सिक्के नीचे। $1 ने आख़िरी चाल चली और जीत गए 🎉'],
];
