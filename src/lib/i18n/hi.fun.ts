import type { Dict, Pattern } from './types';

const by = (n: string) => (n === 'You' ? 'आपने' : `${n} ने`);

// paid extras: the pay button, the chat tray's Fun side, sounds, big messages and throwing back. The same file in both apps.
export const D: Dict = {
  // the pay button
  'Log in to buy': 'ख़रीदने के लिए लॉग इन करें',
  // the chat tray's Fun side
  Fun: 'मस्ती',
  'Log in to buy these': 'इन्हें ख़रीदने के लिए लॉग इन करें',
  'Tap again': 'फिर दबाएँ',
  'Your words fill every screen for 3 seconds': 'आपकी बात 3 सेकंड सबकी स्क्रीन पर बड़ी दिखेगी',
  'Type your big message': 'अपना बड़ा मैसेज लिखें',
  'Show it to everyone': 'सबको दिखाएँ',
  'First tap: only you hear it': 'पहली बार दबाने पर सिर्फ़ आप सुनेंगे',
  'Pick one, then tap it again': 'एक चुनें, फिर उसी को दोबारा दबाएँ',
  Dhol: 'ढोल',
  'Drum roll': 'ड्रम रोल',
  'Sad trombone': 'उदास बाजा',
  'Cycle horn': 'साइकिल का भोंपू',
  Crickets: 'झींगुर',
  'Air horn': 'एयर हॉर्न',
  Whistle: 'सीटी',
  Clapping: 'तालियाँ',
  'Ba-dum-tss': 'बा-डम-टिस',
  'Dun dun DUN': 'धन धन धनाक',
  'Truck horn': 'ट्रक का हॉर्न',
  'Pressure cooker': 'प्रेशर कुकर',
  'School bell': 'स्कूल की घंटी',
  'Cash register': 'गल्ला',
  'Wrong answer': 'ग़लत जवाब',
  Crackers: 'पटाखे',
  Ghungroo: 'घुँघरू',
  // the server's refusals (COIN_TEXT)
  'This is switched off right now': 'यह अभी बंद है',
  'Not in cups, ranked games or games with a stake': 'कप, रैंक वाले और दांव वाले गेम में नहीं',
  "You can't buy this right now": 'इसे अभी नहीं ख़रीद सकते',
  'Too late. Your coins came back': 'देर हो गई। आपके सिक्के वापस आ गए',
  'One moment, your last tap is still being paid': 'एक पल रुकें, पिछली ख़रीद अभी पूरी हो रही है',
  'Wait until the last sound is over': 'पिछली आवाज़ पूरी होने दें',
  'Wait a few seconds after the last big message': 'पिछले बड़े मैसेज के बाद कुछ सेकंड रुकें',
  'Big messages have to wait until this fast game is over': 'यह तेज़ गेम पूरा होने के बाद ही बड़ा मैसेज भेज सकते हैं',
  "There's nobody to throw at": 'फेंकने के लिए कोई नहीं है',
  'Too late to throw back': 'वापस फेंकने में देर हो गई',
};

export const P: Pattern[] = [
  [/^Tap again to pay 🪙 ([\d,]+)$/, '🪙 $1 देने के लिए फिर दबाएँ'],
  [/^You need 🪙 ([\d,]+)$/, '🪙 $1 चाहिए'],
  [/^Sounds everyone hears · 🪙 ([\d,]+) each$/, 'आवाज़ जो सब सुनेंगे · हर बार 🪙 $1'],
  [/^Throw at everyone · (\d+) players?, 🪙 ([\d,]+)$/, 'सब पर फेंकें · $1 खिलाड़ी, 🪙 $2'],
  [/^Tap (\S+) again to pay 🪙 ([\d,]+)$/, '🪙 $2 देने के लिए $1 फिर दबाएँ'],
  // the server's refusals (COIN_TEXT)
  [/^This costs ([\d,]+) coins now\. Tap again if that's fine$/, 'अब इसके $1 सिक्के लगते हैं। ठीक है तो फिर दबाएँ'],
  [/^You need ([\d,]+) coins for this$/, 'इसके लिए $1 सिक्के चाहिए'],
  [/^Big messages can be up to (\d+) characters$/, 'बड़ा मैसेज ज़्यादा से ज़्यादा $1 अक्षर का हो सकता है'],
  [/^Log in to buy this: it costs ([\d,]+) coins$/, 'इसके $1 सिक्के लगते हैं, ख़रीदने के लिए लॉग इन करें'],
  // room notes, so everyone sees who threw (EXTRA_NOTES)
  [/^(.+) threw (\S+) at everyone$/, (m) => `${by(m[1])} सब पर ${m[2]} फेंका`],
  [/^(.+) threw (\d+) (\S+) back at (.+)$/, (m) => `${by(m[1])} ${m[4] === 'You' ? 'आप' : m[4]} पर वापस ${m[2]} ${m[3]} फेंके`],
];
