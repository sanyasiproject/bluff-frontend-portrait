import type { Dict, Pattern } from './types';

// Bingo: catalog, lobby options, table, rules, announcer, profile (the bingo app owner fills the rest)
export const D: Dict = {
  Bingo: 'बिंगो',
  'Fill your grid, call numbers, light up B-I-N-G-O': 'ग्रिड भरो, नंबर बोलो, B-I-N-G-O जलाओ',
  'Arrange 1 to 25, call numbers; 5 lines is BINGO': '1 से 25 जमाओ, नंबर बोलो; 5 लाइन मतलब बिंगो',
  // lobby options
  'Setup time': 'सजाने का टाइम',
  // rules sheet pictures (Upright)
  'Arrange 1 to 25 on your grid': 'अपनी ग्रिड पर 1 से 25 जमाओ',
  'Take turns calling a number': 'बारी-बारी एक नंबर बोलो',
  'Called numbers mark every grid': 'बोला गया नंबर सबकी ग्रिड पर कटता है',
  '5 lines lights B-I-N-G-O and wins': '5 लाइन से B-I-N-G-O जलता है और जीत',
  // table
  'Shuffling the numbers…': 'नंबर फेंटे जा रहे हैं…',
  BINGO: 'बिंगो',
  'Grids ready. You call first': 'ग्रिड तैयार। पहला नंबर आप बोलो',
  'BINGO! You win': 'बिंगो! आप जीते',
  'Players are arranging their grids': 'खिलाड़ी अपनी ग्रिड जमा रहे हैं',
  'Waiting for the others…': 'बाकी सबका इंतज़ार…',
  'Arrange your grid': 'अपनी ग्रिड जमाओ',
  'Calling…': 'बोल रहे हैं…',
  'Your turn: call a number': 'आपकी बारी: एक नंबर बोलो',
  'Called numbers': 'बोले गए नंबर',
  '5 lines is BINGO': '5 लाइन मतलब बिंगो',
  'Nobody else can see your grid': 'आपकी ग्रिड कोई और नहीं देख सकता',
  'No calls yet': 'अभी कोई नंबर नहीं बोला',
  'Your grid': 'आपकी ग्रिड',
  'Empty cell': 'खाली खाना',
  'Recent calls': 'हाल के नंबर',
  // setup
  'Your grid is locked': 'आपकी ग्रिड लॉक हो गई',
  'Time is up': 'टाइम ख़त्म',
  'Next number': 'अगला नंबर',
  'All 25 placed': 'सभी 25 लग गए',
  'Auto-fill': 'अपने आप भरो',
  'Waiting for the others to get ready…': 'बाकी सबके तैयार होने का इंतज़ार…',
  'Happy with it? Tap Ready': 'पसंद आई? तैयार दबाओ',
  'Tap a cell to place the next number. Tap a number to take it back': 'खाने पर टैप करो तो अगला नंबर लगेगा। नंबर पर टैप करो तो वह हट जाएगा',
  'Tap a cell to place the next number': 'खाने पर टैप करो तो अगला नंबर लगेगा',
  'Tap a number to take it back': 'नंबर पर टैप करो तो वह हट जाएगा',
  // rules
  'Arrange the numbers 1 to 25 on your grid. Nobody else can see it.': 'अपनी ग्रिड पर 1 से 25 तक के नंबर जमाओ। इसे कोई और नहीं देख सकता।',
  'Then take turns calling a number.': 'फिर बारी-बारी एक नंबर बोलो।',
  'Every called number is crossed on every grid.': 'बोला गया हर नंबर सबकी ग्रिड पर कट जाता है।',
  'Each full row, column or diagonal lights a letter of B-I-N-G-O.': 'हर पूरी पंक्ति, कॉलम या तिरछी लाइन से B-I-N-G-O का एक अक्षर जलता है।',
  'The first to light all 5 wins.': 'जो सबसे पहले पाँचों जलाए, वह जीता।',
  'If two get BINGO on the same call, the caller wins, else the next one after the caller.': 'एक ही नंबर पर दो लोगों का बिंगो हो तो बोलने वाला जीतता है, नहीं तो बोलने वाले के बाद वाला अगला।',
  'Setup: tap a cell to place the next number, tap a number to take it back, or use Auto-fill. Then tap Ready.': 'सजाते समय: खाने पर टैप करो तो अगला नंबर लगेगा, नंबर पर टैप करो तो हटेगा, या अपने आप भरो दबाओ। फिर तैयार दबाओ।',
  'Your turn: tap any number on your grid that is not crossed yet to call it.': 'आपकी बारी: अपनी ग्रिड का कोई भी बिना कटा नंबर टैप करके बोलो।',
  // the redesigned table: the caller's bar, the call flash, the end cards, the illustrated rules
  'You called': 'आपने बोला',
  'You win!': 'आप जीते!',
  "Everyone's cards": 'सबके कार्ड',
  '✅ Ready': '✅ तैयार',
  'Tap a cell for the next number, tap again to take it back, or Auto-fill. Nobody else sees your grid.':
    'अगले नंबर के लिए खाने पर टैप करो, हटाने के लिए फिर टैप करो, या अपने आप भरो। आपकी ग्रिड कोई और नहीं देखता।',
  'On your turn, tap any number on your grid that is not crossed yet.': 'अपनी बारी पर अपनी ग्रिड का कोई भी बिना कटा नंबर टैप करो।',
  "The same number is crossed on everyone's grid, wherever they put it.": 'वही नंबर सबकी ग्रिड पर कटता है, चाहे उन्होंने उसे कहीं भी रखा हो।',
  'Each full row, column or diagonal lights one letter. Light all 5 first to win.': 'हर पूरी पंक्ति, कॉलम या तिरछी लाइन एक अक्षर जलाती है। सबसे पहले पाँचों जलाओ और जीतो।',
  'Each turn has a timer. If it runs out, a number is called for you.': 'हर बारी का टाइमर होता है। टाइम ख़त्म हुआ तो आपकी जगह एक नंबर बोल दिया जाता है।',
  'A grid being filled in': 'ग्रिड भरी जा रही है',
  'Tap a number to call it': 'नंबर बोलने के लिए उस पर टैप करो',
  'The called number is marked on every grid': 'बोला गया नंबर हर ग्रिड पर कटता है',
  'Finished lines light the letters': 'पूरी लाइनें अक्षर जलाती हैं',
  // server errors
  'Setup is over': 'सजाने का टाइम ख़त्म हो गया',
  'Put each number 1 to 25 once': '1 से 25 तक हर नंबर एक बार लगाओ',
  'Arrange your grid first': 'पहले अपनी ग्रिड जमाओ',
  'Pick a number from 1 to 25': '1 से 25 में से कोई नंबर चुनो',
  'That number was already called': 'यह नंबर पहले ही बोला जा चुका है',
};

