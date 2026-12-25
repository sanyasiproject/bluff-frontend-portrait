// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Chomp together. Here is a chocolate bar. The top left piece with the skull is poison.', 'नमस्ते! चलिए, चॉम्प खेलना सीखते हैं। यह एक चॉकलेट बार है। ऊपर बाईं ओर खोपड़ी वाला टुकड़ा ज़हर है।'],
    ['Everyone takes turns eating from it, so the bar keeps shrinking.', 'सब बारी-बारी से इसमें से खाते हैं, इसलिए बार छोटी होती जाती है।'],
    ['Finally nothing is left but the poison. It is Asha’s turn, so she has no choice but to eat it.', 'आख़िर में सिर्फ़ ज़हर रह जाता है। बारी आशा की है, तो उसे वही खाना पड़ेगा।'],
    ['Asha had to eat the poison, so she is out of luck. You win!', 'आशा को ज़हर खाना पड़ा, इसलिए वह हार गई। आप जीत गए!'],
  ],
  turn: [
    ['Now your turn. Choose any piece that is still on the bar, except the poison one.', 'अब आपकी बारी। बार पर बचा कोई भी खाना चुनिए, बस ज़हर वाला नहीं।'],
    ['When you tap, red stripes show what you are about to eat. Here it is four squares.', 'टैप करने पर लाल धारियाँ दिखाती हैं कि क्या खाया जाएगा। यहाँ चार खाने हैं।'],
    ['Now press Eat and they disappear. A dashed mark shows the spot of your bite.', 'अब खाओ दबाइए, वे गायब हो जाते हैं। टूटी लाइन वाला निशान आपकी बाइट की जगह दिखाता है।'],
    ['Asha goes next and eats two squares. Passing is not allowed for anyone.', 'अगली बारी आशा की है, वह दो खाने खाती है। कोई भी अपनी बारी छोड़ नहीं सकता।'],
  ],
  bite: [
    ['What does one bite take? The square you tap, plus everything right of it and below it.', 'एक बाइट में क्या जाता है? जिस खाने पर टैप किया, और उसके दाएँ और नीचे का सब।'],
    ['Tap the bottom right corner, and nothing is beyond it. So only that one square goes.', 'नीचे दाएँ कोने पर टैप करें, तो उसके आगे कुछ नहीं। इसलिए बस वही एक खाना जाता है।'],
    ['Tap in the top row, and you take that column and every column to the right.', 'सबसे ऊपर की पंक्ति में टैप करें, तो वह कॉलम और दाएँ के सारे कॉलम चले जाते हैं।'],
    ['Tap at the left edge, and you take that row and every row underneath.', 'बाएँ किनारे पर टैप करें, तो वह पंक्ति और उसके नीचे की सारी पंक्तियाँ जाती हैं।'],
    ['If part of that area is already eaten, you only get the pieces that remain.', 'उस हिस्से के कुछ खाने पहले ही खाए जा चुके हों, तो आपको सिर्फ़ बचे हुए मिलते हैं।'],
  ],
  game: [
    ['Let us watch a tiny game. Asha goes first, and her bite here removes twelve squares.', 'चलिए, एक छोटा गेम देखते हैं। आशा शुरू करती है, और उसकी बाइट में बारह खाने जाते हैं।'],
    ['You nibble just the far end of the top row.', 'आप ऊपर की पंक्ति का बस आख़िरी वाला खाना खाते हैं।'],
    ['Asha then eats the three squares beside the poison, on its right.', 'फिर आशा ज़हर के दाएँ वाले तीनों खाने खा जाती है।'],
    ['You eat the three under the poison. Now the poison is all alone!', 'आप ज़हर के नीचे वाले तीनों खाने खाते हैं। अब ज़हर अकेला बचा है!'],
    ['The turn is Asha’s, so she is forced to eat it. She loses, you win!', 'बारी आशा की है, तो उसे वही खाना पड़ेगा। वह हारी, आप जीते!'],
  ],
  lose: [
    ['Now see a defeat. There is the poison and two other squares, and you must play.', 'अब हार भी देख लीजिए। ज़हर और दो खाने बचे हैं, और चाल आपकी है।'],
    ['You have to eat one of those two, so you pick the right one.', 'उन दो में से एक तो खाना ही है, तो आप दाएँ वाला खाते हैं।'],
    ['Asha takes the remaining one. That leaves only the poison for you.', 'आशा बचा हुआ दूसरा खाना खा लेती है। अब आपके लिए सिर्फ़ ज़हर रह गया।'],
    ['You are made to eat it, so you lose and Asha wins.', 'आपको वह खाना पड़ा, इसलिए आप हारे और आशा जीती।'],
  ],
  many: [
    ['Does eating more help? You have had sixteen squares and Asha just two. You seem to be ahead.', 'ज़्यादा खाने से फ़ायदा है क्या? आपने सोलह खाने खाए और आशा ने बस दो। लगता है आप आगे हैं।'],
    ['But Asha takes the final free square, and you are left facing the poison.', 'पर आशा आख़िरी बचा खाना ले लेती है, और आपके सामने ज़हर रह जाता है।'],
    ['So you lose despite those sixteen. Only the poison decides the game.', 'तो सोलह खाने खाकर भी हार आपकी। फ़ैसला सिर्फ़ ज़हर करता है।'],
  ],
  trick: [
    ['Here is a trick for two players, when just a row and a column remain. Count them, three and two.', 'दो खिलाड़ियों के लिए एक तरकीब, जब बस एक पंक्ति और एक कॉलम बचे। गिनिए, तीन और दो।'],
    ['Make the two arms equal. Take one from the right, and both sides have two.', 'दोनों तरफ़ को बराबर कीजिए। दाएँ से एक खाइए, अब दोनों ओर दो-दो हैं।'],
    ['Now Asha eats one on the right. What would be your reply?', 'अब आशा दाएँ से एक खाती है। आप क्या जवाब देंगे?'],
    ['Simply mirror her. She took one, so you take one from the other side.', 'बस उसकी नक़ल कीजिए। उसने एक लिया, तो आप दूसरी तरफ़ से एक लीजिए।'],
    ['Keep copying like that. You get the last free square, and Asha is stuck with the poison.', 'ऐसे ही नक़ल करते रहिए। आख़िरी खाना आपका होगा, और आशा के हिस्से ज़हर आएगा।'],
  ],
  last: [
    ['Can you eat the poison early, on your turn, just to end the game?', 'क्या अपनी बारी में पहले ही ज़हर खाकर गेम ख़त्म कर सकते हैं?'],
    ['No, you cannot. The poison stays untouchable as long as other squares are there.', 'नहीं। जब तक दूसरे खाने बचे हैं, ज़हर को कोई हाथ नहीं लगा सकता।'],
    ['And when it is the only piece left, no tap is needed. The game feeds it to whoever is up.', 'और जब बस ज़हर बचे, तो टैप की ज़रूरत नहीं। गेम ख़ुद ही उसे खिला देता है।'],
  ],
  players: [
    ['Two, three or four can play this game, each for themselves and without teams.', 'इसे दो, तीन या चार लोग खेल सकते हैं, सब अपने-अपने लिए, बिना टीम के।'],
    ['Turns go in a circle: you, Asha, Ravi, Meera, and back to you.', 'बारी गोल घूमती है, आप, आशा, रवि, मीरा, और फिर आप।'],
    ['Just one person loses, the one who eats poison. Everybody else wins and shares first place.', 'हारता सिर्फ़ वही है जो ज़हर खाए। बाक़ी सब जीतते हैं और पहला स्थान सबका।'],
    ['So keep an eye on who plays after you. In this case it is Asha.', 'इसलिए ध्यान रखिए कि आपके बाद किसकी बारी है। यहाँ आशा की।'],
    ['If you leave nothing but the poison, that next player has to swallow it.', 'आप सिर्फ़ ज़हर छोड़ दें, तो अगले खिलाड़ी को वही निगलना पड़ेगा।'],
  ],
  start: [
    ['Who begins? In your very first game the computer decides, and this time it picked Asha.', 'शुरू कौन करता है? पहले गेम में कंप्यूटर तय करता है, और इस बार उसने आशा को चुना।'],
    ['If you press Play again, the next game is started by the one who got the poison.', 'गेम के बाद फिर से खेलें दबाएँ, तो अगला गेम वही शुरू करता है जिसने ज़हर खाया था।'],
    ['Here the poison went to you, so the first move is yours now.', 'यहाँ ज़हर आपने खाया था, इसलिए अब पहली चाल आपकी है।'],
  ],
  time: [
    ['There may be a turn timer of thirty seconds. In some rooms it is fifteen or forty five.', 'हर बारी पर तीस सेकंड का टाइमर हो सकता है। कुछ रूम में पंद्रह या पैंतालीस सेकंड।'],
    ['If the time ends before you bite, the game takes a bite on your behalf.', 'बाइट लेने से पहले समय निकल जाए, तो गेम आपकी तरफ़ से बाइट ले लेता है।'],
    ['Run late twice in a row and you get only eight seconds, till you take a bite yourself.', 'लगातार दो बार देर हुई, तो सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद बाइट न लें।'],
  ],
  leave: [
    ['What if Ravi quits? The chocolate is left as it was, and you and Asha continue.', 'रवि बीच में चला जाए तो? चॉकलेट वैसी ही रहती है, और आप और आशा खेलते रहते हैं।'],
    ['In the final places Ravi comes at the bottom, even below Asha who ate the poison.', 'आख़िरी स्थानों में रवि सबसे नीचे आता है, ज़हर खाने वाली आशा से भी नीचे।'],
    ['And if every other player leaves, the game is over right then and you win.', 'और अगर बाक़ी सारे खिलाड़ी चले जाएँ, तो गेम वहीं ख़त्म और आप जीते।'],
    ['But if the host removes someone and a single player remains, the game just stops with no winner.', 'पर होस्ट किसी को निकाले और एक ही खिलाड़ी बचे, तो गेम बस रुक जाता है, कोई नहीं जीतता।'],
  ],
  settings: [
    ['The bar comes in four sizes. The smallest one is four rows of five squares each.', 'बार चार साइज़ में आती है। सबसे छोटी में चार पंक्तियाँ हैं, हर एक में पाँच खाने।'],
    ['The usual size is five rows of six squares.', 'आम साइज़ में पाँच पंक्तियाँ होती हैं, हर एक में छह खाने।'],
    ['One size up has six rows of seven squares.', 'उससे बड़ी बार में सात-सात खानों की छह पंक्तियाँ होती हैं।'],
    ['The largest has seven rows of eight squares, so that game runs the longest.', 'सबसे बड़ी में आठ-आठ खानों की सात पंक्तियाँ हैं, इसलिए वह गेम सबसे लंबा चलता है।'],
  ],
};
export default talk;
