import type { Dict, Pattern } from './types';

// hissa: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  // catalog, lobby, ranks
  Hissa: 'हिस्सा',
  'You cut, they choose, you keep the last piece': 'आप काटो, वो चुनें, आख़िरी टुकड़ा आपका',
  Knives: 'चाकू',
  'Cut the strip into pieces side by side': 'पट्टी को साथ-साथ के टुकड़ों में काटो',
  'Free split': 'खुला बँटवारा',
  'Sort the tiles into any piles': 'टाइलों को किसी भी ढेरों में बाँटो',
  'The most points from goods majorities, less spoiled tiles': 'सामान की बढ़त से सबसे ज़्यादा अंक, सड़ी टाइलें घटाकर',
  'Everyone else by their points': 'बाकी सब अपने अंकों के हिसाब से',
  'Equal points share the place': 'बराबर अंक वाले स्थान बाँटते हैं',
  Mango: 'आम',
  Chilli: 'मिर्च',
  Onion: 'प्याज़',
  Coconut: 'नारियल',
  Banana: 'केला',
  Spoiled: 'सड़ा हुआ',
  // table
  'Laying out the market…': 'बाज़ार सज रहा है…',
  'Cutting…': 'काट रहे हैं…',
  'Taking…': 'ले रहे हैं…',
  'Tap Take to take this piece': 'यह टुकड़ा लेने के लिए "उठाओ" दबाओ',
  'Your pick: tap a glowing piece': 'आपकी बारी: कोई चमकता टुकड़ा टैप करो',
  'Your cut 🔪': 'आपकी कटाई 🔪',
  'Drop 1 knife in the gaps': 'खाली जगहों में 1 चाकू रखो',
  'Your pick': 'आपकी बारी चुनने की',
  'Tap a glowing piece, then Take': 'कोई चमकता टुकड़ा टैप करो, फिर "उठाओ" दबाओ',
  'Majorities moved': 'बढ़त बदल गई',
  "⏰ Time's up: a cut was made for you": '⏰ समय ख़त्म: आपकी जगह पट्टी काट दी गई',
  "⏰ Time's up: a piece was taken for you": '⏰ समय ख़त्म: आपकी जगह एक टुकड़ा ले लिया गया',
  'Their baskets still count for majorities': 'उनकी टोकरियाँ बढ़त में अब भी गिनी जाएँगी',
  'You share the win! 🧺': 'जीत में आप बराबर के हिस्सेदार! 🧺',
  'The market is yours! 🧺': 'बाज़ार आपका हुआ! 🧺',
  'The most baskets of a good scores 6, the next most 3': 'किसी सामान की सबसे ज़्यादा टोकरियों पर 6 अंक, उसके बाद वाले पर 3',
  'Cut so the piece left for you is still worth having': 'ऐसे काटो कि आपके लिए बचा टुकड़ा भी काम का हो',
  'A spoiled tile costs 2: hide it next to something good': 'सड़ी टाइल के 2 अंक कटते हैं: उसे किसी अच्छी चीज़ के साथ छिपाओ',
  'Watch which goods your rivals are collecting': 'देखो विरोधी कौन-सा सामान जमा कर रहे हैं',
  Cutting: 'काट रहे हैं',
  'Cut!': 'काटो!',
  'Pick!': 'चुनो!',
  '🔪 Cutter': '🔪 काटने वाला',
  'Tap a glowing piece': 'कोई चमकता टुकड़ा टैप करो',
  Cut: 'काटो',
  'Pick a pile, then tap tiles': 'एक ढेर चुनो, फिर टाइलें टैप करो',
  'Your pieces so far': 'अब तक आपके टुकड़े',
  'What happened': 'क्या हुआ',
  'Baskets each player holds': 'हर खिलाड़ी की टोकरियाँ',
  'Spoiled tile, minus 2': 'सड़ी टाइल, 2 अंक कम',
  'All your knives are down: tap one to lift it': 'आपके सारे चाकू रखे जा चुके: उठाने के लिए किसी एक को टैप करो',
  'Your baskets stay but you take no more pieces': 'आपकी टोकरियाँ रहेंगी, पर आप और टुकड़े नहीं लोगे',
  'Their baskets stay but they take no more pieces': 'उनकी टोकरियाँ रहेंगी, पर वो और टुकड़े नहीं लेंगे',
  '👀 Watching · you play next game': '👀 देख रहे हैं · आप अगला गेम खेलोगे',
  // server errors
  'Hissa needs 2 to 5 players': 'हिस्सा के लिए 2 से 5 खिलाड़ी चाहिए',
  'The strip is already cut': 'पट्टी पहले ही कट चुकी है',
  'Sort the tiles into piles': 'टाइलों को ढेरों में बाँटो',
  'Put each knife in a gap between two tiles': 'हर चाकू दो टाइलों के बीच की खाली जगह में रखो',
  'One knife per gap': 'एक खाली जगह में एक ही चाकू',
  'Drop exactly 1 knife': 'ठीक 1 चाकू रखो',
  'Every pile needs at least one tile': 'हर ढेर में कम से कम एक टाइल चाहिए',
  'Put every tile in exactly one pile': 'हर टाइल ठीक एक ढेर में रखो',
  'Cut with knives': 'चाकुओं से काटो',
  'Wait for the cut': 'कटने का इंतज़ार करो',
  'Pick one of the pieces': 'टुकड़ों में से एक चुनो',
  'That piece is taken': 'वो टुकड़ा ले लिया गया है',
  // rules
  'How to play Hissa': 'हिस्सा कैसे खेलें',
  Setup: 'तैयारी',
  '2 players: 7 tiles, one knife, 6 rounds': '2 खिलाड़ी: 7 टाइलें, एक चाकू, 6 राउंड',
  '3 players: 9 tiles, two knives, 6 rounds': '3 खिलाड़ी: 9 टाइलें, दो चाकू, 6 राउंड',
  '4 players: 12 tiles, three knives, 4 rounds': '4 खिलाड़ी: 12 टाइलें, तीन चाकू, 4 राउंड',
  '5 players: 15 tiles, four knives, 5 rounds': '5 खिलाड़ी: 15 टाइलें, चार चाकू, 5 राउंड',
  'Knives: tap a gap to drop a knife there, tap it again to lift it, then tap Cut.': 'चाकू: खाली जगह टैप करके वहाँ चाकू रखो, दोबारा टैप करके उठाओ, फिर "काटो" दबाओ।',
  'Free split: pick a pile letter, tap tiles to put them in it, then tap Cut.': 'खुला बँटवारा: ढेर का अक्षर चुनो, टाइलें टैप करके उसमें डालो, फिर "काटो" दबाओ।',
  'Your pick: tap a glowing piece to see what it gives you, then tap Take.': 'आपकी बारी: चमकता टुकड़ा टैप करके देखो उससे क्या मिलेगा, फिर "उठाओ" दबाओ।',
  'One knife, two pieces': 'एक चाकू, दो टुकड़े',
  'The other player picks first, so the cutter wants both halves to look fair': 'दूसरा खिलाड़ी पहले चुनता है, इसलिए काटने वाला चाहता है कि दोनों हिस्से बराबर लगें',
  'A strip of five tiles cut once after the second tile': 'पाँच टाइलों की पट्टी, दूसरी टाइल के बाद एक बार कटी',
  '🧺 Each round a new strip of market tiles comes out. A tile holds 1 to 3 baskets of one good (🥭 🌶️ 🧅 🥥 🍌), or it is spoiled 🤢.': '🧺 हर राउंड बाज़ार की टाइलों की एक नई पट्टी आती है। हर टाइल पर एक सामान की 1 से 3 टोकरियाँ होती हैं (🥭 🌶️ 🧅 🥥 🍌), या वो सड़ी होती है 🤢।',
  '🔪 The cutter sorts every tile into piles, one pile per player. Any tiles can go together.': '🔪 काटने वाला हर टाइल को ढेरों में बाँटता है, हर खिलाड़ी का एक ढेर। कोई भी टाइलें साथ जा सकती हैं।',
  '🔪 The cutter drops knives into the gaps, one fewer than there are players, so the strip falls into one piece per player.': '🔪 काटने वाला खाली जगहों में चाकू रखता है, खिलाड़ियों से एक कम, ताकि पट्टी हर खिलाड़ी के एक टुकड़े में बँट जाए।',
  "👉 Then everyone else takes a piece, one at a time, starting on the cutter's left. The cutter keeps the last piece.": '👉 फिर बाकी सब बारी-बारी एक टुकड़ा लेते हैं, काटने वाले के बाएँ से शुरू करके। आख़िरी टुकड़ा काटने वाले का।',
  '🔁 The cutter changes every round, so everyone cuts the same number of times.': '🔁 काटने वाला हर राउंड बदलता है, इसलिए सब बराबर बार काटते हैं।',
  '🏆 Scores count all the baskets you hold: the most of a good scores 6, the next most 3. Equal baskets: each gets the full points. Each spoiled tile costs 2.': '🏆 अंक आपकी सारी टोकरियों से गिने जाते हैं: किसी सामान में सबसे ज़्यादा पर 6, उसके बाद वाले पर 3। बराबर हों तो हर एक को पूरे अंक मिलते हैं। हर सड़ी टाइल पर 2 कटते हैं।',
  '⏱️ A cutter has 45 seconds. When time runs out, a simple cut is made for them.': '⏱️ काटने वाले के पास 45 सेकंड हैं। समय ख़त्म होने पर उनकी जगह एक सीधी कटाई कर दी जाती है।',
  '🎉 After the last round the most points wins. Equal points share the place.': '🎉 आख़िरी राउंड के बाद सबसे ज़्यादा अंक वाला जीतता है। बराबर अंक वाले स्थान बाँटते हैं।',
  '👋 A player who leaves keeps their baskets but takes no more pieces.': '👋 जो खिलाड़ी चला जाए, उसकी टोकरियाँ रहती हैं, पर वो और टुकड़े नहीं लेता।',
  // 2v2
  'Your team pools its baskets: majorities count you both': 'आपकी टीम की टोकरियाँ साझी हैं: बढ़त में आप दोनों गिने जाते हो',
  'A good your partner already leads needs no more baskets': 'जिस सामान में आपका साथी पहले से आगे है, उसमें और टोकरियाँ नहीं चाहिए',
  'Cut so the last piece still helps your team': 'ऐसे काटो कि आख़िरी टुकड़ा भी आपकी टीम के काम आए',
  'A spoiled tile costs your team 2': 'सड़ी टाइल पर आपकी टीम के 2 अंक कटते हैं',
  'Your baskets stay with your team; your partner plays on alone': 'आपकी टोकरियाँ टीम में रहेंगी; आपका साथी अकेले खेलेगा',
  'Their baskets stay with their team; their partner plays on alone': 'उनकी टोकरियाँ उनकी टीम में रहेंगी; उनका साथी अकेले खेलेगा',
  'Baskets each team holds': 'हर टीम की टोकरियाँ',
  Tie: 'बराबरी',
  'Your team wins! 🧺': 'आपकी टीम जीती! 🧺',
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  '🏆 Team blue wins': '🏆 नीली टीम जीती',
  '🏆 Team orange wins': '🏆 नारंगी टीम जीती',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
};

