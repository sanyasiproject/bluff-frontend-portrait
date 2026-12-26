import type { Dict, Pattern } from './types';

// since 2026-12-26 (Upright): the password request card and the day's count of messages to the admins (Profile → Settings,
// the Support chat), and the admin page's 📨 Queries tab with its thread

export const D: Dict = {
  'This is your own message. Another admin can answer it': 'यह आपका अपना मैसेज है। कोई दूसरा एडमिन इसका जवाब दे सकता है',
  // Profile → Settings: the request card and the contact card
  '🔑 Request password change': '🔑 पासवर्ड बदलने की माँग',
  'Forgot it or want a new one? Ask the admins. They send you a reset code.': 'पासवर्ड भूल गए या नया चाहिए? एडमिन से कहो। वो आपको रीसेट कोड भेजेंगे।',
  'Your message goes to the admins. They answer in 💬 Messages.': 'आपका मैसेज एडमिन के पास जाता है। वो 💬 मैसेज में जवाब देते हैं।',
  // admin page: the Queries tab
  Queries: 'सवाल',
  'Messages from players. Any admin can answer. The player sees the answer from Support.': 'खिलाड़ियों के मैसेज। कोई भी एडमिन जवाब दे सकता है। खिलाड़ी को जवाब सहायता की ओर से दिखता है।',
  'No messages from players yet': 'अभी खिलाड़ियों का कोई मैसेज नहीं',
  '🚩 Report': '🚩 शिकायत',
  '💬 Message': '💬 मैसेज',
  'Load more': 'और दिखाओ',
  // the thread
  'Open player': 'खिलाड़ी खोलो',
  Blocked: 'ब्लॉक',
  'Reset code on': 'रीसेट कोड चालू',
  '(admin)': '(एडमिन)',
  'Reply to the player': 'खिलाड़ी को जवाब लिखो',
};

export const P: Pattern[] = [
  [/^(\d+) of (\d+) messages left today$/, 'आज $2 में से $1 मैसेज बाकी'],
  // CONTACT_LIMIT_TEXT, also the server's 429
  [/^You can write to the admins (\d+) times a day\. Try again tomorrow$/, 'एडमिन को दिन में $1 बार लिख सकते हो। कल फिर कोशिश करो'],
  [/^Joined (.+)$/, 'जुड़े: $1'],
];
