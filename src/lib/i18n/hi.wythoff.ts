import type { Dict, Pattern } from './types';

// Wythoff: catalog, lobby options, table, rules, announcer, server errors
export const D: Dict = {
  Wythoff: 'वाइथॉफ़',
  'Two piles: take from one, or the same from both': 'दो ढेर: एक से उठाओ, या दोनों से बराबर',
  // table
  'Take any number from one pile, or the same number from both · last coin wins': 'एक ढेर से कितने भी उठाओ, या दोनों से बराबर · आख़िरी सिक्का जीतता है',
  'Take any number from one pile, or the same number from both': 'एक ढेर से कितने भी उठाओ, या दोनों से बराबर',
  'Pile A': 'ढेर A',
  'Pile B': 'ढेर B',
  Both: 'दोनों',
  'Tap pile A, pile B or Both': 'ढेर A, ढेर B या "दोनों" टैप करो',
  'Pick A, B or Both, then how many': 'A, B या दोनों चुनो, फिर कितने',
  'Both piles equal? Take them all at once with Both': 'दोनों ढेर बराबर? "दोनों" से सब एक साथ उठा लो',
  'Watch out for pairs like 1 and 2, or 3 and 5': '1 और 2, या 3 और 5 जैसी जोड़ियों से बचो',
  'Taking from both is strong when one pile is small': 'जब एक ढेर छोटा हो, तब दोनों से उठाना ताक़तवर है',
  // rules
  '2 · Or both': '2 · या दोनों',
  'Any number from it': 'उससे कितने भी',
  'The same number from each': 'हर ढेर से बराबर',
  'There are two piles of coins: pile A and pile B.': 'सिक्कों के दो ढेर हैं: ढेर A और ढेर B।',
  'On your turn, take any number of coins from one pile, or the same number from both piles at once.': 'अपनी बारी पर एक ढेर से कितने भी सिक्के उठाओ, या दोनों ढेरों से एक साथ बराबर सिक्के।',
  'You must take at least one coin. Whoever takes the last coin wins.': 'कम से कम एक सिक्का उठाना ज़रूरी है। जो आख़िरी सिक्का उठाए, वो जीते।',
  'Pile size: Small is up to 10 coins a pile, Medium up to 16, Big up to 25.': 'ढेर का साइज़: छोटे में हर ढेर 10 तक सिक्के, मध्यम में 16 तक, बड़े में 25 तक।',
  'Tap pile A or pile B, or the Both button between them.': 'ढेर A या ढेर B टैप करो, या उनके बीच का "दोनों" बटन।',
  // server errors
  'Take from one pile or from both': 'एक ढेर से उठाओ या दोनों से',
  'Both piles need coins to take from both': 'दोनों से उठाने के लिए दोनों ढेरों में सिक्के चाहिए',
  'That pile is empty': 'वो ढेर ख़ाली है',
  'Wythoff needs 2 players': 'वाइथॉफ़ के लिए 2 खिलाड़ी चाहिए',
};

export const P: Pattern[] = [
  [/^Up to (\d+)$/, '$1 तक'],
  [/^Take (\d+) \+ (\d+)$/, '$1 + $2 उठाओ'],
  [/^Pile ([AB]) (\d+)$/, 'ढेर $1 $2'],
  [/^Pile ([AB]): (\d+) coins?$/, 'ढेर $1: $2 सिक्के'],
  [/^(.+) took (\d+) from pile ([AB])$/, '$1 ने ढेर $3 से $2 उठाए'],
  [/^(.+) took (\d+) from both piles$/, '$1 ने दोनों ढेरों से $2-$2 उठाए'],
];
