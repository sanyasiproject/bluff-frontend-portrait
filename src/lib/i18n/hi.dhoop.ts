import type { Dict, Pattern, Tr } from './types';

// dhoop: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  // catalog
  'Dhoop Chhaon': 'धूप छाँव',
  'Build tall, shade rivals, sell before the tariff falls': 'ऊँचा बनाओ, विरोधियों पर छाँव डालो, टैरिफ़ गिरने से पहले बेचो',
  // table
  'The sun is rising…': 'सूरज निकल रहा है…',
  'A tall piece shades the cells beside it: place yours where rivals stand in its shadow': 'ऊँचा टुकड़ा बगल के खानों पर छाँव डालता है: अपना वहाँ रखो जहाँ उसकी परछाईं में विरोधी हों',
  'Shadows fall west in the morning, north at noon, east in the evening': 'परछाईं सुबह पश्चिम, दोपहर उत्तर और शाम को पूर्व की ओर पड़ती है',
  'Every sale drops the tariff by 1: sell before the others do': 'हर बिक्री से टैरिफ़ 1 गिरता है: दूसरों से पहले बेचो',
  'Unsold pieces score nothing at sunset; leftover sunshine scores 1 per 3': 'सूरज ढलने पर बिना बिके टुकड़ों के कोई अंक नहीं; बची धूप के हर 3 पर 1 अंक',
  'Growing costs more for each piece you already have at that height': 'उस ऊँचाई के जितने टुकड़े पहले से आपके पास हैं, बढ़ाना उतना महँगा',
  'You share the win! ☀️': 'जीत में आप बराबर के हिस्सेदार! ☀️',
  'The park is yours! ☀️': 'पार्क आपका हुआ! ☀️',
  'Their pieces stay and still cast shade': 'उनके टुकड़े रहेंगे और छाँव भी डालेंगे',
  'Your pieces stay in the park but you score no more': 'आपके टुकड़े पार्क में रहेंगे, पर अब आपको अंक नहीं मिलेंगे',
  'Their pieces stay in the park but they score no more': 'उनके टुकड़े पार्क में रहेंगे, पर अब उन्हें अंक नहीं मिलेंगे',
  Sunset: 'सूरज ढला',
  '✓ Locked': '✓ लॉक',
  Locked: 'लॉक',
  'Choosing…': 'चुन रहे हैं…',
  Choosing: 'चुन रहे हैं',
  'The solar park: tap a cell to plan': 'सोलर पार्क: योजना के लिए कोई खाना टैप करो',
  // dock
  'All your pieces are in the sun': 'आपके सारे टुकड़े धूप में हैं',
  'No actions: you wait and keep your sunshine': 'कोई चाल नहीं: आप रुकेंगे और धूप बचाएँगे',
  Clear: 'हटाओ',
  'Lock in': 'लॉक करो',
  'Lock in a wait': 'रुकना लॉक करो',
  'Locking…': 'लॉक हो रहा है…',
  // status and banners
  'Lock in your plan': 'अपनी योजना लॉक करो',
  'Tap cells to plan up to 2 actions, then Lock in': '2 तक चालों की योजना के लिए खाने टैप करो, फिर लॉक करो',
  'Locked ✓ The sun moves…': 'लॉक ✓ सूरज आगे बढ़ रहा है…',
  'Everyone is planning in secret': 'सब चुपके से योजना बना रहे हैं',
  'Clash! Someone planted on the same cell': 'टकराव! किसी और ने भी उसी खाने पर लगाया',
  'Nobody planted there; your sunshine came back': 'वहाँ किसी का नहीं लगा; आपकी धूप वापस आ गई',
  'Two actions a phase: tap one to take it back': 'हर पहर दो चालें: वापस लेने के लिए किसी एक को टैप करो',
  "That piece isn't yours": 'वो टुकड़ा आपका नहीं है',
  'Too far: plant within 2 steps of your pieces': 'बहुत दूर: अपने टुकड़ों से 2 कदम के अंदर लगाओ',
  // server
  'At most 2 actions a phase': 'हर पहर ज़्यादा से ज़्यादा 2 चालें',
  'Two actions on one cell': 'एक खाने पर दो चालें',
  'Plant on an empty cell near your pieces': 'अपने टुकड़ों के पास किसी ख़ाली खाने पर लगाओ',
  'Grow one of your pieces below a tower': 'टावर से छोटा अपना कोई टुकड़ा बढ़ाओ',
  'Sell one of your towers': 'अपना कोई टावर बेचो',
  'Not enough sunshine': 'धूप काफ़ी नहीं',
  'Already locked': 'पहले ही लॉक हो चुका',
  'Lock in up to 2 actions': '2 तक चालें लॉक करो',
  'Pick a cell in the park': 'पार्क में कोई खाना चुनो',
  'Dhoop Chhaon is for 2 to 5 players': 'धूप छाँव 2 से 5 खिलाड़ियों के लिए है',
  'Dhoop Chhaon needs 2 to 5 players': 'धूप छाँव के लिए 2 से 5 खिलाड़ी चाहिए',
  // rules
  '☀️ A solar park, 7 × 7 (8 × 8 with 4 or 5 players). Everyone starts with an array (height 2) and a pole (height 0), and 4 sunshine.': '☀️ एक सोलर पार्क, 7 × 7 (4 या 5 खिलाड़ियों के साथ 8 × 8)। हर कोई एक ऐरे (ऊँचाई 2), एक खंभे (ऊँचाई 0) और 4 धूप से शुरू करता है।',
  '📍 Pieces grow one step at a time: pole 0, panel 1, array 2, tower 3.': '📍 टुकड़े एक बार में एक कदम बढ़ते हैं: खंभा 0, पैनल 1, ऐरे 2, टावर 3।',
  '🤫 Each phase everyone secretly plans up to 2 actions on different cells, then locks in. Actions are paid from your sunshine.': '🤫 हर पहर सब चुपके से अलग-अलग खानों पर 2 तक चालें तय करते हैं, फिर लॉक करते हैं। चालों का दाम आपकी धूप से जाता है।',
  '🌱 Plant a pole on an empty cell within 2 steps of one of your pieces. It costs 1 sunshine for each pole you already have.': '🌱 अपने किसी टुकड़े से 2 कदम के अंदर ख़ाली खाने पर खंभा लगाओ। आपके पास जितने खंभे पहले से हैं, हर एक के लिए 1 धूप।',
  '⬆️ Grow your piece one step. Panel 1, array 3, tower 7, plus 1 for each piece you already have at that height.': '⬆️ अपना टुकड़ा एक कदम बढ़ाओ। पैनल 1, ऐरे 3, टावर 7, और उस ऊँचाई के जितने टुकड़े पहले से आपके हैं, हर एक का 1 और।',
  '💰 Sell a tower for 4 sunshine: it scores the tariff (20 at the start), 2 more on a centre cell. Every sale in a phase scores the same tariff, then it drops 1 for each sale.': '💰 4 धूप देकर टावर बेचो: उसे टैरिफ़ जितने अंक मिलते हैं (शुरू में 20), बीच के खाने पर 2 और। एक पहर की हर बिक्री को एक ही टैरिफ़ मिलता है, फिर हर बिक्री पर वो 1 गिरता है।',
  '🌗 After the actions, every piece earns sunshine equal to its height, unless it is in shade. A piece shades as many cells as it is tall, and only pieces no taller than it.': '🌗 चालों के बाद हर टुकड़ा अपनी ऊँचाई जितनी धूप कमाता है, अगर वो छाँव में न हो। टुकड़ा अपनी ऊँचाई जितने खानों पर छाँव डालता है, और सिर्फ़ उन टुकड़ों पर जो उससे ऊँचे न हों।',
  '🧭 Shadows fall west in the morning, north at noon and east in the evening. 4 days of 3 phases make 12 phases.': '🧭 परछाईं सुबह पश्चिम, दोपहर उत्तर और शाम को पूर्व की ओर पड़ती है। 3 पहर के 4 दिन, कुल 12 पहर।',
  '⚔️ Two players planting on the same cell: nobody plants there and both get their sunshine back.': '⚔️ दो खिलाड़ी एक ही खाने पर लगाएँ: वहाँ किसी का नहीं लगता और दोनों की धूप वापस मिलती है।',
  '🏆 At sunset every 3 leftover sunshine scores 1 point. Points from sales plus that: the most points wins; equal scores share the place.': '🏆 सूरज ढलने पर बची हर 3 धूप का 1 अंक। बिक्री के अंक और ये मिलाकर: सबसे ज़्यादा अंक वाला जीतता है; बराबर अंक वाले स्थान बाँटते हैं।',
  '⏱ 20 seconds a phase. If you have not locked in by then, a simple move is made for you. A player who leaves scores no more.': '⏱ हर पहर 20 सेकंड। तब तक लॉक न किया तो आपकी जगह एक सीधी चाल चल दी जाती है। जो खिलाड़ी चला जाए, उसे फिर अंक नहीं मिलते।',
  'Tap an empty cell to plant, your piece to grow it, your tower to sell it. Tap it again to take it back.': 'लगाने के लिए ख़ाली खाना, बढ़ाने के लिए अपना टुकड़ा, बेचने के लिए अपना टावर टैप करो। वापस लेने के लिए फिर से टैप करो।',
  'The dock shows what your plan costs, the sunshine you would earn and who shades you. Then Lock in (or Lock in a wait).': 'डॉक बताता है कि योजना का कितना दाम है, आप कितनी धूप कमाएँगे और आप पर किसकी छाँव है। फिर लॉक करो (या रुकना लॉक करो)।',
  'Dark cells are in shade this phase. The sun badge on the frame shows where the sun is.': 'गहरे खाने इस पहर छाँव में हैं। फ़्रेम पर सूरज का निशान बताता है कि सूरज कहाँ है।',
  'Evening: the red tower (3) shades the two blue pieces east of it. They earn nothing this phase.': 'शाम: लाल टावर (3) अपने पूर्व के दो नीले टुकड़ों पर छाँव डालता है। इस पहर वो कुछ नहीं कमाते।',
  'Evening: the red tower shades the blue panel and array east of it': 'शाम: लाल टावर अपने पूर्व के नीले पैनल और ऐरे पर छाँव डालता है',
  Controls: 'कंट्रोल',
  // 2v2
  Tie: 'बराबरी',
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  '🔵 Team blue wins': '🔵 नीली टीम जीती',
  '🟠 Team orange wins': '🟠 नारंगी टीम जीती',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
};

