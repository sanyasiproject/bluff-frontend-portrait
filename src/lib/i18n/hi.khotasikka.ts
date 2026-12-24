import type { Dict, Pattern, Tr } from './types';

// khotasikka: catalog, lobby options, table, rules, server lines (both apps)

const DIR: Record<string, string> = { heavy: 'भारी', light: 'हल्का' };
const PAN: Record<string, string> = { A: 'A', B: 'B', C: 'C' };
const who = (n: string) => (n === 'You' ? 'आप' : n);
/** "Asha, Ravi and Priya" -> "Asha, Ravi और Priya" */
const and = (s: string) => s.replace(/ and /g, ' और ').replace(/\bYou\b/g, 'आप');
const pans = (s: string) => and(s);
const read = (s: string, tr: Tr): string => {
  const m = /^(left|right) pan down (\d+)$/i.exec(s);
  if (m) return `${m[1].toLowerCase() === 'left' ? 'बायाँ' : 'दायाँ'} पलड़ा ${m[2]} खाँचे नीचे`;
  if (/^(level|balanced)$/i.test(s)) return 'बराबर';
  if (/^all three (level|balanced)$/i.test(s)) return 'तीनों बराबर';
  const h = /^(heaviest|middle): pans? (.+)$/i.exec(s);
  if (h) return `${h[1].toLowerCase() === 'heaviest' ? 'सबसे भारी' : 'बीच वाला'}: पलड़ा ${pans(h[2])}`;
  return tr(s);
};
const part = (p: string, tr: Tr): string => {
  const own = /^(.+)'s fake$/.exec(p);
  if (own) return `${who(own[1])} का खोटा सिक्का`;
  const on = /^on pan ([ABC])$/.exec(p);
  if (on) return `पलड़े ${PAN[on[1]]} पर`;
  return DIR[p] ?? tr(p);
};

