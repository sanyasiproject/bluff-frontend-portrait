import type { Dict, Pattern, Tr } from './types';

// open cups (an evening friends drop into), start and meeting times, friends' cups on Home, and the prize for playing to the end
export const D: Dict = {
  // the format
  'Open cup': 'ओपन कप',
  'Open Cup': 'ओपन कप',
  'Open the cup': 'कप खोलें',
  'Open table': 'ओपन टेबल',
  'Open all evening': 'पूरी शाम खुला',
  'Join any time, play whoever is free': 'कभी भी जुड़ें, जो ख़ाली हो उससे खेलें',
  'Join any time': 'कभी भी जुड़ें',
  'Friends join any time': 'दोस्त कभी भी जुड़ें',
  'Friends join any time and play whoever is free': 'दोस्त कभी भी आएँ और जो ख़ाली हो उससे खेलें',
  'It stays open all evening: join any time': 'यह पूरी शाम खुला रहता है: कभी भी जुड़ें',
  'Tap Play now to play whoever is free': 'जो ख़ाली हो उससे खेलने के लिए "अभी खेलें" दबाएँ',
  'Tap Play now and sit with whoever is free': '"अभी खेलें" दबाएँ और जो ख़ाली हो उसके साथ बैठें',
  'Top of the table when it closes wins': 'बंद होने पर जो टेबल में सबसे ऊपर, वही जीतेगा',
  'Most points when it closes lifts the cup': 'बंद होने पर सबसे ज़्यादा पॉइंट वाला कप उठाता है',
  '▶ See an example evening': '▶ एक शाम का उदाहरण देखें',
  // the wizard
  'How long is it open?': 'यह कब तक खुला रहेगा?',
  'When does it start?': 'यह कब शुरू होगा?',
  'When I tap Start': 'जब मैं "शुरू" दबाऊँ',
  'Any time': 'कोई भी समय',
  'Pick a time': 'समय चुनें',
  'Pick a time and everyone sees a countdown': 'समय चुनें, सबको उलटी गिनती दिखेगी',
  'It starts by itself': 'यह अपने आप शुरू होगा',
  'Everyone meets at': 'सब कब मिलेंगे',
  'No set time': 'समय तय नहीं',
  'Come any time': 'कभी भी आएँ',
  'Friends play when they like': 'दोस्त जब चाहें खेलें',
  'A meeting time helps: people find each other then': 'मिलने का समय रखें: तब सब एक साथ मिलते हैं',
  Tonight: 'आज रात',
  'Show it to my friends': 'मेरे दोस्तों को दिखाएँ',
  'It shows on their Home with a Join button': 'यह उनके होम पर "जुड़ें" बटन के साथ दिखेगा',
  'Only people with the code or link can join': 'सिर्फ़ कोड या लिंक वाले जुड़ सकते हैं',
  'One after the other': 'एक के बाद एक',
  'They can join until the cup closes': 'कप बंद होने तक जुड़ सकते हैं',
  'Biggest game': 'सबसे बड़ा गेम',
  'Fewer people free? A smaller game starts': 'कम लोग ख़ाली हैं? छोटा गेम शुरू हो जाता है',
  'If someone misses it, that game is dropped': 'कोई न आए तो वह गेम हटा दिया जाता है',
  // what is wrong with the times or the rules
  'Pick when the cup closes': 'चुनें कि कप कब बंद होगा',
  'Pick a meeting time before the cup closes': 'मिलने का समय कप बंद होने से पहले का चुनें',
  'Pick a start time that is still to come': 'शुरू होने का समय आगे का चुनें',
  'Pick knockout, points table, groups or an open cup': 'नॉकआउट, पॉइंट्स टेबल, ग्रुप या ओपन कप चुनें',
  'An open cup is for single players': 'ओपन कप अकेले खेलने वालों के लिए है',
  'Pick solo': 'सोलो चुनें',
  // the evening's page
  'Ready for a game?': 'गेम के लिए तैयार?',
  'Tap Play now and sit together': '"अभी खेलें" दबाएँ और साथ बैठें',
  'Tap Play now and we call the others': '"अभी खेलें" दबाएँ, हम बाकी सबको बुलाएँगे',
  'Finding your game': 'आपका गेम ढूँढ रहे हैं',
  'Finding a game…': 'गेम ढूँढ रहे हैं…',
  'It starts even if the table is not full': 'टेबल पूरी न भरे तब भी शुरू होगा',
  'You sit together': 'आप साथ बैठेंगे',
  'We told the others in the cup': 'हमने कप के बाकी लोगों को बता दिया',
  'Call a friend': 'दोस्त को बुलाएँ',
  'Play next game': 'अगला गेम खेलें',
  'Stop waiting': 'इंतज़ार रोकें',
  'Come and play!': 'आइए, खेलें!',
  'Come back and play!': 'वापस आकर खेलें!',
  'Your points are still here': 'आपके पॉइंट यहीं हैं',
  'You can watch the games here': 'आप यहाँ गेम देख सकते हैं',
  'Join and play': 'जुड़ें और खेलें',
  'Join this cup': 'इस कप में जुड़ें',
  'Joining…': 'जुड़ रहे हैं…',
  'Time is up': 'समय पूरा हुआ',
  'last games': 'आख़िरी गेम',
  'counting the last games': 'आख़िरी गेम गिने जा रहे हैं',
  'Counting the last games': 'आख़िरी गेम गिने जा रहे हैं',
  'Games on now still count': 'जो गेम चल रहे हैं वे गिने जाएँगे',
  'Then we have a winner': 'फिर विजेता पता चलेगा',
  'Closes in': 'बंद होने में',
  'Your evening': 'आपकी शाम',
  'Your place': 'आपका नंबर',
  '1 more game to win coins': 'सिक्के जीतने के लिए 1 गेम और',
  'If it closed now you win': 'अभी बंद हो तो आप जीतेंगे',
  'If it ends like this you win': 'ऐसे ही ख़त्म हो तो आप जीतेंगे',
  'Meeting time': 'मिलने का समय',
  'Add to calendar': 'कैलेंडर में जोड़ें',
  'Open now': 'अभी खुला है',
  '1 person wants a game': '1 को गेम खेलना है',
  "It's time": 'समय हो गया',
  'waiting for players': 'खिलाड़ियों का इंतज़ार',
  // the three first-time cards
  'Tap Play now': '"अभी खेलें" दबाएँ',
  'Any time while it is open': 'जब तक खुला है, कभी भी',
  'Play who is here': 'जो यहाँ है उससे खेलें',
  'A new game each time': 'हर बार नया गेम',
  'Your best 5 count': 'आपके सबसे अच्छे 5 गिने जाते हैं',
  'Same points: more wins goes first': 'बराबर पॉइंट: जिसकी जीत ज़्यादा, वह आगे',
  'Play 3 to win coins': 'सिक्के जीतने के लिए 3 खेलें',
  // tabs, games and players
  'No games yet': 'अभी कोई गेम नहीं',
  'Tap Play now to start the first one': 'पहला गेम शुरू करने के लिए "अभी खेलें" दबाएँ',
  'Too short, no points': 'बहुत छोटा, पॉइंट नहीं',
  'No points for this one': 'इसके पॉइंट नहीं',
  'The cup': 'कप',
  'Free to play': 'ख़ाली हैं',
  "They can't come back into this cup.": 'वे इस कप में वापस नहीं आ सकेंगे।',
  'Your points stay': 'आपके पॉइंट बने रहेंगे',
  'you can come back': 'आप वापस आ सकते हैं',
  'You can come back until it closes': 'बंद होने तक आप वापस आ सकते हैं',
  // a lobby with a start time
  "It's time!": 'समय हो गया!',
  'Starting…': 'शुरू हो रहा है…',
  '▶ Start now': '▶ अभी शुरू करें',
  'Be here in time': 'समय पर यहाँ रहें',
  'The start time passed with nobody here': 'शुरू होने का समय निकल गया और यहाँ कोई नहीं था',
  'The host can start it': 'होस्ट इसे शुरू कर सकते हैं',
  // popups
  'Come back before the timer ends, or this game is dropped': 'टाइमर ख़त्म होने से पहले लौटें, वरना यह गेम हटा दिया जाएगा',
  "It's time to meet!": 'मिलने का समय हो गया!',
  "It's time to meet: tap Play now": 'मिलने का समय हो गया: "अभी खेलें" दबाएँ',
  'to go': 'बाकी',
  // friends' cups
  "Your friends' cups": 'दोस्तों के कप',
  "Your friend's cup": 'आपके दोस्त का कप',
  "A friend's cup": 'दोस्त का कप',
  // the prize for playing to the end
  'For playing to the end': 'आख़िर तक खेलने पर',
  'Cup finish prizes': 'कप पूरा खेलने के इनाम',
  'Bringing friends': 'दोस्त लाने के इनाम',
  // the server's answers
  'This cup has closed': 'यह कप बंद हो चुका है',
  'An open cup is made new': 'ओपन कप हर बार नया बनता है',
  'Create one instead': 'नया कप बनाएँ',
  'Play now is for open cups': '"अभी खेलें" सिर्फ़ ओपन कप में है',
  'An open cup makes its own games': 'ओपन कप अपने गेम ख़ुद बनाता है',
  'You already have a game in this cup': 'इस कप में आपका एक गेम पहले से है',
  'The host took you out of this cup': 'होस्ट ने आपको इस कप से हटा दिया',
  'Too short: that game gives no points': 'बहुत छोटा: उस गेम के पॉइंट नहीं मिलते',
  'The cup is closing: this game took too long to count': 'कप बंद हो रहा है: यह गेम देर तक चला, इसलिए नहीं गिना जाएगा',
  'Time is up: games on now still count': 'समय पूरा हुआ: जो गेम चल रहे हैं वे गिने जाएँगे',
  // the sample evening
  'Made-up players': 'नकली खिलाड़ी',
  'Tap Next to see how they move through the cup': 'आगे दबाएँ और देखें वे कप में कैसे आगे बढ़ते हैं',
  'It opens': 'कप खुलता है',
  'In the cup': 'कप में',
  'First games': 'पहले गेम',
  'Everyone meets': 'सब मिलते हैं',
  'Best 5 count': 'सबसे अच्छे 5 गिने जाते हैं',
  'Ravi opens the cup till 11 PM and shares the link': 'Ravi कप रात 11 बजे तक खोलता है और लिंक भेजता है',
  'Friends join any time, so nobody misses the start': 'दोस्त कभी भी जुड़ते हैं, इसलिए किसी से शुरुआत नहीं छूटती',
  'Ravi and Asha tap Play now and play each other': 'Ravi और Asha "अभी खेलें" दबाकर आपस में खेलते हैं',
  'Meena joins a little later and the next game has 3': 'Meena थोड़ी देर बाद जुड़ती है और अगले गेम में 3 होते हैं',
  'Ravi picked 9 PM as the meeting time': 'Ravi ने मिलने का समय रात 9 बजे रखा',
  'Everyone gets a reminder, so more friends come and the tables are full': 'सबको याद दिलाया जाता है, इसलिए और दोस्त आते हैं और टेबल भर जाती हैं',
  'Only your best 5 games count, so coming late or losing one is fine': 'सिर्फ़ आपके सबसे अच्छे 5 गेम गिने जाते हैं, इसलिए देर से आना या एक हारना ठीक है',
  'The cup closes at 11 PM': 'कप रात 11 बजे बंद होता है',
  'Meena came late, played 4 games and has the most points, so Meena lifts the cup': 'Meena देर से आई, 4 गेम खेली और सबसे ज़्यादा पॉइंट पाए, इसलिए कप Meena का',
};

