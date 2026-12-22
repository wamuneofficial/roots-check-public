'use strict';
// ================= БИОГРАФИИ ЖИТЕЛЕЙ =================
// Блок: @имя [b=края] [r=роли] [часть:последствие]; дальше шесть строк: русский и английский текст трёх частей.
// Вставки: {a}, {b} имена котов, {t} другое поселение, {y} число от 5 до 9. Перевод лежит рядом, в en.js не нужен.
const LIFE_SRC = String.raw`
@bell 3:word
Я был звонарём в посёлке {t}. Теперь там другой звонарь.
I used to ring the bell in {t}. They have another ringer now.
Однажды ночью я увидел железные ряды и решил, что это туман. Звонить начал, когда они стояли у колодца.
One night I saw iron ranks and decided it was fog. I started ringing when they were already at the well.
Двенадцать котов. Помню, где каждый спал. Если будешь там, скажи, что я каждую полночь встаю и слушаю.
Twelve cats. I remember where each of them slept. If you pass by, tell them I still get up every midnight and listen.
@falsemap 3:cache
Рисовал карты на продажу. Неплохо рисовал, между прочим.
I drew maps for sale. Drew them rather well, by the way.
Дороги, которых не видел, я придумывал. Кто проверит? Пока {a} не ушёл по моей карте к перевалу, которого нет.
Roads I had not seen, I made up. Who would check? Then {a} followed my map to a pass that does not exist.
С тех пор рисую только то, что обошёл сам. Вот одно место, настоящее. Там лежит то, что {a} не донёс.
Now I draw only what I have walked myself. Here is one place, a real one. What {a} never carried home lies there.
@oneboat 2:word
Мой брат {a} живёт в посёлке {t}. Мы не разговариваем.
My brother {a} lives in {t}. We do not speak.
Поссорились из-за лодки. Отец оставил одну на двоих. Я распилил её пополам, чтобы было честно.
We fell out over a boat. Father left one for the two of us. I sawed it in half, to be fair.
Половина лодки до сих пор стоит у меня вместо скамьи. Сидеть на ней неудобно. Наверное, ему на своей тоже.
My half still stands here as a bench. It is uncomfortable to sit on. I suppose his is too.
@lastseed 3:give=s_wheat*8
В мешочке на шее у меня зерно. Не еда. Не спрашивай, сколько стоит.
There is grain in the pouch on my neck. It is not food. Do not ask the price.
Такую пшеницу сеяли только у нас. Село сгорело, семена остались: я проспал пожар в амбаре, на мешках.
Only our village grew this wheat. The village burned, the seed survived: I slept through the fire in the barn, on the sacks.
Одному мне её не сберечь. Возьми горсть и посей. Если взойдёт хоть у кого-то, значит, село ещё есть.
I cannot keep it going alone. Take a handful and sow it. If it comes up for anyone, the village still exists.
@squire 3:give=seal*1
Дед мой носил щит за рыцарем ордена. Все это знают, а чем кончилось, не спрашивают.
My grandfather carried a shield for a knight of the order. Everyone knows that, and nobody asks how it ended.
Утром перед спуском он сказал, что забыл точило, и пошёл назад. Больше его в ордене не видели.
On the morning of the descent he said he had forgotten the whetstone and went back. The order never saw him again.
Он держал эту печать под половицей до смерти. Мне стыдно за него, и я живу потому, что он ушёл. Забери её.
He kept this seal under a floorboard until he died. I am ashamed of him, and I am alive because he left. Take it.
@fatherdebt 2:ask=jewel*1>rep=10
Я здесь отрабатываю. Долг не мой, отцовский.
I am working something off here. The debt is not mine, it is my father's.
Он проиграл в кости то, чего у нас не было. Осталось совсем немного: заимодавец согласен на одно украшение.
He lost at dice what we never owned. Very little is left: the lender will settle for one piece of jewellery.
Когда закрою счёт, первым делом высплюсь. Потом, наверное, скучать буду. Привык вставать ради чего-то.
When the account is closed, I will sleep first. Then I will probably miss it. I am used to getting up for a reason.
@leftpaw 3:skill=craft*60
Гвозди видел в воротах? Кривые, влево. Это мои.
Seen the nails in the gate? Crooked, leaning left. Those are mine.
Я левша. Мастер {a} привязывал мне левую лапу к поясу, чтобы ковал как все. Два года ковал плохо.
I am left-pawed. Master {a} tied my left paw to my belt so that I would forge like everyone else. I forged badly for two years.
Потом он обжёгся, и работать пришлось мне, без привязи. Он долго смотрел на подкову. Сказал: «Покажи ещё раз». И тебе покажу.
Then he burned himself and I had to work untied. He looked at the horseshoe for a long time and said: "Show me again." I will show you too.
@notaste 2:ask=spice*2>give=feast*2
Готовлю я хорошо. Говорят. Сам не знаю.
I cook well. So they say. I would not know.
После болотной лихорадки не чую ни вкуса, ни запаха. Солю по памяти. Может, от крепких пряностей хоть что-то вернётся.
Since the marsh fever I cannot taste or smell. I salt from memory. Perhaps strong spices would bring something back.
Однажды мне приснился запах дыма от маминого пирога. Проснулся и весь день никому не говорил, чтобы не выветрился.
Once I dreamed the smell of smoke from my mother's pie. I woke up and told nobody all day, so that it would not fade.
@unsent 3:word
Ты ведь ходишь по дорогам? Хорошо. Нет, ничего. Потом.
You travel the roads, don't you? Good. No, nothing. Later.
Я каждую зиму пишу одно и то же письмо в посёлок {t}. И каждую весну растапливаю им печь.
Every winter I write the same letter to {t}. And every spring I light the stove with it.
Там живёт {a}. Мы собирались уйти вместе, а я не вышел к мосту. Просто скажи, что я жив и что мост помню.
{a} lives there. We were going to leave together, and I never came to the bridge. Just say that I am alive and remember the bridge.
@wellsong 3:root
Колодцы рою. Рыл. Теперь только чиню крышки.
I dig wells. I did. Now I only mend the lids.
На одиннадцатом локте из земли потянуло теплом, и кто-то пел. Без слов, одной нотой. Я поднялся и засыпал.
Eleven cubits down, warmth came out of the earth, and someone was singing. No words, one note. I climbed out and filled it in.
Потом понял: это корень гудел, как струна. Они тянутся к воде. Покажу, где такой узел стоит. Сам я туда не вернусь.
Later I understood: it was a root humming like a string. They reach for water. I will show you where such a node stands. I am not going back myself.
@breadthief 3:rep=8
На ухе у меня метка. Не спрашиваешь? Спасибо.
There is a notch in my ear. You are not asking? Thank you.
Украл хлеб. Не для себя, но это никого не интересовало. В посёлке {t} за это режут ухо.
I stole bread. Not for myself, but nobody cared. In {t} they cut your ear for that.
Теперь я пеку на продажу и каждый вечер оставляю один каравай на подоконнике. К утру его нет. Я не слежу, кто берёт.
Now I bake for a living and leave one loaf on the sill every evening. By morning it is gone. I do not watch who takes it.
@deafbard 3:san=20
Говори громче. Или лучше медленнее, я по усам читаю.
Speak louder. Better yet, slower, I read whiskers.
Я играл на трёхструнке, пока не оглох. Взрыв в карьере. Сидел в первом ряду, как всегда.
I played the three-string until I went deaf. A blast in the quarry. I was in the front row, as usual.
Играю и теперь. Кладу подбородок на гриф и слышу костью. Хочешь, сыграю? Скажешь потом, не вру ли.
I still play. I rest my chin on the neck and hear it through the bone. Shall I? You can tell me afterwards if it is out of tune.
@foundling 2:ask=honey*2>give=clothes*1
Меня нашли в обозе, между мешками с солью. Так и записали: груз, одна штука.
They found me in a wagon train between sacks of salt. That is how they wrote it down: cargo, one piece.
Каждый возчик считал меня чужим и каждый кормил. Возчики сладкое любили, вот и я не отвык.
Every driver thought I belonged to another, and every one of them fed me. Drivers had a sweet tooth, and so do I.
Я потом искал, кто меня туда положил. Нашёл накладную. Там написано: «Хрупкое. Не бросать». Почерк красивый.
Later I looked for whoever had put me there. I found the waybill. It says: "Fragile. Do not drop." The handwriting is lovely.
@borrowedname 3:cache
Зовут меня, как зовут. Привык уже.
My name is what it is. I am used to it by now.
Настоящий кот с этим именем умер у меня на лапах, в пути. Его ждала работа и крыша. Меня нигде не ждали.
The real cat of this name died in my arms on the road. A job and a roof were waiting for him. Nobody was waiting for me.
Я живу за него как могу аккуратно. Не пью, долгов не делаю. Его вещи я закопал. Если найдёшь, пусть послужат.
I live his life as carefully as I can. I do not drink, I owe nothing. I buried his things. If you find them, let them be of use.
@dicehouse 3:gold=25
Вон тот дом, с синей дверью. Красивый? Я его проиграл.
That house over there, with the blue door. Nice? I lost it.
Выпала двойка, потом ещё двойка. {a} даже извинился. Живёт там теперь, и дверь каждую весну подкрашивает.
I rolled a two, then another two. {a} even apologised. Lives there now and repaints the door every spring.
Мы дружим, представь. Захожу в гости в собственный дом. Он в тот вечер вернул мне треть, а я всё не трачу. Возьми, мне от неё не по себе.
We are friends, imagine that. I visit my own house as a guest. He gave a third back that evening and I still have not spent it. Take it, it makes me uneasy.
@sleepwalk 3:root
Если увидишь меня ночью за оградой, не буди. Просто разверни.
If you see me outside the fence at night, do not wake me. Just turn me round.
Я хожу во сне. Всегда в одну сторону. Привязывался верёвкой, узел развязываю, не просыпаясь.
I walk in my sleep. Always in the same direction. I tied myself with rope; I undo the knot without waking.
Однажды я проследил по своим следам, куда иду. Там корневой узел. Стоит и ждёт. Отмечу тебе, может, перестану ходить.
Once I followed my own tracks to see where I go. There is a root node there. It stands and waits. I will mark it for you, maybe then I will stop.
@bigfish 2:ask=f_pike*1>give=rod2*1
Рыба была вот такая. Нет, не смейся. Вот такая.
The fish was this big. No, do not laugh. This big.
Она утащила удочку, шапку и мой сапог. {a} видел. Правда, {a} всем говорит, что сапог я утопил сам. Принеси хоть щуку, пусть замолчит.
It took my rod, my hat and my boot. {a} saw it. True, {a} tells everyone I dropped the boot myself. Bring me a pike at least, that would shut {a} up.
Сапог я потом нашёл. В другой рыбе. Маленькой. Никому не рассказывай, вся история от этого портится.
I found the boot later. In another fish. A small one. Tell nobody, it ruins the whole story.
@twobowls 3:give=am_calm*1
Садись, если хочешь. Нет, не на то место.
Sit down if you like. No, not in that seat.
Я ставлю две миски. {a} умер {y} зим назад, а привычка осталась. Соседи сначала жалели, потом перестали замечать.
I set two bowls. {a} died {y} winters ago, but the habit stayed. The neighbors pitied me at first, then stopped noticing.
Сегодня поставил три. Не знаю, зачем. Вот, это носил {a}. Лежит без дела, а тебе в темноте пригодится.
Today I set three. I do not know why. Here, {a} wore this. It lies idle, and you will need it in the dark.
@exbandit 3:cache
Руки у меня хорошие, для работы. Раньше для другого были хороши.
My paws are good for work. They used to be good for something else.
Мы сидели у дороги и брали с каждого обоза понемногу. Понемногу не бывает. Однажды взяли всё, вместе с возчиком.
We sat by the road and took a little from every wagon. There is no such thing as a little. One day we took everything, driver included.
Я ушёл ночью и доли не взял. Она там и лежит. Мне нельзя, а тебе можно: ты у того возчика ничего не отнимал.
I left at night and did not take my share. It is still there. I must not touch it, but you may: you took nothing from that driver.
@cryknight 3:rp=16
Ты с рыцарями дрался? Близко? Они ведь пахнут, как лес после дождя.
Have you fought the knights? Up close? They smell like a forest after rain, you know.
Котёнком я столкнулся с одним у ручья. Он присел и смотрел на своё отражение. Долго. Меня не тронул.
As a kitten I ran into one by a stream. It crouched and looked at its reflection. For a long time. It did not touch me.
Из щели забрала капала вода. Все говорят, роса. Я это место потом измерил, записал, зарисовал. Прочти, вдруг тебе скажет больше.
Water was dripping from the visor. Everyone says it was dew. I measured the spot later, wrote it all down, drew it. Read it, maybe it will tell you more.
@taxbook 3:rep=10
Я собирал налоги. Вот и вся моя тайна, можешь перестать улыбаться.
I collected taxes. That is my whole secret, you can stop smiling.
В голодный год мне велели взять семенное зерно. Я пришёл, увидел котят и сказал, что книга сгорела.
In the hungry year they ordered me to take the seed grain. I came, saw the kittens and said that the book had burned.
Книга, конечно, была цела. Я сжёг её вечером, чтобы не врать. Здесь это помнят. Скажу за тебя слово, меня послушают.
The book was fine, of course. I burned it that evening so as not to be a liar. They remember it here. I will put in a word for you, they listen to me.
@wrongherb 2:ask=h_swamp*3>give=p_anti*2
Травы я больше не раздаю. Только продаю, и только с ярлыком.
I do not give herbs away any more. I only sell them, and only with a label.
Дал {a} не тот корень. Похожие, их и сейчас путают. {a} выжил, а я три месяца не спал. Мне бы болотного глаза, для чистого опыта.
I gave {a} the wrong root. They look alike, people still mix them up. {a} lived, and I did not sleep for three months. I need marsh eye, for a clean test.
Теперь на каждом пучке два ярлыка: что это и что это не. {a} подарил мне пёрышко для надписей. Представляешь? Он мне подарил.
Now every bunch has two labels: what it is and what it is not. {a} gave me a quill for writing them. Can you imagine? A gift, from {a} to me.
@doorpainter
Двери красишь? Нет? Жаль. Поговорить не с кем.
Do you paint doors? No? A pity. There is nobody to talk to.
Я крашу двери в разных посёлках. У каждой двери внизу, у самого порога, рисую мышь. Маленькую. Никто не замечает.
I paint doors in different settlements. At the bottom of each, right at the threshold, I draw a mouse. A small one. Nobody notices.
Один котёнок заметил. Теперь он ходит по посёлку и здоровается с дверями. Лучшей платы мне не давали.
One kitten did. Now he walks round the settlement and greets the doors. I have never been paid better.
@beesknow 3:give=honey*5
Тише ходи. Пчёлы сегодня не в духе.
Walk softly. The bees are in a mood today.
Перед тем как посёлок {t} разорили, мой рой снялся и ушёл за сутки. Пчёлы не любят дрожь в земле.
Before {t} was sacked, my swarm took off a day ahead. Bees do not like it when the ground trembles.
С тех пор я слушаю ульи, а не стражу. Если загудят низко, собирай мешок. Держи мёд, с этого лета, спокойного.
Since then I listen to the hives, not to the guards. If they hum low, pack your bag. Take some honey, from this summer, a calm one.
@beacon 3:town
Я держал сигнальный огонь на холме. Один. {y} зим.
I kept the signal fire on the hill. Alone. {y} winters.
Мне никто не отвечал. На соседнем холме должен был гореть второй огонь, а я его ни разу не видел. Но дрова клал.
Nobody ever answered. A second fire should have burned on the next hill, and I never once saw it. I kept adding wood.
Потом дошёл туда. Там всё было готово: дрова, огниво, лавка. И записка: «Не вижу первого огня». Дорогу отмечу, посёлок тот живой.
Then I walked there. Everything was ready: wood, flint, a bench. And a note: "I cannot see the first fire." I will mark the way, that settlement is alive.
@oldtongue 3:rp=18
Ты говоришь быстро. Молодые все говорят быстро.
You talk fast. All the young ones do.
Я знаю язык ордена. Меня учил {a}, а его учила скука: в монастыре больше нечего было читать.
I know the tongue of the order. {a} taught me, and boredom taught {a}: there was nothing else to read in the monastery.
На их латах не молитвы, как все думают. Там имена тех, кто должен был их ждать. Перепишу для тебя, как читать.
Those are not prayers on their armor, as everyone thinks. They are the names of those who were to wait for them. I will write down how to read it.
@midwife 3:rep=8
Половину посёлка я держал в лапах мокрыми. Они об этом забывают, когда важничают.
Half this settlement I have held in my paws while still wet. They forget that when they put on airs.
Принял шестьдесят четыре котёнка. Записываю всех узелками на шнурке. Один узелок развязал. Потом завязал обратно.
I have delivered sixty-four kittens. I keep them as knots on a cord. I untied one knot. Then I tied it again.
Тот, шестьдесят пятый, не дышал. Я дышал за него до утра. Он теперь выше меня и ворует яблоки. Скажу ему, чтоб тебя не трогал.
The sixty-fifth was not breathing. I breathed for him until dawn. He is taller than me now and steals apples. I will tell him to leave you alone.
@digger
Моя работа тихая. Все о ней молчат, и я молчу.
Mine is a quiet job. Everyone keeps silent about it, and so do I.
Могилы копаю. Глубже, чем велят: корни достают. Один раз утром земля была вскопана изнутри.
I dig graves. Deeper than they ask: the roots reach. One morning the earth had been dug from the inside.
Я никому не сказал, а сам закопал снова и сидел там три ночи с лампой. Ты первый, кто узнал. Стало легче, странно.
I told nobody. I filled it in and sat there three nights with a lamp. You are the first to know. It feels lighter, strangely.
@lostletter 3:word
Был почтальоном. Не весь век, один год.
I was a postman. Not all my life, just one year.
Потерял письмо. Одно из четырёхсот. Мокрая сумка, дырка в углу. В посёлок {t}, адрес помню, имя помню: {a}.
I lost a letter. One out of four hundred. A wet bag, a hole in the corner. It was for {t}, I remember the address and the name: {a}.
Мне надо было сказать, а я записал «не застал дома». Скажи ты. Пусть хоть знает, что ему писали.
I should have said so, but I wrote "not at home". You tell them. Let {a} at least know that someone wrote.
@shepherd 2:ask=rope*2>skill=survival*70
Стадо у меня было. Двести голов. Каждую по голосу знал.
I had a flock. Two hundred head. I knew each by its voice.
В метель они пошли за вожаком в овраг. Я держал последнего за шерсть, пока верёвка не лопнула. Хорошую верёвку теперь ношу всегда, а эта стёрлась.
In a blizzard they followed the leader into a ravine. I held the last one until the rope snapped. I always carry good rope now, and this one is worn out.
Вожак выбрался сам, весной. Пришёл и встал у двери. Мы так и живём вдвоём. Сердиться на него я не умею.
The leader got out on his own, in spring. Came and stood at the door. The two of us have lived together since. I cannot be angry with him.
@silentrole 3:san=15
Видел когда-нибудь театр? Настоящий, с занавеской?
Have you ever seen a theatre? A real one, with a curtain?
Я играл Безмолвного. Лучшая роль: слов нет, все боятся. Однажды зал замолчал и не захлопал. Просто сидели.
I played the Silent One. The best part: no lines, everyone is afraid. Once the audience went quiet and did not clap. They just sat there.
Я снял маску, а они всё смотрели мне за спину. Больше я его не играю. Зато комедию помню, хочешь кусочек?
I took off the mask, and they kept looking behind me. I do not play him any more. But I still know a comedy, want a bit of it?
@bridgerope 3:skill=build*70
Мост на дороге видел? Не наступай на третью доску.
Seen the bridge on the road? Do not step on the third plank.
Я вил для него канаты. Хозяин велел сэкономить на пеньке, я послушал. Мост держался ровно до свадьбы.
I made the ropes for it. The owner told me to save on hemp, and I obeyed. The bridge held right up to the wedding day.
Никто не погиб, только невеста вымокла и ушла к другому. Счастлива, говорят. А я с тех пор считаю каждую прядь. Научу считать и тебя.
Nobody died, but the bride got soaked and married someone else. Happy, they say. Since then I count every strand. I will teach you to count too.
@stonesgame 2:word
Подожди. Думаю над ходом. Осталось четыре месяца.
Wait. I am thinking over a move. Four months left.
Играю в камешки по почте с котом из посёлка {t}. Один ход, одно письмо. Начали {y} зим назад.
I play stones by post with a cat from {t}. One move, one letter. We began {y} winters ago.
Он мог выиграть три года назад и нарочно пошёл плохо. Я понял это только сейчас. Не хочет, чтобы письма кончились.
He could have won three years ago and made a bad move on purpose. I have only just realised. He does not want the letters to end.
@wallrunner r=guard,hire,folk,trader 3:skill=combat*60
Нет, я не герой. Кто тебе сказал? Он ошибся.
No, I am no hero. Who told you that? They were wrong.
В налёт я бросил копьё и побежал. Бежал так быстро, что оказался у задних ворот раньше врагов. И закрыл их. Чтобы самому не видеть.
In the raid I dropped my spear and ran. I ran so fast that I reached the back gate before the enemy. And shut it. So as not to see.
Мне дали медаль. Она лежит под матрасом и давит. С тех пор учусь стоять. Могу и тебе показать, как стоять.
They gave me a medal. It lies under my mattress and digs in. Since then I have been learning to stand. I can show you how to stand too.
@threelies
Мой отец был капитаном. Море, паруса, всё такое.
My father was a captain. The sea, sails, all that.
Мой отец был кузнецом. Я говорил, капитаном? Ну, он ковал якоря. Почти то же самое.
My father was a smith. Did I say captain? Well, he forged anchors. Nearly the same thing.
Не было у меня отца. Я каждому рассказываю нового. Тебе больше не буду, ты слушал все три раза и не поправил.
I had no father. I tell everyone about a different one. I will not do it with you any more: you listened all three times and never corrected me.
@spoons 2:ask=copper*2>gold=30
Ложку не потерял? Проверь. Я не намекаю.
Have you lost a spoon? Check. I am not hinting at anything.
Собираю ложки. По одной из каждого дома, где меня накормили. Все отданы добровольно. Почти. Не хватает медной, хочу отлить сам.
I collect spoons. One from every house that fed me. All given freely. Nearly all. I lack a copper one, I want to cast it myself.
Сорок семь ложек. Когда плохо, раскладываю их на столе и вспоминаю сорок семь ужинов. Голодным себя не чувствую.
Forty-seven spoons. When things are bad I lay them on the table and remember forty-seven suppers. I never feel hungry then.
@twohundred r=folk,elder,hire,hermit 3:rp=14
Мне двести лет. Можешь не верить, я привык.
I am two hundred years old. You need not believe me, I am used to it.
Я помню орден живым. Они пили у нас воду и шутили. Самый весёлый забыл рукавицу, обещал вернуться за ней.
I remember the order alive. They drank our water and joked. The merriest one left a gauntlet and promised to come back for it.
Недавно он вернулся. Постоял у колодца, взял рукавицу с крюка и ушёл. Я потому и не сплю: помню, где висела.
He came back not long ago. Stood by the well, took the gauntlet off its hook and left. That is why I do not sleep: I remember where it hung.
@wings 3:give=blueprint*1
Крыльев тут не видел? Больших, из холста. Одно могло улететь на север.
Seen any wings around here? Big ones, canvas. One of them may have flown north.
Я прыгал с амбара. Первые три раза вниз, четвёртый немного вперёд. {a} до сих пор спорит, что это тоже вниз.
I jumped off the barn. The first three times, down; the fourth, slightly forward. {a} still argues that this is also down.
Пятого раза не было: колено. Чертежи отдаю тебе. У меня в них всё сошлось, кроме меня.
There was no fifth: my knee. I am giving you the drawings. Everything in them added up except me.
@sawdust 2:ask=flour*4>rep=9
Хлеб у меня хороший. Чистый. Запомни это слово: чистый.
My bread is good. Clean. Remember that word: clean.
В осаду я пёк из опилок пополам с мукой и всем говорил, что мука такая. Все ели и хвалили. Мне сейчас бы муки, раздать её просто так.
During the siege I baked half sawdust, half flour, and told everyone the flour was like that. They ate and praised it. I would like some flour now, just to give away.
Они знали. Все до одного. Сказали мне через год. А хвалили, чтобы я не перестал печь.
They knew. Every one of them. They told me a year later. They praised it so that I would not stop baking.
@frostfoot b=2 3:give=furcoat*1
Сколько у меня пальцев? Правильно, семь. Остальные забрала вьюга.
How many toes do I have? Right, seven. The blizzard took the rest.
Мы шли за {a} по следу. След кончился посреди поля, ровно, как отрезали. Все повернули, а я ждал до утра.
We were following the tracks of {a}. They ended in the middle of a field, cut clean. Everyone turned back, and I waited till morning.
{a} вышел на рассвете с другой стороны, будто и не уходил, и спросил, чего я стою. Тулуп был на нём. Чужой, не наш. Носи, я не могу.
{a} came out at dawn from the other side, as if nothing had happened, and asked why I was standing there. Wearing this coat. Not ours. You wear it, I cannot.
@icewell b=2 3:rp=12
Лёд читать умеешь? Каждый слой как год. Вот этот, грязный, при моём деде.
Can you read ice? Each layer is a year. This dirty one is from my grandfather's time.
Я спускаюсь в прорубь на верёвке и смотрю слои. На самом дне лёд тёплый. Не должен быть тёплый.
I go down the ice hole on a rope and look at the layers. At the very bottom the ice is warm. It should not be warm.
С каждым годом тёплый слой толще на волос. Я всё записал. Старейшина сказал не пугать народ. Тебя вроде не напугаешь.
Every year the warm layer is thicker by a hair. I wrote it all down. The elder told me not to scare the folk. You do not seem easily scared.
@dogsled b=2 2:ask=meat*4>town
У меня были нарты и шесть упряжных. Быстрее никто не ходил.
I had a sled and a team of six. Nobody went faster.
На спор повёз груз через трещины. Доехал. Приехало трое. Кормлю теперь чужих собак у околицы, мясо кончается.
On a bet I took a load across the crevasses. I made it. Three of the team did. Now I feed stray dogs at the edge of the village, and I am short of meat.
Спорил я с {a}. Он заплатил и больше не спорит ни с кем. Мы молчим об этом вместе, так легче.
The bet was with {a}. He paid and has never bet with anyone since. We keep quiet about it together, it is easier that way.
@auroraname b=2 3:san=20
Имя мне дало сияние. Мать так говорит.
The aurora gave me my name. So my mother says.
В ночь, когда я родился, оно горело красным. Старики сказали: к большой дороге. Я ни разу не уходил дальше ледника.
On the night I was born it burned red. The old ones said: a long road ahead. I have never been further than the glacier.
Недавно понял. Дорога приходит сама: ты вот пришёл, и до тебя шли. Посиди, скоро начнётся. Молча смотреть полезно.
I understood it lately. The road comes to me: you came, and others before you. Sit down, it will start soon. Watching in silence is good for you.
@sealhunter b=2 3:cache
На льду я не охочусь. Только на берегу. Да, я знаю, что на льду лучше.
I do not hunt on the ice. Only on the shore. Yes, I know the ice is better.
Льдину оторвало, и я плыл на ней девять дней. На третий разговаривал с шапкой. На шестой она стала отвечать.
A floe broke off and I drifted on it for nine days. On the third I talked to my hat. On the sixth it began to answer.
Она говорила дельные вещи, между прочим. Велела закопать лишнее и идти налегке. Я закопал и дошёл. Там оно и лежит.
It talked sense, by the way. It told me to bury the extra weight and travel light. I did, and I made it. It is all still there.
@saltscales b=3 3:skill=trade*70
Видишь весы? Отцовские. Врут на полщепоти. В чью пользу, не скажу.
See the scales? My father's. They lie by half a pinch. In whose favor, I will not say.
Отец всю жизнь обвешивал купцов и всю жизнь ждал, что придут. Пришёл один, старый. Поставил на весы монету и ушёл.
Father short-weighed merchants all his life and spent it waiting for them to come. One came, an old one. Put a coin on the scales and left.
Монета весила ровно столько, сколько надо. Значит, врали не весы, а гири. Он знал и дал отцу сохранить лицо. Вот это торговля.
The coin weighed exactly what it should. So it was the weights that lied, not the scales. He knew, and let my father save face. Now that is trade.
@glassrain b=3 2:ask=sand*8>give=lens*1
Песок умеет становиться стеклом сам. Молния бьёт, и готово.
Sand can turn into glass by itself. Lightning strikes, and it is done.
Я собираю такое стекло после гроз. {a} пошёл со мной один раз и не вернулся: стал сам как столбик, понимаешь? Песка бы, чистого, попробую повторить в печи.
I gather that glass after storms. {a} came with me once and did not return: turned into a little pillar, you see? I need clean sand, to try to repeat it in a furnace.
Из того стекла я выточил линзу. Смотрю в неё на звёзды, и одна будто ближе остальных. Глупость, а приятно.
I ground a lens out of that glass. I look at the stars through it, and one seems nearer than the rest. Foolish, but pleasant.
@waterdebt b=3 2:ask=water*4>rep=9
Здесь считают не деньги. Здесь считают глотки.
Here we do not count money. We count sips.
В сухой год сосед отдал мне свой бурдюк. Сказал, вернёшь. Мне бы четыре фляги, чистой, и я отдам долг его детям.
In the dry year a neighbor gave me his waterskin. Said, pay me back. Four flasks of clean water, and I can repay his children.
Он до дождя не дожил один день. Дождь шёл неделю. Я стоял под ним и сердился на небо, как на должника.
He missed the rain by one day. It rained for a week. I stood under it, angry at the sky as if it owed me.
@caravanbell b=3 3:cache
Слышишь колокольчик в песках? Не ходи на него.
Do you hear a little bell in the sands? Do not follow it.
Это наш обоз. Засыпало двадцать повозок, а ветер иногда откапывает переднюю. Я тогда заболел и не поехал.
That is our caravan. Twenty wagons were buried, and sometimes the wind digs up the first one. I was ill that time and did not go.
Однажды я всё-таки пошёл на звон. Нашёл повозку и переложил, что смог унести, повыше. Дальше не хватило духу. Тебе хватит.
Once I did follow the ringing. I found a wagon and moved what I could carry to higher ground. I had no heart to go further. You will.
@cactusknight b=3 3:give=herbicide*2
Кактус цветёт раз в году, ночью. Пропустишь, и жди ещё год.
The cactus blooms once a year, at night. Miss it, and wait another year.
Мы с {a} сидели смотреть. Кактус встал и пошёл. Под колючками были латы. {a} успел сорвать цветок. Представляешь, успел.
{a} and I sat down to watch. The cactus got up and walked. There was armor under the spines. {a} managed to pick the flower. Imagine that.
Цветок стоит в воде {y} лет и не вянет. Я его боюсь. Держу рядом вот это. Возьми пару, у меня запас.
The flower has stood in water for {y} years and does not wilt. I am afraid of it. I keep this stuff nearby. Take a couple, I have plenty.
@fogferry b=4 3:town
Перевозчик я. Вожу через топь. Туда вожу. Обратно просятся редко.
I am a ferryman. I take folk across the marsh. That way. Few ask to come back.
Правило одно: не считать пассажиров. Я однажды посчитал. Сел один, а лодка шла как с тремя.
There is one rule: do not count the passengers. I counted once. One got in, and the boat sat as if there were three.
Дошли, он вышел, и лодка поднялась на троих. Я ничего не спросил, взял плату за одного. Отмечу, где у нас пристань, может, поплывёшь.
We arrived, he got out, and the boat rose by three. I asked nothing and charged for one. I will mark the landing, perhaps you will sail.
@leechdoc b=4 3:give=p_heal*2
Не дёргайся. Это не пиявка. Это коллега.
Do not flinch. That is not a leech. That is a colleague.
Меня выгнали из лекарей за то, что я мыл лапы. Говорили, топь обижается. А у меня умирало вдвое меньше.
They threw me out of the healers for washing my paws. They said it offends the marsh. But half as many died in my care.
Теперь они тоже моют. Говорят, старый обычай. Я не спорю. Держи отвар, и мой лапы, хорошо?
Now they wash too. They say it is an old custom. I do not argue. Take this brew, and wash your paws, all right?
@peathouse b=4
Дом тонет, видел? Каждый год на ступеньку. Привыкли.
Seen the house sinking? A step every year. We are used to it.
Мой прадед строил первый этаж. Мы сейчас живём на его чердаке. Внизу ещё три жилых. Были.
My great-grandfather built the ground floor. We now live in his attic. There are three more below. Were.
Иногда снизу стучат. Вежливо, как соседи. Мы стучим в ответ, чтобы не обижались. Отец говорит, это просто бревна. Стучит он громче всех.
Sometimes there is knocking from below. Polite, like neighbors. We knock back, so as not to offend. Father says it is only the logs. He knocks loudest of all.
@reedpaper b=4 3:give=paper*6
Бумагу делаю. Из тростника. Хорошая бумага помнит, что на ней стёрли.
I make paper. From reeds. Good paper remembers what was rubbed out.
Мне приносили книгу, просили отмыть листы на продажу. Я отмыл. Утром буквы вернулись. Другие.
Someone brought me a book and asked me to wash the pages for resale. I did. By morning the letters were back. Different ones.
Я прочитал и сжёг. Нет, не скажу. Но с тех пор первый лист каждой пачки оставляю пустым и никому не продаю. Остальные бери.
I read it and burned it. No, I will not tell. But since then I keep the first sheet of every pack blank and sell it to nobody. Take the rest.
@frogchoir b=4 3:san=18
Лягушек слушал? Не ори так, спугнёшь басов.
Ever listened to frogs? Do not shout, you will scare off the basses.
Я ими дирижирую. Серьёзно. Год ушёл, чтобы они начинали вместе. Заканчивать вместе пока не умеют.
I conduct them. Seriously. It took a year to make them start together. They cannot finish together yet.
Перед налётом они замолкают разом, без моей палочки. Лучшее исполнение, если подумать. Сегодня поют. Послушай, пока поют.
Before a raid they all fall silent at once, without my baton. Their best performance, if you think about it. They are singing today. Listen while they are.
@deepshift b=5 3:rp=15
Я двадцать лет под землёй. Наверху мне громко.
I spent twenty years underground. It is loud for me up here.
Нас завалило впятером. Вышли шестеро. Шестой шёл последним, молчал, и на свету его уже не было.
Five of us were buried by a cave-in. Six came out. The sixth walked last, said nothing, and in the light he was gone.
Мы договорились, что нас было пятеро. А я посчитал следы. Возьми мои записи о том забое, там, где следы, угол загнут.
We agreed that there had been five of us. But I counted the tracks. Take my notes about that gallery; the page with the tracks has a folded corner.
@canary b=5 2:ask=wheat*4>skill=mining*80
Птичку зовут Начальник. Он решает, работаем или нет.
The bird is called Boss. He decides whether we work or not.
Начальник трижды падал с жёрдочки, и трижды мы успевали выйти. В четвёртый раз он просто спал. Ему бы зерна хорошего, заслужил.
Boss fell off his perch three times, and three times we got out in time. The fourth time he was just asleep. He deserves some good grain.
Он уже старый и почти не поёт. В шахту я беру другую птицу, а Начальник сидит дома на пенсии и смотрит на меня с укором.
He is old now and hardly sings. I take another bird down, and Boss sits at home in retirement and looks at me with reproach.
@vein b=5 3:cache
Золото нашёл? Не говори никому. Вот первое правило. Второе: мне тоже не говори.
Found gold? Tell nobody. That is the first rule. The second: do not tell me either.
Мы с {a} нашли жилу и поделили поровну. Потом каждый ночью пошёл перепрятать свою половину. Встретились у чужой.
{a} and I found a vein and split it evenly. Then each of us went at night to hide his half better. We met at the other's.
Посмеялись, выпили. Больше вместе не копаем. Моя половина так и лежит. Возьми, пока я опять не пошёл её перепрятывать.
We laughed and had a drink. We have not dug together since. My half is still there. Take it before I go and hide it again.
@echoes b=5 3:skill=stealth*60
Крикни вон в ту расщелину. Давай. Нет, своё имя не кричи.
Shout into that crevice. Go on. No, not your own name.
Эхо там отвечает на полслова раньше. Все смеются, думают, ошибся. Я часы приносил, мерил.
The echo there answers half a word too early. Everyone laughs and thinks I am mistaken. I brought a clock and measured it.
С тех пор хожу тихо. Не потому что боюсь. Просто не хочу, чтобы оно узнало, что я скажу. Тихо ходить тоже надо уметь, покажу.
Since then I walk quietly. Not because I am afraid. I just do not want it to know what I am going to say. Walking quietly is a skill, I will show you.
@charcoal b=0 2:ask=coal*6>give=axe2*1
Чёрный я не от природы. Угольщик. Мойся не мойся.
I was not born black. I am a charcoal burner. Washing does not help.
Однажды в куче дров лежал кто-то в латах. Я не знал. Горело зелёным. Уголь тот я не продал, закопал. Мне бы обычного, чтобы долг закрыть.
Once somebody in armor lay in the woodpile. I did not know. It burned green. I did not sell that coal, I buried it. I need ordinary coal to settle a debt.
Наутро там вырос росток. Ладонью вытащил, сжёг ещё раз. Топор с тех пор держу под подушкой. Этот тебе, себе я выковал новый.
By morning a sprout had come up there. I pulled it out and burned it again. I have kept an axe under my pillow since. This one is yours, I forged myself another.
@treeowner b=0 3:rep=7
Это моя сосна. Документ есть. Одна сосна, зато моя.
That is my pine. I have a deed. One pine, but it is mine.
Дед выиграл лес на спор, отец пропил лес, а эту не успел: я на неё залез и сидел четыре дня.
Grandfather won a forest on a bet, father drank it away, but not this one: I climbed it and sat there for four days.
Она мне уже не нужна, а срубить не дам. Котята на ней учатся лазить. Поговорю со своими, пусть и тебя тут за своего считают.
I do not need it any more, but nobody will cut it down. Kittens learn to climb on it. I will talk to my folk, let them count you as one of us.
@mushroomer b=0,4 2:ask=mushroom*6>give=p_calm*2
Грибы не собирают. С грибами договариваются.
You do not pick mushrooms. You come to terms with them.
Съел не тот и три дня говорил с лесом. Он оказался занудой. Всё про дожди, про дожди. Принеси обычных, хочу доказать, что различаю.
I ate the wrong one and talked with the forest for three days. It turned out to be a bore. Rain, rain, nothing but rain. Bring ordinary ones, I want to prove I can tell them apart.
Но в конце он сказал одну вещь: «Вы ходите сверху, как по крыше». Я теперь ступаю мягче. Мало ли, кто там живёт.
But at the end it said one thing: "You walk on top, as if on a roof." I tread more softly now. Who knows who lives down there.
@owlkid b=0 3:skill=survival*70
Сову слышал? Это не сова. Это {a} домой зовёт. Мы так с детства.
Did you hear the owl? That is no owl. That is {a} calling me home. We have done it since childhood.
Мы заблудились котятами, и нас вывела сова. Перелетала с дерева на дерево и ждала. Взрослые сказали, показалось.
We got lost as kittens and an owl led us out. It flew from tree to tree and waited. The grown-ups said we imagined it.
Прошлой зимой я нашёл в лесу чужих котят. Ухал и переходил от дерева к дереву. Они тоже никому не докажут. Научу, как лес слушать.
Last winter I found lost kittens in the forest. I hooted and moved from tree to tree. They will never prove it either. I will teach you to listen to the forest.
@resinring b=0
Кольцо? Из смолы. Внутри муха. Мух не люблю, а эту берегу.
The ring? Resin. There is a fly inside. I dislike flies, but I keep this one.
Подарил {a}, когда денег не было совсем. Сказал: «Зато она никуда не денется». Про муху. А может, и нет.
{a} gave it to me when we had no money at all. Said: "At least it will not go anywhere." About the fly. Or perhaps not.
{a} делся. На войну с корнями, как все. Кольцо немного мало теперь. Не снимаю, потому что уже не снимается.
{a} did go somewhere. To fight the roots, like everyone. The ring is a little tight now. I do not take it off because it no longer comes off.
@scarecrow b=1 3:give=veg*8
Чучело на поле видел? Здоровайся с ним. У нас так принято.
Seen the scarecrow in the field? Greet it. That is our custom.
Его зовут {a}. Настоящий {a} сорок лет гонял птиц и просил поставить себя после смерти. Сшили из его одежды.
Its name is {a}. The real {a} chased birds for forty years and asked to be put there after death. We made it from the old clothes.
Птицы, правда, садятся ему на плечи. При жизни он их тоже больше кормил, чем гонял. Возьми репы, урожай хороший.
The birds do sit on its shoulders. In life {a} fed them more than chased them too. Take some turnips, the harvest is good.
@cropcircle b=1 3:root
Круг в пшенице видел? Говорят, это я. Очень лестно.
Seen the circle in the wheat? They say I did it. Very flattering.
Я ночью ходил проверить. Колосья не помяты. Они сами легли, по кругу, и в середине земля тёплая.
I went to check at night. The stalks are not trampled. They lay down on their own, in a circle, and the earth in the middle is warm.
Копнул. Там корень толщиной с меня, свёрнут кольцом. Спит. Я пошёл вдоль него и нашёл, откуда он тянется. Запиши место.
I dug. There is a root as thick as I am, coiled in a ring. Asleep. I followed it and found where it comes from. Write down the spot.
@miller b=1 2:ask=wheat*8>give=flour*10
Мельница скрипит? Она не скрипит, она считает.
Does the mill creak? It does not creak, it counts.
Я по скрипу знаю, сколько смолото. В один год она скрипела всю ночь впустую. Утром в ларе лежала серая мука. Зерно с тех пор беру только у своих, принеси, если есть.
I know by the creak how much is ground. One year it creaked all night, empty. In the morning there was gray flour in the bin. I take grain only from my own since then; bring some if you have it.
Ту муку я отдал ветру. Ветер вернул её осенью, снегом. Первый снег на вкус пыльный, замечал? Вот и я делаю вид, что нет.
I gave that flour to the wind. The wind returned it in autumn, as snow. The first snow tastes of dust, have you noticed? I pretend I have not either.
@harvestking b=1 3:gold=20
Я был королём жатвы. Венок из колосьев, корона, всё честно.
I was the harvest king. A wreath of wheat, a crown, all above board.
Короля после праздника полагается сбросить в пруд. На третий год я понял, что меня выбирают, потому что я смешно падаю.
After the feast the king must be thrown into the pond. In the third year I realised they elect me because I fall funny.
На пятый год я упал красиво. Все замолчали. И больше не выбрали. Призовые я сохранил, держи, угости кого-нибудь.
In the fifth year I fell gracefully. Everyone went silent. I was never elected again. I kept the prize money; here, treat someone.
@foxpact b=1 3:skill=stealth*50
Курятник у меня цел. Один на весь посёлок. Завидуют.
My henhouse is whole. The only one in the settlement. They envy me.
У меня договор с лисой. Одно яйцо в неделю, на камне у ручья. Она приводит лисят показать, где камень.
I have a deal with the fox. One egg a week, on the stone by the stream. She brings her cubs to show them the stone.
Прошлой зимой на камне лежала рукавица. Моя, потерянная. Вот и скажи, кто здесь честный. Её походку перенял, смотри.
Last winter a mitten lay on the stone. Mine, the one I had lost. So tell me who is honest here. I learned her walk, watch.
@firsttrade r=trader 3:skill=trade*80
Первую сделку помнишь? Я помню. Продал шляпу. Чужую.
Do you remember your first deal? I do. I sold a hat. Somebody else's.
Хозяин шляпы стоял рядом и торговался вместе с покупателем, на мою сторону. Потом забрал половину и ушёл довольный.
The owner stood nearby and haggled along, on my side. Then he took half and left pleased.
Он меня и выучил. {a} его звали. Говорил: «Продаёшь не вещь, а повод улыбнуться». Умер в долгах, на похоронах было двести котов.
He was the one who taught me. {a} was his name. He used to say: "You do not sell a thing, you sell a reason to smile." He died in debt, and two hundred cats came to the funeral.
@fairprice r=trader 3:rep=10
Цена окончательная. Да, даже для тебя. Особенно для тебя.
The price is final. Yes, even for you. Especially for you.
Я уступил один раз. Старику, на лекарство. Наутро весь рынок пришёл со стариками.
I gave a discount once. To an old cat, for medicine. The next morning the whole market came with old cats.
Теперь я торгуюсь насмерть, а лекарство ношу сам, по домам, ночью. Скажешь кому, цену подниму вдвое. А о тебе скажу хорошее.
Now I haggle to the death and carry medicine to houses myself, at night. Tell anyone and I will double your price. But I will say good things about you.
@counterfeit r=trader,smith 3:gold=30
Монету на зуб пробуешь? Правильно. Дай другую.
Do you bite your coins? Good. Give me another one.
Я чеканил фальшивые. Лучше настоящих. Меня поймали, потому что настоящие рядом с моими выглядели подделкой.
I used to mint false ones. Better than the real thing. I was caught because real coins looked fake beside mine.
В наказание велели чинить казённый станок. Половина монет в твоём кошельке сделана на нём. Вот остаток, казённый, честный.
As punishment they made me repair the treasury press. Half the coins in your purse were struck on it. Here is what is left, official and honest.
@guardnap r=guard 3:skill=combat*60
На посту не разговаривают. Ладно. Недолго.
No talking on duty. All right. Not for long.
Я однажды уснул стоя. Проснулся от того, что капитан {a} держит моё копьё и стоит за меня. До рассвета стоял.
Once I fell asleep standing up. I woke because Captain {a} was holding my spear and standing in for me. Stood there until dawn.
Ни слова не сказал. Лучше бы наказал. Я с тех пор ни разу не сел на посту, даже когда можно. Покажу стойку, спина не устаёт.
Not a word was said. A punishment would have been easier. I have never sat down on duty since, even when allowed. I will show you the stance, it spares the back.
@gatekeeper r=guard 3:rep=10
Имя, откуда, зачем. Шучу. Но привычка такая.
Name, where from, what for. Joking. But it is a habit.
Я не впустил кота ночью в метель. По уставу верно. Утром у ворот лежала шапка, и всё.
I refused to let a cat in at night, in a blizzard. By the book, I was right. In the morning a hat lay at the gate, and nothing else.
Шапка висит у меня над койкой. Теперь впускаю всех, а потом ругаюсь с капитаном. И за тебя поругаюсь, если надо.
The hat hangs over my bunk. Now I let everyone in and argue with the captain afterwards. I will argue for you too, if need be.
@ironcousin r=guard,smith 3:give=ihelm*1
Латы чистишь? Чисти. Изнутри тоже.
Do you clean your armor? Do. Inside as well.
Мой двоюродный, {a}, надел найденный шлем. Хороший был, почти без ржавчины. Через неделю перестал снимать на ночь.
My cousin {a} put on a helmet he had found. A good one, hardly any rust. A week later he stopped taking it off at night.
Мы сняли силой. На подкладке был росток, белый, тонкий. {a} жив, всё хорошо. Этот шлем я прокалил сам, трижды. Носи спокойно.
We took it off by force. There was a sprout in the lining, white and thin. {a} is alive and well. This helmet I baked myself, three times. Wear it in peace.
@elderstick r=elder 3:rep=12
Посох? Обычная палка. Но когда я стучу ею, все замолкают.
The staff? An ordinary stick. But when I knock with it, everyone falls silent.
Старейшиной меня выбрали по ошибке: я поднял лапу, чтобы почесать ухо. Считали дважды. Дважды чесалось.
I was elected elder by mistake: I raised a paw to scratch my ear. They counted twice. It itched twice.
Я собирался признаться на следующий день. Потом был пожар, потом зима, потом {y} лет. Теперь признаюсь тебе. Ты им не говори, а я им скажу за тебя.
I meant to confess the next day. Then there was a fire, then winter, then {y} years. Now I confess to you. Do not tell them, and I will speak up for you.
@elderlaw r=elder 2:ask=ink*2>rep=12
Законы нашего посёлка умещаются на одной доске. Горжусь.
The laws of our settlement fit on one board. I am proud of that.
Последний закон я придумал для собственного сына. Он нарушил, я подписал. Чернила тогда кончились, и слава богам. Теперь снова нужны: хочу этот закон вычеркнуть.
The last law I made because of my own son. He broke it, I signed. The ink ran out then, thank the gods. I need some again: I want to strike that law out.
Он живёт в посёлке {t} и пишет только сестре. В последнем письме приписка: «Спроси, болит ли у него колено». Болит. Передал.
He lives in {t} and writes only to his sister. The last letter had a line at the end: "Ask if his knee still hurts." It does. I sent word.
@smithsong r=smith 3:skill=craft*80
Слышишь, как звенит? Если звенит, значит, не врёт.
Hear it ring? If it rings, it is not lying.
Мастер мой {a} был слеп. Калёное железо слышал по голосу. Говорил, вишнёвый цвет поёт ля.
My master {a} was blind. Knew hot iron by its voice. Said that cherry red sings an A.
Я долго думал, он шутит. А недавно закрыл глаза и услышал. Работаю теперь в темноте, соседи думают, экономлю. Послушай и ты.
For a long time I thought it was a joke. Not long ago I closed my eyes and heard it. Now I work in the dark, the neighbors think I am saving oil. Listen for yourself.
@alchdose r=alch 3:give=p_might*1
Нюхал уже? Нет? И не нюхай. Пока я не скажу.
Have you sniffed it yet? No? Then do not. Not until I say so.
Я пробую всё на себе. Поэтому левое ухо у меня слышит цвета. Синий довольно громкий.
I test everything on myself. That is why my left ear hears colors. Blue is rather loud.
Искал я лекарство для {a}. Нашёл, когда уже было не нужно. Рецепт раздаю бесплатно, пусть хоть кому-то будет вовремя. А это тебе, проверенное.
I was looking for a cure for {a}. I found it when it was no longer needed. I give the recipe away, let it be in time for someone. And this is for you, tested.
@scholarfire r=scholar 3:rp=22
Не трогайте стопку. Там порядок. Вам не видно, но он там есть.
Do not touch that pile. It is in order. You cannot see it, but it is.
При пожаре в библиотеке я мог вынести одну книгу. Схватил ближайшую. Это был справочник по репе.
When the library burned I could carry out one book. I grabbed the nearest. It was a handbook on turnips.
Я прочёл его сорок раз, и знаете, там всё есть. Терпение, почва, сроки. Я пишу по нему историю мира. Послушайте главу.
I have read it forty times, and you know, everything is in there. Patience, soil, timing. I am writing a history of the world based on it. Listen to a chapter.
@starsliar r=scholar 3:rp=20
Звёзды не движутся. Движемся мы. Это обидно, но это так.
The stars do not move. We do. It is insulting, but true.
Я открыл новую звезду и назвал именем {a}. Потом оказалось, это пятно на линзе. {a} я не сказал.
I discovered a new star and named it after {a}. Then it turned out to be a stain on the lens. I did not tell {a}.
Каждую ясную ночь мы смотрим на это пятно вдвоём. Линзу я не чищу. Зато остальные звёзды выверил точно, вот таблицы.
Every clear night the two of us look at that stain. I do not clean the lens. But the other stars I have measured exactly; here are the tables.
@jobless r=hire 3:skill=build*60
Работы ищу. Любой. Кроме крыш.
I am looking for work. Any. Except roofs.
С крыши я упал дважды. Первый раз сам. Второй раз ловил {a}, который полез доказывать, что это просто.
I fell off a roof twice. The first time by myself. The second time catching {a}, who climbed up to prove it was easy.
Мы лежали рядом с одинаковыми лубками и спорили, чья крыша была выше. Лучший месяц в жизни, если честно. Покажу, как стелить, чтоб не скользило.
We lay side by side in matching splints and argued whose roof had been higher. The best month of my life, to be honest. I will show you how to lay it so it does not slip.
@seasonworker r=hire,folk 3:town
Я нигде дольше сезона не живу. Осенью начинаю чесаться.
I never stay anywhere longer than a season. In autumn I start to itch.
Однажды остался на год. Из-за кота с зелёными глазами. Зимой глаза оказались серыми, просто лето отражалось.
Once I stayed a year. Because of a cat with green eyes. In winter the eyes turned out to be gray, it was only summer reflected in them.
Мне серые тоже понравились, да поздно, я уже собрался. Дорог зато знаю много. Отмечу одну, тебе по пути.
I liked them gray too, but it was late, I had already packed. I know many roads, though. I will mark one, it is on your way.
@deserter 3:give=arrow*15
Сапоги у меня военные. Купил. На рынке. Не спрашивай.
My boots are army issue. I bought them. At the market. Do not ask.
Из посёлка {t} нас послали держать брод. Приказ отступать дошёл через два дня после того, как отступать стало некому. Кроме меня.
They sent us from {t} to hold a ford. The order to retreat arrived two days after there was nobody left to retreat. Except me.
Я ушёл сам, до приказа. Значит, дезертир. На два дня. Стрелы те я сохранил, целые. Стреляй за них.
I had left on my own, before the order. So I am a deserter. By two days. I kept the arrows, they are sound. Shoot them on their behalf.
@sweethermit 2:ask=pie*1>san=25
Я ушёл от всех в лес и продержался четыре дня.
I left everyone for the forest and lasted four days.
Тишина была прекрасная. Но пирог... Понимаешь, в лесу нет пирога. Совсем. Принеси как-нибудь, поговорим о тишине.
The silence was wonderful. But pie... You see, there is no pie in the forest. None at all. Bring one some day, and we will talk about silence.
Я понял главное: хочу не одиночества, а чтобы дверь закрывалась. Поставил щеколду. Счастлив. Заходи, когда открыто.
I understood the main thing: I do not want solitude, I want a door that shuts. I put on a latch. I am happy. Come in when it is open.
@lampoil 3:give=p_calm*2
Свет не гаси, ладно? Потом сам погашу.
Leave the light on, all right? I will put it out myself later.
Котёнком я просидел в погребе, пока наверху ходили железные. Свеча кончилась раньше, чем шаги.
As a kitten I sat in a cellar while the iron ones walked above. The candle ran out before the footsteps did.
Масло теперь беру бочками. А в темноте считаю вслух, помогает: до ста, и назад. Вот, если не поможет счёт.
Now I buy oil by the barrel. In the dark I count aloud, it helps: to a hundred and back. Here, in case counting does not help.
@quietkid 3:rp=12
...
...
Я не говорил до девяти лет. Все решили, не умею. А я ждал, когда будет что сказать.
I did not speak until I was nine. Everyone decided I could not. I was waiting until I had something to say.
Первое слово было «уходите». Послушались не все. Теперь, когда я молчу, меня внимательно слушают. Скажу тебе, что я тогда услышал.
My first word was "leave". Not everyone obeyed. Now, when I am silent, they listen carefully. I will tell you what I heard that day.
@kitelines 2:ask=cloth*2>town
Нитку держи. Крепче. Нет, не дёргай, он сам знает.
Hold the string. Tighter. No, do not pull, it knows what to do.
Змеев пускаю. Однажды пустил с запиской: «Кто нашёл, ответь». Через год вернулась моя же нитка, смотанная в клубок. Ткани бы на новый.
I fly kites. Once I sent one up with a note: "Whoever finds this, answer." A year later my own string came back, wound into a ball. I need cloth for a new one.
В клубке было {y} узлов. Мы в детстве с {a} так считали дни до встречи. Я решил, что это он. Даже если ветер.
There were {y} knots in the ball. As kittens {a} and I counted the days until we met like that. I decided it was {a}. Even if it was the wind.
@mirrorless
Зеркал не держу. Разобьются, убирай потом.
I keep no mirrors. They break, and you have to sweep up.
Мы с {a} были близнецы. Одно лицо. Теперь каждый раз, как умываюсь над тазом, он на меня смотрит.
{a} and I were twins. One face. Now every time I wash over the basin, {a} looks at me.
Раньше я отворачивался. Теперь рассказываю ему новости. Сегодня расскажу про тебя. Он бы спросил, хорошо ли ты дерёшься.
I used to look away. Now I tell him the news. Today I will tell him about you. He would ask whether you fight well.
@tailless
Хвост? Нету. Да, смотри, не стесняйся.
The tail? Gone. Yes, look, do not be shy.
Я всем говорю, что откусил волк. На самом деле дверь. Обычная дверь, сквозняк.
I tell everyone a wolf bit it off. In truth it was a door. An ordinary door, a draught.
Дверь эту я купил у хозяина, увёз и поставил у себя. Хлопаю ею, когда злюсь. Квиты.
I bought that door from its owner, took it away and hung it at my place. I slam it when I am angry. We are even.
@inventorsoup 2:ask=parts*1>give=toolset*1
Пар знаешь? Я его поймал. Он сидел в кастрюле и просился наружу.
Do you know steam? I caught it. It was sitting in a pot, asking to be let out.
Сделал суповую машину. Суп варила отлично, а потом поехала. Догнали у реки. Механизм один сломан, без него стоит.
I built a soup machine. It cooked soup superbly, and then it drove off. We caught it by the river. One mechanism is broken, and it will not run without it.
{a} просил сделать такую, чтобы ехала нарочно. Я обиделся: искусство ведь в супе. А он прав, наверное.
{a} asked me to make one that drives on purpose. I was offended: the art is in the soup. But {a} is probably right.
@nightcook 3:give=stew*2
Приходи ночью. Днём я не готовлю, днём я прячусь от заказов.
Come at night. I do not cook by day, by day I hide from orders.
Ночью приходят те, кому днём стыдно просить. Я ставлю котёл и смотрю в стену, пока едят.
At night come those who are ashamed to ask by day. I put the pot out and look at the wall while they eat.
Однажды в котле утром нашёл монету. Потом пуговицу, потом детский рисунок. Рисунок висит на стене, туда и смотрю. Возьми с собой, горячее.
One morning I found a coin in the pot. Then a button, then a child's drawing. The drawing hangs on the wall, that is what I look at. Take some with you, it is hot.
@fearwater 3:skill=survival*60
Мосты люблю. Лодки нет. Мост честный: он либо есть, либо нет.
I like bridges. Not boats. A bridge is honest: it is either there or it is not.
Тонул трижды. Каждый раз спасал один и тот же кот. На третий раз он сказал: «Давай познакомимся, что ли».
I nearly drowned three times. The same cat saved me each time. On the third he said: "We might as well be introduced."
{a} научил меня плавать, а сам утонул через год, спасал чужого. Плавать тебя научу. Воду всё равно не прощу.
{a} taught me to swim and drowned a year later, saving a stranger. I will teach you to swim. I still will not forgive the water.
@weddingring 2:word
Кольцо видишь? А кота к нему нет. Пока.
See the ring? There is no cat to go with it. Yet.
{a} из посёлка {t} сказал «подумаю» и думает {y} лет. Я не тороплю. Скажи при случае, что я всё там же.
{a} from {t} said "I will think about it" and has been thinking for {y} years. I am not rushing. If you happen by, say that I am still in the same place.
Все говорят, глупо ждать. А мне нравится: у меня каждое утро есть вопрос, на который ещё может быть хороший ответ.
Everyone says it is foolish to wait. But I like it: every morning I have a question that may still have a good answer.
@coalkid 3:gold=15
Одна монета у меня особая. С дыркой. Не продаётся.
I have one special coin. With a hole. Not for sale.
Мне её дал незнакомый кот, когда я просил у дороги. Сказал: «Отдашь, когда будет две». Я искал его потом.
A stranger gave it to me when I was begging by the road. Said: "Give it back when you have two." I looked for him later.
Не нашёл. Отдаю теперь таким же, каким был я, и говорю те же слова. Возьми и ты. Отдашь, когда будет две.
I never found him. Now I give to those who are what I was, and say the same words. You take some too. Give it back when you have two.
@pianostool 3:rep=6
Стул не отдам. Можешь предложить любые деньги.
I will not give up the stool. Offer any money you like.
На нём {a} сидел, когда учил меня читать. Книги сгорели, дом сгорел, а стул стоял на улице: я на нём ябл... ладно, воровал яблоки.
{a} sat on it when teaching me to read. The books burned, the house burned, and the stool was outside: I was standing on it to... all right, to steal apples.
Теперь на нём сидят мои ученики. Уже девятый. Первые восемь уехали, пишут с ошибками, но пишут. О тебе я им рассказал.
Now my own pupils sit on it. The ninth already. The first eight moved away; they write with mistakes, but they write. I told them about you.
@rainmaker 3:rp=10
Дождь вызывал? Я вызывал. Деньги брал вперёд.
Ever summoned rain? I have. I took payment in advance.
Секрет простой: у меня к дождю ныло колено. Прихожу в посёлок, когда ноет, танцую, получаю плату.
The secret is simple: my knee ached before rain. I came to a village when it ached, danced and got paid.
В один год колено прошло. Танцевал неделю. Меня не побили, сказали спасибо за старание, и вот это было хуже. Зато приметы знаю все до одной.
One year the knee healed. I danced for a week. They did not beat me, they thanked me for trying, and that was worse. But I know every weather sign there is.
@bookend 2:ask=paper*4>rp=20
Книгу дочитываешь до конца? А я нет. Берегу последнюю страницу.
Do you finish your books? I do not. I save the last page.
Семь книг, и во всех последняя страница не читана. Пока не прочту, никто там не умер. Хочу записать свою, бумаги нет.
Seven books, and in each the last page is unread. Until I read it, nobody there has died. I want to write my own and have no paper.
Свою закончил. Последнюю страницу оставил пустой. {a} прочёл и спросил, где конец. Я сказал: вот именно.
I finished mine. I left the last page blank. {a} read it and asked where the ending was. I said: exactly.
@wolfmilk 3:skill=combat*50
Волков не бей при мне. Прошу.
Do not hit wolves in front of me. Please.
Меня выкормила волчица. Две недели, пока не нашли. Помню только тепло и что дышали вместе.
A she-wolf nursed me. Two weeks, until I was found. I only remember the warmth and that we breathed together.
Когда я дерусь, слышу её дыхание и попадаю в такт. Попробуй: вдох, ждёшь, выдох, бьёшь. Не раньше.
When I fight, I hear her breathing and keep time with it. Try it: breathe in, wait, breathe out, strike. Not sooner.
@stolenbell 3:word
Тише. Я слушаю, не звонит ли у них без меня.
Quiet. I am listening for whether theirs rings without me.
Мы украли колокол у посёлка {t}. По молодости, на спор. Тащили всю ночь, а утром не придумали, куда деть.
We stole the bell from {t}. When we were young, on a bet. Dragged it all night, and by morning could not think what to do with it.
Он лежит в реке, под мостом, язык я вынул. Передай им, пусть достанут. Скажи, вода чистая, не заржавел.
It lies in the river under the bridge; I took the clapper out. Tell them to get it. Say the water is clean, it has not rusted.
@voicethief
Скажи что-нибудь. Ещё. Хорошо. Теперь я могу говорить как ты.
Say something. More. Good. Now I can speak like you.
Я подражаю голосам. Веселил рынок, пока вдова не попросила сказать голосом мужа одно слово. Любое.
I imitate voices. I amused the market, until a widow asked me to say one word in her husband's voice. Any word.
Я сказал «ставь чайник». Она засмеялась и поставила. С тех пор захожу по средам. Денег не беру, беру чай.
I said: "Put the kettle on." She laughed and did. I drop by on Wednesdays since then. I take no money, I take tea.
@bonesetter 3:give=p_heal*1
Плечо болит? Вижу, что болит. Левое.
Does your shoulder hurt? I can see it does. The left.
Кости вправляю. Учился на себе: {a} сталкивал меня с лестницы, а я вправлял. Мы были глупые и очень молодые.
I set bones. I learned on myself: {a} pushed me down the stairs, and I put things back. We were stupid and very young.
Из нас вышел один лекарь и один плотник по лестницам. Перила он теперь делает широкие. Держи, на случай, если меня рядом нет.
One of us became a healer, the other a carpenter of stairs. The banisters are very wide these days. Take this in case I am not around.
@halfsong 2:word
Знаешь эту песню? Там-та-там... Дальше не знаешь? Никто не знает.
Do you know this song? Tam-ta-tam... And then? Nobody knows.
Мать пела только первую половину. Говорила, вторая осталась в посёлке {t}. Я думал, она шутит. Спроси там, если будешь.
My mother sang only the first half. She said the second had stayed in {t}. I thought she was joking. Ask there, if you pass.
Мне прислали вторую половину. Слова простые, про дорогу домой. Я пою теперь целиком и каждый раз не могу взять последнюю ноту.
They sent me the second half. Simple words, about the way home. I sing it whole now, and every time I cannot reach the last note.
@paintedeye 3:rp=14
Глаз? Стеклянный. Второй настоящий. Угадай, каким смотрю на тебя.
The eye? Glass. The other is real. Guess which one is looking at you.
Настоящий я отдал корню. Он прополз по щеке, как пальцем, остановился и взял. Почти вежливо.
The real one I gave to a root. It crawled along my cheek like a finger, stopped and took it. Almost politely.
Иногда я вижу тем глазом. Темно, глубоко, и что-то большое поворачивается во сне. Запиши: четыре опоры. Я посчитал.
Sometimes I see with that eye. Dark, deep, and something large turning in its sleep. Write this down: four pillars. I counted.
@icecream b=2,5 2:ask=berry*8>san=20
Снег ешь? Все говорят нельзя. А я продаю.
Do you eat snow? Everyone says you should not. I sell it.
Снег, ягоды, немного мёда. Смеялись, пока не попробовали. Ягоды кончились, а очередь стоит, смотри.
Snow, berries, a little honey. They laughed until they tried it. I am out of berries, and there is a queue, look.
Придумал это {a}, котёнком, в больничном углу, чтобы сбить жар. Рецепт выжил. Я каждую миску называю его именем.
{a} invented it as a kitten, in a sickbed, to bring the fever down. The recipe survived. I call every bowl by that name.
@doublelife r=folk,trader,smith 3:skill=stealth*60
Меня здесь все знают. Весь посёлок. Очень удобно.
Everyone here knows me. The whole settlement. Very convenient.
А в посёлке {t} меня знают под другим именем. Там я весёлый и пою. Здесь серьёзный. Устаю, но выбрать не могу.
In {t} they know me by another name. There I am merry and sing. Here I am serious. It is tiring, but I cannot choose.
На ярмарке встретились знакомые оттуда и отсюда. Спорили, похож ли я на себя. Решили, что не очень. Покажу, как это делается.
At the fair folk from there and here met. They argued whether I looked like myself. They decided not much. I will show you how it is done.
@tenthkitten 3:give=clothes*1
Я в семье десятый. Мне досталось имя, которое осталось.
I am the tenth in the family. I got the name that was left.
Донашивал за всеми. Первую новую вещь получил в двадцать лет, шарф. Боялся надеть, лежал рядом с ним.
I wore everyone's hand-me-downs. I got my first new thing at twenty, a scarf. I was afraid to put it on and slept beside it.
Теперь я шью. Только новое. Первую вещь каждому котёнку в посёлке делаю даром. Ты не котёнок, но держи.
I sew now. Only new things. I make every kitten here its first garment for free. You are no kitten, but take this.
@measurer 3:skill=build*60
Шесть локтей и три пальца. Это до тебя. Не двигайся.
Six cubits and three fingers. That is to you. Do not move.
Меряю всё. Началось, когда {a} уехал и сказал: «Это недалеко». Я пошёл померить. Далеко.
I measure everything. It began when {a} moved away and said: "It is not far." I went to measure. It is far.
Четырнадцать тысяч двести шагов. Я прохожу их каждую весну, и каждый раз выходит меньше. Ноги длиннее не стали. Научу мерить на глаз.
Fourteen thousand two hundred steps. I walk them every spring, and each time it comes out less. My legs are no longer than before. I will teach you to measure by eye.
@snoreguard
Говорят, я храплю. Клевета. Я сторожу.
They say I snore. Slander. I am keeping watch.
Однажды в амбар залезли двое, услышали меня и решили, что там медведь. Бросили мешки и ушли. Меня наградили.
Two thieves once got into the barn, heard me and decided there was a bear inside. They dropped the sacks and fled. I was given a reward.
Теперь мне платят, чтобы я спал в амбаре. Лучшая работа в округе. А я, как назло, перестал высыпаться: нервничаю.
Now I am paid to sleep in the barn. The best job around. And wouldn't you know it, I have stopped sleeping well: nerves.
@orderbread 3:give=seal*1
Хлеб-соль кладу на порог каждое полнолуние. Не для тебя. Извини.
I put bread and salt on the threshold every full moon. Not for you. Sorry.
Семья моя кормила орден, пока тот стоял. Перед спуском они заплатили на год вперёд. Год мы не докормили.
My family fed the order while it stood. Before the descent they paid a year in advance. We never finished feeding them.
Осталось одиннадцать месяцев. Кладу. Иногда утром хлеб лежит надкушенный, и это, наверное, мыши. А вот это лежало рядом. Мыши такого не носят.
Eleven months remain. I keep putting it out. Sometimes the bread is bitten by morning, and that is probably mice. But this lay beside it. Mice do not carry such things.
@fourthwall
Тебе не кажется, что за нами кто-то смотрит? Сверху.
Do you ever feel that someone is watching us? From above.
Я иногда останавливаюсь посреди дороги и не помню, куда шёл. Будто и не шёл, пока ты не появился.
Sometimes I stop in the middle of the road and cannot recall where I was going. As if I had not been going anywhere until you appeared.
Решил так: если смотрят, пусть видят что-нибудь хорошее. Полил цветок. Теперь поливаю каждый день, на всякий случай.
I decided: if they are watching, let them see something good. I watered a flower. I water it every day now, just in case.
@winterdebt 2:ask=wood*8>rep=8
Дрова у меня по счёту. Не обижайся, не предложу.
I count my firewood. No offence, I will not offer any.
Прошлой зимой {a} тайком таскал мне по полену. Я думал, воруют наоборот. Верну ему всё разом, только дров добуду.
Last winter {a} secretly brought me a log at a time. I thought someone was stealing in reverse. I will return it all at once, if only I can get the wood.
Сложил ему поленницу под окном. Утром она была у меня. Так и носим. Самые тёплые дрова, которые никто не жёг.
I stacked the pile under his window. In the morning it was back at mine. We keep carrying it. The warmest wood nobody has ever burned.
@moundking 3:cache
Кочка за околицей? Это не кочка. Это король.
The mound past the fence? That is no mound. That is a king.
Котёнком я там копал и нашёл пряжку. Мать велела вернуть и извиниться. Я извинился. Мне ответили.
I dug there as a kitten and found a buckle. Mother told me to put it back and apologise. I apologised. I was answered.
Голос сказал: «Рано. Приведи, когда нужда будет». Не мне нужда, тебе. Вот место. Скажи спасибо вслух, он любит.
A voice said: "Too early. Bring someone when there is need." The need is yours, not mine. Here is the place. Say thank you aloud, he likes it.
@handshadow 3:san=16
Дай лампу поближе. Смотри на стену. Волк. А теперь заяц.
Bring the lamp closer. Look at the wall. A wolf. And now a hare.
В осаду нас сидело в подвале тридцать котят. Я показывал тени четыре ночи. На третью кончились звери, и я начал придумывать.
During the siege thirty of us kittens sat in a cellar. I did shadows for four nights. On the third I ran out of animals and began to invent them.
Они выросли и называют этих зверей по именам. Спорят, кто кого съест. Я не говорю, что придумал. Сядь, покажу и тебе.
They grew up and still call those beasts by name. They argue about which would eat which. I do not tell them I made it up. Sit, I will show you too.
@slowpost 3:gold=20
Письма пишешь? Пиши. Они идут, даже когда кажется, что нет.
Do you write letters? Do. They travel even when it seems they do not.
Мне пришло письмо, отправленное {y} лет назад. От {a}. «Приезжай скорее». Я приехал. Скорее не вышло.
A letter reached me that had been sent {y} years ago. From {a}. "Come quickly." I came. It was not quickly.
{a} открыл дверь и сказал: «Ну наконец-то». Чай был ещё тёплый. Клянусь. Деньги на дорогу мне вернули, а куда мне теперь ездить? Тебе нужнее.
{a} opened the door and said: "Well, at last." The tea was still warm. I swear. They paid back my fare, but where would I travel now? You need it more.
@rootgarden 3:give=sap*2
Огород у меня неправильный. Морковь растёт вверх.
My garden is wrong. The carrots grow upwards.
Земля досталась после налёта. Под ней что-то толкается. Я сначала бился, потом стал поливать отдельно.
I got the land after a raid. Something pushes under it. At first I fought it, then I began watering it separately.
Оно перестало толкаться и держит заморозки. Мы не друзья. Но я здороваюсь. Сок, что выступает, собираю, бери, жжётся.
It stopped pushing and keeps off the frost. We are not friends. But I greet it. I collect the sap it sweats out; take some, it burns.
@countdown 3:give=notes*1
Сто сорок два. Это дни. До чего, не скажу.
One hundred and forty-two. Those are days. Until what, I will not say.
Мне в детстве нагадали число. Я считаю назад. {a} говорит, гадалка просто хотела спать и назвала первое, что пришло.
As a kitten I was told a number by a fortune-teller. I count down. {a} says she was just sleepy and said the first thing that came to mind.
А если нет? Я успел за это время больше, чем за всю жизнь до того. Может, в том и гадание. Вот записки, я тороплюсь раздать.
And if not? I have done more in this time than in my whole life before. Perhaps that is the point of the fortune. Here are my notes, I am in a hurry to give them away.
@oldknife 3:give=stilet*1
Нож? Для сыра. Только для сыра.
The knife? For cheese. Only for cheese.
Раньше он был для другого. Меня нанимали, когда договориться не выходило. Работал чисто. Последний заказ был на пекаря.
It used to be for something else. I was hired when talks failed. I worked cleanly. The last job was a baker.
Пекарь не испугался. Отрезал мне хлеба и спросил, есть ли у меня сыр. Мы дружим {y} лет. Второй нож мне ни к чему.
The baker was not frightened. Cut me some bread and asked if I had any cheese. We have been friends for {y} years. I have no use for the second knife.
@pigeonpost 2:ask=wheat*3>town
Голубь на крыше? Не трогай. Это служащий.
A pigeon on the roof? Leave it. It is an employee.
Их было сорок. Остался один, самый глупый. Потому и остался: всегда прилетает не туда. Ему бы зерна.
There were forty of them. One is left, the silliest. That is why it survived: it always flies to the wrong place. It could use some grain.
Зато из его ошибок я узнал посёлок, которого нет на картах. Там его кормят лучше, чем я. Немного ревную.
But thanks to its mistakes I learned of a settlement that is on no map. They feed it better there than I do. I am a little jealous.
@shadowdebt 3:root
Не наступай на мою тень. Знаю, глупо. Просто обойди.
Do not step on my shadow. I know it is silly. Just walk round.
Под корневым узлом тень у всех падает к нему, даже против солнца. Я постоял и ушёл. А тень отстала на шаг.
Near a root node everyone's shadow falls towards it, even against the sun. I stood there and left. My shadow lagged a step behind.
Сейчас догнала, почти. В полдень совсем незаметно. Где стоит узел, отмечу. Сруби его в пасмурный день.
It has almost caught up now. At noon you cannot tell. I will mark where the node stands. Cut it down on a cloudy day.
@halfcoin 2:word
Половинка монеты на шнурке. Вторая в посёлке {t}.
Half a coin on a string. The other half is in {t}.
Мы с {a} разрубили её, когда расходились торговать. Кто разбогатеет, пришлёт свою половину. Скажи там, что моя ещё при мне.
{a} and I cut it when we parted to trade. Whoever gets rich sends the other his half. Say there that mine is still with me.
Прислал. В письме: «Не разбогател. Просто надоело ждать». Теперь монета целая, а мы оба бедные. Приедет к весне.
It came. The letter said: "Did not get rich. Just tired of waiting." Now the coin is whole and we are both poor. {a} arrives by spring.
@appletree 2:ask=s_veg*3>give=pie*2
Яблоню посадил. Все смеются: пока вырастет, меня не будет.
I planted an apple tree. Everyone laughs: by the time it grows, I will be gone.
Мой дед посадил, я ел. Долг простой. Под ней пусто, землю жалко. Семян репы не найдётся?
My grandfather planted one, I ate from it. A simple debt. It is bare underneath, a waste of soil. You would not have turnip seeds?
В этом году было первое яблоко. Кислое, как жизнь. Разрезал на одиннадцать частей, чтобы всем. Пирог из покупных, не придирайся.
This year came the first apple. Sour as life. I cut it into eleven pieces, so there was enough for all. The pie is from bought ones, do not be picky.
@mapscar 3:town
Шрам этот как карта, говорят. Так и есть.
They say this scar looks like a map. It is one.
Мы с {a} нашли место, и бумаги не было. Он чертил ножом, я терпел. Молодые были, думали, так надёжнее.
{a} and I found a place and had no paper. {a} drew with a knife, I endured. We were young and thought it was safer.
Нож соскользнул, и дорога на шраме уводит в болото. А место было хорошее, целый посёлок. Дай лапу, покажу правильно.
The knife slipped, and the road on the scar leads into a swamp. But the place was good, a whole settlement. Give me your paw, I will show it right.
@secondsun b=3,1 3:rp=12
Тень у меня двойная в полдень. Приглядись. Нет? Ну, значит, прошло.
I have a double shadow at noon. Look closely. No? Then it has passed.
Я смотрел на солнце на спор. Выиграл котёл. Полгода видел два солнца, и второе было чёрное.
I stared at the sun on a bet. Won a cauldron. For half a year I saw two suns, and the second was black.
Чёрное не заходило ночью. Стояло низко, на севере, под землёй. Врач сказал, ожог. Я записал направление, ты возьми.
The black one did not set at night. It stood low in the north, under the ground. The doctor said it was a burn. I wrote down the direction, you take it.
@handmedown 3:skill=cook*80
Кастрюля старше меня. И умнее.
This pot is older than me. And wiser.
Бабушка готовила в ней на всю улицу. Когда улицы не стало, готовила всё равно на всю. Мы не спорили, ели.
Grandmother cooked in it for the whole street. When the street was gone, she still cooked for all of it. We did not argue, we ate.
Потом пришли новые соседи, и как раз хватило. Мера осталась прежняя. Научу: сначала считаешь пустые дома, потом режешь лук.
Then new neighbors came, and there was just enough. The measure is the same. I will teach you: first count the empty houses, then chop the onion.
@silkworm 3:give=cloth*3
Не дыши сюда. Черви простужаются.
Do not breathe in here. The worms catch cold.
Развожу шелкопряда. {a} привёз десяток в рукаве из краёв, куда теперь дороги нет. Нас за них хотели повесить.
I breed silkworms. {a} brought ten in a sleeve from a land no road leads to now. They wanted to hang us for it.
Из первого шёлка мы сделали не платок, а парус. Для лодки, которой нет. Лодка подождёт, шёлк не стареет. Вот обычная ткань, на дело.
From the first silk we made not a scarf but a sail. For a boat we do not have. The boat can wait, silk does not age. Here is ordinary cloth, for use.
@verdict 3:rep=8
Я был судьёй. Недолго. Одно дело.
I was a judge. Not for long. One case.
Двое спорили за козу. Я велел спросить козу. Она пошла к третьему, который просто стоял рядом.
Two cats were arguing over a goat. I ordered them to ask the goat. It went to a third, who was simply standing there.
Все ждали, что я отменю. Я не отменил. Третий десять лет приносит мне сыр. Думаю, я был лучшим судьёй в этих краях. Замолвлю за тебя слово.
Everyone waited for me to overrule it. I did not. The third has been bringing me cheese for ten years. I think I was the best judge in these parts. I will put in a word for you.
@bottlemsg 2:ask=flask*2>give=water*4
В реку ничего не бросай. Кроме бутылок.
Throw nothing in the river. Except bottles.
Я пускаю бутылки с вопросом: «Как там внизу?» Уже триста. Фляг бы пустых, скоро кончатся.
I send bottles with a question: "How is it downstream?" Three hundred so far. I could use empty flasks, I am running out.
Ответ пришёл один. Против течения, представь. Там было написано: «Громко». Я больше не спрашиваю. Воду теперь кипячу.
One answer came. Against the current, imagine. It said: "Loud." I do not ask any more. I boil my water now.
@puppetmaker 3:give=am_luck*1
Куклу хочешь? Нет, эту нельзя. Эта смотрит.
Want a doll? No, not that one. That one is looking.
Делал кукол для котят. Для одного сделал рыцаря, доброго. Котёнок сказал: «Он просил не закрывать ему глаза».
I made dolls for kittens. For one I made a knight, a kind one. The kitten said: "He asked me not to close his eyes."
Я нарисовал рыцарю открытые. Утром он стоял у окна, лицом на дорогу. С тех пор налёты нас обходят. Возьми монету, он велел. Шучу. Наверное.
I painted the knight's eyes open. In the morning it stood at the window, facing the road. Raids have passed us by since. Take this coin, he told me to. Joking. Probably.
@fogwife 3:san=14
В туман у меня хорошее настроение. Знаю, у всех наоборот.
Fog puts me in a good mood. I know, everyone else is the opposite.
В тумане не видно, кто пришёл, пока не подойдёт близко. И секунду можно думать, что это {a}.
In fog you cannot see who is coming until they are close. And for a second you can think it is {a}.
Однажды из тумана вышел ты. Я и тебе обрадовался. Видишь, секунда бывает длинной. Посидим, пока не разойдётся.
Once it was you who came out of the fog. I was glad of you too. You see, a second can be long. Let us sit until it clears.
@oathlist 2:ask=ink*1>skill=lead*80
У меня записано всё, что мне обещали. Два свитка.
I have written down everything I was ever promised. Two scrolls.
Сначала записывал из злости. Потом заметил, что исполнено больше, чем нет. Просто исполненное я не вычёркивал. Чернил бы, вычеркнуть.
At first I wrote out of spite. Then I noticed that more had been kept than not. I just never crossed out the kept ones. I need ink to cross them out.
Осталось три. Один из них мой, сам себе обещал. Начну с него. Возьми совет: чужие обещания пиши карандашом, свои чернилами.
Three are left. One is mine, a promise to myself. I will start with that. Take my advice: write other cats' promises in pencil, your own in ink.
@glovefinder 3:give=leather*4
Рукавицу не терял? Левую? Жаль, левых у меня много.
Have you lost a mitten? A left one? Pity, I have plenty of left ones.
Подбираю потерянное. Вешаю на забор. За {y} лет забрали четыре вещи. И один раз забор обняли.
I pick up lost things. I hang them on the fence. In {y} years four have been claimed. And once somebody hugged the fence.
Кто-то узнал шарф. Стоял долго. Шарф не взял, сказал: «Пусть висит, ему тут не одиноко». Кожу вот возьми, она ничья.
Someone recognised a scarf. Stood there a long time. Did not take it, said: "Let it hang, it is not lonely here." Take this leather, it is nobody's.
@tunnelrat 3:cache
Ход под посёлком есть. Был. Я его закопал. Почти весь.
There is a tunnel under the settlement. Was. I filled it in. Almost all of it.
Мы с {a} рыли его котятами, чтобы ходить друг к другу ночью. Взрослые искали воров. Два года искали.
{a} and I dug it as kittens, to visit each other at night. The grown-ups were hunting for thieves. For two years.
Один ход мы вели дальше, в поле. Склад у нас там был: сокровища, оборона мира. Наверное, цело. Забирай, мы выросли.
One branch we dug further, into the field. We had a store there: treasure, the defense of the world. It must be intact. Take it, we have grown up.
@dreamseller 2:ask=tea*2>san=20
Сон хочешь? Недорого. Хороший, про лето.
Want a dream? Not expensive. A good one, about summer.
Рассказываю сны тем, кто не спит. Свои кончились, беру у котят. Чаю бы: голос садится к утру.
I tell dreams to those who cannot sleep. I ran out of my own and borrow from kittens. Some tea would help: my voice goes by morning.
Одному старику я рассказал сон, который он сам мне рассказал в детстве. Он не узнал. Сказал: «Вот это сон». И заснул.
I told an old cat a dream he had told me himself when I was a kitten. He did not recognise it. Said: "Now that is a dream." And fell asleep.
@nogrudge 3:skill=trade*50
Вон тот, у колодца, разорил меня дочиста. Помаши ему.
That one by the well ruined me completely. Wave to him.
Я три года придумывал месть. Подробно, с чертежами. Когда закончил, понял, что стал неплохо чертить.
I spent three years planning revenge. In detail, with drawings. When I finished, I realised that I had become rather good at drawing.
Дом ему потом сам и начертил. Взял втридорога. Он знает, и я знаю. Мы оба довольны, а это и есть хорошая цена.
Later I drew up his house myself. Charged him triple. He knows it, and I know it. We are both pleased, and that is what a good price is.
`;
const LIVES = LIFE_SRC.trim().split(/\n(?=@)/).map(b => { const l = b.split('\n'), h = l[0].slice(1).split(' '), o = { id: h[0], ru: [l[1], l[3], l[5]], en: [l[2], l[4], l[6]], n: l.length }; for (const w of h.slice(1)) { if (w.startsWith('b=')) o.b = w.slice(2).split(',').map(Number); else if (w.startsWith('r=')) o.r = w.slice(2).split(','); else { const [p, e] = w.split(':'); o.p = +p; [o.e, o.w] = e.split('>'); } } return o; }), LIFEM = Object.fromEntries(LIVES.map(s => [s.id, s]));
