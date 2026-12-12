import type { Dict, Pattern } from './types';

// Sadak Sprint: catalog, lobby options, table, pedals, podium, rules, How to play pictures, profile counters (Upright)

/** "2nd" as a place: दूसरा, and "on 2nd": दूसरे */
const ORD: Record<string, string> = { '1': 'पहला', '2': 'दूसरा', '3': 'तीसरा', '4': 'चौथा' };
const ORD_ON: Record<string, string> = { '1': 'पहले', '2': 'दूसरे', '3': 'तीसरे', '4': 'चौथे' };
const ord = (n: string) => ORD[n] ?? `${n}वाँ`;
const ordOn = (n: string) => ORD_ON[n] ?? `${n}वें`;

export const D: Dict = {
  'Sadak Sprint': 'सड़क स्प्रिंट',
  'Dodge, boost and race to the line': 'बचो, नाइट्रो लगाओ और लाइन तक दौड़ो',
  // lobby options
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
  'Race map': 'रेस का नक्शा',
  '🚧 Cone! Slowed down': '🚧 कोन! रफ़्तार घटी',
  '🕳️ Pothole! Slowed down': '🕳️ गड्ढा! रफ़्तार घटी',
  "🛢️ Oil! Can't steer": '🛢️ तेल! स्टीयरिंग नहीं चलेगा',
  'Get over the line!': 'लाइन पार करो!',
  "⏱ Time's up": '⏱ समय ख़त्म',
  '👀 Watching the race': '👀 रेस देख रहे हैं',
  'Get ready: tap left or right to switch lanes': 'तैयार हो जाओ: लेन बदलने के लिए बाएँ या दाएँ दबाओ',
  'Waiting for the others': 'बाकियों का इंतज़ार',
  '🌀 Spinning: no steering': '🌀 गाड़ी घूम रही है: स्टीयरिंग बंद',
  'Tap left or right to switch lanes · hold 💨 Nitro': 'लेन बदलने के लिए बाएँ या दाएँ दबाओ · 💨 नाइट्रो दबाए रखो',
  'Tap left or right to switch lanes': 'लेन बदलने के लिए बाएँ या दाएँ दबाओ',
  'hold 💨 Nitro': '💨 नाइट्रो दबाए रखो',
  // pedals
  'km/h': 'कि.मी./घं.',
  '💨 Nitro': '💨 नाइट्रो',
  'Hold for nitro': 'नाइट्रो के लिए दबाए रखो',
  'Empty: grab a can': 'ख़ाली: कोई कैन उठाओ',
  // podium
  '🏎️ Race recap': '🏎️ रेस का सार',
  '😇 Cleanest drive:': '😇 सबसे साफ़ ड्राइव:',
  'Cleanest drive': 'सबसे साफ़ ड्राइव',
  // How to play pictures
  'Hold Nitro to go faster': 'तेज़ी के लिए नाइट्रो दबाए रखो',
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
  '🏎️ 2 to 4 players race the same road at the same time. The host picks a Short, Normal or Long race and a Normal or Busy road.':
    '🏎️ 2 से 4 खिलाड़ी एक ही सड़क पर एक साथ रेस करते हैं। होस्ट छोटी, सामान्य या लंबी रेस और सामान्य या भीड़ वाली सड़क चुनता है।',
  '👻 Cars never crash into each other: the others show as see-through ghosts. The number on each car is its place right now, the same as on the race map.':
    '👻 गाड़ियाँ आपस में कभी नहीं टकरातीं: बाकी गाड़ियाँ पारदर्शी परछाईं जैसी दिखती हैं। हर गाड़ी पर लिखा नंबर उसकी अभी की जगह है, रेस के नक्शे पर भी वही नंबर।',
  '🛣️ The road bends left and right, but the car follows it by itself: you only pick a lane.':
    '🛣️ सड़क बाएँ-दाएँ मुड़ती है, पर गाड़ी मोड़ पर ख़ुद मुड़ जाती है: आपको बस लेन चुननी है।',
  '👆 Tap the left or right side of the road, or swipe, to move one lane. Arrow keys or A and D on a computer.':
    '👆 एक लेन खिसकने के लिए सड़क के बाएँ या दाएँ हिस्से को दबाओ, या उँगली सरकाओ। कंप्यूटर पर तीर वाले बटन या A और D।',
  '💨 Hold Nitro (or Space) to go faster. It burns fuel: a glowing can gives 40 more.':
    '💨 तेज़ी के लिए नाइट्रो (या Space) दबाए रखो। इसमें ईंधन जलता है: चमकता कैन 40 और देता है।',
  '🚧 Cones and 🕳️ potholes slow you down hard. 🛢️ Oil slows you and spins you: no steering for a second.':
    '🚧 कोन और 🕳️ गड्ढे रफ़्तार बहुत घटाते हैं। 🛢️ तेल रफ़्तार घटाता है और गाड़ी घुमा देता है: एक सेकंड तक स्टीयरिंग बंद।',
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
  [/^💨 Nitro can! \+(\d+)$/, '💨 नाइट्रो कैन! +$1'],
  [/^Sadak Sprint · ([\d.]+) km · Busy$/, 'सड़क स्प्रिंट · $1 कि.मी. · भीड़ वाली'],
  [/^Sadak Sprint · ([\d.]+) km$/, 'सड़क स्प्रिंट · $1 कि.मी.'],
  [/^([\d.]+) km$/, '$1 कि.मी.'],
  [/^(\d+) km\/h$/, '$1 कि.मी./घं.'],
  [/^Didn't finish \((\d+)%\)$/, 'पूरी नहीं की ($1%)'],
  [/^Didn't finish \((\d+)%\) · 💥 (\d+)$/, 'पूरी नहीं की ($1%) · 💥 $2'],
  [/^💥 (\d+) hits? · 💨 (\d+) cans?$/, '💥 $1 टक्कर · 💨 $2 कैन'],
  [/^💥 (\d+) hits?$/, '💥 $1 टक्कर'],
  [/^💨 (\d+) cans?$/, '💨 $1 कैन'],
];
