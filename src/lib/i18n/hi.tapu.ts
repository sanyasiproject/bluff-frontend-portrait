import type { Dict, Pattern } from './types';

// Tapu: catalog, lobby options, table, rules, announcer, profile (Upright)
export const D: Dict = {
  Tapu: 'टापू',
  'Step, sink a tile, be the last one who can move': 'एक कदम चलो, एक टाइल डुबाओ, आख़िर तक चलते रहो',
  'Step, then sink a tile; last one who can move wins': 'एक कदम चलो, फिर एक टाइल डुबाओ; जो आख़िर तक चल सके, वो जीते',
  // lobby options
  Island: 'टापू का साइज़',
  'More tiles, longer game': 'ज़्यादा टाइलें, लंबा खेल',
  // rules sheet pictures (Upright)
  'Step one square, any direction': 'किसी भी तरफ़ एक खाना चलो',
  'Then sink one empty tile': 'फिर एक खाली टाइल डुबाओ',
  "Can't move on your turn? You're out": 'अपनी बारी पर चल नहीं सकते? आप बाहर',
  'Last one who can move wins': 'जो आख़िर तक चल सके, वो जीते',
  // table
  'Raising the island…': 'टापू उभर रहा है…',
  'Your turn: step': 'आपकी बारी: एक कदम चलो',
  'Now sink a tile': 'अब एक टाइल डुबाओ',
  'Your turn: step to a glowing tile': 'आपकी बारी: चमकती टाइल पर कदम रखो',
  'Now sink a tile: tap one with a ripple': 'अब एक टाइल डुबाओ: लहर वाली किसी टाइल को दबाओ',
  'Stepping…': 'चल रहे हैं…',
  'Sinking…': 'डुबा रहे हैं…',
  Step: 'चलो',
  Sink: 'डुबाओ',
  'Step here': 'यहाँ चलो',
  'Sink this tile': 'यह टाइल डुबाओ',
  "Time's up: a move was made for you": 'समय ख़त्म: आपकी चाल चल दी गई',
  "You can't step there": 'वहाँ नहीं चल सकते',
  "You can't cross the water": 'पानी पार नहीं कर सकते',
  'That tile is already sunk': 'वो टाइल पहले ही डूब चुकी है',
  'You are stuck and out': 'आप फँस गए, आप बाहर',
  'You are the last one moving': 'आख़िर तक आप ही चल पाए',
  "🌊 You're out. Watch who lasts": '🌊 आप बाहर हो। देखो कौन टिकता है',
  "You're out": 'आप बाहर हो',
  'Watch who lasts': 'देखो कौन टिकता है',
  // island redesign: prompts, recap, rules pictures
  'Step: tap a tile with footprints': 'चलो: पैरों के निशान वाली टाइल दबाओ',
  'Sink: tap any empty tile': 'डुबाओ: कोई भी खाली टाइल दबाओ',
  turns: 'बारियाँ',
  'tiles sunk': 'टाइलें डूबीं',
  'tiles left': 'टाइलें बचीं',
  'One square, any way': 'एक खाना, किसी भी तरफ़',
  'Any empty tile goes under': 'कोई भी खाली टाइल डूबती है',
  'Stuck? Out': 'फँसे? बाहर',
  'No tile to step to': 'चलने को कोई टाइल नहीं',
  'wins the island': 'टापू जीतता है',
  'Tap a tile with footprints to step, then tap any empty tile to sink it.': 'चलने के लिए पैरों के निशान वाली टाइल दबाओ, फिर कोई भी खाली टाइल दबाकर डुबाओ।',
  'The number on each goti and chip is how many steps that player has right now.': 'हर गोटी और चिप पर लिखी गिनती बताती है कि उस खिलाड़ी के पास अभी कितने कदम हैं।',
  // server errors
  'Sink a tile first': 'पहले एक टाइल डुबाओ',
  'Step first': 'पहले एक कदम चलो',
  'Sink an empty tile': 'कोई खाली टाइल डुबाओ',
  // podium
  'Last one moving': 'आख़िर तक चलने वाले',
  Stuck: 'फँस गए',
  '🏝️ Game recap': '🏝️ खेल का सार',
  'First out': 'सबसे पहले बाहर',
  // rules sheet
  'Everyone has one goti on an island of sand tiles (7 × 7 or 8 × 8) in the sea.': 'हर किसी की एक गोटी, समंदर में रेत की टाइलों के टापू (7 × 7 या 8 × 8) पर।',
  'On your turn, step your goti one square in any direction onto a tile.': 'अपनी बारी पर अपनी गोटी किसी भी तरफ़ एक खाना किसी टाइल पर चलो।',
  'Then sink one empty tile into the sea. The tile you just left counts.': 'फिर एक खाली टाइल समंदर में डुबाओ। जो टाइल आपने अभी छोड़ी, वो भी चलेगी।',
  "Gotis can't share a tile or cross the water.": 'दो गोटियाँ एक टाइल पर नहीं रह सकतीं, और पानी पार नहीं कर सकतीं।',
  "If you can't step at the start of your turn, you're out. Trap your rivals!": 'अपनी बारी की शुरुआत में चल नहीं सकते तो आप बाहर। विरोधियों को घेरो!',
  'The last one who can still move wins.': 'जो आख़िर तक चल सके, वो जीते।',
  'Tap a glowing tile to step, then tap a tile with a ripple to sink it.': 'चलने के लिए चमकती टाइल दबाओ, फिर डुबाने के लिए लहर वाली टाइल दबाओ।',
  'The number on each chip is how many steps that player has right now.': 'हर चिप पर लिखी गिनती बताती है कि उस खिलाड़ी के पास अभी कितने कदम हैं।',
};

export const P: Pattern[] = [
  [/^🌊 (\d+) tiles sunk · 🪤 (\d+) trapped$/, '🌊 $1 टाइलें डुबाईं · 🪤 $2 घेरे'],
  [/^Tapu (\d+) × (\d+)$/, 'टापू $1 × $2'],
  [/^(\d+) tiles left$/, '$1 टाइलें बचीं'],
  [/^(\d+) tiles sunk$/, '$1 टाइलें डूबीं'],
  [/^(\d+) turns on a (\d+) × (\d+) island$/, '$2 × $3 के टापू पर $1 बारियाँ'],
  [/^🔁 (\d+) turns$/, '🔁 $1 बारियाँ'],
  [/^(.+) is stepping$/, '$1 चल रहे हैं'],
  [/^(.+) is sinking a tile$/, '$1 एक टाइल डुबा रहे हैं'],
  [/^(.+) left the island$/, '$1 ने टापू छोड़ दिया'],
  [/^(.+) is stuck and out$/, '$1 फँस गए, बाहर'],
  [/^(.+) is the last one moving$/, 'आख़िर तक $1 ही चल पाए'],
  // the server's announcer lines
  [/^(.+) is the last one who can move and wins$/, '$1 आख़िर तक चल पाए और जीत गए'],
];
