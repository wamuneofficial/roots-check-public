'use strict';
// ================= СТРАНИЦЫ ДНЕВНИКА: рус/англ рядом, в en.js не нужны =================
// @закладка имя рисунок; строки: заголовок рус | англ, текст рус, текст англ, приписка нового хозяина рус | англ, строка при слабом разуме рус | англ
// чернила: {r:угроза} {g:рецепт, трава} {b:ремесло, техника}. Рисунок: i предмет, b блок, m существо, o объект, * на весь лист
const DIA_SRC = `
@0 first i:bag
Сумка нашла кота | The bag has found a cat
Раз ты это читаешь, у сумки новый кот. Я был {b:переписчиком}. Пустые листы твои, бумага терпит. Только страниц не вырывай. Я вырвал одну.
If you are reading this, the bag has a new cat. I was a {b:scribe}. The empty sheets are yours, paper is patient. Just do not tear pages out. I tore out one.
Теперь это мой дневник. | This is my diary now.
Он читает через твоё плечо | He is reading over your shoulder
@0 fire b:campfire
Сначала огонь | Fire first
Собери {g:ветки и камни}, кусты и россыпи поддаются голым лапам. Потом костёр. Где горит твой огонь, туда ты и вернёшься, что бы ни случилось.
Gather {g:sticks and stones}; bushes and scree give way to bare paws. Then a campfire. Where your fire burns, there you will return, whatever happens.
Костёр горит. Пахнет домом. | The fire is burning. It smells like home.
Огонь тоже смотрит. Но по-доброму | Fire watches too. But kindly
@0 water i:water
Вода и живот | Water and the belly
{r:Из луж не пей}. Набери во фляги и подержи у огня: {g:чистая вода} стоит ожидания. Сырое мясо тоже сперва на угли.
{r:Do not drink from puddles}. Fill your flasks and hold them by the fire: {g:clean water} is worth the wait. Raw meat goes on the coals first too.
Кипячёная живот не крутит. Проверено. | Boiled water does not twist the belly. Tested.
В глубине воды кто-то пьёт тебя | Deep in the water someone drinks you
@0 mind i:p_calm
Разум уходит молча | The mind leaves silently
Голод слышно, а {r:разум} уходит молча. Его точат темнота, непогода и одиночество. Возвращают {g:огонь, сон, разговор} и ясное небо.
Hunger can be heard, but {r:the mind} leaves silently. Darkness, bad weather and loneliness wear it away. {g:Fire, sleep, talk} and a clear sky bring it back.
Внутри было темно. Выход нашёлся. | It was dark inside. There was a way out.
Ниже тридцати буквы честнее | Below thirty the letters are more honest
@0 choice i:toolset
На всё жизни не хватит | One life is not enough
Кто хорошо куёт, тот плохо крадётся. Выбери {b:два-три дела} и держись их. Остальное купи, выменяй или найми.
He who forges well sneaks badly. Choose {b:two or three trades} and hold to them. Buy, barter or hire the rest.
Путь выбран. Свернуть не запрещено. | The path is chosen. Turning off is not forbidden.
Я выбрал вниз | I chose down
@0 plan *plan
Первый дом | The first house
{b:Семь шагов на пять}. Лежанка у дальней стены, сундук рядом, верстак у окна. Костёр снаружи, чтобы видеть его с порога.
{b:Seven steps by five}. The bed by the far wall, a chest beside it, a workbench by the window. The campfire outside, so you can see it from the doorstep.
Свой вышел кривее. Зато свой. | Mine came out crooked. But it is mine.
На плане одна дверь. Входило двое | One door on the plan. Two came in
@1 knights m:squire
Железные | The iron ones
{r:Рыцари} пусты. В латах только корень, он помнит, как ходить. В лоб не лезь: дождись замаха, отступи, ударь. Боятся {g:огня и гербицида}.
{r:The knights} are hollow. There is only root in the armor, it remembers how to walk. Do not charge: wait for the swing, step back, strike. They fear {g:fire and herbicide}.
Внутри и правда листья. | It really is leaves inside.
На латах имена. Одно моё | There are names on the armor. One is mine
@1 raids o:root
Корни идут рядами | The roots march in ranks
{r:Налёт} зреет сам, день за днём. Стены его держат, {g:срубленный корневой узел} ослабляет. На холме ты бьёшь сильнее, в низине слабее.
{r:A raid} ripens by itself, day after day. Walls hold it, {g:a root node cut down} weakens it. On a hill you hit harder, in a hollow weaker.
Узел срублен. Они это чувствуют. | A node is cut. They can feel it.
Узлы это пальцы. Посчитай, сколько рук | The nodes are fingers. Count the hands
@1 theft i:jewel
Чужое | What is not yours
Красть можно, {r:попадаться нельзя}. Весть едет с почтальоном от рынка к рынку, и двери закрываются одна за другой. Плати или жди.
You may steal, {r:you may not be caught}. Word travels with the postman from market to market, and doors close one by one. Pay or wait.
Лапа дрожала. Вещь оказалась тяжёлой. | My paw shook. The thing turned out to be heavy.
Почтальон знает и то, чего ты не сделал | The postman knows even what you have not done
@1 sky b:lrod
Небо и крыша | Sky and roof
В {r:грозу} уходи под крышу: и молния не достанет, и разум цел. Двор бережёт {b:громоотвод}, он ещё и копит заряд.
In {r:a storm} get under a roof: lightning will not reach you, and your mind stays whole. The yard is guarded by {b:a lightning rod}, and it stores the charge too.
Гроза прошла над головой. Уши звенят. | The storm passed overhead. My ears are ringing.
Гром это шаги, только сверху | Thunder is footsteps, only from above
@1 house b:post
Дом слышно | A house can be heard
Перекрытие держится на три шага от стены, дальше ставь {b:опору}. Второй этаж любит камень. {r:Дом трещит}, прежде чем упасть. Слушай его.
A ceiling holds for three steps from a wall, beyond that set {b:a post}. The second floor likes stone. {r:A house creaks} before it falls. Listen to it.
Второй этаж стоит. Сверху видно дальше. | The second floor stands. You can see farther from up there.
Под полом ещё один этаж. Ты его не строил | There is one more floor below. You did not build it
@1 winter i:furcoat
Шесть белых дней | Six white days
Зима длится {r:шесть дней} и ничего не отдаёт. Нужны дрова, {g:шуба}, солонина. Грядки спят, а есть хочется так же.
Winter lasts {r:six days} and gives nothing back. You need firewood, {g:a fur coat}, salted meat. The beds sleep, and hunger does not.
Перезимовали. | We made it through the winter.
Снег помнит следы, которых не было | Snow remembers tracks that never were
@1 torn i:paper
Вырванный лист | The torn page
Здесь был лист. Он вырван, и вырван ровно, без спешки. На корешке осталось несколько букв: {r:«не смотри ему в»}.
There was a page here. It is torn out, neatly, without haste. A few words are left by the spine: {r:"do not look him in the"}.
-
Он внизу. Я отнёс лист туда, где его прочтут | It is below. I took the page where it will be read
@1 inside *knight
Набросок по памяти | A sketch from memory
Шлем пустой, внутри вьётся стебель. {r:Замах виден заранее}: плечо идёт назад. В этот миг шаг вбок дороже щита.
The helmet is empty, a stem coils inside. {r:The swing shows early}: the shoulder goes back. At that moment a sidestep is worth more than a shield.
Плечо. Всё время смотрю на плечо. | The shoulder. I keep watching the shoulder.
Он позировал | He was posing
@2 heal i:p_heal
Лечебный отвар | Healing brew
{g:Зверобой два, полынь одна}, чистая вода, стойка алхимика. Полчаса. Две склянки всегда держи при себе, лучше три.
{g:Two St. John's wort, one wormwood}, clean water, an alchemy stand. Half an hour. Always keep two flasks on you, better three.
Горько. Работает. | Bitter. It works.
Сердцевина корня в золоте бьётся дальше. Носи у сердца | A root core set in gold keeps beating. Wear it at your heart
@2 calmh i:h_mount
Настой спокойствия | Calming tincture
{g:Полынь две, каменный шалфей один}, вода. Нет их под лапой, возьми две {g:валерианы}. Пей раньше, чем поползут буквы.
{g:Two wormwood, one stone sage}, water. If there is none at hand, take two {g:valerian}. Drink it before the letters start to crawl.
Лапы больше не дрожат. | My paws no longer shake.
Золото и пять шалфеев: амулет тишины. Носи, когда Он близко | Gold and five sage: the amulet of silence. Wear it when He is near
@2 anti i:h_swamp
Болото лечит | The marsh heals
Чем травит, тем и лечит: {g:болотный глаз и зверобой} на чистой воде дают {g:противоядие}. Снимает хворь и кровь.
What poisons also cures: {g:bog eye and St. John's wort} in clean water give {g:an antidote}. It clears sickness and bleeding.
Отпустило. Запомнить вкус и не вспоминать. | It let go. Remember the taste and do not recall it.
Чёрный шип и два болотных глаза: ночь тебя не увидит | A black thorn and two bog eyes: the night will not see you
@2 weed i:herbicide
Средство от сорняков | Herbicide
{g:Ядовитый сок} с рыцарей, две соли, {g:огнецвет} из пустыни. Склянка в толпу, и {r:ряды вянут}. Меч так не умеет.
{g:Poisonous sap} from the knights, two salts, {g:fireblossom} from the desert. One flask into the crowd, and {r:the ranks wither}. A sword cannot do that.
Пахнет, как скошенный луг. Жутко. | It smells like a mown meadow. Eerie.
Он помнит, как пахнет скошенный луг | He remembers the smell of a mown meadow
@2 food i:stew
Горячее | Something hot
{g:Похлёбка, уха, пирог} держат дольше сырого и греют разум. Рыба клюёт по часам: щука на рассвете, сом ночью, ледянка зимой.
{g:Stew, fish soup, pie} last longer than raw food and warm the mind. Fish bite by the clock: pike at dawn, catfish at night, icefish in winter.
Три рыбы, три характера. | Three fish, three tempers.
Одну миску ставь лишнюю. Он приходит голодным | Set one extra bowl. He comes hungry
@2 herbs *herbs
Гербарий | Herbarium
{g:Каждый край растит своё}. Суши в тени и не путай мешочки.
{g:Every land grows its own}. Dry them in the shade and do not mix up the pouches.
Семь из семи. Пахнет вся сумка. | Seven of seven. The whole bag smells.
Восьмая растёт там, где нет края | The eighth grows where there is no land
@3 desk b:desk
Стол и бумага | Desk and paper
Начни со {b:стола}. Разбери вещь на части, запиши, и она станет знанием. Первый раз даёт больше, чем пятый.
Start with {b:a desk}. Take a thing apart, write it down, and it becomes knowledge. The first time gives more than the fifth.
Первая технология. Чернила не кончаются, мысли тоже. | The first technology. The ink does not run out, nor do the thoughts.
Разбери и меня | Take me apart too
@3 trade i:gold
Рынок помнит лица | Markets remember faces
Вези туда, где ждут. {b:Цена падает} с каждой проданной вещью, а время её поднимает. Не вываливай всё сразу.
Carry goods where they are wanted. {b:The price falls} with every thing sold, and time lifts it back. Do not dump everything at once.
Первые монеты. Лёгкие, а сумка тяжелее. | First coins. Light, yet the bag is heavier.
Монета смотрит обеими сторонами | A coin looks with both its sides
@3 folk b:bed
Кому жить рядом | Who lives beside you
Коту нужны {b:лежанка под крышей}, еда и плата в срок. Тогда он работает. И спрашивай котов о жизни: у каждого своя история.
A cat needs {b:a bed under a roof}, food and pay on time. Then he works. And ask cats about their lives: each has a story.
Теперь у огня нас больше одного. | There is more than one of us by the fire now.
Пересчитай их ночью. Дважды | Count them at night. Twice
@3 power b:windmill
Ток | Power
Ветер, пар, солнце: {b:ток} делает за ночь то, что лапы за неделю. А дальше начинается то, чего я не застал: {b:машина, которая считает}.
Wind, steam, sun: {b:power} does in a night what paws do in a week. And beyond that begins what I never saw: {b:a machine that counts}.
Гудит. Ровно, как мурлыканье. | It hums. Evenly, like purring.
Они гудят в одной ноте с корнями | They hum the same note as the roots
@3 stars b:scope
Звёзды и Провал | The stars and the Rift
Звёзды запиши через {b:телескоп}, счёт поручи {b:машине}. Вместе они укажут {r:Провал}. Я искал его ногами, это дольше.
Write down the stars through {b:a telescope}, leave the sums to {b:a machine}. Together they will point to {r:the Rift}. I looked for it on foot, which takes longer.
Одно созвездие есть. Остальные ждут своего времени года. | One constellation is done. The others wait for their season.
Печать открывает нота. Веко держат четыре опоры | A note opens the seal. Four pillars hold the eyelid
@3 lands i:boat
Семь краёв | Seven lands
{g:Лес кормит}, равнины растят, снега молчат, {g:пустыня платит}, болото лечит, горы куют. {r:Гниль} зовёт. Не отвечай.
{g:The forest feeds}, the plains grow, the snows are silent, {g:the desert pays}, the swamp heals, the mountains forge. {r:The Blight} calls. Do not answer.
Все семь пройдены. Сапоги можно выбросить. | All seven crossed. The boots can go.
Краёв восемь | There are eight
`;
const DIA_TORN = { t: ['Вырванный лист найден', 'The torn page, found'], x: ['Глаз закрыт, пока целы {b:четыре опоры}. Бей их по шву у самого пола, там они {r:полые}. Глаз откроется, и тогда бей тем, чем {g:травят сорняк}. Опоры вырастут снова. В кольце всегда есть разрыв, иди в него.', 'The eye is shut while {b:four pillars} stand. Strike them along the seam by the floor, they are {r:hollow} there. The eye will open, then use what {g:kills weeds}. The pillars will grow again. The ring always has a gap, walk into it.'], n: ['Лист лежал внизу, у входа. Переписчик сидел к Нему спиной.', 'The page lay below, by the entrance. The scribe sat with his back to Him.'], m: ['Я тоже это читал. И всё равно посмотрел', 'I read this too. And looked anyway'] };
const DIA_PAGES = DIA_SRC.trim().split(/\n(?=@)/).map(b => { const l = b.split('\n'), h = l[0].slice(1).split(' '), two = s => s === '-' ? null : s.split(' | '); return { tab: +h[0], id: h[1], s: h[2], t: two(l[1]), x: [l[2], l[3]], n: two(l[4]), m: two(l[5]), k: l.length }; });
