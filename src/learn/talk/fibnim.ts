// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Fibonacci Nim together. Here is a small pile of four coins. You and Asha take turns picking them up.', 'नमस्ते! चलिए, फ़िबोनाची निम खेलना सीखते हैं। यह चार सिक्कों का छोटा ढेर है। आप और आशा बारी-बारी उठाते हैं।'],
    ['You pick up one coin. Three remain, and now Asha plays.', 'आप एक सिक्का उठाते हैं। तीन बचे, और अब आशा खेलेगी।'],
    ['Asha also picks up one, so two coins are left.', 'आशा भी एक उठाती है, तो दो सिक्के रह गए।'],
    ['You grab both of them. The final coin came to you, so you win!', 'आप दोनों उठा लेते हैं। आख़िरी सिक्का आपके हाथ आया, तो आप जीत गए!'],
  ],
  turn: [
    ['On your turn, check the gold number. It tells the biggest take allowed right now, here four coins.', 'अपनी बारी में सुनहरा नंबर देखिए। वह बताता है कि अभी ज़्यादा से ज़्यादा कितने ले सकते हैं, यहाँ चार।'],
    ['Set the count with the minus and plus buttons. Or tap a coin, and it goes along with all above it.', 'माइनस और प्लस से गिनती तय कीजिए। या किसी सिक्के पर टैप कीजिए, वह अपने ऊपर वालों समेत जाएगा।'],
    ['Then press Take. You remove two from ten, so eight stay on the table.', 'फिर उठाओ दबाइए। दस में से दो हटे, तो मेज़ पर आठ बचे।'],
    ['Asha goes next. Skipping is not allowed, so each turn you take one coin or more.', 'अब आशा की बारी। बारी छोड़ नहीं सकते, हर बार कम से कम एक सिक्का लेना ही होता है।'],
  ],
  limit: [
    ['Now the main rule. Asha took three, so you can take double that, anything from one to six.', 'अब सबसे ख़ास नियम। आशा ने तीन लिए, तो आप उसके दुगने तक ले सकते हैं, एक से छह।'],
    ['You take just one. That leaves Asha with a small choice, only one or two.', 'आप सिर्फ़ एक लेते हैं। इससे आशा के पास बहुत कम गुंजाइश रही, बस एक या दो।'],
    ['Asha picks up two, so your limit becomes four.', 'आशा दो उठाती है, तो आपकी सीमा चार हो जाती है।'],
    ['You take all four, and now Asha is allowed as many as eight.', 'आप चारों ले लेते हैं, और अब आशा आठ तक उठा सकती है।'],
    ['The gold numbers show each limit. A small take keeps the next one small, a big take makes it big.', 'सुनहरे नंबर हर बार की सीमा दिखाते हैं। कम उठाइए तो अगली सीमा छोटी, ज़्यादा उठाइए तो बड़ी।'],
  ],
  first: [
    ['How does a game open? There are sixteen coins, none taken yet, and luck chooses who begins.', 'गेम कैसे खुलता है? सोलह सिक्के हैं, अभी किसी ने कुछ नहीं लिया, और पहले कौन खेले यह क़िस्मत बताती है।'],
    ['The opening take can be any amount up to fifteen. You just can’t clear the whole pile.', 'पहली बार पंद्रह तक कितने भी ले सकते हैं। बस पूरा ढेर एक साथ नहीं उठा सकते।'],
    ['You take three. So the next limit is six, and from here on the double rule applies.', 'आपने तीन लिए। तो अगली सीमा छह है, और आगे से दुगने वाला नियम चलता है।'],
    ['In a new round, the loser of the last game begins. Asha lost, so she starts now.', 'दोबारा खेलने पर पिछला हारने वाला शुरू करता है। आशा हारी थी, तो पहली चाल उसकी।'],
  ],
  win: [
    ['Here is a winning moment. Asha took six, so you may take twelve. Only three remain, so gold shows three.', 'अब जीत का मौक़ा। आशा ने छह लिए, तो आपकी सीमा बारह है। पर बचे तीन ही हैं, इसलिए नंबर तीन है।'],
    ['Scoop up all three. The last coin is in your hand, so you win!', 'तीनों समेट लीजिए। आख़िरी सिक्का आपके पास, तो जीत आपकी!'],
    ['Asha holds ten coins and you only eight. It makes no difference, because just the last coin matters.', 'आशा के पास दस सिक्के हैं और आपके पास आठ। कोई बात नहीं, मायने सिर्फ़ आख़िरी सिक्के के हैं।'],
    ['There are no points here and no ties. Somebody always ends up with that last coin.', 'इसमें न पॉइंट होते हैं, न बराबरी। आख़िरी सिक्का हर बार किसी एक को ही मिलता है।'],
  ],
  lose: [
    ['Now a mistake to avoid. Twelve coins remain and your limit is eight. You get greedy and take four.', 'अब एक ग़लती, जिससे बचना है। बारह सिक्के हैं और सीमा आठ। आप लालच में चार उठा लेते हैं।'],
    ['Your four lets Asha take eight, and exactly eight coins are sitting there!', 'आपके चार से आशा की सीमा आठ हो गई, और मेज़ पर ठीक आठ ही बचे हैं!'],
    ['So Asha sweeps up all eight. She gets the last coin and you lose.', 'तो आशा आठों उठा लेती है। आख़िरी सिक्का उसका हुआ और आप हार गए।'],
  ],
  safe: [
    ['So count first. Eleven coins remain and you may take up to six. Which number is safe?', 'इसलिए पहले गिनिए। ग्यारह सिक्के हैं और आप छह तक ले सकते हैं। कितने लेना महफ़ूज़ है?'],
    ['Suppose you take four. Seven stay, Asha may take eight, so she grabs all seven and wins.', 'मान लीजिए आप चार लें। सात बचेंगे और आशा आठ तक ले सकेगी, तो सातों उठाकर जीत जाएगी।'],
    ['Now try three. Eight stay, but Asha may take only six, so she can’t clear the pile.', 'अब तीन लेकर देखिए। आठ बचेंगे, पर आशा छह तक ही ले सकती है, तो पूरा ढेर नहीं उठा पाएगी।'],
    ['The rule of thumb is that the coins you leave should be more than double your take. Eight is more than six.', 'पक्की तरकीब यह है कि जितने लें, उसके दुगने से ज़्यादा पीछे छोड़ें। आठ, छह से ज़्यादा है।'],
  ],
  trick: [
    ['A neat trick. Four coins remain and you can take one or two. Take one and give Asha three.', 'एक बढ़िया चाल। चार सिक्के हैं और आप एक या दो ले सकते हैं। एक लीजिए और आशा के लिए तीन छोड़िए।'],
    ['After your one, she can take only one or two, so she can never get all three.', 'आपके एक लेने पर वह सिर्फ़ एक या दो ले सकती है, तीनों कभी नहीं।'],
    ['If she takes one, two stay, and you pick up both to win.', 'वह एक ले तो दो बचते हैं, आप दोनों उठाकर जीत जाते हैं।'],
    ['If she takes two, one stays, and that last coin is yours.', 'वह दो ले तो एक बचता है, और वह आख़िरी सिक्का आपका।'],
    ['Five, eight and thirteen work nicely too. Leave that many when Asha can’t take them all in one go.', 'पाँच, आठ और तेरह भी अच्छे हैं। इतने तब छोड़िए जब आशा उन्हें एक बार में न उठा सके।'],
  ],
  three: [
    ['With Ravi joining, the turns go around the table, you, Asha, Ravi and back to you.', 'रवि के आने पर बारी गोल घूमती है, आप, आशा, रवि और फिर आप।'],
    ['Your limit comes from the person right before you. Ravi took two, so you can take up to four.', 'आपकी सीमा आपसे ठीक पहले वाले से तय होती है। रवि ने दो लिए, तो आप चार तक ले सकते हैं।'],
    ['You pick up the last coin and take round one. You finish first, and your game is done.', 'आख़िरी सिक्का उठाकर आप पहला राउंड जीतते हैं। आप पहले नंबर पर, और आपका खेलना पूरा।'],
    ['The other two continue with a fresh pile. Asha was after you, so she opens.', 'बाक़ी दोनों नए ढेर से आगे खेलते हैं। आपके बाद आशा थी, तो शुरुआत वही करती है।'],
    ['Asha gets that last coin and comes second, leaving Ravi last. Four players would play one more round.', 'आख़िरी सिक्का आशा को मिला, वह दूसरी, और रवि आख़िरी। चार खिलाड़ी हों तो एक राउंड और होता है।'],
  ],
  team: [
    ['In team play, you and Ravi are blue, while Asha and Meera are orange.', 'टीम वाले खेल में आप और रवि नीली टीम हैं, आशा और मीरा नारंगी टीम।'],
    ['Turns go you, Asha, Ravi, Meera. Now Ravi is up, and his limit is four.', 'बारी का क्रम है आप, आशा, रवि, मीरा। अभी रवि की बारी है, और वह चार तक ले सकता है।'],
    ['Ravi collects the final coin, so your whole team wins, both of you!', 'आख़िरी सिक्का रवि ने उठाया, तो पूरी टीम जीत गई, आप दोनों!'],
    ['If Ravi quits, his turns become yours. If both of you quit, the other team takes the win.', 'रवि चला जाए तो उसकी बारी भी आप खेलते हैं। दोनों चले जाएँ, तो जीत दूसरी टीम की।'],
  ],
  time: [
    ['Certain rooms keep a clock, giving fifteen, thirty or forty five seconds per turn.', 'कुछ रूम में घड़ी चलती है, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you run out of time, the game picks up coins for you. In this case it takes two.', 'समय निकल जाए तो गेम आपकी तरफ़ से सिक्के उठा लेता है। यहाँ उसने दो उठाए।'],
    ['Miss two turns back to back and you are cut to eight seconds, till you make a move yourself.', 'लगातार दो बारी छूटें तो समय घटकर आठ सेकंड रह जाता है, जब तक आप ख़ुद चाल न चलें।'],
  ],
  leave: [
    ['In a two player game, if Asha leaves you win straight away, however many coins remain.', 'दो खिलाड़ियों के गेम में आशा चली जाए, तो आप फ़ौरन जीतते हैं, चाहे जितने सिक्के बचे हों।'],
    ['It differs if the host removes her. Then the game simply stops with no winner.', 'पर होस्ट उसे हटाए तो बात अलग है। तब गेम रुक जाता है और कोई विजेता नहीं होता।'],
    ['When three or four play, the rest carry on with that pile, and the one who left ranks last.', 'तीन या चार खेल रहे हों तो बाक़ी उसी ढेर से खेलते हैं, और जाने वाला आख़िरी नंबर पर।'],
  ],
  room: [
    ['Usually a game has twenty five to forty coins. This one has thirty two, stacked in towers of twenty.', 'आम तौर पर गेम में पच्चीस से चालीस सिक्के होते हैं। यहाँ बत्तीस हैं, बीस-बीस की मीनारों में।'],
    ['The host may pick Few, with fifteen to twenty five coins, for a quick game.', 'होस्ट कम चुन सकता है, पंद्रह से पच्चीस सिक्के, यानी छोटा गेम।'],
    ['Or Many, with forty to sixty coins, for a longer one.', 'या बहुत, चालीस से साठ सिक्के, यानी लंबा गेम।'],
  ],
};
export default talk;
