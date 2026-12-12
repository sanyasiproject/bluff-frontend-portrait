import type { Dict, Pattern } from './types';

// Sadak Sprint: catalog, lobby options (Normal / Super powers), table, power cans, pedals, podium, rules, How to play pictures, profile counters (Upright)

/** "2nd" as a place: दूसरा, and "on 2nd": दूसरे */
const ORD: Record<string, string> = { '1': 'पहला', '2': 'दूसरा', '3': 'तीसरा', '4': 'चौथा' };
const ORD_ON: Record<string, string> = { '1': 'पहले', '2': 'दूसरे', '3': 'तीसरे', '4': 'चौथे' };
const ord = (n: string) => ORD[n] ?? `${n}वाँ`;
const ordOn = (n: string) => ORD_ON[n] ?? `${n}वें`;

export const D: Dict = {
  'Sadak Sprint': 'सड़क स्प्रिंट',
  'Dodge, boost and race to the line': 'बचो, नाइट्रो लगाओ और लाइन तक दौड़ो',
  'Three lanes, one finish line. Dodge and race': 'तीन लेन, एक फ़िनिश लाइन। बचो और दौड़ो',
  // lobby options
  'Super powers': 'सुपर पावर',
  'Just dodge: no cans, no Nitro': 'बस बचते चलो: न कैन, न नाइट्रो',
  'Cans give Shield, Jump, Turbo or Nitro': 'कैन से मिलते हैं शील्ड, जंप, टर्बो या नाइट्रो',
  Short: 'छोटी',
  Long: 'लंबी',
  'About 45 seconds': 'लगभग 45 सेकंड',
  'About a minute': 'लगभग एक मिनट',
  'About 90 seconds': 'लगभग 90 सेकंड',
  Road: 'सड़क',
  Busy: 'भीड़ वाली',
  'More cones, oil and potholes': 'ज़्यादा कोन, तेल और गड्ढे',
  // table
  'Clearing the road…': 'सड़क साफ़ हो रही है…',
  'The road': 'सड़क',
  Standings: 'रेस की स्थिति',
  Powers: 'पावर',
  'Race path': 'रेस का रास्ता',
  'Tap left or right to switch lanes · hold ⏩ Gas': 'लेन बदलने के लिए बाएँ या दाएँ दबाओ · ⏩ गैस दबाए रखो',
  'hold ⏩ Gas': '⏩ गैस दबाए रखो',
  '🚧 Cone! Slowed down': '🚧 कोन! रफ़्तार घटी',
  '🕳️ Pothole! Slowed down': '🕳️ गड्ढा! रफ़्तार घटी',
  "🛢️ Oil! Can't steer": '🛢️ तेल! स्टीयरिंग नहीं चलेगा',
  'Get over the line!': 'लाइन पार करो!',
  "⏱ Time's up": '⏱ समय ख़त्म',
  '👀 Watching the race': '👀 रेस देख रहे हैं',
  'Get ready: tap left or right to switch lanes': 'तैयार हो जाओ: लेन बदलने के लिए बाएँ या दाएँ दबाओ',
  'Waiting for the others': 'बाकियों का इंतज़ार',
  '🌀 Spinning: no steering': '🌀 गाड़ी घूम रही है: स्टीयरिंग बंद',
  'Tap left or right to switch lanes': 'लेन बदलने के लिए बाएँ या दाएँ दबाओ',
  '🛡️ Shield on: your next hit is blocked': '🛡️ शील्ड चालू: अगली टक्कर का असर नहीं होगा',
  // power cans: the pops over my car (taken, used) and the line while one waits on the Power button
  '⛽ Nitro!': '⛽ नाइट्रो!',
  '🛡️ Shield ready': '🛡️ शील्ड तैयार',
  '🦘 Jump ready': '🦘 जंप तैयार',
  '🚀 Turbo ready': '🚀 टर्बो तैयार',
  '🛡️ Shield on!': '🛡️ शील्ड चालू!',
  '🦘 Jump!': '🦘 जंप!',
  '🚀 Turbo!': '🚀 टर्बो!',
  '🛡️ Blocked!': '🛡️ बच गए!',
  '🛡️ Shield ready: tap Power to use it': '🛡️ शील्ड तैयार: इस्तेमाल के लिए पावर बटन दबाओ',
  '🦘 Jump ready: tap Power to use it': '🦘 जंप तैयार: इस्तेमाल के लिए पावर बटन दबाओ',
  '🚀 Turbo ready: tap Power to use it': '🚀 टर्बो तैयार: इस्तेमाल के लिए पावर बटन दबाओ',
  // the bottom bar: Power (its kept power's name, or none), Nitro, Gas
  Shield: 'शील्ड',
  Jump: 'जंप',
  Turbo: 'टर्बो',
  'No power': 'पावर नहीं',
  'No power yet': 'अभी कोई पावर नहीं',
  'Use Shield': 'शील्ड इस्तेमाल करो',
  'Use Jump': 'जंप इस्तेमाल करो',
  'Use Turbo': 'टर्बो इस्तेमाल करो',
  '⏩ Gas': '⏩ गैस',
  'Hold to speed up': 'तेज़ी के लिए दबाए रखो',
  'Hold for gas': 'गैस के लिए दबाए रखो',
  // pedals
  'km/h': 'कि.मी./घं.',
  '💨 Nitro': '💨 नाइट्रो',
  'Hold for nitro': 'नाइट्रो के लिए दबाए रखो',
  // podium
  '🏎️ Race recap': '🏎️ रेस का सार',
  '😇 Cleanest drive:': '😇 सबसे साफ़ ड्राइव:',
  'Cleanest drive': 'सबसे साफ़ ड्राइव',
  // How to play pictures
  'Hold Gas to go faster': 'तेज़ी के लिए गैस दबाए रखो',
  'Super powers: take a can, tap Power': 'सुपर पावर: कैन लो, पावर बटन दबाओ',
  'Cones, potholes and oil slow you down': 'कोन, गड्ढे और तेल रफ़्तार घटाते हैं',
  'First over the line wins': 'जो पहले लाइन पार करे, वो जीते',
  // profile counters
  cans: 'कैन',
  // server lines
  'Go! 🏎️': 'चलो! 🏎️',
  "Time's up! The rest are placed by distance": 'समय ख़त्म! बाकी जितनी दूर पहुँचे, उस हिसाब से',
  'Sadak Sprint needs 2 to 4 players': 'सड़क स्प्रिंट के लिए 2 से 4 खिलाड़ी चाहिए',
  'The race is over': 'रेस ख़त्म हो गई',
  "You've already finished": 'आप पहले ही पहुँच चुके हो',
  "You're not in this race": 'आप इस रेस में नहीं हो',
  // rules sheet
  '🏎️ 2 to 4 players race the same straight road at the same time. The host picks the race (Normal or Super powers), its length and a Normal or Busy road.':
    '🏎️ 2 से 4 खिलाड़ी एक ही सीधी सड़क पर एक साथ रेस करते हैं। होस्ट रेस (सामान्य या सुपर पावर), उसकी लंबाई और सामान्य या भीड़ वाली सड़क चुनता है।',
  '👻 Cars never crash into each other: the others show as see-through ghosts. The number on each car is its place right now, the same as on the race path above the road and in the small list in the corner.':
    '👻 गाड़ियाँ आपस में कभी नहीं टकरातीं: बाकी गाड़ियाँ पारदर्शी परछाईं जैसी दिखती हैं। हर गाड़ी पर लिखा नंबर उसकी अभी की जगह है, सड़क के ऊपर रेस के रास्ते पर और कोने की छोटी सूची में भी वही नंबर।',
  '👆 Tap the left or right side of the road, or swipe, to move one lane. Arrow keys ← → or A and D on a computer.':
    '👆 एक लेन खिसकने के लिए सड़क के बाएँ या दाएँ हिस्से को दबाओ, या उँगली सरकाओ। कंप्यूटर पर ← → तीर वाले बटन या A और D।',
  '⏩ Your car drives at 115 km/h by itself. Hold Gas (or ↑ / W) and it keeps speeding up, to 173 km/h; let go and it slows back.':
    '⏩ गाड़ी अपने आप 115 कि.मी./घं. पर चलती है। गैस (या ↑ / W) दबाए रखो तो रफ़्तार बढ़ती जाती है, 173 कि.मी./घं. तक; छोड़ो तो वापस धीमी हो जाती है।',
  '🚧 Cones and 🕳️ potholes slow you down hard. 🛢️ Oil slows you and spins you: no steering, Gas or Nitro for a second.':
    '🚧 कोन और 🕳️ गड्ढे रफ़्तार बहुत घटाते हैं। 🛢️ तेल रफ़्तार घटाता है और गाड़ी घुमा देता है: एक सेकंड तक न स्टीयरिंग, न गैस, न नाइट्रो।',
  '🛣️ Normal race: just dodge and use your Gas. No cans and no Nitro.': '🛣️ सामान्य रेस: बस बचते चलो और गैस लगाओ। न कैन, न नाइट्रो।',
  '⚡ Super powers race: drive over a can to take it.': '⚡ सुपर पावर रेस: कैन लेने के लिए उसके ऊपर से गाड़ी निकालो।',
  '⛽ A Nitro can fills your tank by 40 at once. Hold 💨 Nitro (or Space) for 202 km/h while the fuel lasts.':
    '⛽ नाइट्रो कैन टैंक में तुरंत 40 भरता है। जब तक ईंधन है, 💨 नाइट्रो (या Space) दबाए रखो तो 202 कि.मी./घं.।',
  '🛡️ 🦘 🚀 Shield, Jump and Turbo wait on the Power button: tap it (or E) when you need it. You keep one at a time; a new can replaces it.':
    '🛡️ 🦘 🚀 शील्ड, जंप और टर्बो पावर बटन पर रुके रहते हैं: ज़रूरत हो तब उसे (या E) दबाओ। एक बार में एक ही रहता है; नया कैन पुराने की जगह ले लेता है।',
  '🛡️ Shield: for 4 seconds your next cone, pothole or oil does nothing. 🦘 Jump: 1 second in the air, over everything. 🚀 Turbo: 202 km/h for 2 seconds, no fuel needed.':
    '🛡️ शील्ड: 4 सेकंड तक अगला कोन, गड्ढा या तेल कुछ नहीं बिगाड़ेगा। 🦘 जंप: 1 सेकंड हवा में, सबके ऊपर से। 🚀 टर्बो: 2 सेकंड तक 202 कि.मी./घं., ईंधन की ज़रूरत नहीं।',
  '🏁 First over the line wins. Once someone finishes, the rest have 15 seconds; then whoever got furthest places higher.':
    '🏁 जो पहले लाइन पार करे, वो जीते। किसी के पहुँचते ही बाकियों के पास 15 सेकंड होते हैं; फिर जो जितना आगे पहुँचा, उतना ऊपर।',
};

