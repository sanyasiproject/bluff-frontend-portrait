// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Nim together. You and Asha take coins from these piles, turn by turn. You go now.', 'नमस्ते! चलिए, निम खेलना सीखते हैं। आप और आशा इन ढेरों से बारी-बारी सिक्के उठाते हैं। अभी आप चलिए।'],
    ['You pick one coin from the second pile. Two coins were there, so only one remains.', 'आपने दूसरे ढेर से एक सिक्का उठाया। वहाँ दो थे, तो अब एक ही बचा।'],
    ['Now Asha has to take something too. She lifts the coin from the first pile.', 'अब आशा को भी कुछ उठाना पड़ेगा। वह पहले ढेर वाला सिक्का ले लेती है।'],
    ['The final coin is yours. The table is empty, so you are the winner!', 'आख़िरी सिक्का आपने उठा लिया। टेबल ख़ाली हो गई, तो जीत आपकी!'],
  ],
  turn: [
    ['Here is how a turn works. You may take coins, but from just one pile.', 'देखिए, एक बारी कैसे चलती है। सिक्के उठाइए, पर सिर्फ़ एक ही ढेर से।'],
    ['Tap on the pile you like. Its top coin lifts up, which means it is chosen.', 'जो ढेर पसंद हो, उस पर टैप कीजिए। सबसे ऊपर वाला सिक्का उठ जाता है, मतलब वह चुना गया।'],
    ['Want one more coin? Press the plus button.', 'एक सिक्का और चाहिए? तो प्लस वाला बटन दबाइए।'],
    ['You can also tap a coin lower down. It and everything above get picked, so now you have three.', 'नीचे वाले किसी सिक्के पर भी टैप कर सकते हैं। वह और ऊपर के सब चुने जाते हैं, अब तीन हो गए।'],
    ['Now press the Take button. Five minus three leaves two, and Asha’s turn begins.', 'अब तीन उठाओ वाला बटन दबाइए। पाँच में से तीन गए, दो बचे, और आशा की बारी।'],
  ],
  may: [
    ['How many can you take? Even just a single coin is fine.', 'कितने सिक्के उठा सकते हैं? सिर्फ़ एक भी चलता है।'],
    ['Or several coins at once, as long as they are from one pile. Here three from the second.', 'या कई सिक्के एक साथ, बस एक ही ढेर से हों। यहाँ दूसरे से तीन।'],
    ['You may even clear a whole pile, like the third one here.', 'पूरा ढेर भी उठा सकते हैं, जैसे यहाँ तीसरा वाला।'],
    ['But mixing is not allowed. In one turn you cannot take from two piles.', 'पर मिलाकर नहीं उठा सकते। एक बारी में दो ढेरों से लेना मना है।'],
    ['And there is no passing. You must take at least one coin.', 'और बारी टाल नहीं सकते। कम से कम एक सिक्का उठाना ही पड़ेगा।'],
  ],
  start: [
    ['Now, the beginning. Usually there are three piles, one to twelve coins each, new every game.', 'अब शुरुआत। आम तौर पर तीन ढेर होते हैं, हर एक में एक से बारह सिक्के, हर गेम में नए।'],
    ['The game decides who goes first. This time Asha starts, and then you take turns.', 'पहले कौन चलेगा, यह गेम तय करता है। इस बार आशा, फिर बारी-बारी।'],
    ['If you play again, the loser of the last game gets to start.', 'दोबारा खेलें, तो पिछली बार हारने वाला पहले चलता है।'],
  ],
  win: [
    ['How do you win? See, just one pile is left, and it is your turn.', 'जीतते कैसे हैं? देखिए, बस एक ढेर बचा है, और बारी आपकी।'],
    ['Sweep up all of it. Then the last coin is in your hand, so you win!', 'पूरा ढेर उठा लीजिए। आख़िरी सिक्का आपके हाथ में, तो आप जीते!'],
    ['The number of coins you collect does not matter, only the last one. And no game ever ties.', 'कितने सिक्के जमा किए, इससे कुछ नहीं होता, बस आख़िरी मायने रखता है। बराबरी कभी नहीं होती।'],
  ],
  lose: [
    ['Now a mistake to avoid. Two piles still have coins, and you are to move.', 'अब एक ग़लती समझिए। दो ढेरों में सिक्के बचे हैं, और चाल आपकी है।'],
    ['You cleared the whole first pile. That is bad, because Asha now has only one pile.', 'आपने पूरा पहला ढेर उठा लिया। यही गड़बड़ है, क्योंकि अब आशा के सामने एक ही ढेर है।'],
    ['She grabs that whole pile. The last coin goes to her, so you lose.', 'उसने वह पूरा ढेर ले लिया। आख़िरी सिक्का उसके पास गया, तो आप हार गए।'],
    ['It was wiser to take just one coin from the second pile. Let us see why.', 'बेहतर था कि दूसरे ढेर से बस एक सिक्का लेते। क्यों, यह आगे देखते हैं।'],
  ],
  trick: [
    ['Here is a neat trick. The first and second piles match, two coins each, and you move.', 'एक बढ़िया तरकीब देखिए। पहले दो ढेर बराबर हैं, दोनों में दो सिक्के, और चाल आपकी।'],
    ['So wipe out the third pile. Now only the two matching piles remain.', 'तो तीसरा ढेर पूरा उठा लीजिए। अब बस दो बराबर ढेर बचे।'],
    ['Asha takes one coin out of the first pile.', 'आशा ने पहले ढेर से एक सिक्का लिया।'],
    ['You copy her in the second pile. The two are equal once more.', 'आप दूसरे ढेर से वही कीजिए। दोनों ढेर फिर बराबर हो गए।'],
    ['Whatever she does, you repeat it. So she takes one, you take the last, and you win!', 'वह जो करे, आप वही दोहराइए। उसने एक लिया, आख़िरी आपका, और आप जीत गए!'],
  ],
  loses: [
    ['Some rooms flip the rule. There, whoever takes the last coin loses, and the table says so.', 'कुछ रूम में नियम उलटा होता है। वहाँ आख़िरी सिक्का उठाने वाला हारता है, टेबल पर लिखा रहता है।'],
    ['Then your aim is to leave Asha one coin. So take all three from the first pile.', 'तब आपका मक़सद है आशा के लिए एक सिक्का छोड़ना। तो पहले ढेर के तीनों उठा लीजिए।'],
    ['She has no choice but to pick up that last coin. She loses, and you win!', 'अब उसे वह आख़िरी सिक्का उठाना ही पड़ेगा। वह हारी, आप जीते!'],
    ['With more players, the one taking the last coin is out. New piles come till one remains, the winner.', 'ज़्यादा खिलाड़ियों में आख़िरी सिक्का उठाने वाला बाहर। नए ढेर आते हैं, जो आख़िर तक टिके वह जीता।'],
  ],
  limit: [
    ['What if there is a limit? Some rooms set one, three here, and the table shows it.', 'अगर सीमा हो तो? कुछ रूम में होती है, यहाँ तीन, और टेबल पर लिखी रहती है।'],
    ['It means in one turn you take one, two or three coins.', 'मतलब एक बारी में आप एक, दो या तीन सिक्के ही ले सकते हैं।'],
    ['Four would be breaking the limit, even when the pile holds more.', 'चार लेना सीमा से बाहर है, भले ही ढेर में और सिक्के हों।'],
    ['The second pile holds just two, so from there you take one or two.', 'दूसरे ढेर में बस दो हैं, तो वहाँ से एक या दो ही ले पाएँगे।'],
  ],
  one: [
    ['Some rooms give one big pile, with a limit of three, or the host’s choice. Seven coins remain.', 'कुछ रूम में एक बड़ा ढेर होता है, सीमा तीन या होस्ट की चुनी हुई। अभी सात सिक्के बचे हैं।'],
    ['The trick is to leave Asha four. So you take three right now, and seven becomes four.', 'तरकीब है आशा के लिए चार छोड़ना। तो अभी तीन उठाइए, सात से चार रह गए।'],
    ['She can take up to three, never all four. She takes one, so three remain.', 'वह तीन तक ले सकती है, पूरे चार कभी नहीं। उसने एक लिया, तीन बचे।'],
    ['Now take all three. The last coin lands with you, and you win!', 'अब तीनों उठा लीजिए। आख़िरी सिक्का आपके पास, और आप जीते!'],
    ['In a bigger pile, leave eight, twelve or sixteen. Three is the limit, so think in groups of four.', 'बड़े ढेर में आठ, बारह या सोलह छोड़िए। सीमा तीन है, इसलिए चार-चार के हिसाब से सोचिए।'],
  ],
  players: [
    ['With three players, each one plays alone. You go, then Asha, then Ravi, and back to you.', 'तीन खिलाड़ी हों, तो सब अपने लिए खेलते हैं। पहले आप, फिर आशा, फिर रवि, फिर आप।'],
    ['You take one, and Asha takes the last. So she wins this round and stands first.', 'आपने एक लिया, आख़िरी आशा ने। तो यह राउंड वह जीती और पहले नंबर पर आई।'],
    ['Asha is finished. You and Ravi get fresh piles, and Ravi opens, since he sits after Asha.', 'आशा का खेल पूरा हुआ। आपको और रवि को नए ढेर मिले, पहले रवि, क्योंकि वह आशा के बाद बैठा है।'],
    ['Ravi takes one, and you take the last three. That makes you second and Ravi third.', 'रवि ने एक लिया, आख़िरी तीन आपने। तो आप दूसरे नंबर पर, रवि तीसरे।'],
    ['Four players works the same, with one extra round. Whoever is left at the end comes last.', 'चार खिलाड़ी भी ऐसे ही, बस एक राउंड और। आख़िर में जो बच जाए, वह सबसे पीछे।'],
  ],
  team: [
    ['Team time. You and Ravi face Asha and Meera. Turns go you, Asha, Ravi, then Meera.', 'अब टीम वाला खेल। आप और रवि, सामने आशा और मीरा। बारी आप, आशा, रवि, फिर मीरा।'],
    ['You take one coin, then Asha takes one. Now Ravi gets to move.', 'आपने एक सिक्का लिया, फिर आशा ने एक। अब रवि की चाल है।'],
    ['Ravi picks up the last coin. That counts for you too, so your team wins!', 'रवि ने आख़िरी सिक्का उठा लिया। यह आपका भी गिना गया, तो आपकी टीम जीती!'],
    ['In rooms where the last coin loses, the team that picks it up is the losing team.', 'जिस रूम में आख़िरी सिक्का हराता है, वहाँ उसे उठाने वाली टीम हारती है।'],
  ],
  time: [
    ['There may be a clock. A turn can get fifteen, thirty or forty five seconds.', 'घड़ी भी हो सकती है। हर बारी पर पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['Did not move in time? The game picks up coins on your behalf, and Asha goes next.', 'समय पर नहीं चले? गेम आपकी तरफ़ से सिक्के उठा देता है, फिर आशा चलती है।'],
    ['Miss two turns back to back, and you get only eight seconds, till you play yourself again.', 'लगातार दो बारी चूकें, तो बस आठ सेकंड मिलते हैं, जब तक आप फिर ख़ुद न खेलें।'],
  ],
  leave: [
    ['In a two player game, if Asha quits, you win right away, even with coins still there.', 'दो खिलाड़ियों में आशा छोड़ दे, तो आप तुरंत जीत जाते हैं, चाहे सिक्के बचे हों।'],
    ['But if it is the host who removes her, the game ends with no winner.', 'पर अगर होस्ट उसे हटाए, तो गेम रुक जाता है और कोई विजेता नहीं।'],
    ['With three or four, if Ravi leaves he is placed last, and the rest continue with the same piles.', 'तीन या चार में रवि छोड़े, तो वह आख़िरी नंबर पर, और बाक़ी उन्हीं ढेरों से खेलते हैं।'],
    ['In teams, when Ravi leaves, you take his turns as well. If you leave too, the other side wins.', 'टीम में रवि चला जाए, तो उसकी बारी भी आप खेलिए। आप भी चले जाएँ, तो सामने वाले जीते।'],
  ],
  settings: [
    ['The host can set how many piles, from one up to six. This table has six.', 'होस्ट ढेरों की गिनती चुन सकता है, एक से छह तक। इस टेबल पर छह हैं।'],
    ['Small means one to seven coins a pile, medium one to twelve, and big five to twenty.', 'छोटे में हर ढेर एक से सात सिक्के, मध्यम में एक से बारह, और बड़े में पाँच से बीस।'],
    ['A lone pile runs larger, up to forty coins. Above twenty it is shown as two towers.', 'अकेला ढेर बड़ा होता है, चालीस सिक्कों तक। बीस से ऊपर हो, तो दो मीनारें दिखती हैं।'],
    ['The host also picks a limit of two to five, or none, and whether the last coin wins or loses.', 'होस्ट दो से पाँच की सीमा या बिना सीमा चुनता है, और यह भी कि आख़िरी सिक्का जिताए या हराए।'],
  ],
};
export default talk;
