import type { Dict, Pattern } from './types';

// cups: one voice for everyone in a cup (players and watchers), the people list and the host's tools
export const D: Dict = {
  '🎧 Cup voice': '🎧 कप की आवाज़',
  "Everyone in this cup can hear each other, in any match. Other cups can't hear you.": 'इस कप में सब एक-दूसरे को सुन सकते हैं, किसी भी मैच में हों। दूसरे कप वाले आपको नहीं सुन सकते।',
  '🗣️ Watchers can talk': '🗣️ देखने वाले बोल सकते हैं',
  'Nobody is in the voice yet.': 'अभी कोई आवाज़ में नहीं है।',
  Host: 'होस्ट',
  Player: 'खिलाड़ी',
  Watching: 'देख रहे हैं',
  'Turn mic off': 'माइक बंद करें',
  'Allow mic': 'माइक चालू होने दें',
  Done: 'हो गया',
  'The host turned your mic off in this cup': 'होस्ट ने इस कप में आपका माइक बंद किया है',
  'The host lets only players talk in this cup': 'इस कप में होस्ट सिर्फ़ खिलाड़ियों को बोलने देता है',
  'Turn cup voice on first': 'पहले कप की आवाज़ चालू करें',
  'They left the cup voice': 'वे कप की आवाज़ से चले गए',
  'Only the host can do that': 'यह सिर्फ़ होस्ट कर सकता है',
  "You can't turn off your own mic here": 'यहाँ आप अपना माइक बंद नहीं कर सकते',
  'Voice is turned off in cups for now': 'कप में आवाज़ अभी बंद है',
  '10 mics are on already. Try again when someone turns theirs off': '10 माइक पहले से चालू हैं। किसी के माइक बंद करने पर फिर कोशिश करें',
  'Could not turn voice on': 'आवाज़ चालू नहीं हो सकी',
  'Could not turn the mic on': 'माइक चालू नहीं हो सका',
  // the whole cup over a match
  Cup: 'कप',
  '🏆 See the whole cup ›': '🏆 पूरा कप देखें ›',
  // admin 🏆 Cups
  'Every cup in the lobby or running. Open one to see every match, the bracket or table and the players, and 👀 Watch any match. No host approval needed.': 'लॉबी में या चल रहे सभी कप। किसी को खोलें और हर मैच, ब्रैकेट या टेबल और खिलाड़ी देखें, और 👀 कोई भी मैच देखें। होस्ट की इजाज़त नहीं चाहिए।',
  '👀 Open cup ›': '👀 कप खोलें ›',
  'No cups right now.': 'अभी कोई कप नहीं।',
  Running: 'चल रहा है',
  Lobby: 'लॉबी',
};

export const P: Pattern[] = [
  [/^🎙️ (\d+) of (\d+) mics on$/, '🎙️ $2 में से $1 माइक चालू'],
  [/^🎙️ (.+)$/, (m, tr) => `🎙️ ${tr(m[1])}`],
  [/^(\d+) in · (\d+)\/(\d+) 🎙️$/, '$1 अंदर · $2/$3 🎙️'],
];
