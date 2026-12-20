import type { Dict, Pattern } from './types';

// jhoomar: catalog, lobby options, table, rules, server lines (both apps)

export const D: Dict = {
  Jhoomar: 'झूमर',
  'Snip a thread by your bead. What falls is yours': 'अपने मोती के पास का धागा काटो। जो गिरे, वो आपका',
  // lobby options
  'Two players': 'दो खिलाड़ी',
  Basket: 'टोकरी',
  'Same scoring as 3 to 5 players': '3 से 5 खिलाड़ियों जैसे ही अंक',
  'Last cut': 'आख़िरी कट',
  'No snip limit, +1 a cut, last cut wins': 'कटों की कोई सीमा नहीं, हर कट +1, आख़िरी कट जीतता है',
  // table
  'Hanging the chandelier…': 'झूमर टाँगा जा रहा है…',
  'Keep a cut in hand for later': 'एक कट बाद के लिए बचाकर रखो',
  'Snip a glowing thread by your bead': 'अपने मोती के पास का चमकता धागा काटो',
  'Cuts that drop nothing keep your threads for later': 'जिन कटों से कुछ न गिरे, वो आपके धागे बाद के लिए बचाते हैं',
  'Make the rival run out of threads first': 'विरोधी के धागे पहले ख़त्म करवाओ',
  'A bead on two threads gives you two cuts': 'दो धागों वाला मोती आपको दो कट देता है',
  'Gold beads are worth 2 in your basket': 'सुनहरे मोती टोकरी में 2 अंक के होते हैं',
  'A bead held by two threads is safe from one snip': 'दो धागों से टँगा मोती एक कट से नहीं गिरता',
  'Quiet snips that drop nothing keep your big cuts for later': 'जिन कटों से कुछ न गिरे, वो बड़े कट बाद के लिए बचाते हैं',
  'Each of your beads still hanging at the end scores 1': 'आख़िर में टँगे आपके हर मोती का 1 अंक',
  'Made the last cut': 'आख़िरी कट किया',
  'No thread left to cut': 'काटने को कोई धागा नहीं बचा',
  '⚔️ Last cut: the last cut wins': '⚔️ आख़िरी कट: आख़िरी कट जीतता है',
  'The last cut decided it': 'आख़िरी कट ने फ़ैसला किया',
  'Basket plus beads still hanging': 'टोकरी और टँगे हुए मोती',
  'Tap a glowing thread to see what falls': 'चमकता धागा छुओ, देखो क्या गिरेगा',
  'Tap it again or press Snip': 'फिर से छुओ या काटो दबाओ',
  'Press Snip to cut it': 'काटने के लिए काटो दबाओ',
  '✂️ Snip': '✂️ काटो',
  'Wait for your turn. Your beads have a white ring': 'अपनी बारी का इंतज़ार करो। आपके मोतियों पर सफ़ेद घेरा है',
  'Watching the chandelier': 'झूमर देख रहे हैं',
  cuts: 'कट',
  Snipping: 'काट रहे हैं',
  'Your snip!': 'आपका कट!',
  'Snips left': 'बचे कट',
  'Beads hanging': 'टँगे मोती',
  Chandelier: 'झूमर',
  'Gold = 2 · rival bead = 1': 'सुनहरा = 2 · विरोधी का मोती = 1',
  'Your beads stay on the chandelier for others to drop': 'आपके मोती झूमर पर रहेंगे, दूसरे उन्हें गिरा सकेंगे',
  'Their beads stay on the chandelier': 'उनके मोती झूमर पर रहेंगे',
  '🚪 Left the game': '🚪 गेम छोड़ दिया',
  '✂️ Made the last cut': '✂️ आख़िरी कट किया',
  '📿 Jhoomar': '📿 झूमर',
  'Nothing falls: a quiet snip': 'कुछ नहीं गिरता: एक शांत कट',
  'Nothing falls. +1 for the cut': 'कुछ नहीं गिरता। कट का +1',
  "Time's up: a snip was made for you": 'समय ख़त्म: आपकी जगह एक कट कर दिया गया',
  'Your cut: tap a glowing thread': 'आपका कट: चमकता धागा छुओ',
  Purple: 'बैंगनी',
  // rules
  'Example chandelier': 'उदाहरण झूमर',
  '1 · Your threads': '1 · आपके धागे',
  'You may snip a thread that touches one of your beads: they glow': 'आप वही धागा काट सकते हैं जो आपके किसी मोती को छूता है: वो चमकते हैं',
  '2 · A good haul': '2 · बढ़िया कमाई',
  'The gold and blue beads below fall: +2 and +1 for you': 'नीचे के सुनहरे और नीले मोती गिरते हैं: आपको +2 और +1',
  '3 · Careful': '3 · सावधान',
  'This snip drops your own bead: it is lost': 'इस कट से आपका अपना मोती गिरता है: वो गया',
  '4 · A quiet snip': '4 · शांत कट',
  'Still held by another thread: nothing falls': 'दूसरा धागा अब भी थामे है: कुछ नहीं गिरता',
  '5 · The end': '5 · अंत',
  'Your basket, plus 1 for each of your beads still hanging': 'आपकी टोकरी, और टँगे हुए आपके हर मोती का 1',
  '📿 The chandelier': '📿 झूमर',
  "Beads in every player's colour and a few gold beads hang from the ceiling bar on silk threads. Each colour has its own mark inside the bead, and your beads have a white ring.":
    'हर खिलाड़ी के रंग के मोती और कुछ सुनहरे मोती रेशमी धागों से छत की छड़ पर टँगे हैं। हर रंग के मोती के अंदर अपना निशान है, और आपके मोतियों पर सफ़ेद घेरा है।',
  '✂️ Your turn': '✂️ आपकी बारी',
  'Snip one thread that touches one of your beads. You must snip if you can; a player with no thread to snip is skipped.':
    'ऐसा एक धागा काटो जो आपके किसी मोती को छूता हो। काट सकते हो तो काटना ही होगा; जिसके पास काटने को धागा न हो, उसकी बारी छूट जाती है।',
  '⬇️ What falls': '⬇️ क्या गिरता है',
  'Every bead no longer joined to the ceiling falls. Rival beads that fall on your snip go to your basket: +1 each, gold +2. Your own fallen beads are lost.':
    'जो मोती अब छत से जुड़ा नहीं, वो गिर जाता है। आपके कट से गिरे विरोधियों के मोती आपकी टोकरी में: हर एक +1, सुनहरा +2। आपके अपने गिरे मोती चले जाते हैं।',
  '🏁 The end': '🏁 अंत',
  'The game ends when the snips run out (8 each at 2 players, 7 at 3, 6 at 4 or 5) or nobody can snip.':
    'गेम तब ख़त्म होता है जब कट ख़त्म हो जाएँ (2 खिलाड़ियों में हर एक के 8, 3 में 7, 4 या 5 में 6) या कोई काट न सके।',
  'Score: your basket plus 1 for each of your beads still hanging. Most points wins; equal points share the place.':
    'अंक: आपकी टोकरी, और टँगे हुए आपके हर मोती का 1। सबसे ज़्यादा अंक वाला जीतता है; बराबर अंक वाले वही जगह बाँटते हैं।',
  '⚔️ Last cut (2 players)': '⚔️ आख़िरी कट (2 खिलाड़ी)',
  "An option for two players: no snip limit, every cut scores +1 and hanging beads score nothing. If you can't snip on your turn you lose: the last cut wins.":
    'दो खिलाड़ियों का विकल्प: कटों की कोई सीमा नहीं, हर कट +1 और टँगे मोतियों के कोई अंक नहीं। अपनी बारी पर काट न सको तो आप हारे: आख़िरी कट जीतता है।',
  '🧠 Tips': '🧠 सुझाव',
  'A bead held by two threads is safe from one snip. Quiet snips that drop nothing keep your big cuts for later. Only players hanging beside you can hurt you.':
    'दो धागों से टँगा मोती एक कट से नहीं गिरता। जिन कटों से कुछ न गिरे, वो बड़े कट बाद के लिए बचाते हैं। सिर्फ़ आपके पास टँगे खिलाड़ी ही आपको नुक़सान पहुँचा सकते हैं।',
  '👆 Controls': '👆 कंट्रोल',
  'Tap a glowing thread to see what would fall (dashed beads). Press Snip to cut it, or tap it again if "Tap again to place" is on.':
    'चमकता धागा छुओ, देखो क्या गिरेगा (डैश वाले मोती)। काटने के लिए काटो दबाओ, या "दोबारा दबाकर रखो" चालू हो तो उसे फिर छुओ।',
  'How to play Jhoomar': 'झूमर कैसे खेलें',
  // server lines and errors
  'Pick a thread to snip': 'काटने के लिए एक धागा चुनो',
  'Snip a thread touching one of your beads': 'ऐसा धागा काटो जो आपके किसी मोती को छूता हो',
  'That thread is already cut': 'वो धागा पहले ही कट चुका है',
  'Jhoomar needs 2 to 5 players': 'झूमर के लिए 2 से 5 खिलाड़ी चाहिए',
  'Jhoomar is for 2 to 5 players': 'झूमर 2 से 5 खिलाड़ियों के लिए है',
  // 2v2
  Tie: 'बराबरी',
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  '🔵 Team blue wins': '🔵 नीली टीम जीती',
  '🟠 Team orange wins': '🟠 नारंगी टीम जीती',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
};

