import type { Dict, Pattern } from './types';

// hawa: catalog, lobby options, table, rules, server lines (both apps)

const LAYER: Record<string, string> = { High: 'ऊँची', Mid: 'बीच', Low: 'नीची', high: 'ऊँची', mid: 'बीच की', low: 'नीची' };
const CHOICE: Record<string, string> = { Up: 'ऊपर', Hold: 'वहीं', Down: 'नीचे' };
const who = (n: string) => (n === 'You' ? 'आप' : n);
/** "Ravi, Asha and You" → "Ravi, Asha और आप" */
const names = (s: string) => s.split(/, | and /).map(who).join(', ').replace(/, ([^,]+)$/, ' और $1');
const pts = (n: string) => (n === '1' ? 'अंक' : 'अंकों');

export const D: Dict = {
  // catalog, ranks
  'Hawa Ka Rukh': 'हवा का रुख़',
  "Balloons can't steer. Pick the wind, win the villages": 'गुब्बारे मुड़ नहीं सकते। हवा चुनो, गाँव जीतो',
  'The most village points after the last round': 'आख़िरी राउंड के बाद गाँवों के सबसे ज़्यादा अंक',
  'How to play Hawa Ka Rukh': 'हवा का रुख़ कैसे खेलें',
  // table
  'Filling the balloons…': 'गुब्बारे भरे जा रहे हैं…',
  'It relaunches from home next round': 'अगले राउंड वह घर से फिर उड़ेगा',
  'Monsoon shift!': 'मानसून की करवट!',
  'The high wind now blows west': 'ऊँची हवा अब पश्चिम की ओर बहती है',
  '🌬️ Monsoon shift! The high wind now blows west': '🌬️ मानसून की करवट! ऊँची हवा अब पश्चिम की ओर बहती है',
  'Locked · the wind blows': 'लॉक हो गया · हवा चल रही है',
  'Monsoon shift: the high wind blows west now': 'मानसून की करवट: ऊँची हवा अब पश्चिम की ओर बहती है',
  'Pick Up, Hold or Down for each balloon, then lock in': 'हर गुब्बारे के लिए ऊपर, वहीं या नीचे चुनो, फिर लॉक करो',
  'Plan two rounds ahead: the layer you pick now decides where the next wind can take you': 'दो राउंड आगे सोचो: अभी चुनी परत तय करती है कि अगली हवा आपको कहाँ ले जा सकती है',
  'Low eddies circle the villages: park there to keep scoring': 'नीची भँवरें गाँवों के चारों ओर घूमती हैं: वहीं टिककर अंक बटोरते रहो',
  'Sit nearer than a rival to steal their village, or equally near to jam it': 'विरोधी से ज़्यादा पास रहो तो उसका गाँव छीनो, बराबर पास रहो तो उसे जाम करो',
  'Mid winds slide north and south: watch the edges': 'बीच की हवाएँ उत्तर-दक्षिण खिसकाती हैं: किनारों पर नज़र रखो',
  'Wind map': 'हवा का नक़्शा',
  'Example strip': 'उदाहरण पट्टी',
  'Whole strip': 'पूरी पट्टी',
  'Wind layer': 'हवा की परत',
  High: 'ऊँची',
  Mid: 'बीच',
  Low: 'नीची',
  'Last rounds': 'पिछले राउंड',
  'Final strip': 'आख़िरी पट्टी',
  '⇐ West': '⇐ पश्चिम',
  'Your balloons': 'आपके गुब्बारे',
  '⬆ Up': '⬆ ऊपर',
  '⏺ Hold': '⏺ वहीं',
  '⬇ Down': '⬇ नीचे',
  Relaunches: 'फिर उड़ेगा',
  'Blown off!': 'उड़ जाएगा!',
  'Final points': 'आख़िरी अंक',
  'Balloons drift together each round': 'हर राउंड सारे गुब्बारे एक साथ बहते हैं',
  'Your balloons leave the sky; your points stay': 'आपके गुब्बारे आसमान छोड़ देंगे; आपके अंक रहेंगे',
  'Their balloons leave the sky; their points stay': 'उनके गुब्बारे आसमान छोड़ देंगे; उनके अंक रहेंगे',
  Purple: 'बैंगनी',
  // rules
  '1 · Up, hold or down': '1 · ऊपर, वहीं या नीचे',
  'Gold marks: where each choice lands': 'सुनहरे निशान: हर चुनाव गुब्बारे को कहाँ ले जाएगा',
  '2 · The nearest balloon holds': '2 · सबसे पास का गुब्बारा गाँव लेता है',
  'A ring in its colour: those points are theirs': 'उसके रंग का घेरा: वे अंक उसके हैं',
  '3 · A tie jams': '3 · बराबरी से जाम',
  'Rivals equally near: a white ring, nobody scores': 'विरोधी बराबर पास: सफ़ेद घेरा, किसी को अंक नहीं',
  '4 · Off the edge': '4 · किनारे से बाहर',
  '✕: blown off the north or south edge': '✕: उत्तरी या दक्षिणी किनारे से उड़ गया',
  '🎈 The strip': '🎈 पट्टी',
  'A strip 8 rows high that wraps east to west (24 columns, 30 with five players). Each player owns one sector with the same winds and villages, so every seat starts equal.':
    '8 पंक्ति ऊँची पट्टी जो पूरब से पश्चिम घूमकर जुड़ी है (24 कॉलम, पाँच खिलाड़ियों में 30)। हर खिलाड़ी का एक हिस्सा है जिसमें वही हवाएँ और गाँव हैं, इसलिए हर सीट बराबर शुरू करती है।',
  'Each player flies 2 balloons (3 with two players).': 'हर खिलाड़ी 2 गुब्बारे उड़ाता है (दो खिलाड़ी हों तो 3)।',
  '🌬️ Three winds': '🌬️ तीन हवाएँ',
  'High: a fast jet blowing east. Mid: cross-winds that slide balloons north or south. Low: slow eddies that circle the villages.':
    'ऊँची: पूरब की ओर तेज़ धारा। बीच: तिरछी हवाएँ जो गुब्बारों को उत्तर या दक्षिण खिसकाती हैं। नीची: धीमी भँवरें जो गाँवों के चारों ओर घूमती हैं।',
  'From round 7 the high jet turns and blows west: the monsoon shift.': 'राउंड 7 से ऊँची धारा मुड़कर पश्चिम की ओर बहती है: मानसून की करवट।',
  '🤫 All at once': '🤫 सब एक साथ',
  'Balloons cannot steer. Each round pick Up, Hold or Down (Upar, Wahi, Neeche) for every balloon and lock in. When everyone has locked, or the clock runs out, every balloon changes layer and the wind of its new layer carries it.':
    'गुब्बारे मुड़ नहीं सकते। हर राउंड हर गुब्बारे के लिए ऊपर, वहीं या नीचे चुनो और लॉक करो। जब सब लॉक कर लें, या घड़ी ख़त्म हो, हर गुब्बारा परत बदलता है और नई परत की हवा उसे ले जाती है।',
  '🏘️ Villages': '🏘️ गाँव',
  'Every village within 2 cells of a balloon scores its value (1 to 3) each round for the player whose balloon is nearest.':
    'किसी गुब्बारे से 2 खानों के अंदर का हर गाँव हर राउंड अपनी क़ीमत (1 से 3) उस खिलाड़ी को देता है जिसका गुब्बारा सबसे पास है।',
  'Two rivals equally near jam it: nobody scores it.': 'दो विरोधी बराबर पास हों तो गाँव जाम: किसी को अंक नहीं।',
  '⚠️ The edges': '⚠️ किनारे',
  'A balloon blown off the north or south edge scores nothing that round, then relaunches at home on the middle layer.':
    'उत्तरी या दक्षिणी किनारे से उड़ा गुब्बारा उस राउंड कुछ नहीं कमाता, फिर घर से बीच की परत पर दोबारा उड़ता है।',
  '🏆 Winning': '🏆 जीत',
  '12 rounds. The most village points wins; equal points share the place.': '12 राउंड। गाँवों के सबसे ज़्यादा अंक जीतते हैं; बराबर अंक वाले स्थान बाँटते हैं।',
  '⏱️ Time': '⏱️ समय',
  '15 seconds a round. Choices you set count even if you forget to lock; with none, a simple choice is made for you.':
    'हर राउंड 15 सेकंड। लॉक करना भूल गए तो भी आपके चुने चुनाव गिने जाते हैं; कुछ न चुना हो तो आपके लिए एक सीधा चुनाव कर दिया जाता है।',
  '👆 Controls': '👆 कंट्रोल',
  'Tap a balloon (or its chip) to pick it, then Up, Hold or Down. Gold marks on the map always show where each choice lands; the number under each button is what you would score if rivals held.':
    'गुब्बारा (या उसका बटन) टैप करके चुनो, फिर ऊपर, वहीं या नीचे। नक़्शे पर सुनहरे निशान हमेशा दिखाते हैं कि हर चुनाव कहाँ ले जाएगा; हर बटन के नीचे का अंक बताता है कि विरोधी वहीं रहें तो आप कितना कमाओगे।',
  'Low, Mid, High show that layer’s winds. Then Lock in.': 'नीची, बीच, ऊँची उस परत की हवाएँ दिखाते हैं। फिर लॉक करो।',
  // server
  'Monsoon shift! The high wind now blows west 🌬️': 'मानसून की करवट! ऊँची हवा अब पश्चिम की ओर बहती है 🌬️',
  'Pick up, hold or down': 'ऊपर, वहीं या नीचे चुनो',
  'Pick one of your balloons': 'अपना कोई गुब्बारा चुनो',
  'Hawa Ka Rukh needs 2 to 5 players': 'हवा का रुख़ के लिए 2 से 5 खिलाड़ी चाहिए',
  'Already locked': 'पहले ही लॉक हो चुका',
  // 2v2
  Tie: 'बराबरी',
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  '🔵 Team blue wins': '🔵 नीली टीम जीती',
  '🟠 Team orange wins': '🟠 नारंगी टीम जीती',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
};

