import type { Dict, Pattern, Tr } from './types';

// Aaina: catalog, lobby options, table, rules, announcer, server errors
export const D: Dict = {
  'Aaina Mahal': 'आईना महल',
  'Slide the mirrors, bend the light onto your murals': 'शीशे खिसकाओ, रोशनी मोड़कर अपने चित्रों तक पहुँचाओ',
  'Push mirrors, bend every beam, light your murals': 'शीशे धकेलो, हर रोशनी मोड़ो, अपने चित्र जगमगाओ',
  // lobby options
  Mirrors: 'शीशे',
  'Straighter beams': 'सीधी रोशनी',
  'Wild bounces': 'ख़ूब मुड़ती रोशनी',
  // table
  'Lighting the lamps…': 'दीये जल रहे हैं…',
  '1 point': '1 अंक',
  point: 'पॉइंट',
  'Your light found a mural': 'आपकी रोशनी एक चित्र तक पहुँची',
  "⏰ Time's up: a push was made for you": '⏰ समय ख़त्म: आपकी जगह एक धक्का दे दिया गया',
  'Last round: make it count': 'आख़िरी राउंड: सोच-समझकर धकेलो',
  'Flip the spare if you like, then pick an arrow': 'चाहो तो हाथ की टाइल पलटो, फिर एक तीर चुनो',
  'Last round!': 'आख़िरी राउंड!',
  'One more push each': 'सबका एक-एक धक्का और',
  'Their lamp still shines but scores no more': 'उनका दीया जलता रहेगा, पर अब अंक नहीं मिलेंगे',
  'You share the win! 🪞': 'जीत में आप बराबर के हिस्सेदार! 🪞',
  'The palace is yours! 🪞': 'महल आपका हुआ! 🪞',
  "You can't push back the line just pushed": 'अभी धकेली गई लाइन को वापस नहीं धकेल सकते',
  'Nothing for you': 'आपको कुछ नहीं',
  'Pushing…': 'धकेल रहे हैं…',
  'See where the light goes, then Push': 'देखो रोशनी कहाँ जाती है, फिर धकेलो',
  'Your turn: pick an arrow to push the spare in': 'आपकी बारी: हाथ की टाइल अंदर धकेलने के लिए एक तीर चुनो',
  'Flip the spare mirror to bend the light the other way': 'रोशनी दूसरी तरफ़ मोड़नी हो तो हाथ का शीशा पलटो',
  "Every push moves every beam: watch your rivals' light too": 'हर धक्का हर रोशनी को हिलाता है: विरोधियों की रोशनी पर भी नज़र रखो',
  'A beam that ends on a mural scores it after every push': 'जो रोशनी किसी चित्र पर ख़त्म हो, वो हर धक्के के बाद उसके अंक दिलाती है',
  "You can't push straight back the line just pushed": 'अभी धकेली गई लाइन को सीधा वापस नहीं धकेल सकते',
  'Mirror palace floor: push arrows round the edge': 'आईना महल का फ़र्श: किनारों पर धक्के के तीर',
  'Mirror palace floor': 'आईना महल का फ़र्श',
  Choosing: 'चुन रहे हैं',
  'Push!': 'धकेलो!',
  'Your lamp stays lit but you score no more': 'आपका दीया जलता रहेगा, पर अब आपको अंक नहीं मिलेंगे',
  'Their lamp stays lit but they score no more': 'उनका दीया जलता रहेगा, पर अब उन्हें अंक नहीं मिलेंगे',
  // spare tray
  'Spare tile': 'हाथ की टाइल',
  'Plain tile': 'सादी टाइल',
  'Mirror /': 'शीशा /',
  'Mirror \\': 'शीशा \\',
  "A plain tile can't flip": 'सादी टाइल पलटती नहीं',
  'Flip the mirror': 'शीशा पलटो',
  'No flip': 'पलट नहीं सकते',
  'Tap a gold arrow to try a push': 'धक्का आज़माने के लिए कोई सुनहरा तीर टैप करो',
  'Pick an arrow': 'एक तीर चुनो',
  // end recap
  pushes: 'धक्के',
  rounds: 'राउंड',
  'points lit': 'अंक जगमगाए',
  // rules
  'Light bounces': 'रोशनी मुड़ती है',
  'Every mirror turns it': 'हर शीशा उसे मोड़ देता है',
  'Push a line': 'एक लाइन धकेलो',
  'The tile pushed out is the next spare': 'जो टाइल बाहर निकले, वही अगली हाथ की टाइल',
  'No pushing back': 'वापस धक्का नहीं',
  'Not at the far end of the last push': 'पिछले धक्के के दूसरे सिरे से नहीं',
  'in here, so not back there': 'यहाँ से अंदर, तो वहाँ से वापस नहीं',
  '🪔 Every player has a lamp just outside the palace floor. Its beam goes straight and turns at every mirror.': '🪔 हर खिलाड़ी का एक दीया महल के फ़र्श के ठीक बाहर है। उसकी रोशनी सीधी जाती है और हर शीशे पर मुड़ जाती है।',
  '🖼️ Murals worth 1, 2 or 3 points hang round the edge.': '🖼️ किनारों पर 1, 2 या 3 अंक के चित्र टंगे हैं।',
  "🔄 On your turn you may flip the spare mirror first. A plain tile can't flip.": '🔄 अपनी बारी पर चाहो तो पहले हाथ का शीशा पलटो। सादी टाइल नहीं पलटती।',
  '➡️ Then push it into row or column 2, 4 or 6 from any side. The line moves one tile and the tile pushed out becomes the next spare.': '➡️ फिर उसे किसी भी तरफ़ से पंक्ति या कॉलम 2, 4 या 6 में धकेलो। लाइन एक टाइल खिसकती है, और जो टाइल बाहर निकले वो अगली हाथ की टाइल बनती है।',
  "🚫 You can't push in at the far end of the line just pushed. That would undo it.": '🚫 अभी धकेली गई लाइन के दूसरे सिरे से नहीं धकेल सकते। उससे पिछला धक्का उलट जाएगा।',
  "✨ After every push, each beam that ends on a mural scores its points for that lamp's player. Every beam moves, so a push can score for others too.": '✨ हर धक्के के बाद, जो रोशनी किसी चित्र पर ख़त्म हो, वो उस दीये वाले खिलाड़ी को चित्र के अंक दिलाती है। हर रोशनी हिलती है, इसलिए एक धक्का दूसरों के भी अंक बना सकता है।',
  '🏆 After the last round (one push each per round), the most points wins.': '🏆 आख़िरी राउंड के बाद (हर राउंड में सबका एक धक्का), सबसे ज़्यादा अंक वाला जीतता है।',
  '👋 A player who leaves keeps their lamp lit, but it scores no more.': '👋 जो खिलाड़ी चला जाए, उसका दीया जलता रहता है, पर अब अंक नहीं बनाता।',
  'Tap a gold arrow to see where every beam would go and who would score.': 'कोई सुनहरा तीर टैप करो और देखो हर रोशनी कहाँ जाएगी और किसे अंक मिलेंगे।',
  'Tap Flip to turn the spare mirror, then Push to play it.': 'हाथ का शीशा घुमाने के लिए पलटें टैप करो, फिर चलने के लिए धकेलो।',
  'Tap another arrow to change your mind.': 'मन बदले तो कोई दूसरा तीर टैप करो।',
  // Upright: prompts and the rules list
  '🪞 Your turn: last round!': '🪞 आपकी बारी: आख़िरी राउंड!',
  '🪞 Your turn: pick an arrow': '🪞 आपकी बारी: एक तीर चुनो',
  'Pick a gold arrow to push the spare in': 'हाथ की टाइल अंदर धकेलने के लिए कोई सुनहरा तीर चुनो',
  '🏆 The game lasts 6, 8 or 10 rounds (the host picks), one push each per round. The most points wins.': '🏆 खेल 6, 8 या 10 राउंड चलता है (होस्ट चुनते हैं), हर राउंड में सबका एक धक्का। सबसे ज़्यादा अंक वाला जीतता है।',
  '👆 Tap a gold arrow to see where every beam would go and who would score; tap another to change your mind.': '👆 कोई सुनहरा तीर टैप करो और देखो हर रोशनी कहाँ जाएगी और किसे अंक मिलेंगे; मन बदले तो दूसरा तीर टैप करो।',
  '🔁 Tap Flip to turn the spare mirror, then Push to play it.': '🔁 हाथ का शीशा घुमाने के लिए पलटें टैप करो, फिर चलने के लिए धकेलो।',
  // server errors
  'Aaina Mahal needs 2 to 4 players': 'आईना महल के लिए 2 से 4 खिलाड़ी चाहिए',
  "That row can't be pushed": 'यह लाइन धकेली नहीं जा सकती',
  "Turn the mirror or keep it: plain tiles can't turn": 'शीशा पलटो या वैसे ही रखो: सादी टाइल नहीं पलटती',
};

