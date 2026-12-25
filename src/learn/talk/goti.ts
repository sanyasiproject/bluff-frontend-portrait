// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Goti Kood together. You have the white pieces at the bottom, Asha has the black. Twelve each to start.', 'नमस्ते! चलिए, गोटी कूद खेलना सीखते हैं। नीचे सफ़ेद गोटियाँ आपकी हैं, काली आशा की। शुरू में दोनों के पास बारह-बारह।'],
    ['To show the ending, here is a smaller board. The game is nearly done, and Asha has just one piece.', 'आख़िरी पल दिखाने के लिए यह छोटा बोर्ड है। खेल लगभग पूरा हो चुका है, और आशा की बस एक गोटी है।'],
    ['You leap over that piece and capture it. Now she has none at all, so you win!', 'आप उस गोटी के ऊपर से कूदकर उसे काट लेते हैं। अब उसके पास एक भी नहीं, तो आप जीत गए!'],
  ],
  move: [
    ['Now, moving. White goes first. After that you both take turns, one move each time.', 'अब चलना सीखिए। पहली चाल सफ़ेद की होती है। फिर दोनों बारी-बारी से एक-एक चाल चलते हैं।'],
    ['Touch one of your pieces. Little green dots show you the places it can go.', 'अपनी किसी गोटी को छूइए। छोटे हरे बिंदु दिखाते हैं कि वह किन घरों में जा सकती है।'],
    ['Now touch a dot. The piece moves just one step forward, slanting left or right.', 'अब किसी बिंदु को छूइए। गोटी तिरछी होकर सिर्फ़ एक घर आगे बढ़ती है, बाएँ या दाएँ।'],
    ['It can’t go straight, or sideways, or backward. It stays on the dark squares only.', 'वह सीधी नहीं जाती, बग़ल में नहीं, पीछे भी नहीं। बस गहरे रंग के घरों पर ही रहती है।'],
    ['Then Asha gets her turn. Her pieces travel downward, coming towards you.', 'फिर आशा की बारी आती है। उसकी गोटियाँ ऊपर से नीचे, आपकी ओर आती हैं।'],
  ],
  jump: [
    ['Now capturing. Asha’s piece is touching yours, and the square just behind it is free.', 'अब गोटी काटना। आशा की गोटी आपकी गोटी से सटी है, और उसके पीछे वाला घर ख़ाली पड़ा है।'],
    ['Touch your piece. An orange ring shows the spot where it will land.', 'अपनी गोटी को छूइए। एक नारंगी घेरा बताता है कि कूदकर वह कहाँ पहुँचेगी।'],
    ['It hops right over her piece, and that piece is gone for good. Asha had three, now two.', 'वह आशा की गोटी के ऊपर से कूद जाती है और वह गोटी बाहर हो जाती है। आशा की तीन थीं, अब दो।'],
    ['But if the square behind is taken, there is nowhere to land, so you can’t jump.', 'पर अगर पीछे वाले घर में कोई गोटी हो, तो उतरने की जगह नहीं, इसलिए कूद नहीं सकते।'],
    ['And you can never leap over a piece of your own.', 'और अपनी ही गोटी के ऊपर से कूदना कभी नहीं होता।'],
  ],
  must: [
    ['See the orange glow? That piece can capture. Then capturing is compulsory, and your other pieces stay still.', 'नारंगी चमक देख रहे हैं? वह गोटी काट सकती है। तब काटना ज़रूरी है, और बाक़ी गोटियाँ नहीं हिलतीं।'],
    ['If two of your pieces can capture, you decide which one of them jumps.', 'अगर आपकी दो गोटियाँ काट सकती हों, तो किससे कूदना है, यह आपकी मर्ज़ी।'],
    ['Asha is bound by the same rule. Here you move right in front of her piece.', 'यह नियम आशा पर भी है। देखिए, यहाँ आप अपनी गोटी ठीक उसके सामने ले आते हैं।'],
    ['So she jumps over yours, and you drop from two to one. Always look before you move!', 'तो वह आपकी गोटी के ऊपर से कूद जाती है, और आपकी दो में से एक रह गई। पहले देखिए, फिर चलिए!'],
  ],
  chain: [
    ['Now a double jump. Your piece jumps once, and from there it can jump again. It all counts as one move.', 'अब दोहरी कूद। आपकी गोटी एक बार कूदती है और वहाँ से फिर कूद सकती है। यह सब एक ही चाल गिनी जाती है।'],
    ['Touch the orange ring. The piece carries on by itself and captures two. Asha had four, now two.', 'नारंगी घेरे को छूइए। गोटी अपने आप आगे कूदती जाती है और दो काटती है। आशा की चार थीं, अब दो।'],
    ['If there are two different paths, touch the landing squares one by one, in order.', 'अगर आगे दो अलग रास्ते हों, तो जिन घरों में उतरना है, उन्हें एक-एक करके छूइए।'],
    ['As long as another jump is there, you have to take it. Stopping halfway is not allowed.', 'जब तक अगली कूद मौजूद है, कूदते रहना होगा। आधे रास्ते में रुकने की इजाज़त नहीं।'],
  ],
  king: [
    ['Now, becoming a king. Your piece is only one step away from the far row.', 'अब राजा बनने की बारी। आपकी गोटी सामने की आख़िरी लाइन से बस एक घर पीछे है।'],
    ['It steps in and turns into a king, wearing a crown. Then Asha plays.', 'वह वहाँ पहुँचती है और ताज पहनकर राजा बन जाती है। इसके बाद आशा खेलती है।'],
    ['A king also moves a single step, but it can go backward as well as forward.', 'राजा भी एक बार में एक ही घर चलता है, पर आगे के साथ पीछे भी जा सकता है।'],
    ['It can jump backward too. Look, this king has two jumps in a row.', 'वह पीछे की तरफ़ भी कूद सकता है। देखिए, इस राजा के पास लगातार दो कूद हैं।'],
    ['Touch the orange ring, and two pieces are captured in one go. Asha had three, now one.', 'नारंगी घेरे को छूइए, और एक ही चाल में दो गोटियाँ साफ़। आशा की तीन थीं, अब एक।'],
  ],
  last: [
    ['Now watch this. Your jump ends on the far row, and it seems another jump is waiting.', 'अब यह देखिए। आपकी कूद आख़िरी लाइन पर ख़त्म होती है, और लगता है कि वहाँ से एक और कूद है।'],
    ['But the moment your piece is crowned, the move is over. No second jump this time. Asha goes from three to two.', 'पर गोटी के राजा बनते ही चाल पूरी हो जाती है। इस बार दूसरी कूद नहीं मिलती। आशा की तीन से दो हुईं।'],
  ],
  count: [
    ['There are no points here. The number by each name is simply how many pieces that player has left.', 'इस खेल में पॉइंट नहीं होते। हर नाम के पास वाला नंबर बस इतना बताता है कि कितनी गोटियाँ बची हैं।'],
    ['A king can be captured too, and it counts as just one piece. Your two become one.', 'राजा भी कट सकता है, और उसकी गिनती एक ही गोटी की होती है। आपकी दो में से एक बची।'],
    ['Having more pieces helps a lot. Still, someone with fewer pieces can win.', 'ज़्यादा गोटियाँ हों तो खेल आसान रहता है। फिर भी कम गोटियों वाला बाज़ी जीत सकता है।'],
  ],
  win: [
    ['How do you win? The first way is to capture every one of her pieces.', 'जीतते कैसे हैं? पहला तरीका, आशा की एक-एक गोटी काट लीजिए।'],
    ['The second way is to leave her stuck. Your piece blocks her here, but she can still jump over it.', 'दूसरा तरीका, उसे ऐसा फँसाइए कि चल न पाए। आपकी गोटी रास्ता रोक रही है, पर अभी वह उसके ऊपर से कूद सकती है।'],
    ['So you fill the square behind. Now she can neither move nor jump, and you win!', 'तो आप पीछे वाला घर भर देते हैं। अब वह न चल सकती है, न कूद सकती है, और जीत आपकी!'],
    ['The third way, Asha gives up, or she walks out of the game.', 'तीसरा तरीका, आशा ख़ुद हार मान ले या गेम छोड़कर चली जाए।'],
  ],
  lose: [
    ['Now the other side. Your last piece is all set to jump over this one next turn.', 'अब उलटी तरफ़ से देखिए। आपकी आख़िरी गोटी अगली बारी में इस गोटी के ऊपर से कूदने को तैयार है।'],
    ['But Asha blocks the landing square. Now you can’t move and can’t jump, so you lose.', 'पर आशा पीछे वाला घर भर देती है। अब आप न चल सकते हैं, न कूद सकते हैं, तो आप हार गए।'],
    ['You also lose if every piece of yours is captured, or if you give up or leave.', 'आपकी सारी गोटियाँ कट जाएँ, या आप हार मान लें, या गेम छोड़ दें, तो भी हार आपकी।'],
  ],
  draw: [
    ['Now a tie. On her turn, Asha may offer a draw. If you agree, the game is over with no winner.', 'अब बराबरी की बात। अपनी बारी में आशा बराबरी का प्रस्ताव रख सकती है। आप हाँ कहें, तो खेल ख़त्म, कोई विजेता नहीं।'],
    ['If you refuse, or just make your move, play continues. You can also offer a draw on your turn.', 'आप मना करें या बस अपनी चाल चल दें, तो खेल जारी रहता है। अपनी बारी में आप भी बराबरी माँग सकते हैं।'],
    ['If you both keep going back and forth and the same position shows up three times, it is a draw.', 'अगर दोनों आगे-पीछे ही करते रहें और वही हालत तीन बार बन जाए, तो बराबरी हो जाती है।'],
    ['If only kings move, with no captures, for forty moves each, eighty in all, it is a draw.', 'अगर दोनों की चालीस-चालीस चालों तक सिर्फ़ राजा चलें और कुछ न कटे, तो कुल अस्सी चालों पर बराबरी।'],
  ],
  setting: [
    ['Some rooms have Must capture switched off. There you can capture if you like, but you aren’t forced.', 'कुछ रूम में काटना ज़रूरी वाला नियम बंद रहता है। वहाँ मन हो तो काटिए, कोई ज़बरदस्ती नहीं।'],
    ['Jump here, and the piece above would capture yours straight back. That’s a bad deal!', 'यहाँ कूदेंगे तो ऊपर बैठी गोटी फ़ौरन आपकी गोटी काट लेगी। सौदा घाटे का है!'],
    ['So you skip the jump and play a different move.', 'इसलिए आप कूदना छोड़कर कोई दूसरी चाल चल देते हैं।'],
    ['Remember, once you begin jumping, you must finish all the jumps, even in this kind of room.', 'याद रखिए, कूदना शुरू कर दिया तो पूरी कूद ख़त्म करनी होगी, ऐसे रूम में भी।'],
  ],
  who: [
    ['Who begins? White always moves first. And who plays white is left to chance.', 'शुरुआत कौन करता है? पहली चाल हमेशा सफ़ेद की। और सफ़ेद किसे मिलेगा, यह क़िस्मत तय करती है।'],
    ['The host can also choose a colour. Otherwise, in a rematch the loser gets white.', 'होस्ट चाहे तो रंग ख़ुद चुन सकता है। वरना दोबारा खेलने पर हारने वाले को सफ़ेद मिलता है।'],
    ['Playing black? The board flips around, so your pieces still sit at the bottom.', 'आप काली गोटियों से खेल रहे हैं? बोर्ड घूम जाता है, ताकि आपकी गोटियाँ नीचे ही रहें।'],
  ],
  time: [
    ['Some rooms time every turn. Here you have been waiting far too long.', 'कुछ रूम में हर बारी पर घड़ी चलती है। यहाँ आप बहुत देर तक सोचते रह गए।'],
    ['When time runs out, the game plays a sensible move on your behalf.', 'समय पूरा होते ही गेम आपकी तरफ़ से एक ठीक-ठाक चाल चल देता है।'],
    ['After being late two times, you get only eight seconds, until you make a move on your own.', 'दो बार देर करने पर आपको सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद कोई चाल न चलें।'],
  ],
  leave: [
    ['If Asha leaves, you win immediately. And if you are the one who leaves, she wins.', 'आशा गेम छोड़ दे तो आप उसी पल जीत गए। और आप छोड़ें तो जीत उसकी।'],
    ['But if the host removes a player, the game just stops, and there is no winner.', 'पर अगर होस्ट किसी खिलाड़ी को हटा दे, तो खेल वहीं रुक जाता है और कोई विजेता नहीं होता।'],
  ],
  trick: [
    ['Here’s a clever trick. You deliberately walk into the path of her piece, so Asha is forced to capture.', 'अब एक चालाकी सीखिए। आप जान-बूझकर अपनी गोटी उसके सामने रखते हैं, ताकि आशा को काटना ही पड़े।'],
    ['She jumps over it, and you go from three pieces to two.', 'वह उसके ऊपर से कूदती है, और आपकी तीन गोटियों में से दो रह जाती हैं।'],
    ['But look, now you get a double jump! You lost one piece and won two. She has only one.', 'पर देखिए, अब आपको दोहरी कूद मिल गई! एक गँवाकर आपने दो काट लीं। आशा की बस एक बची।'],
    ['Also, a piece on the edge is safe, because there is no way to jump over it.', 'एक बात और, किनारे पर बैठी गोटी सुरक्षित है, क्योंकि उसके ऊपर से कूदा ही नहीं जा सकता।'],
  ],
  russian: [
    ['Now the Russian style. Pieces still walk only forward, but every piece is allowed to jump backward too.', 'अब रूसी तरीका। गोटियाँ चलती सिर्फ़ आगे ही हैं, पर हर गोटी पीछे की तरफ़ भी कूद सकती है।'],
    ['So your piece captures the one sitting behind it. Asha’s two become one.', 'तो आपकी गोटी अपने पीछे बैठी गोटी को काट लेती है। आशा की दो में से एक रह गई।'],
  ],
  middle: [
    ['In Russian style, if a jump touches the far row, the piece becomes a king right then and keeps jumping.', 'रूसी तरीके में कूदते हुए आख़िरी लाइन छू ली, तो गोटी वहीं राजा बनकर आगे कूदती रहती है।'],
    ['So it captures two, and Asha is left with one. In Classic it would have had to stop there.', 'इस तरह वह दो काटती है और आशा की एक बचती है। क्लासिक में उसे वहीं रुक जाना पड़ता।'],
    ['In International style it also keeps jumping, but remains ordinary. It is crowned only if it ends there.', 'इंटरनेशनल तरीके में भी वह आगे कूदती है, पर साधारण गोटी ही रहती है। राजा तभी बनेगी जब वहीं रुके।'],
  ],
  fly: [
    ['In Russian and International, a king can glide along a slanting line as far as it wants.', 'रूसी और इंटरनेशनल में राजा तिरछी लाइन पर मनचाही दूरी तक जा सकता है।'],
    ['It can capture from a distance, and land on any free square beyond that piece.', 'वह दूर बैठी गोटी को भी काट सकता है, और उसके पार किसी भी ख़ाली घर पर उतर सकता है।'],
    ['If one of those squares lets it jump again, then that is where it has to land.', 'अगर उनमें से किसी घर से अगली कूद बनती हो, तो राजा को उसी घर पर उतरना पड़ता है।'],
    ['Jumped pieces are removed only when the move ends. And the same piece can’t be jumped twice.', 'कूदी गई गोटियाँ चाल पूरी होने पर ही हटती हैं। और एक ही गोटी पर दोबारा नहीं कूदा जा सकता।'],
    ['But two pieces placed back to back will stop even a flying king.', 'पर दो गोटियाँ एक के पीछे एक सटी हों, तो उड़ने वाला राजा भी वहीं रुक जाता है।'],
  ],
  inter: [
    ['International style uses a bigger board with twenty pieces each. Pieces jump backward too, and kings fly.', 'इंटरनेशनल तरीके में बड़ा बोर्ड और बीस-बीस गोटियाँ होती हैं। गोटियाँ पीछे भी कूदती हैं और राजा उड़ते हैं।'],
    ['Here you must pick the path with the most captures. This side gives two, so the one capture is not allowed.', 'यहाँ वही रास्ता लेना होगा जिसमें सबसे ज़्यादा गोटियाँ कटें। इधर दो कट रही हैं, तो एक वाला रास्ता नहीं चलेगा।'],
    ['So your piece heads left and captures two. Classic and Russian would let you choose either way.', 'इसलिए आपकी गोटी बाईं तरफ़ जाकर दो काटती है। क्लासिक और रूसी में आप कोई भी रास्ता चुन सकते थे।'],
    ['With only kings moving and no captures, it is a draw after twenty five moves each, not forty.', 'अगर सिर्फ़ राजा चलें और कुछ न कटे, तो यहाँ चालीस नहीं, पच्चीस-पच्चीस चालों पर बराबरी हो जाती है।'],
  ],
};
export default talk;
