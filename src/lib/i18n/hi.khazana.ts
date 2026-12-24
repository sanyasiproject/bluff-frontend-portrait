import type { Dict, Pattern } from './types';

// Khazana: catalog, lobby options, every tip the server deals, table, rules, announcer, server errors (both apps)

const TERRAIN: Record<string, string> = { grass: 'घास', forest: 'जंगल', water: 'पानी', desert: 'रेगिस्तान', hills: 'पहाड़ियों' };

/** the tips exactly as the server words them (tips.ts tipText) */
const TIPS: Dict = {
  'On the rail line': 'रेल लाइन पर',
  'Off the rail line': 'रेल लाइन से हटकर',
};
const KINDS = Object.keys(TERRAIN);
const steps = (d: number): string => `${d} step${d === 1 ? '' : 's'}`;
KINDS.forEach((a, i) =>
  KINDS.slice(i + 1).forEach((b) => {
    TIPS[`On ${a} or ${b}`] = `${TERRAIN[a]} या ${TERRAIN[b]} पर`;
    TIPS[`Not on ${a} or ${b}`] = `न ${TERRAIN[a]} पर, न ${TERRAIN[b]} पर`;
  }),
);
for (const t of KINDS) {
  TIPS[`On ${t}`] = `${TERRAIN[t]} पर`;
  TIPS[`Not on ${t}`] = `${TERRAIN[t]} पर नहीं`;
  for (const d of [1, 2]) {
    TIPS[`Within ${steps(d)} of ${t}`] = `${TERRAIN[t]} से ${d} कदम के अंदर`;
    TIPS[`Not within ${steps(d)} of ${t}`] = `${TERRAIN[t]} से ${d} कदम के अंदर नहीं`;
  }
}
for (const d of [1, 2, 3]) {
  TIPS[`Within ${steps(d)} of a fort`] = `किसी क़िले से ${d} कदम के अंदर`;
  TIPS[`More than ${steps(d)} from any fort`] = `हर क़िले से ${d} कदम से ज़्यादा दूर`;
  TIPS[`Within ${steps(d)} of a rail halt`] = `किसी रेल हॉल्ट से ${d} कदम के अंदर`;
  TIPS[`More than ${steps(d)} from any rail halt`] = `हर रेल हॉल्ट से ${d} कदम से ज़्यादा दूर`;
  TIPS[`Within ${steps(d)} of the rail line`] = `रेल लाइन से ${d} कदम के अंदर`;
  TIPS[`More than ${steps(d)} from the rail line`] = `रेल लाइन से ${d} कदम से ज़्यादा दूर`;
}
const HALF: Record<string, string> = { north: 'उत्तरी', south: 'दक्षिणी', west: 'पश्चिमी', east: 'पूर्वी' };
for (const [k, v] of Object.entries(HALF)) TIPS[`In the ${k} half of the map`] = `नक्शे के ${v} आधे हिस्से में`;

