// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Dots and Boxes together. You and Asha take turns joining dots, one line at a time. You are red.', 'नमस्ते! चलिए, डॉट्स एंड बॉक्सेस खेलना सीखते हैं। आप और आशा बारी-बारी से बिंदु जोड़ते हैं, एक बार में एक लाइन। आप लाल हैं।'],
    ['This line completes a box. Since you drew the last side, the box is yours for good, worth one point.', 'इस लाइन से डिब्बा पूरा हो गया। आख़िरी लाइन आपकी थी, तो डिब्बा हमेशा के लिए आपका, एक पॉइंट।'],
    ['Later Asha completes another box. It gets her blue colour, and she earns one point.', 'बाद में आशा एक और डिब्बा पूरा करती है। वह नीला हो जाता है, और उसे एक पॉइंट मिलता है।'],
    ['Once every box is filled, the one with more boxes wins. You have five, Asha has four, so you win!', 'सब डिब्बे भर जाने पर ज़्यादा डिब्बे वाला जीतता है। आपके पाँच, आशा के चार, तो आप जीते!'],
  ],
  turn: [
    ['Now your turn. Find a spot where two neighbouring dots are not joined yet.', 'अब आपकी बारी। ऐसी जगह ढूँढिए जहाँ पास-पास के दो बिंदु अभी जुड़े न हों।'],
    ['Tap that gap and your line appears. Once drawn, it stays there forever.', 'उस ख़ाली जगह पर टैप कीजिए, आपकी लाइन बन जाती है। एक बार बनी, तो कोई हटा नहीं सकता।'],
    ['Next it is Asha’s go to add one line, and then it returns to you.', 'फिर आशा एक लाइन जोड़ती है, और उसके बाद बारी आपकी।'],
    ['Another way is to rest a finger on a dot and slide it across to the neighbouring one.', 'दूसरा तरीका यह है कि एक बिंदु पर उँगली रखकर बगल वाले बिंदु तक सरका दीजिए।'],
    ['Lines go only sideways or up and down. A slanting line is never allowed.', 'लाइन सिर्फ़ आड़ी या खड़ी बनती है। तिरछी लाइन कभी नहीं बनती।'],
  ],
  again: [
    ['Each box needs four lines. This one already has three, so it is waiting for just one.', 'हर डिब्बे को चार लाइनें चाहिए। इसमें तीन हैं, बस एक की कमी है।'],
    ['You add the fourth side, the box closes, and you gain a point.', 'आपने चौथी लाइन जोड़ी, डिब्बा बंद हुआ, और आपको एक पॉइंट मिला।'],
    ['Asha had drawn two of the sides, but no matter. The box goes to whoever finishes it.', 'इसकी दो लाइनें आशा की थीं, पर कोई बात नहीं। डिब्बा उसका जो उसे पूरा करे।'],
    ['Closing a box means you must play one more line. After that Asha gets the turn.', 'डिब्बा बंद करने पर आपको एक लाइन और खींचनी पड़ती है। उसके बाद आशा की बारी।'],
  ],
  end: [
    ['How does it finish? Just one box is open, and you are the one to play.', 'गेम ख़त्म कैसे होता है? बस एक डिब्बा खुला है, और चाल आपकी है।'],
    ['You draw its final side. No open box remains, so the game ends.', 'आपने उसकी आख़िरी लाइन खींच दी। कोई डिब्बा खुला नहीं बचा, तो गेम पूरा।'],
    ['You hold three boxes against Asha’s one. More boxes means you win!', 'आपके पास तीन डिब्बे हैं और आशा के पास एक। ज़्यादा डिब्बे आपके, तो जीत आपकी!'],
    ['The game never stops early. Nobody can beat your five boxes here, still you play till the last one.', 'गेम बीच में नहीं रुकता। यहाँ आपके पाँच डिब्बों को कोई नहीं पकड़ सकता, फिर भी आख़िरी डिब्बे तक खेलते हैं।'],
  ],
  double: [
    ['Here is a sweet chance. Both these boxes need the same line, the wall they share.', 'देखिए, बढ़िया मौका है। इन दोनों डिब्बों को एक ही लाइन चाहिए, जो दोनों के बीच की है।'],
    ['One line closes the two of them together, so you score two points.', 'एक ही लाइन से दोनों डिब्बे बंद हो जाते हैं, और आपको दो पॉइंट मिलते हैं।'],
    ['Still, you get only one extra line after it, not two.', 'फिर भी उसके बाद आपको एक ही लाइन और मिलती है, दो नहीं।'],
  ],
  row: [
    ['Now a chain. It is your turn, and this box has three sides, ready to be closed.', 'अब लगातार डिब्बे। आपकी बारी है, और इस डिब्बे की तीन लाइनें बनी हैं, बस बंद करना है।'],
    ['You take a point and play again. And look, the box next to it now has three sides.', 'आपको एक पॉइंट और फिर से बारी मिली। और देखिए, अब अगले डिब्बे में भी तीन लाइनें हैं।'],
    ['Close that as well for another point. Once again the following box is ready.', 'उसे भी बंद कीजिए, एक पॉइंट और। और फिर अगला डिब्बा तैयार हो गया।'],
    ['You finish the last one too. That makes three boxes in a single turn!', 'आप आख़िरी वाला भी बंद कर देते हैं। एक ही बारी में तीन डिब्बे!'],
    ['Nothing else is ready to close. So you draw one more line, and Asha plays.', 'अब बंद करने लायक कोई डिब्बा नहीं। तो आप एक लाइन और खींचते हैं, फिर आशा खेलती है।'],
  ],
  gift: [
    ['Be careful now. This box has two sides. What if your line becomes its third?', 'अब ज़रा संभलकर। इस डिब्बे में दो लाइनें हैं। अगर तीसरी आप बना दें तो क्या होगा?'],
    ['You close nothing, you leave just one side open, and the turn passes to Asha.', 'आपसे कुछ बंद नहीं हुआ, बस एक लाइन बाक़ी रह गई, और बारी आशा की हो गई।'],
    ['She adds the fourth side and takes the point. Then she also plays one more line.', 'वह चौथी लाइन जोड़कर पॉइंट ले लेती है। फिर एक लाइन और भी खींचती है।'],
    ['So while safe lines like these exist, do not give any box its third side.', 'इसलिए जब तक ऐसी सुरक्षित लाइनें बची हों, किसी डिब्बे को तीसरी लाइन मत दीजिए।'],
  ],
  must: [
    ['Sometimes there is no safe move. You have to draw, and every open line would be a third side.', 'कभी-कभी कोई सुरक्षित चाल नहीं होती। लाइन खींचनी ही है, और हर जगह तीसरी लाइन बनती है।'],
    ['Then give up as few boxes as possible. Here you lose only one.', 'तब कम से कम डिब्बे दीजिए। यहाँ सिर्फ़ एक डिब्बा जाता है।'],
    ['Asha takes it and gets a point. But closing a box forces her to draw again.', 'आशा वह डिब्बा लेकर एक पॉइंट पाती है। पर बंद करने के बाद उसे फिर खींचना पड़ता है।'],
    ['Her only choice opens the long row for you. You grab all four boxes and reach six.', 'मजबूरी में वह लंबी क़तार आपके लिए खोल देती है। आप चारों डिब्बे लेकर छह पर पहुँच जाते हैं।'],
  ],
  trick: [
    ['Now a smart move. You can take these three, but then you must open the long row and hand Asha six.', 'अब एक होशियार चाल। ये तीनों ले सकते हैं, पर फिर लंबी क़तार खोलनी पड़ेगी और आशा को छह डिब्बे मिलेंगे।'],
    ['So take just the first one.', 'इसलिए बस पहला डिब्बा लीजिए।'],
    ['Then draw your extra line here, at the far end. You leave two boxes for Asha on purpose.', 'फिर दूसरी लाइन यहाँ, दूर वाले सिरे पर खींचिए। दो डिब्बे आप जान-बूझकर आशा के लिए छोड़ते हैं।'],
    ['One line gets her both boxes. Then the rules make her draw again.', 'वह एक लाइन से दोनों डिब्बे ले लेती है। फिर नियम से उसे दोबारा खींचना पड़ता है।'],
    ['She has to open the long row, and all six boxes are yours. Seven to two!', 'उसे लंबी क़तार खोलनी पड़ती है, और छहों डिब्बे आपके। सात और दो!'],
  ],
  equal: [
    ['What about a tie? All four boxes are filled, and you and Asha have two each.', 'बराबरी हो जाए तो? चारों डिब्बे भर गए, और आपके और आशा के दो-दो हैं।'],
    ['First place is shared then, so both of you are winners.', 'तब पहला स्थान दोनों का होता है, यानी दोनों जीते।'],
    ['Three players work the same way. You and Asha have four each and win, while Ravi has one.', 'तीन खिलाड़ी हों तब भी ऐसा ही। आप और आशा के चार-चार हैं, दोनों जीते, रवि का बस एक।'],
  ],
  time: [
    ['A room may use a clock, giving fifteen, thirty or forty five seconds for each line.', 'रूम में घड़ी लग सकती है, हर लाइन के लिए पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you are late, the game plays a line for you. When a box can be closed, it closes it for you.', 'देर हुई, तो गेम आपके लिए लाइन खींचता है। डिब्बा बंद हो सकता हो, तो बंद करता है और पॉइंट आपका।'],
    ['Miss the time twice running, and you get just eight seconds until you draw a line yourself.', 'लगातार दो बार देर हुई, तो सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद लाइन न खींचें।'],
  ],
  leave: [
    ['Now someone quits. Ravi has four boxes, and he walks out of the game.', 'अब कोई गेम छोड़ दे तो? रवि के चार डिब्बे हैं, और वह चला जाता है।'],
    ['His boxes remain on the board, but winning is no longer possible for him.', 'उसके डिब्बे बोर्ड पर बने रहते हैं, पर अब वह जीत नहीं सकता।'],
    ['You and Asha continue. Ravi’s four are ignored, so your three boxes are enough to win.', 'आप और आशा आगे खेलते हैं। रवि के चार नहीं गिने जाते, तो आपके तीन डिब्बे जीत के लिए काफ़ी हैं।'],
    ['If everyone else has gone, the one remaining player wins right away.', 'अगर बाक़ी सब चले जाएँ, तो बचा हुआ खिलाड़ी तुरंत जीत जाता है।'],
    ['But if the host is the one who removes Asha and leaves you alone, there is no winner.', 'पर अगर आशा को होस्ट निकाले और आप अकेले रह जाएँ, तो कोई विजेता नहीं होता।'],
  ],
  players: [
    ['From two to eight people can play. Each plays for themselves, with no teams.', 'दो से आठ लोग खेल सकते हैं। हर कोई अपने लिए खेलता है, टीम नहीं बनती।'],
    ['Luck decides who begins. After that it goes round: you, Asha, Ravi and then Meera.', 'शुरुआत कौन करेगा, यह क़िस्मत तय करती है। फिर बारी घूमती है, आप, आशा, रवि और फिर मीरा।'],
    ['When many play, a small number of boxes can win. Here three boxes do it for you.', 'ज़्यादा लोग हों, तो कम डिब्बों से भी जीत हो जाती है। यहाँ तीन डिब्बों से आप जीत गए।'],
    ['With six players or more, the board is six by six boxes at the least.', 'छह या उससे ज़्यादा खिलाड़ी हों, तो बोर्ड कम से कम छह गुणा छह डिब्बों का होता है।'],
  ],
  board: [
    ['Normally the board is large, eight boxes by eight boxes.', 'आम तौर पर बोर्ड बड़ा होता है, आठ गुणा आठ डिब्बे।'],
    ['If you want a quick game, the host can pick four by four, five by five or six by six.', 'जल्दी वाला गेम चाहिए, तो होस्ट चार गुणा चार, पाँच गुणा पाँच या छह गुणा छह चुन सकता है।'],
    ['And for a long one there is a ten by ten board.', 'और लंबा खेलना हो, तो दस गुणा दस वाला बोर्ड है।'],
  ],
};
export default talk;
