import type { Dict, Pattern } from './types';

// admin page: the Rooms tab, and what players see when an admin closes their room or removes them
export const D: Dict = {
  // a watcher in the admin Rooms list
  'Waiting for a seat': 'सीट का इंतज़ार',
  'They stop watching and go back to Home at once.': 'वे देखना बंद करके तुरंत होम पर लौट जाएँगे।',
  Rooms: 'रूम',
  '1 room open': '1 रूम खुला',
  'Needs a newer server': 'इसके लिए नया सर्वर चाहिए',
  Started: 'शुरू हुआ',
  Opened: 'खुला',
  'Close room': 'रूम बंद करें',
  'No one seated': 'कोई बैठा नहीं',
  'Everyone in it goes back to Home. The game stops and nobody wins or loses coins.': 'इसमें सब होम पर लौट जाएँगे। गेम रुक जाएगा और कोई कॉइन न जीतेगा न हारेगा।',
  'Everyone in it goes back to Home.': 'इसमें सब होम पर लौट जाएँगे।',
  'They go back to Home at once and pay nothing.': 'वे तुरंत होम पर लौट जाएँगे और कुछ नहीं चुकाएँगे।',
  'That room is not open any more': 'वह रूम अब खुला नहीं है',
  'That player is not in the room any more': 'वह खिलाड़ी अब रूम में नहीं है',
  'Rooms are not available on this server': 'इस सर्वर पर रूम की सूची नहीं है',
  'Admins only': 'सिर्फ़ एडमिन के लिए',
  'This room was closed by an admin.': 'इस कमरे को एक एडमिन ने बंद कर दिया।',
  'An admin removed you from this room.': 'एक एडमिन ने आपको इस कमरे से हटा दिया।',
  'An admin closed the room': 'एक एडमिन ने कमरा बंद किया',
};

export const P: Pattern[] = [
  [/^(\d+) rooms open$/, '$1 रूम खुले'],
  [/^(\d+) watching$/, '$1 देख रहे'],
  [/^Close room ([A-Z]{4})\?$/, 'रूम $1 बंद करें?'],
  [/^Remove (.+) from room ([A-Z]{4})\?$/, '$1 को रूम $2 से हटाएँ?'],
  [/^(.+) was removed by an admin$/, '$1 को एक एडमिन ने हटा दिया'],
];