export const P: Pattern[] = [
  // the announcer
  [/^Game over\. (.+) share 1st with (\d+) points? 🤝$/, (m) => `गेम ख़त्म। ${names(m[1])} ${m[2]} ${pts(m[2])} के साथ पहले स्थान पर बराबर 🤝`],
  [/^Pick a choice for each of your (\d) balloons$/, 'अपने हर $1 गुब्बारे के लिए चुनाव करो'],
  // banners and toasts
  [/^(💨 )?Balloon (\d) blew off the edge$/, (m) => `${m[1] ?? ''}गुब्बारा ${m[2]} किनारे से उड़ गया`],
  [/^\+(\d+) from the villages$/, 'गाँवों से +$1'],
  // the status and the clock
  [/^Round (\d+) of (\d+): everyone steers in secret$/, 'राउंड $1/$2: सब छिपकर हवा चुन रहे हैं'],
  [/^Balloon (\d) relaunches from home\. Set the others, then lock in$/, 'गुब्बारा $1 घर से फिर उड़ेगा। बाकी चुनो, फिर लॉक करो'],
  [/^🎈 (\d+)-column strip · (\d+) rounds$/, '🎈 $1 कॉलम की पट्टी · $2 राउंड'],
  [/^🌬️ High wind turns west from round (\d+)$/, '🌬️ राउंड $1 से ऊँची हवा पश्चिम की ओर मुड़ती है'],
  [/^\+(\d+) last round$/, 'पिछले राउंड +$1'],
  [/^Hawa · (\d+)\/(\d+)$/, 'हवा · $1/$2'],
  // the log
  [/^Arrows: the (high|mid|low) wind · rings: who holds a village · gold marks: where your choices land$/, (m) => `तीर: ${LAYER[m[1]]} हवा · घेरे: गाँव किसका है · सुनहरे निशान: आपके चुनाव कहाँ ले जाएँगे`],
  [/^Round (\d+): ((?:[^·]+ \+\d+)(?: · [^·]+ \+\d+)*)$/, (m) => `राउंड ${m[1]}: ${m[2].split(' · ').map((x) => x.replace(/^You /, 'आप ')).join(' · ')}`],
  [/^(\d+) villages? jammed$/, '$1 गाँव जाम'],
  [/^Your balloon (\d) blew off the edge$/, 'आपका गुब्बारा $1 किनारे से उड़ गया'],
  [/^(.+)'s balloon (\d) blew off the edge$/, '$1 का गुब्बारा $2 किनारे से उड़ गया'],
  // the balloon chips and buttons
  [/^Balloon (\d)$/, 'गुब्बारा $1'],
  [/^B(\d) · relaunching$/, 'B$1 · फिर उड़ेगा'],
  [/^B(\d) · (High|Mid|Low) · (Up|Hold|Down)$/, (m) => `B${m[1]} · ${LAYER[m[2]]} · ${CHOICE[m[3]]}`],
  [/^(Up|Hold|Down) for balloon (\d)$/, (m) => `गुब्बारा ${m[2]}: ${CHOICE[m[1]]}`],
  // 2v2: the team lines and each player's own points
  [/^Game over\. (.+) win with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${names(m[1])} ${m[2]} ${pts(m[2])} के साथ जीते 🎉`],
  [/^Game over\. Both teams tie with (\d+) points? 🤝$/, (m) => `गेम ख़त्म। दोनों टीमें ${m[1]} ${pts(m[1])} के साथ बराबर 🤝`],
  [/^own (\d+)$/, 'अपने $1'],
];