export const P: Pattern[] = [
  // the server's finish line: "Ravi finishes 2nd! 🏁 (41.2 s)" (a line per place so the name keeps the app's आप)
  [/^(.+) finishes 1st! 🏁 \(([\d.]+) s\)$/, '$1 पहले नंबर पर पहुँचे! 🏁 ($2 सेकंड)'],
  [/^(.+) finishes 2nd! 🏁 \(([\d.]+) s\)$/, '$1 दूसरे नंबर पर पहुँचे! 🏁 ($2 सेकंड)'],
  [/^(.+) finishes 3rd! 🏁 \(([\d.]+) s\)$/, '$1 तीसरे नंबर पर पहुँचे! 🏁 ($2 सेकंड)'],
  [/^(.+) finishes 4th! 🏁 \(([\d.]+) s\)$/, '$1 चौथे नंबर पर पहुँचे! 🏁 ($2 सेकंड)'],
  [/^🏁 Finished (\d+)(?:st|nd|rd|th) · ([\d.]+) s$/, (m) => `🏁 ${ordOn(m[1])} नंबर पर पहुँचे · ${m[2]} सेकंड`],
  [/^🏁 Finished · ([\d.]+) s$/, '🏁 पहुँच गए · $1 सेकंड'],
  [/^🏁 Finished (\d+)(?:st|nd|rd|th)$/, (m) => `🏁 ${ordOn(m[1])} नंबर पर पहुँचे`],
  [/^🏁 (\d+)(?:st|nd|rd|th)$/, (m) => `🏁 ${ord(m[1])}`],
  [/^🏁 ([\d.]+) s$/, '🏁 $1 सेकंड'],
  [/^([\d.]+) s$/, '$1 सेकंड'],
  [/^Race ends in (\d+)$/, 'रेस ख़त्म होने में $1'],
  [/^⛽ Nitro tank \+(\d+)$/, '⛽ नाइट्रो टैंक +$1'],
  [/^Sadak Sprint · ([\d.]+) km( · Busy)?( · ⚡ Powers)?$/, (m) => `सड़क स्प्रिंट · ${m[1]} कि.मी.${m[2] ? ' · भीड़ वाली' : ''}${m[3] ? ' · ⚡ पावर' : ''}`],
  [/^([\d.]+) km$/, '$1 कि.मी.'],
  [/^(\d+) km\/h$/, '$1 कि.मी./घं.'],
  [/^Didn't finish \((\d+)%\)$/, 'पूरी नहीं की ($1%)'],
  [/^Didn't finish \((\d+)%\) · 💥 (\d+)$/, 'पूरी नहीं की ($1%) · 💥 $2'],
  [/^💥 (\d+) hits? · ⚡ (\d+) cans?$/, '💥 $1 टक्कर · ⚡ $2 कैन'],
  [/^💥 (\d+) hits?$/, '💥 $1 टक्कर'],
  [/^💨 (\d+) cans?$/, '💨 $1 कैन'],
];