const nm = (s: string) => (s === 'You' ? 'आप' : s);
/** "Ravi and You" → "Ravi और आप" */
const both = (s: string) => s.split(/, | and /).map(nm).join(', ').replace(/, ([^,]+)$/, ' और $1');
const pts = (n: string) => (n === '1' ? 'अंक' : 'अंकों');
const by = (s: string) => (s === 'You' ? 'आपने' : `${s} ने`);
/** "a gold bead", "your bead", "Ravi's bead" */
const bead = (s: string) => (s === 'a gold bead' ? 'सुनहरा मोती' : s === 'your bead' ? 'आपका मोती' : s.replace(/^(.+)'s bead$/, '$1 का मोती'));

export const P: Pattern[] = [
  // announcer: "Ravi snipped a thread: 3 beads fell, +3 for Ravi, Ravi lost 1 bead"
  [/^(.+) snipped a thread\. Nothing fell$/, (m) => `${by(m[1])} एक धागा काटा। कुछ नहीं गिरा`],
  [
    /^(.+) snipped a thread: (\d+) beads? fell(?:, \+(\d+) for (.+?))?(?:, (.+) lost (\d+) beads?)?$/,
    (m) => `${by(m[1])} एक धागा काटा: ${m[2]} मोती गिरे${m[3] ? `, ${nm(m[4])} को +${m[3]}` : ''}${m[6] ? `, ${nm(m[5])} के ${m[6]} मोती गए` : ''}`,
  ],
  [/^Game over\. (.+) made the last cut and wins 🏆$/, (m) => `गेम ख़त्म। ${by(m[1])} आख़िरी कट किया और जीते 🏆`],
  // table log: "Ravi snipped: 3 beads fell, +4, lost 1"
  [/^(.+) snipped: nothing fell$/, (m) => `${by(m[1])} काटा: कुछ नहीं गिरा`],
  [/^(.+) snipped: (\d+) beads? fell(?:, \+(\d+))?(?:, lost (\d+))?$/, (m) => `${by(m[1])} काटा: ${m[2]} मोती गिरे${m[3] ? `, +${m[3]}` : ''}${m[4] ? `, ${m[4]} अपने गए` : ''}`],
  // the pick
  [/^(\d+) beads? falls?\. \+1 for the cut$/, '$1 मोती गिरे। कट का +1'],
  [/^(\d+) beads? falls?: \+(\d+) for you, (\d+) of yours lost$/, '$1 मोती गिरे: आपको +$2, आपके $3 गए'],
  [/^(\d+) beads? falls?: \+(\d+) for you$/, '$1 मोती गिरे: आपको +$2'],
  [/^(\d+) beads? falls?: (\d+) of yours lost$/, '$1 मोती गिरे: आपके $2 गए'],
  [/^Thread from the ceiling to (.+)$/, (m) => `छत से ${bead(m[1])} तक का धागा`],
  [/^Thread between (.+) and (.+)$/, (m) => `${bead(m[1])} और ${bead(m[2])} के बीच का धागा`],
  // banners and status
  [/^\+(\d+) to your basket$/, 'आपकी टोकरी में +$1'],
  [/^You lost (\d+) beads?$/, 'आपके $1 मोती गए'],
  [/^(.+) dropped (\d+) beads? of yours$/, (m) => `${by(m[1])} आपके ${m[2]} मोती गिरा दिए`],
  [/^\+(\d+) to their basket$/, 'उनकी टोकरी में +$1'],
  [/^(\d+) snips? left: tap a glowing thread$/, '$1 कट बचे: चमकता धागा छुओ'],
  [/^(.+) is choosing a thread$/, (m) => `${nm(m[1])} धागा चुन रहे हैं`],
  [/^📿 (\d+) beads hanging$/, '📿 $1 मोती टँगे हैं'],
  [/^✂️ (\d+) snips played$/, '✂️ $1 कट हो चुके'],
  [/^Gold = 2 · rival bead = 1 · 📿 (\d+)$/, 'सुनहरा = 2 · विरोधी का मोती = 1 · 📿 $1'],
  [/^✂️ (\d+) snips · 📿 (\d+) beads still hanging$/, '✂️ $1 कट · 📿 $2 मोती अब भी टँगे'],
  // 2v2: the team lines and each player's own basket
  [/^Game over\. (.+) win with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${both(m[1])} ${m[2]} ${pts(m[2])} के साथ जीते 🎉`],
  [/^Game over\. Both teams tie with (\d+) points? 🤝$/, (m) => `गेम ख़त्म। दोनों टीमें ${m[1]} ${pts(m[1])} के साथ बराबर 🤝`],
  [/^own (\d+)$/, 'अपने $1'],
];
