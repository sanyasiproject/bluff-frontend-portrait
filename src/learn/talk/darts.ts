// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Darts together. Everyone begins with three hundred and one points, and each dart brings them down. Reach exactly zero first to win.', 'नमस्ते! चलिए, डार्ट्स खेलना सीखते हैं। सब तीन सौ एक पॉइंट से शुरू करते हैं, हर डार्ट उन्हें घटाता है। पहले ठीक शून्य पर पहुँचिए।'],
    ['Your dart lands in the twenty. So twenty comes off, and you have two hundred and eighty one left.', 'आपका डार्ट बीस में लगा। तो बीस घट गए, और आपके दो सौ इक्यासी बाक़ी रहे।'],
    ['Asha hits the five, leaving her two hundred and ninety six. Fewer points left is better, so you are ahead.', 'आशा का डार्ट पाँच में लगा, उनके दो सौ छियानवे बचे। कम बचना अच्छा है, इसलिए आप आगे हैं।'],
  ],
  aim: [
    ['Now, how to throw. A line keeps moving up and down. Tap when it reaches the height you want.', 'अब फेंकना कैसे है। एक रेखा ऊपर-नीचे चलती रहती है। जब वह आपकी चाही ऊँचाई पर हो, टैप कीजिए।'],
    ['That line has stopped. Now a second line starts moving from side to side.', 'वह रेखा रुक गई। अब दूसरी रेखा बाएँ से दाएँ चलने लगती है।'],
    ['Tap once more. The dart goes to the point where the two lines cross, and here that is the twenty.', 'एक बार और टैप कीजिए। डार्ट वहीं लगता है जहाँ दोनों रेखाएँ मिलती हैं, यहाँ बीस पर।'],
    ['Next round your tap was a bit late, so the dart landed next door in the one. Only one point came off.', 'अगले राउंड में टैप ज़रा देर से हुआ, तो डार्ट बग़ल के एक में जा लगा। बस एक पॉइंट घटा।'],
  ],
  round: [
    ['Now a full round. Luck decides who goes first, and here it is you. In a turn you get one dart.', 'अब पूरा राउंड। पहली बारी क़िस्मत से तय होती है, यहाँ आपकी निकली। एक बारी में एक डार्ट।'],
    ['You hit the eighteen, so eighteen comes off. Two hundred and eighty three left.', 'आपका डार्ट अठारह में लगा, तो अठारह घटे। दो सौ तिरासी बाक़ी।'],
    ['Your dart is removed from the board, and Asha throws. Nineteen for her, so she has two hundred and eighty two.', 'आपका डार्ट बोर्ड से हटा, अब आशा की बारी। उन्हें उन्नीस मिले, तो उनके दो सौ बयासी बचे।'],
    ['Ravi then hits the twenty. Everyone has had one turn, so this round is done.', 'फिर रवि का डार्ट बीस में लगा। सबकी एक-एक बारी हो चुकी, तो यह राउंड पूरा।'],
    ['The new round begins with you again, so that all players get equal turns.', 'नया राउंड फिर आपसे शुरू होता है, ताकि सबको बराबर बारियाँ मिलें।'],
  ],
  win: [
    ['Now winning. You have eighteen left and Asha has twenty five. You need exactly eighteen.', 'अब जीतना। आपके अठारह बाक़ी हैं, आशा के पच्चीस। आपको ठीक अठारह चाहिए।'],
    ['You hit the eighteen and reach exactly zero! But the round is not over, because Asha still gets her turn.', 'आपका डार्ट अठारह में लगा, ठीक शून्य! पर राउंड अभी ख़त्म नहीं, आशा की बारी बाक़ी है।'],
    ['Asha hits the five and still has twenty left. The round ends with only you at zero, so you win!', 'आशा का डार्ट पाँच में लगा, उनके बीस बचे। राउंड ख़त्म और शून्य पर सिर्फ़ आप, आप जीत गए!'],
  ],
  single: [
    ['Now the board. The number on the edge tells what that slice is worth. In the big parts it counts just once.', 'अब बोर्ड समझिए। किनारे का नंबर बताता है कि उस हिस्से की क़ीमत क्या है। बड़े ख़ानों में वह एक बार गिनता है।'],
    ['This is the outer big part of the twenty, so it takes away twenty.', 'यह बीस का बाहर वाला बड़ा ख़ाना है, तो यह बीस घटाता है।'],
    ['This inner big part of the twenty is worth the same, another twenty.', 'बीस का यह अंदर वाला बड़ा ख़ाना भी उतना ही है, फिर बीस घटे।'],
    ['If the dart lands on the black edge outside the rings, nothing is taken off.', 'डार्ट घेरों के बाहर काले किनारे पर लगे, तो कुछ भी नहीं घटता।'],
  ],
  rings: [
    ['Now the thin rings. The thin one on the outside counts the number twice.', 'अब पतले घेरे। बाहर वाले पतले घेरे में नंबर दो बार गिना जाता है।'],
    ['Here the number is sixteen, and sixteen twice is thirty two. So thirty two comes off.', 'यहाँ नंबर सोलह है, और सोलह दूनी बत्तीस। तो बत्तीस घट गए।'],
    ['The thin ring on the inside counts the number three times.', 'अंदर वाले पतले घेरे में नंबर तीन बार गिना जाता है।'],
    ['Here it is twenty, and three twenties make sixty. That is the biggest single dart on the board.', 'यहाँ बीस है, और बीस तिया साठ। बोर्ड पर एक डार्ट से इससे ज़्यादा कहीं नहीं घटता।'],
    ['The game has short names. D sixteen means double sixteen, and T twenty means triple twenty.', 'गेम छोटे नाम लिखता है। डी सोलह यानी सोलह दो बार, और टी बीस यानी बीस तीन बार।'],
  ],
  bull: [
    ['Now the centre. There are two circles there, a green one and a tiny red one inside.', 'अब बीच का हिस्सा। वहाँ दो गोले हैं, एक हरा और उसके अंदर छोटा लाल।'],
    ['Landing in the green circle takes twenty five off.', 'डार्ट हरे गोले में लगे तो पच्चीस घटते हैं।'],
    ['The little red one is called the bull, and it takes off fifty.', 'छोटे लाल गोले को बुल कहते हैं, और यह पचास घटाता है।'],
  ],
  three: [
    ['Some rooms give three darts in a turn, thrown one after another.', 'कुछ रूम में एक बारी में तीन डार्ट मिलते हैं, जो एक-एक करके फेंकते हैं।'],
    ['Your first dart takes off twenty.', 'आपका पहला डार्ट बीस घटाता है।'],
    ['The second lands in the triple ring of twenty, so sixty comes off.', 'दूसरा डार्ट बीस के तीन गुना घेरे में लगा, तो साठ घट गए।'],
    ['The third takes five. Twenty, sixty and five make eighty five for the whole turn.', 'तीसरा पाँच घटाता है। बीस, साठ और पाँच, पूरी बारी में पचासी।'],
    ['The dream turn is all three darts in triple twenty. That takes off one hundred and eighty!', 'सबसे शानदार बारी, तीनों डार्ट तीन गुना बीस में। इससे पूरे एक सौ अस्सी घटते हैं!'],
  ],
  last: [
    ['Now finishing. You have seven left, so a seven will bring you to exactly zero.', 'अब खेल ख़त्म करना। आपके सात बाक़ी हैं, तो सात लगते ही आप ठीक शून्य पर।'],
    ['You got it, zero! Your final dart can go in any part, it does not have to be a double.', 'लग गया, शून्य! आख़िरी डार्ट किसी भी ख़ाने में लग सकता है, दुगना ज़रूरी नहीं।'],
  ],
  plan: [
    ['Plan ahead. You have forty seven left, and no single spot gives that much, so take two darts. Start with seven.', 'पहले से सोचिए। आपके सैंतालीस बाक़ी हैं, कोई ख़ाना इतना नहीं घटाता, तो दो डार्ट लगेंगे। पहले सात।'],
    ['You hit the seven and have forty left. One dart can finish that, with double twenty.', 'सात लग गया और चालीस बचे। यह एक ही डार्ट से हो सकता है, दो बार बीस से।'],
    ['Next turn your dart finds the outer thin ring of the twenty. That is forty, so exactly zero!', 'अगली बारी में डार्ट बीस के बाहरी पतले घेरे में लगा। पूरे चालीस, यानी ठीक शून्य!'],
  ],
  bust: [
    ['What if you score too much? With seven left, only the yellow parts are safe, since they give seven or less.', 'अगर ज़्यादा घट जाए तो? सात बाक़ी हों तो सिर्फ़ पीले ख़ाने सही हैं, वे सात या कम घटाते हैं।'],
    ['The dart strays into the nineteen, which is more than seven. That is a bust, it does not count, and seven stays.', 'डार्ट बग़ल के उन्नीस में चला गया, जो सात से ज़्यादा है। यह बस्ट है, डार्ट नहीं गिना, सात ही रहे।'],
  ],
  bust3: [
    ['Bust with three darts works like this. You have forty left and three darts to throw.', 'तीन डार्ट वाली बारी में बस्ट देखिए। आपके चालीस बाक़ी हैं और हाथ में तीन डार्ट।'],
    ['The first one hits the twenty, leaving you twenty.', 'पहला डार्ट बीस में लगा, अब बीस बचे।'],
    ['The second gives twenty five, more than you have. Bust! The whole turn is cancelled, you return to forty.', 'दूसरे से पच्चीस आए, जो बचे हुए से ज़्यादा है। बस्ट! पूरी बारी रद्द, फिर से चालीस, तीसरा डार्ट नहीं।'],
  ],
  bulloff: [
    ['What if two reach zero together? You are at zero, but Asha still has her turn, with sixteen left.', 'दो लोग एक साथ शून्य पर हों तो? आप पहुँच चुके हैं, पर आशा की बारी बाक़ी है, उनके सोलह बचे हैं।'],
    ['She hits the sixteen and reaches zero in the same round. So it is decided by a bull-off.', 'उनका डार्ट सोलह में लगा और वे भी उसी राउंड में शून्य पर। अब फ़ैसला बुल-ऑफ़ से होगा।'],
    ['In a bull-off each throws one dart at the middle. If both land fourteen millimetres away, you both throw again.', 'बुल-ऑफ़ में दोनों बीच पर एक-एक डार्ट फेंकते हैं। दोनों ठीक चौदह मिलीमीटर दूर रहें, तो फिर से।'],
    ['This time yours is nine millimetres off and Asha’s is twenty two. Yours is nearer, so you win!', 'इस बार आपका डार्ट नौ मिलीमीटर दूर है और आशा का बाईस। आपका पास है, आप जीते!'],
  ],
  places: [
    ['The others can still play. Ravi got to zero and won. Now you and Asha fight for second place.', 'बाक़ी खेल चलता रहता है। रवि शून्य पर पहुँचकर जीत गए। अब आप और आशा दूसरे स्थान के लिए खेलते हैं।'],
    ['You hit double sixteen and reach zero. Asha cannot get there this round, so no bull-off is needed.', 'आपका डार्ट दुगने सोलह में लगा और आप शून्य पर। आशा इस राउंड में नहीं पहुँचीं, तो बुल-ऑफ़ नहीं।'],
    ['That makes you second and Asha third. Only the one who came first counts as the winner.', 'तो आप दूसरे नंबर पर और आशा तीसरे पर। जीता हुआ सिर्फ़ पहले नंबर वाला माना जाता है।'],
  ],
  trick: [
    ['Here is a smart tip. The five and the one sit beside the twenty, so a small miss there takes very little.', 'एक काम की बात। बीस के बग़ल में पाँच और एक हैं, तो ज़रा चूके तो बहुत कम घटता है।'],
    ['The fourteen has eleven and nine as neighbours. So even if you miss a little, you still take off a lot.', 'चौदह के बग़ल में ग्यारह और नौ हैं। तो निशाना थोड़ा चूके, तब भी अच्छा-ख़ासा घटता है।'],
  ],
  time: [
    ['A room may have a clock of fifteen, thirty or forty five seconds for each dart. Coin tables always have it.', 'रूम में हर डार्ट के लिए पंद्रह, तीस या पैंतालीस सेकंड की घड़ी हो सकती है। सिक्कों वाली मेज़ पर हमेशा होती है।'],
    ['If your time runs out, the game throws that dart on your behalf.', 'आपका समय निकल जाए, तो वह डार्ट गेम आपकी तरफ़ से फेंक देता है।'],
    ['If you are late twice in a row, you get just eight seconds, until you throw a dart yourself.', 'लगातार दो बार देर हुई, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप ख़ुद न फेंकें।'],
  ],
  leave: [
    ['What if someone quits? Ravi leaves, so he has lost. You and Asha carry on.', 'कोई गेम छोड़ दे तो? रवि चले गए, तो वे हार गए। आप और आशा खेलते रहते हैं।'],
    ['Now Asha leaves as well. You are the only one left, so you win right away.', 'अब आशा भी चली गईं। अकेले आप बचे, तो तुरंत जीत आपकी।'],
    ['But if the host removes Asha and you are left alone, the game just stops and nobody wins.', 'पर अगर होस्ट आशा को निकाल दे और आप अकेले रह जाएँ, तो गेम रुक जाता है, कोई नहीं जीतता।'],
  ],
  again: [
    ['A bad throw can be redone. You have eight left and hit eleven, a bust. A button appears for a few seconds.', 'ख़राब डार्ट दोबारा फेंक सकते हैं। आठ बाक़ी थे और ग्यारह लगा, बस्ट। कुछ सेकंड के लिए बटन आता है।'],
    ['Pay some coins, and that bad dart is taken back so you can throw again.', 'कुछ सिक्के दीजिए, और वह ख़राब डार्ट वापस हो जाता है, आप फिर से फेंकिए।'],
    ['This time you hit the eight and land on exactly zero!', 'इस बार डार्ट आठ में लगा और आप ठीक शून्य पर!'],
    ['You get this only once in a game, and never in cups or games played for a stake.', 'यह मौक़ा पूरे गेम में बस एक बार मिलता है, और कप या दांव वाले गेम में नहीं।'],
  ],
  room: [
    ['Room settings now. You can start from three hundred and one or five hundred and one. The bigger one takes longer.', 'अब रूम की सेटिंग। तीन सौ एक या पाँच सौ एक से शुरू कर सकते हैं। पाँच सौ एक वाला गेम लंबा चलता है।'],
    ['Each turn can have one, two or three darts. In this room it is two.', 'एक बारी में एक, दो या तीन डार्ट हो सकते हैं। इस रूम में दो हैं।'],
    ['Two to eight people can play, and everyone is on their own, with no teams.', 'दो से आठ लोग खेल सकते हैं, और सब अपने-अपने लिए, कोई टीम नहीं।'],
  ],
};
export default talk;
