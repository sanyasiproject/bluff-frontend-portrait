import type { Dict, Pattern } from './types';

// mela: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  'Mela Maidan': 'मेला मैदान',
  'Rival stalls may never touch. Grab the busy plots': 'विरोधी दुकानें कभी सटती नहीं। भीड़ वाले प्लॉट पकड़ो',
  // lobby options
  Rule: 'नियम',
  Mela: 'मेला',
  Bikhre: 'बिखरे',
  'Ek Rang': 'एक रंग',
  'Your stalls may touch, rivals may not': 'आपकी दुकानें सट सकती हैं, विरोधियों की नहीं',
  'Your own stalls may not touch': 'आपकी अपनी दुकानें आपस में नहीं सट सकतीं',
  'No two stalls may touch': 'कोई भी दो दुकानें नहीं सट सकतीं',
  '🎪 Mela': '🎪 मेला',
  '🎪 Bikhre': '🎪 बिखरे',
  '🎪 Ek Rang': '🎪 एक रंग',
  // table
  'Setting up the stalls…': 'दुकानें सज रही हैं…',
  'Placing…': 'लगा रहे हैं…',
  'Tap it again or press Open stall': 'फिर से टैप करो या दुकान खोलो दबाओ',
  'Your turn: place a stall or swap': 'आपकी बारी: दुकान लगाओ या अदला-बदली करो',
  'Your turn: tap a glowing plot': 'आपकी बारी: कोई चमकता प्लॉट टैप करो',
  '🎪 Your turn: place a stall or swap': '🎪 आपकी बारी: दुकान लगाओ या अदला-बदली करो',
  '🎪 Your turn: tap a glowing plot': '🎪 आपकी बारी: कोई चमकता प्लॉट टैप करो',
  'Place a stall, or swap for their first one': 'दुकान लगाओ, या उनकी पहली दुकान से अदला-बदली करो',
  'Tap a glowing plot': 'कोई चमकता प्लॉट टैप करो',
  'Your first stall is theirs now. Your turn again': 'आपकी पहली दुकान अब उनकी है। फिर से आपकी बारी',
  'No open plot for you': 'आपके लिए कोई खुला प्लॉट नहीं',
  'Your turn was skipped': 'आपकी बारी छूट गई',
  '⏭️ No open plot for you: turn skipped': '⏭️ आपके लिए कोई खुला प्लॉट नहीं: बारी छूट गई',
  "⏰ Time's up: a stall was placed for you": '⏰ समय ख़त्म: आपकी जगह एक दुकान लगा दी गई',
  'Their stalls stay but they place no more': 'उनकी दुकानें रहेंगी, पर वो अब और नहीं लगाएँगे',
  'You share the win! 🎪': 'जीत में आप बराबर के हिस्सेदार! 🎪',
  'The fair is yours! 🎪': 'मेला आपका हुआ! 🎪',
  '1 coin': '1 सिक्का',
  coin: 'सिक्का',
  coins: 'सिक्के',
  Choosing: 'चुन रहे हैं',
  Purple: 'बैंगनी',
  'You have no free plot and pass': 'आपके लिए कोई खाली प्लॉट नहीं, आपकी बारी गई',
  'You swap and take the first stall': 'आपने अदला-बदली करके पहली दुकान ले ली',
  // why a plot can't be taken
  'That stall is already yours': 'यह दुकान पहले से आपकी है',
  'That plot already has a stall': 'उस प्लॉट पर पहले से दुकान है',
  'A stall already touches that plot': 'उस प्लॉट से पहले से एक दुकान सटी है',
  "A rival's stall touches that plot": 'उस प्लॉट से एक विरोधी की दुकान सटी है',
  'Your own stall touches that plot': 'उस प्लॉट से आपकी अपनी दुकान सटी है',
  // panel
  'Closes nothing': 'कुछ बंद नहीं होता',
  'Tap a glowing plot, or swap for their first stall': 'कोई चमकता प्लॉट टैप करो, या उनकी पहली दुकान से अदला-बदली करो',
  'Tap a glowing plot to see what it does': 'कोई चमकता प्लॉट टैप करो और देखो उससे क्या होगा',
  Swap: 'अदला-बदली',
  'Open stall': 'दुकान खोलो',
  'Pick a plot': 'एक प्लॉट चुनो',
  'Last moves': 'पिछली चालें',
  // end recap
  stalls: 'दुकानें',
  'plots left empty': 'प्लॉट ख़ाली रहे',
  'coins in stalls': 'सिक्के दुकानों में',
  'The fair as it ended': 'आख़िर में मेला ऐसा दिखा',
  // tips, leave, map
  'Plots joined by a path touch': 'रास्ते से जुड़े प्लॉट आपस में सटे होते हैं',
  'A rich plot next to many open plots is worth taking early': 'कई खुले प्लॉट के पास वाला महँगा प्लॉट जल्दी लेना फ़ायदेमंद है',
  'Closing plots to rivals can matter more than a big coin': 'विरोधियों के प्लॉट बंद करना बड़े सिक्के से ज़्यादा काम का हो सकता है',
  'Dark plots are closed to everyone: forget them': 'गहरे प्लॉट सबके लिए बंद हैं: उन्हें भूल जाओ',
  'Your stalls stay on the fairground but you place no more': 'आपकी दुकानें मैदान में रहेंगी, पर आप अब और नहीं लगाएँगे',
  'Their stalls stay on the fairground but they place no more': 'उनकी दुकानें मैदान में रहेंगी, पर वो अब और नहीं लगाएँगे',
  'The fairground: plots joined by paths': 'मेला मैदान: रास्तों से जुड़े प्लॉट',
  // rules
  '🎪 The fairground has plots joined by paths. Each plot shows its coins, 1 to 4. Plots joined by a path touch.': '🎪 मैदान में रास्तों से जुड़े प्लॉट हैं। हर प्लॉट पर उसके सिक्के लिखे हैं, 1 से 4। रास्ते से जुड़े प्लॉट आपस में सटे होते हैं।',
  '🏪 On your turn, open a stall on an empty plot.': '🏪 अपनी बारी पर किसी ख़ाली प्लॉट पर दुकान खोलो।',
  "🚫 Mela: a new stall may not touch a rival's stall. Your own stalls may touch each other.": '🚫 मेला: नई दुकान किसी विरोधी की दुकान से नहीं सट सकती। आपकी अपनी दुकानें आपस में सट सकती हैं।',
  '🚫 Bikhre: your own stalls may never touch each other. Rival stalls may.': '🚫 बिखरे: आपकी अपनी दुकानें आपस में कभी नहीं सट सकतीं। विरोधियों की दुकानें सट सकती हैं।',
  "🚫 Ek Rang: no two stalls may touch at all, yours or a rival's.": '🚫 एक रंग: कोई भी दो दुकानें बिल्कुल नहीं सट सकतीं, आपकी हों या विरोधी की।',
  'The host picks one of three rules:': 'होस्ट तीन में से एक नियम चुनते हैं:',
  '⏭️ If no plot is open for you, your turn is skipped.': '⏭️ अगर आपके लिए कोई प्लॉट खुला नहीं, तो आपकी बारी छूट जाती है।',
  '🏁 The fair ends when nobody can open a stall. The coins under your stalls are your score: the most coins wins.': '🏁 जब कोई भी दुकान न खोल सके, मेला ख़त्म। आपकी दुकानों के नीचे के सिक्के आपका स्कोर हैं: सबसे ज़्यादा सिक्के वाला जीतता है।',
  '🔁 Two players: after the first stall, the second player may swap instead of placing. The first stall becomes theirs and the first player moves again.': '🔁 दो खिलाड़ी: पहली दुकान के बाद, दूसरा खिलाड़ी दुकान लगाने की जगह अदला-बदली कर सकता है। पहली दुकान उसकी हो जाती है और पहला खिलाड़ी फिर से चलता है।',
  '🎟️ Three or more players: later seats start ahead. The second to move gets 1 coin, everyone after gets 2.': '🎟️ तीन या ज़्यादा खिलाड़ी: बाद वाले आगे से शुरू करते हैं। दूसरे चलने वाले को 1 सिक्का, उसके बाद सबको 2 मिलते हैं।',
  '👋 A player who leaves keeps their stalls and coins, but places no more.': '👋 जो खिलाड़ी चला जाए, उसकी दुकानें और सिक्के रहते हैं, पर वो और दुकान नहीं लगाता।',
  'Tap a glowing plot to see its coins and which plots it would close (✕).': 'कोई चमकता प्लॉट टैप करो और देखो उसके सिक्के और वो कौन-से प्लॉट बंद करेगा (✕)।',
  'Tap it again, or press Open stall, to place it.': 'लगाने के लिए उसे फिर से टैप करो, या दुकान खोलो दबाओ।',
  'Dark plots are closed to everyone.': 'गहरे प्लॉट सबके लिए बंद हैं।',
  Controls: 'कंट्रोल',
  'Next to your stall': 'आपकी दुकान के पास',
  "Next to a rival's": 'विरोधी की दुकान के पास',
  Allowed: 'चल सकता है',
  'Not allowed': 'नहीं चल सकता',
  // server lines (the start lines whole: a shorter "... wins" pattern would take them first)
  'Mela Maidan (Mela): place stalls; most coins wins': 'मेला मैदान (मेला): दुकानें लगाओ; सबसे ज़्यादा सिक्के वाला जीतेगा',
  'Mela Maidan (Bikhre): place stalls; most coins wins': 'मेला मैदान (बिखरे): दुकानें लगाओ; सबसे ज़्यादा सिक्के वाला जीतेगा',
  'Mela Maidan (Ek Rang): place stalls; most coins wins': 'मेला मैदान (एक रंग): दुकानें लगाओ; सबसे ज़्यादा सिक्के वाला जीतेगा',
  'Game stopped, not enough players left. No coins moved': 'गेम रुक गया, खिलाड़ी कम रह गए। कोई सिक्का नहीं गया',
  'Game over. Only bots are left playing': 'गेम ख़त्म। अब सिर्फ़ बॉट खेल रहे हैं',
  // 2v2
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  Tie: 'बराबरी',
  own: 'अपने',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
  // server refusals
  'Pick a plot on the fairground': 'मेले के मैदान में कोई प्लॉट चुनो',
  'A rival\'s stall is next to that plot': 'उस प्लॉट के बगल में विरोधी की दुकान है',
  'Your own stall is next to that plot': 'उस प्लॉट के बगल में आपकी अपनी दुकान है',
  'A stall is next to that plot': 'उस प्लॉट के बगल में एक दुकान है',
  'You can swap only on your first turn after the first stall': 'अदला-बदली सिर्फ़ पहली दुकान के बाद आपकी पहली बारी में हो सकती है',
  'Mela Maidan needs 2 to 5 players': 'मेला मैदान के लिए 2 से 5 खिलाड़ी चाहिए',
};