export const D: Dict = {
  ...TIPS,
  // catalog, lobby, ranks
  'Khazana Khoj': 'ख़ज़ाना खोज',
  'Everyone holds one secret tip. Read theirs, dig first': 'सबके पास एक गुप्त सुराग है। दूसरों का भाँपो, पहले खोदो',
  'Ask, read their tips, dig the treasure first': 'पूछो, उनके सुराग भाँपो, सबसे पहले ख़ज़ाना खोदो',
  Helper: 'मदद',
  // Upright only: no other screen here words these
  Tips: 'सुराग',
  'Sending…': 'भेज रहे हैं…',
  'Shows the cells still possible for you': 'दिखाता है कि आपके लिए कौन-से खाने अब भी मुमकिन हैं',
  'Work it all out yourself': 'सब ख़ुद सोचकर निकालो',
  Hard: 'मुश्किल',
  'Tips can also say where it is not': 'सुराग यह भी बता सकते हैं कि ख़ज़ाना कहाँ नहीं है',
  'Digs up the treasure': 'ख़ज़ाना खोद निकाले',
  'Everyone else shares 2nd': 'बाकी सब दूसरे स्थान पर बराबर',
  'Nobody finds it in time: everyone shares 1st': 'समय रहते कोई न ढूँढे: सब पहले स्थान पर बराबर',
  // the map and its cells
  'Treasure map': 'ख़ज़ाने का नक़्शा',
  'Example map': 'उदाहरण नक़्शा',
  'Unrolling the map…': 'नक़्शा खुल रहा है…',
  Grass: 'घास',
  Forest: 'जंगल',
  Water: 'पानी',
  Desert: 'रेगिस्तान',
  Hills: 'पहाड़ियाँ',
  Land: 'ज़मीन',
  Fort: 'क़िला',
  'Rail halt': 'रेल हॉल्ट',
  'Rail line': 'रेल लाइन',
  // the side panel
  '🤫 Your secret tip': '🤫 आपका गुप्त सुराग',
  'Tips stay secret till the end': 'सुराग आख़िर तक गुप्त रहते हैं',
  'cell still possible': 'खाना अब भी मुमकिन',
  'cells still possible': 'खाने अब भी मुमकिन',
  'Only you know this': 'यह सिर्फ़ आप जानते हैं',
  'All tips': 'सारे सुराग',
  'Tips in this game': 'इस गेम के सुराग',
  'tip shown': 'सुराग खुल गया',
  '1 tip fits': '1 सुराग फ़िट',
  'A coloured dot: that rival could still hold the tip. Each yes or no they give rules tips out.': 'रंगीन बिंदु: वो विरोधी यह सुराग अब भी रख सकता है। उनका हर हाँ या ना कुछ सुराग बाहर कर देता है।',
  'Drive closer first': 'पहले पास तक ड्राइव करो',
  'Out of reach this turn': 'इस बारी पहुँच से बाहर',
  'Everyone answered here': 'यहाँ सब जवाब दे चुके',
  'Your tip allows this cell': 'आपका सुराग यह खाना मानता है',
  'You have a mark here': 'यहाँ आपका निशान पहले से है',
  'Now give away a no cube of your own': 'अब अपना एक ना-क्यूब रखो',
  'Your tip says yes there': 'वहाँ आपका सुराग हाँ कहता है',
  'Your tip says no there': 'वहाँ आपका सुराग ना कहता है',
  'Your tip says no': 'आपका सुराग ना कहता है',
  'No khazana here': 'यहाँ ख़ज़ाना नहीं',
  'Your jeep is stuck for a turn': 'आपकी जीप एक बारी के लिए फँस गई',
  'Your jeep is stuck': 'आपकी जीप फँस गई',
  'Drive, then ask or dig': 'ड्राइव करो, फिर पूछो या खोदो',
  'You found the khazana': 'आपको ख़ज़ाना मिल गया',
  'Nobody found the khazana': 'किसी को ख़ज़ाना नहीं मिला',
  'The chest shows where it was': 'संदूक दिखाता है कि वो कहाँ था',
  'The chest shows where the khazana was': 'संदूक दिखाता है कि ख़ज़ाना कहाँ था',
  'The khazana is here': 'ख़ज़ाना यहाँ है',
  'A no cube rules it out': 'एक ना-क्यूब इसे बाहर करता है',
  'Your tip rules it out': 'आपका सुराग इसे बाहर करता है',
  'Your own tip rules it out': 'आपका अपना सुराग इसे बाहर करता है',
  'Still possible for you': 'आपके लिए अब भी मुमकिन',
  'The marks rule it out': 'निशान इसे बाहर करते हैं',
  'Your tip allows it': 'आपका सुराग इसे मानता है',
  'Your turn: drive, then ask or dig': 'आपकी बारी: ड्राइव करो, फिर पूछो या खोदो',
  'Place a no cube on a glowing cell': 'किसी चमकते खाने पर ना-क्यूब रखो',
  'Ask about cells that split a rival’s possible tips': 'ऐसे खानों के बारे में पूछो जो विरोधी के मुमकिन सुरागों को बाँट दें',
  'A rival’s no rules out every tip that says yes there': 'विरोधी का ना हर उस सुराग को बाहर कर देता है जो वहाँ हाँ कहता',
  'Give away your no cube where it tells the least': 'अपना ना-क्यूब वहाँ रखो जहाँ उससे सबसे कम पता चले',
  'Dig only where every tip you can work out fits': 'वहीं खोदो जहाँ हर वो सुराग फ़िट बैठे जो आप भाँप सको',
  'Everyone’s tips fit only the chest': 'सबके सुराग सिर्फ़ संदूक वाले खाने पर फ़िट बैठते हैं',
  'Everyone’s tips': 'सबके सुराग',
  'Tap it again or press the button': 'फिर से टैप करो या बटन दबाओ',
  'Your tip rules out the glowing cells. Pick one for your no cube': 'आपका सुराग चमकते खानों को बाहर करता है। अपने ना-क्यूब के लिए एक चुनो',
  'Place my no cube here': 'मेरा ना-क्यूब यहाँ रखो',
  'Tap a dashed cell to drive there': 'ड्राइव करने के लिए डैश वाला खाना टैप करो',
  'Tap a cell near your jeep. Tap the faded jeep to stay put': 'अपनी जीप के पास कोई खाना टैप करो। वहीं रुकना हो तो धुँधली जीप टैप करो',
  'Tap a cell within 2 steps of your jeep': 'अपनी जीप से 2 कदम के अंदर कोई खाना टैप करो',
  'Drive first': 'पहले ड्राइव करो',
  Stay: 'रुको',
  'Too far. Tap a glowing jeep spot to drive closer': 'बहुत दूर है। पास जाने के लिए चमकती जीप वाली जगह टैप करो',
  'Too far to reach this turn': 'इस बारी पहुँच से बहुत दूर',
  'or tap a glowing jeep spot': 'या चमकती जीप वाली जगह टैप करो',
  'Drive closer': 'पास ड्राइव करो',
  Answered: 'जवाब दे चुके',
  'Who to ask': 'किससे पूछें',
  'Dig here': 'यहाँ खोदो',
  Dig: 'खोदो',
  'Your jeep is stuck: you miss your next turn': 'आपकी जीप फँस गई: आपकी अगली बारी छूटेगी',
  'Tap any cell to see its marks': 'निशान देखने के लिए कोई भी खाना टैप करो',
  'cells left': 'खाने बचे',
  'your tip': 'आपका सुराग',
  'Your tip': 'आपका सुराग',
  'tips fit': 'सुराग फ़िट',
  Hunting: 'खोज रहे हैं',
  'Placing a cube': 'क्यूब रख रहे हैं',
  'Your turn!': 'आपकी बारी!',
  'Place a cube!': 'क्यूब रखो!',
  'Found it': 'मिल गया',
  'Found the khazana': 'ख़ज़ाना ढूँढ निकाला',
  'Last one hunting': 'आख़िर तक खोजते रहे',
  'Still hunting': 'अब भी खोज रहे थे',
  'Nobody found it': 'किसी को नहीं मिला',
  "Time's up: a move was made for you": 'समय ख़त्म: आपकी जगह एक चाल चल दी गई',
  'Your jeep leaves the map and your tip is shown to everyone': 'आपकी जीप नक़्शे से हट जाएगी और आपका सुराग सबको दिख जाएगा',
  'Their jeep leaves the map and their tip is shown': 'उनकी जीप नक़्शे से हट जाएगी और उनका सुराग सबको दिख जाएगा',
};

