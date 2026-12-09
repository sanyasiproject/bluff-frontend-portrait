import type { Dict, Pattern } from './types';

// cups: the dock, popups, the match room's lobby and game over, the trophy shelf, and the match names the server sends
export const D: Dict = {
  Cups: 'कप',
  Cup: 'कप',
  'Make a cup': 'कप बनाएँ',
  'Create a cup': 'कप बनाएँ',
  'Knockout, league or groups': 'नॉकआउट, लीग या ग्रुप',
  'Play with friends': 'दोस्तों के साथ खेलें',
  'Edit rules': 'नियम बदलें',
  'The cup maker is on its way': 'कप बनाने का पेज जल्द आ रहा है',
  'Formats, players, games and rules': 'फ़ॉर्मेट, खिलाड़ी, गेम और नियम',
  // small pieces
  'To be decided': 'अभी तय नहीं',
  Surprise: 'सरप्राइज़',
  'Surprise game': 'सरप्राइज़ गेम',
  LIVE: 'लाइव',
  READY: 'तैयार',
  DONE: 'पूरा',
  WAITING: 'इंतज़ार',
  OUT: 'बाहर',
  CHAMPION: 'चैंपियन',
  OPEN: 'खुला',
  BYE: 'बाय',
  'to turn up': 'में आ जाएँ',
  // formats and match names
  Knockout: 'नॉकआउट',
  League: 'लीग',
  Groups: 'ग्रुप',
  Playoffs: 'प्लेऑफ़',
  Final: 'फ़ाइनल',
  'Semi-finals': 'सेमीफ़ाइनल',
  'Quarter-finals': 'क्वार्टरफ़ाइनल',
  'Third place': 'तीसरा स्थान',
  'Round of 16': 'आख़िरी 16',
  Eliminator: 'एलिमिनेटर',
  Decider: 'फ़ैसले का गेम',
  // match room
  Player: 'खिलाड़ी',
  'On the way…': 'आ रहे हैं…',
  'No time limit': 'समय की कोई सीमा नहीं',
  'All here! Starting…': 'सब आ गए! शुरू हो रहा है…',
  "You're watching this match": 'आप यह मैच देख रहे हैं',
  'Series score': 'सीरीज़ स्कोर',
  'Next game in': 'अगला गेम शुरू होने में',
  'Next game starting…': 'अगला गेम शुरू हो रहा है…',
  'The cup is counting this game…': 'कप यह गेम गिन रहा है…',
  'Stay here: it starts by itself': 'यहीं रहें: यह अपने आप शुरू होगा',
  'Back to cup': 'कप पर वापस',
  // popups
  'Play now': 'अभी खेलें',
  Later: 'बाद में',
  'Join the cup': 'कप में शामिल हों',
  'Could not join the cup': 'कप में शामिल नहीं हो सके',
  'Log in to play cups': 'कप खेलने के लिए लॉग इन करें',
  // trophy shelf
  'Trophy shelf': 'ट्रॉफ़ी शेल्फ़',
  'No cups won yet': 'अभी कोई कप नहीं जीता',
  'Win a cup to put its trophy here': 'कप जीतें और उसकी ट्रॉफ़ी यहाँ रखें',
  // named cups and trophy tiers
  'Knockout Cup': 'नॉकआउट कप',
  'Tables Cup': 'टेबल कप',
  'League Shield': 'लीग शील्ड',
  'Grand Cup': 'ग्रैंड कप',
  'Team Knockout Cup': 'टीम नॉकआउट कप',
  'Team Tables Cup': 'टीम टेबल कप',
  'Team League Shield': 'टीम लीग शील्ड',
  'Team Grand Cup': 'टीम ग्रैंड कप',
  '🥉 Bronze': '🥉 ब्रॉन्ज़',
  '🥈 Silver': '🥈 सिल्वर',
  '🥇 Gold': '🥇 गोल्ड',
  '👑 Legend': '👑 लेजेंड',
  'Last:': 'पिछला:',
  "You're playing for": 'आप इसके लिए खेल रहे हैं',
  'More players and wins = a stronger trophy': 'ज़्यादा खिलाड़ी और जीत = और दमदार ट्रॉफ़ी',
  // ready popups, the pill over a game, the Home strip
  'Opening…': 'खुल रहा है…',
  'Leave and play': 'छोड़ें और खेलें',
  'Log in to join': 'जुड़ने के लिए लॉग इन करें',
  'Cup invite': 'कप का न्योता',
  'Your match ready': 'आपका मैच तैयार',
  'Match ready': 'मैच तैयार',
  'Waiting…': 'इंतज़ार…',
  Waiting: 'इंतज़ार',
  // pings
  'Ping me when my match is ready': 'मेरा मैच तैयार हो तो मुझे बताएँ',
  'Your phone buzzes, even with the app closed': 'ऐप बंद हो तब भी फ़ोन बजेगा',
  'iPhone: Share → Add to Home Screen, then open it from there': 'iPhone: Share → Add to Home Screen, फिर वहीं से खोलें',
  'Match pings': 'मैच की सूचना',
  // match room
  '‹ 🏆 Back to cup': '‹ 🏆 कप पर वापस',
  'Here ✓': 'आ गए ✓',
  '👋 Nudge them': '👋 उन्हें याद दिलाएँ',
  '👋 Nudged ✓': '👋 याद दिलाया ✓',
  'Could not nudge': 'याद नहीं दिला सके',
  'Back to the cup?': 'कप पर वापस जाएँ?',
  'Come back before the timer ends, or you lose this match': 'टाइमर ख़त्म होने से पहले लौटें, वरना यह मैच हार जाएँगे',
  'Come back any time with ▶ Play': '▶ Play से कभी भी लौट आएँ',
  'Go back': 'वापस जाएँ',
  // game over in a cup match
  'You won the cup!': 'आपने कप जीत लिया!',
  'You left the game': 'आपने गेम छोड़ा',
  'In the cup it counts as your loss': 'कप में यह आपकी हार मानी जाएगी',
  'See your trophy': 'अपनी ट्रॉफ़ी देखें',
  'The cup is over': 'कप ख़त्म हुआ',
  "You're through · waiting for other games": 'आप आगे बढ़े · बाकी गेम का इंतज़ार',
  'Watch the cup': 'कप देखें',
  'Level! Captains play Board 3': 'बराबरी! कप्तान बोर्ड 3 खेलेंगे',
  '▶ Play the decider': '▶ फ़ैसले का गेम खेलें',
  // Play panel
  'Open cup': 'कप खोलें',
  'Room or cup code': 'रूम या कप कोड',
};

