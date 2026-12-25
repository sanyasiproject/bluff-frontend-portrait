// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Carrom together. The white coins are yours, the black ones are Asha’s. You both had nine, and six are already pocketed.', 'नमस्ते! चलिए, कैरम खेलना सीखते हैं। सफ़ेद गोटियाँ आपकी हैं और काली आशा की। दोनों के पास नौ थीं, और छह पॉकेट में जा चुकी हैं।'],
    ['You hit the big striker so that it pushes a white coin. Try to send that coin into a corner pocket.', 'आप बड़े स्ट्राइकर को मारते हैं ताकि वह सफ़ेद गोटी को धक्का दे। कोशिश कीजिए कि गोटी कोने के पॉकेट में गिरे।'],
    ['It went in! You had six, and now this one makes seven out of your nine coins.', 'गोटी अंदर चली गई! पहले छह थीं, अब एक और मिलाकर आपकी नौ में से सात गोटियाँ पहुँच गईं।'],
    ['See the red coin? That is the queen. Either of you can take her, and she is worth three extra points.', 'लाल गोटी देखिए, यह रानी है। आप दोनों में से कोई भी इसे ले सकता है, और इसके तीन पॉइंट अलग से मिलते हैं।'],
    ['When all your nine white coins are in and the queen has been taken, the board is yours. You win it!', 'जब आपकी सब नौ सफ़ेद गोटियाँ चली जाएँ और रानी भी ली जा चुकी हो, तो बोर्ड आपका। आप जीत गए!'],
  ],
  turn: [
    ['Now it is your turn. The striker sits on your line. Slide it left or right, but it must not sit on a coin.', 'अब आपकी बारी है। स्ट्राइकर आपकी लाइन पर रखा है। उसे बाएँ या दाएँ खिसकाइए, पर किसी गोटी के ऊपर नहीं।'],
    ['You placed it here, because from this spot it can push your coin straight towards the corner.', 'आपने उसे यहाँ रखा, क्योंकि इस जगह से वह आपकी गोटी को कोने की तरफ़ भेज सकता है।'],
    ['Now press anywhere on the board and pull backwards, like a slingshot. The little dots show where the shot will go.', 'अब बोर्ड पर कहीं भी दबाइए और गुलेल की तरह पीछे खींचिए। छोटे बिंदु बताते हैं कि निशाना किधर है।'],
    ['The farther you pull, the harder the shot. Let go, tap Shoot, and your coin rolls in. That makes eight.', 'जितना दूर खींचेंगे, शॉट उतना तेज़। छोड़िए, निशाने वाला बटन दबाइए, और आपकी गोटी अंदर। अब आठ हो गईं।'],
    ['Not happy with your aim? Before letting go, bring your finger back to the small ring. Then no shot happens.', 'निशाना पसंद नहीं आया? छोड़ने से पहले उँगली वापस छोटे घेरे में ले आइए। तब कोई शॉट नहीं लगेगा।'],
  ],
  next: [
    ['Now, who shoots next? Look for the bright name, that player has the turn. Here you are aiming at a white coin.', 'अब, अगला शॉट किसका? जो नाम चमक रहा है, बारी उसी की है। यहाँ आप सफ़ेद गोटी पर निशाना लगा रहे हैं।'],
    ['Your own coin went in, so your turn goes on. You shoot again, and you now have eight.', 'आपकी अपनी गोटी अंदर गई, इसलिए बारी आपके पास ही रहती है। आप फिर मारेंगे। अब आपकी आठ हो गईं।'],
    ['This time no coin went in. Nothing is taken away from you, but the turn passes to Asha.', 'इस बार कोई गोटी नहीं गिरी। आपका कुछ कम नहीं हुआ, पर बारी अब आशा के पास चली गई।'],
    ['Asha sits across from you and aims at the black coins. She pocketed one, so she gets another shot.', 'आशा आपके सामने बैठती है और काली गोटियों पर निशाना लगाती है। उसकी एक गोटी गिरी, तो वह फिर मारेगी।'],
  ],
  start: [
    ['Let’s see how a board begins. There are nine white coins, nine black coins, and the queen right in the middle.', 'देखिए, बोर्ड कैसे शुरू होता है। नौ सफ़ेद गोटियाँ, नौ काली, और बिल्कुल बीच में रानी।'],
    ['Whoever is first in the room gets white and takes the first shot, and the coins scatter everywhere.', 'रूम में जो पहला खिलाड़ी है, उसे सफ़ेद मिलती हैं और पहला शॉट भी। शॉट लगते ही गोटियाँ बिखर जाती हैं।'],
    ['Even if you have the black coins, don’t worry. On your screen, your line is always at the bottom.', 'आपको काली गोटियाँ मिलें, तब भी चिंता मत कीजिए। आपकी स्क्रीन पर आपकी लाइन हमेशा नीचे ही रहती है।'],
  ],
  win: [
    ['Now let’s see the points. This is your last white coin, you already have the queen, and Asha still has four coins left.', 'अब पॉइंट समझते हैं। यह आपकी आख़िरी सफ़ेद गोटी है, रानी आपके पास है, और आशा की चार गोटियाँ बाक़ी हैं।'],
    ['It went in, so you win the board. Each black coin left gives one point, so four coins give you four.', 'गोटी गई और बोर्ड आप जीत गए। हर बची काली गोटी का एक पॉइंट, तो चार गोटियों के चार पॉइंट।'],
    ['The queen was yours as well, so add three more. Four and three make seven.', 'रानी भी आपकी थी, तो तीन और जोड़िए। चार और तीन, कुल सात पॉइंट।'],
    ['Asha lost this board, so she scores nothing. Even the coins she pocketed don’t count now.', 'आशा यह बोर्ड हार गई, इसलिए उसे कुछ नहीं मिलता। उसकी पॉकेट में गई गोटियाँ भी नहीं गिनी जातीं।'],
    ['And if Asha took the queen but you win the board, nobody gets those three points. You get just four.', 'और अगर रानी आशा के पास हो पर बोर्ड आप जीतें, तो वे तीन पॉइंट किसी को नहीं मिलते। आपको बस चार।'],
  ],
  queen: [
    ['Let’s talk about the queen. Her three points count if you win the board. But first, one of your own coins must be in.', 'अब रानी की बात। बोर्ड जीतने पर उसके तीन पॉइंट मिलते हैं। पर रानी से पहले आपकी अपनी एक गोटी जानी ज़रूरी है।'],
    ['The queen went in, but she is not yours yet. Take another shot, and this time put a white coin in.', 'रानी अंदर गई, पर अभी पक्की नहीं हुई। एक शॉट और लगाइए, और इस बार सफ़ेद गोटी डालिए।'],
    ['You pocketed a white coin right after her. That is called covering the queen, and now she is yours.', 'रानी के तुरंत बाद आपने सफ़ेद गोटी डाल दी। इसे रानी कवर करना कहते हैं। अब रानी आपकी है।'],
    ['And if the queen and a white coin go in with the same shot, she is covered right away.', 'और अगर एक ही शॉट में रानी और सफ़ेद गोटी दोनों चली जाएँ, तो रानी उसी समय कवर हो जाती है।'],
  ],
  back: [
    ['What if you can’t cover her? The queen is in, so your next shot must bring a white coin. A black one won’t help.', 'रानी कवर न हो तो? रानी अंदर है, इसलिए अगले शॉट में सफ़ेद गोटी जानी चाहिए। काली गोटी से काम नहीं चलेगा।'],
    ['No white coin went in. So the queen comes out to the middle again, and it is Asha’s turn.', 'कोई सफ़ेद गोटी नहीं गई। इसलिए रानी फिर बीच में आ जाती है और बारी आशा की।'],
    ['If the queen and the striker fall in together, that is a foul. The queen comes back, and one of your coins too.', 'रानी और स्ट्राइकर साथ गिर जाएँ तो फ़ाउल है। रानी वापस आती है, और आपकी एक गोटी भी।'],
    ['On another board, you aim at the queen before pocketing any white coin. That is too early.', 'दूसरे बोर्ड पर, कोई सफ़ेद गोटी डाले बिना आपने रानी पर निशाना लगा दिया। यह बहुत जल्दी है।'],
    ['So she comes straight back and your turn ends. But you don’t lose any coin for it.', 'इसलिए रानी फ़ौरन वापस आ जाती है और आपकी बारी ख़त्म। पर इसके लिए आपकी कोई गोटी नहीं कटती।'],
  ],
  foul: [
    ['Now the fouls. You have five coins in, and you hit a white coin near the corner very hard.', 'अब फ़ाउल समझिए। आपकी पाँच गोटियाँ जा चुकी हैं, और आप कोने के पास वाली सफ़ेद गोटी को ज़ोर से मारते हैं।'],
    ['Oh, the striker fell in. That is a foul! One coin comes back out, so you have four, and Asha shoots.', 'अरे, स्ट्राइकर ही गिर गया। यह फ़ाउल है! आपकी एक गोटी वापस निकलती है, तो चार बचीं, और आशा मारेगी।'],
    ['If your coin and the striker both fall in, the coin does count, but one coin is returned. So you stay at four.', 'गोटी और स्ट्राइकर दोनों गिरें, तो गोटी गिनी जाती है, पर एक गोटी वापस करनी पड़ती है। तो चार ही रहीं।'],
    ['If your striker hits no coin at all, that is also a foul. Four becomes three.', 'स्ट्राइकर किसी भी गोटी को न छुए, तो वह भी फ़ाउल है। चार से घटकर तीन रह जाती हैं।'],
    ['If you haven’t pocketed any coin yet, there is nothing to give back. You only lose your turn.', 'अगर अभी तक आपकी कोई गोटी गई ही नहीं, तो लौटाने को कुछ नहीं। बस आपकी बारी चली जाती है।'],
  ],
  hers: [
    ['Black is Asha’s colour. But what happens if you knock a black coin in by mistake?', 'काला रंग आशा का है। पर अगर गलती से आपसे काली गोटी गिर जाए तो क्या होगा?'],
    ['It goes into Asha’s count, so she moves from six to seven, and your turn is over.', 'वह आशा के हिसाब में जुड़ती है, तो उसकी छह से सात हो गईं, और आपकी बारी ख़त्म।'],
    ['And if one white and one black coin fall together, both are counted, and you get to shoot again.', 'और अगर एक ही शॉट में सफ़ेद और काली दोनों गिरें, तो दोनों गिनी जाती हैं और आप फिर मारते हैं।'],
  ],
  gift: [
    ['Careful here. Asha already has the queen, and she has only one black coin left.', 'यहाँ संभलकर खेलिए। रानी आशा के पास है, और उसकी बस एक काली गोटी बची है।'],
    ['You knocked it in, so Asha wins the board. Three points for the white coins and three for the queen make six.', 'आपसे वही गोटी गिर गई, तो बोर्ड आशा जीत गई। सफ़ेद गोटियों के तीन और रानी के तीन, कुल छह पॉइंट।'],
    ['If the queen is not yet covered, then it counts as your foul. Her coin comes back, and one of your white coins too.', 'अगर रानी अभी कवर नहीं हुई, तो यह आपका फ़ाउल है। उसकी गोटी वापस आती है, और आपकी एक सफ़ेद भी।'],
  ],
  last: [
    ['What about your last coin? Only one white coin is left, but the queen is still on the board. Take her first.', 'अब आख़िरी गोटी। बस एक सफ़ेद बची है, पर रानी अभी बोर्ड पर है। इसलिए पहले रानी लीजिए।'],
    ['The queen is in. Now use your last white coin to cover her.', 'रानी अंदर चली गई। अब अपनी आख़िरी सफ़ेद गोटी से उसे कवर कीजिए।'],
    ['That went in too! The queen is covered, all nine white coins are gone, and you win the board.', 'वह भी चली गई! रानी कवर हो गई, सब नौ सफ़ेद गोटियाँ ख़त्म, और बोर्ड आप जीत गए।'],
    ['If you put your last coin in before the queen, it is a foul. That coin returns, and one more with it.', 'रानी से पहले आख़िरी गोटी डाल दी, तो फ़ाउल है। वह गोटी वापस आती है, और साथ में एक और।'],
  ],
  walls: [
    ['Black coins blocking the way? Use the walls. The striker bounces off them and comes back.', 'रास्ते में काली गोटियाँ आ रही हैं? दीवार का सहारा लीजिए। स्ट्राइकर दीवार से टकराकर वापस आता है।'],
    ['It bounces off the wall, reaches your coin, and in it goes. Now you have seven.', 'स्ट्राइकर दीवार से उछला, आपकी गोटी तक पहुँचा और गोटी अंदर। अब आपकी सात हो गईं।'],
    ['Is your coin sitting behind your line? Just pull the other way and shoot backwards.', 'गोटी आपकी लाइन के पीछे है? बस उलटी तरफ़ खींचिए और पीछे की ओर मारिए।'],
    ['It went in, and you have eight. You see, you can shoot in any direction.', 'गोटी गई और आपकी आठ हो गईं। देखिए, आप किसी भी तरफ़ मार सकते हैं।'],
  ],
  switches: [
    ['Let’s look at the buttons below. If your aim looks wrong, the arrows turn it, minus and plus change the power, and the cross removes it.', 'नीचे के बटन देखिए। निशाना ग़लत लगे तो तीर उसे घुमाते हैं, घटाने और जोड़ने वाले बटन ज़ोर बदलते हैं, और काटा उसे हटाता है।'],
    ['In the beginning, Full is switched on. So a long pull gives a really hard shot.', 'शुरू में पूरा वाला बटन चालू रहता है। इसलिए लंबा खींचने पर शॉट बहुत ज़ोर से लगता है।'],
    ['Tap Soft, and the same pull now gives a gentle shot. That helps when a coin is close to a corner.', 'हल्का बटन दबाइए, तो उतना ही खींचने पर शॉट धीमा लगेगा। कोने के पास वाली गोटी के लिए यह बढ़िया है।'],
    ['With Lift to shoot, there is no button to press. Just lift your finger and the striker goes at once.', 'छोड़ते ही शॉट चालू हो तो कोई बटन नहीं दबाना। उँगली उठाते ही स्ट्राइकर चल पड़ता है।'],
  ],
  time: [
    ['Now about time. Every shot gets twenty seconds, counted from when all the coins stop moving.', 'अब समय की बात। हर शॉट के लिए बीस सेकंड मिलते हैं, और गिनती सब गोटियाँ रुकने के बाद शुरू होती है।'],
    ['If you run out of time, the game takes the shot for you, gently and straight from the middle.', 'समय ख़त्म हो जाए तो गेम आपकी तरफ़ से शॉट लगाता है, बीच से, धीरे और सीधा।'],
    ['That shot counts as yours. Here it hit nothing, so it is a foul, and six coins become five.', 'वह शॉट आपका ही माना जाता है। यहाँ वह किसी को नहीं लगा, तो फ़ाउल, और छह से पाँच गोटियाँ रह गईं।'],
  ],
  leave: [
    ['What if someone leaves? If Asha leaves the game, you win immediately.', 'अगर कोई गेम छोड़ दे तो? आशा चली जाए, तो आप उसी समय जीत जाते हैं।'],
    ['In two against two, if Asha leaves, her partner Meera loses too. So you and Ravi win at once.', 'दो बनाम दो में आशा चली जाए तो उसकी साथी मीरा भी हार जाती है। आप और रवि तुरंत जीत जाते हैं।'],
    ['In Points mode, the rest keep playing. Whoever stays till the end wins.', 'पॉइंट मोड में बाक़ी लोग खेलते रहते हैं। जो आख़िर तक टिका रहे, वही जीतता है।'],
    ['If Asha leaves after putting the queen in but before covering it, the queen returns to the middle.', 'आशा ने रानी डाली पर कवर करने से पहले चली गई, तो रानी वापस बीच में आ जाती है।'],
    ['If the host removes a player and only one side remains, then nobody is the winner.', 'अगर होस्ट किसी को हटा दे और सिर्फ़ एक ही तरफ़ के लोग बचें, तो कोई नहीं जीतता।'],
  ],
  team: [
    ['Now team play. With four people, partners face each other. You and Ravi get white, Asha and Meera get black.', 'अब टीम का खेल। चार लोग हों तो साथी आमने-सामने बैठते हैं। आप और रवि को सफ़ेद, आशा और मीरा को काली।'],
    ['Turns go round the board one by one. First you, then Asha, then Ravi, then Meera.', 'बारी बोर्ड के चारों ओर एक-एक करके घूमती है। पहले आप, फिर आशा, फिर रवि, फिर मीरा।'],
    ['Ravi pockets a white coin. That is good for both of you, and Ravi takes another shot.', 'रवि ने सफ़ेद गोटी डाली। इससे आप दोनों का फ़ायदा है, और रवि एक शॉट और मारेगा।'],
    ['All white coins are in and Ravi covered the queen. Four and three make seven, and you both get seven.', 'सब सफ़ेद गोटियाँ चली गईं और रानी रवि ने कवर की। चार और तीन सात, और आप दोनों को सात पॉइंट।'],
  ],
  length: [
    ['There are two lengths. Quick is just one board. Whoever wins that board wins the whole game.', 'खेल दो तरह का है। छोटे गेम में बस एक बोर्ड होता है। जो वह बोर्ड जीते, गेम उसी का।'],
    ['Full has several boards, and the points keep adding. Here you win the first board with seven points.', 'पूरे गेम में कई बोर्ड होते हैं और पॉइंट जुड़ते जाते हैं। यहाँ पहला बोर्ड आपने सात पॉइंट से जीता।'],
    ['Asha takes the second board with six points. On every new board, the first shot passes to the next player.', 'दूसरा बोर्ड आशा ने छह पॉइंट से जीता। हर नए बोर्ड में पहला शॉट अगले खिलाड़ी को मिलता है।'],
    ['Later you have eighteen and win eight more, making twenty six. The first to reach twenty five wins the game.', 'बाद में आपके अठारह थे और आठ मिले, कुल छब्बीस। जो सबसे पहले पच्चीस तक पहुँचे, वह जीतता है।'],
    ['If nobody reaches twenty five in eight boards, more points win. If they are equal, one extra board is played.', 'आठ बोर्ड तक कोई पच्चीस न पहुँचे, तो ज़्यादा पॉइंट वाला जीतता है। पॉइंट बराबर हों तो एक बोर्ड और।'],
  ],
  players: [
    ['Two players sit facing each other, and they can pick either Classic or Points.', 'दो खिलाड़ी आमने-सामने बैठते हैं, और क्लासिक या पॉइंट, कोई भी मोड चुन सकते हैं।'],
    ['With three players, only Points mode is possible. Each one shoots from their own side and plays for themselves.', 'तीन खिलाड़ी हों तो सिर्फ़ पॉइंट मोड चलता है। हर कोई अपनी तरफ़ से मारता है और अपने लिए खेलता है।'],
    ['With four players, Classic means two against two. In Points, everyone is on their own.', 'चार खिलाड़ी हों तो क्लासिक में दो बनाम दो होता है। पॉइंट मोड में हर कोई अकेला।'],
  ],
  free: [
    ['Now the other mode, Points. Any coin is for anyone. White gives twenty, black gives ten, and the queen fifty.', 'अब दूसरा तरीक़ा, पॉइंट मोड। हर गोटी सबकी है। सफ़ेद के बीस, काली के दस, और रानी के पचास।'],
    ['You pocket a white coin and get twenty points. Then you shoot once more.', 'आपने सफ़ेद गोटी डाली, बीस पॉइंट मिल गए। अब आप एक बार और मारेंगे।'],
    ['A black coin is also good for ten, so twenty and ten make thirty. After any coin, you go again.', 'काली गोटी के भी दस पॉइंट हैं। बीस और दस तीस। कोई भी गोटी डालिए, बारी आपकी रहती है।'],
    ['Nothing went in this time. So you get no points, and Asha takes her shot.', 'इस बार कुछ नहीं गया। तो कोई पॉइंट नहीं, और अब आशा मारेगी।'],
  ],
  fifty: [
    ['The queen is worth fifty points here. But just like before, you have to cover her.', 'यहाँ रानी के पचास पॉइंट हैं। पर पहले की तरह उसे कवर भी करना पड़ता है।'],
    ['She is in, but you don’t get her points yet. Your next shot has to put in any coin.', 'रानी अंदर गई, पर पॉइंट अभी नहीं मिले। अगले शॉट में कोई भी एक गोटी डालनी होगी।'],
    ['A black coin covered her. Ten for the coin and fifty for the queen take you from fifty to one hundred and ten.', 'काली गोटी से रानी कवर हो गई। गोटी के दस और रानी के पचास, पचास से सीधे एक सौ दस।'],
    ['If you pocket no coin after her, the queen returns to the middle and you get no points for her.', 'रानी के बाद कोई गोटी न जाए, तो रानी वापस बीच में आ जाती है और उसके पॉइंट नहीं मिलते।'],
    ['If the queen is the only piece left, she needs no cover. You get the fifty straight away.', 'अगर बोर्ड पर बस रानी बची हो, तो कवर की ज़रूरत नहीं। पचास पॉइंट तुरंत मिलते हैं।'],
  ],
  minus: [
    ['In this mode the fouls stay the same: the striker dropping in, or missing every coin.', 'इस मोड में भी फ़ाउल वही हैं। स्ट्राइकर का गिरना, या किसी भी गोटी को न लगना।'],
    ['Your striker fell in, so ten points are cut. Thirty becomes twenty, and your turn ends.', 'आपका स्ट्राइकर गिर गया, तो दस पॉइंट कटे। तीस से बीस, और बारी ख़त्म।'],
    ['A coin and the striker fall together. The coin gives twenty, then ten are cut, so you are at thirty.', 'गोटी और स्ट्राइकर साथ गिरे। गोटी के बीस जुड़े, फिर दस कटे, तो आपके तीस हुए।'],
    ['If you have very few points, your score can even go below zero, like minus ten.', 'पॉइंट बहुत कम हों तो आपका स्कोर शून्य से भी नीचे जा सकता है, जैसे माइनस दस।'],
  ],
  end: [
    ['Let’s see the finish. Just one coin remains on the board.', 'अब देखते हैं खेल कैसे ख़त्म होता है। बोर्ड पर बस एक गोटी बची है।'],
    ['You pocket it, so the board ends. You reach one hundred and eighty, and the highest score wins.', 'आपने उसे डाल दिया और बोर्ड ख़त्म। आपके एक सौ अस्सी हुए, और सबसे ज़्यादा पॉइंट वाला जीतता है।'],
    ['A Quick game is one board. A Full game is three boards, and all three scores are added together.', 'छोटे गेम में एक बोर्ड होता है। पूरे गेम में तीन, और तीनों के पॉइंट जोड़े जाते हैं।'],
    ['And if the scores are equal at the end, both players win.', 'और अगर आख़िर में पॉइंट बराबर निकलें, तो दोनों जीत जाते हैं।'],
  ],
};
export default talk;
