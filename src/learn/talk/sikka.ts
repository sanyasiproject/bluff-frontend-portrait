// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Sikka Line together. You play red and Asha plays blue. Taking turns, you each drop one coin into the stand.', 'नमस्ते! चलिए, सिक्का लाइन खेलना सीखते हैं। आपका रंग लाल है, आशा का नीला। बारी-बारी से सब स्टैंड में एक सिक्का गिराते हैं।'],
    ['Look, three of your red coins are already lined up. Just one more in this place and you win.', 'देखिए, आपके तीन लाल सिक्के पहले से एक लाइन में हैं। बस यहाँ एक और, और जीत आपकी।'],
    ['You drop it, and that makes four in a line. The game is yours right away!', 'आपने सिक्का गिराया और चार की लाइन बन गई। आप उसी वक़्त जीत गए!'],
  ],
  turn: [
    ['Your turn now. All you pick is the column. The red openings show where your coin can go in.', 'अब आपकी बारी। आपको बस कॉलम चुनना है। लाल खाँचे बताते हैं कि सिक्का कहाँ डाल सकते हैं।'],
    ['Touch a column, and the coin slides down to the lowest empty place. This one goes right to the bottom.', 'किसी कॉलम को छूइए, सिक्का सबसे नीचे वाली ख़ाली जगह तक फिसल जाता है। यहाँ वह तली में पहुँचा।'],
    ['Asha chooses that same column, so her coin comes to rest on top of yours.', 'आशा भी वही कॉलम चुनती है, तो उसका सिक्का आपके सिक्के के ऊपर टिक जाता है।'],
    ['Once in, a coin stays put. The next one dropped here will sit one place higher.', 'एक बार गिरा सिक्का हिलता नहीं। यहाँ अगला सिक्का एक जगह ऊपर रुकेगा।'],
    ['This column has filled up, so its opening looks dark. Choose a different one.', 'यह कॉलम पूरा भर चुका है, इसलिए इसका खाँचा गहरा है। कोई दूसरा कॉलम चुनिए।'],
  ],
  lines: [
    ['A line can go four ways. First is sideways, four coins next to each other.', 'लाइन चार तरह से बन सकती है। पहली आड़ी, चार सिक्के अगल-बगल।'],
    ['Second is straight up, four coins stacked one over another.', 'दूसरी खड़ी, चार सिक्के एक के ऊपर एक।'],
    ['Third is slanting, climbing like stairs towards the right.', 'तीसरी तिरछी, सीढ़ी की तरह दाईं ओर चढ़ती हुई।'],
    ['Fourth slants the other way, towards the left, and it wins just as well.', 'चौथी उलटी तरफ़, बाईं ओर तिरछी, और इससे भी उतनी ही पक्की जीत है।'],
    ['Four is the least you need. If you end up with five in a line, you still win.', 'कम से कम चार चाहिए। पाँच की लाइन बन जाए, तब भी जीत आपकी ही है।'],
  ],
  block: [
    ['Watch out, Asha has three in a row. The orange ring marks the place that would give her the win.', 'सावधान, आशा के तीन सिक्के एक लाइन में हैं। नारंगी घेरा वह जगह दिखाता है जहाँ से वह जीत जाएगी।'],
    ['You move first, so fill that place yourself. Now her line cannot grow.', 'बारी आपकी है, तो वह जगह आप भर दीजिए। अब उसकी लाइन आगे नहीं बढ़ सकती।'],
    ['Every turn, ask yourself first, can I win now? If not, find the orange ring and drop your coin there.', 'हर बारी पहले सोचिए, क्या अभी जीत सकते हैं? नहीं, तो नारंगी घेरा ढूँढिए और सिक्का वहीं डालिए।'],
  ],
  count: [
    ['The number shows your longest unbroken line. Two coins, a space, then one more counts only as two.', 'नंबर आपकी सबसे लंबी बिना टूटी लाइन बताता है। दो सिक्के, बीच में ख़ाली, फिर एक, तो गिनती सिर्फ़ दो।'],
    ['Then Asha fills the space. Your line is cut for good, so it stays at two.', 'फिर आशा वह ख़ाली जगह भर देती है। आपकी लाइन हमेशा के लिए कट गई, गिनती दो ही रही।'],
    ['These three coins are joined, but they bend. A line has to be straight, so it is still two.', 'ये तीन सिक्के जुड़े तो हैं, पर मुड़े हुए। लाइन सीधी चाहिए, इसलिए गिनती अब भी दो।'],
    ['Asha plays on the right and you place yours on top. Now three sit straight in a row.', 'आशा दाईं ओर डालती है और आप उसके ऊपर। अब तीन सिक्के एक सीधी लाइन में हैं।'],
  ],
  lose: [
    ['Now see how one can lose. Asha wants this spot, but the one below is empty, so her coin cannot stay there yet.', 'अब देखिए हार कैसे होती है। आशा को यह जगह चाहिए, पर नीचे ख़ाली है, तो उसका सिक्का अभी वहाँ नहीं रुक सकता।'],
    ['You drop a coin just below it. That is a mistake, because now the spot is open to her!', 'आपने ठीक उसके नीचे सिक्का डाल दिया। यही ग़लती है, अब वह जगह आशा की पहुँच में है!'],
    ['Her coin settles on yours and makes four in a line. She wins, and you are beaten.', 'उसका सिक्का आपके सिक्के पर टिका और चार की लाइन बन गई। आशा जीती, आप हारे।'],
    ['So stay away from such a column. If she plays there first, the winning spot comes to you to block.', 'इसलिए ऐसे कॉलम से दूर रहिए। आशा वहाँ पहले डाले, तो आप उसकी लाइन रोक सकते हैं।'],
  ],
  draw: [
    ['With two players, just one empty place remains, and no one has managed four in a line.', 'दो खिलाड़ी हैं, बस एक जगह ख़ाली बची है, और किसी की चार की लाइन नहीं बनी।'],
    ['Once it fills up, it is a draw. Nobody wins, even though one line is longer than the other.', 'वह भी भर गई तो बराबरी। कोई नहीं जीतता, चाहे एक की लाइन दूसरे से लंबी हो।'],
  ],
  longest: [
    ['Now Ravi joins in with green coins. The stand is full and no one got four.', 'अब रवि भी हरे सिक्कों के साथ खेल रहा है। स्टैंड भर गया और किसी के चार नहीं बने।'],
    ['When three or more play, it does not end level. Whoever has the longest line takes it.', 'तीन या ज़्यादा लोग हों, तो खेल बराबरी पर नहीं रुकता। सबसे लंबी लाइन वाला जीतता है।'],
    ['You and Asha are tied at three. The one who moved earlier wins the tie, and you began, so it is you!', 'आपकी और आशा की लाइन तीन-तीन की है। तब पहले खेलने वाला जीतता है, शुरू आपने किया, तो आप जीते!'],
  ],
  places: [
    ['You complete four in a line and win, and that ends the game for everyone.', 'आपने चार की लाइन पूरी की और जीत गए। इसी के साथ सबका खेल ख़त्म।'],
    ['The rest are ranked by their best line. Ravi had three, so he is second. Asha had two, so she is third.', 'बाकी का नंबर उनकी सबसे लंबी लाइन से लगता है। रवि के तीन, तो वह दूसरा। आशा के दो, तो वह तीसरी।'],
    ['If two of them are level, the one who would have played sooner after the winner gets the higher place.', 'उनकी लाइनें बराबर हों, तो जीतने वाले के बाद जिसकी बारी पहले आती, उसका स्थान ऊपर।'],
  ],
  trick: [
    ['Here is a smart move. You have two coins side by side, with empty room at both ends.', 'एक होशियार चाल देखिए। आपके दो सिक्के साथ-साथ हैं, और दोनों सिरों पर जगह ख़ाली है।'],
    ['Drop a third one next to them. Now a fourth coin on either side will win it for you.', 'उनके साथ तीसरा सिक्का डालिए। अब बाएँ या दाएँ, किसी भी तरफ़ चौथा सिक्का आपको जिता देगा।'],
    ['Asha has one turn, so she can block just one of those ends.', 'आशा के पास एक ही चाल है, तो वह एक ही सिरा रोक सकती है।'],
    ['You simply use the other end and make four. You have won!', 'आप दूसरे सिरे पर डालकर चार पूरे कर लेते हैं। आप जीत गए!'],
  ],
  start: [
    ['For the very first game, the app chooses the starter by luck. Here luck picked Asha.', 'सबसे पहले गेम में ऐप किस्मत से चुनता है कि कौन शुरू करे। यहाँ आशा का नंबर आया।'],
    ['In the next game, whoever finished last goes first. Between two people, that means the loser.', 'अगले गेम में पिछली बार आख़िर में रहने वाला पहले चलता है। दो लोगों में यानी हारने वाला।'],
  ],
  time: [
    ['A timer can be set in the room, fifteen, thirty or forty five seconds for every turn.', 'रूम में घड़ी लगाई जा सकती है, हर बारी के लिए पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you run out of time, the game plays a sensible coin for you. Here it blocked Asha.', 'आपका समय निकल गया, तो गेम आपके लिए सोच-समझकर सिक्का डालता है। यहाँ उसने आशा को रोक दिया।'],
    ['Miss two turns back to back, and you get just eight seconds until you play on your own again.', 'लगातार दो बारी चूकीं, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप खुद सिक्का न डालें।'],
  ],
  leave: [
    ['Suppose Ravi quits. His green coins remain in the stand, and you keep playing with Asha.', 'मान लीजिए रवि चला जाता है। उसके हरे सिक्के स्टैंड में ही रहते हैं, और आप आशा के साथ खेलते हैं।'],
    ['If Asha goes too, only you remain, so the win is yours immediately.', 'आशा भी चली जाए, तो बस आप बचे, और आप फ़ौरन जीत गए।'],
    ['It is different if the host removes the last other player. Then the game just stops with no winner.', 'पर अगर होस्ट आख़िरी दूसरे खिलाड़ी को हटा दे, तो बात अलग है। गेम रुक जाता है, कोई विजेता नहीं।'],
  ],
  players: [
    ['The actual board is larger than these pictures. For two players it has seven columns and six rows.', 'असली बोर्ड इन तस्वीरों से बड़ा होता है। दो खिलाड़ियों के लिए सात कॉलम और छह लाइनें।'],
    ['For three players it is nine columns by seven rows, and everyone has their own colour.', 'तीन खिलाड़ियों के लिए नौ कॉलम और सात लाइनें, और हर किसी का अपना रंग।'],
    ['For four it is ten columns and eight rows. But two against two uses the small two player board.', 'चार के लिए दस कॉलम और आठ लाइनें। पर दो बनाम दो में दो खिलाड़ियों वाला छोटा बोर्ड ही रहता है।'],
    ['Five players get eleven columns and nine rows. Six to eight players get twelve columns and ten rows.', 'पाँच के लिए ग्यारह कॉलम और नौ लाइनें। छह, सात या आठ के लिए बारह कॉलम और दस लाइनें।'],
  ],
  five: [
    ['The room can also ask for five in a line. In that case, four will not win.', 'रूम में पाँच की लाइन वाला नियम भी चुन सकते हैं। तब चार से जीत नहीं होती।'],
    ['Add one more to your four, and that makes five. Now you win!', 'चार में एक और जोड़िए, पाँच हो गए। अब आप जीत गए!'],
    ['With this setting the board gets a size larger. For two players it is nine columns and seven rows.', 'इस नियम में बोर्ड एक नाप बड़ा हो जाता है। दो खिलाड़ियों के लिए नौ कॉलम और सात लाइनें।'],
    ['If Bigger is also chosen, it goes up one more size, to ten columns and eight rows.', 'और बड़ा बोर्ड भी चुना हो, तो एक नाप और बढ़ता है, दस कॉलम और आठ लाइनें।'],
  ],
  team: [
    ['In pairs, you and Ravi both use red, while Asha and Meera use blue. Real coins carry no names.', 'जोड़ी वाले खेल में आप और रवि दोनों लाल, आशा और मीरा नीली। असली सिक्कों पर नाम नहीं लिखे होते।'],
    ['The order is you, Asha, Ravi, then Meera. Any red coin helps your line, whoever dropped it.', 'बारी का क्रम है आप, आशा, रवि, फिर मीरा। लाल सिक्का किसी ने भी डाला हो, लाइन में साथ गिना जाता है।'],
    ['You drop the fourth red coin, and you and Ravi win together!', 'आप चौथा लाल सिक्का डालते हैं, और आप और रवि साथ में जीत जाते हैं!'],
    ['If the stand fills up, it is a draw. And if anyone quits, the other pair wins straight away.', 'स्टैंड भर जाए तो बराबरी। और कोई खिलाड़ी छोड़ दे, तो दूसरी टीम फ़ौरन जीत जाती है।'],
  ],
};
export default talk;
