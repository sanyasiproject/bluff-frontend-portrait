import type { Dict, Pattern } from './types';

// opening the other app (Wide ↔ Upright) with the same login and seat
export const D: Dict = {
  'Open Game Baithak Wide': 'Game Baithak Wide खोलें',
  'Open Game Baithak Upright': 'Game Baithak Upright खोलें',
  'Switch to the Wide app': 'Wide ऐप पर जाएँ',
  'Switch to the Upright app': 'Upright ऐप पर जाएँ',
  'For a phone held sideways. Your login comes along': 'आड़े पकड़े फ़ोन के लिए। आपका लॉगिन साथ आएगा',
  'For a phone held upright. Your login comes along': 'सीधे पकड़े फ़ोन के लिए। आपका लॉगिन साथ आएगा',
  'Continue in the Wide app': 'Wide ऐप में जारी रखें',
  'Continue in the Upright app': 'Upright ऐप में जारी रखें',
  'Your login and your seat come along': 'आपका लॉगिन और आपकी सीट साथ आएँगे',
  'Your seat comes along': 'आपकी सीट साथ आएगी',
  'Now hold your phone upright': 'अब फ़ोन सीधा पकड़ें',
  'Coming over from Wide…': 'Wide से आ रहे हैं…',
  'Coming over from Upright…': 'Upright से आ रहे हैं…',
  'Log in here once': 'यहाँ एक बार लॉग इन करें',
  'Your login could not come along this time. Log in here and this app remembers you.':
    'इस बार आपका लॉगिन साथ नहीं आ सका। यहाँ लॉग इन करें, फिर यह ऐप आपको याद रखेगा।',
  'Your seat could not come along': 'आपकी सीट साथ नहीं आ सकी',
  'Or go back to Wide and tap the button again in a minute': 'या Wide पर वापस जाएँ और एक मिनट बाद बटन फिर दबाएँ',
  'Or go back to Upright and tap the button again in a minute': 'या Upright पर वापस जाएँ और एक मिनट बाद बटन फिर दबाएँ',
  'Go back to Wide to keep playing': 'खेल जारी रखने के लिए Wide पर वापस जाएँ',
  'Go back to Upright to keep playing': 'खेल जारी रखने के लिए Upright पर वापस जाएँ',
  'Back to Wide': 'Wide पर वापस जाएँ',
  'Back to Upright': 'Upright पर वापस जाएँ',
  'Stay here': 'यहीं रहें',
  'Open Wide': 'Wide खोलें',
  'Open Upright': 'Upright खोलें',
  'Yes, continue': 'हाँ, जारी रखें',
  'Not me': 'यह मैं नहीं हूँ',
};

export const P: Pattern[] = [
  [/^Continue as (.+)\?$/, '$1 के नाम से जारी रखें?'],
  [/^Take your seat in room ([A-Z]{4})\?$/, 'रूम $1 में अपनी सीट लें?'],
  [/^You're logged in here as (.+)$/, 'यहाँ आप $1 के नाम से लॉग इन हैं'],
  [/^Taking your seat in room ([A-Z]{4})…$/, 'रूम $1 में आपकी सीट ले रहे हैं…'],
  [/^Your seat in room ([A-Z]{4}) comes along$/, 'रूम $1 में आपकी सीट साथ आएगी'],
  [/^You leave the table in room ([A-Z]{4})$/, 'आप रूम $1 की टेबल से हट जाएँगे'],
  [/^(.+) leaves the table in room ([A-Z]{4})$/, '$1 रूम $2 की टेबल से हट जाएँगे'],
  [/^Stay as (.+)$/, '$1 ही रहें'],
];