/** a match's name as the cup writes it */
const LABEL = '(?:Final|Semi-final \\d+|Quarter-final \\d+|Round of 16|Round \\d+|Matchday \\d+|Group [A-D] · (?:Day|Round) \\d+|Day \\d+|Third place|Qualifier \\d|Eliminator|Match \\d+)';

/** a match's name, part by part ("Group A · Day 2") */
const trLabel = (label: string, tr: (s: string) => string) => label.split(' · ').map(tr).join(' · ');

/** "in 2nd place": पहले / दूसरे / तीसरे, else 4वें */
const placeHi = (n: number) => `${n === 1 ? 'पहले' : n === 2 ? 'दूसरे' : n === 3 ? 'तीसरे' : `${n}वें`} स्थान पर`;

/** trophy tiers in Hindi letters */
const TIER_HI: Record<string, string> = { Bronze: 'ब्रॉन्ज़', Silver: 'सिल्वर', Gold: 'गोल्ड', Legend: 'लेजेंड' };

export const P: Pattern[] = [
  // named cups: the tier the wizard promises and the one the champion won
  [/^Up to (Bronze|Silver|Gold|Legend) with (\d+) (players|teams)$/, (m) => `${m[2]} ${m[3] === 'teams' ? 'टीमों' : 'खिलाड़ियों'} के साथ ${TIER_HI[m[1]]} तक`],
  [/^(Bronze|Silver|Gold|Legend) · (.+)$/, (m, tr) => `${TIER_HI[m[1]]} · ${tr(m[2])}`],
  [/^Your (.+) is ready$/, (m, tr) => `आपका ${tr(m[1])} तैयार है`],
  [/^Waiting for (\d+) players…$/, '$1 खिलाड़ियों का इंतज़ार…'],
  [/^Waiting for (.+)…$/, '$1 का इंतज़ार…'],
  [/^Cups, (\d+) ready to play$/, 'कप, $1 खेलने को तैयार'],
  [/^Series (\d+½?–\d+½?)$/, 'सीरीज़ $1'],
  [/^Boards (\d+½?–\d+½?)$/, 'बोर्ड $1'],
  [/^In the cup it counts as (.+)'s loss$/, 'कप में यह $1 की हार मानी जाएगी'],
  [/^Best of (\d)$/, 'बेस्ट ऑफ़ $1'],
  [/^Board (\d) of 2$/, 'बोर्ड $1 (2 में से)'],
  [/^Board (\d)$/, 'बोर्ड $1'],
  [/^Semi-final (\d)$/, 'सेमीफ़ाइनल $1'],
  [/^Quarter-final (\d)$/, 'क्वार्टरफ़ाइनल $1'],
  [/^Qualifier (\d)$/, 'क्वालिफ़ायर $1'],
  [/^Matchday (\d+)$/, 'मैचडे $1'],
  [/^Group ([A-D])$/, 'ग्रुप $1'],
  [/^Day (\d+)$/, 'दिन $1'],
  [/^Round (\d+)$/, 'राउंड $1'],
  [/^(\d+) cups? won$/, '$1 कप जीते'],
  [/^(\d+) played$/, '$1 खेले'],
  [/^(\d+) teams$/, '$1 टीमें'],
  [/^(.+) wins? (?:the )?(Final|Semi-final \d|Quarter-final \d|Qualifier \d|Eliminator|Third place)(?: and the (.+?))?(!?)$/, (m, tr) => `${m[1] === 'You' ? 'आप' : m[1]} ने ${tr(m[2])}${m[3] ? ` और ${m[3]}` : ''} जीता${m[4]}`],
  // popups, the pill and the Home strip
  [/^(\d+) matches ready$/, '$1 मैच तैयार'],
  [new RegExp(`^(${LABEL}) ready$`), (m, tr) => `${trLabel(m[1], tr)} तैयार`],
  [/^(.+) invited you$/, '$1 ने आपको बुलाया'],
  [/^Lobby (\d+)\/(\d+)$/, 'लॉबी $1/$2'],
  [/^(\d+) more cups$/, '$1 और कप'],
  // match room
  [/^👋 Nudge (.+)$/, '👋 $1 को याद दिलाएँ'],
  [/^⏸ Paused: (.+) is switched off$/, (m, tr) => `⏸ रुका है: ${tr(m[1])} अभी बंद है`],
  // game over: what's next
  [new RegExp(`^▶ Play (${LABEL}) now$`), (m, tr) => `▶ अभी ${trLabel(m[1], tr)} खेलें`],
  [new RegExp(`^Your (${LABEL}) has started$`), (m, tr) => `आपका ${trLabel(m[1], tr)} शुरू हो गया`],
  [new RegExp(`^Through to (?:the )?(${LABEL})$`), (m, tr) => `${trLabel(m[1], tr)} में पहुँचे`],
  [/^waits for (.+)$/, (m, tr) => `${trLabel(m[1], tr)} का इंतज़ार`],
  [new RegExp(`^👀 Watch (${LABEL}|Board \\d)$`), (m, tr) => `👀 ${trLabel(m[1], tr)} देखें`],
  [/^Board (\d) is still on$/, 'बोर्ड $1 अभी चल रहा है'],
  [/^You're out · (\d+)(?:st|nd|rd|th)$/, (m) => `आप बाहर · ${placeHi(Number(m[1]))}`],
  [/^The cup is over · you came (\d+)(?:st|nd|rd|th)$/, (m) => `कप ख़त्म हुआ · आप ${placeHi(Number(m[1]))} रहे`],
];
