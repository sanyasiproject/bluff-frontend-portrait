import type { Dict, Pattern } from './types';

// a cup's entry: what it costs to come in, the entries in the pot, and what comes back (src/cups/entry/text.ts), and the server's lines about it. The same file in both apps.
export const D: Dict = {
  // older lines someone paying an entry can meet
  'The cup is busy, try again': 'कप अभी व्यस्त है, फिर से कोशिश करें',
  'No cup with that code': 'इस कोड का कोई कप नहीं है',
  "You're not in this cup": 'आप इस कप में नहीं हैं',
  // making a cup
  'Entry per player': 'हर खिलाड़ी की एंट्री',
  Other: 'कुछ और',
  'Your own amount': 'अपनी पसंद की एंट्री',
  'Nobody pays. The prizes are the same': 'किसी को कुछ नहीं देना। इनाम उतने ही रहते हैं',
  // coming in
  'All entries go to the winners, on top of the prizes. If you leave before the cup starts, your coins come back': 'सारी एंट्री जीतने वालों को मिलती है, इनाम के अलावा। कप शुरू होने से पहले छोड़ेंगे तो आपके सिक्के वापस आ जाएँगे',
  'All entries go to the winners, on top of the prizes. If you leave before your first game, your coins come back': 'सारी एंट्री जीतने वालों को मिलती है, इनाम के अलावा। अपने पहले गेम से पहले छोड़ेंगे तो आपके सिक्के वापस आ जाएँगे',
  'Paying…': 'सिक्के दिए जा रहे हैं…',
  // the host's next cup
  'Each player pays the same to join. All of it goes to the winners, on top of the prizes': 'जुड़ने के लिए हर खिलाड़ी इतने ही सिक्के देता है। ये सारे सिक्के जीतने वालों को मिलते हैं, इनाम के अलावा',
  // what I won
  'Your part of the entries': 'एंट्री में से आपका हिस्सा',
  // the calculator's rules, How it works, Cups home
  'Free cups cost nothing. Where a cup has an entry, all of it goes to the winners': 'मुफ़्त कप में कुछ नहीं लगता। जिस कप में एंट्री है, उसकी सारी एंट्री जीतने वालों को मिलती है',
  'Leave before the cup starts and your entry comes back. After that it stays in the pot': 'कप शुरू होने से पहले छोड़ेंगे तो आपकी एंट्री वापस आ जाएगी। उसके बाद वह इनाम में ही रहती है',
  'Leave before your first game and your entry comes back. After that it stays in the pot': 'अपने पहले गेम से पहले छोड़ेंगे तो आपकी एंट्री वापस आ जाएगी। उसके बाद वह इनाम में ही रहती है',
  'A cup that ends early gives no prizes, and every entry goes back': 'बीच में ख़त्म हुए कप में इनाम नहीं मिलते, और सबकी एंट्री वापस हो जाती है',
  'Free, or with an entry for the winners. More players, bigger prize': 'मुफ़्त, या एंट्री के साथ जो जीतने वालों को मिलती है। ज़्यादा खिलाड़ी, बड़ा इनाम',
  // the first half of "Take Ravi out of the cup?", before "Their 🪙 500 goes back to them"
  "They can't come back into this cup": 'वे इस कप में वापस नहीं आ सकेंगे',
  // the server's line when entries are switched off
  'Cups are free to join right now. Make the entry free': 'अभी सारे कप मुफ़्त हैं। एंट्री फ़्री रखें',
};

/** why an entry came back */
const WHY: Record<string, string> = {
  'You left before you played': 'आप खेलने से पहले निकल गए',
  'The host took you out': 'होस्ट ने आपको हटा दिया',
  'The cup ended without a winner': 'कप बिना विजेता के ख़त्म हुआ',
  "You didn't play a game": 'आपने कोई गेम नहीं खेला',
};
const PLACE: Record<string, string> = { '1st': 'पहला नंबर', '2nd': 'दूसरा नंबर', '3rd': 'तीसरा नंबर', Prize: 'इनाम' };

