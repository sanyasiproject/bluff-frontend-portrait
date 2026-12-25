// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Chess together. You have the white pieces and Asha has black. That is her king. Trap it, and you win.', 'नमस्ते! चलिए, शतरंज खेलना सीखते हैं। आपके मोहरे सफ़ेद हैं, आशा के काले। वह रहा उसका राजा। उसे घेर लीजिए, तो आप जीते।'],
    ['Your rook slides to the last row and now it is aiming at her king. Attacking the king like this is called check.', 'आपका हाथी आख़िरी पंक्ति में पहुँचा और अब उसका निशाना राजा पर है। राजा पर ऐसे हमले को शह कहते हैं।'],
    ['Look, the king has no square to run to, and no piece can save him. That is checkmate, so you win!', 'देखिए, राजा के पास भागने की जगह नहीं, और कोई उसे बचा भी नहीं सकता। यही शह-मात है, आप जीत गए!'],
  ],
  turn: [
    ['Now, how to move. White always goes first, and after that the two of you take turns, one move each.', 'अब चाल कैसे चलें। पहली चाल हमेशा सफ़ेद की होती है, फिर आप दोनों बारी-बारी एक-एक चाल चलते हैं।'],
    ['Touch any one of your pieces. Little dots appear to show you the squares it can go to.', 'अपना कोई भी मोहरा दबाइए। छोटे बिंदु दिखेंगे, जो बताते हैं कि वह कहाँ-कहाँ जा सकता है।'],
    ['Now touch one of the dots, and your piece moves over there.', 'अब किसी एक बिंदु को दबाइए, और आपका मोहरा वहाँ पहुँच जाएगा।'],
    ['Your move is done, so now it is Asha’s turn.', 'आपकी चाल पूरी हुई, तो अब आशा की बारी है।'],
  ],
  take: [
    ['Now let’s capture. A red ring around a piece means you are able to take it.', 'अब मोहरा काटना सीखिए। किसी मोहरे पर लाल घेरा हो, तो आप उसे काट सकते हैं।'],
    ['Move your piece onto that square, and the other piece leaves the board for good.', 'अपना मोहरा उस ख़ाने पर ले जाइए, और सामने वाला मोहरा बोर्ड से हमेशा के लिए बाहर।'],
    ['Taking is your choice, you are not forced to. And you can never take your own pieces.', 'काटना आपकी मर्ज़ी है, ज़बरदस्ती नहीं। और अपने ही मोहरे कभी नहीं काट सकते।'],
  ],
  pawn: [
    ['Now the pieces, starting with the pawn. It walks one square forward, but on its very first move it may go two.', 'अब मोहरे, पहले प्यादा। वह एक ख़ाना आगे चलता है, पर अपनी सबसे पहली चाल में दो भी चल सकता है।'],
    ['From then on it is one square at a time, and it can never walk backwards.', 'उसके बाद एक बार में बस एक ख़ाना, और पीछे तो वह कभी नहीं लौटता।'],
    ['It captures only slanting, ahead to the left or right. Straight ahead it cannot take, so a piece there stops it.', 'वह काटता सिर्फ़ तिरछा है, आगे बाएँ या दाएँ। सीधे सामने नहीं काट सकता, इसलिए सामने का मोहरा उसे रोक देता है।'],
  ],
  knight: [
    ['Now the knight. It goes two squares one way and then one to the side, making the shape of the letter L.', 'अब घोड़ा। वह दो ख़ाने सीधा और फिर एक बग़ल में चलता है, यानी अंग्रेज़ी के एल जैसा आकार।'],
    ['The knight is special, because it is the only piece that can jump over others.', 'घोड़ा ख़ास है, क्योंकि सिर्फ़ वही दूसरे मोहरों के ऊपर से कूद सकता है।'],
  ],
  bishop: [
    ['The bishop moves only slanting, as far as the way is open. That is why it always stays on the same colour.', 'ऊँट सिर्फ़ तिरछा चलता है, जहाँ तक रास्ता खुला हो। इसीलिए वह हमेशा एक ही रंग के ख़ानों पर रहता है।'],
    ['It cannot jump. Its own piece stops it, and it can capture the first enemy piece in its path.', 'वह कूद नहीं सकता। अपना मोहरा आए तो रुक जाता है, और रास्ते का पहला दुश्मन मोहरा काट सकता है।'],
  ],
  rook: [
    ['The rook goes in straight lines, forward, back or sideways, as far as it wants.', 'हाथी सीधी लाइन में चलता है, आगे, पीछे या दाएँ-बाएँ, जितनी दूर चाहे।'],
  ],
  queen: [
    ['The queen is your most powerful piece, because she can move like a rook and also like a bishop.', 'वज़ीर आपका सबसे ताक़तवर मोहरा है, क्योंकि वह हाथी जैसा सीधा भी चलता है और ऊँट जैसा तिरछा भी।'],
  ],
  king: [
    ['The king takes small steps, just one square at a time, but in any direction.', 'राजा छोटे क़दम लेता है, एक बार में एक ही ख़ाना, पर किसी भी तरफ़।'],
    ['He can never step where he could be captured. The rook is watching this line, so those squares are closed.', 'राजा वहाँ कभी नहीं जा सकता जहाँ वह कट जाए। इस लाइन पर हाथी की नज़र है, इसलिए वे ख़ाने बंद हैं।'],
  ],
  value: [
    ['Now what pieces are worth. A pawn is one, knight three, bishop three, rook five, queen nine. The king is priceless.', 'अब मोहरों की क़ीमत। प्यादा एक, घोड़ा तीन, ऊँट तीन, हाथी पाँच, वज़ीर नौ। राजा अनमोल है, वह गया तो खेल गया।'],
  ],
  trade: [
    ['Think before you trade. Your knight, worth three, can take this rook, worth five, but a pawn is guarding it.', 'सौदा सोचकर कीजिए। तीन क़ीमत वाला आपका घोड़ा पाँच क़ीमत वाला हाथी काट सकता है, पर एक प्यादा पहरे पर है।'],
    ['You take the rook anyway, and you get five.', 'फिर भी आप हाथी काट लेते हैं, और आपको पाँच मिलते हैं।'],
    ['Now her pawn takes your knight, so she gets three.', 'अब उसका प्यादा आपका घोड़ा काट लेता है, तो उसे तीन मिलते हैं।'],
    ['Five against three, you are two ahead, so this was a good deal for you. The other way round would be bad.', 'पाँच के बदले तीन, आप दो आगे हैं, तो सौदा फ़ायदे का रहा। उल्टा होता तो घाटे का।'],
    ['These numbers only tell who is stronger. To win you need checkmate, or the clock, or the other player giving up.', 'ये नंबर सिर्फ़ बताते हैं कि कौन मज़बूत है। जीत तो शह-मात, घड़ी या सामने वाले के हार मानने से होती है।'],
  ],
  rating: [
    ['There is also a rating. Everybody begins at eight hundred. It goes up when you win and down when you lose.', 'एक रेटिंग भी होती है। सब आठ सौ से शुरू करते हैं। जीतने पर बढ़ती है और हारने पर घटती है।'],
    ['Beating a stronger player gives you a bigger rise. For rating, you need a clock and two logged in players.', 'अपने से तगड़े को हराएँ तो ज़्यादा बढ़ती है। इसके लिए घड़ी चालू हो और दोनों खिलाड़ी लॉग इन हों।'],
  ],
  check: [
    ['What if you are in check? Asha’s rook is attacking your king, so you must rescue him right now, in this move.', 'आपको शह लगे तो? आशा का हाथी आपके राजा पर निशाना लगाए है, इसलिए इसी चाल में उसे बचाना होगा।'],
    ['The first way is to move the king out of danger. Squares with a cross are not safe to go to.', 'पहला तरीक़ा, राजा को ख़तरे से हटा लीजिए। क्रॉस वाले ख़ाने सुरक्षित नहीं हैं।'],
    ['The second way is to block with another piece. While in check, the dots show only moves that save you.', 'दूसरा तरीक़ा, बीच में कोई मोहरा अड़ा दीजिए। शह में बिंदु सिर्फ़ बचाने वाली चालें दिखाते हैं।'],
    ['The third way is to capture the attacker. Here that is the best choice.', 'तीसरा तरीक़ा, हमला करने वाले को ही काट दीजिए। यहाँ यही सबसे बढ़िया है।'],
  ],
  stale: [
    ['Now a trap to avoid. You are far ahead, so this is the time to be careful!', 'अब एक जाल से बचिए। आप काफ़ी आगे हैं, इसलिए अभी ही संभलकर चलना है!'],
    ['Your queen came too close. The king is not under attack, yet he has no square left to move to.', 'आपका वज़ीर ज़्यादा पास आ गया। राजा पर हमला नहीं है, फिर भी उसके पास चलने को कोई ख़ाना नहीं बचा।'],
    ['No move and no check is called stalemate, and nobody wins. So leave the king a square until you can mate.', 'न कोई चाल, न शह, इसे स्टेलमेट कहते हैं, और कोई नहीं जीतता। मात दे सकने तक उसे जगह छोड़िए।'],
  ],
  castle: [
    ['Now a special move, castling. Once in a game your king can jump two squares towards a rook.', 'अब एक ख़ास चाल, कैसलिंग। पूरे गेम में एक बार राजा हाथी की तरफ़ दो ख़ाने जा सकता है।'],
    ['In the same move the rook hops over to the other side of him. Now your king is tucked away safe.', 'उसी चाल में हाथी कूदकर राजा के दूसरी तरफ़ आ जाता है। अब आपका राजा महफ़ूज़ है।'],
    ['You can do it with the other rook too, on the long side.', 'यही चाल दूसरी यानी लंबी तरफ़ वाले हाथी के साथ भी होती है।'],
  ],
  nocastle: [
    ['But sometimes castling is not allowed. If the king or that rook has moved before, even if it came back, no.', 'पर कभी-कभी कैसलिंग नहीं होती। राजा या वह हाथी पहले चल चुका हो, भले वापस आ गया हो, तो नहीं।'],
    ['It is also not allowed while any piece is standing between the king and the rook.', 'राजा और हाथी के बीच कोई मोहरा खड़ा हो, तब भी नहीं।'],
    ['And not while in check, nor if the king must pass over or stop on a square that is under attack.', 'शह लगी हो तब भी नहीं, और जब राजा को हमले वाले ख़ाने से गुज़रना या वहाँ रुकना पड़े, तब भी नहीं।'],
  ],
  passant: [
    ['One rare move. Asha’s pawn jumps two squares and lands right next to your pawn.', 'एक अनोखी चाल। आशा का प्यादा दो ख़ाने चलकर आपके प्यादे के ठीक बग़ल में आ जाता है।'],
    ['You may capture it as if it had moved just one. But only right away, in your very next move.', 'आप उसे ऐसे काट सकते हैं मानो वह एक ही ख़ाना चला हो। पर सिर्फ़ तुरंत, अपनी अगली चाल में।'],
    ['Your pawn goes slanting to the empty square behind hers, and her pawn comes off the board.', 'आपका प्यादा तिरछा होकर उसके पीछे वाले ख़ाली ख़ाने में जाता है, और उसका प्यादा हट जाता है।'],
  ],
  promo: [
    ['A brave pawn gets a reward. Yours is just one step away from the last row.', 'बहादुर प्यादे को इनाम मिलता है। आपका प्यादा आख़िरी पंक्ति से बस एक क़दम दूर है।'],
    ['When it gets there, it turns into a queen, rook, bishop or knight, as you like. Most people pick the queen.', 'वहाँ पहुँचकर वह वज़ीर, हाथी, ऊँट या घोड़ा बन जाता है, जो आप चाहें। ज़्यादातर लोग वज़ीर चुनते हैं।'],
  ],
  pin: [
    ['You touch your knight and no dots show up. Why is that?', 'आप घोड़े को दबाते हैं, पर एक भी बिंदु नहीं आता। ऐसा क्यों?'],
    ['Because it is standing between a rook and your king. If it stepped away, your king could be captured.', 'क्योंकि वह हाथी और आपके राजा के बीच ढाल बना खड़ा है। वह हटा तो राजा कट जाएगा।'],
  ],
  draw: [
    ['A game can also end level. With too few pieces, like one king and one bishop, checkmate is impossible.', 'गेम बराबरी पर भी ख़त्म हो सकता है। मोहरे बहुत कम हों, जैसे राजा और एक ऊँट, तो मात हो ही नहीं सकती।'],
    ['Or the same position shows up three times, or each side plays fifty moves with no capture and no pawn move.', 'या एक जैसी स्थिति तीन बार आ जाए, या दोनों की पचास-पचास चालों में न कुछ कटे, न प्यादा चले।'],
    ['Or you both agree on it: one of you offers a draw and the other says yes.', 'या आप दोनों राज़ी हो जाएँ, एक ड्रॉ की पेशकश करे और दूसरा हाँ कह दे।'],
  ],
  clock: [
    ['Now the clock. It ticks only during your turn. Five plus three means five minutes, and three extra seconds each move.', 'अब घड़ी। वह सिर्फ़ आपकी बारी में चलती है। पाँच और तीन का मतलब, पाँच मिनट, और हर चाल पर तीन सेकंड ज़्यादा।'],
    ['If your time runs out you lose, even when you have more pieces than the other side.', 'आपका समय ख़त्म हुआ तो आप हारे, चाहे आपके पास मोहरे ज़्यादा ही क्यों न हों।'],
    ['It is a draw only when the other side had no possible way to ever checkmate you.', 'ड्रॉ सिर्फ़ तब होता है, जब सामने वाले के पास आपको मात देने का कोई रास्ता ही न हो।'],
  ],
  stop: [
    ['Want to stop? If you give up or walk out, the other player wins.', 'गेम छोड़ना है? हार मान लें या बीच में चले जाएँ, तो सामने वाला जीतता है।'],
    ['But before both of you have made a move, either one can call it off, and nobody wins.', 'पर जब तक दोनों ने पहली चाल न चली हो, कोई भी गेम रोक सकता है, और कोई नहीं जीतता।'],
    ['You can ask to undo a move, but not in a game that counts towards your rating.', 'आप चाल वापस लेने की गुज़ारिश कर सकते हैं, पर रेटिंग वाले गेम में नहीं।'],
  ],
  c960: [
    ['Now other kinds. In Chess nine sixty the back row is shuffled, the same for both players. The rest is normal.', 'अब दूसरी तरह की शतरंज। चेस नौ सौ साठ में पीछे की पंक्ति उलट-पुलट होती है, दोनों की एक जैसी। बाक़ी सब वही।'],
  ],
  crazy: [
    ['In Crazyhouse, a piece you capture changes to your colour and waits in your pocket.', 'क्रेज़ीहाउस में आप जो मोहरा काटते हैं, वह आपके रंग का होकर आपकी जेब में आ जाता है।'],
    ['Instead of moving, you can drop it on any empty square later. Just not a pawn on the first or last row.', 'बाद में चाल के बदले उसे किसी ख़ाली ख़ाने पर उतार सकते हैं। बस प्यादा पहली या आख़िरी पंक्ति में नहीं।'],
  ],
  hill: [
    ['In King of the Hill there is one more way to win: walk your king to one of the four middle squares.', 'किंग ऑफ़ द हिल में जीत का एक और रास्ता है। अपने राजा को बीच के चार ख़ानों में से किसी पर पहुँचाइए।'],
    ['Your king has reached the middle, so you win right away!', 'आपका राजा बीच में पहुँच गया, तो आप उसी वक़्त जीत गए!'],
  ],
  three: [
    ['In Three-check, giving check three times also wins. Little marks next to each player keep count.', 'थ्री चेक में तीन बार शह देना भी जीत है। हर खिलाड़ी के पास बने निशान गिनती रखते हैं।'],
  ],
  anti: [
    ['Antichess is upside down. Here the winner is the one who gets rid of all their own pieces.', 'एंटीचेस में सब उल्टा है। यहाँ वह जीतता है जिसके अपने सारे मोहरे ख़त्म हो जाएँ।'],
    ['Capturing is compulsory here. So you push your last pawn forward where it can be taken.', 'यहाँ काट सकते हैं तो काटना ही पड़ता है। इसलिए आप अपना आख़िरी प्यादा कटने के लिए आगे करते हैं।'],
    ['Asha has no choice but to take it. Now you have no pieces left, so you win!', 'आशा के पास काटने के सिवा चारा नहीं। अब आपका कोई मोहरा नहीं बचा, आप जीत गए!'],
  ],
  atomic: [
    ['In Atomic, every capture causes a blast. The pieces around it are destroyed too, though pawns survive.', 'एटॉमिक में हर कटाई पर धमाका होता है। आसपास के मोहरे भी उड़ जाते हैं, बस प्यादे बच जाते हैं।'],
    ['Your queen captures right next to her king, so the blast takes him as well. You win!', 'आपका वज़ीर उसके राजा के ठीक बग़ल में काटता है, तो धमाके में राजा भी उड़ गया। आप जीते!'],
  ],
  horde: [
    ['In Horde, white has thirty six pawns and no king. Black wins by clearing them all, white wins by checkmate.', 'होर्ड में सफ़ेद के पास छत्तीस प्यादे हैं, राजा नहीं। काला सारे प्यादे काटकर जीतता है, और सफ़ेद शह-मात से।'],
  ],
  race: [
    ['Racing Kings is a race. Get your king to the last row first. Giving check is not allowed at all.', 'रेसिंग किंग्स एक दौड़ है। अपना राजा सबसे पहले आख़िरी पंक्ति तक ले जाइए। शह देना बिल्कुल मना है।'],
    ['If black can also reach it in the very next move, the race is a draw.', 'अगर काला भी ठीक अगली चाल में वहाँ पहुँच सके, तो दौड़ बराबरी पर।'],
  ],
};
export default talk;
