import type { Dict, Pattern } from './types';

// hadd: catalog, lobby options, table, rules, server lines (both apps)

const by = (n: string) => (n === 'You' ? 'आपने' : `${n} ने`);
/** "Ravi's" before a cell: Ravi का / आपका / विरोधी का */
const of = (n: string) => (n === 'You' || n === 'your' ? 'आपका' : n === "a rival's" ? 'विरोधी का' : `${n.replace(/'s$/, '')} का`);
/** the same, bent: Ravi के / आपके / विरोधी के */
const ofs = (n: string) => of(n).replace(/का$/, 'के');
const from = (n: string) => (n === 'You' || n === 'you' ? 'आपसे' : `${n} से`);
const piece = (n: string) => (n === 'You' ? 'आपका मोहरा' : `${n} का मोहरा`);
const pts = (n: string) => (n === '1' ? 'अंक' : 'अंकों');
/** 2v2 winners: "Ravi and Priya" → "Ravi और Priya" */
const pair = (s: string) => s.split(' and ').map((n) => (n === 'You' ? 'आप' : n)).join(' और ');

export const D: Dict = {
  // catalog
  Hadd: 'हद',
  'One piece each: claim, fortify or raid, all at once': 'सबका एक मोहरा: क़ब्ज़ा करो, बाड़ पक्की करो या धावा बोलो, सब एक साथ',
  // table
  'Marking the fields…': 'खेत नापे जा रहे हैं…',
  'Level 3 already: just move here': 'पहले से स्तर 3: मोहरा बस यहाँ चलेगा',
  'Pick a glowing cell': 'चमकता खाना चुनो',
  'Someone picked the same cell': 'किसी और ने भी यही खाना चुना',
  'A piece stands on that cell': 'उस खाने पर मोहरा खड़ा है',
  'You bounced': 'आपका मोहरा टकराकर लौटा',
  'You were blocked': 'आपका मोहरा रुक गया',
  '💥 You bounced: someone picked the same cell': '💥 आपका मोहरा टकराकर लौटा: किसी और ने भी यही खाना चुना',
  '🛡️ Blocked: a piece stands on that cell': '🛡️ रुक गए: उस खाने पर मोहरा खड़ा है',
  'Locked · revealing': 'लॉक हो गया · चालें खुल रही हैं',
  'Locking…': 'लॉक हो रहा है…',
  'Tap a glowing cell: claim, fortify or chip': 'चमकता खाना टैप करो: क़ब्ज़ा, बाड़ पक्की या बाड़ तोड़ो',
  'Claim empty cells early: nobody can stop a claim but a clash': 'ख़ाली खाने जल्दी लो: टक्कर के सिवा क़ब्ज़ा कोई नहीं रोक सकता',
  'Fortify big cells: a rival must chip every level': 'बड़े खानों की बाड़ पक्की करो: विरोधी को हर स्तर तोड़ना पड़ेगा',
  'A cell with a piece on it cannot be chipped': 'जिस खाने पर मोहरा खड़ा हो, उसकी बाड़ नहीं टूटती',
  'Two picks on one cell both bounce, except its owner': 'एक खाने पर दो चालें हों तो दोनों लौटती हैं, मालिक की नहीं',
  'Your piece leaves the field; your cells stay and can be chipped': 'आपका मोहरा मैदान छोड़ देगा; आपके खाने रहेंगे और तोड़े जा सकेंगे',
  'Their piece leaves the field; their cells stay': 'उनका मोहरा मैदान छोड़ देगा; उनके खाने रहेंगे',
  '✓ Locked': '✓ लॉक',
  '… Choosing': '… चुन रहे हैं',
  Choosing: 'चुन रहे हैं',
  '🏆 First': '🏆 पहले',
  '👋 Left': '👋 चले गए',
  'Final field': 'आख़िरी मैदान',
  'Your pick is locked. Everyone moves together': 'आपकी चाल लॉक है। सब एक साथ चलेंगे',
  'Tap a glowing cell, then Lock in': 'चमकता खाना टैप करो, फिर लॉक करो',
  'Number = sacks · rings = level (max 3) · disc = piece': 'अंक = बोरियाँ · घेरे = स्तर (ज़्यादा से ज़्यादा 3) · गोला = मोहरा',
  'Lock in': 'लॉक करो',
  '🔒 Locked in': '🔒 लॉक हो गया',
  'Last turns': 'पिछली बारियाँ',
  'Everyone picks at once. Clashing picks bounce': 'सब एक साथ चुनते हैं। टकराती चालें लौट जाती हैं',
  'Nothing changed': 'कुछ नहीं बदला',
  '🚪 Left the game': '🚪 गेम छोड़ दिया',
  'Hadd field': 'हद का मैदान',
  'Example field': 'उदाहरण मैदान',
  '1 cell': '1 खाना',
  Purple: 'बैंगनी',
  // rules
  '1 · Your reach': '1 · आपकी पहुँच',
  '2 · Claim': '2 · क़ब्ज़ा',
  '3 · Fortify': '3 · बाड़ पक्की',
  '4 · Chip': '4 · बाड़ तोड़ो',
  '5 · Clash': '5 · टक्कर',
  '6 · Blocked': '6 · रुकावट',
  'Your land joined to your piece, and one step outside it': 'मोहरे से जुड़ी आपकी ज़मीन, और उससे एक कदम बाहर',
  'An empty cell becomes yours at level 1': 'ख़ाली खाना स्तर 1 पर आपका हो जाता है',
  'Your own cell goes up a level (3 at most)': 'आपका अपना खाना एक स्तर ऊपर (ज़्यादा से ज़्यादा 3)',
  "A rival's cell drops a level; at zero it is yours": 'विरोधी का खाना एक स्तर गिरता है; शून्य पर आपका',
  'Two pieces pick one cell: both bounce': 'दो मोहरे एक खाना चुनें: दोनों लौट जाते हैं',
  "A cell with a piece on it can't be chipped": 'जिस खाने पर मोहरा हो, उसकी बाड़ नहीं टूटती',
  '🗺️ The field': '🗺️ मैदान',
  '8 × 8 cells (9 × 9 for 4 or 5 players). Each cell holds 1 to 5 grain sacks, mirrored so every start sees the same field.': '8 × 8 खाने (4 या 5 खिलाड़ी हों तो 9 × 9)। हर खाने में अनाज की 1 से 5 बोरियाँ, शीशे जैसी उलटी रखीं ताकि हर शुरुआत को एक-सा मैदान मिले।',
  '🚩 Your piece': '🚩 आपका मोहरा',
  'Everyone has one surveyor piece on their start cell. Each turn pick a cell of your land joined to your piece, or one step outside it.': 'सबके पास शुरुआती खाने पर एक नापने वाला मोहरा है। हर बारी मोहरे से जुड़ी अपनी ज़मीन का कोई खाना चुनो, या उससे एक कदम बाहर का।',
  '🤫 All at once': '🤫 सब एक साथ',
  'Everyone picks in secret and locks in. When all have locked, or the clock runs out, every pick happens together.': 'सब छिपकर चुनते हैं और लॉक करते हैं। जब सब लॉक कर लें, या घड़ी ख़त्म हो, सारी चालें एक साथ होती हैं।',
  '🏗️ What a pick does': '🏗️ चाल क्या करती है',
  'Empty cell: you claim it at level 1. Your own cell: one level up (3 at most), else your piece just moves there.': 'ख़ाली खाना: स्तर 1 पर आपका। अपना खाना: एक स्तर ऊपर (ज़्यादा से ज़्यादा 3), नहीं तो मोहरा बस वहाँ चलता है।',
  "A rival's cell: one level down. At zero it becomes yours at level 1.": 'विरोधी का खाना: एक स्तर नीचे। शून्य पर वह स्तर 1 पर आपका हो जाता है।',
  '💥 Clashes': '💥 टक्कर',
  "Pieces that pick the same cell all bounce, except that cell's owner.": 'एक ही खाना चुनने वाले सारे मोहरे लौट जाते हैं, उस खाने के मालिक को छोड़कर।',
  "A rival's cell with any piece standing on it is blocked.": 'जिस विरोधी खाने पर कोई भी मोहरा खड़ा हो, वहाँ चाल रुक जाती है।',
  '🏆 Score': '🏆 स्कोर',
  'Each cell scores sacks × level. Most points after the last turn wins; a tie goes to more cells.': 'हर खाना बोरियाँ × स्तर अंक देता है। आख़िरी बारी के बाद सबसे ज़्यादा अंक जीतते हैं; बराबरी पर ज़्यादा खानों वाला।',
  '24 turns for 2 players, 28 for 3, 30 for 4 or 5.': '2 खिलाड़ी हों तो 24 बारियाँ, 3 हों तो 28, 4 या 5 हों तो 30।',
  '⏱️ Time': '⏱️ समय',
  '12 seconds a turn. No lock in time? A simple pick is made for you.': 'हर बारी 12 सेकंड। समय पर लॉक नहीं किया? आपके लिए एक सीधी चाल चल दी जाती है।',
  '👆 Controls': '👆 कंट्रोल',
  'Tap a glowing cell to see what it does, then Lock in. With "Tap again to place" on, a second tap locks it.': 'चमकता खाना टैप करो, देखो वह क्या करेगा, फिर लॉक करो। "दोबारा टैप करके रखो" चालू हो तो दूसरा टैप ही लॉक कर देता है।',
  // lesson
  'Hadd: everyone has one piece on a field of grain sacks (1 to 5 a cell)': 'हद: अनाज की बोरियों वाले मैदान पर सबका एक मोहरा (हर खाने में 1 से 5)',
  'Each turn pick a glowing cell: your land joined to your piece, or one step outside it': 'हर बारी एक चमकता खाना चुनो: मोहरे से जुड़ी आपकी ज़मीन, या उससे एक कदम बाहर',
  'Empty: claim it. Yours: fortify a level. A rival’s: chip a level, take it at zero': 'ख़ाली: क़ब्ज़ा करो। अपना: एक स्तर पक्का करो। विरोधी का: एक स्तर तोड़ो, शून्य पर छीन लो',
  'Everyone locks in at once. Same cell? Both bounce. A cell with a piece is blocked': 'सब एक साथ लॉक करते हैं। एक ही खाना? दोनों लौटते हैं। मोहरे वाला खाना रुका रहता है',
  'Score = sacks × level over your cells. Most points wins; ties go to more cells': 'स्कोर = आपके खानों पर बोरियाँ × स्तर। सबसे ज़्यादा अंक जीतते हैं; बराबरी पर ज़्यादा खाने',
  'How to play Hadd': 'हद कैसे खेलें',
  // 2v2
  'Team blue wins': 'नीली टीम जीती',
  'Team orange wins': 'नारंगी टीम जीती',
  Tie: 'बराबरी',
  own: 'अपने',
  'Game stopped, a team lost its players. No coins moved': 'गेम रुक गया, एक टीम के सारे खिलाड़ी चले गए। कोई सिक्का नहीं गया',
  // server errors
  'Already locked': 'पहले ही लॉक हो चुका',
  // server refusals
  'Pick a cell in your land or one step outside it': 'अपनी ज़मीन का कोई खाना चुनो या उससे एक क़दम बाहर का',
  'Hadd needs 2 to 5 players': 'हद के लिए 2 से 5 खिलाड़ी चाहिए',
};