export const D: Dict = {
  'Khota Sikka': 'खोटा सिक्का',
  'Everyone forges one coin. One balance weighs them all': 'हर कोई एक सिक्का खोटा बनाता है। एक ही तराज़ू सबको तौलता है',
  Expert: 'एक्सपर्ट',
  Jugaad: 'जुगाड़',
  'Each forger may flip their coin once': 'हर कोई अपना खोटा सिक्का एक बार उलट सकता है',
  'Three pans': 'तीन पलड़े',
  'Two weighings that name the heaviest or middle pan': 'दो तौल जो सबसे भारी या बीच वाला पलड़ा बताती हैं',
  // table
  'Polishing the balance…': 'तराज़ू चमकाया जा रहा है…',
  'Pans empty': 'पलड़े ख़ाली',
  Balanced: 'बराबर',
  'All three balanced': 'तीनों बराबर',
  'Claim a fake': 'खोटे सिक्के का दावा',
  'Ready to weigh': 'तौलने को तैयार',
  'Put coins on both pans': 'दोनों पलड़ों पर सिक्के रखो',
  'Put coins on all three pans': 'तीनों पलड़ों पर सिक्के रखो',
  'Every pan needs the same number of coins': 'हर पलड़े पर बराबर सिक्के चाहिए',
  'Which pan is heaviest?': 'कौन-सा पलड़ा सबसे भारी?',
  'Which pan is in the middle?': 'कौन-सा पलड़ा बीच में?',
  Heavy: 'भारी',
  '▼ Light': '▼ हल्का',
  'Two pans': 'दो पलड़े',
  'Heaviest?': 'सबसे भारी?',
  'Middle?': 'बीच वाला?',
  'Jugaad used': 'जुगाड़ हो चुका',
  'Jugaad armed': 'जुगाड़ तैयार',
  'Arm Jugaad': 'जुगाड़ लगाओ',
  'Flips your fake on the next weighing it is on': 'अगली तौल में जिसमें आपका खोटा सिक्का हो, उसे उलट देता है',
  Notes: 'नोट्स',
  'Tap coins to mark': 'निशान लगाने के लिए सिक्के छुओ',
  'Lock in claim': 'दावा पक्का करो',
  'Pick a coin': 'एक सिक्का चुनो',
  Weigh: 'तौलो',
  'Clear pans': 'पलड़े ख़ाली करो',
  'No claims last window': 'पिछली बार कोई दावा नहीं',
  'Last claims': 'पिछले दावे',
  'Weighings so far': 'अब तक की तौल',
  'No weighings yet': 'अभी कोई तौल नहीं',
  'Jugaad flipped this weighing': 'इस तौल में जुगाड़ ने सिक्का उलटा',
  'Your fake was caught': 'आपका खोटा सिक्का पकड़ा गया',
  'Everyone is forging a coin': 'सब एक सिक्का खोटा बना रहे हैं',
  Forged: 'बन गया',
  'waiting for the others': 'बाक़ियों का इंतज़ार',
  'Forge one of your coins: pick it, then heavy or light': 'अपना एक सिक्का खोटा बनाओ: उसे चुनो, फिर भारी या हल्का',
  'Your weighing: load all three pans, then weigh': 'आपकी तौल: तीनों पलड़े भरो, फिर तौलो',
  'Your weighing: equal coins on each pan, then Weigh': 'आपकी तौल: हर पलड़े पर बराबर सिक्के, फिर तौलो',
  'Claim window: everyone may name a fake': 'दावे का समय: कोई भी खोटा सिक्का बता सकता है',
  'You passed this time': 'इस बार आपने पास किया',
  'Claim window: name a fake or pass': 'दावे का समय: खोटा सिक्का बताओ या पास करो',
  'Tap one of your ringed coins': 'घेरे वाले अपने सिक्कों में से एक छुओ',
  'Tap a coin you think is fake': 'जो सिक्का खोटा लगे उसे छुओ',
  'Coins: tap to mark your notes': 'सिक्के: अपने नोट्स के निशान लगाने के लिए छुओ',
  'Example tray': 'उदाहरण ट्रे',
  'Example claim': 'उदाहरण दावा',
  Pans: 'पलड़े',
  Weighing: 'तौल रहे हैं',
  'Weigh!': 'तौलो!',
  'Fake caught': 'खोटा पकड़ा गया',
  'Your weighing': 'आपकी तौल',
  'Load the pans, then weigh': 'पलड़े भरो, फिर तौलो',
  'Weigh coins that split the others’ guesses into even groups': 'ऐसे सिक्के तौलो जो बाक़ियों के अंदाज़ों को बराबर हिस्सों में बाँटें',
  'Your own dealt coins are genuine: use them as known good coins': 'आपको मिले सिक्के असली हैं: उन्हें पक्के असली सिक्कों की तरह इस्तेमाल करो',
  'Claim only when one coin is clearly the fake: a wrong claim costs 1': 'दावा तभी करो जब कोई सिक्का साफ़ खोटा लगे: ग़लत दावे पर 1 अंक कटता है',
  'A fake never caught pays its forger 4 at the end': 'जो खोटा सिक्का कभी न पकड़ा जाए, आख़िर में उसके मालिक को 4 अंक देता है',
  'Your fake stays in the coins but you score no more': 'आपका खोटा सिक्का खेल में रहेगा, पर अब आपको अंक नहीं मिलेंगे',
  'Their fake stays in the coins but they score no more': 'उनका खोटा सिक्का खेल में रहेगा, पर अब उन्हें अंक नहीं मिलेंगे',
  'fakes stay secret till the end': 'खोटे सिक्के आख़िर तक छुपे रहते हैं',
  'never caught': 'कभी नहीं पकड़ा गया',
};