const WAY: Record<string, string> = { down: 'नीचे', up: 'ऊपर', left: 'बाएँ', right: 'दाएँ' };
/** "column 4 down" → "कॉलम 4 नीचे" */
const line = (kind: string, k: string, way: string) => `${kind === 'row' ? 'पंक्ति' : 'कॉलम'} ${k} ${WAY[way] ?? way}`;
const by = (name: string) => (name === 'You' ? 'आपने' : `${name} ने`);
const and = (s: string) => s.replace(/ and /g, ' और ');
const pts = (k: string) => (k === '1' ? 'अंक' : 'अंकों');
/** "+2 for Ravi" → "Ravi को +2" */
const gain = (part: string, tr: Tr) => {
  const m = /^\+(\d+) for (.+)$/.exec(part);
  if (!m) return tr(part);
  return m[2] === 'you' || m[2] === 'You' ? `आपको +${m[1]}` : `${m[2]} को +${m[1]}`;
};
const LINE = '(row|column) (\\d) (down|up|left|right)';

export const P: Pattern[] = [
  // announcer: "Ravi pushed column 4 down: +2 for Ravi, +1 for Asha"
  [new RegExp(`^(.+) pushed ${LINE}(?:: (.+))?$`), (m, tr) => `${by(m[1])} ${line(m[2], m[3], m[4])} धकेला${m[5] ? `: ${m[5].split(', ').map((g) => gain(g, tr)).join(', ')}` : ''}`],
  [/^Game over\. (.+) wins with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${m[1] === 'You' ? 'आप' : m[1]} ${m[2]} ${pts(m[2])} के साथ जीते 🎉`],
  [/^Game over\. (.+) share first with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${and(m[1])} ${m[2]} ${pts(m[2])} के साथ बराबर पहले नंबर पर 🎉`],
  // arrows, tray and status
  [new RegExp(`^Push ${LINE}: blocked this turn$`), (m) => `${line(m[1], m[2], m[3])} धकेलो: इस बारी बंद`],
  [new RegExp(`^Push ${LINE}$`), (m) => `${line(m[1], m[2], m[3])} धकेलो`],
  [new RegExp(`^If you push ${LINE}$`), (m) => `अगर आप ${line(m[1], m[2], m[3])} धकेलें`],
  [/^✨ \+(\d+) for you$/, '✨ आपको +$1'],
  [/^\+(\d+) for you$/, 'आपको +$1'],
  [/^\+(\d+) for (.+)$/, '$2 को +$1'],
  [/^✨ \+(\d+) last push$/, '✨ पिछले धक्के से +$1'],
  [/^(.+)'s push lit your mural$/, '$1 के धक्के ने आपका चित्र जगमगा दिया'],
  [/^(.+) left the palace$/, '$1 महल छोड़ गए'],
  [/^(.+) is choosing a push$/, '$1 धक्का चुन रहे हैं'],
  [/^🪞 Round (\d+) of (\d+)$/, '🪞 राउंड $1 / $2'],
  [/^Round (\d+) of (\d+)$/, 'राउंड $1 / $2'],
  [/^✨ You have (\d+) points?$/, '✨ आपके $1 अंक'],
  [/^🔁 (\d+) pushes played$/, '🔁 $1 धक्के हो चुके'],
  [/^(\d+) points$/, '$1 अंक'],
  // rules
  [/^🏆 After (\d+) rounds \(one push each per round\), the most points wins\.$/, '🏆 $1 राउंड के बाद (हर राउंड में सबका एक धक्का), सबसे ज़्यादा अंक वाला जीतता है।'],
];
