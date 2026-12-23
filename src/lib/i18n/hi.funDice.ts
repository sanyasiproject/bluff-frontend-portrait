import type { Dict, Pattern } from './types';

// paid extras: Ludo with two dice. The same file in both apps.
export const D: Dict = {
  // the lobby's Dice setting
  Dice: 'पासा',
  'One die': 'एक पासा',
  'Two dice': 'दो पासे',
  'Roll two, move two. A double rolls again': 'दो पासे फेंको, दो चालें चलो। दोनों पर एक ही नंबर आए तो फिर से फेंको',
  'Friday to Sunday only': 'सिर्फ़ शुक्रवार से रविवार',
  'Opens on Friday': 'शुक्रवार को खुलेगा',
  'Two dice are open from Friday to Sunday. Pick one die': 'दो पासे शुक्रवार से रविवार तक खुलते हैं। अभी एक पासा चुनें',
  'Two dice are switched off right now. Pick one die': 'दो पासे अभी बंद हैं। एक पासा चुनें',
  // at the table
  'Pick a die, then a goti': 'पहले पासा चुनें, फिर गोटी',
  'Pick a die': 'पासा चुनें',
  'Now move with the other die': 'अब दूसरे पासे से चलें',
  'Double! You roll again': 'डबल! आप फिर से फेंकेंगे',
  'Die used': 'चल चुका',
  'No goti can move with this die': 'इस पासे से कोई गोटी नहीं चल सकती',
  // the rules page
  'Both dice roll together. Each one moves a goti: the same one or another, in any order':
    'दोनों पासे साथ फेंके जाते हैं। हर पासे से एक गोटी चलती है: वही गोटी या दूसरी, किसी भी क्रम में',
  'A 6 on either die brings a goti out': 'किसी भी पासे पर 6 आए तो एक गोटी बाहर निकलती है',
  'A double, a kill or a goti reaching home gives one more roll': 'डबल आए, गोटी काटो या गोटी घर पहुँचे, तो एक बार और फेंकने को मिलता है',
  'Three doubles in a row lose the turn': 'लगातार तीन डबल आए तो बारी चली जाती है',
  "A die that can't move any goti is skipped": 'जिस पासे से कोई गोटी न चल सके, वह छूट जाता है',
  'Open from Friday to Sunday. It costs coins on top of the game price': 'शुक्रवार से रविवार तक खुलता है। गेम की कीमत के ऊपर से सिक्के लगते हैं',
};

export const P: Pattern[] = [
  // the lobby
  [/^\+🪙 ([\d,]+) each$/, 'हर किसी के 🪙 $1 और'],
  [/^Ludo 🪙 ([\d,]+) \+ two dice 🪙 ([\d,]+)$/, 'लूडो 🪙 $1 + दो पासे 🪙 $2'],
  [/^(.+) must update the app \(reload it\) to play with two dice$/, '$1 को दो पासों से खेलने के लिए ऐप अपडेट (रीलोड) करना होगा'],
  // at the table
  [/^Die showing (\d)$/, 'पासे पर $1'],
  [/^That goti can't move (\d)$/, 'वह गोटी $1 खाने नहीं चल सकती'],
  // the announcer: longer lines first
  [/^(.+) rolled three doubles in a row and loses the turn$/, '$1 के लगातार तीन डबल आए, बारी गई'],
];
