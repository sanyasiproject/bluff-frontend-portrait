// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Navakankari together. Light pieces are yours, dark are Asha’s. Nine each, three on the board and six waiting.', 'नमस्ते! चलिए, नवकंकरी खेलना सीखते हैं। हल्की गोटियाँ आपकी, गहरी आशा की। हर एक के पास नौ, तीन बोर्ड पर और छह बाहर।'],
    ['You have just lined up three of your pieces. That earns you the right to lift one of Asha’s.', 'आपने अपनी तीन गोटियाँ एक लाइन में जमा लीं। इसका इनाम यह कि आप आशा की एक गोटी उठा सकते हैं।'],
    ['Touch one with a red ring. It leaves the game for good, so Asha has eight.', 'लाल घेरे वाली किसी गोटी को छूइए। वह हमेशा के लिए खेल से बाहर, तो आशा की आठ बचीं।'],
    ['Keep playing like this. Once Asha is down to only two pieces, the game is yours.', 'बस ऐसे ही खेलते जाइए। जिस पल आशा की सिर्फ़ दो गोटियाँ रह जाएँगी, बाज़ी आपकी।'],
  ],
  place: [
    ['First you place your pieces. There are twenty four small holes. Each turn, put one into an empty hole.', 'शुरू में गोटियाँ रखनी होती हैं। बोर्ड पर चौबीस छोटे गड्ढे हैं। हर बारी में किसी ख़ाली गड्ढे में एक गोटी रखिए।'],
    ['Touch an empty spot. Your piece goes there, and you have eight still to place.', 'किसी ख़ाली जगह को छूइए। आपकी गोटी वहाँ बैठ जाती है, और अब आठ रखनी बाक़ी हैं।'],
    ['Then Asha places one, and you keep alternating until all are down. Lines made now count too.', 'फिर आशा रखती है, और इसी तरह बारी-बारी सारी गोटियाँ रखी जाती हैं। इस दौरान बनी लाइन भी गिनी जाती है।'],
  ],
  line: [
    ['So what counts as a line? Three neighbouring spots along one straight line drawn on the board.', 'अब लाइन किसे कहते हैं? बोर्ड पर खिंची एक सीधी रेखा पर, पास-पास की तीन जगहें।'],
    ['Slanted ones don’t count, bent ones around a corner don’t, and jumping the empty middle doesn’t.', 'तिरछी तीन नहीं गिनी जातीं, कोने से मुड़ी हुई नहीं, और बीच की ख़ाली जगह के आर-पार वाली भी नहीं।'],
  ],
  slide: [
    ['Once every piece is placed, you move one piece per turn. The green ones are free to move.', 'सारी गोटियाँ रख देने के बाद हर बारी में एक गोटी खिसकाते हैं। हरे घेरे वाली चल सकती हैं।'],
    ['This one is stuck, because both spots beside it are already occupied.', 'यह वाली फँसी हुई है, क्योंकि इसके बग़ल की दोनों जगहें पहले से भरी हैं।'],
    ['Touch a green one. It slides one step along a line into the empty spot next door.', 'हरे घेरे वाली को छूइए। वह रेखा पर एक क़दम खिसककर पास की ख़ाली जगह में जाती है।'],
    ['Now touch that spot. No moving slantwise, and no hopping over another piece.', 'अब उस जगह को छूइए। तिरछा नहीं जा सकते, और किसी गोटी को लाँघ भी नहीं सकते।'],
  ],
  safe: [
    ['Now, which piece can you take? You are about to make a line, but Asha has three lined up too.', 'अब कौन सी गोटी उठा सकते हैं? आप लाइन बनाने वाले हैं, पर आशा की भी तीन गोटियाँ लाइन में खड़ी हैं।'],
    ['Pieces inside a line are protected, see the shield? So only the red ringed one can be taken.', 'लाइन वाली गोटियों पर ढाल है, वे बची रहती हैं। इसलिए सिर्फ़ लाल घेरे वाली गोटी उठ सकती है।'],
    ['Lift it off. Asha had four pieces, and now she has three.', 'उसे उठा लीजिए। आशा की चार गोटियाँ थीं, अब तीन रह गईं।'],
    ['Here every piece of Asha’s is part of a line. Then the protection is gone, and you can take any.', 'यहाँ आशा की हर गोटी किसी लाइन में है। ऐसे में ढाल नहीं चलती, आप कोई भी उठा सकते हैं।'],
  ],
  again: [
    ['Here is a neat one. A line scores only at the moment you form it. This old one does nothing now.', 'एक मज़ेदार बात। लाइन का फ़ायदा सिर्फ़ बनते वक़्त मिलता है। यह पहले से बनी लाइन अब कुछ नहीं देती।'],
    ['So break it on purpose, by sliding one piece out.', 'तो जान-बूझकर उसे तोड़िए, एक गोटी बाहर खिसका दीजिए।'],
    ['Now Asha takes her turn.', 'अब आशा अपनी चाल चलती है।'],
    ['Then slide the piece back in. That forms a fresh line, so you take another of hers!', 'फिर वही गोटी वापस ले आइए। लाइन नए सिरे से बनी, तो आशा की एक और गोटी उठाइए!'],
    ['You can repeat this over and over. Here Asha goes from five pieces to four.', 'यह काम आप बार-बार कर सकते हैं। यहाँ आशा की पाँच में से चार रह गईं।'],
  ],
  two: [
    ['Now two lines at once. This empty spot belongs to two lines, and both need only your piece.', 'अब एक साथ दो लाइनें। यह ख़ाली जगह दो लाइनों का हिस्सा है, और दोनों को बस आपकी गोटी चाहिए।'],
    ['One piece completes both! Even so, most rooms let you take just one of hers.', 'एक ही गोटी से दोनों पूरी! फिर भी ज़्यादातर रूम में आप सिर्फ़ एक गोटी उठा पाते हैं।'],
    ['So you lift one, and Asha drops from nine to eight.', 'तो आप एक उठाते हैं, और आशा की नौ से आठ रह जाती हैं।'],
    ['But in a room set to Take two, you lift a second one in the same turn, leaving her seven.', 'पर जिस रूम में दो उठाओ चुना हो, वहाँ उसी बारी में दूसरी भी उठाइए, आशा की सात बचेंगी।'],
  ],
  hers: [
    ['Careful, she can take yours too. Asha has two in a row with the third spot open, and it is your turn.', 'सावधान, आपकी गोटी भी जा सकती है। आशा की दो गोटियाँ लाइन में हैं, तीसरी जगह ख़ाली है, और बारी आपकी है।'],
    ['You drop your piece in some other place. Big mistake!', 'आप अपनी गोटी किसी और जगह रख देते हैं। यही बड़ी भूल है!'],
    ['Asha completes her line, and so she gets to lift one of your pieces.', 'आशा अपनी लाइन पूरी कर लेती है, और अब उसे आपकी एक गोटी उठाने का हक़ मिल गया।'],
    ['Now you are one short. Nine pieces have become eight.', 'अब आपकी एक गोटी कम हो गई। नौ की आठ रह गईं।'],
    ['The smarter move is to sit on that spot first. Then Asha can’t finish her line.', 'समझदारी यह थी कि पहले उस जगह पर अपनी गोटी बैठा देते। तब आशा की लाइन बन ही नहीं पाती।'],
  ],
  win: [
    ['Now winning. Asha is down to three pieces, and you are ready to form a line.', 'अब जीत का तरीका। आशा की बस तीन गोटियाँ हैं, और आपकी लाइन बनने को तैयार है।'],
    ['Your line is complete, so lift one more of hers.', 'आपकी लाइन पूरी हो गई, तो उसकी एक और गोटी उठाइए।'],
    ['She is left with two. Two pieces can never make a line, so you have won!', 'उसके पास दो रह गईं। दो गोटियों से कभी लाइन नहीं बनती, इसलिए आप जीत गए!'],
  ],
  shut: [
    ['Another way to win. Asha still has four pieces, but there is just one empty spot beside them.', 'जीतने का एक और रास्ता। आशा की अभी चार गोटियाँ हैं, पर उनके पास बस एक जगह ख़ाली है।'],
    ['You move into it. Every path for all of her pieces is now blocked.', 'आप वहाँ अपनी गोटी पहुँचा देते हैं। अब उसकी सारी गोटियों के सारे रास्ते बंद।'],
    ['On her turn she has no move at all, so you win right away.', 'अपनी बारी में वह कुछ भी नहीं चल सकती, इसलिए आप उसी वक़्त जीत जाते हैं।'],
  ],
  lose: [
    ['Now how you lose. You are down to three pieces, and Asha forms a line.', 'अब हार कैसे होती है। आपकी सिर्फ़ तीन गोटियाँ बची हैं, और आशा लाइन बना लेती है।'],
    ['She lifts one of yours. You have only two left, so the game is lost.', 'वह आपकी एक गोटी उठा लेती है। आपके पास बस दो रह गईं, तो आप हार गए।'],
    ['You also lose if your turn comes and not one of your pieces is able to move.', 'अगर आपकी बारी आए और एक भी गोटी हिल न सके, तब भी हार आपकी ही होती है।'],
  ],
  fly: [
    ['Now flying! All pieces have been placed, and you have just three. So yours can now fly.', 'अब उड़ान की बात! सारी गोटियाँ रखी जा चुकी हैं और आपकी तीन ही बचीं। अब आपकी गोटियाँ उड़ सकती हैं।'],
    ['Touch one. It can hop to any empty spot, even one on the far side.', 'किसी एक को छूइए। वह किसी भी ख़ाली जगह पर जा सकती है, चाहे कितनी भी दूर हो।'],
    ['It sails over everything and completes a line. So you take one of hers.', 'वह सबके ऊपर से उड़कर आपकी लाइन पूरी कर देती है। तो आशा की एक गोटी उठाइए।'],
    ['Asha goes from five to four. With four she still can’t fly, so hers move only one step.', 'आशा की पाँच से चार हुईं। चार गोटियों पर उड़ान नहीं मिलती, इसलिए वह एक-एक क़दम ही चलती है।'],
    ['Some rooms switch flying off. There you move one step, even when you have only three.', 'कुछ रूम में उड़ान बंद रहती है। वहाँ तीन गोटियाँ बचने पर भी एक-एक क़दम ही चलना पड़ता है।'],
  ],
  draw: [
    ['Now a tie. If fifty moves pass without any capture, it is a draw. Both players’ moves are counted.', 'अब बराबरी। पचास चालों तक कोई गोटी न उठे, तो मैच बराबर। इसमें दोनों की चालें जोड़ी जाती हैं।'],
    ['Look here, you move one step, and Asha moves one step.', 'देखिए, यहाँ आप एक क़दम खिसकते हैं, और आशा भी एक क़दम खिसकती है।'],
    ['Then both of you step back, and the board looks exactly as before.', 'फिर दोनों अपनी जगह लौट आते हैं, और बोर्ड हूबहू पहले जैसा हो जाता है।'],
    ['When one and the same position appears three times, that is also a draw.', 'जब एक ही हालत तीन बार बन जाए, तब भी बराबरी मानी जाती है।'],
  ],
  start: [
    ['Who begins? It is always two players, one with light pieces and one with dark.', 'शुरुआत की बात। इसमें हमेशा दो खिलाड़ी होते हैं, एक हल्की गोटियों वाला और दूसरा गहरी वाला।'],
    ['In the very first game, luck decides who places the first piece.', 'पहले मैच में पहली गोटी कौन रखेगा, यह क़िस्मत पर छोड़ा जाता है।'],
    ['In a rematch, the loser goes first, so here it is Asha. After a draw, luck decides again.', 'दोबारा खेलने पर हारने वाला शुरू करता है, जैसे यहाँ आशा। बराबरी के बाद फिर क़िस्मत तय करती है।'],
  ],
  time: [
    ['Some tables run a clock on every turn. What if you sit and do nothing till it ends?', 'कुछ टेबल पर हर बारी की घड़ी चलती है। अगर समय निकल गया और आपने कुछ न किया तो?'],
    ['Then the game acts for you. It places, moves or removes a piece on your behalf.', 'तब गेम आपकी जगह काम करता है, गोटी रखता है, खिसकाता है या उठाता है।'],
    ['If this happens twice in a row, you get just eight seconds, until you make a move yourself.', 'लगातार दो बार ऐसा हो, तो सिर्फ़ आठ सेकंड मिलते हैं, जब तक आप ख़ुद चाल न चलें।'],
  ],
  leave: [
    ['If Asha quits midway, you are the winner at once.', 'आशा बीच खेल में छोड़कर चली जाए, तो आप तुरंत विजेता।'],
    ['However, if the host removes her, the game just ends and nobody wins.', 'लेकिन अगर होस्ट उसे हटाए, तो खेल बस रुक जाता है और जीत किसी की नहीं होती।'],
    ['Want to give up? Press Resign, even if it isn’t your turn. Asha is then the winner.', 'हार माननी हो तो हार मानें दबाइए, बारी न हो तब भी चलेगा। फिर जीत आशा की।'],
  ],
  trick: [
    ['Now a smart trap. You own a line on top, and just below, two pieces are waiting for a third.', 'अब एक होशियार जाल। ऊपर आपकी लाइन बनी है, और ठीक नीचे दो गोटियाँ तीसरी का इंतज़ार कर रही हैं।'],
    ['Slide the middle piece down. The bottom line is complete, so take one of hers.', 'बीच की गोटी नीचे खिसकाइए। निचली लाइन पूरी हो गई, तो आशा की एक गोटी उठाइए।'],
    ['Asha had five pieces, and now she has four.', 'आशा की पाँच गोटियाँ थीं, अब चार रह गईं।'],
    ['She makes a move, but none of her pieces can get to your empty spot.', 'वह चाल चलती है, पर उसकी कोई भी गोटी आपकी ख़ाली जगह तक नहीं पहुँच पाती।'],
    ['Slide it up again and the top line is complete. Now you take a piece on every single turn!', 'गोटी वापस ऊपर ले जाइए, ऊपर की लाइन पूरी। इस तरह हर बारी में आपको एक गोटी मिलती है!'],
  ],
};
export default talk;
