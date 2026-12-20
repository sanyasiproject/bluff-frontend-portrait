import type { Dict, Pattern, Tr } from './types';

// mirchi: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  'Mirchi Maidan': 'मिर्ची मैदान',
  'Plant chillies, dig the field, carry the crop home': 'मिर्ची छिपाओ, खेत खोदो, फ़सल घर ले जाओ',
  // table
  'Ploughing the field…': 'खेत जोता जा रहा है…',
  Planting: 'मिर्ची बोना',
  '🌶️ Planting': '🌶️ मिर्ची बोना',
  'Numbers count every chilli touching the cell': 'अंक बताते हैं कि उस खाने को कितनी मिर्चियाँ छू रही हैं',
  'Gold cells never hide a chilli': 'सुनहरे खाने में कभी मिर्ची नहीं होती',
  'Carry baskets home before the last round': 'आख़िरी राउंड से पहले टोकरियाँ घर ले आओ',
  'A pickup on the home row looks like a wait': 'घर की कतार पर मिर्ची उठाना बाकी सबको रुकना ही दिखता है',
  'Numbers never change: late chillies stay hidden': 'अंक कभी नहीं बदलते: बाद में छिपाई मिर्चियाँ छिपी रहती हैं',
  'Your diggers stop and your points stay': 'आपके खुदाईवाले रुक जाएँगे और आपके अंक बने रहेंगे',
  'Their diggers stop and their points stay': 'उनके खुदाईवाले रुक जाएँगे और उनके अंक बने रहेंगे',
  out: 'बाहर',
  points: 'अंक',
  '✓ Locked': '✓ पक्का',
  '… Choosing': '… चुन रहे हैं',
  'Chilli field: home row at the bottom': 'मिर्ची का खेत: घर की कतार नीचे',
  'Left the game': 'गेम छोड़ गए',
  '🚪 Left the game': '🚪 गेम छोड़ गए',
  'Everyone is planting chillies': 'सब मिर्ची छिपा रहे हैं',
  'Give each digger an order, then lock in': 'हर खुदाईवाले को एक काम दो, फिर पक्का करो',
  '🌶️ Chillies planted. Start digging!': '🌶️ मिर्चियाँ छिप गईं। खुदाई शुरू!',
  Clear: 'हटाओ',
  'Planted ✓': 'छिपा दी ✓',
  Plant: 'छिपाओ',
  'Your diggers': 'आपके खुदाईवाले',
  '🚶 Walk': '🚶 चलो',
  '⛏️ Dig': '⛏️ खोदो',
  '🧺 Pick up': '🧺 उठाओ',
  '🌶️ Plant': '🌶️ छिपाओ',
  '👃 Sniff': '👃 सूँघो',
  '⏸️ Wait': '⏸️ रुको',
  'Tap a glowing cell to hide your chilli': 'मिर्ची छिपाने के लिए चमकता खाना टैप करो',
  'Tap a dashed cell to walk, a glowing one to dig': 'चलने के लिए धारीदार खाना टैप करो, खोदने के लिए चमकता',
  'Locked in ✓': 'पक्का ✓',
  'Lock in': 'पक्का करो',
  '👃 Sniff ready': '👃 सूँघना बाकी',
  '👃 Sniff used': '👃 सूँघ लिया',
  'Example field': 'उदाहरण खेत',
  // rules
  Numbers: 'अंक',
  'An open cell counts the chillies touching it': 'खुला खाना उसे छूती मिर्चियाँ गिनता है',
  'Dig and carry': 'खोदो और ढोओ',
  'A safe dig fills a basket, gold fills three': 'सुरक्षित खुदाई एक टोकरी भरती है, सुनहरा खाना तीन',
  Burnt: 'जल गया',
  'Baskets drop, the digger walks home, the planter gets +2': 'टोकरियाँ गिरती हैं, खुदाईवाला घर लौटता है, मिर्ची वाले को +2',
  'Spare chilli': 'अतिरिक्त मिर्ची',
  "Picked up at home, planted in a rival's way": 'घर पर उठाई, विरोधी के रास्ते में छिपाई',
  '⛏️ Rounds': '⛏️ राउंड',
  'Everyone secretly plants chillies at the same time: 5 each at two players, 4 at three or four, 3 at five. A few wild chillies join them. Never on the home row, the centre or a gold cell.':
    'सब एक साथ चुपके से मिर्चियाँ छिपाते हैं: दो खिलाड़ियों में 5-5, तीन या चार में 4, पाँच में 3। कुछ जंगली मिर्चियाँ भी जुड़ती हैं। घर की कतार, बीच के हिस्से या सुनहरे खाने में कभी नहीं।',
  'Then the home row and the 3 × 3 centre open. Each open cell shows how many chillies touch it.': 'फिर घर की कतार और बीच का 3 × 3 हिस्सा खुलता है। हर खुला खाना दिखाता है कि उसे कितनी मिर्चियाँ छूती हैं।',
  "25 rounds. Each round give every digger one order and lock in. Everyone's orders play out together.": '25 राउंड। हर राउंड हर खुदाईवाले को एक काम दो और पक्का करो। सबके काम एक साथ होते हैं।',
  '🚶 Walk up to 2 steps over open cells.': '🚶 खुले खानों पर 2 क़दम तक चलो।',
  '⛏️ Dig a closed cell next to the digger. Safe: it opens with its number and fills a basket (gold fills three). A 0 opens the cells around it too.':
    '⛏️ खुदाईवाले के पास का बंद खाना खोदो। सुरक्षित हो तो वो अपने अंक के साथ खुलता है और एक टोकरी भरता है (सुनहरा तीन)। 0 वाला खाना आसपास के खाने भी खोल देता है।',
  "🔥 A chilli burns the digger: its baskets drop where it stood, it walks home, and the planter gets +2 if it was a rival's chilli.":
    '🔥 मिर्ची खुदाईवाले को जला देती है: उसकी टोकरियाँ वहीं गिरती हैं जहाँ वो खड़ा था, वो घर लौटता है, और विरोधी की मिर्ची हो तो छिपाने वाले को +2।',
  '🧺 On the home row, pick up one of your 2 spare chillies. 🌶️ Plant it next to the digger later. Rivals see only a wait.':
    '🧺 घर की कतार पर अपनी 2 अतिरिक्त मिर्चियों में से एक उठाओ। 🌶️ बाद में उसे खुदाईवाले के पास छिपाओ। विरोधियों को बस रुकना दिखता है।',
  '👃 Sniff once a game: you alone learn which closed cells around the digger hide chillies.': '👃 एक गेम में एक बार सूँघो: सिर्फ़ आपको पता चलता है कि खुदाईवाले के आसपास किन बंद खानों में मिर्ची है।',
  '🏆 Scoring': '🏆 अंक',
  'A digger carries 3 baskets at most. Baskets score only when the digger ends a round on the home row: 1 point each. Walk onto dropped baskets to pick them up.':
    'एक खुदाईवाला ज़्यादा से ज़्यादा 3 टोकरियाँ ढोता है। टोकरियों के अंक तभी मिलते हैं जब खुदाईवाला राउंड घर की कतार पर ख़त्म करे: हर टोकरी 1 अंक। गिरी टोकरियों पर चलकर उन्हें उठा लो।',
  "A number never changes after its cell opens, so chillies planted later don't show. After 25 rounds the most points wins. Equal points share the place.":
    'खाना खुलने के बाद उसका अंक कभी नहीं बदलता, इसलिए बाद में छिपाई मिर्चियाँ नहीं दिखतीं। 25 राउंड के बाद सबसे ज़्यादा अंक वाला जीतता है। बराबर अंक वाले स्थान बाँटते हैं।',
  '👋 A player who leaves keeps their points but plays no more.': '👋 जो खिलाड़ी चला जाए, उसके अंक बने रहते हैं, पर वो आगे नहीं खेलता।',
  // server lines and errors
  'The chillies are planted. Start digging!': 'मिर्चियाँ छिप गईं। खुदाई शुरू!',
  'Mirchi Maidan needs 2 to 5 players': 'मिर्ची मैदान के लिए 2 से 5 खिलाड़ी चाहिए',
  'Pick different cells': 'अलग-अलग खाने चुनो',
  "A chilli can't go there": 'वहाँ मिर्ची नहीं छिप सकती',
  'Planting is over': 'मिर्ची छिपाना ख़त्म हो चुका',
  "Your digger can't walk there": 'आपका खुदाईवाला वहाँ नहीं चल सकता',
  'Dig a closed cell next to your digger': 'अपने खुदाईवाले के पास का बंद खाना खोदो',
  'Pick up a spare on the home row': 'अतिरिक्त मिर्ची घर की कतार पर उठाओ',
  'This digger already holds a chilli': 'इस खुदाईवाले के पास पहले से मिर्ची है',
  'No spare chillies left': 'कोई अतिरिक्त मिर्ची नहीं बची',
  'This digger holds no chilli': 'इस खुदाईवाले के पास मिर्ची नहीं है',
  'Your sniff is used up': 'आप सूँघ चुके हो',
  'Give every digger an order': 'हर खुदाईवाले को एक काम दो',
  'One sniff a game': 'एक गेम में एक बार सूँघना',
  'Plant your chillies first': 'पहले अपनी मिर्चियाँ छिपाओ',
  'Already locked': 'पहले ही पक्का कर दिया',
  // 2v2
  team: 'टीम',
};

