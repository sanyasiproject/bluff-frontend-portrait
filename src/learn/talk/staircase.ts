// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Staircase Nim together. Coins are sitting on stairs, and the big number says how many. Step one is the lowest.', 'नमस्ते! चलिए, स्टेयरकेस निम खेलना सीखते हैं। सीढ़ियों पर सिक्के रखे हैं, बड़ा नंबर बताता है कितने। सीढ़ी एक सबसे नीचे है।'],
    ['The ground is on the left. Every coin has to get down there, going one step at a time.', 'बाईं तरफ़ ज़मीन है। हर सिक्के को एक-एक सीढ़ी उतरकर वहीं पहुँचना है।'],
    ['Seven coins have already reached the ground. Just one is left, on step one, and it is your turn.', 'सात सिक्के ज़मीन पर पहुँच चुके हैं। बस एक सीढ़ी एक पर बचा है, और बारी आपकी है।'],
    ['Move it down to the ground. Nothing is left to move, so yours was the last move and you win!', 'उसे ज़मीन पर उतार दीजिए। अब चलने को कुछ नहीं बचा, आख़िरी चाल आपकी थी, आप जीते!'],
  ],
  turn: [
    ['Now, your turn. Choose just one step that has some coins on it.', 'अब आपकी बारी कैसे चलती है। कोई एक सीढ़ी चुनिए जिस पर सिक्के हों।'],
    ['You tapped step three. It has three coins, so now decide how many to send down.', 'आपने सीढ़ी तीन दबाई। उस पर तीन सिक्के हैं, अब तय कीजिए कितने नीचे भेजने हैं।'],
    ['Press the plus button to add one more. You can take one, two or all three.', 'एक और जोड़ने के लिए प्लस दबाइए। एक, दो या पूरे तीन, जैसा आप चाहें।'],
    ['Press Move, and two coins drop from step three to step two. Then Asha gets her turn.', 'नीचे उतारो दबाइए, दो सिक्के सीढ़ी तीन से सीढ़ी दो पर आ जाते हैं। फिर आशा की बारी।'],
  ],
  down: [
    ['Remember, coins fall only one step in a move. From step four they land on step three.', 'याद रखिए, एक चाल में सिक्के एक ही सीढ़ी उतरते हैं। सीढ़ी चार से सीधे सीढ़ी तीन पर।'],
    ['From step one the next stop is the ground. Now two coins are lying there.', 'सीढ़ी एक से अगला पड़ाव ज़मीन है। अब वहाँ दो सिक्के हो गए।'],
    ['Once a coin touches the ground it is finished. It never climbs back up.', 'जो सिक्का ज़मीन पर पहुँच गया, उसका काम पूरा। वह वापस ऊपर नहीं जाता।'],
  ],
  short: [
    ['Let’s watch an ending. Just three coins remain on the stairs, and you move now.', 'अब एक गेम का अंत देखिए। सीढ़ियों पर सिर्फ़ तीन सिक्के बचे हैं, और चाल आपकी।'],
    ['You send both coins from step one down to the ground.', 'आप सीढ़ी एक के दोनों सिक्के ज़मीन पर भेज देते हैं।'],
    ['Asha has no choice. She can only bring the last coin down to step one.', 'आशा के पास कोई चारा नहीं। उन्हें आख़िरी सिक्का सीढ़ी एक पर लाना ही पड़ा।'],
    ['You drop it to the ground. The stairs are empty, your move was last, and you win!', 'आप उसे ज़मीन पर उतार देते हैं। सीढ़ियाँ ख़ाली, आख़िरी चाल आपकी, आप जीते!'],
  ],
  win: [
    ['This is the dream position. Coins are only on step one, and it is your turn.', 'यह है मनचाही हालत। सिक्के सिर्फ़ सीढ़ी एक पर हैं, और बारी आपकी।'],
    ['Take all three down together. No move is left for anyone, so you win!', 'तीनों एक साथ उतार दीजिए। अब किसी के लिए कोई चाल नहीं बची, आप जीते!'],
    ['Since coins can only go downwards, every game must finish. There is never a draw.', 'सिक्के सिर्फ़ नीचे ही जाते हैं, इसलिए हर गेम का अंत होता ही है। बराबरी कभी नहीं।'],
  ],
  lose: [
    ['Now the mistake. Same three coins, but this time you take down just one.', 'अब ग़लती देखिए। वही तीन सिक्के, पर इस बार आप सिर्फ़ एक उतारते हैं।'],
    ['Asha takes the other two down. Nothing is left after that, so her move was last and she wins.', 'आशा बाक़ी दो उतार देती है। उसके बाद कुछ नहीं बचता, आख़िरी चाल उनकी, जीत उनकी।'],
    ['The number of coins you moved does not matter at all. Only the final move decides.', 'किसने कितने सिक्के उतारे, इसका कोई मतलब नहीं। फ़ैसला सिर्फ़ आख़िरी चाल करती है।'],
  ],
  must: [
    ['You cannot pass. Only step two has a coin, so you have to move that one.', 'बारी छोड़ नहीं सकते। सिक्का सिर्फ़ सीढ़ी दो पर है, तो उसी को उतारना पड़ेगा।'],
    ['So it goes down to step one.', 'तो वह सिक्का सीढ़ी एक पर आ जाता है।'],
    ['Then Asha takes it to the ground and wins. Better to leave Asha with a turn like that!', 'फिर आशा उसे ज़मीन पर उतारकर जीत जाती है। कोशिश कीजिए कि ऐसी बारी आशा को मिले!'],
  ],
  not: [
    ['Some things are not allowed. Step two has no coins, so you cannot choose it.', 'कुछ चीज़ें मना हैं। सीढ़ी दो ख़ाली है, इसलिए उसे चुना नहीं जा सकता।'],
    ['Only one step per turn. Once you choose step one, step three must wait for later.', 'एक बारी में एक ही सीढ़ी। आपने सीढ़ी एक चुन ली, तो सीढ़ी तीन को बाद में।'],
    ['You must move at least one coin. The most you can move is every coin on that step.', 'कम से कम एक सिक्का तो उतारना ही है। ज़्यादा से ज़्यादा उस सीढ़ी के सारे।'],
  ],
  trick: [
    ['Here is a clever trick. With four steps, watch only steps one and three. They have two and three coins.', 'एक चतुराई सीखिए। चार सीढ़ियाँ हों तो बस सीढ़ी एक और तीन देखिए। उन पर दो और तीन सिक्के हैं।'],
    ['Make those two equal by moving one coin off step three. Now each has two.', 'दोनों को बराबर कर दीजिए, सीढ़ी तीन से एक सिक्का उतारिए। अब दोनों पर दो-दो।'],
    ['Asha brings two coins from step four to step three. Now it is two and four, no longer equal.', 'आशा सीढ़ी चार से दो सिक्के सीढ़ी तीन पर लाती है। अब दो और चार, बराबरी टूट गई।'],
    ['Just push those same two coins one step further. Both are back to two.', 'बस वही दो सिक्के एक सीढ़ी और नीचे खिसका दीजिए। दोनों पर फिर दो-दो।'],
    ['Repeat this every turn and you win. With five or six steps it gets harder, as step five counts too.', 'हर बारी में यही कीजिए और जीत आपकी। पाँच या छह सीढ़ियों में मुश्किल है, तब सीढ़ी पाँच भी गिनिए।'],
  ],
  start: [
    ['Who begins? In the first game the game picks someone by luck. Here it chose Asha.', 'शुरू कौन करता है? पहले गेम में क़िस्मत से चुना जाता है। यहाँ आशा चुनी गईं।'],
    ['When you play again, whoever lost the previous game gets to start.', 'दोबारा खेलने पर, पिछला गेम हारने वाला पहली चाल चलता है।'],
  ],
  time: [
    ['Rooms can have a timer, giving fifteen, thirty or forty five seconds for every turn.', 'रूम में घड़ी लग सकती है, हर बारी के लिए पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you do not move in time, the game moves for you, and that move counts.', 'समय पर चाल नहीं चली, तो गेम आपकी तरफ़ से चल देता है, और वह चाल पक्की मानी जाती है।'],
    ['Miss two turns back to back, and you get only eight seconds until you play one yourself.', 'लगातार दो बारियाँ छूटीं, तो सिर्फ़ आठ सेकंड मिलेंगे, जब तक आप ख़ुद न चलें।'],
  ],
  leave: [
    ['What if someone walks out? In a two player game, if Asha leaves midway, you win right away.', 'कोई बीच में चला जाए तो? दो खिलाड़ियों के गेम में आशा चली जाएँ, तो आप तुरंत जीत जाते हैं।'],
    ['But if the host is the one who removes Asha, the game stops and there is no winner.', 'पर अगर आशा को होस्ट निकाले, तो गेम रुक जाता है और कोई विजेता नहीं।'],
    ['With three players, Asha leaving puts her last. You and Ravi continue with the same coins.', 'तीन खिलाड़ी हों और आशा छोड़ दें, तो वे सबसे पीछे। आप और रवि उन्हीं सिक्कों से खेलते रहते हैं।'],
  ],
  three: [
    ['With three or four players there are rounds. You move one by one, and whoever makes round one’s last move comes first.', 'तीन-चार खिलाड़ी हों तो राउंड होते हैं। सब बारी-बारी चलते हैं, राउंड एक की आख़िरी चाल वाला पहले नंबर पर।'],
    ['Ravi moved the last coin, so first place is his, and he sits out from now.', 'आख़िरी सिक्का रवि ने उतारा, तो पहला नंबर उनका, और अब वे बाहर बैठते हैं।'],
    ['Fresh coins are set, and you and Asha play for second place. You start, as you come after Ravi.', 'नए सिक्के सजते हैं, और आप और आशा दूसरे नंबर के लिए खेलते हैं। रवि के बाद आप हैं, तो शुरुआत आपकी।'],
    ['Later you make round two’s last move and take second place. That leaves Asha third.', 'बाद में राउंड दो की आख़िरी चाल आपकी होती है, आप दूसरे नंबर पर। बची आशा, वे तीसरे पर।'],
    ['With four players there are three rounds, for first, second and third. The one remaining is fourth.', 'चार खिलाड़ी हों तो तीन राउंड, पहले, दूसरे और तीसरे नंबर के। आख़िर में बचा खिलाड़ी चौथा।'],
  ],
  team: [
    ['Team play now. You and Ravi are the blue side, and Asha and Meera are the orange side.', 'अब टीम वाला खेल। आप और रवि नीली टीम में, आशा और मीरा नारंगी टीम में।'],
    ['Turns go around in order: you, Asha, Ravi, Meera. Right now Ravi is playing.', 'बारी इस क्रम से घूमती है, आप, आशा, रवि, मीरा। अभी रवि की चाल है।'],
    ['Ravi makes the last move, and that means both of you win together!', 'आख़िरी चाल रवि ने चली, यानी आप दोनों साथ में जीत गए!'],
    ['If Ravi quits, you take his turns as well. A team loses when both its players have left.', 'रवि चले जाएँ तो उनकी बारी भी आप खेलते हैं। टीम के दोनों चले जाएँ, तो दूसरी टीम जीतती है।'],
  ],
  room: [
    ['The room can have four, five or six stairs. Five is the usual choice.', 'रूम में चार, पाँच या छह सीढ़ियाँ हो सकती हैं। आम तौर पर पाँच रखी जाती हैं।'],
    ['Few coins means one to four per step. More coins means two to seven, like here.', 'कम सिक्के यानी हर सीढ़ी पर एक से चार। ज़्यादा सिक्के यानी दो से सात, जैसे यहाँ।'],
  ],
};
export default talk;
