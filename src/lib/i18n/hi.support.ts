import type { Dict, Pattern } from './types';

// Asking the admins for a password change (Profile → Settings, the Forgot password screen) and support chats in Friends (Upright)
// since Contact admin: its card and sheet, the one Support chat and the game's own notice in it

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
  // Contact admin (Profile → Settings, and the sheet in the Support chat)
  '✉️ Contact admin': '✉️ एडमिन को लिखो',
  'Your message goes to the admins. You can write once a day.': 'आपका मैसेज एडमिन के पास जाता है। दिन में एक बार लिख सकते हो।',
  'What is it about?': 'किस बारे में है?',
  '🔑 Password help': '🔑 पासवर्ड में मदद',
  '🚩 Report a player': '🚩 खिलाड़ी की शिकायत',
  '💬 Something else': '💬 कुछ और',
  'Your message': 'आपका मैसेज',
  'What do you need? You can leave this empty': 'क्या मदद चाहिए? इसे ख़ाली भी छोड़ सकते हो',
  'Who is it, and what happened?': 'कौन है, और क्या हुआ?',
  'Write your message': 'अपना मैसेज लिखो',
  'Send this to the admins?': 'यह एडमिन को भेजें?',
  'You can write only once a day.': 'दिन में सिर्फ़ एक बार लिख सकते हो।',
  'Sent ✓ The admins will answer in 💬 Messages': 'भेज दिया ✓ एडमिन 💬 मैसेज में जवाब देंगे',
  'You wrote to the admins. They will answer in 💬 Messages': 'आपने एडमिन को लिखा है। वो 💬 मैसेज में जवाब देंगे',
  // the server's answers to a contact message
  'Pick what your message is about': 'चुनो कि मैसेज किस बारे में है',
  'Too many requests, try again in a minute': 'बहुत ज़्यादा कोशिशें, एक मिनट बाद फिर कोशिश करो',
  // the one Support chat (not an account)
  Support: 'सहायता',
  'Message Support': 'सहायता को मैसेज',
  'No messages yet': 'अभी कोई मैसेज नहीं',
  "Notices from the game show here. You can't reply": 'गेम की सूचनाएँ यहाँ दिखती हैं। आप जवाब नहीं दे सकते',
  // the game's own notice in the Support thread (LOGIN_ALERT_TEXT)
  "⚠️ Someone tried to log in to your account many times today. If it wasn't you, ask the admins for a reset code: Profile → Settings → Request password change.":
    '⚠️ आज किसी ने आपके अकाउंट में कई बार लॉग इन करने की कोशिश की। अगर वो आप नहीं थे, तो एडमिन से रीसेट कोड माँगें: प्रोफ़ाइल → सेटिंग्स → पासवर्ड बदलने की रिक्वेस्ट।',
  "⚠️ Someone tried to log in to your account many times today. If it wasn't you, ask the admins for a password reset code: Profile → Settings → Contact admin → Password help.":
    '⚠️ आज किसी ने आपके अकाउंट में कई बार लॉग इन करने की कोशिश की। अगर वो आप नहीं थे, तो एडमिन से पासवर्ड रीसेट कोड माँगें: प्रोफ़ाइल → सेटिंग्स → एडमिन को लिखो → पासवर्ड में मदद।',
  "⚠️ Someone tried to log in to your account many times today. If it wasn't you, change your password to a strong one: Profile → Settings → Change password.":
    '⚠️ आज किसी ने आपके अकाउंट में कई बार लॉग इन करने की कोशिश की। अगर वो आप नहीं थे, तो अपना पासवर्ड बदलकर मज़बूत रखो: प्रोफ़ाइल → सेटिंग्स → पासवर्ड बदलो।',
};

export const P: Pattern[] = [
  [/^Asked at (.+) · you can ask again today at (.+)$/, 'पूछा: $1 · आज $2 के बाद फिर पूछ सकते हो'],
  [/^Asked at (.+) · you can ask again tomorrow at (.+)$/, 'पूछा: $1 · कल $2 के बाद फिर पूछ सकते हो'],
  [/^Asked at (.+) · you can ask again on (.+)$/, 'पूछा: $1 · $2 के बाद फिर पूछ सकते हो'],
  // Contact admin: when the next message may go, and the server's refusals
  [/^You can write again today at (.+)$/, 'आज $1 के बाद फिर लिख सकते हो'],
  [/^You can write again tomorrow at (.+)$/, 'कल $1 के बाद फिर लिख सकते हो'],
  [/^You can write again on (.+)$/, '$1 को फिर लिख सकते हो'],
  [/^You asked already\. Try again after (.+)$/, 'आप पहले ही लिख चुके हो। $1 के बाद फिर कोशिश करो'],
  [/^Write at least (\d+) characters$/, 'कम से कम $1 अक्षर लिखो'],
];