const nm = (s: string) => (s === 'You' ? 'आप' : s);
const by = (s: string) => (s === 'You' ? 'आपने' : `${s} ने`);
const and = (s: string) => s.split(/, | and /).map(nm).join(', ').replace(/, ([^,]+)$/, ' और $1');
const unit = (n: string) => (n === '1' ? 'अंक' : 'अंकों');
const PHASE: Record<string, string> = { Morning: 'सुबह', Noon: 'दोपहर', Evening: 'शाम', morning: 'सुबह', noon: 'दोपहर', evening: 'शाम' };
const FALL: Record<string, string> = { west: 'पश्चिम', north: 'उत्तर', east: 'पूर्व' };
const KIND: Record<string, string> = { pole: 'खंभा', panel: 'पैनल', array: 'ऐरे', tower: 'टावर' };
const CELL = '([A-H]\\d)';
const DID = '(?:planted|grew|sold) [A-H]\\d';
/** a name: anything without the log's " · " */
const WHO = '((?:(?! · ).)+?)';
/** "Ravi's tower" / "your panel" / "Red's tower" */
const whose = (s: string, tr: Tr) => {
  const m = /^(?:(your)|(.+)'s) (pole|panel|array|tower)$/.exec(s);
  if (!m) return s;
  return `${m[1] ? 'आपका' : `${tr(m[2])} का`} ${KIND[m[3]]}`;
};
/** "Ravi's tower" in a phrase that follows it: "Ravi के टावर" */
const whoseOf = (s: string, tr: Tr) => whose(s, tr).replace(/ का /, ' के ').replace(/^आपका /, 'आपके ');
/** one spoken part of a cell: "empty", "in Ravi's shade", "centre", "+2 on a sale", "planned 1⬆️" */
const part = (p: string, tr: Tr) => {
  if (p === 'empty') return 'ख़ाली';
  if (p === 'in shade') return 'छाँव में';
  if (p === 'centre') return 'बीच का खाना';
  if (p === '+2 on a sale') return 'बिक्री पर +2';
  const sh = /^in (?:(your)|(.+)'s) shade$/.exec(p);
  if (sh) return sh[1] ? 'आपकी छाँव में' : `${tr(sh[2])} की छाँव में`;
  const pl = /^planned (.+)$/.exec(p);
  if (pl) return `योजना ${pl[1]}`;
  return whose(p, tr);
};
/** one step of my plan: "plant C4", "grow D5 to a panel", "sell C4 for 22 points" */
const step = (s: string) => {
  let m = /^plant ([A-H]\d)$/.exec(s);
  if (m) return `${m[1]} पर खंभा लगाओ`;
  m = /^grow ([A-H]\d) to a (pole|panel|array|tower)$/.exec(s);
  if (m) return `${m[1]} को ${KIND[m[2]]} बनाओ`;
  m = /^sell ([A-H]\d) for (\d+) points?$/.exec(s);
  if (m) return `${m[1]} बेचो, ${m[2]} ${unit(m[2])} में`;
  return s;
};
/** "planted C4, grew D5" */
const did = (s: string) =>
  s
    .split(', ')
    .map((x) => {
      const m = /^(planted|grew|sold) ([A-H]\d)$/.exec(x);
      if (!m) return x;
      return m[1] === 'planted' ? `${m[2]} पर खंभा लगाया` : m[1] === 'grew' ? `${m[2]} बढ़ाया` : `${m[2]} बेचा`;
    })
    .join(', ');
const TURN = new RegExp(`^${WHO} (waited|${DID}(?:, ${DID})*)( \\(a clash, refunded\\))?$`);
/** a log line's player part: "You planted C4, grew D5", "Ravi waited", "(a clash, refunded)" */
const turn = (s: string) => {
  const m = TURN.exec(s);
  if (!m) return s;
  const clash = m[3] ? ' (टकराव, धूप वापस)' : '';
  return m[2] === 'waited' ? `${nm(m[1])} रुके${clash}` : `${by(m[1])} ${did(m[2])}${clash}`;
};

export const P: Pattern[] = [
  // server announcer
  [/^Sunset\. (.+) wins the park with (\d+) points? 🎉$/, (m) => `सूरज ढला। ${nm(m[1])} ${m[2]} ${unit(m[2])} के साथ पार्क जीते 🎉`],
  [/^Sunset\. (.+) share the park with (\d+) points? 🎉$/, (m) => `सूरज ढला। ${and(m[1])} ${m[2]} ${unit(m[2])} के साथ पार्क में बराबर 🎉`],
  [/^(.+ sold for \d+(?:, .+ sold for \d+)*)$/, (m) => m[1].split(', ').map((x) => x.replace(/^(.+) sold for (\d+)$/, (_, n: string, k: string) => `${by(n)} ${k} में बेचा`)).join(', ')],
  [/^The tariff is now (\d+) ☀️$/, 'अब टैरिफ़ $1 है ☀️'],
  [/^Day (\d): (Morning|Noon|Evening) ☀️$/, (m) => `दिन ${m[1]}: ${PHASE[m[2]]} ☀️`],
  [/^Game over\. (.+) wins 🎉$/, (m) => `गेम ख़त्म। ${nm(m[1])} जीते 🎉`],
  // 2v2: the team lines and each player's own points
  [/^Game over\. (.+) win with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${and(m[1])} ${m[2]} ${unit(m[2])} के साथ जीते 🎉`],
  [/^Game over\. Both teams tie with (\d+) points? 🤝$/, (m) => `गेम ख़त्म। दोनों टीमें ${m[1]} ${unit(m[1])} के साथ बराबर 🤝`],
  [/^Game over\. (.+) win 🎉$/, (m) => `गेम ख़त्म। ${and(m[1])} जीते 🎉`],
  [/^own (\d+)$/, 'अपने $1'],
  // table and dock
  [/^Day (\d) · (Morning|Noon|Evening)$/, (m) => `दिन ${m[1]} · ${PHASE[m[2]]}`],
  [/^You have (\d+) points?$/, (m) => `आपके ${m[1]} अंक`],
  [/^Sunshine (\d+)$/, 'धूप $1'],
  [/^(\d+) points$/, '$1 अंक'],
  [/^Shadows fall (west|north|east)$/, (m) => `परछाईं ${FALL[m[1]]} की ओर`],
  [/^Tariff (\d+)$/, 'टैरिफ़ $1'],
  [/^(\d+) left$/, '$1 बाक़ी'],
  [/^(You|With this plan you) earn \+(\d+) ☀️ at (morning|noon|evening)'s end$/, (m) => `${m[1] === 'You' ? '' : 'इस योजना से '}${PHASE[m[3]]} के अंत में आप +${m[2]} ☀️ कमाएँगे`],
  [/^Shaded by (.+)$/, (m, tr) => `${m[1].split(/, | and /).map((x) => whoseOf(x, tr)).join(', ').replace(/, ([^,]+)$/, ' और $1')} की छाँव में`],
  [/^Your own (pole|panel|array|tower) shades a piece of yours$/, (m) => `आपका अपना ${KIND[m[1]]} आपके एक टुकड़े पर छाँव डालता है`],
  [/^Your own (pole|panel|array|tower) shades (\d+) pieces of yours$/, (m) => `आपका अपना ${KIND[m[1]]} आपके ${m[2]} टुकड़ों पर छाँव डालता है`],
  [/^((?:plant|grow|sell) [A-H]\d(?:(?! · ).)*)$/, (m) => m[1].split(', then ').map(step).join(', फिर ')],
  [/^costs (\d+) ☀️$/, 'दाम $1 ☀️'],
  [/^Locked: (\d) actions?$/, 'लॉक: $1 चाल'],
  [/^Locked: you wait$/, 'लॉक: आप रुकेंगे'],
  [/^(Morning|Noon|Evening): shadows fall (west|north|east)$/, (m) => `${PHASE[m[1]]}: परछाईं ${FALL[m[2]]} की ओर`],
  [new RegExp(`^(Morning|Noon|Evening): ((?:(?! · ).)+? (?:waited|${DID}(?:, ${DID})*)(?: \\(a clash, refunded\\))?)$`), (m) => `${PHASE[m[1]]}: ${turn(m[2])}`],
  [TURN, (m) => turn(m[0])],
  [/^Sunshine: ((?:(?! · ).)+) (\+\d+)$/, (m) => `धूप: ${nm(m[1])} ${m[2]}`],
  [/^You (\+\d+)$/, 'आप $1'],
  [/^⏱ (\d+)s$/, '⏱ $1 से.'],
  [/^(\d+) seconds left$/, '$1 सेकंड बाक़ी'],
  // status and banners
  [/^Locked ✓ Waiting for (.+)$/, (m) => `लॉक ✓ ${and(m[1])} का इंतज़ार`],
  [/^(.+) left the park$/, (m) => `${nm(m[1])} पार्क छोड़कर चले गए`],
  [/^💰 \+(\d+) for your tower$/, '💰 आपके टावर के +$1'],
  [/^The tariff drops to (\d+)$/, 'टैरिफ़ गिरकर $1'],
  [/^Not enough sunshine: that needs (\d+) ☀️$/, 'धूप काफ़ी नहीं: इसके लिए $1 ☀️ चाहिए'],
  // the board's spoken cells: "C4, your panel, in Ravi's shade, centre, +2 on a sale"
  [new RegExp(`^${CELL}, ((?:empty|your |[^,]+'s |in ).*)$`), (m, tr) => [m[1], ...m[2].split(', ').map((p) => part(p, tr))].join(', ')],
];
