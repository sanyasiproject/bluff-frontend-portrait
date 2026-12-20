import type { Dict, Pattern, Tr } from './types';

// barsaat: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  // catalog and lobby
  Barsaat: 'बरसात',
  'Dig or pile one square in secret. The monsoon decides who owns each valley': 'चुपके से एक खाना खोदो या उस पर मिट्टी डालो। मानसून तय करेगा कि कौन-सी घाटी किसकी',
  Mode: 'मोड',
  'Nadi Chor': 'नदी चोर',
  Baandh: 'बाँध',
  'Squares that drain to your coast score': 'जो खाने आपके तट की ओर बहें, वो अंक दिलाते हैं',
  'Your fields score the water standing on them': 'आपके खेतों पर जितना पानी रुके, उतने अंक',
  // table
  'Clouds gathering…': 'बादल घिर रहे हैं…',
  'Lowering one ridge can send a whole valley to your coast': 'एक मेड़ नीची करो, तो पूरी घाटी आपके तट की ओर बह सकती है',
  'A lake drains over its lowest rim: raise the rim to keep it': 'झील अपने सबसे नीचे किनारे से बहती है: उसे रोकना हो तो किनारा ऊँचा करो',
  'Your dam (+3) is once a game: save it for a big valley': 'आपका बाँध (+3) पूरे गेम में एक बार है: उसे किसी बड़ी घाटी के लिए बचाओ',
  'A square changed 3 times is rock and can never change': 'जो खाना 3 बार बदला, वो चट्टान बन जाता है और फिर कभी नहीं बदलता',
  'Fields in a hollow hold water; pile blocks round them': 'गड्ढे वाले खेतों में पानी रुकता है; उनके चारों ओर ढेले रखो',
  'Later monsoons count more: ×1, ×2, then ×3': 'बाद के मानसून ज़्यादा गिनते हैं: ×1, ×2, फिर ×3',
  'Rivals can pile blocks into your field to fill it in': 'विरोधी आपके खेत में ढेले डालकर उसे भर सकते हैं',
  'Last place drops 3 blocks a round': 'आख़िरी नंबर वाला हर राउंड 3 ढेले गिराता है',
  'You share the win! 🌧️': 'जीत में आप बराबर के हिस्सेदार! 🌧️',
  'The monsoon is yours! 🌧️': 'मानसून आपका हुआ! 🌧️',
  'They score no more': 'अब उन्हें अंक नहीं मिलेंगे',
  '🌊 Nadi Chor': '🌊 नदी चोर',
  '🧱 Baandh': '🧱 बाँध',
  'Field draft': 'खेत चुनाई',
  Picking: 'चुन रहे हैं',
  'Pick a field!': 'खेत चुनो!',
  '✓ Locked': '✓ लॉक',
  Locked: 'लॉक',
  'Choosing…': 'चुन रहे हैं…',
  Choosing: 'चुन रहे हैं',
  'Dam not used yet': 'बाँध अभी बाक़ी है',
  'The island: tap a land square': 'टापू: ज़मीन का कोई खाना टैप करो',
  'The fields board: tap a square': 'खेतों का बोर्ड: कोई खाना टैप करो',
  'The island stays as it is but you score no more': 'टापू जैसा है वैसा रहेगा, पर अब आपको अंक नहीं मिलेंगे',
  'The island stays as it is but they score no more': 'टापू जैसा है वैसा रहेगा, पर अब उन्हें अंक नहीं मिलेंगे',
  'No blocks left': 'ढेले ख़त्म',
  'Tap Clear to start again': 'फिर से शुरू करने के लिए हटाओ टैप करो',
  "⏰ Time's up": '⏰ समय ख़त्म',
  'A move was made for you': 'आपकी जगह एक चाल चल दी गई',
  'Nothing for you this time': 'इस बार आपको कुछ नहीं',
  'You take a field': 'आपने एक खेत लिया',
  '🧱 Fields set!': '🧱 खेत तय!',
  'Last round!': 'आख़िरी राउंड!',
  'One more move each': 'सबकी एक-एक चाल और',
  'The big monsoon comes next': 'अब आएगा सबसे बड़ा मानसून',
  'The rain is coming': 'बारिश आने वाली है',
  'Locked ✓ The rain is coming': 'लॉक ✓ बारिश आने वाली है',
  'Your pick: tap a square for a field': 'आपकी बारी: खेत के लिए कोई खाना टैप करो',
  'Everyone is choosing in secret': 'सब चुपके से चुन रहे हैं',
  'Tap a land square: dig, pile or dam': 'ज़मीन का कोई खाना टैप करो: खोदो, मिट्टी डालो या बाँध बनाओ',
  'Drop 1 more block: tap a square': '1 ढेला और गिराओ: कोई खाना टैप करो',
  'Lock in your blocks': 'अपने ढेले लॉक करो',
  '1 square changes coast': '1 खाने का तट बदलेगा',
  // dock
  Final: 'आख़िरी',
  Action: 'चाल',
  dig: 'खोदो',
  pile: 'मिट्टी डालो',
  dam: 'बाँध',
  'once a game': 'गेम में एक बार',
  used: 'इस्तेमाल हो गया',
  Clear: 'हटाओ',
  'Locking…': 'लॉक हो रहा है…',
  'Lock in': 'लॉक करो',
  'Take field': 'खेत लो',
  'You locked 1 block': 'आपने 1 ढेला लॉक किया',
  // board and rule pictures
  'A small island': 'एक छोटा टापू',
  'A small Baandh board': 'बाँध का एक छोटा बोर्ड',
  'Blue squares are lakes. The stripe under a square is the coast it drains to.': 'नीले खाने झील हैं। खाने के नीचे की पट्टी बताती है कि उसका पानी किस तट तक बहता है।',
  'Fields are ringed in their colour. Blue squares hold water that cannot run off.': 'खेतों के चारों ओर उनके रंग का घेरा है। नीले खानों में वो पानी है जो बह नहीं सकता।',
  // server lines and errors
  'Game stopped, not enough players left. No coins moved': 'गेम रुक गया, खिलाड़ी कम रह गए। कोई सिक्का नहीं गया',
  'Game over. Only bots are left playing': 'गेम ख़त्म। अब सिर्फ़ बॉट खेल रहे हैं',
  // 2v2
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  Tie: 'बराबरी',
  own: 'अपने',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
  'Already locked': 'पहले ही लॉक हो चुका',
  // rules
  'Two modes: Nadi Chor (the usual one) and Baandh. The host picks one in the lobby.': 'दो मोड: नदी चोर (आम वाला) और बाँध। होस्ट लॉबी में एक चुनता है।',
  Controls: 'कंट्रोल',
  '🏝️ An island of squares, each 0 to 9 high. The sea round it is split into coasts, one colour each (with two players, two coasts each).': '🏝️ खानों से बना एक टापू, हर खाना 0 से 9 ऊँचा। चारों ओर का समुद्र तटों में बँटा है, हर खिलाड़ी का एक रंग (दो खिलाड़ियों में हर एक के दो तट)।',
  '🤫 Each round everyone secretly picks one land square and one action: Khodo (dig −1), Mitti daalo (pile +1) or Baandh (a dam, +3, once a game). Then lock in.': '🤫 हर राउंड में सब चुपके से ज़मीन का एक खाना और एक चाल चुनते हैं: खोदो (−1), मिट्टी डालो (+1) या बाँध (+3, गेम में एक बार)। फिर लॉक करो।',
  '🌧️ All the actions happen together (they add up on a shared square; heights stay 0 to 9). Then the rain falls.': '🌧️ सारी चालें एक साथ होती हैं (एक ही खाने पर हों तो जुड़ जाती हैं; ऊँचाई 0 से 9 के बीच रहती है)। फिर बारिश होती है।',
  '💧 Water runs to the lowest neighbour. Lakes fill and spill over their lowest rim. Equally low ways share the water evenly.': '💧 पानी सबसे नीचे वाले पड़ोसी की ओर बहता है। झीलें भरकर अपने सबसे नीचे किनारे से छलकती हैं। बराबर नीचे रास्ते पानी बराबर बाँटते हैं।',
  '🏆 After every round each square scores for the coast its water reaches, so halves happen. After 10 rounds (8 with 4 or 5 players), the most points wins.': '🏆 हर राउंड के बाद हर खाना उस तट को अंक देता है जहाँ तक उसका पानी पहुँचे, इसलिए आधे अंक भी बनते हैं। 10 राउंड (4 या 5 खिलाड़ियों में 8) के बाद सबसे ज़्यादा अंक वाला जीतता है।',
  '⛰️ A square changed 3 times turns to rock: nobody can change it again.': '⛰️ जो खाना 3 बार बदला, वो चट्टान बन जाता है: उसे फिर कोई नहीं बदल सकता।',
  '🌾 A small board, all land. Water runs off its edges.': '🌾 एक छोटा बोर्ड, पूरा ज़मीन। पानी उसके किनारों से बह जाता है।',
  '🚩 First everyone picks fields in turn, in snake order: 3 each (2 each with five players).': '🚩 पहले सब बारी-बारी से खेत चुनते हैं, साँप जैसे क्रम में: हर एक के 3 (पाँच खिलाड़ियों में 2)।',
  '🧱 Then 8 rounds: everyone secretly drops 2 mud blocks (+1 each, blocks can stack) and locks in. Whoever is last when a round starts drops 3.': '🧱 फिर 8 राउंड: सब चुपके से मिट्टी के 2 ढेले गिराते हैं (हर एक +1, एक के ऊपर एक भी) और लॉक करते हैं। राउंड शुरू होते समय जो आख़िरी हो, वो 3 गिराता है।',
  '🌧️ Monsoons after rounds 3, 6 and 8 score the water standing on your fields, times 1, 2 and 3.': '🌧️ राउंड 3, 6 और 8 के बाद मानसून आपके खेतों पर रुके पानी के अंक देता है, 1, 2 और 3 गुना।',
  '🏆 The most points after the last monsoon wins. Equal scores share the place.': '🏆 आख़िरी मानसून के बाद सबसे ज़्यादा अंक वाला जीतता है। बराबर अंक वाले एक ही स्थान पर।',
  "⏱ 20 seconds a round. If you haven't locked in by then, a simple move is made for you.": '⏱ हर राउंड 20 सेकंड। तब तक लॉक नहीं किया, तो आपकी जगह एक सीधी चाल चल दी जाएगी।',
  '👋 A player who leaves scores no more.': '👋 जो खिलाड़ी चला जाए, उसे फिर अंक नहीं मिलते।',
  'Tap a square, pick Khodo, Mitti or Baandh, see what you would drain, then Lock in.': 'कोई खाना टैप करो, खोदो, मिट्टी या बाँध चुनो, देखो आपकी ओर कितना बहेगा, फिर लॉक करो।',
  'White rings mark squares that would change coast.': 'सफ़ेद घेरे उन खानों पर हैं जिनका तट बदल जाएगा।',
  'The stripe under a square shows the coast it drains to. Blue squares are lakes.': 'खाने के नीचे की पट्टी दिखाती है कि उसका पानी किस तट तक बहता है। नीले खाने झील हैं।',
  'In the draft, tap a square, then Take field.': 'खेत चुनाई में कोई खाना टैप करो, फिर खेत लो।',
  'In a round, tap squares to drop blocks (tap again to stack), Clear to start over, then Lock in.': 'राउंड में ढेले गिराने के लिए खाने टैप करो (एक के ऊपर एक के लिए फिर टैप करो), दोबारा शुरू करने के लिए हटाओ, फिर लॉक करो।',
  // server refusals
  'Pick a land square': 'ज़मीन का कोई खाना चुनो',
  'That square has turned to rock': 'वो खाना चट्टान बन चुका है',
  'Dig, pile or dam': 'खोदो, मिट्टी डालो या बाँध बनाओ',
  'You have used your dam': 'आप अपना बाँध बना चुके हो',
  'Pick squares on the hillside': 'ढलान पर खाने चुनो',
  'Pick your fields first': 'पहले अपने खेत चुनो',
  'The fields are already picked': 'खेत पहले ही चुने जा चुके हैं',
  'Pick a square on the hillside': 'ढलान पर कोई खाना चुनो',
  'That square is a field already': 'वो खाना पहले से खेत है',
  'Barsaat needs 2 to 5 players': 'बरसात के लिए 2 से 5 खिलाड़ी चाहिए',
};