const by = (n: string) => (n === 'You' ? 'आपने' : `${n} ने`);
const GOOD: Record<string, string> = { Mango: 'आम', Chilli: 'मिर्च', Onion: 'प्याज़', Coconut: 'नारियल', Banana: 'केला', mango: 'आम', chilli: 'मिर्च', onion: 'प्याज़', coconut: 'नारियल', banana: 'केला' };
const knives = (n: string) => (n === '1' ? '1 चाकू' : `${n} चाकू`);
/** a tile's words: "Mango, 2 baskets" / "Spoiled tile, minus 2" */
const tileHi = (t: string): string => {
  if (t === 'Spoiled tile, minus 2') return 'सड़ी टाइल, 2 अंक कम';
  const m = /^(\w+), (\d+) baskets?$/.exec(t);
  return m && GOOD[m[1]] ? `${GOOD[m[1]]}, ${m[2]} टोकरी` : t;
};
/** the server's piece words: "2 mango, 1 chilli and a spoiled tile" */
const pieceHi = (s: string): string =>
  s
    .split(/, | and /)
    .map((p) => {
      if (p === 'a spoiled tile') return 'एक सड़ी टाइल';
      const sp = /^(\d+) spoiled tiles$/.exec(p);
      if (sp) return `${sp[1]} सड़ी टाइलें`;
      const g = /^(\d+) (\w+)$/.exec(p);
      return g && GOOD[g[2]] ? `${g[1]} ${GOOD[g[2]]}` : p;
    })
    .join(', ');