// the rules sheet
Object.assign(D, {
  'Your tip': 'आपका सुराग',
  '“Within 1 step of water”: the ringed hexes': '“पानी से 1 कदम के अंदर”: घेरे वाले खाने',
  'Ask a rival': 'किसी विरोधी से पूछो',
  'Blue says yes (disc), green says no (cube)': 'नीला कहता हाँ (गोटी), हरा कहता ना (क्यूब)',
  'After a no': 'ना के बाद',
  'Put your own cube where your tip says no': 'अपना क्यूब वहाँ रखो जहाँ आपका सुराग ना कहे',
  'Nobody objects? The khazana is yours': 'किसी को एतराज़ नहीं? ख़ज़ाना आपका',
  'Wrong dig': 'ग़लत खुदाई',
  "A rival's cube, and your jeep is stuck a turn": 'विरोधी का क्यूब, और आपकी जीप एक बारी फँसी',
  'The map': 'नक़्शा',
  '10 × 8 hexes of grass, forest, water, desert and hills, with forts, a rail line and rail halts. The khazana is buried under one hex.':
    'घास, जंगल, पानी, रेगिस्तान और पहाड़ियों के 10 × 8 षट्कोण खाने, साथ में क़िले, एक रेल लाइन और रेल हॉल्ट। ख़ज़ाना किसी एक खाने के नीचे दबा है।',
  'Your secret tip': 'आपका गुप्त सुराग',
  'Everyone holds one secret tip, like “Within 1 step of water”. All the tips together fit exactly one hex: the khazana.':
    'हर किसी के पास एक गुप्त सुराग है, जैसे “पानी से 1 कदम के अंदर”। सारे सुराग मिलकर ठीक एक खाने पर फ़िट बैठते हैं: वही ख़ज़ाना है।',
  'Drive your jeep up to 2 hexes (or stay put), then ask or dig on a hex within 2 hexes of it.':
    'अपनी जीप 2 खाने तक चलाओ (या वहीं रहो), फिर उससे 2 खानों के अंदर किसी खाने के बारे में पूछो या वहाँ खोदो।',
  'Ask a rival about a hex. They answer truthfully with a yes disc (their tip allows it) or a no cube (it doesn’t).':
    'किसी विरोधी से एक खाने के बारे में पूछो। वो सच बताते हैं: हाँ की गोटी (उनका सुराग इसे मानता है) या ना का क्यूब (नहीं मानता)।',
  'If they say no, you give something away too: put a no cube of your own on any hex your tip rules out.':
    'अगर वो ना कहें, तो आपको भी कुछ बताना होगा: अपना एक ना-क्यूब किसी ऐसे खाने पर रखो जिसे आपका सुराग बाहर करता है।',
  'Dig on a hex with no cubes that your own tip allows. Rivals check it in seat order.':
    'ऐसे खाने पर खोदो जिस पर कोई ना-क्यूब न हो और जिसे आपका अपना सुराग माने। विरोधी सीट के क्रम में जाँचते हैं।',
  'If someone’s tip says no, they put a cube there, you give away a cube, and your jeep is stuck: you miss your next turn.':
    'अगर किसी का सुराग ना कहे, तो वो वहाँ क्यूब रखते हैं, आप भी एक क्यूब रखते हो, और आपकी जीप फँस जाती है: आपकी अगली बारी छूटती है।',
  'If nobody objects, you find the khazana and win.': 'अगर किसी को एतराज़ न हो, तो ख़ज़ाना आपका और जीत आपकी।',
  'Read their tips': 'उनके सुराग भाँपो',
  'Every disc and cube tells you something about that rival’s tip. The 📜 Tips list shows every tip in the game and who could still hold it.':
    'हर गोटी और क्यूब उस विरोधी के सुराग के बारे में कुछ बताता है। 📜 सुरागों की सूची में गेम का हर सुराग है, और यह भी कि वो अब भी किसके पास हो सकता है।',
  Options: 'विकल्प',
  'Helper: gold dashed rings show the hexes still possible for you.': 'मदद: सुनहरे डैश वाले घेरे दिखाते हैं कि आपके लिए कौन-से खाने अब भी मुमकिन हैं।',
  'Hard tips: tips can also say where the khazana is not, like “Not within 1 step of water”.': 'मुश्किल सुराग: सुराग यह भी बता सकते हैं कि ख़ज़ाना कहाँ नहीं है, जैसे “पानी से 1 कदम के अंदर नहीं”।',
  'Tap a hex to pick it. Too far? Tap a glowing jeep spot to drive closer, or Drive first.': 'खाना चुनने के लिए उसे टैप करो। बहुत दूर है? पास जाने के लिए चमकती जीप वाली जगह टैप करो, या पहले ड्राइव करो।',
  'Then tap Ask on a rival, or Dig here. After a no, tap a glowing hex for your cube.': 'फिर किसी विरोधी पर पूछें दबाओ, या यहाँ खोदो। ना के बाद अपने क्यूब के लिए कोई चमकता खाना टैप करो।',
  // server errors
  'Khazana Khoj needs 2 to 8 players': 'ख़ज़ाना खोज के लिए 2 से 8 खिलाड़ी चाहिए',
  'Place your no cube first': 'पहले अपना ना-क्यूब रखो',
  'You place a no cube only after a "no"': 'ना-क्यूब सिर्फ़ किसी "ना" के बाद रखा जाता है',
  'Drive to a cell on the map': 'नक़्शे के किसी खाने तक ड्राइव करो',
  'Pick a cell on the map': 'नक़्शे पर कोई खाना चुनो',
  'Ask one of your rivals': 'अपने किसी विरोधी से पूछो',
  "They're out of the game": 'वो गेम से बाहर हैं',
  'They already have a mark there': 'वहाँ उनका निशान पहले से है',
  'A no cube already rules that cell out': 'उस खाने पर पहले से ना-क्यूब है',
  'Your own tip rules that out': 'आपका अपना सुराग उसे बाहर करता है',
  'Your tip allows the treasure there. Pick a cell it rules out': 'आपका सुराग वहाँ ख़ज़ाना मानता है। ऐसा खाना चुनो जिसे वो बाहर करता है',
  'You already have a mark there': 'वहाँ आपका निशान पहले से है',
});

