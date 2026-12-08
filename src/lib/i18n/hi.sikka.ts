import type { Dict, Pattern } from './types';

// Sikka Line: catalog, lobby options, table, podium, rules, announcer, profile

export const D: Dict = {
  // polish: table prompt, rules pictures, recap
  'Your turn: block the orange ring': 'आपकी बारी: नारंगी घेरे वाली जगह रोको',
  'Pick a column: the coin drops to the lowest free hole': 'कॉलम चुनो: सिक्का सबसे नीचे के खाली छेद में गिरता है',
  "Block a rival's line before it's made": 'विरोधी की लाइन बनने से पहले रोको',
  'Jodi: partners share a colour, turns go A, B, A, B': 'जोड़ी: साथियों का एक रंग, बारी A, B, A, B',
  'The final board': 'आख़िरी बोर्ड',
  '👆 Tap a column to drop. Press and slide to pick, lift to drop.': '👆 सिक्का गिराने के लिए कॉलम टैप करो। दबाकर खिसकाओ तो कॉलम चुनो, उंगली उठाओ तो सिक्का गिरेगा।',
  'Sikka Line': 'सिक्का लाइन',
  'Drop coins, line them up before anyone else': 'सिक्के गिराओ, सबसे पहले लाइन बनाओ',
  // lobby options
  Line: 'लाइन',
  '4 in a row': 'एक लाइन में 4',
  '5 in a row': 'एक लाइन में 5',
  'Bigger board, longer game': 'बड़ा बोर्ड, लंबा खेल',
  Auto: 'अपने आप',
  'Sized for the players and the line': 'खिलाड़ियों और लाइन के हिसाब से',
  Bigger: 'बड़ा',
  'One size up': 'एक साइज़ बड़ा',
  // table
  'Setting up the coin stand…': 'सिक्कों का स्टैंड लग रहा है…',
  'Your turn: drop a coin': 'आपकी बारी: सिक्का गिराओ',
  'Dropping…': 'गिरा रहे हैं…',
  'Nice block!': 'बढ़िया रोका!',
  "The board is full. It's a draw": 'बोर्ड भर गया। ड्रॉ',
  'You win with the longest line': 'सबसे लंबी लाइन से आप जीते',
  'That column is full': 'यह कॉलम भर गया है',
  // podium
  'Game recap': 'खेल का सार',
  '🤝 The board filled up: a draw': '🤝 बोर्ड भर गया: ड्रॉ',
  'Longest line': 'सबसे लंबी लाइन',
  // rules
  'Take turns dropping a coin into a column. It falls to the lowest free spot.': 'बारी-बारी किसी कॉलम में सिक्का गिराओ। वह सबसे नीचे की खाली जगह पर गिरता है।',
  'Line up 4 (or 5) of your colour across, down or diagonally to win.': 'अपने रंग के 4 (या 5) सिक्के आड़ी, खड़ी या तिरछी लाइन में लगाओ और जीतो।',
  "Block your rivals' lines.": 'विरोधियों की लाइनें रोको।',
  'In Jodi, partners share a colour and take turns A, B, A, B.': 'जोड़ी में साथियों का एक ही रंग होता है और बारी A, B, A, B चलती है।',
  'A full board is a draw with 2 players; with 3 or 4 the longest line wins.': '2 खिलाड़ियों में भरा बोर्ड ड्रॉ है; 3 या 4 में सबसे लंबी लाइन वाला जीतता है।',
  'On Play again the last player starts.': 'फिर से खेलने पर आख़िरी नंबर वाला शुरू करता है।',
  'Tap a column (or the arrow above it) to drop. Press and slide to pick, lift to drop.': 'सिक्का गिराने के लिए कॉलम (या उसके ऊपर का तीर) टैप करो। दबाकर खिसकाओ तो कॉलम चुनो, उंगली उठाओ तो सिक्का गिरेगा।',
  // rules sheet pictures
  'Drop a coin, it falls to the bottom': 'सिक्का गिराओ, वह नीचे तक जाता है',
  'Line up 4 across, down or diagonally': 'आड़ी, खड़ी या तिरछी 4 की लाइन बनाओ',
  "Block your rivals' lines": 'विरोधियों की लाइनें रोको',
  'Jodi: partners share a colour': 'जोड़ी: साथियों का एक रंग',
  // server errors and announcer
  'Pick a column on the board': 'बोर्ड पर कोई कॉलम चुनो',
  'The game is over': 'गेम ख़त्म हो गया',
  "You're not playing this game": 'आप यह गेम नहीं खेल रहे',
  'The board is full. It’s a draw 🤝': 'बोर्ड भर गया। ड्रॉ 🤝',
  // profile
  lines: 'लाइनें',
};