// rules
Object.assign(D, {
  "Everyone forges one coin. One brass balance weighs them all. Catch the others' fakes and keep yours hidden.": 'हर कोई एक सिक्का खोटा बनाता है। पीतल का एक ही तराज़ू सबको तौलता है। दूसरों के खोटे सिक्के पकड़ो और अपना छुपाए रखो।',
  'Forge one coin': 'एक सिक्का खोटा बनाओ',
  'Three secret coins are yours. Make one heavy or light': 'तीन गुप्त सिक्के आपके हैं। एक को भारी या हल्का बनाओ',
  'One notch toward each heavy fake, away from each light one': 'हर भारी खोटे की तरफ़ एक खाँचा, हर हल्के से दूर',
  'Right +3 (+2 each if shared), wrong −1': 'सही +3 (साझा हो तो सबको +2), ग़लत −1',
  'Three pans (expert)': 'तीन पलड़े (एक्सपर्ट)',
  'Ask which pan is heaviest, or in the middle': 'पूछो कौन-सा पलड़ा सबसे भारी है, या बीच में',
  'Deal and forge': 'बँटवारा और खोटा सिक्का',
  'Each player gets 3 secret coin numbers: 12 coins with 2 or 3 players, 15 with 4 or 5. Pick one of yours and forge it heavy or light. Nobody else knows which.': 'हर खिलाड़ी को 3 गुप्त सिक्का नंबर मिलते हैं: 2 या 3 खिलाड़ियों में 12 सिक्के, 4 या 5 में 15। अपना एक सिक्का चुनो और उसे भारी या हल्का खोटा बनाओ। किसी और को पता नहीं कौन-सा।',
  'Weigh on your turn': 'अपनी बारी पर तौलो',
  'Put 1 to 4 coins on each pan, the same number on both, and weigh. The needle tips one notch toward each heavy fake and one notch away from each light one, so two fakes can cancel out. Everyone sees the reading.': 'हर पलड़े पर 1 से 4 सिक्के रखो, दोनों पर बराबर, और तौलो। सुई हर भारी खोटे की तरफ़ एक खाँचा और हर हल्के से एक खाँचा दूर झुकती है, इसलिए दो खोटे एक-दूसरे को काट सकते हैं। रीडिंग सब देखते हैं।',
  'Claim window': 'दावे का समय',
  'After every weighing everyone has 8 seconds to name one coin heavy or light, or pass. Right: +3, or +2 each if several are right. Wrong: −1. A caught coin turns face up and stays off the pans.': 'हर तौल के बाद सबके पास 8 सेकंड होते हैं एक सिक्के को भारी या हल्का बताने के, या पास करने के। सही: +3, या कई सही हों तो सबको +2। ग़लत: −1। पकड़ा गया सिक्का खुल जाता है और पलड़ों से बाहर रहता है।',
  'The end': 'खेल का अंत',
  'Weighings each: 4 with 2 players, 3 with 3 or 4, 2 with 5. The game ends when they run out or every fake is caught. Each fake never caught pays its forger +4. Most points wins; equal points share a place.': 'हर खिलाड़ी की तौल: 2 खिलाड़ियों में 4, 3 या 4 में 3, 5 में 2। तौल ख़त्म होने पर या हर खोटा सिक्का पकड़े जाने पर खेल ख़त्म। जो खोटा सिक्का कभी न पकड़ा जाए, उसके मालिक को +4। सबसे ज़्यादा अंक वाला जीतता है; बराबर अंक वाले एक ही जगह बाँटते हैं।',
  'Your own dealt coins are genuine, except your fake: use them as known good coins.': 'आपको मिले सिक्के असली हैं, आपके खोटे को छोड़कर: उन्हें पक्के असली सिक्कों की तरह इस्तेमाल करो।',
  'Leaving your fake off every weighing tells the others it sits among the coins left off.': 'अपना खोटा सिक्का हर तौल से बाहर रखोगे तो बाक़ी समझ जाएँगे कि वो बाहर रखे सिक्कों में है।',
  'Tap 📓 Notes to mark coins in your own private notebook.': 'अपनी निजी कॉपी में सिक्कों पर निशान लगाने के लिए 📓 नोट्स छुओ।',
  'Jugaad (on at this table)': 'जुगाड़ (इस टेबल पर चालू)',
  'Jugaad (expert option)': 'जुगाड़ (एक्सपर्ट विकल्प)',
  'Arm your Jugaad once: the next weighing your fake is on reads it the other way. Nobody sees it until the end, and claims are still judged on the true weight.': 'अपना जुगाड़ एक बार लगाओ: अगली तौल में जिसमें आपका खोटा सिक्का हो, वो उल्टा पढ़ा जाता है। खेल ख़त्म होने तक कोई नहीं देखता, और दावे फिर भी असली वज़न से जाँचे जाते हैं।',
  'Three pans (on at this table)': 'तीन पलड़े (इस टेबल पर चालू)',
  'Three pans (expert option)': 'तीन पलड़े (एक्सपर्ट विकल्प)',
  'Twice a game, instead of two pans, load three equal pans and ask which is heaviest or which is in the middle. It uses one of your weighings. Pans that weigh the same are named together; all three equal shows level.': 'एक खेल में दो बार, दो पलड़ों की जगह तीन बराबर पलड़े भरो और पूछो कौन सबसे भारी है या कौन बीच में। इसमें आपकी एक तौल लगती है। एक जितने वज़न वाले पलड़े साथ बताए जाते हैं; तीनों बराबर हों तो बराबर दिखता है।',
  // server lines and errors
  'Every coin is forged': 'हर किसी का खोटा सिक्का बन गया',
  'No such coin': 'ऐसा कोई सिक्का नहीं',
  'Pick heavy or light': 'भारी या हल्का चुनो',
  "That's not your coin": 'ये आपका सिक्का नहीं',
  'Coins are already forged': 'खोटे सिक्के पहले ही बन चुके',
  'Claims open after a weighing': 'दावे तौल के बाद खुलते हैं',
  "You can't claim your own fake": 'अपने ही खोटे सिक्के का दावा नहीं कर सकते',
  'That coin is already caught': 'ये सिक्का पहले ही पकड़ा जा चुका',
  'Jugaad is off at this table': 'इस टेबल पर जुगाड़ बंद है',
  'Your Jugaad is used up': 'आपका जुगाड़ हो चुका',
  'Your coin is caught: nothing to flip': 'आपका सिक्का पकड़ा गया: उलटने को कुछ नहीं',
  'Forge your coin first': 'पहले अपना खोटा सिक्का बनाओ',
  'Claims first': 'पहले दावे',
  'No weighings left': 'कोई तौल नहीं बची',
  'Put 1 to 4 coins on each pan': 'हर पलड़े पर 1 से 4 सिक्के रखो',
  'A coin can go on one pan only': 'एक सिक्का एक ही पलड़े पर जा सकता है',
  'Caught coins stay off the pans': 'पकड़े गए सिक्के पलड़ों से बाहर रहते हैं',
  'Three pans is an expert option': 'तीन पलड़े एक्सपर्ट विकल्प है',
  'No three-pan weighings left': 'तीन पलड़ों वाली कोई तौल नहीं बची',
  'Load all three pans': 'तीनों पलड़े भरो',
  'Ask for the heaviest or the middle pan': 'सबसे भारी या बीच वाला पलड़ा पूछो',
  'Khota Sikka needs 2 to 5 players': 'खोटा सिक्का के लिए 2 से 5 खिलाड़ी चाहिए',
  'Khota Sikka is for 2 to 5 players': 'खोटा सिक्का 2 से 5 खिलाड़ियों के लिए है',
  // 2v2
  team: 'टीम',
  "Your partner's fake was caught": 'आपके साथी का खोटा सिक्का पकड़ा गया',
  "That's your partner's coin": 'यह आपके साथी का सिक्का है',
  armed: 'तैयार',
  used: 'हो चुका',
} satisfies Dict);

