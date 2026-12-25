// What the voice says at every picture, [English, Hindi]. Like a friend beside you, not the line on the screen
import type { Talk } from '../types';

const talk: Talk = {
  goal: [
    ['Hi! Let’s learn Aaina Mahal together. This is your lamp, and it sends a red beam straight across the floor.', 'नमस्ते! चलिए, आईना महल खेलना सीखते हैं। यह आपका दीया है, और इसकी लाल रोशनी फ़र्श पर सीधी जाती है।'],
    ['The gold frames are pictures worth one, two or three points. Your beam reaches none of them, so you get nothing.', 'सुनहरे फ़्रेम वाले चित्र एक, दो या तीन अंक के हैं। आपकी रोशनी किसी तक नहीं पहुँची, तो अंक शून्य।'],
    ['Now a mirror bends your beam downwards onto the picture marked two. So you get two points!', 'अब एक शीशे ने रोशनी नीचे मोड़कर दो वाले चित्र पर पहुँचा दी। तो आपको दो अंक मिले!'],
    ['Asha has her own lamp, and you both get to shift the mirrors. Most points at the end wins.', 'आशा का भी अपना दीया है, और शीशे आप दोनों खिसका सकते हैं। आख़िर में ज़्यादा अंक वाला जीतता है।'],
  ],
  mirror: [
    ['Now mirrors. The beam comes in from the left, hits this mirror and turns upwards.', 'अब शीशे का कमाल। रोशनी बाईं तरफ़ से आती है, शीशे से टकराती है और ऊपर मुड़ जाती है।'],
    ['Here the mirror is tilted the other way, so the same beam turns downwards instead.', 'यहाँ शीशा दूसरी तरफ़ झुका है, इसलिए वही रोशनी नीचे मुड़ जाती है।'],
    ['Both faces of a mirror work. Asha’s beam arrives from the right and is sent upwards.', 'शीशे के दोनों तरफ़ काम होता है। आशा की रोशनी दाईं तरफ़ से आकर ऊपर चली जाती है।'],
    ['A plain tile does not bend anything, so light passes straight. Two beams can cross each other, no problem.', 'सादी टाइल कुछ नहीं मोड़ती, रोशनी सीधी निकल जाती है। दो रोशनियाँ आपस में कट भी सकती हैं।'],
  ],
  turn: [
    ['Your turn now. You have to push the extra tile into the floor, and this time it has a mirror.', 'अब आपकी बारी। हाथ वाली टाइल को फ़र्श में धकेलना ही होता है, और इस बार उस पर शीशा है।'],
    ['If you like, turn it first with the Flip button. The mirror then leans the other way.', 'चाहें तो पहले पलटें दबाकर उसे घुमा लीजिए। तब शीशा दूसरी तरफ़ झुक जाता है।'],
    ['Tap a gold arrow to test it. You can see where the light would go, and here you would get two points.', 'किसी सुनहरे तीर को दबाकर आज़माइए। दिख जाता है कि रोशनी कहाँ जाएगी, यहाँ आपको दो अंक मिलेंगे।'],
    ['Now press Push. The tile slides in, the whole line shifts one place, and the last tile falls out.', 'अब धकेलो दबाइए। टाइल अंदर जाती है, पूरी लाइन एक जगह खिसकती है, और आख़िरी टाइल बाहर गिरती है।'],
    ['That fallen tile becomes the next extra one, and Asha must push it in.', 'जो टाइल बाहर गिरी, वही अब हाथ की टाइल है, और उसे आशा को धकेलना है।'],
  ],
  end: [
    ['When does it end? A round means one push each, and there are eight rounds. This is the final one.', 'गेम कब ख़त्म? एक राउंड में सबका एक-एक धक्का, और कुल आठ राउंड। यह आख़िरी राउंड है।'],
    ['Asha makes the last push, giving you two and her one. You end with more points, so you win!', 'आख़िरी धक्का आशा का, आपको दो अंक मिले और उन्हें एक। आपके अंक ज़्यादा रहे, आप जीत गए!'],
  ],
  every: [
    ['Now how points pile up. It is Asha’s turn, and your beam is already resting on the two.', 'अब अंक कैसे जुड़ते हैं। बारी आशा की है, और आपकी रोशनी पहले से दो वाले चित्र पर है।'],
    ['Asha pushes this line up and her beam reaches the one. Yours is still on the two, so you score again!', 'आशा यह लाइन ऊपर धकेलती हैं और उनकी रोशनी एक पर पहुँचती है। आपकी अब भी दो पर है, फिर अंक मिले!'],
    ['You push a plain tile into a line with no mirrors. No beam changes, so you get two again and Asha one.', 'आप सादी टाइल बिना शीशे वाली लाइन में धकेलते हैं। कुछ नहीं बदलता, तो फिर आपको दो, आशा को एक।'],
    ['So the trick is to reach a picture and stay there, because every push counts all the beams.', 'तो असली बात यह है कि किसी चित्र पर पहुँचिए और टिके रहिए, क्योंकि हर धक्के पर सबकी रोशनी गिनी जाती है।'],
  ],
  many: [
    ['What is the most you can get? Your beam bends twice and hits the three. No single push gives more.', 'ज़्यादा से ज़्यादा कितने? आपकी रोशनी दो बार मुड़कर तीन पर पहुँची। एक धक्के से इससे ज़्यादा नहीं मिलता।'],
    ['One picture holds only one beam. You have taken the three, so Asha cannot use it right now.', 'एक चित्र पर एक ही रोशनी रुक सकती है। तीन वाला आपके पास है, तो अभी आशा को नहीं मिल सकता।'],
    ['Now Asha moves your mirror away, and your beam stops between two pictures. That gives you nothing.', 'अब आशा आपका शीशा हटा देती हैं, और रोशनी दो चित्रों के बीच जा गिरती है। अंक शून्य।'],
    ['Your beam can also hit Asha’s lamp. Then hers hits yours, and neither of you gets a point.', 'रोशनी आशा के दीये पर भी जा सकती है। तब उनकी आपके दीये पर, और दोनों को कुछ नहीं।'],
  ],
  lost: [
    ['You can lose your picture too. Right now this mirror is keeping your beam on the two.', 'आपका चित्र छिन भी सकता है। अभी इसी शीशे की वजह से आपकी रोशनी दो पर टिकी है।'],
    ['Asha pushes this line down. The mirror moves, your beam runs straight, and it now gives you nothing.', 'आशा यह लाइन नीचे धकेलती है। शीशा हट गया, रोशनी सीधी निकल गई, अब कुछ नहीं मिल रहा।'],
    ['But what you already earned stays yours. Your score never goes down.', 'पर जो अंक आप कमा चुके, वे आपके ही हैं। अंक कभी घटते नहीं।'],
    ['You can do the same to her. Push her mirror away, and her beam earns nothing either.', 'आप भी उनके साथ यही कर सकते हैं। उनका शीशा हटाइए, तो उनकी रोशनी भी कुछ नहीं कमाएगी।'],
  ],
  choice: [
    ['Choose wisely. It is your turn. You may test every arrow, because nothing is played until you push.', 'सोचकर चुनिए। आपकी बारी है। हर तीर आज़मा सकते हैं, क्योंकि धकेलने तक कुछ नहीं बदलता।'],
    ['This arrow gets you one point, but hands Asha three. She gains more than you, so avoid it.', 'इस तीर से आपको एक अंक, पर आशा को तीन। फ़ायदा उनका ज़्यादा है, तो इसे रहने दीजिए।'],
    ['This one gets you one point and gives Asha nothing. That is far better!', 'इससे आपको एक अंक और आशा को कुछ नहीं। यह कहीं अच्छा है!'],
    ['Also check the tile that will fall out up there, because Asha gets it for her turn.', 'ऊपर से जो टाइल गिरेगी, उसे भी देखिए, क्योंकि वही आशा के हाथ में जाएगी।'],
    ['Happy with it? Then press Push, and you get one point.', 'तय कर लिया? तो धकेलो दबाइए, और आपको एक अंक।'],
  ],
  tie: [
    ['What if it is level? The game has ended, and you and Asha both have twelve, ahead of everyone.', 'बराबरी हो जाए तो? गेम ख़त्म हुआ, और आप और आशा दोनों के बारह अंक हैं, सबसे ऊपर।'],
    ['You share first place, so you are both winners. Ravi comes third.', 'पहला स्थान आप दोनों का, और दोनों विजेता। रवि तीसरे नंबर पर।'],
  ],
  back: [
    ['One push is not allowed. Watch: Asha has just pushed this line upwards.', 'एक धक्का मना है। देखिए, आशा ने अभी यह लाइन ऊपर धकेली है।'],
    ['So the arrow at the opposite end is shut, because pushing there would simply undo her move.', 'इसलिए सामने वाले सिरे का तीर बंद है, वरना वहाँ से धकेलकर उनकी चाल उलट जाती।'],
    ['Every other arrow is free to use, even the same one Asha used.', 'बाक़ी सारे तीर खुले हैं, वह भी जिससे आशा ने धकेला था।'],
    ['Now you push this line. So the other end of yours closes, and the one shut before opens again.', 'अब आप यह लाइन धकेलते हैं। तो आपकी लाइन का दूसरा सिरा बंद हुआ, और पहले वाला तीर खुल गया।'],
  ],
  plain: [
    ['Sometimes the extra tile is plain. It has no mirror, so there is nothing to flip.', 'कभी हाथ की टाइल सादी होती है। इसमें शीशा नहीं, तो पलटने को कुछ नहीं।'],
    ['You still have to push it. The line shifts up, and a mirror slides into your beam, giving you three points!', 'फिर भी धकेलना पड़ेगा। लाइन ऊपर खिसकी और एक शीशा आपकी रोशनी के रास्ते में आ गया, तीन अंक!'],
  ],
  time: [
    ['There may be a clock. Then each turn gets fifteen, thirty or forty five seconds, as the host decides.', 'घड़ी भी हो सकती है। तब हर बारी में पंद्रह, तीस या पैंतालीस सेकंड, जो होस्ट चुने।'],
    ['If you run out of time, the game pushes for you, and it tries to find a good move.', 'समय निकल जाए तो गेम आपकी तरफ़ से धकेल देता है, और अच्छी चाल ढूँढने की कोशिश करता है।'],
    ['Miss two turns in a row, and you get only eight seconds per turn until you play yourself.', 'लगातार दो बारी चूकीं, तो हर बारी में बस आठ सेकंड, जब तक आप ख़ुद न खेलें।'],
  ],
  leave: [
    ['What if someone leaves? Ravi’s beam is on the three, earning him three after every push.', 'कोई चला जाए तो? रवि की रोशनी तीन पर है, और हर धक्के के बाद उन्हें तीन अंक मिल रहे हैं।'],
    ['Then Ravi quits. His lamp keeps glowing, but it earns no more points.', 'फिर रवि गेम छोड़ देते हैं। उनका दीया जलता रहता है, पर अब अंक नहीं कमाता।'],
    ['You push and get two, while Ravi gets nothing. He has no more turns, so each round is shorter.', 'आप धकेलकर दो अंक पाते हैं, रवि को कुछ नहीं। उनकी बारी नहीं आती, तो राउंड छोटा हो जाता है।'],
    ['Ravi still has the highest score, but since he left he is placed last, and you win.', 'अंक सबसे ज़्यादा रवि के ही हैं, पर वे चले गए, इसलिए आख़िरी नंबर पर, और जीत आपकी।'],
    ['If Asha also leaves, you win straight away. But if the host removes her, the game stops with no winner.', 'आशा भी छोड़ दें तो आप फ़ौरन जीत जाते हैं। पर होस्ट उन्हें निकाले, तो गेम रुकता है, कोई नहीं जीतता।'],
  ],
  players: [
    ['The real floor is bigger, seven by seven, with ten pictures. At the start no beam is on any picture.', 'असली फ़र्श बड़ा है, सात गुणा सात टाइलें और दस चित्र। शुरू में कोई रोशनी किसी चित्र पर नहीं होती।'],
    ['When two play, one lamp is on the left side and one on the right.', 'दो खिलाड़ी हों, तो एक दीया बाईं तरफ़ और एक दाईं तरफ़।'],
    ['A third player gets a lamp at the top, a fourth at the bottom. More players means more pushes.', 'तीसरे खिलाड़ी का दीया ऊपर, चौथे का नीचे। जितने ज़्यादा खिलाड़ी, उतने ज़्यादा धक्के।'],
    ['For the very first game, luck picks who begins. Later, whoever finished last starts the next one.', 'सबसे पहले गेम की शुरुआत क़िस्मत से तय होती है। फिर पिछली बार जो सबसे पीछे रहा, वही शुरू करता है।'],
  ],
  settings: [
    ['The host can choose six, eight or ten rounds. Ten rounds makes a longer game.', 'होस्ट छह, आठ या दस राउंड रख सकता है। दस राउंड में गेम लंबा चलता है।'],
    ['With fewer mirrors, the beams mostly travel straight.', 'शीशे कम रखें, तो रोशनी ज़्यादातर सीधी ही चलती है।'],
    ['With more mirrors, beams zigzag a lot. Look, here Asha’s beam bends nineteen times!', 'शीशे ज़्यादा हों, तो रोशनी बार-बार मुड़ती है। देखिए, यहाँ आशा की रोशनी उन्नीस बार मुड़ती है!'],
  ],
};
export default talk;