export const P: Pattern[] = [
  // polish: seat pips, single winner, rules picture, recap
  [/^Longest line (\d+) of (\d+)$/, 'सबसे लंबी लाइन $2 में से $1'],
  [/^(.+) lines up (\d+)!$/, '$1 की $2 की लाइन बन गई!'],
  [/^Line up (\d+) across, down or diagonally$/, 'आड़ी, खड़ी या तिरछी $1 की लाइन बनाओ'],
  [/^lined up (\d+) (across|down|diagonally)$/, (m) => `${{ across: 'आड़ी', down: 'खड़ी', diagonally: 'तिरछी' }[m[2] as 'across']} ${m[1]} की लाइन बनाई`],
  [/^Sikka Line (\d+) × (\d+)$/, 'सिक्का लाइन $1 × $2'],
  [/^Coin stand, (\d+) columns by (\d+) rows$/, 'सिक्कों का स्टैंड, $1 कॉलम और $2 पंक्तियाँ'],
  [/^(?:🏆 )?You line up (\d+)!$/, (m) => `${m[0].startsWith('🏆') ? '🏆 ' : ''}आपकी ${m[1]} की लाइन बन गई!`],
  [/^(.+) line up (\d+)!$/, '$1 की $2 की लाइन बन गई!'],
  [/^(.+) blocked a line$/, '$1 ने एक लाइन रोक दी'],
  [/^(.+) can line up (\d+)! Block it!$/, '$1 अगली चाल में $2 की लाइन बना सकते हैं! रोको!'],
  [/^(.+)'s turn \(your team\)$/, '$1 की बारी (आपकी टीम)'],
  [/^(.+) wins with the longest line$/, 'सबसे लंबी लाइन से $1 जीते'],
  [/^🎯 Line up (\d+) to win · 🪙 (\d+) coins$/, '🎯 जीतने के लिए $1 की लाइन बनाओ · 🪙 $2 सिक्के'],
  [/^👀 Watching · line up (\d+) to win$/, '👀 देख रहे हैं · जीतने के लिए $1 की लाइन'],
  [/^(\d+) in a row$/, 'एक लाइन में $1'],
  [/^Longest line (\d+)$/, 'सबसे लंबी लाइन $1'],
  [/^Lined up (\d+)$/, '$1 की लाइन बनाई'],
  [/^(\d+) coins on a (\d+) × (\d+) board$/, '$2 × $3 बोर्ड पर $1 सिक्के'],
  [/^🪙 (\d+) lines · 🛡️ (\d+) blocks$/, '🪙 $1 लाइनें · 🛡️ $2 बार रोका'],
  // the server's game over lines
  [/^(.+) and (.+) line up (\d+) and win 🎉$/, '$1 और $2 ने $3 की लाइन बनाई और जीते 🎉'],
  [/^(.+) lines up (\d+) and wins 🎉$/, '$1 ने $2 की लाइन बनाई और जीते 🎉'],
  [/^The board is full\. (.+) wins with the longest line 🎉$/, 'बोर्ड भर गया। सबसे लंबी लाइन से $1 जीते 🎉'],
  [/^Game over\. (.+) and (.+) win 🎉$/, 'गेम ख़त्म। $1 और $2 जीते 🎉'],
];