export const P: Pattern[] = [
  // announcer
  [/^(.+) weighed (\d[\d ]*) against (\d[\d ]*): (.+)$/, (m, tr) => `${who(m[1])} ने ${m[2]} को ${m[3]} से तौला: ${read(m[4], tr)}`],
  [/^(.+) weighed three pans (.+?): (.+)$/, (m, tr) => `${who(m[1])} ने तीन पलड़े तौले ${m[2]}: ${read(m[3], tr)}`],
  [/^([^.]+) weighs first$/, (m) => `पहले ${who(m[1])} तौलेंगे`],
  [/^([^.]+) caught coin (\d+) \((heavy|light)\): \+(\d+)( each)?$/, (m) => `${and(m[1])} ने सिक्का ${m[2]} (${DIR[m[3]]}) पकड़ा: +${m[4]}${m[5] ? ' हर एक को' : ''}`],
  [/^([^.]+) was wrong about coin (\d+) \((heavy|light)\): −(\d+)$/, (m) => `${who(m[1])} सिक्का ${m[2]} (${DIR[m[3]]}) के बारे में ग़लत: −${m[4]}`],
  [/^Game over\. (.+) wins with (-?\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${who(m[1])} ${m[2]} अंकों के साथ जीते 🎉`],
  [/^Game over\. (.+) share first with (-?\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${and(m[1])} ${m[2]} अंकों के साथ बराबर पहले नंबर पर 🎉`],
  // balance and book
  [/^(Left|Right) pan down (\d+)$/, (m, tr) => read(m[0], tr)],
  [/^(Heaviest|Middle): pans? (.+)$/, (m, tr) => read(m[0], tr)],
  [/^Three pans, (\d+) left$/, 'तीन पलड़े, $1 बाकी'],
  [/^(\d+) seconds left$/, '$1 सेकंड बाकी'],
  [/^([✓✗]) coin (\d+) (heavy|light) ([+−]\d+)$/, (m) => `${m[1]} सिक्का ${m[2]} ${DIR[m[3]]} ${m[4]}`],
  [/^You caught coin (\d+)! \+(\d+)$/, 'आपने सिक्का $1 पकड़ा! +$2'],
  [/^Wrong about coin (\d+): −(\d+)$/, 'सिक्का $1 के बारे में ग़लत: −$2'],
  [/^Coin (\d+)(?:, (.+))?$/, (m, tr) => `सिक्का ${m[1]}${m[2] ? `, ${m[2].split(', ').map((p) => (p === 'your fake' ? 'आपका खोटा सिक्का' : p === 'dealt to you' ? 'आपको मिला' : p === 'on the left pan' ? 'बाएँ पलड़े पर' : p === 'on the right pan' ? 'दाएँ पलड़े पर' : part(p, tr))).join(', ')}` : ''}`],
  [/^Forged coin (\d+) (heavy|light)$/, (m) => `सिक्का ${m[1]} ${DIR[m[2]]} खोटा बना`],
  [/^(.+) is loading the pans$/, (m) => `${who(m[1])} पलड़े भर रहे हैं`],
  [/^Claim locked: coin (\d+) (heavy|light)$/, (m) => `दावा पक्का: सिक्का ${m[1]} ${DIR[m[2]]}`],
  [/^Forge coin (\d+) (heavy|light)$/, (m) => `सिक्का ${m[1]} ${DIR[m[2]]} खोटा बनाओ`],
  [/^Claim coin (\d+) (heavy|light)$/, (m) => `दावा: सिक्का ${m[1]} ${DIR[m[2]]}`],
  [/^coin (\d+) (heavy|light)$/, (m) => `सिक्का ${m[1]} ${DIR[m[2]]}`],
  [/^([LR]) (\d+)$/, (m) => `${m[1] === 'L' ? 'बायाँ' : 'दायाँ'} ${m[2]}`],
  [/^([LRABC]) (\d+) \(4 a pan at most\)$/, (m) => `${m[1] === 'L' ? 'बायाँ' : m[1] === 'R' ? 'दायाँ' : m[1]} ${m[2]} (एक पलड़े पर ज़्यादा से ज़्यादा 4)`],
  [/^(.+): ((?:Left|Right) pan down \d+|Balanced|All three balanced|(?:Heaviest|Middle): pans? .+)$/, (m, tr) => `${who(m[1])}: ${read(m[2], tr)}`],
  [/^Your fake: coin (\d+), (heavy|light)( \(caught\))?$/, (m) => `आपका खोटा सिक्का: ${m[1]}, ${DIR[m[2]]}${m[3] ? ' (पकड़ा गया)' : ''}`],
  [/^Your coins: (.+)$/, 'आपके सिक्के: $1'],
  [/^(\d+) coins, (\d+) fakes$/, '$1 सिक्के, $2 खोटे'],
  [/^(\d+) weighings so far$/, 'अब तक $1 तौल'],
  [/^Your weighings left: (\d+)$/, 'आपकी बाकी तौल: $1'],
  [/^(\d+) left$/, '$1 बाकी'],
  [/^(\d+) weighings$/, '$1 तौल'],
  [/^(\d+) of (\d+) fakes caught$/, '$2 में से $1 खोटे पकड़े गए'],
  [/^(-?\d+) points?$/, '$1 अंक'],
  // 2v2: my partner's fake, each player's own points
  [/^(.+)'s fake: coin (\d+), (heavy|light)( \(caught\))?$/, (m) => `${who(m[1])} का खोटा सिक्का: ${m[2]}, ${DIR[m[3]]}${m[4] ? ' (पकड़ा गया)' : ''}`],
  [/^own (-?\d+)$/, 'अपने $1'],
  [/^own (-?\d+) points?$/, 'अपने $1 अंक'],
];