const who = (n: string) => (n === 'You' ? 'आप' : n);
const whoNe = (n: string) => (n === 'You' ? 'आपने' : `${n} ने`);
const baskets = (k: string) => `${k} टोकरी`;

/** one part of a round's line: a burn, baskets banked, or a quiet round */
const PARTS: [RegExp, (m: RegExpExecArray) => string][] = [
  [/^(.+) burnt on a wild chilli$/, (m) => `${who(m[1])} जंगली मिर्ची पर जल गए`],
  [/^(.+) burnt on their own chilli$/, (m) => `${who(m[1])} अपनी ही मिर्ची पर जल गए`],
  [/^(.+) burnt on (.+)'s chilli$/, (m) => `${who(m[1])}, ${m[2] === 'your' ? 'आपकी' : `${m[2]} की`} मिर्ची पर जल गए`],
  [/^(.+) banked (\d+) baskets?$/, (m) => `${whoNe(m[1])} ${baskets(m[2])} जमा की`],
  [/^(\d+) digs?, no burns$/, (m) => `${m[1]} खुदाई, कोई नहीं जला`],
];
const part = (p: string, tr: Tr) => {
  for (const [re, f] of PARTS) {
    const m = re.exec(p);
    if (m) return f(m);
  }
  return tr(p);
};
const PART = "(?:.+ burnt on (?:a wild chilli|their own chilli|.+'s chilli)|.+ banked \\d+ baskets?|\\d+ digs?, no burns)";

/** a cell's spoken name parts: "closed", "2 chillies around", "your digger 1" */
const CELL: [RegExp, string][] = [
  [/^closed$/, 'बंद'],
  [/^gold$/, 'सुनहरा'],
  [/^1 chilli around$/, 'आसपास 1 मिर्ची'],
  [/^(\d+) chillies around$/, 'आसपास $1 मिर्चियाँ'],
  [/^burnt chilli$/, 'जली मिर्ची'],
  [/^burnt wild chilli$/, 'जली जंगली मिर्ची'],
  [/^your chilli$/, 'आपकी मिर्ची'],
  [/^your partner's chilli$/, 'आपके साथी की मिर्ची'],
  [/^sniffed: chilli$/, 'सूँघा: मिर्ची'],
  [/^sniffed: safe$/, 'सूँघा: सुरक्षित'],
  [/^(\d+) baskets dropped$/, '$1 टोकरी गिरी पड़ी'],
  [/^your digger (\d)$/, 'आपका खुदाईवाला $1'],
  [/^a digger$/, 'एक खुदाईवाला'],
];
const cellPart = (p: string) => {
  for (const [re, to] of CELL) if (re.test(p)) return p.replace(re, to);
  return p;
};
const CELL_ALT = '(?:closed|gold|1 chilli around|\\d+ chillies around|burnt chilli|burnt wild chilli|your chilli|your partner\'s chilli|sniffed: chilli|sniffed: safe|\\d+ baskets dropped|your digger \\d|a digger)';

export const P: Pattern[] = [
  // the round log and the announcer: "Round 3: Ravi burnt on Asha's chilli · Asha banked 2 baskets"
  [new RegExp(`^Round (\\d+): (${PART}(?: · ${PART})*)$`), (m, tr) => `राउंड ${m[1]}: ${m[2].split(' · ').map((p) => part(p, tr)).join(' · ')}`],
  [new RegExp(`^([A-J](?:10|[1-9])), (${CELL_ALT}(?:, ${CELL_ALT})*)$`), (m) => `${m[1]}, ${m[2].split(', ').map(cellPart).join(', ')}`],
  [/^🌶️ Round (\d+) of (\d+)$/, '🌶️ राउंड $1 / $2'],
  [/^Round (\d+) of (\d+): orders going in$/, 'राउंड $1 / $2: सबके काम तय हो रहे हैं'],
  [/^🔥 (\d+) chillies burnt in (\d+) rounds$/, '🔥 $2 राउंड में $1 मिर्चियाँ जलीं'],
  [/^🔥 (\d+) chillies burnt$/, '🔥 $1 मिर्चियाँ जलीं'],
  [/^🧺 (\d+) points$/, '🧺 $1 अंक'],
  [/^Planted\. Waiting for (\d+) more$/, 'छिपा दी। $1 और का इंतज़ार'],
  [/^Locked in\. Waiting for (\d+) more$/, 'पक्का। $1 और का इंतज़ार'],
  [/^Plant (\d+) chillies: tap closed cells$/, '$1 मिर्चियाँ छिपाओ: बंद खाने टैप करो'],
  [/^Plant exactly (\d+) chillies$/, 'ठीक $1 मिर्चियाँ छिपाओ'],
  [/^🔥 Digger (\d) hit a wild chilli$/, '🔥 खुदाईवाला $1 जंगली मिर्ची पर जल गया'],
  [/^🔥 Digger (\d) hit your own chilli$/, '🔥 खुदाईवाला $1 आपकी अपनी मिर्ची पर जल गया'],
  [/^🔥 Digger (\d) burnt on (.+)'s chilli$/, '🔥 खुदाईवाला $1, $2 की मिर्ची पर जल गया'],
  [/^🌶️ (.+) burnt on your chilli: \+2$/, (m) => `🌶️ ${who(m[1])} आपकी मिर्ची पर जल गए: +2`],
  [/^🧺 You banked (\d+) baskets?$/, '🧺 आपने $1 टोकरी जमा की'],
  [/^You plant (\d+) chillies$/, 'आप $1 मिर्चियाँ छिपाते हो'],
  [/^Pick (\d+) more$/, '$1 और चुनो'],
  [/^(\d+) of (\d+) planted$/, '$2 में से $1 छिपाईं'],
  [/^Plant · (\d+)s$/, 'छिपाओ · $1 से.'],
  [/^Lock in · (\d+)s$/, 'पक्का करो · $1 से.'],
  [/^(\d+) hidden$/, '$1 छिपी'],
  [/^🌶️ (\d+) spare$/, '🌶️ $1 अतिरिक्त'],
  [/^(\d+) carried$/, '$1 ढो रहे'],
  // 2v2: my partner's chillies, each player's own points
  [/^(\d+) hidden by partner$/, 'साथी की $1 छिपी'],
  [/^own (\d+)$/, 'अपने $1'],
  [/^own (\d+) points?$/, 'अपने $1 अंक'],
];
