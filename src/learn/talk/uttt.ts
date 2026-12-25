// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Ultimate Tic Tac Toe together. Nine small boards make one big one. You are X, Asha is O.', 'नमस्ते! चलिए, अल्टीमेट टिक-टैक-टो खेलना सीखते हैं। नौ छोटे बोर्ड, आप एक्स, आशा ओ।'],
    ['This game is nearly finished. Two small boards on the right side already belong to you.', 'यह गेम लगभग पूरा हो चुका है। दाईं तरफ़ के दो छोटे बोर्ड आपके हो चुके हैं।'],
    ['Now you take the one between them. Two and one make three in a line, so the game is yours!', 'अब बीच वाला भी ले लिया। दो और एक, लाइन में तीन, तो पूरा गेम आपका!'],
  ],
  small: [
    ['How is a small board won? Make three of your signs in a row, straight or slanting.', 'छोटा बोर्ड कैसे जीतते हैं? अपने तीन निशान एक सीध में बनाइए, सीधे या तिरछे।'],
    ['You already have two X next to each other, and the third box is free.', 'आपके दो एक्स साथ-साथ हैं, और तीसरा खाना ख़ाली पड़ा है।'],
    ['Fill it, and this board is yours. It gets closed, and nobody can play there again.', 'उसे भर दीजिए, बोर्ड आपका हो गया। अब यह बंद है, यहाँ कोई और नहीं खेलेगा।'],
  ],
  send: [
    ['Now the special part. The square you pick matters! You go first, so play anywhere.', 'अब सबसे ख़ास बात। आप कौन सा खाना लेते हैं, यही मायने रखता है! पहली चाल कहीं भी चलिए।'],
    ['You chose a top right square. That sends Asha to the top right small board.', 'आपने ऊपर-दाएँ वाला खाना चुना। इससे आशा को ऊपर-दाएँ वाले बोर्ड में जाना पड़ेगा।'],
    ['There she picks the bottom left square, which sends you to the bottom left board.', 'वहाँ उसने नीचे-बाएँ वाला खाना लिया, तो अब आपको नीचे-बाएँ वाले बोर्ड में जाना है।'],
    ['You pick the middle square, so now Asha has to play in the middle board.', 'आपने बीच वाला खाना लिया, तो अब आशा को बीच वाले बोर्ड में खेलना है।'],
    ['She also takes the middle square, so you stay in that very board.', 'उसने भी बीच वाला खाना ले लिया, तो आप उसी बोर्ड में खेलते हैं।'],
  ],
  glow: [
    ['Just follow the glow. Only the lit board is open to you right now.', 'बस चमक को देखिए। इस समय आपके लिए सिर्फ़ चमकता बोर्ड खुला है।'],
    ['A box that already has a sign is full. Choose an empty one instead.', 'जिस खाने में निशान बना है, वह भरा हुआ है। कोई ख़ाली खाना चुनिए।'],
  ],
  count: [
    ['There are no points here. The number next to each name counts the small boards won.', 'इस खेल में पॉइंट नहीं हैं। नाम के पास वाला नंबर जीते हुए छोटे बोर्ड गिनता है।'],
    ['Asha has four boards, you have just two. But your two sit in one line.', 'आशा के पास चार बोर्ड हैं, आपके पास बस दो। पर आपके दोनों एक लाइन में हैं।'],
    ['Take the top left one as well. That line runs corner to corner, so your three beat her four!', 'ऊपर-बाएँ वाला भी जीत लीजिए। कोने से कोने तक लाइन बनी, आपके तीन उसके चार पर भारी!'],
  ],
  win: [
    ['So one way to win is three small boards in a line, in any direction.', 'तो जीतने का एक तरीका है, तीन छोटे बोर्ड एक लाइन में, किसी भी दिशा में।'],
    ['The other way is simple. If Asha leaves the game, you win.', 'दूसरा तरीका आसान है। आशा गेम छोड़ दे, तो आप जीत गए।'],
  ],
  lose: [
    ['Watch out. Asha holds two boards on top, and you just sent her to the one in between.', 'ध्यान रखिए। ऊपर के दो बोर्ड आशा के हैं, और आपने उसे उनके बीच वाले में भेज दिया।'],
    ['She wins that one too, completing three in a line, and you lose.', 'उसने वह भी जीत लिया, तीन की लाइन पूरी हुई, और आप हार गए।'],
    ['Quitting the game also counts as losing.', 'खेल बीच में छोड़ने पर भी हार मानी जाती है।'],
  ],
  draw: [
    ['Just one board is still open. No big line can happen now, yet play continues.', 'अब बस एक छोटा बोर्ड खुला है। बड़ी लाइन अब नहीं बन सकती, फिर भी खेल चलता रहता है।'],
    ['All nine are over and no one made a big line, so it is a draw with no winner.', 'सभी नौ पूरे हो गए और किसी की बड़ी लाइन नहीं बनी, तो बराबरी, कोई विजेता नहीं।'],
    ['Even with five boards against her four, it stays a draw. Only a line can win.', 'आपके पाँच और उसके चार होने पर भी बराबरी ही है। जीत सिर्फ़ लाइन से मिलती है।'],
  ],
  closed: [
    ['What if someone is sent to a finished board? The middle is yours, so Asha plays in the lit one.', 'पूरे हो चुके बोर्ड पर भेजे जाएँ तो? बीच वाला आपका है, अभी आशा चमकते बोर्ड में खेल रही है।'],
    ['Her middle square points to that closed board. So you get a free move on any open board!', 'उसका बीच वाला खाना उसी बंद बोर्ड की तरफ़ भेजता है। तो आपको किसी भी खुले बोर्ड में खुली चाल!'],
    ['Choosing your own board is a big help, so try not to hand Asha that chance.', 'अपनी पसंद का बोर्ड चुनना बड़ा फ़ायदा है, इसलिए आशा को यह मौक़ा न देने की कोशिश कीजिए।'],
  ],
  full: [
    ['This board is completely filled with no line of three. So it goes to neither of you.', 'यह बोर्ड पूरा भर गया, पर तीन की लाइन नहीं बनी। तो यह किसी के नाम नहीं।'],
    ['You pick a top right square, but that board is full. So Asha may go to any open board.', 'आपने ऊपर-दाएँ वाला खाना लिया, पर वह बोर्ड भरा है। तो आशा कोई भी खुला बोर्ड चुन सकती है।'],
  ],
  own: [
    ['Here the middle square can win you the middle board.', 'यहाँ बीच वाला खाना आपको बीच वाला बोर्ड जिता सकता है।'],
    ['You got the board! But that square also points to it, and it is closed, so Asha moves freely.', 'बोर्ड आपका! पर यह खाना आशा को उसी बोर्ड पर भेजता है, जो बंद है, तो उसकी चाल खुली।'],
  ],
  who: [
    ['Who starts? The player with X always opens, and can play any square.', 'पहले कौन? एक्स वाला हमेशा शुरू करता है, और कोई भी खाना ले सकता है।'],
    ['Luck decides who gets X, fresh in each new game.', 'एक्स किसे मिलेगा, यह हर नए गेम में क़िस्मत तय करती है।'],
  ],
  time: [
    ['Some rooms have a clock of fifteen, thirty or forty five seconds. Here you waited too long.', 'कुछ रूम में पंद्रह, तीस या पैंतालीस सेकंड की घड़ी होती है। यहाँ आपने ज़्यादा देर लगा दी।'],
    ['When time is up, the game plays a good move on your behalf.', 'समय पूरा होते ही गेम आपकी तरफ़ से एक अच्छी चाल चल देता है।'],
    ['Late two times running? Your time shrinks to eight seconds, until you move yourself.', 'लगातार दो बार देर? तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप ख़ुद चाल न चलें।'],
  ],
  leave: [
    ['If Asha leaves, you win straight away. If you are the one leaving, she wins.', 'आशा चली जाए, तो आप फ़ौरन जीत गए। अगर आप चले गए, तो जीत उसकी।'],
    ['But when the host removes Asha, the game simply stops with no winner.', 'पर जब होस्ट आशा को हटाता है, तो गेम बस रुक जाता है, कोई नहीं जीतता।'],
  ],
  trick: [
    ['A smart habit, check where your square sends Asha. Here she has two in a line, ready to win!', 'एक समझदारी की आदत, देखिए आपका खाना आशा को कहाँ भेजेगा। यहाँ उसके दो तैयार बैठे हैं!'],
    ['Unsure? Keep your finger on a square, and the game shows where it would send her.', 'पक्का नहीं? किसी खाने पर उँगली दबाए रखिए, गेम दिखा देगा कि वह उसे कहाँ भेजेगा।'],
    ['This square sends her to an empty board instead. Far safer!', 'यह खाना उसे ख़ाली बोर्ड में भेजता है। यह कहीं ज़्यादा सुरक्षित है!'],
  ],
};
export default talk;