export const P: Pattern[] = [
  [/^➖ (\d+) lines · 📣 (\d+) calls$/, '➖ $1 लाइन · 📣 $2 नंबर बोले'],
  // table
  [/^Grids ready\. (.+) calls first$/, 'ग्रिड तैयार। पहला नंबर $1 बोलेंगे'],
  [/^BINGO! (.+) wins$/, 'बिंगो! $1 जीते'],
  [/^New line! (\d+) of (\d+)$/, 'नई लाइन! $2 में से $1'],
  [/^(.+) needs one more line$/, '$1 को बस एक लाइन और चाहिए'],
  [/^Time up: (\d+) was called for you$/, 'टाइम ख़त्म: आपके लिए $1 बोला गया'],
  [/^(.+) called (\d+)$/, '$1 ने $2 बोला'],
  [/^(\d+)s a call$/, 'हर नंबर के $1 सेकंड'],
  [/^(\d+) lines$/, '$1 लाइन'],
  [/^(\d+) numbers called$/, '$1 नंबर बोले गए'],
  [/^(\d+) of 5 letters$/, '5 में से $1 अक्षर'],
  [/^(.+): (\d+) lines$/, '$1: $2 लाइन'],
  [/^(.+) \(time up\)$/, '$1 (टाइम ख़त्म)'],
  // not "Game over. X wins": that splits at the full stop
  [/^(?!Game over\. )(.+) wins$/, '$1 जीते'],
  [/^(\d+) calls$/, '$1 नंबर बोले'],
  [/^(.+) called$/, '$1 ने बोला'],
  [/^(\d+) seconds left$/, '$1 सेकंड बाकी'],
  // the server's announcer
  [/^(.+) calls (\d+)$/, '$1 ने $2 बोला'],
];