const nm = (s: string) => (s === 'You' ? 'आप' : s);
const by = (s: string) => (s === 'You' ? 'आपने' : `${s} ने`);
const and = (s: string) => s.split(/, | and /).map(nm).join(', ').replace(/, ([^,]+)$/, ' और $1');
/** "Asha +3.5, You +2" → "Asha +3.5, आप +2" */
const gains = (s: string) => s.split(', ').map((g) => g.replace(/^(.+) (\+[\d.]+)$/, (_, n: string, x: string) => `${nm(n)} ${x}`)).join(', ');
const VERB: Record<string, string> = { dug: 'खोदा', piled: 'पर मिट्टी डाली', dammed: 'पर बाँध बनाया' };
const ACT: Record<string, string> = { Dig: 'खोदो', Pile: 'मिट्टी डालो', Dam: 'बाँध बनाओ', Khodo: 'खोदो', Mitti: 'मिट्टी', Baandh: 'बाँध' };
const unit = (n: string) => (n === '1' ? 'अंक' : 'अंकों');
/** 2v2 winners: "Ravi and Priya" → "Ravi और Priya" */
const pair = (s: string) => s.split(' and ').map(nm).join(' और ');
const CELL = '([A-N]\\d{1,2})';
/** the square's spoken parts: "lake", "rock", "field of Asha", "drains to Asha" */
const part = (p: string, tr: Tr) => {
  if (p === 'lake') return 'झील';
  if (p === 'rock') return 'चट्टान';
  const f = /^field of (.+)$/.exec(p);
  if (f) return `${tr(f[1])} का खेत`;
  const d = /^drains to (.+)$/.exec(p);
  return d ? `${tr(d[1])} की ओर बहता है` : p;
};