export const P: Pattern[] = [
  // the cup's page, cards, the invite popup and a cup's link
  [/^Entry 🪙 ([\d,]+)$/, 'एंट्री 🪙 $1'],
  [/^Entry 🪙 ([\d,]+) each$/, 'हर किसी की एंट्री 🪙 $1'],
  [/^Entry 🪙 ([\d,]+) each\. All of it goes to the winners$/, 'हर किसी की एंट्री 🪙 $1। ये सारे सिक्के जीतने वालों को मिलते हैं'],
  [/^Entry 🪙 ([\d,]+) each\. 1st wins up to ([\d,]+) coins$/, 'हर किसी की एंट्री 🪙 $1। पहले को $2 तक सिक्के'],
  // making a cup
  [/^([\d,]+) to ([\d,]+) coins$/, '$1 से $2 सिक्के'],
  [/^Each player pays 🪙 ([\d,]+) to join, you too\. All of it goes to the winners, on top of the prizes$/, 'जुड़ने के लिए हर खिलाड़ी 🪙 $1 देता है, आप भी। ये सारे सिक्के जीतने वालों को मिलते हैं, इनाम के अलावा'],
  [/^🏆 Make the cup · 🪙 ([\d,]+)$/, '🏆 कप बनाएँ · 🪙 $1'],
  [/^Pick an entry of ([\d,]+) to ([\d,]+) coins, or Free$/, 'एंट्री $1 से $2 सिक्के की चुनें, या फ़्री'],
  [/^You pay the entry too: you need 🪙 ([\d,]+) and have 🪙 ([\d,]+)$/, 'एंट्री आपको भी देनी है: 🪙 $1 चाहिए, आपके पास 🪙 $2 हैं'],
  [/^Entry 🪙 ([\d,]+) each\. It can't change after the cup is made$/, 'हर किसी की एंट्री 🪙 $1। कप बनने के बाद यह नहीं बदलती'],
  // prizes with the entries in them
  [/^Entries add(?:ed)? 🪙 ([\d,]+) to the prizes$/, 'इनाम में 🪙 $1 एंट्री से जुड़े हैं'],
  [/^🪙 ([\d,]+) from entries so far$/, 'अब तक एंट्री से 🪙 $1'],
  [/^🪙 ([\d,]+) of it from the entries$/, 'इसमें 🪙 $1 एंट्री से हैं'],
  [/^Each player pays 🪙 ([\d,]+) to join\. All of it goes to the winners$/, 'जुड़ने के लिए हर खिलाड़ी 🪙 $1 देता है। ये सारे सिक्के जीतने वालों को मिलते हैं'],
  [/^You can win (\d+) cup prizes a day\. Your part of the entries always comes on top$/, 'एक दिन में $1 कप इनाम जीत सकते हैं। एंट्री का आपका हिस्सा हमेशा अलग से मिलता है'],
  [/^Fewer than (\d+) people play: no prizes, and 1st place gets all the entries$/, '$1 से कम लोग खेलें तो इनाम नहीं मिलते, और सारी एंट्री पहले नंबर को मिलती है'],
  // coming in
  [/^Join for 🪙 ([\d,]+)(\?)?$/, (m) => `🪙 ${m[1]} देकर ${m[2] ? 'जुड़ना है?' : 'जुड़ें'}`],
  [/^Pay 🪙 ([\d,]+) and join$/, '🪙 $1 देकर जुड़ें'],
  [/^You need 🪙 ([\d,]+) to join$/, 'जुड़ने के लिए 🪙 $1 चाहिए'],
  // the host's next cup
  [/^🏆 New cup, same rules · 🪙 ([\d,]+)$/, '🏆 नया कप, वही नियम · 🪙 $1'],
  [/^Make the new cup for 🪙 ([\d,]+)\?$/, '🪙 $1 देकर नया कप बनाना है?'],
  [/^Pay 🪙 ([\d,]+) and make it$/, '🪙 $1 देकर बनाएँ'],
  [/^You need 🪙 ([\d,]+) to make the new cup$/, 'नया कप बनाने के लिए 🪙 $1 चाहिए'],
  // going out
  [/^Your 🪙 ([\d,]+) comes back$/, 'आपके 🪙 $1 वापस आ जाएँगे'],
  [/^Your 🪙 ([\d,]+) stays in the pot$/, 'आपके 🪙 $1 इनाम में ही रहेंगे'],
  [/^Their 🪙 ([\d,]+) goes back to them$/, 'उनके 🪙 $1 उन्हें वापस मिल जाएँगे'],
  [/^Everyone gets their 🪙 ([\d,]+) back$/, 'सबको अपने 🪙 $1 वापस मिल जाएँगे'],
  // short messages
  [/^🪙 ([\d,]+) came back from (.+)\. (You left before you played|The host took you out|The cup ended without a winner|You didn't play a game)$/, (m) => `${m[2]} से 🪙 ${m[1]} वापस आए। ${WHY[m[3]]}`],
  [/^🪙 \+([\d,]+) coins · (1st|2nd|3rd|Prize) in (.+) · 🪙 ([\d,]+) of it from entries$/, (m) => `🪙 +${m[1]} सिक्के · ${m[3]} में ${PLACE[m[2]]} · इसमें 🪙 ${m[4]} एंट्री से`],
  [/^🪙 \+([\d,]+) coins from the entries of (.+)\. You've reached today's cup prizes$/, '🪙 $2 की एंट्री से +$1 सिक्के। आज के कप इनाम पूरे हो गए'],
  // the server's lines
  [/^This cup costs ([\d,]+) coins to join\. Reload the app and join again$/, 'इस कप में जुड़ने के $1 सिक्के लगते हैं। ऐप फिर से खोलें और दोबारा जुड़ें'],
  [/^You need ([\d,]+) coins to join\. You have ([\d,]+)$/, 'जुड़ने के लिए $1 सिक्के चाहिए। आपके पास $2 हैं'],
  [/^You need ([\d,]+) coins to make this cup\. You have ([\d,]+)$/, 'यह कप बनाने के लिए $1 सिक्के चाहिए। आपके पास $2 हैं'],
  [/^The entry can be up to ([\d,]+) coins$/, 'एंट्री ज़्यादा से ज़्यादा $1 सिक्कों की हो सकती है'],
  [/^Make the entry free, or (\d+) coins or more$/, 'एंट्री फ़्री रखें, या $1 सिक्के या उससे ज़्यादा'],
];