/** names as the app and the server write them: You becomes आप */
const by = (n: string) => (n === 'You' ? 'आपने' : `${n} ने`);
const of = (n: string) => (n === 'You' ? 'आपका' : `${n} का`);
const to = (n: string) => (n === 'You' ? 'आपसे' : `${n} से`);
const yesNo = (a: string) => (a === 'yes' ? 'हाँ' : 'ना');
/** the server's place words (module.ts whereOf), ready for के बारे में / पर */
const WHERE: Record<string, string> = {
  'a fort': 'एक क़िले',
  'a rail halt': 'एक रेल हॉल्ट',
  'a cell near a fort': 'क़िले के पास के एक खाने',
  'a cell near a rail halt': 'रेल हॉल्ट के पास के एक खाने',
  'a cell on the rail line': 'रेल लाइन के एक खाने',
  'a grass cell': 'घास के एक खाने',
  'a forest cell': 'जंगल के एक खाने',
  'a water cell': 'पानी के एक खाने',
  'a desert cell': 'रेगिस्तान के एक खाने',
  'a hill cell': 'पहाड़ी के एक खाने',
};
const where = (w: string) => WHERE[w] ?? w;
const whose = (w: string) => (w === 'Your' ? 'आपका' : w.endsWith("'s") ? of(w.slice(0, -2)) : w);

