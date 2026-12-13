import type { Dict, Pattern } from './types';

// Asking the admins for a password change (Profile → Settings, the Forgot password screen) and support chats in Friends (Upright)

export const D: Dict = {
  // Profile → Settings
  '🔑 Password': '🔑 पासवर्ड',
  'Forgot or want to change your password? Ask the admins.': 'पासवर्ड भूल गए या बदलना है? एडमिन से कहो।',
  'Request password change': 'पासवर्ड बदलने की माँग करो',
  'Ask the admins for a password change?': 'एडमिन से पासवर्ड बदलने को कहें?',
  "Every admin gets a message from you. They'll reply in 💬 Messages with a code.": 'हर एडमिन को आपका मैसेज जाएगा। वो 💬 मैसेज में एक कोड भेजेंगे।',
  'Sent ✓ An admin will message you in 💬 Messages.': 'भेज दिया ✓ कोई एडमिन आपको 💬 मैसेज में लिखेगा।',
  'You asked a moment ago. Please wait a while and try again.': 'आपने अभी-अभी पूछा था। थोड़ी देर बाद फिर कोशिश करो।',
  // the Forgot password screen
  'No code yet? Ask the admins': 'अभी कोड नहीं है? एडमिन से माँगो',
  '🔑 Ask the admins for a code': '🔑 एडमिन से कोड माँगो',
  'Your username': 'आपका यूज़रनेम',
  'Send request': 'माँग भेजो',
  'If that account exists, the admins have been told. Ask them for the 6-digit code.': 'अगर यह अकाउंट है, तो एडमिन को बता दिया गया है। उनसे 6 अंकों का कोड माँगो।',
  // support chats
  '🛟 Support': '🛟 सहायता',
  '🛟 Admin': '🛟 एडमिन',
  'Players who asked for help. Make a reset code on their admin page, then send it in the chat.': 'जिन खिलाड़ियों ने मदद माँगी। उनके एडमिन पेज पर रीसेट कोड बनाओ, फिर चैट में भेजो।',
  'Admin page': 'एडमिन पेज',
  'This chat closed. Request again from Settings if you still need help': 'यह चैट बंद हो गई। अब भी मदद चाहिए तो सेटिंग्स से फिर माँगो',
};

export const P: Pattern[] = [
  [/^Asked at (.+) · you can ask again today at (.+)$/, 'पूछा: $1 · आज $2 के बाद फिर पूछ सकते हो'],
  [/^Asked at (.+) · you can ask again tomorrow at (.+)$/, 'पूछा: $1 · कल $2 के बाद फिर पूछ सकते हो'],
  [/^Asked at (.+) · you can ask again on (.+)$/, 'पूछा: $1 · $2 के बाद फिर पूछ सकते हो'],
];
