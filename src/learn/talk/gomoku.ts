// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Five in a Row together. Your stones are red, Asha’s are blue. They sit where lines cross.', 'नमस्ते! चलिए, पाँच की लाइन खेलना सीखते हैं। लाल पत्थर आपके, नीले आशा के। इन्हें रेखाओं के जोड़ पर रखा जाता है।'],
    ['You already have four red stones lined up. Just one more in this spot and the game is yours.', 'आपके चार लाल पत्थर पहले से एक सीध में हैं। इस जगह बस एक और रखिए, और खेल आपका।'],
    ['You place it, and four plus one makes five in a row. You win immediately!', 'आपने पत्थर रख दिया, चार और एक मिलकर पाँच की लाइन बन गई। आप उसी पल जीत गए!'],
  ],
  turn: [
    ['Now your turn. The very first stone of a game has to go right in the centre.', 'अब बारी कैसे चलती है। खेल का सबसे पहला पत्थर ठीक बीच वाली जगह पर ही रखना होता है।'],
    ['You set it there. Just one stone each time, and then your turn ends.', 'आपने वहाँ रख दिया। हर बार सिर्फ़ एक पत्थर, और आपकी बारी पूरी हो जाती है।'],
    ['Now Asha plays. From here on, any empty crossing is fine, close by or far away.', 'अब आशा खेलती है। आगे से कोई भी ख़ाली जगह चल सकती है, चाहे पास हो या दूर।'],
    ['Your turn again. Touch an empty spot and a faint stone appears. You can still move your choice.', 'फिर आपकी बारी। ख़ाली जगह को छूइए, एक धुंधला पत्थर दिखेगा। अभी आप अपनी पसंद बदल सकते हैं।'],
    ['Touch that spot once more, or press Place, and it is fixed. Stones are never moved afterwards.', 'उसी जगह को दोबारा छूइए या रखो दबाइए, तो पत्थर पक्का हो गया। इसके बाद पत्थर कभी नहीं खिसकते।'],
  ],
  lines: [
    ['A winning line can go four ways. First is flat, five stones next to each other.', 'लाइन चार तरह से बन सकती है। पहली है आड़ी, पाँच पत्थर अगल-बगल।'],
    ['The second is standing, five stones stacked one over another.', 'दूसरी है खड़ी, पाँच पत्थर एक के ऊपर एक।'],
    ['The third is slanting, climbing like a staircase towards the right.', 'तीसरी है तिरछी, जो सीढ़ी की तरह दाईं तरफ़ चढ़ती है।'],
    ['The fourth slants the other way, towards the left. That wins just as well.', 'चौथी उलटी दिशा में, बाईं तरफ़ तिरछी। इससे भी उतनी ही पक्की जीत होती है।'],
    ['More than five is fine too. This one stone joins three and two, making six, and that wins.', 'पाँच से ज़्यादा भी चलेगा। इस एक पत्थर ने तीन और दो को जोड़कर छह बना दिए, और यह भी जीत है।'],
  ],
  block: [
    ['Now, stopping her. Asha has four in a line. You shut the left end, but the right end is still open.', 'अब उसे रोकना। आशा के चार पत्थर एक सीध में हैं। बायाँ सिरा आपने बंद किया है, पर दायाँ अभी खुला है।'],
    ['It is your move, so grab that spot before she does. Then her line can never grow past four.', 'चाल आपकी है, तो उससे पहले वह जगह घेर लीजिए। फिर उसकी लाइन चार से आगे कभी नहीं बढ़ेगी।'],
    ['Every turn, first check if anyone is about to make five. Only after that plan your own line.', 'हर बारी में पहले जाँचिए कि कोई पाँच तो नहीं बनाने वाला। उसके बाद ही अपनी लाइन का सोचिए।'],
  ],
  count: [
    ['Now the number you see. It is your longest unbroken line. Two stones, a gap, then one, still counts as two.', 'अब यह नंबर क्या है। यह आपकी सबसे लंबी बिना टूटी लाइन है। दो पत्थर, ख़ाली जगह, फिर एक, गिनती दो ही रहेगी।'],
    ['These three are connected, but they bend. Only straight lines count, so it stays two.', 'ये तीन पत्थर आपस में जुड़े तो हैं, पर मोड़ लेकर। गिनती सिर्फ़ सीधी लाइन की होती है, तो अब भी दो।'],
    ['Later you plug the gap. Two, one and one join up into a line of four.', 'बाद में आप वह ख़ाली जगह भर देते हैं। दो, एक और एक जुड़कर चार की लाइन बन जाती है।'],
  ],
  lose: [
    ['Here is how people lose. Asha has three in a row with both ends open, and you are to move.', 'अब देखिए हार कैसे होती है। आशा के तीन पत्थर लाइन में हैं, दोनों सिरे खुले हैं, और चाल आपकी।'],
    ['You build your own three instead. That’s a mistake, because she is one stone ahead of you!', 'आप उसे छोड़कर अपने तीन बना लेते हैं। यह चूक है, क्योंकि वह आपसे एक पत्थर आगे चल रही है!'],
    ['Asha makes it four. Now she has a winning spot on the left and another on the right.', 'आशा उन्हें चार कर देती है। अब उसके पास बाईं तरफ़ भी जीतने की जगह है और दाईं तरफ़ भी।'],
    ['You can block only one of them. She takes the other, gets five, and you lose.', 'आप उनमें से एक ही रोक सकते हैं। वह दूसरी पर रखकर पाँच बना लेती है, और आप हार जाते हैं।'],
    ['So block a three right away when it is open on both sides.', 'इसलिए जब तीन की लाइन के दोनों सिरे खुले हों, तो उसे फ़ौरन रोकिए।'],
  ],
  draw: [
    ['Now a tie, shown on a tiny board. Only one spot is empty and nobody has managed five.', 'अब बराबरी, एक नन्हे बोर्ड पर। बस एक जगह ख़ाली बची है, और कोई भी पाँच नहीं बना पाया।'],
    ['The board fills up, so it is a draw. Nobody wins, even though one line is longer than the other.', 'सारी जगहें भर गईं, तो मुक़ाबला बराबर। कोई विजेता नहीं, चाहे एक की लाइन दूसरे से लंबी हो।'],
    ['With three or more players it works the same way. Everyone is placed first together.', 'तीन या उससे ज़्यादा खिलाड़ी हों, तब भी यही होता है। सब एक साथ पहले नंबर पर आते हैं।'],
    ['This hardly ever happens, because the real board has two hundred and twenty five spots.', 'ऐसा शायद ही कभी होता है, क्योंकि असली बोर्ड पर दो सौ पच्चीस जगहें होती हैं।'],
  ],
  places: [
    ['Now second and third place. Ravi joins in with green stones. You make five, win, and the game ends for everybody.', 'अब दूसरा और तीसरा नंबर। रवि हरे पत्थरों से खेल रहा है। आपने पाँच बनाए, जीत गए, और सबका खेल ख़त्म।'],
    ['The rest are ranked by their longest line. Ravi managed three, so second. Asha only two, so third.', 'बाक़ी लोगों का नंबर उनकी सबसे लंबी लाइन से तय होता है। रवि के तीन, तो दूसरा। आशा के दो, तो तीसरी।'],
    ['In another game both have three. Asha’s seat comes before Ravi’s, so she is second and he is third.', 'एक दूसरे खेल में दोनों के तीन हैं। आशा की सीट रवि से पहले है, इसलिए वह दूसरी और रवि तीसरा।'],
  ],
  trick: [
    ['A smart move to learn. You have two stones lying flat and two standing, both pointing at one empty spot.', 'एक होशियार चाल। आपके दो पत्थर आड़ी तरफ़ हैं और दो खड़ी तरफ़, और दोनों एक ही ख़ाली जगह पर आकर मिलते हैं।'],
    ['Put your stone right there. One stone creates two lines of three, each open at both ends.', 'ठीक वहीं पत्थर रखिए। एक पत्थर से तीन-तीन की दो लाइनें बन गईं, और उनके सिरे खुले हैं।'],
    ['Asha has one turn, so she can block just one of those lines.', 'आशा को एक ही चाल मिलती है, तो वह इनमें से बस एक को रोक पाएगी।'],
    ['You stretch the other one to four. Now there is a winning spot above and one below.', 'आप दूसरी लाइन को चार कर देते हैं। अब जीतने की एक जगह ऊपर है और एक नीचे।'],
    ['She blocks one end, you use the other, and that makes five. You win!', 'वह एक सिरा रोकती है, आप दूसरा भर देते हैं, पाँच पूरे। आप जीत गए!'],
  ],
  start: [
    ['Who opens? In each game the app chooses at random, pure luck. This time it is Asha.', 'पहल किसकी? हर खेल में ऐप अपने आप चुनता है, बस क़िस्मत की बात। इस बार आशा की।'],
    ['After her the turn passes to Ravi, then you, then Asha again. No one is allowed to skip.', 'उसके बाद रवि, फिर आप, फिर दोबारा आशा। कोई भी अपनी बारी नहीं टाल सकता।'],
  ],
  time: [
    ['A room may run a timer, giving fifteen, thirty or forty five seconds per turn.', 'रूम में घड़ी भी लग सकती है, जिसमें हर बारी के पंद्रह, तीस या पैंतालीस सेकंड मिलते हैं।'],
    ['If the time finishes, the game places a sensible stone for you. Here it blocks Asha’s line.', 'समय निकल जाए तो गेम आपकी जगह एक अच्छा पत्थर रख देता है। यहाँ उसने आशा का रास्ता रोक दिया।'],
    ['Miss two turns back to back, and you get only eight seconds, until you play on your own again.', 'लगातार दो बारी चूकीं, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप दोबारा ख़ुद न खेलें।'],
  ],
  leave: [
    ['When Ravi quits, his green stones remain on the board. You and Asha carry on.', 'रवि खेल छोड़ता है, पर उसके हरे पत्थर बोर्ड पर बने रहते हैं। आप और आशा आगे खेलते हैं।'],
    ['If Asha quits as well, only you remain, so you are the winner straight away.', 'अगर आशा भी चली जाए, तो अकेले आप बचे, यानी जीत फ़ौरन आपकी।'],
    ['But when the host removes the last opponent, the game halts and no one wins.', 'लेकिन अगर होस्ट आख़िरी बचे विरोधी को हटा दे, तो खेल थम जाता है और कोई नहीं जीतता।'],
  ],
  players: [
    ['The actual board is larger than these. For two players it is fifteen by fifteen spots.', 'असली बोर्ड इनसे बड़ा होता है। दो खिलाड़ियों के लिए पंद्रह गुणा पंद्रह जगहें।'],
    ['From three up to eight players, it grows to nineteen by nineteen. Everyone has their own colour.', 'तीन से आठ खिलाड़ी हों तो बोर्ड उन्नीस गुणा उन्नीस का हो जाता है। हर किसी का अपना रंग।'],
    ['Spots look tiny? Tap the board two times quickly to zoom in, then drag to see the rest.', 'जगहें बहुत छोटी लग रही हैं? बोर्ड पर झट से दो बार टैप कीजिए, वह बड़ा हो जाएगा। फिर खिसकाकर देखिए।'],
  ],
  four: [
    ['With six, seven or eight players, space runs short. So a line of only four wins.', 'छह, सात या आठ लोग हों तो जगह कम पड़ने लगती है। इसलिए चार की लाइन से ही जीत हो जाती है।'],
    ['You had three in a row. One more stone makes four, and the game is yours.', 'आपके तीन पत्थर लाइन में थे। एक और रखा, चार हो गए, और आप जीत गए।'],
  ],
};
export default talk;
