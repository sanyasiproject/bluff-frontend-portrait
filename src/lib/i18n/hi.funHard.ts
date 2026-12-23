import type { Dict, Pattern } from './types';

// paid extras: the week's hard mission. The same file in both apps.
export const D: Dict = {
  'Hard mission of the week': 'इस हफ़्ते का मुश्किल मिशन',
  "If you don't finish in time, your coins are gone": 'समय पर पूरा नहीं किया तो आपके सिक्के गए',
  'The prize is XP only, no coins': 'इनाम में सिर्फ़ XP मिलता है, सिक्के नहीं',
  'Start this mission': 'यह मिशन शुरू करें',
  // 'Time is up' is in hi.cupsOpen.ts
  'You finished the hard mission!': 'आपने मुश्किल मिशन पूरा कर लिया!',
  // the missions (HARD_MISSIONS in types.ts)
  'Win 30 games': '30 गेम जीतें',
  'Finish 80 games': '80 गेम पूरे करें',
  'Win 12 games with a friend at the table': 'टेबल पर दोस्त के साथ 12 गेम जीतें',
  'Finish 30 games with friends': 'दोस्तों के साथ 30 गेम पूरे करें',
};

export const P: Pattern[] = [
  [/^Prize: \+([\d,]+) XP and a 🔥 on your profile$/, 'इनाम: +$1 XP और आपकी प्रोफ़ाइल पर 🔥'],
  [/^It runs for (\d+) days from the moment you buy it$/, 'ख़रीदते ही शुरू होकर $1 दिन चलेगा'],
  [/^\+([\d,]+) XP and a 🔥 are yours$/, '+$1 XP और 🔥 आपके हुए'],
  [/^You can buy the next one in (\d.*)$/, (m, tr) => `अगला ${tr(m[1])} बाद ख़रीद सकते हैं`],
  // only a time of its own shape, so "3 left" elsewhere stays as it is
  [/^(\d+d(?: \d+h)?|\d+h(?: \d+m)?|\d+m) left$/, (m, tr) => `${tr(m[1]).replace(/(\d+) घंटे/, (h, n) => (n === '1' ? '1 घंटा' : h))} बाकी`],
  [/^(\d+) hard missions? finished$/, (m) => `${m[1]} मुश्किल मिशन ${m[1] === '1' ? 'पूरा किया' : 'पूरे किए'}`],
  // the server's line
  [/^You already have a hard mission\. You can buy the next one (\d+) days after you bought it$/, 'आपके पास पहले से एक मुश्किल मिशन है। अगला इसे ख़रीदने के $1 दिन बाद मिलेगा'],
];