const whoTail = (s: string): string => {
  if (s === '') return '';
  if (s === ', tap to pick this piece') return ', यह टुकड़ा चुनने के लिए टैप करो';
  if (s === ', picked: tap Take') return ', चुना गया: "उठाओ" दबाओ';
  if (s === ', tap to put it in the chosen pile') return ', चुने हुए ढेर में डालने के लिए टैप करो';
  const t = /^, taken by (.+)$/.exec(s);
  if (t) return t[1] === 'You' ? ', आपने लिया' : `, ${t[1]} ने लिया`;
  const p = /^, in pile ([A-E])$/.exec(s);
  if (p) return `, ढेर ${p[1]} में`;
  return s;
};
const pts = (n: string) => `${n} अंक`;

export const P: Pattern[] = [
  // the announcer
  [/^Round (\d+): a new strip\. (.+) cuts? 🔪$/, (m) => `राउंड ${m[1]}: नई पट्टी। ${m[2] === 'You' ? 'आप काटोगे' : `${m[2]} काटेंगे`} 🔪`],
  [/^(?!.*\. )(.+) cut the strip into (\d+) pieces$/, (m) => `${by(m[1])} पट्टी ${m[2]} टुकड़ों में काटी`],
  [/^(?!.*\. )(.+) keeps? the last piece: (.+)$/, (m) => `आख़िरी टुकड़ा ${m[1] === 'You' ? 'आपका' : `${m[1]} का`}: ${pieceHi(m[2])}`],
  [/^(?!.*\. )(.+) kept the last piece: (.+)$/, (m) => `आख़िरी टुकड़ा ${m[1] === 'You' ? 'आपका' : `${m[1]} का`}: ${m[2]}`],
  [/^(?!.*\. )(.+) took ([^A-Za-z]+)$/, (m) => `${by(m[1])} लिया ${m[2]}`],
  [/^(?!.*\. )(.+) took (.+)$/, (m) => `${by(m[1])} लिया: ${pieceHi(m[2])}`],
  [/^(.+) and (.+) share the market with (-?\d+) points 🎉$/, (m) => `${m[1] === 'You' ? 'आप' : m[1]} और ${m[2] === 'You' ? 'आप' : m[2]} ${pts(m[3])} के साथ बाज़ार की जीत बाँटते हैं 🎉`],
  [/^(.+) wins? the market with (-?\d+) points 🎉$/, (m) => `${m[1] === 'You' ? 'आप' : m[1]} ${pts(m[2])} के साथ बाज़ार जीते 🎉`],
  // table
  [/^Round (\d+): (.+) cuts?$/, (m) => `राउंड ${m[1]}: ${m[2] === 'You' ? 'आप काटोगे' : `${m[2]} काटेंगे`}`],
  [/^(?!.*\. )(.+) is cutting the strip$/, '$1 पट्टी काट रहे हैं'],
  [/^(?!.*\. )(.+) is choosing a piece$/, '$1 टुकड़ा चुन रहे हैं'],
  [/^(?!.*\. )(.+) left the market$/, (m) => (m[1] === 'You' ? 'आप बाज़ार से चले गए' : `${m[1]} बाज़ार से चले गए`)],
  [/^Sort the tiles into (\d+) piles, then Cut$/, 'टाइलों को $1 ढेरों में बाँटो, फिर "काटो" दबाओ'],
  [/^Sort the tiles into (\d+) piles$/, 'टाइलों को $1 ढेरों में बाँटो'],
  [/^Drop (\d+) (?:knife|knives) in the gaps \((\d+)\/(\d+)\)$/, (m) => `खाली जगहों में ${knives(m[1])} रखो (${m[2]}/${m[3]})`],
  [/^Drop (\d+) knives in the gaps$/, 'खाली जगहों में $1 चाकू रखो'],
  [/^Drop exactly (\d+) knives$/, 'ठीक $1 चाकू रखो'],
  [/^Make exactly (\d+) piles$/, 'ठीक $1 ढेर बनाओ'],
  [/^Round (\d+) shared out$/, 'राउंड $1 बँट गया'],
  [/^Round (\d+) of (\d+) · majorities 6 \/ 3$/, 'राउंड $1 / $2 · बढ़त 6 / 3'],
  [/^🔪 Round (\d+) of (\d+)$/, '🔪 राउंड $1 / $2'],
  [/^🧺 You have (-?\d+) points?$/, '🧺 आपके $1 अंक'],
  [/^🧺 (-?\d+) points?$/, '🧺 $1 अंक'],
  [/^👋 Left · (-?\d+) points?$/, '👋 चले गए · $1 अंक'],
  [/^(-?\d+) points?$/, '$1 अंक'],
  [/^(🧺 )?([+−-]\d+) for you$/, (m) => `${m[1] ?? ''}आपके लिए ${m[2]}`],
  [/^([^A-Za-z]*) · ([+−-]\d+) for you$/, 'आपके लिए $2 · $1'],
  [/^Rest to ([A-E])$/, 'बाकी ढेर $1 में'],
  [/^Cut (\d+)\/(\d+)$/, 'काटो $1/$2'],
  [/^(\d+) to place$/, '$1 टाइलें रखनी बाकी'],
  [/^Pile ([A-E]) is empty$/, 'ढेर $1 खाली है'],
  [/^Pile ([A-E]), (\d+) tiles$/, 'ढेर $1, $2 टाइलें'],
  [/^Pile ([A-E]): (.+?)((?:, taken by .+|, tap to pick this piece|, picked: tap Take)?)$/, (m) => `ढेर ${m[1]}: ${m[2].split('; ').map(tileHi).join('; ')}${whoTail(m[3])}`],
  [/^((?:\w+, \d+ baskets?)|Spoiled tile, minus 2)((?:, taken by .+|, tap to pick this piece|, picked: tap Take|, in pile [A-E]|, tap to put it in the chosen pile)?)$/, (m) => `${tileHi(m[1])}${whoTail(m[2])}`],
  [/^Knife between tiles (\d+) and (\d+), tap to lift it$/, 'टाइल $1 और $2 के बीच चाकू, उठाने के लिए टैप करो'],
  [/^Knife between tiles (\d+) and (\d+)$/, 'टाइल $1 और $2 के बीच चाकू'],
  [/^Gap between tiles (\d+) and (\d+)$/, 'टाइल $1 और $2 के बीच खाली जगह'],
  // 2v2: one score per team
  [/^(🧺 )?([+−-]\d+) for your team$/, (m) => `${m[1] ?? ''}आपकी टीम के लिए ${m[2]}`],
  [/^([^A-Za-z]*) · ([+−-]\d+) for your team$/, 'आपकी टीम के लिए $2 · $1'],
  [/^(-?\d+) for your team$/, 'आपकी टीम के लिए $1'],
  [/^Your team has (-?\d+) points?$/, 'आपकी टीम के $1 अंक'],
  [/^team points?$/, 'टीम के अंक'],
  [/^Game over\. Both teams tie with (-?\d+) points? 🤝$/, 'गेम ख़त्म। दोनों टीमें $1 अंक पर बराबर 🤝'],
  [/^Game over\. (.+) win with (-?\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${m[1].split(' and ').map((x) => (x === 'You' ? 'आप' : x)).join(' और ')} ${pts(m[2])} के साथ जीते 🎉`],
];