export const P: Pattern[] = [
  // the announcer
  [/^(?!.*\. )(.+) asked (.+) about (a .+): (yes|no)$/, (m) => `${by(m[1])} ${to(m[2])} ${where(m[3])} के बारे में पूछा: ${yesNo(m[4])}`],
  [/^(?!.*\. )(.+) dug at (a .+), but (.+)'s tip says no$/, (m) => `${by(m[1])} ${where(m[2])} पर खोदा, पर ${of(m[3])} सुराग ना कहता है`],
  [/^(?!.*\. )(.+)'s jeep is stuck in the sand and misses a turn$/, (m) => `${m[1] === 'You' ? 'आपकी' : `${m[1]} की`} जीप रेत में फँस गई, एक बारी छूटेगी`],
  [/^(?!.*\. )(.+) put a no cube on (a .+)$/, (m) => `${by(m[1])} ${where(m[2])} पर ना-क्यूब रखा`],
  [/^(?!.*\. )(.+) dug and found the khazana! 💰$/, (m) => `${by(m[1])} खोदकर ख़ज़ाना पा लिया! 💰`],
  [/^Nobody found the khazana in (\d+) rounds$/, '$1 राउंड में किसी को ख़ज़ाना नहीं मिला'],
  // the table
  [/^(?!.*\. )(.+) asked you: (yes|no)$/, (m) => `${by(m[1])} आपसे पूछा: ${yesNo(m[2])}`],
  [/^(?!.*\. )(.+) asked you$/, (m) => `${by(m[1])} आपसे पूछा`],
  [/^(?!.*\. )(.+) asked (.+): (yes|no)$/, (m) => `${by(m[1])} ${to(m[2])} पूछा: ${yesNo(m[3])}`],
  [/^Nothing here: (.+) tip says no$/, (m) => `यहाँ कुछ नहीं: ${whose(m[1])} सुराग ना कहता है`],
  [/^(?!.*\. )(.+) found nothing: (.+) tip says no$/, (m) => `${m[1] === 'You' ? 'आपको' : `${m[1]} को`} कुछ नहीं मिला: ${whose(m[2])} सुराग ना कहता है`],
  [/^(?!.*\. )(.+) dug: (.+) tip says no$/, (m) => `${by(m[1])} खोदा: ${whose(m[2])} सुराग ना कहता है`],
  [/^(?!.*\. )([^:]+)'s tip says no$/, (m) => `${of(m[1])} सुराग ना कहता है`],
  [/^(?!.*\. )(.+) dug and found nothing$/, (m) => `${by(m[1])} खोदा, कुछ नहीं मिला`],
  [/^(?!.*\. )(.+) dug up the khazana$/, (m) => `${by(m[1])} ख़ज़ाना खोद निकाला`],
  [/^(?!.*\. )(?!.*Nobody)(.+) found the khazana$/, (m) => `${m[1] === 'You' ? 'आपको' : `${m[1]} को`} ख़ज़ाना मिल गया`],
  [/^(?!.*\. )(.+) gave away a no cube$/, (m) => `${by(m[1])} एक ना-क्यूब रखा`],
  [/^(?!.*\. )(.+) is hunting$/, '$1 खोज रहे हैं'],
  [/^(?!.*\. )(.+) is placing a no cube$/, '$1 ना-क्यूब रख रहे हैं'],
  [/^📜 (\d+) tips in this game$/, '📜 इस गेम में $1 सुराग'],
  [/^🔁 (\d+) moves played$/, '🔁 $1 चालें चली गईं'],
  [/^🎯 (\d+) cells still possible for you$/, '🎯 आपके लिए $1 खाने अब भी मुमकिन'],
  [/^(?!.*\. )(\d+) tips fit$/, '$1 सुराग फ़िट'],
  [/^💰 Found in (\d+) moves$/, '💰 $1 चालों में मिला'],
  // server errors with numbers
  [/^Your jeep drives at most (\d+) steps a turn$/, 'आपकी जीप एक बारी में ज़्यादा से ज़्यादा $1 कदम चलती है'],
  [/^Pick a cell within (\d+) steps of your jeep$/, 'अपनी जीप से $1 कदम के अंदर कोई खाना चुनो'],
  // last: a rival's answer (never "<name>'s tip says no")
  [/^(?!.*\. )(?!.*\btip says)(.+) says no: give away a cube$/, (m) => `${m[1]} ने कहा ना: अब एक क्यूब रखो`],
  [/^(?!.*\. )(?!.*\btip says)(.+) says (yes|no)$/, (m) => `${m[1]} ने कहा ${yesNo(m[2])}`],
];