const nm = (s: string) => (s === 'You' ? 'आप' : s);
const and = (s: string) => s.replace(/ and /g, ' और ');
/** 2v2 winners: "Ravi and Priya" → "Ravi और Priya" */
const pair = (s: string) => s.split(' and ').map(nm).join(' और ');
/** "1 सिक्का", "6.5 सिक्के" */
const coins = (k: string) => `${k} ${k === '1' ? 'सिक्का' : 'सिक्के'}`;
const RULE: Record<string, string> = { Mela: 'मेला', Bikhre: 'बिखरे', 'Ek Rang': 'एक रंग' };
const STATE: Record<string, string> = { open: 'खुला', 'open for you': 'आपके लिए खुला', 'closed to you': 'आपके लिए बंद', 'closed to everyone': 'सबके लिए बंद', 'your stall': 'आपकी दुकान' };
const state = (s: string) => STATE[s] ?? s.replace(/^(.+)'s stall$/, '$1 की दुकान');
const N = '(\\d+(?:\\.\\d)?)';

export const P: Pattern[] = [
  // announcer and the table's log
  [/^You open a stall on a (\d+)-coin plot$/, 'आपने $1 सिक्के वाले प्लॉट पर दुकान खोली'],
  [/^(.+) opens a stall on a (\d+)-coin plot$/, '$1 ने $2 सिक्के वाले प्लॉट पर दुकान खोली'],
  [/^(.+) has no free plot and passes$/, '$1 के लिए कोई खाली प्लॉट नहीं, बारी गई'],
  [/^(.+) swaps and takes the first stall$/, '$1 ने अदला-बदली करके पहली दुकान ले ली'],
  [new RegExp(`^(?:Game over\\. )?(.+) wins with ${N} coins? 🎉$`), (m) => `गेम ख़त्म। ${nm(m[1])} ${coins(m[2])} के साथ जीते 🎉`],
  [new RegExp(`^(?:Game over\\. )?(.+) share first with ${N} coins? 🎉$`), (m) => `गेम ख़त्म। ${and(m[1])} ${coins(m[2])} के साथ बराबर पहले नंबर पर 🎉`],
  [/^Game over\. (.+) wins 🎉$/, (m) => `गेम ख़त्म। ${nm(m[1])} जीते 🎉`],
  // 2v2: the end lines and own coins
  [new RegExp(`^Game over\\. (.+) win with ${N} coins? 🎉$`), (m) => `गेम ख़त्म। ${pair(m[1])} ${coins(m[2])} के साथ जीते 🎉`],
  [new RegExp(`^Game over\\. Both teams tie with ${N} coins? 🤝$`), (m) => `गेम ख़त्म। दोनों टीमें ${coins(m[1])} के साथ बराबर 🤝`],
  [/^Game over\. (.+) win 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} जीते 🎉`],
  [new RegExp(`^own ${N}$`), 'अपने $1'],
  // banners and toasts
  [/^(.+) is choosing a plot$/, '$1 प्लॉट चुन रहे हैं'],
  [/^(.+) swapped!$/, '$1 ने अदला-बदली की!'],
  [/^🔁 (.+) swapped: your first stall is theirs$/, '🔁 $1 ने अदला-बदली की: आपकी पहली दुकान अब उनकी है'],
  [/^🚪 (.+) left the fair$/, '🚪 $1 मेला छोड़ गए'],
  [/^(.+) left the fair$/, '$1 मेला छोड़ गए'],
  [/^(?!Game over\. )(.+) wins$/, (m) => `${nm(m[1])} जीते`],
  [new RegExp(`^${N} coins$`), '$1 सिक्के'],
  // panel, seats and the end
  [/^(\d+) of (\d+) plots? free$/, '$2 में से $1 प्लॉट ख़ाली'],
  [new RegExp(`^\\+${N} coins? for you$`), (m) => `आपको +${coins(m[1])}`],
  [/^✕ Closes (\d+) plots? to rivals$/, '✕ विरोधियों के लिए $1 प्लॉट बंद'],
  [/^✕ Closes (\d+) plots? to you$/, '✕ आपके लिए $1 प्लॉट बंद'],
  [/^🎪 Rule: (Mela|Bikhre|Ek Rang)$/, (m) => `🎪 नियम: ${RULE[m[1]]}`],
  [new RegExp(`^🪙 You have ${N} coins?$`), (m) => `🪙 आपके पास ${coins(m[1])}`],
  [/^🏪 (\d+) plots? free$/, '🏪 $1 प्लॉट ख़ाली'],
  [new RegExp(`^👋 Left · ${N} coins?$`), (m) => `👋 चले गए · ${coins(m[1])}`],
  [new RegExp(`^🪙 ${N} coins?$`), (m) => `🪙 ${coins(m[1])}`],
  // the map for screen readers: "Plot 3, 2 coins, open for you"
  [/^Plot (\d+), (\d+) coins?, (.+)$/, (m) => `प्लॉट ${m[1]}, ${coins(m[2])}, ${state(m[3])}`],
];
