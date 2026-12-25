// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Khota Sikka together. Everyone secretly hides one fake coin here. A fake is either too heavy or too light.', 'नमस्ते! चलिए, खोटा सिक्का खेलना सीखते हैं। हर खिलाड़ी चुपके से एक खोटा सिक्का छुपाता है। वह ज़्यादा भारी या ज़्यादा हल्का होता है।'],
    ['Use the balance to catch Asha’s fake, and say heavy or light. Then you get three points.', 'तराज़ू से आशा का खोटा सिक्का पकड़िए और बताइए भारी है या हल्का। तब आपको तीन पॉइंट मिलते हैं।'],
    ['Your own fake is coin six. If nobody finds it till the end, you get four points. Three and four make seven.', 'आपका खोटा सिक्का छह नंबर है। आख़िर तक कोई न पकड़े, तो आपको चार पॉइंट मिलते हैं। तीन और चार, सात।'],
    ['But a wrong answer takes away one point. So you have six. The most points wins at the end.', 'पर हर ग़लत जवाब एक पॉइंट घटाता है। तो अब आपके छह हुए। आख़िर में सबसे ज़्यादा पॉइंट वाला जीतता है।'],
  ],
  forge: [
    ['First you make your fake. The three coins with a blue ring are yours. Only you know which they are.', 'सबसे पहले अपना खोटा सिक्का बनाइए। नीले घेरे वाले तीन सिक्के आपके हैं। यह सिर्फ़ आप जानते हैं।'],
    ['Now tap one of those three coins. That coin becomes your fake.', 'अब उन तीन में से एक सिक्के पर टैप कीजिए। वही आपका खोटा सिक्का बन जाएगा।'],
    ['Next, choose if it is too heavy or too light. Here you pick Heavy.', 'अब चुनिए कि वह ज़्यादा भारी हो या ज़्यादा हल्का। यहाँ आप भारी चुनते हैं।'],
    ['Press Lock in. The star marks your fake. Your other coins, two and eleven, stay real.', 'लॉक करो दबाइए। तारा आपका खोटा सिक्का दिखाता है। आपके बाक़ी सिक्के, दो और ग्यारह, असली रहते हैं।'],
    ['Asha also turns one of her coins into a fake now. You cannot see which one it is.', 'आशा भी अभी अपना एक सिक्का खोटा बनाती है। आपको नहीं दिखता कि कौन-सा।'],
  ],
  turn: [
    ['On your turn, fill both pans. Put the same count on each side, from one to four coins.', 'आपकी बारी में दोनों पलड़ों पर सिक्के रखिए। दोनों तरफ़ गिनती बराबर, एक से चार तक।'],
    ['Tap a coin once for the left pan, again for the right pan, and once more to remove it.', 'सिक्के पर एक टैप से वह बाएँ पलड़े पर, दूसरे से दाएँ पर, और तीसरे से हट जाता है।'],
    ['Coins one and nine sit on the left, four and five on the right. Now press Weigh.', 'बाएँ पलड़े पर एक और नौ हैं, दाएँ पर चार और पाँच। अब तौलो दबाइए।'],
    ['Everyone sees the right side is heavier. So either one or nine is light, or four or five is heavy.', 'सबको दिखता है कि दायाँ भारी है। तो या एक या नौ हल्का है, या चार या पाँच भारी।'],
    ['Now everybody gets eight seconds to name a fake or press Pass. After that, Asha weighs.', 'अब सबको आठ सेकंड मिलते हैं, खोटा सिक्का बताइए या पास दबाइए। उसके बाद आशा तौलती है।'],
  ],
  one: [
    ['Now a puzzle. You know Asha’s fake is nine, ten or twelve, and it is light. Which one?', 'अब एक पहेली। आपको पता है कि आशा का खोटा सिक्का नौ, दस या बारह है, और हल्का है। कौन-सा?'],
    ['Put nine on one side and ten on the other. Keep twelve aside. Only three things can happen.', 'एक तरफ़ नौ और दूसरी तरफ़ दस रखिए। बारह को बाहर रखिए। सिर्फ़ तीन बातें हो सकती हैं।'],
    ['If the left pan rises, nine is the lighter one. So nine is the fake!', 'अगर बायाँ पलड़ा ऊपर जाए, तो नौ हल्का है। यानी नौ ही खोटा है!'],
    ['If the right pan rises, ten is lighter. So ten is the fake.', 'अगर दायाँ पलड़ा ऊपर जाए, तो दस हल्का है। यानी दस खोटा है।'],
    ['If it stays level, nine and ten weigh the same, so both are real. That leaves twelve.', 'तराज़ू सीधा रहे, तो नौ और दस बराबर हैं, दोनों असली। तो बचा बारह।'],
  ],
  read: [
    ['Now let us read the balance. All these coins are real and weigh the same, so it stays level.', 'अब तराज़ू पढ़ना सीखिए। यहाँ सब सिक्के असली हैं और वज़न बराबर है, इसलिए वह सीधा रहता है।'],
    ['Here coin three is a heavy fake. Its weight pulls that pan down.', 'यहाँ तीन नंबर भारी खोटा सिक्का है। उसके वज़न से वह पलड़ा नीचे जाता है।'],
    ['Now coin three is a light fake. Its pan goes up, so the other pan sits lower.', 'अब तीन नंबर हल्का खोटा सिक्का है। उसका पलड़ा ऊपर जाता है, तो दूसरा नीचे रहता है।'],
    ['In a game you only see the tilt. So one or three may be heavy, or five or seven light.', 'खेल में सिर्फ़ झुकाव दिखता है। तो हो सकता है एक या तीन भारी हो, या पाँच या सात हल्का।'],
    ['Only Asha’s fake can tilt it here, so it is on a pan. All others, except your six, are real.', 'यहाँ सिर्फ़ आशा का सिक्का तराज़ू झुका सकता है, तो वह पलड़े पर है। आपके छह को छोड़कर बाक़ी असली हैं।'],
  ],
  less: [
    ['Let us narrow it down. Your three coins are not hers, so twelve minus three leaves nine suspects.', 'अब शक कम करते हैं। आपके तीन सिक्के उसके नहीं हैं, तो बारह में से तीन घटाकर नौ बचे।'],
    ['Weigh three against three. It stays level, so those six are real. Only three suspects remain.', 'तीन के सामने तीन तौलिए। तराज़ू सीधा है, तो वे छह असली हैं। अब सिर्फ़ तीन पर शक है।'],
    ['Next, nine and ten face your real two and eleven. The left rises, so nine or ten is light.', 'अगली बार नौ और दस के सामने आपके असली दो और ग्यारह। बायाँ ऊपर गया, तो नौ या दस हल्का है।'],
    ['Then weigh nine against ten. The left rises again. So nine is the light fake!', 'फिर नौ के सामने दस तौलिए। बायाँ फिर ऊपर गया। तो नौ ही हल्का खोटा सिक्का है!'],
    ['Say coin nine is light and get three points. Your own real coins helped you find it.', 'बताइए कि नौ नंबर हल्का है और तीन पॉइंट लीजिए। आपके अपने असली सिक्के काम आए।'],
  ],
  book: [
    ['There is a notebook to help you. Every weighing is written there, newest on top, for all to read.', 'मदद के लिए एक कॉपी है। हर तौल उसमें लिखी जाती है, सबसे नई सबसे ऊपर, और सब पढ़ सकते हैं।'],
    ['This line shows one and nine on the left, four and five on the right. The right went down.', 'यह लाइन बताती है कि बाएँ एक और नौ थे, दाएँ चार और पाँच। दायाँ नीचे गया।'],
    ['That means one or nine may be light, or four or five may be heavy.', 'इसका मतलब, या तो एक या नौ हल्का है, या चार या पाँच भारी।'],
    ['Later the left rose again. Nine was the only coin on that side both times. So it is nine!', 'बाद में बायाँ फिर ऊपर गया। दोनों बार उस तरफ़ बस नौ था। तो खोटा नौ ही है!'],
    ['Press Notes, then tap a coin to mark it real, heavy or light. Your marks are only for you.', 'नोट्स दबाइए और सिक्के पर टैप करके असली, भारी या हल्का लिखिए। ये निशान सिर्फ़ आपको दिखते हैं।'],
  ],
  two: [
    ['Ravi joins, so now there are three fakes. His heavy four and Asha’s light nine are on the pans.', 'रवि भी आ गया, तो अब तीन खोटे सिक्के हैं। उसका भारी चार और आशा का हल्का नौ पलड़ों पर हैं।'],
    ['Both push the left side down, so it tips by two steps. One and one make two fakes.', 'दोनों की वजह से बायाँ नीचे जाता है, वह दो खाँचे झुकता है। एक और एक, दो खोटे सिक्के।'],
    ['Now both sit on the left. One pulls down and one lifts up, so it looks level with two fakes!', 'अब दोनों बाएँ हैं। एक नीचे खींचता है, एक ऊपर, तो दो खोटे होकर भी तराज़ू सीधा लगता है!'],
    ['So with three or more players, do not fully trust a level balance. Change the coins and weigh again.', 'इसलिए तीन या ज़्यादा खिलाड़ी हों, तो सीधे तराज़ू पर पूरा भरोसा मत कीजिए। सिक्के बदलकर फिर तौलिए।'],
    ['Your own fake tilts it too. Your heavy six pulls the left pan down, and only you know why.', 'आपका खोटा सिक्का भी तराज़ू झुकाता है। आपका भारी छह बायाँ पलड़ा नीचे खींचता है, वजह सिर्फ़ आपको पता है।'],
  ],
  catch: [
    ['After every weighing, you may name one coin, but never your own fake. You are sure nine is light.', 'हर तौल के बाद आप एक सिक्का बता सकते हैं, पर अपना खोटा नहीं। आपको पक्का है कि नौ हल्का है।'],
    ['So tap coin nine.', 'तो नौ नंबर सिक्के पर टैप कीजिए।'],
    ['It is a light one, so tap Light. Then press Lock in claim.', 'वह हल्का है, तो हल्के वाला बटन दबाइए। फिर दावा पक्का करो दबाइए।'],
    ['You are right! Coin nine flips to Asha’s colour. You get three points, and Asha loses nothing.', 'आप सही निकले! नौ पलटकर आशा का रंग दिखाता है। आपको तीन पॉइंट मिले, आशा का कुछ नहीं कटा।'],
    ['That coin is now open. It cannot go on a pan, and nobody can name it again.', 'अब वह सिक्का खुल गया है। वह पलड़े पर नहीं जा सकता और उसे दोबारा कोई नहीं बता सकता।'],
  ],
  shared: [
    ['Now Ravi plays too. You and Ravi both say nine is light, and all answers open at once.', 'अब रवि भी खेल रहा है। आप और रवि दोनों कहते हैं कि नौ हल्का है, और जवाब एक साथ खुलते हैं।'],
    ['You are both right. When two or more are right, each gets two points instead of three.', 'आप दोनों सही हैं। दो या ज़्यादा लोग सही हों, तो हर एक को तीन की जगह दो पॉइंट मिलते हैं।'],
    ['So if you are sure, say it now. After another weighing, others may know it too.', 'इसलिए पक्का पता हो तो अभी बोलिए। अगली तौल के बाद दूसरों को भी पता चल सकता है।'],
    ['But if you two name different fakes and both are right, each gets the full three points.', 'पर अगर दोनों अलग-अलग खोटे सिक्के सही बताएँ, तो हर एक को पूरे तीन पॉइंट मिलते हैं।'],
  ],
  wrong: [
    ['What if you are wrong? You call ten heavy, but ten is real. You lose one point.', 'अगर ग़लत बताया तो? आपने दस को भारी कहा, पर दस असली है। एक पॉइंट कटा।'],
    ['Nine is fake, but it is light. Saying heavy is wrong too, so now you are at minus two.', 'नौ खोटा है, पर हल्का। भारी कहना भी ग़लत है, तो अब आप माइनस दो पर हैं।'],
    ['If you are not sure, press Pass. It costs nothing, and you can answer after the next weighing.', 'पक्का न हो तो पास दबाइए। कुछ नहीं कटता, और अगली तौल के बाद जवाब दे सकते हैं।'],
  ],
  hide: [
    ['Now all weighings are over, and nobody has named your fake, coin six.', 'अब सारी तौल हो चुकी है, और आपका खोटा सिक्का छह किसी ने नहीं बताया।'],
    ['So it is revealed now, and you earn four points. Three and four make seven.', 'तो अब वह दिखाया जाता है और आपको चार पॉइंट मिलते हैं। तीन और चार, सात।'],
    ['But if Asha finds your six, she gets three points and you lose the chance for these four.', 'पर अगर आशा आपका छह पकड़ ले, तो उसे तीन पॉइंट मिलते हैं और आपको ये चार नहीं।'],
    ['A smart trick is to weigh your fake now and then. If you never touch it, others get suspicious.', 'एक चालाकी यह है कि अपना खोटा सिक्का भी कभी तौलिए। कभी न छुएँ तो दूसरों को शक हो जाता है।'],
  ],
  end: [
    ['When does the game end? With two players, each weighs four times. That is eight weighings in all.', 'खेल कब ख़त्म होता है? दो खिलाड़ी हों तो हर कोई चार बार तौलता है। कुल आठ तौल।'],
    ['If every fake is found before that, the game ends right away.', 'अगर सारे खोटे सिक्के पहले ही मिल जाएँ, तो खेल तुरंत ख़त्म हो जाता है।'],
    ['Here you both have three points. With equal points, you both share first place.', 'यहाँ आप दोनों के तीन पॉइंट हैं। पॉइंट बराबर हों, तो पहला नंबर दोनों का होता है।'],
  ],
  time: [
    ['Watch the clock. You get twenty seconds to make a fake. If late, the game picks one of your three.', 'घड़ी का ध्यान रखिए। खोटा सिक्का बनाने को बीस सेकंड हैं। देर हुई तो खेल आपके तीन में से एक चुन लेता है।'],
    ['To answer you have eight seconds. If you say nothing in time, it counts as Pass.', 'जवाब देने को आठ सेकंड हैं। समय पर कुछ न कहें, तो उसे पास माना जाता है।'],
    ['Some rooms also time your turn. If you are too slow, the game weighs for you.', 'कुछ रूम में बारी की घड़ी भी होती है। देर हो जाए तो खेल आपकी जगह तौल देता है।'],
  ],
  leave: [
    ['What if Ravi walks out? His fake coin still stays among the coins.', 'अगर रवि खेल छोड़ दे तो? उसका खोटा सिक्का फिर भी सिक्कों में ही रहता है।'],
    ['You can still catch it for three points. Here it is coin four, and it is heavy.', 'आप उसे अब भी पकड़कर तीन पॉइंट ले सकते हैं। यहाँ वह चार नंबर है और भारी है।'],
    ['Even if nobody finds it, Ravi gets no four points. He ranks below everyone who stayed.', 'कोई न पकड़े, तब भी रवि को चार पॉइंट नहीं मिलते। वह रुकने वालों से नीचे रहता है।'],
    ['If everyone else leaves, the game ends at once and you are the winner.', 'अगर सिर्फ़ आप बचें, तो खेल तुरंत ख़त्म और जीत आपकी।'],
  ],
  players: [
    ['The coins depend on the players. Two players get twelve coins and two fakes, with four weighings each.', 'सिक्के खिलाड़ियों पर निर्भर हैं। दो खिलाड़ी हों तो बारह सिक्के, दो खोटे, और हर एक की चार तौल।'],
    ['With three players there are twelve coins and three fakes. Everyone weighs three times.', 'तीन खिलाड़ी हों तो बारह सिक्के और तीन खोटे। हर कोई तीन बार तौलता है।'],
    ['With four players you get fifteen coins and four fakes. Everyone weighs three times.', 'चार खिलाड़ी हों तो पंद्रह सिक्के और चार खोटे। हर कोई तीन बार तौलता है।'],
    ['With five players there are fifteen coins and five fakes. Each one weighs only twice.', 'पाँच खिलाड़ी हों तो पंद्रह सिक्के और पाँच खोटे। हर कोई सिर्फ़ दो बार तौलता है।'],
    ['The game decides who weighs first. In the next game, the last player of the old one starts.', 'पहले कौन तौलेगा, यह खेल चुनता है। अगले खेल में पिछले खेल का आख़िरी खिलाड़ी शुरू करता है।'],
  ],
  team: [
    ['You can also play in teams. Ravi is your partner, and only you can see his fake, marked with a star.', 'टीम बनाकर भी खेल सकते हैं। रवि आपका साथी है, और उसका खोटा सिक्का तारे के साथ सिर्फ़ आपको दिखता है।'],
    ['Now hunt the fakes of Asha and Meera. You and Ravi both say nine is light, and it is right.', 'अब आशा और मीरा के खोटे सिक्के ढूँढिए। आप और रवि दोनों नौ को हल्का कहते हैं, और यह सही है।'],
    ['So each of you gets two points. Team points are added, making four. The bigger total wins.', 'तो हर एक को दो पॉइंट मिले। टीम के जुड़कर चार हुए। ज़्यादा पॉइंट वाली टीम जीतती है।'],
    ['Your fake and Ravi’s stayed hidden, so four each. With your earlier four, that makes twelve. Meera’s four goes to her team.', 'आपका और रवि का सिक्का छुपा रहा, तो चार-चार। पहले के चार मिलाकर आपकी टीम के बारह। मीरा के चार उसकी टीम को।'],
    ['If Ravi leaves, you continue alone and his points stay with you. A team with no one left loses.', 'रवि चला जाए तो आप अकेले खेलते हैं और उसके पॉइंट रहते हैं। जिस टीम में कोई न बचे, वह हारती है।'],
  ],
  jugaad: [
    ['Some rooms have Jugaad, one use for each player. It makes your heavy fake six lie once.', 'कुछ रूम में जुगाड़ होता है, हर एक को एक बार। इससे आपका भारी खोटा सिक्का छह एक बार धोखा देता है।'],
    ['Press Arm Jugaad. It works the next time your fake sits on a pan during a weighing.', 'जुगाड़ लगाओ दबाइए। अगली बार जब आपका खोटा सिक्का पलड़े पर होगा, तब यह चलेगा।'],
    ['Your six is on the left. It is heavy but now acts light, so the left pan rises.', 'आपका छह बाएँ है। वह भारी है पर अभी हल्का लगता है, तो बायाँ पलड़ा ऊपर जाता है।'],
    ['Asha is fooled and calls six light. She is wrong, because only the real weight counts.', 'आशा धोखा खा जाती है और छह को हल्का कहती है। ग़लत, क्योंकि गिना असली वज़न ही जाता है।'],
    ['Others learn of your Jugaad only at the end. If your fake is caught before you use it, it is gone.', 'दूसरों को जुगाड़ का पता आख़िर में चलता है। इस्तेमाल से पहले सिक्का पकड़ा जाए, तो जुगाड़ भी गया।'],
  ],
  three: [
    ['Some rooms allow three pans, twice in a game. Each time it uses up one of your weighings.', 'कुछ रूम में तीन पलड़े भर सकते हैं, एक खेल में दो बार। हर बार आपकी एक तौल ख़र्च होती है।'],
    ['Ask which pan is heaviest. If only pan A, then a heavy fake is sitting on A.', 'पूछिए कि सबसे भारी पलड़ा कौन-सा है। सिर्फ़ ए हो, तो भारी खोटा सिक्का ए पर है।'],
    ['If A and B are both heaviest, they match, so C is lighter. The light fake is on C.', 'अगर ए और बी दोनों सबसे भारी हैं, तो वे बराबर हैं और सी हल्का है। हल्का खोटा सिक्का सी पर है।'],
    ['If all three match, every coin on those pans is real.', 'तीनों बराबर हों, तो पलड़ों के सारे सिक्के असली हैं।'],
    ['You can also ask for the middle pan. If only B, then A and C differ, one heavy and one light.', 'बीच वाला पलड़ा भी पूछ सकते हैं। सिर्फ़ बी हो, तो ए और सी अलग हैं, एक भारी और एक हल्का।'],
  ],
};
export default talk;
