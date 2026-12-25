// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Coins in a Row together. Each coin’s number is what it is worth. A nine gives nine points, a two only two.', 'नमस्ते! चलिए, कतार के सिक्के खेलना सीखते हैं। सिक्के पर लिखा नंबर ही उसकी क़ीमत है। नौ वाला नौ पॉइंट देता है, दो वाला बस दो।'],
    ['Colours give a hint too. Copper coins are small ones, silver are medium, and gold are the big ones.', 'रंग भी इशारा करता है। ताँबे के सिक्के छोटे, चाँदी के बीच वाले, और सोने के बड़े होते हैं।'],
    ['Whatever you pick up drops into your box. Add them for your score. Eight and seven make fifteen.', 'जो सिक्का आप उठाते हैं, वह आपके डिब्बे में जाता है। उन्हें जोड़िए, वही आपका स्कोर है। आठ और सात पंद्रह।'],
    ['The game is over once the row is empty. Highest total wins. Here you have twenty four, so you win!', 'कतार ख़ाली होते ही खेल पूरा। जिसका जोड़ सबसे बड़ा, वही जीता। यहाँ आपके चौबीस हैं, तो आप जीते!'],
  ],
  turn: [
    ['On your turn, the coins at both ends light up. You are allowed to take either one.', 'आपकी बारी आने पर दोनों किनारों के सिक्के चमकने लगते हैं। उनमें से कोई एक उठा सकते हैं।'],
    ['The ones in the middle are locked. You have to wait for them to reach an end.', 'बीच वाले सिक्के अभी बंद हैं। जब वे किनारे पर आएँ, तभी मिलेंगे।'],
    ['Touch a coin at one end and then press Take. The button even tells you the points.', 'किनारे के सिक्के को छूइए, फिर उठाओ दबाइए। बटन पर पहले से लिखा है कि कितने पॉइंट मिलेंगे।'],
    ['You picked the eight, so eight points are yours. The two that was hiding behind is now an end.', 'आपने आठ उठाया, तो आठ पॉइंट आपके। उसके पीछे छिपा दो अब किनारे पर आ गया।'],
    ['Next Asha takes one coin, and then you go again. Skipping a turn is not allowed.', 'अब आशा एक सिक्का उठाती है, और फिर आप। अपनी बारी टालने की छूट किसी को नहीं।'],
  ],
  game: [
    ['Let’s play one tiny game from start to end. The row is very short, and you go first.', 'चलिए, एक छोटा सा पूरा खेल देखते हैं। कतार बहुत छोटी है, और पहली चाल आपकी।'],
    ['You grab the eight. That leaves the four and the five at the two ends.', 'आप आठ उठा लेते हैं। अब दोनों किनारों पर चार और पाँच रह गए।'],
    ['Asha picks the four. And look, that brings the nine out to the end!', 'आशा चार उठाती है। और देखिए, इससे नौ किनारे पर आ गया!'],
    ['So you take the nine. Eight and nine make seventeen.', 'तो आप नौ उठा लेते हैं। आठ और नौ हुए सत्रह।'],
    ['Asha takes the final coin and it’s over. She has nine, you have seventeen. You win!', 'आशा आख़िरी सिक्का लेती है और खेल ख़त्म। उसके नौ, आपके सत्रह। आप जीत गए!'],
  ],
  two: [
    ['Some rooms allow one or two coins a turn. Then you see two coins glowing on each side.', 'कुछ रूम में एक बारी में एक या दो सिक्के उठा सकते हैं। तब हर किनारे पर दो-दो सिक्के चमकते हैं।'],
    ['Want both? Touch the second coin. Or just settle for the eight. It’s up to you.', 'दोनों चाहिए? तो दूसरे सिक्के को छूइए। या सिर्फ़ आठ ले लीजिए। फ़ैसला आपका।'],
    ['The two coins have to come from one side. You can’t take one from each end. Three and eight give eleven.', 'दोनों सिक्के एक ही किनारे से आने चाहिए। एक इधर और एक उधर से नहीं। तीन और आठ, ग्यारह।'],
    ['Asha takes just one here. If she took two, the seven and the nine would open up for you.', 'यहाँ आशा एक ही उठाती है। दो उठाती, तो सात और नौ आपके सामने खुल जाते।'],
    ['When a single coin remains, that one is all there is to take.', 'जब आख़िर में एक अकेला सिक्का बचे, तो बस वही उठाया जा सकता है।'],
  ],
  add: [
    ['Now the score. So far you hold an eight and a three, which is eleven points.', 'अब स्कोर समझिए। अभी तक आपके पास आठ और तीन वाले सिक्के हैं, यानी ग्यारह पॉइंट।'],
    ['You pick the nine, and it gets added on. Eleven and nine make twenty.', 'आप नौ उठाते हैं, वह भी जुड़ जाता है। ग्यारह और नौ हुए बीस।'],
    ['Asha picks a seven, and that goes into her total. Eleven and seven make eighteen.', 'आशा सात उठाती है, वह उसके जोड़ में गया। ग्यारह और सात हुए अठारह।'],
    ['A score only grows. A coin you have won can never be snatched back.', 'स्कोर सिर्फ़ बढ़ता है। जो सिक्का आपने जीत लिया, उसे कोई छीन नहीं सकता।'],
  ],
  open: [
    ['Here’s the key idea. The five beats the four, but peek behind the five. A nine is sitting there!', 'अब असली बात। पाँच, चार से बड़ा है। पर पाँच के पीछे झाँकिए, वहाँ नौ बैठा है!'],
    ['You take the five anyway, and that pushes the nine to the end.', 'आप फिर भी पाँच उठा लेते हैं, और नौ किनारे पर आ जाता है।'],
    ['Asha happily takes the nine. It was your own move that opened it for her.', 'आशा ख़ुशी से नौ उठा लेती है। रास्ता आपकी ही चाल ने खोला था।'],
    ['This time you check first. The two is hiding a seven, so you take the four. Five and four make nine.', 'इस बार आप पहले देखते हैं। दो के पीछे सात है, इसलिए आप चार लेते हैं। पाँच और चार, नौ।'],
    ['Now Asha has to take the two or the one. Either way, the seven opens up for you!', 'अब आशा को दो या एक ही लेना पड़ेगा। कुछ भी ले, सात आपके लिए खुल जाएगा!'],
  ],
  trick: [
    ['A clever trick for two players, one coin each, when you start. Add every other coin. Nine, seven and three make nineteen.', 'एक तरकीब, जब दो खिलाड़ी हों, एक-एक सिक्का और पहल आपकी। एक छोड़कर एक सिक्के जोड़िए। नौ, सात, तीन, कुल उन्नीस।'],
    ['Now add the ones you skipped. Six, two and one make only nine. So the first group is what you want.', 'अब छोड़े हुए सिक्के जोड़िए। छह, दो और एक सिर्फ़ नौ हुए। तो आपको पहला समूह चाहिए।'],
    ['So grab the end coin from your group, the three, even though the six looks bigger.', 'इसलिए अपने समूह वाला किनारे का सिक्का तीन उठाइए, भले ही छह बड़ा दिखता हो।'],
    ['Both ends now belong to Asha’s group. She takes the six, and your nine comes into reach.', 'अब दोनों किनारे आशा के समूह के हैं। वह छह उठाती है, और आपका नौ सामने आ जाता है।'],
    ['Keep taking from the same side she just took. You collect nineteen against her nine and win.', 'जिस तरफ़ से आशा उठाए, आप भी उसी तरफ़ से उठाइए। आपके उन्नीस होंगे, उसके नौ, और आप जीतेंगे।'],
  ],
  equal: [
    ['What about a tie? You have sixteen, Asha eleven, Ravi twelve. The last coin is Asha’s.', 'बराबरी हो जाए तो? आपके सोलह, आशा के ग्यारह, रवि के बारह। आख़िरी सिक्का आशा को मिलेगा।'],
    ['Eleven and five give her sixteen too. You are level, so you both win and share first place.', 'ग्यारह और पाँच से उसके भी सोलह हो गए। स्कोर बराबर, तो आप दोनों जीते और पहला स्थान साझा।'],
    ['Ravi is counted third, not second, since two people are ahead of him.', 'रवि को तीसरा गिना जाता है, दूसरा नहीं, क्योंकि दो लोग उससे आगे हैं।'],
  ],
  players: [
    ['How many can play? Two, three or four. Each one plays for themselves, without any teams.', 'कितने लोग खेल सकते हैं? दो, तीन या चार। हर कोई अपने लिए खेलता है, टीम नहीं बनती।'],
    ['The turns travel in a circle: you, Asha, Ravi, Meera, and back to you.', 'बारी गोल घूमती है, पहले आप, फिर आशा, रवि, मीरा, और वापस आप।'],
    ['Three others pick a coin before you play again. So a fat coin at the end won’t wait for you.', 'आपकी अगली बारी से पहले तीन और लोग सिक्के उठाते हैं। किनारे का मोटा सिक्का आपका इंतज़ार नहीं करेगा।'],
    ['With ten coins and three players, the starter gets four and the rest get three. That’s normal.', 'दस सिक्के और तीन खिलाड़ी हों, तो शुरू करने वाले को चार और बाक़ी को तीन-तीन। यह आम बात है।'],
  ],
  start: [
    ['Who starts? In the first game the computer chooses. This time it picked Asha.', 'पहले कौन चलेगा? पहले खेल में कंप्यूटर तय करता है। इस बार उसने आशा को चुना।'],
    ['If you press Play again, whoever finished last gets to begin the new game.', 'फिर से खेलें दबाने पर, पिछली बार जो सबसे पीछे रहा था, वही नया खेल शुरू करता है।'],
    ['You were last this time, so the first move is yours.', 'इस बार आप सबसे पीछे रहे, तो पहली चाल आपकी।'],
  ],
  time: [
    ['With the timer on, each turn gets thirty seconds. Certain rooms give fifteen or forty five.', 'टाइमर चालू हो तो हर बारी में तीस सेकंड मिलते हैं। कुछ रूम पंद्रह या पैंतालीस देते हैं।'],
    ['If you miss it, the game picks up a coin for you. The points still come to you.', 'अगर आप चूक गए, तो गेम आपकी तरफ़ से सिक्का उठा लेता है। पॉइंट फिर भी आपके ही होते हैं।'],
    ['Two late turns back to back, and your time shrinks to eight seconds, until you pick a coin yourself.', 'लगातार दो बार देर हुई, तो समय घटकर आठ सेकंड, जब तक आप ख़ुद कोई सिक्का न उठाएँ।'],
  ],
  leave: [
    ['What if someone quits? Ravi is leading with fifteen points, and then he leaves.', 'कोई खेल छोड़ दे तो? रवि पंद्रह पॉइंट के साथ सबसे आगे है, और तभी वह चला जाता है।'],
    ['The coins he had stay out of the row. You and Asha simply continue.', 'उसके जीते सिक्के कतार में वापस नहीं लौटते। आप और आशा खेल जारी रखते हैं।'],
    ['Leaving puts Ravi at the bottom, despite his fifteen. You are ahead of Asha, so you win.', 'छोड़ने की वजह से रवि पंद्रह के बाद भी आख़िरी। आप आशा से आगे हैं, तो जीत आपकी।'],
    ['If everyone else quits, it ends right there. You win with nine, even though Asha had fourteen.', 'अगर बाक़ी सब चले जाएँ, तो खेल वहीं ख़त्म। आशा के चौदह थे, फिर भी नौ वाले आप जीते।'],
    ['But if the host removes someone and you are the only one left, the game stops with no winner.', 'पर होस्ट किसी को हटाए और एक ही खिलाड़ी बचे, तो खेल रुक जाता है, कोई विजेता नहीं।'],
  ],
  settings: [
    ['The room has some choices. The row can be ten, fourteen or eighteen coins long. This one has fourteen.', 'रूम में कुछ चुनाव होते हैं। कतार में दस, चौदह या अठारह सिक्के रख सकते हैं। यह चौदह वाली है।'],
    ['And here are eighteen coins. A longer row means a longer game.', 'और यह अठारह सिक्कों वाली। कतार लंबी, तो खेल भी लंबा।'],
    ['Coin values can run from one to nine, or from one to twenty, as you see here.', 'सिक्कों के नंबर एक से नौ तक हो सकते हैं, या एक से बीस तक, जैसे यहाँ हैं।'],
    ['You can also choose one coin per turn, or one or two coins from a single end.', 'यह भी चुन सकते हैं कि हर बारी एक सिक्का उठे, या एक ही किनारे से एक या दो।'],
  ],
};
export default talk;