export const P: Pattern[] = [
  // the announcer
  [/^Hadd: (\d+) turns\. Claim, fortify or chip one cell a turn$/, 'हद: $1 बारियाँ। हर बारी एक खाने पर क़ब्ज़ा करो, बाड़ पक्की करो या बाड़ तोड़ो'],
  [/^Hadd: (\d+) turns$/, 'हद: $1 बारियाँ'],
  [/^Claim, fortify or chip one cell a turn$/, 'हर बारी एक खाने पर क़ब्ज़ा करो, बाड़ पक्की करो या बाड़ तोड़ो'],
  [/^(?!.*\. )You take a cell from (.+)$/, (m) => `आपने ${from(m[1])} एक खाना छीना`],
  [/^(?!.*\. )(.+) takes a cell from (.+)$/, (m) => `${by(m[1])} ${from(m[2])} एक खाना छीना`],
  [/^Game over\. (.+) wins with (\d+) points? \(more cells\) 🎉$/, (m) => `गेम ख़त्म। ${m[1] === 'You' ? 'आप' : m[1]} ${m[2]} ${pts(m[2])} के साथ जीते (ज़्यादा खाने) 🎉`],
  [/^(?!Game over\. )(.+) wins with (\d+) points? \(more cells\) 🎉$/, (m) => `${m[1] === 'You' ? 'आप' : m[1]} ${m[2]} ${pts(m[2])} के साथ जीते (ज़्यादा खाने) 🎉`],
  // 2v2: the end lines and own points
  [/^Game over\. (.+) win with (\d+) points? \(more cells\) 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} ${m[2]} ${pts(m[2])} के साथ जीते (ज़्यादा खाने) 🎉`],
  [/^Game over\. (.+) win with (\d+) points? 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} ${m[2]} ${pts(m[2])} के साथ जीते 🎉`],
  [/^Game over\. Both teams tie with (\d+) points? 🤝$/, (m) => `गेम ख़त्म। दोनों टीमें ${m[1]} ${pts(m[1])} के साथ बराबर 🤝`],
  [/^Game over\. (.+) win 🎉$/, (m) => `गेम ख़त्म। ${pair(m[1])} जीते 🎉`],
  [/^own (\d+)$/, 'अपने $1'],
  // the pick hint
  [/^Claim this (\d) at level 1$/, 'यह $1 वाला खाना स्तर 1 पर लो'],
  [/^Fortify to level (\d)$/, 'बाड़ स्तर $1 तक पक्की करो'],
  [/^(?!.*\. )Capture (.+)'s (\d)$/, (m) => `${of(m[1])} ${m[2]} वाला खाना छीनो`],
  [/^(?!.*\. )Chip (.+)'s cell to level (\d)$/, (m) => `${ofs(m[1])} खाने को स्तर ${m[2]} तक गिराओ`],
  [/^Blocked: (.+)'s piece stands there$/, (m) => `रुकावट: वहाँ ${piece(m[1])} खड़ा है`],
  [/^([+-]?\d+) points if nobody clashes$/, '$1 अंक, अगर टक्कर न हो'],
  // the log
  [/^(?!.*\. )(.+) claimed a (\d)$/, (m) => `${by(m[1])} ${m[2]} वाले खाने पर क़ब्ज़ा किया`],
  [/^(?!.*\. )(.+) fortified a (\d)$/, (m) => `${by(m[1])} ${m[2]} वाले खाने की बाड़ पक्की की`],
  [/^(?!.*\. )(.+) moved$/, (m) => `${piece(m[1])} चला`],
  [/^(?!.*\. )(.+) chipped (your|a rival's|.+'s) (\d)$/, (m) => `${by(m[1])} ${ofs(m[2])} ${m[3]} वाले खाने की बाड़ तोड़ी`],
  [/^(?!.*\. )(?:⚑ )?(.+) took (your|a rival's|.+'s) (\d)$/, (m) => `${m[0].startsWith('⚑') ? '⚑ ' : ''}${by(m[1])} ${of(m[2])} ${m[3]} वाला खाना छीन लिया`],
  [/^(?!.*\. )(.+) bounced$/, (m) => `${piece(m[1])} टकराकर लौटा`],
  [/^(?!.*\. )(.+) was blocked$/, (m) => `${piece(m[1])} रुक गया`],
  // the table
  [/^Turn (\d+) of (\d+): everyone picks in secret$/, 'बारी $1/$2: सब छिपकर चुन रहे हैं'],
  [/^Turn (\d+) of (\d+)$/, 'बारी $1/$2'],
  [/^Turn (\d+) \/ (\d+)$/, 'बारी $1 / $2'],
  [/^Turn (\d+)$/, 'बारी $1'],
  [/^Hadd · (\d+)\/(\d+)$/, 'हद · $1/$2'],
  [/^Locked · waiting for (\d+) more$/, 'लॉक हो गया · $1 और का इंतज़ार'],
  [/^waiting for (\d+) more$/, '$1 और का इंतज़ार'],
  [/^🗺️ (\d+) × (\d+) field · (\d+) turns$/, '🗺️ $1 × $2 मैदान · $3 बारियाँ'],
  [/^🏠 (\d+) cells? · (\d+) points?$/, (m) => `🏠 ${m[1]} ${m[1] === '1' ? 'खाना' : 'खाने'} · ${m[2]} अंक`],
  [/^(\d+) points? · (\d+) cells?$/, (m) => `${m[1]} अंक · ${m[2]} ${m[2] === '1' ? 'खाना' : 'खाने'}`],
  [/^(\d+) cells$/, '$1 खाने'],
  [/^(\d+) seconds left$/, '$1 सेकंड बाकी'],
  [/^Cell (\d+)-(\d+), (\d) sacks, empty$/, 'खाना $1-$2, $3 बोरियाँ, ख़ाली'],
  [/^Cell (\d+)-(\d+), (\d) sacks, (.+) level (\d)(?:, your piece|, (.+)'s piece)?$/, (m) => `खाना ${m[1]}-${m[2]}, ${m[3]} बोरियाँ, ${m[4] === 'You' ? 'आपका' : `${m[4]} का`} स्तर ${m[5]}${m[0].endsWith(', your piece') ? ', आपका मोहरा' : m[6] ? `, ${m[6]} का मोहरा` : ''}`],
  [/^Cell (\d+)-(\d+), (\d) sacks, empty, (.+)'s piece$/, 'खाना $1-$2, $3 बोरियाँ, ख़ाली, $4 का मोहरा'],
];