const DAY: Record<string, string> = { Sun: 'रवि', Mon: 'सोम', Tue: 'मंगल', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि' };
const MONTH: Record<string, string> = { Jan: 'जनवरी', Feb: 'फ़रवरी', Mar: 'मार्च', Apr: 'अप्रैल', May: 'मई', Jun: 'जून', Jul: 'जुलाई', Aug: 'अगस्त', Sep: 'सितंबर', Oct: 'अक्टूबर', Nov: 'नवंबर', Dec: 'दिसंबर' };
/** the part of the day an hour (0-23) falls in */
const part = (h: number) => (h < 4 ? 'रात' : h < 12 ? 'सुबह' : h < 16 ? 'दोपहर' : h < 20 ? 'शाम' : 'रात');
const hour24 = (h: string, half: string) => (+h % 12) + (half === 'PM' ? 12 : 0);

/** a time as cups/when.ts writes it: "9:00 PM", "Tomorrow, 9:00 PM", "Sat 27 Dec, 9:00 PM" */
const WHEN = '(?:(?:Today|Tomorrow|[A-Z][a-z]{2} \\d{1,2} [A-Z][a-z]{2}), )?\\d{1,2}:\\d{2} (?:AM|PM)';
/** a wait as cups/when.ts writes it: "35 min", "1 h 35 min", "1 day 3 h" */
const WAIT = '(?:\\d+ days?(?: \\d+ h)?|\\d+ h(?: \\d+ min)?|\\d+ min)';

/** "Tomorrow, 9:00 PM" → "कल रात 9:00 बजे" */
export function whenHi(text: string): string {
  const m = /^(?:(.+), )?(\d{1,2}):(\d{2}) (AM|PM)$/.exec(text);
  if (!m) return text;
  const [, day, h, min, half] = m;
  const on = !day ? '' : day === 'Today' ? 'आज ' : day === 'Tomorrow' ? 'कल ' : `${day.split(' ').map((w) => DAY[w] ?? MONTH[w] ?? w).join(' ')}, `;
  return `${on}${part(hour24(h, half))} ${h}:${min} बजे`;
}

/** "1 h 35 min" → "1 घंटा 35 मिनट" ("1 घंटे 35 मिनट" before में) */
const waitHi = (text: string, inside = false) =>
  text
    .replace(/(\d+) days?/, '$1 दिन')
    .replace(/(\d+) h/, (_, n: string) => `${n} ${n === '1' && !inside ? 'घंटा' : 'घंटे'}`)
    .replace(/(\d+) min/, '$1 मिनट');

const RANK: Record<string, string> = { '1st': 'पहले', '2nd': 'दूसरे', '3rd': 'तीसरे', '4th': 'चौथे', '5th': 'पाँचवें' };
const rankHi = (r: string) => `${RANK[r] ?? `${parseInt(r, 10)}वें`} नंबर पर`;
const at = (re: string) => new RegExp(`^${re.replace('WHEN', `(${WHEN})`).replace('WAIT', `(${WAIT})`)}$`);
/** a sentence around a time */
const time = (re: string, say: (when: string, m: RegExpExecArray, tr: Tr) => string): Pattern => [at(re), (m, tr) => say(whenHi(m[1]), m, tr)];

export const P: Pattern[] = [
  time('WHEN', (t) => t),
  [/^(\d{1,2}) (AM|PM)$/, (m) => `${part(hour24(m[1], m[2]))} ${m[1]}`],
  time('[Oo]pen till WHEN', (t) => `${t} तक खुला`),
  time('Starts (?:at )?WHEN', (t) => `${t} शुरू`),
  time('[Ee]veryone meets at WHEN', (t) => `सब ${t} मिलेंगे`),
  time('Meet at WHEN', (t) => `${t} मिलना`),
  time('Friends may still come for WHEN', (t) => `दोस्त ${t} के हिसाब से आ सकते हैं`),
  time('The cup is open until WHEN', (t) => `कप ${t} तक खुला है`),
  [at('in WAIT'), (m) => `${waitHi(m[1], true)} में`],
  [at('WAIT left'), (m) => `${waitHi(m[1])} बाकी`],
  [/^In (\d+) min$/, '$1 मिनट में'],
  [/^In (\d+) hours?$/, '$1 घंटे में'],
  [/^(?:It starts by itself\. )?Everyone gets a reminder (\d+) minutes before$/, '$1 मिनट पहले सबको याद दिलाया जाएगा'],
  [/^Everyone gets a reminder (\d+) minutes before the meeting time$/, 'मिलने के समय से $1 मिनट पहले सबको याद दिलाया जाता है'],
  [/^Best (\d+) games$/, 'सबसे अच्छे $1 गेम'],
  [/^Best (\d+) games count$/, 'सबसे अच्छे $1 गेम गिने जाते हैं'],
  [/^[Yy]our best (\d+) games count$/, 'आपके सबसे अच्छे $1 गेम गिने जाते हैं'],
  [/^Your best (\d+) games count, so late is fine$/, 'आपके सबसे अच्छे $1 गेम गिने जाते हैं, देर से आना भी ठीक है'],
  [/^Up to (\d) in a game$/, 'एक गेम में $1 तक'],
  [/^Start any time once (\d+) (players|teams) are in$/, (m) => `${m[1]} ${m[2] === 'teams' ? 'टीमें' : 'खिलाड़ी'} आते ही कभी भी शुरू करें`],
  [/^Play (\d+) games to win coins\. Everyone else who does gets ([\d,]+)$/, 'सिक्के जीतने के लिए $1 गेम खेलें। ऐसा करने वाले बाकी सबको $2'],
  [/^Play (\d+) (?:games )?to win coins$/, 'सिक्के जीतने के लिए $1 गेम खेलें'],
  [/^(\d+) games to win coins$/, 'सिक्के जीतने के लिए $1 गेम'],
  [/^(\d+) more games to win coins$/, 'सिक्के जीतने के लिए $1 गेम और'],
  [/^Everyone else who does gets ([\d,]+)$/, 'ऐसा करने वाले बाकी सबको $1'],
  [/^Everyone else who plays to the end gets ([\d,]+) coins$/, 'आख़िर तक खेलने वाले बाकी सबको $1 सिक्के'],
  [/^Everyone else who plays to the end gets ([\d,]+) coins, up to (\d+) times a day$/, 'आख़िर तक खेलने वाले बाकी सबको $1 सिक्के, एक दिन में $2 बार तक'],
  [/^Everyone else who plays to the end: ([\d,]+)$/, 'आख़िर तक खेलने वाले बाकी सबको: $1'],
  [/^The prize opens when (\d+) people have played (\d+) games each$/, 'इनाम तब खुलेगा जब $1 लोग $2-$2 गेम खेल लेंगे'],
  [/^(\d+) people have played (\d+) games$/, '$1 लोग $2 गेम खेल चुके हैं'],
  [/^1 person has played (\d+) games$/, '1 खिलाड़ी $1 गेम खेल चुका है'],
  [/^The next one adds ([\d,]+) to 1st$/, 'अगले से पहला इनाम $1 बढ़ेगा'],
  [/^You already got (\d+) finish prizes today$/, 'आज आपको ऐसे $1 इनाम मिल चुके हैं'],
  [/^🪙 \+([\d,]+) coins for playing to the end of (.+)$/, '🪙 $2 आख़िर तक खेलने पर +$1 सिक्के'],
  [/^Nobody won: it takes 2 players with (\d+) games each$/, 'कोई नहीं जीता: कम से कम 2 खिलाड़ियों के $1-$1 गेम चाहिए'],
  // the evening's page and friends' cups
  [/^(\d+) people are here now$/, 'अभी $1 लोग यहाँ हैं'],
  [/^(\d+) people are in$/, '$1 लोग जुड़ चुके हैं'],
  [/^(\d+) people want a game!?$/, '$1 लोगों को गेम खेलना है'],
  [/^Waiting for (\d+) more (?:person|people)$/, '$1 और का इंतज़ार'],
  [/^You played all (\d+) games!?$/, 'आपने पूरे $1 गेम खेल लिए!'],
  [/^You've played (\d+) games here, the most one cup allows$/, 'आप यहाँ $1 गेम खेल चुके हैं, एक कप में इतने ही खेल सकते हैं'],
  [/^You're (\d+(?:st|nd|rd|th)) now$/, (m) => `आप अभी ${rankHi(m[1])} हैं`],
  [/^(.+) wants a game!?$/, '$1 को गेम खेलना है!'],
  [/^(.+) is here now$/, '$1 अभी यहाँ हैं'],
  [/^(.+) is waiting for friends$/, '$1 दोस्तों का इंतज़ार कर रहे हैं'],
  [/^(.+) is in$/, '$1 इसमें हैं'],
  [/^(\d+\/\d+) here$/, '$1 यहाँ हैं'],
  [/^(.+): remove$/, '$1 को हटाएँ'],
  [/^Share the cup code (\w+)$/, 'कप कोड $1 भेजें'],
  // the cup's news
  [/^(.+) joined$/, '$1 जुड़े'],
  [/^The host took (.+) out of the cup$/, 'होस्ट ने $1 को कप से हटाया'],
  [/^It's time! 1 more player and it starts$/, 'समय हो गया! 1 और खिलाड़ी आते ही शुरू होगा'],
  [/^It's time! (\d+) more players and it starts$/, 'समय हो गया! $1 और खिलाड़ी आते ही शुरू होगा'],
  [/^It's time, but it can't start yet: (.+)$/, (m, tr) => `समय हो गया, पर अभी शुरू नहीं हो सकता: ${tr(m[1])}`],
  // the times and games that don't fit
  [/^Keep it open for (\d+) minutes or more$/, 'कम से कम $1 मिनट खुला रखें'],
  [/^An open cup closes within (\d+) hours$/, 'ओपन कप $1 घंटे के अंदर बंद होता है'],
  [/^Pick a start within (\d+) days$/, '$1 दिन के अंदर का समय चुनें'],
  [/^([^.:]+) is for ([^.]+), but games here take up to (\d)$/, (m) => `${m[1]} ${m[2].replace(/ players?$/, '').replace(/ or /g, ' या ').replace(/ to /g, ' से ')} खिलाड़ियों के लिए है, पर यहाँ एक गेम में ${m[3]} तक खेलते हैं`],
];
