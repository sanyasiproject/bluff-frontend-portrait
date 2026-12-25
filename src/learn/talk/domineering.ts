// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Domineering together. You and Asha take turns putting dominoes on one board, and each domino covers two squares.', 'नमस्ते! चलिए, डोमिनियरिंग खेलना सीखते हैं। आप और आशा एक ही बोर्ड पर बारी-बारी से डोमिनो रखते हैं, और हर डोमिनो दो खाने ढकता है।'],
    ['You play the red ones, and yours always stand upright, going down.', 'आप लाल वाले हैं, और आपके डोमिनो हमेशा खड़े रखे जाते हैं।'],
    ['Asha plays blue, and hers always lie flat, going across.', 'आशा नीली है, और उसके डोमिनो हमेशा आड़े रखे जाते हैं।'],
    ['You place this one. Now Asha has nowhere left to fit hers, so she loses and you win!', 'आपने यह डोमिनो रखा। अब आशा के लिए कोई जगह नहीं बची, तो वह हार गई और आप जीत गए!'],
    ['This game has no points. The person who places the last domino wins.', 'इस खेल में पॉइंट नहीं गिने जाते। जिसने आख़िरी डोमिनो रखा, जीत उसकी।'],
  ],
  turn: [
    ['Now your turn. Search for two empty squares that sit one above the other.', 'अब आपकी बारी। ऐसे दो ख़ाली खाने ढूँढिए जो एक के ऊपर एक हों।'],
    ['Tap either of them. You will see your domino there, but it is not placed for real yet.', 'उनमें से किसी एक पर टैप कीजिए। डोमिनो वहाँ दिखेगा, पर अभी पक्का नहीं रखा गया।'],
    ['Found a better spot? Just tap there, and the domino shifts over.', 'कोई और जगह अच्छी लगी? वहाँ टैप कर दीजिए, डोमिनो वहीं पहुँच जाएगा।'],
    ['When you are sure, press Place. Now the domino is fixed there.', 'पक्का मन हो जाए तो रखो वाला बटन दबाइए। अब डोमिनो वहीं जम गया।'],
    ['After that Asha places one of hers, lying flat. Then your turn comes back.', 'फिर आशा अपना एक डोमिनो आड़ा रखती है। उसके बाद आपकी बारी लौट आती है।'],
  ],
  fit: [
    ['Where can yours go? Only where two empty squares are stacked, one over the other.', 'आपका डोमिनो कहाँ आ सकता है? जहाँ दो ख़ाली खाने ऊपर-नीचे हों।'],
    ['These two sit next to each other sideways. So only Asha’s flat domino fits here.', 'ये दो खाने अगल-बगल हैं। इसलिए यहाँ सिर्फ़ आशा का आड़ा डोमिनो बैठेगा।'],
    ['During your turn these squares look dark, because your domino can never fit there now.', 'आपकी बारी में ऐसे खाने गहरे रंग के दिखते हैं, क्योंकि वहाँ अब आपका डोमिनो कभी नहीं आएगा।'],
    ['A placed domino can’t be moved or removed. So the free space keeps shrinking.', 'रखा हुआ डोमिनो न हिलता है, न हटता है। इसलिए ख़ाली जगह धीरे-धीरे कम होती जाती है।'],
  ],
  left: [
    ['Let’s count your moves. On this little board your domino fits in six places, two in each of three columns.', 'अपनी चालें गिनिए। इस छोटे बोर्ड पर आपका डोमिनो छह जगह आ सकता है, तीन खड़ी लाइनों में दो-दो।'],
    ['Asha also has six places for her flat domino, two in each of three rows.', 'आशा के आड़े डोमिनो के लिए भी छह जगहें हैं, तीन आड़ी लाइनों में दो-दो।'],
    ['You put yours in the middle. You lose two places, but Asha loses four, so she has only two.', 'आपने बीच में रखा। आपकी दो जगहें गईं, पर आशा की चार, तो उसके पास बस दो बचीं।'],
    ['Look, these two spots are all that Asha has now.', 'देखिए, आशा के पास अब सिर्फ़ ये दो ही जगहें हैं।'],
    ['So count before placing. Try to take many spots from Asha and only a few from yourself.', 'इसलिए रखने से पहले गिनिए। कोशिश कीजिए कि आशा की ज़्यादा जगहें कटें और आपकी कम।'],
  ],
  win: [
    ['Now see how to win. It is your turn, and Asha has just these two places.', 'अब देखिए जीतते कैसे हैं। आपकी बारी है, और आशा के पास बस ये दो जगहें हैं।'],
    ['Your one domino blocks a bit of both. So two becomes zero for Asha.', 'आपका एक ही डोमिनो दोनों जगहों का एक-एक हिस्सा घेर लेता है। आशा की दो से शून्य।'],
    ['She has to play but has no room. So she loses, you win, and the game is over.', 'उसकी बारी आई पर जगह ही नहीं है। वह हारी, आप जीते, और खेल ख़त्म।'],
    ['Six squares are still empty. But none of them are side by side, so Asha can’t use them.', 'छह खाने अभी भी ख़ाली हैं। पर कोई दो अगल-बगल नहीं, इसलिए आशा के किसी काम के नहीं।'],
  ],
  lose: [
    ['What about losing? It is Asha’s turn, and you have just one place left, right here.', 'अब हार कैसे होती है। आशा की बारी है, और आपके पास बस यही एक जगह बची है।'],
    ['Asha covers half of that spot. Now your one place is gone, and you have zero.', 'आशा ने उस जगह का आधा हिस्सा ढक दिया। आपकी इकलौती जगह गई, अब शून्य।'],
    ['Your turn comes, but there is no room for your domino. So you lose.', 'आपकी बारी आती है, पर डोमिनो रखने को जगह नहीं। तो आप हार गए।'],
    ['These two squares are empty, but they lie sideways, so only Asha could have used them.', 'ये दो खाने ख़ाली तो हैं, पर अगल-बगल हैं, इसलिए सिर्फ़ आशा के काम आ सकते थे।'],
  ],
  even: [
    ['What if you both have one place left, and both places need this same square?', 'अगर आप दोनों के पास एक-एक जगह हो, और दोनों को यही एक खाना चाहिए, तो?'],
    ['It is your turn, so you grab it first. Now you both have zero.', 'बारी आपकी है, तो पहले आपने ले लिया। अब दोनों के पास शून्य।'],
    ['Asha has to play next, but she has no room, so she is the one who loses.', 'अगली चाल आशा की है, पर जगह नहीं, इसलिए हार उसी की।'],
    ['That is why this game can never be a draw. One of you always wins.', 'इसीलिए यह खेल कभी बराबरी पर नहीं रुकता। एक न एक जीतता ही है।'],
  ],
  trick: [
    ['Here is a clever trick. Don’t put your first domino at the edge. Leave one free square next to it.', 'एक चतुर तरकीब सुनिए। पहला डोमिनो किनारे पर मत रखिए। उसके बगल में एक ख़ाली खाना छोड़िए।'],
    ['Now that spot belongs only to you, because Asha’s flat domino is too wide to fit.', 'अब वह जगह सिर्फ़ आपकी है, क्योंकि आशा का चौड़ा डोमिनो वहाँ नहीं बैठ सकता।'],
    ['You made one more such spot here. Don’t fill them now, save them for later.', 'यहाँ आपने ऐसी एक और जगह बना ली। इन्हें अभी मत भरिए, आगे के लिए बचाकर रखिए।'],
    ['Play first where Asha could also play. At the end you will still have room, and she won’t.', 'पहले वहाँ रखिए जहाँ आशा भी रख सकती है। आख़िर में आपके पास जगह रहेगी, उसके पास नहीं।'],
  ],
  start: [
    ['Who begins? Whoever places dominoes standing up always goes first. Here that is you.', 'शुरू कौन करता है? जिसके डोमिनो खड़े होते हैं, वही पहले चलता है। यहाँ वह आप हैं।'],
    ['And who gets the standing ones is decided by luck. Here Asha got them, so blue stands and your red lie flat.', 'खड़े डोमिनो किसे मिलेंगे, यह क़िस्मत तय करती है। यहाँ आशा को मिले, तो नीले खड़े और आपके लाल आड़े।'],
    ['In a rematch, the loser of the last game gets the standing dominoes and starts.', 'दोबारा खेलने पर पिछला गेम हारने वाले को खड़े डोमिनो मिलते हैं और वही शुरू करता है।'],
    ['The host can also decide this in the room, whether they place standing or flat.', 'होस्ट रूम में खुद भी तय कर सकता है कि वह खड़े रखेगा या आड़े।'],
  ],
  time: [
    ['A room may have a clock giving fifteen, thirty or forty five seconds for each turn.', 'रूम में घड़ी लगी हो सकती है, हर बारी के पंद्रह, तीस या पैंतालीस सेकंड।'],
    ['If you are too slow, the game places a domino for you. Being late does not make you lose.', 'देर हो जाए तो गेम आपकी तरफ़ से डोमिनो रख देता है। सिर्फ़ देरी से आप हारते नहीं।'],
    ['If you are late twice in a row, you get just eight seconds until you place one yourself.', 'लगातार दो बार देर हुई, तो बस आठ सेकंड मिलेंगे, जब तक आप खुद न रखें।'],
  ],
  leave: [
    ['Now, suppose Asha leaves halfway through. Her dominoes remain on the board.', 'अब मान लीजिए आशा बीच में ही चली जाती है। उसके डोमिनो बोर्ड पर वैसे ही रहते हैं।'],
    ['The game stops right there, and you are the winner.', 'खेल वहीं रुक जाता है, और आप विजेता होते हैं।'],
    ['But if the host is the one who removes Asha, the game ends with no winner.', 'पर अगर होस्ट आशा को निकाल दे, तो खेल रुक जाता है और कोई नहीं जीतता।'],
  ],
  team: [
    ['With Teams on, four people play. You and Ravi are blue, Asha and Meera are orange. Three can’t play this way.', 'टीमें चालू हों तो चार लोग खेलते हैं। आप और रवि नीले, आशा और मीरा नारंगी। तीन लोग ऐसे नहीं खेल सकते।'],
    ['Partners place their dominoes the same way. Here blue stands and orange lies flat.', 'साथी एक ही दिशा में रखते हैं। यहाँ नीले खड़े रखते हैं और नारंगी आड़े।'],
    ['Turns go round, you, then Asha, then Ravi, then Meera, and then you again.', 'बारी घूमती है, आप, फिर आशा, फिर रवि, फिर मीरा, और दोबारा आप।'],
    ['You place one here. Asha comes next and has no room, so her team loses and yours wins.', 'आपने यहाँ रखा। अगली आशा है और उसके लिए जगह नहीं, तो उसकी टीम हारी और आपकी जीती।'],
    ['If Ravi leaves, you take his turns as well. If both of you leave, the other team wins.', 'रवि चला जाए तो उसकी बारी भी आप खेलते हैं। आप दोनों चले जाएँ, तो दूसरी टीम जीतती है।'],
  ],
  both: [
    ['Another setting is Both ways. Then everyone may place dominoes standing or flat.', 'एक सेटिंग है दोनों दिशाएँ। तब हर कोई खड़ा भी रख सकता है और आड़ा भी।'],
    ['Every empty spot now works for both of you, so your moves left are always the same.', 'अब हर ख़ाली जगह दोनों के काम की है, इसलिए दोनों की बची चालें एक जैसी रहती हैं।'],
    ['First, near the board, choose whether you want it standing or flat.', 'पहले बोर्ड के पास चुनिए कि डोमिनो खड़ा रखना है या आड़ा।'],
    ['Then tap a square and press the Place button.', 'फिर किसी खाने पर टैप कीजिए और रखो वाला बटन दबाइए।'],
    ['Now no two empty squares touch side to side or top to bottom. Asha has no room, so she loses.', 'अब कहीं भी दो ख़ाली खाने साथ-साथ नहीं बचे। आशा के पास जगह नहीं, तो वह हारी।'],
  ],
  corners: [
    ['There is also an extra piece, the L corner. It covers three squares and can face four different ways.', 'एक और मोहरा भी है, एल कोना। यह तीन खाने घेरता है और चार तरफ़ घुमाया जा सकता है।'],
    ['On your turn you place either a domino or an L. Your moves left counts both, one and one make two.', 'अपनी बारी में डोमिनो रखिए या एल कोना। बची चालों में दोनों गिने जाते हैं, एक और एक दो।'],
    ['If you put a domino here, two squares would stay side by side, and Asha could use them.', 'यहाँ डोमिनो रखेंगे तो दो खाने अगल-बगल बच जाएँगे, और आशा उन्हें इस्तेमाल कर लेगी।'],
    ['So choose the L corner instead. Press Turn to rotate it into place.', 'इसलिए एल कोना चुनिए। घुमाओ वाले बटन से उसे घुमाकर सही बिठाइए।'],
    ['Press Place, and now neither a domino nor an L fits for Asha. You win!', 'एल रखो वाला बटन दबाइए। अब आशा का न डोमिनो आता है, न एल। आप जीत गए!'],
  ],
  board: [
    ['The real board is larger, seven by seven squares. Each of you starts with forty two moves.', 'असली बोर्ड बड़ा होता है, सात गुणा सात खानों का। शुरू में दोनों के पास बयालीस चालें होती हैं।'],
    ['For a quicker game the host can pick six by six, which gives thirty moves.', 'छोटा खेल चाहिए तो होस्ट छह गुणा छह चुन सकता है, उसमें तीस चालें होती हैं।'],
    ['Or for a longer game, eight by eight, which gives fifty six moves.', 'और लंबा खेल चाहिए तो आठ गुणा आठ, जिसमें छप्पन चालें होती हैं।'],
  ],
};
export default talk;