export const P: Pattern[] = [
  // server announcer
  [/^Drop (\d) mud blocks$/, 'मिट्टी के $1 ढेले गिराओ'],
  [/^Game over\. (.+) wins with ([\d.]+) points? 🎉$/, (m) => `गेम ख़त्म। ${nm(m[1])} ${m[2]} ${unit(m[2])} के साथ जीते 🎉`],
  [/^Game over\. (.+) share first with ([\d.]+) points? 🎉$/, (m) => `गेम ख़त्म। ${and(m[1])} ${m[2]} ${unit(m[2])} के साथ बराबर पहले नंबर पर 🎉`],
  [/^Game over\. (.+) wins 🎉$/, (m) => `गेम ख़त्म। ${nm(m[1])} जीते 🎉`],
  // 2v2: the end lines, own points and the team previews
  [/^Game over\. (.+) win with ([\d.]+) points? 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} ${m[2]} ${unit(m[2])} के साथ जीते 🎉`],
  [/^Game over\. Both teams tie with ([\d.]+) points? 🤝$/, (m) => `गेम ख़त्म। दोनों टीमें ${m[1]} ${unit(m[1])} के साथ बराबर 🤝`],
  [/^Game over\. (.+) win 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} जीते 🎉`],
  [/^own ([\d.]+)$/, 'अपने $1'],
  [/^Alone your team would drain ([\d.]+) \(now ([\d.]+)\)$/, 'अकेले आपकी टीम की ओर $1 बहेगा (अभी $2)'],
  [/^Your team drains ([\d.]+) now$/, 'अभी आपकी टीम की ओर $1 बहता है'],
  [/^Your team's fields would hold ([\d.]+) \(now ([\d.]+)\)$/, 'आपकी टीम के खेतों में $1 पानी रुकेगा (अभी $2)'],
  [/^Your team's fields hold ([\d.]+) now$/, 'अभी आपकी टीम के खेतों में $1 पानी है'],
  [/^Rain after round (\d+): (.+)$/, (m) => `राउंड ${m[1]} के बाद बारिश: ${gains(m[2])}`],
  [/^Monsoon ×(\d) after round (\d+): (.+)$/, (m) => `राउंड ${m[2]} के बाद मानसून ×${m[1]}: ${gains(m[3])}`],
  [/^(.+) takes a field$/, (m) => `${by(m[1])} एक खेत लिया`],
  [/^Nadi Chor: (\d+) rounds\. Dig, pile or dam one square a round$/, 'नदी चोर: $1 राउंड। हर राउंड एक खाना खोदो, उस पर मिट्टी डालो या बाँध बनाओ'],
  [/^Baandh: pick (\d+) fields each, then (\d+) rounds of mud blocks$/, 'बाँध: हर एक $1 खेत चुने, फिर मिट्टी के ढेलों के $2 राउंड'],
  // the log
  [new RegExp(`^((?:(?! · ).)+) (dug|piled|dammed) ${CELL}$`), (m) => `${by(m[1])} ${m[3]} ${VERB[m[2]]}`],
  [/^Blocks dropped in round (\d+)$/, 'राउंड $1 में ढेले गिराए गए'],
  // banners and seats
  [/^Rain after round (\d+)$/, 'राउंड $1 के बाद बारिश'],
  [/^Monsoon ×(\d)$/, 'मानसून ×$1'],
  [/^\+([\d.]+) for you$/, 'आपको +$1'],
  [/^\+([\d.]+) last rain$/, 'पिछली बारिश में +$1'],
  [/^\+([\d.]+) last monsoon$/, 'पिछले मानसून में +$1'],
  [/^(\d+) blocks$/, '$1 ढेले'],
  [/^Drop your blocks: (\d+) rounds$/, 'अपने ढेले गिराओ: $1 राउंड'],
  [/^You have ([\d.]+) points?$/, (m) => `आपके ${m[1]} अंक`],
  [/^([\d.]+) points$/, '$1 अंक'],
  // status
  [/^Locked ✓ Waiting for (.+)$/, (m) => `लॉक ✓ ${and(m[1])} का इंतज़ार`],
  [new RegExp(`^Field at ${CELL}\\? Tap it again or Take field$`), '$1 पर खेत? फिर से टैप करो या खेत लो'],
  [/^This square holds ([\d.]+) water now$/, 'इस खाने में अभी $1 पानी है'],
  [/^(.+) is picking a field$/, (m) => `${nm(m[1])} खेत चुन रहे हैं`],
  [new RegExp(`^(Dig|Pile|Dam) ${CELL}, then Lock in$`), (m) => `${m[2]}: ${ACT[m[1]]}, फिर लॉक करो`],
  [/^Drop (\d+) blocks: tap squares$/, '$1 ढेले गिराओ: खाने टैप करो'],
  [/^Alone you'd drain ([\d.]+) \(now ([\d.]+)\)$/, 'अकेले आपकी ओर $1 बहेगा (अभी $2)'],
  [/^You drain ([\d.]+) now$/, 'अभी आपकी ओर $1 बहता है'],
  [/^Your fields would hold ([\d.]+) \(now ([\d.]+)\)$/, 'आपके खेतों में $1 पानी रुकेगा (अभी $2)'],
  [/^Your fields hold ([\d.]+) now$/, 'अभी आपके खेतों में $1 पानी है'],
  [/^(\d+) squares change coast$/, '$1 खानों का तट बदलेगा'],
  // dock
  [/^Round (\d+) of (\d+)$/, 'राउंड $1 / $2'],
  [/^(Khodo|Mitti|Baandh) ([−+]\d)$/, (m) => `${ACT[m[1]]} ${m[2]}`],
  [/^(\d+) of (\d+) blocks placed$/, '$2 में से $1 ढेले रखे'],
  [new RegExp(`^You locked: (Dig|Pile|Dam) ${CELL}$`), (m) => `आपने लॉक किया: ${m[2]} ${ACT[m[1]]}`],
  [/^You locked (\d+) blocks$/, 'आपने $1 ढेले लॉक किए'],
  [/^⏱ (\d+)s$/, '⏱ $1 से.'],
  [/^(\d+) seconds left$/, '$1 सेकंड बाक़ी'],
  // the board's spoken squares: "Square C4, height 3, lake, drains to Asha"
  [new RegExp(`^Square ${CELL}, height (\\d)((?:, .+)?)$`), (m, tr) => [`खाना ${m[1]}, ऊँचाई ${m[2]}`, ...(m[3] ? m[3].slice(2).split(', ').map((p) => part(p, tr)) : [])].join(', ')],
];
