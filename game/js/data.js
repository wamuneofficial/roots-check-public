'use strict';
// ================= ПРЕДМЕТЫ =================
const ITEMS = {};
// имя, вес, базовая цена, категория, форма значка, цвет, свойства
function I(id, name, w, price, cat, ic, col, p) { ITEMS[id] = Object.assign({ id, name, w, price, cat, ic, col: col || '#8f8f93' }, p); }
// сырьё
I('wood', 'Бревно', 2, 3, 'raw', 'log', '#8a6f55'); I('stick', 'Ветка', .3, 1, 'raw', 'stick', '#8a6f55'); I('fiber', 'Волокно', .1, 1, 'raw', 'fiber', '#8fa07a');
I('stone', 'Камень', 2, 2, 'raw', 'stone', '#9a9aa0'); I('clay', 'Глина', 1.5, 3, 'raw', 'lump', '#b07a5c'); I('sand', 'Песок', 1.5, 2, 'raw', 'sack', '#cdb98a');
I('coal', 'Уголь', 1, 6, 'raw', 'lump', '#2c2b33'); I('copper_ore', 'Медная руда', 2, 5, 'raw', 'ore', '#c27b4c'); I('iron_ore', 'Железная руда', 2, 7, 'raw', 'ore', '#8a93a3');
I('gold_ore', 'Золотая руда', 2, 24, 'raw', 'ore', '#d9a63a'); I('quartz', 'Кварц', 1, 16, 'raw', 'crystal', '#bcd3de'); I('salt', 'Соль', .5, 6, 'raw', 'sack', '#e9e9ee');
I('resin', 'Смола', .3, 4, 'raw', 'drop', '#b8792f'); I('hide', 'Шкура', 1, 9, 'raw', 'hide', '#8c6a4f');
// материалы
I('plank', 'Доска', 1, 4, 'mat', 'plank', '#a98a68'); I('brick', 'Кирпич', 1.5, 6, 'mat', 'brick', '#b0644c'); I('glass', 'Стекло', 1, 11, 'mat', 'pane', '#bcd3de');
I('copper', 'Медный слиток', 1.5, 20, 'mat', 'ingot', '#c27b4c'); I('iron', 'Железный слиток', 1.5, 28, 'mat', 'ingot', '#9aa3b2'); I('steel', 'Сталь', 1.5, 52, 'mat', 'ingot', '#5f6b7d'); I('gold', 'Золотой слиток', 1.5, 75, 'mat', 'ingot', '#d9a63a');
I('cloth', 'Ткань', .4, 10, 'mat', 'cloth', '#c9c2b2'); I('leather', 'Кожа', .7, 18, 'mat', 'hide', '#6d4c38'); I('rope', 'Верёвка', .4, 6, 'mat', 'rope', '#b59f74');
I('paper', 'Бумага', .1, 6, 'mat', 'paper', '#eceae0'); I('ink', 'Чернила', .2, 13, 'mat', 'bottle', '#25242c');
I('parts', 'Механизм', 1, 54, 'mat', 'gear', '#8d95a1'); I('wire', 'Провод', .3, 22, 'mat', 'coil', '#c27b4c'); I('battery', 'Аккумулятор', 1.5, 98, 'mat', 'battery', '#5f6b7d'); I('circuit', 'Микросхема', .1, 155, 'mat', 'chip', '#3f6b52'); I('lens', 'Линза', .4, 42, 'mat', 'lens', '#bcd3de');
// товары
I('pottery', 'Керамика', 1, 17, 'good', 'pot', '#b0644c'); I('clothes', 'Одежда', .8, 38, 'good', 'coat', '#7d8796'); I('jewel', 'Украшение', .1, 145, 'good', 'ring', '#d9a63a'); I('toolset', 'Набор инструментов', 2, 62, 'good', 'hammer', '#8d95a1');
// еда: food, water, sanity, hp; rot - доля порчи в день
I('berry', 'Ягоды', .1, 2, 'food', 'berry', '#a8323c', { food: 6, water: 3, rot: .14 }); I('mushroom', 'Грибы', .1, 3, 'food', 'mushroom', '#a98a68', { food: 6, san: -1, rot: .14 });
I('meat', 'Сырое мясо', .7, 7, 'food', 'meat', '#b04a4a', { food: 12, raw: 1, rot: .22 }); I('fish', 'Рыба', .6, 6, 'food', 'fish', '#8fa5b3', { food: 10, raw: 1, rot: .22 });
I('wheat', 'Пшеница', .3, 3, 'food', 'wheat', '#d1ab4e', { food: 3, rot: .01 }); I('veg', 'Репа', .4, 4, 'food', 'veg', '#b98aa8', { food: 9, water: 3, rot: .05 }); I('cfruit', 'Плод кактуса', .3, 6, 'food', 'fruit', '#c2577a', { food: 7, water: 12, rot: .08 });
I('honey', 'Мёд', .5, 15, 'food', 'honey', '#d99b2b', { food: 14, san: 4, hp: 3 }); I('spice', 'Пряности', .1, 22, 'food', 'sack', '#b5532c'); I('flour', 'Мука', .5, 6, 'food', 'sack', '#efe9d9');
I('roast', 'Жареное мясо', .5, 13, 'dish', 'meat', '#7a4a30', { food: 32, san: 2, rot: .08 }); I('ffish', 'Рыба на углях', .5, 11, 'dish', 'fish', '#a9763f', { food: 27, san: 2, rot: .1 });
I('soup', 'Грибной суп', .6, 15, 'dish', 'bowl', '#a98a68', { food: 28, water: 18, san: 5, rot: .1 }); I('stew', 'Мясная похлёбка', .7, 26, 'dish', 'bowl', '#8c4a34', { food: 50, water: 15, san: 7, hp: 8, rot: .1, buff: ['warm', 6] });
I('bread', 'Хлеб', .4, 11, 'dish', 'bread', '#c08d4d', { food: 26, rot: .03 }); I('pie', 'Ягодный пирог', .6, 44, 'dish', 'pie', '#a8323c', { food: 42, san: 14, rot: .06 });
I('salted', 'Солонина', .5, 17, 'dish', 'meat', '#8c5a50', { food: 26, water: -6 }); I('tea', 'Травяной чай', .4, 14, 'dish', 'cup', '#7d9a5e', { water: 34, san: 16, buff: ['warm', 4] });
I('ale', 'Эль', .6, 20, 'dish', 'mug', '#d1a04e', { water: 14, food: 6, san: 20, buff: ['tipsy', 2] }); I('hotpot', 'Кочевой котёл', .8, 44, 'dish', 'bowl', '#b5532c', { food: 55, water: 20, san: 10, buff: ['warm', 14] });
I('spiced', 'Рыба в пряностях', .6, 48, 'dish', 'fish', '#b5532c', { food: 46, san: 9, buff: ['swift', 6], rot: .05 }); I('feast', 'Пир странника', 1.2, 120, 'dish', 'pie', '#d9a63a', { food: 90, water: 40, san: 40, hp: 40, buff: ['might', 12], rot: .04 });
// вода
I('flask', 'Пустая фляга', .2, 11, 'misc', 'flask', '#7d8796'); I('rawwater', 'Сырая вода', .6, 2, 'drink', 'flask', '#7f9468', { water: 32, sick: .4 }); I('water', 'Чистая вода', .6, 4, 'drink', 'flask', '#7fa8bf', { water: 40 });
// травы
I('h_forest', 'Зверобой', .05, 6, 'herb', 'herb', '#c9a63a', { biome: 0 }); I('h_plains', 'Полынь', .05, 6, 'herb', 'herb', '#94a08a', { biome: 1 }); I('h_snow', 'Ледяной мох', .05, 11, 'herb', 'herb', '#8fb7c9', { biome: 2 });
I('h_desert', 'Огнецвет', .05, 12, 'herb', 'herb', '#c9553a', { biome: 3 }); I('h_swamp', 'Болотный глаз', .05, 10, 'herb', 'herb', '#6f8a4e', { biome: 4 }); I('h_mount', 'Каменный шалфей', .05, 10, 'herb', 'herb', '#8d85a8', { biome: 5 }); I('h_blight', 'Чёрный шип', .05, 24, 'herb', 'herb', '#3b2b45', { biome: 6 });
// зелья
I('p_heal', 'Лечебный отвар', .3, 32, 'potion', 'potion', '#b03a44', { hp: 45 }); I('p_calm', 'Настой спокойствия', .3, 36, 'potion', 'potion', '#6c8fb5', { san: 45 }); I('p_warm', 'Согревающий настой', .3, 28, 'potion', 'potion', '#d98a3a', { buff: ['warm', 24] });
I('p_might', 'Зелье силы', .3, 52, 'potion', 'potion', '#8a3f6a', { buff: ['might', 8] }); I('p_swift', 'Зелье скорости', .3, 48, 'potion', 'potion', '#c9b13a', { buff: ['swift', 8] }); I('p_shade', 'Зелье тени', .3, 66, 'potion', 'potion', '#3b3a4a', { buff: ['shade', 5] });
I('p_anti', 'Противоядие', .3, 24, 'potion', 'potion', '#6f8a4e', { cure: 1 }); I('herbicide', 'Гербицид', .4, 46, 'throw', 'bomb', '#6f8a4e', { dmg: 45, plant: 3 }); I('bomb', 'Пороховая бомба', .8, 60, 'throw', 'bomb', '#2c2b33', { dmg: 70, plant: 1 });
// инструменты: tool, tier, dmg, dur
I('knife', 'Нож', .4, 12, 'tool', 'knife', '#a7acb5', { tool: 'knife', tier: 1, dmg: 9, spd: .32, dur: 400 });
I('axe1', 'Каменный топор', 1.6, 14, 'tool', 'axe', '#9a9aa0', { tool: 'axe', tier: 2, dmg: 12, spd: .55, dur: 140 }); I('axe2', 'Железный топор', 2, 80, 'tool', 'axe', '#9aa3b2', { tool: 'axe', tier: 3, dmg: 18, spd: .5, dur: 420 }); I('axe3', 'Стальной топор', 2, 170, 'tool', 'axe', '#5f6b7d', { tool: 'axe', tier: 4, dmg: 25, spd: .46, dur: 1100 });
I('pick1', 'Каменная кирка', 1.8, 14, 'tool', 'pick', '#9a9aa0', { tool: 'pick', tier: 2, dmg: 10, spd: .6, dur: 140 }); I('pick2', 'Железная кирка', 2.2, 98, 'tool', 'pick', '#9aa3b2', { tool: 'pick', tier: 3, dmg: 15, spd: .55, dur: 420 }); I('pick3', 'Стальная кирка', 2.2, 180, 'tool', 'pick', '#5f6b7d', { tool: 'pick', tier: 4, dmg: 20, spd: .5, dur: 1100 });
I('rod', 'Удочка', .8, 16, 'tool', 'rod', '#8a6f55', { tool: 'rod', tier: 1, dur: 90 });
I('spear', 'Копьё', 1.5, 22, 'weapon', 'spear', '#9a9aa0', { dmg: 17, spd: .5, reach: 1.9, dur: 170 }); I('sword1', 'Железный меч', 2, 115, 'weapon', 'sword', '#9aa3b2', { dmg: 28, spd: .4, reach: 1.5, dur: 500 }); I('sword2', 'Стальной меч', 2, 250, 'weapon', 'sword', '#5f6b7d', { dmg: 42, spd: .38, reach: 1.6, dur: 1200 });
I('bow', 'Лук', 1, 40, 'weapon', 'bow', '#8a6f55', { dmg: 20, spd: .75, ranged: 1, dur: 260 }); I('arrow', 'Стрела', .05, 2, 'ammo', 'arrow', '#9a9aa0');
I('blade', 'Клинок резонанса', 1.8, 1900, 'weapon', 'sword', '#e8f0f4', { dmg: 88, spd: .32, reach: 2, dur: 9999, plant: 1.6 });
// одежда
I('hoodie', 'Кофта с капюшоном', 1, 20, 'body', 'coat', '#8e2530', { slot: 'body', arm: 1, warm: 8 }); I('furcoat', 'Меховой тулуп', 3, 95, 'body', 'coat', '#8c6a4f', { slot: 'body', arm: 4, warm: 28 });
I('larmor', 'Кожаный доспех', 4, 110, 'body', 'armor', '#6d4c38', { slot: 'body', arm: 12, warm: 10 }); I('iarmor', 'Железный доспех', 9, 290, 'body', 'armor', '#9aa3b2', { slot: 'body', arm: 25, warm: 4 }); I('sarmor', 'Стальной доспех', 10, 600, 'body', 'armor', '#5f6b7d', { slot: 'body', arm: 38, warm: 6 });
I('hat', 'Шапка', .3, 26, 'head', 'hat', '#8c6a4f', { slot: 'head', arm: 1, warm: 10 }); I('ihelm', 'Железный шлем', 2, 120, 'head', 'helm', '#9aa3b2', { slot: 'head', arm: 9, warm: 2 }); I('shelm', 'Стальной шлем', 2, 250, 'head', 'helm', '#5f6b7d', { slot: 'head', arm: 15, warm: 2 });
I('bag', 'Сумка', .5, 32, 'bag', 'bag', '#8c6a4f', { slot: 'bag', carry: 8 }); I('pack', 'Рюкзак', 1.2, 75, 'bag', 'bag', '#6d4c38', { slot: 'bag', carry: 26 }); I('bigpack', 'Походный короб', 2, 210, 'bag', 'bag', '#5f6b7d', { slot: 'bag', carry: 50 });
I('am_calm', 'Амулет тишины', .1, 180, 'amulet', 'amulet', '#6c8fb5', { slot: 'amulet', calm: .35 }); I('am_life', 'Амулет сердцевины', .1, 320, 'amulet', 'amulet', '#b03a44', { slot: 'amulet', regen: 1.2 }); I('am_luck', 'Монета удачи', .1, 260, 'amulet', 'amulet', '#d9a63a', { slot: 'amulet', luck: .12 });
// семена
I('s_wheat', 'Семена пшеницы', .02, 2, 'seed', 'seed', '#d1ab4e', { crop: 'wheat' }); I('s_veg', 'Семена репы', .02, 3, 'seed', 'seed', '#b98aa8', { crop: 'veg' }); I('s_herb', 'Семена трав', .02, 7, 'seed', 'seed', '#6f8a4e', { crop: 'h_plains' });
// трофеи и финал
I('scrap', 'Обломок доспеха', 1.2, 10, 'loot', 'plate', '#8d95a1'); I('sap', 'Ядовитый сок', .2, 18, 'loot', 'drop', '#6f8a4e'); I('core', 'Сердцевина корня', 1, 160, 'loot', 'core', '#7fa04e'); I('seal', 'Печать ордена', .2, 220, 'loot', 'seal', '#a8323c'); I('voidshard', 'Осколок пустоты', .3, 340, 'loot', 'crystal', '#25242c');
I('notes', 'Научные заметки', .1, 38, 'misc', 'paper', '#eceae0', { rp: 12 }); I('blueprint', 'Чертёж', .1, 30, 'misc', 'scroll', '#6c8fb5'); I('resonator', 'Резонатор', 6, 4000, 'quest', 'device', '#d9a63a');
I('crownseed', 'Семя Безмолвного', .5, 9000, 'quest', 'core', '#e8f0f4');
const CATS = { raw: 'Сырьё', mat: 'Материалы', good: 'Товары', food: 'Продукты', dish: 'Блюда', drink: 'Вода', herb: 'Травы', potion: 'Зелья', throw: 'Метательное', tool: 'Инструменты', weapon: 'Оружие', ammo: 'Боеприпасы', body: 'Одежда', head: 'Голова', bag: 'Сумки', amulet: 'Амулеты', seed: 'Семена', loot: 'Трофеи', misc: 'Разное', quest: 'Особое' };
const iname = id => ITEMS[id] ? ITEMS[id].name : id;
const isFood = id => { const c = ITEMS[id].cat; return (c === 'food' || c === 'dish') && ITEMS[id].food > 0; };

// ================= БИОМЫ =================
const BIO = { forest: 0, plains: 1, snow: 2, desert: 3, swamp: 4, mount: 5, blight: 6 };
const BIOMES = [
  { id: 'forest', name: 'Лес', bg: [234, 237, 230], tick: [193, 203, 186], temp: 14, herb: 'h_forest', step: 1, san: 0 },
  { id: 'plains', name: 'Равнины', bg: [242, 240, 226], tick: [207, 203, 168], temp: 16, herb: 'h_plains', step: 1, san: .15 },
  { id: 'snow', name: 'Снега', bg: [250, 252, 253], tick: [218, 227, 233], temp: -12, herb: 'h_snow', step: .88, san: -.1 },
  { id: 'desert', name: 'Пустыня', bg: [243, 234, 214], tick: [217, 201, 165], temp: 34, herb: 'h_desert', step: .92, san: -.15 },
  { id: 'swamp', name: 'Болото', bg: [221, 225, 212], tick: [174, 184, 158], temp: 13, herb: 'h_swamp', step: .8, san: -.4 },
  { id: 'mount', name: 'Горы', bg: [226, 226, 229], tick: [188, 188, 194], temp: 2, herb: 'h_mount', step: .92, san: -.05 },
  { id: 'blight', name: 'Гниль', bg: [58, 55, 64], tick: [104, 98, 114], temp: 8, herb: 'h_blight', step: .9, san: -1.4 },
  { id: 'cave', name: 'Корневые глубины', bg: [44, 43, 50], tick: [78, 76, 88], temp: 8, herb: 'mushroom', step: 1, san: -.7 },
  { id: 'void', name: 'Пустота', bg: [5, 5, 8], tick: [60, 60, 70], temp: 0, herb: 'h_blight', step: 1, san: -1.2 },
];

// ================= ОБЪЕКТЫ МИРА =================
// tree: сквозь него можно пройти; slow: множитель скорости в этой клетке. solid у дерева остаётся для стрел, стройки и рубки
const OBJ = [null]; const O = {};
function ob(id, name, p) { p.id = id; p.name = name; O[id] = OBJ.length; OBJ.push(p); }
ob('pine', 'Сосна', { hp: 60, tool: 'axe', solid: 1, tree: 1, slow: .5, skill: 'wood', regrow: 6, drop: [['wood', 3, 5], ['stick', 1, 3], ['resin', 0, 1]] });
ob('oak', 'Дуб', { hp: 80, tool: 'axe', solid: 1, tree: 1, slow: .5, skill: 'wood', regrow: 7, drop: [['wood', 4, 6], ['stick', 2, 3]] });
ob('snowpine', 'Заснеженная ель', { hp: 60, tool: 'axe', solid: 1, tree: 1, slow: .45, skill: 'wood', regrow: 7, drop: [['wood', 3, 4], ['resin', 0, 2], ['stick', 1, 2]] });
ob('dead', 'Мёртвое дерево', { hp: 40, tool: 'axe', solid: 1, tree: 1, slow: .7, skill: 'wood', regrow: 9, drop: [['wood', 1, 2], ['stick', 2, 4]] });
ob('cactus', 'Кактус', { hp: 30, tool: 'knife', solid: 1, skill: 'wood', regrow: 5, drop: [['cfruit', 1, 3], ['fiber', 1, 3]] });
ob('willow', 'Болотная ива', { hp: 70, tool: 'axe', solid: 1, tree: 1, slow: .5, skill: 'wood', regrow: 7, drop: [['wood', 2, 4], ['fiber', 2, 4]] });
ob('berrybush', 'Ягодный куст', { hp: 1, slow: .75, hand: 1, skill: 'survival', regrow: 2, drop: [['berry', 3, 6], ['stick', 0, 1]] });
ob('bush', 'Кустарник', { hp: 10, slow: .75, tool: 'knife', skill: 'survival', regrow: 3, drop: [['stick', 2, 4], ['fiber', 1, 3], ['s_veg', 0, 1]] });
ob('rock', 'Валун', { hp: 60, tool: 'pick', solid: 1, skill: 'mining', regrow: 9, drop: [['stone', 3, 5]] });
ob('pebble', 'Камни', { hp: 1, hand: 1, skill: 'mining', regrow: 3, drop: [['stone', 1, 2]] });
ob('v_copper', 'Медная жила', { hp: 90, tool: 'pick', solid: 1, skill: 'mining', regrow: 10, vein: '#c27b4c', drop: [['copper_ore', 2, 4], ['stone', 1, 2]] });
ob('v_iron', 'Железная жила', { hp: 120, tool: 'pick', solid: 1, skill: 'mining', regrow: 11, vein: '#7f8896', drop: [['iron_ore', 2, 4], ['stone', 1, 2]] });
ob('v_coal', 'Угольный пласт', { hp: 80, tool: 'pick', solid: 1, skill: 'mining', regrow: 9, vein: '#1c1b22', drop: [['coal', 3, 5]] });
ob('v_gold', 'Золотая жила', { hp: 160, tool: 'pick', tier: 3, solid: 1, skill: 'mining', regrow: 16, vein: '#d9a63a', drop: [['gold_ore', 1, 3], ['stone', 1, 2]] });
ob('v_quartz', 'Кварц', { hp: 110, tool: 'pick', tier: 3, solid: 1, skill: 'mining', regrow: 13, vein: '#9cc3d6', drop: [['quartz', 2, 3]] });
ob('v_salt', 'Соляной камень', { hp: 60, tool: 'pick', solid: 1, skill: 'mining', regrow: 8, vein: '#ffffff', drop: [['salt', 3, 5]] });
ob('claypit', 'Глина', { hp: 20, hand: 1, skill: 'mining', regrow: 4, drop: [['clay', 2, 4]] });
ob('dune', 'Песчаный нанос', { hp: 20, hand: 1, skill: 'mining', regrow: 3, drop: [['sand', 2, 4]] });
ob('herb', 'Трава', { hp: 1, hand: 1, skill: 'alchemy', regrow: 4, drop: [['@herb', 1, 2], ['s_herb', 0, 1]] });
ob('shroom', 'Грибы', { hp: 1, hand: 1, skill: 'survival', regrow: 3, drop: [['mushroom', 2, 4]] });
ob('reeds', 'Тростник', { hp: 1, hand: 1, skill: 'survival', regrow: 3, drop: [['fiber', 3, 5]] });
ob('grass', 'Высокая трава', { hp: 1, hand: 1, skill: 'survival', regrow: 3, drop: [['fiber', 1, 2], ['s_wheat', 0, 1]] });
ob('wwheat', 'Дикая пшеница', { hp: 1, hand: 1, skill: 'survival', regrow: 5, drop: [['wheat', 2, 4], ['s_wheat', 1, 2]] });
ob('hive', 'Улей', { hp: 1, hand: 1, solid: 1, skill: 'survival', regrow: 6, sting: 1, drop: [['honey', 1, 2]] });
ob('fallen', 'Павший рыцарь', { hp: 1, hand: 1, skill: 'survival', loot: 'knight', drop: [['scrap', 1, 3]] });
ob('cache', 'Старый сундук', { hp: 1, hand: 1, solid: 1, skill: 'survival', loot: 'cache', drop: [] });
ob('root', 'Корневой узел', { hp: 420, tool: 'any', solid: 1, skill: 'combat', enemy: 1, drop: [['core', 1, 1], ['sap', 2, 4]] });
ob('cavein', 'Вход в глубины', { hp: 9e9, solid: 1, use: 'cavein' });
ob('caveout', 'Подъём на поверхность', { hp: 9e9, solid: 1, use: 'caveout' });
ob('gate', 'Печать Провала', { hp: 9e9, solid: 1, use: 'gate' });
ob('crystal', 'Пустотный кристалл', { hp: 200, tool: 'pick', tier: 3, solid: 1, skill: 'mining', regrow: 20, vein: '#d9d2ff', drop: [['voidshard', 1, 1], ['quartz', 0, 2]] });
ob('cavewall', 'Порода', { hp: 70, tool: 'pick', solid: 1, skill: 'mining', drop: [['stone', 1, 2]] });
ob('stump', 'Пень', { hp: 25, tool: 'axe', skill: 'wood', regrow: 5, drop: [['stick', 1, 2]] });
ob('exit', 'Разрыв', { hp: 9e9, solid: 1, use: 'exit' });
ob('cliff', 'Обрыв', { hp: 150, tool: 'pick', solid: 1, skill: 'mining', drop: [['stone', 2, 4]] });

// ================= БЛОКИ =================
const BLK = [null]; const B = {};
const BCATS = ['Стены', 'Полы', 'Мебель', 'Станки', 'Хозяйство', 'Механизмы'];
function bl(id, name, cat, cost, p = {}) { p.id = id; p.name = name; p.cat = cat; p.cost = cost; p.hp = p.hp || 60; p.lab = p.lab || 1; B[id] = BLK.length; p.i = BLK.length; BLK.push(p); }
bl('fence', 'Плетень', 0, { stick: 3 }, { solid: 1, hp: 40, wall: 0, d: 'Не держит тепло, но мешает врагам.' });
bl('wwall', 'Деревянная стена', 0, { wood: 1 }, { solid: 1, hp: 140, wall: 1 });
bl('swall', 'Каменная стена', 0, { stone: 3 }, { solid: 1, hp: 360, wall: 1, tech: 't_stone', lab: 2 });
bl('bwall', 'Кирпичная стена', 0, { brick: 2 }, { solid: 1, hp: 520, wall: 1, tech: 't_brick', lab: 2, comfort: .5 });
bl('mwall', 'Стальная стена', 0, { steel: 1, stone: 1 }, { solid: 1, hp: 1300, wall: 1, tech: 't_steel', lab: 3 });
bl('window', 'Окно', 0, { plank: 1, glass: 1 }, { solid: 1, hp: 60, wall: 1, tech: 't_glass', comfort: 2 });
bl('wdoor', 'Дверь', 0, { plank: 2 }, { hp: 110, wall: 1, door: 1 });
bl('idoor', 'Железная дверь', 0, { iron: 2 }, { hp: 480, wall: 1, door: 1, tech: 't_smith' });
bl('wfloor', 'Дощатый пол', 1, { plank: 1 }, { floor: 1, comfort: .3 }); bl('sfloor', 'Каменный пол', 1, { stone: 1 }, { floor: 1, comfort: .3, tech: 't_stone' });
bl('tile', 'Плитка', 1, { brick: 1 }, { floor: 1, comfort: .5, tech: 't_brick' }); bl('path', 'Дорожка', 1, { stone: 1 }, { floor: 1, speed: 1.18 }); bl('carpet', 'Ковёр', 1, { cloth: 1 }, { floor: 1, comfort: 1.2, tech: 't_loom' });
bl('pallet', 'Лежанка', 2, { fiber: 8, stick: 4 }, { bed: 1, hp: 30, comfort: 0, d: 'Место для сна. Простое жильё для рабочего.' }); bl('bed', 'Кровать', 2, { plank: 3, cloth: 2 }, { bed: 2, comfort: 3, tech: 't_loom' });
bl('table', 'Стол', 2, { plank: 2 }, { solid: 1, comfort: 1.5 }); bl('chair', 'Стул', 2, { plank: 1 }, { comfort: 1 });
bl('torch', 'Факел', 2, { stick: 1, resin: 1 }, { light: 5, comfort: .5, hp: 20 }); bl('lamp', 'Электролампа', 2, { iron: 1, glass: 1, wire: 1 }, { light: 8, comfort: 1.5, kw: -.2, tech: 't_elec', hp: 30 });
bl('hearth', 'Очаг', 2, { stone: 8 }, { solid: 1, light: 6, heat: 7, comfort: 3, station: 'fire', tech: 't_stone' });
bl('chest', 'Сундук', 2, { plank: 4 }, { solid: 1, store: 150, d: 'Открывает общий склад поселения.' }); bl('ware', 'Складской стеллаж', 2, { plank: 8, iron: 1 }, { solid: 1, store: 700, tech: 't_store' });
bl('shelf', 'Книжная полка', 2, { plank: 3, paper: 4 }, { solid: 1, comfort: 2, tech: 't_sci', sci: .15 }); bl('statue', 'Статуя кота', 2, { stone: 14, gold: 1 }, { solid: 1, comfort: 8, tech: 't_brick', lab: 5 });
bl('crate', 'Строительный ящик', 2, { wood: 3, stick: 4 }, { solid: 1, d: 'Сложите ресурсы и нажмите "Построить".' });
bl('campfire', 'Костёр', 3, { stick: 5, stone: 3 }, { light: 7, heat: 6, station: 'fire', d: 'Первый костёр становится домом: здесь вы возрождаетесь.' });
bl('bench', 'Верстак', 3, { wood: 4, stick: 4 }, { solid: 1, station: 'bench', job: 'craft' }); bl('kitchen', 'Кухня', 3, { stone: 8, plank: 3 }, { solid: 1, station: 'kitchen', job: 'craft', heat: 3, tech: 't_cook' });
bl('furnace', 'Плавильня', 3, { stone: 12, clay: 5 }, { solid: 1, station: 'furnace', job: 'craft', heat: 5, light: 4, tech: 't_metal', lab: 3 }); bl('anvil', 'Наковальня', 3, { iron: 4, wood: 2 }, { solid: 1, station: 'anvil', job: 'craft', tech: 't_smith', lab: 2 });
bl('loom', 'Ткацкий станок', 3, { plank: 5, rope: 2 }, { solid: 1, station: 'loom', job: 'craft', tech: 't_loom', lab: 2 }); bl('alch', 'Алхимическая стойка', 3, { plank: 4, glass: 3 }, { solid: 1, station: 'alch', job: 'craft', tech: 't_alch', lab: 2 });
bl('draft', 'Чертёжный стол', 3, { plank: 5, paper: 2 }, { solid: 1, station: 'draft', tech: 't_draft', lab: 2, d: 'Сохранение и печать чертежей построек.' }); bl('desk', 'Исследовательский стол', 3, { plank: 4, stone: 4 }, { solid: 1, station: 'desk', job: 'science', lab: 2, d: 'Исследование технологий и изучение предметов.' });
bl('scope', 'Телескоп', 3, { iron: 3, lens: 2, plank: 3 }, { solid: 1, station: 'scope', tech: 't_star', lab: 4, d: 'Ясной ночью можно искать созвездия.' }); bl('lab', 'Лаборатория', 3, { steel: 10, glass: 12, circuit: 8 }, { solid: 1, station: 'lab', job: 'science', kw: -6, tech: 't_lab', lab: 8, sci: 2.5 });
bl('comp', 'Компьютер', 3, { steel: 8, circuit: 14, wire: 10, glass: 4 }, { solid: 1, station: 'comp', kw: -3, tech: 't_comp', lab: 8, light: 3 });
bl('field', 'Грядка', 4, { stick: 2 }, { field: 1, hp: 20, tech: 't_farm' }); bl('barn', 'Амбар фермера', 4, { wood: 6, plank: 4 }, { solid: 1, job: 'farm', tech: 't_farm', lab: 3, store: 80, d: 'Фермер ухаживает за 10 грядками поселения.' });
bl('well', 'Колодец', 4, { stone: 10, rope: 1 }, { solid: 1, station: 'well', tech: 't_stone', lab: 4, d: 'Чистая вода для вас и жителей.' }); bl('lumber', 'Двор лесоруба', 4, { wood: 5, stone: 3 }, { solid: 1, job: 'lumber', lab: 2 });
bl('quarry', 'Шахтный ствол', 4, { wood: 8, rope: 2, stone: 6 }, { solid: 1, job: 'mine', tech: 't_metal', lab: 5, d: 'Добыча зависит от биома под поселением.' }); bl('hunter', 'Охотничья стоянка', 4, { wood: 4, stick: 6 }, { solid: 1, job: 'hunt', tech: 't_hunt', lab: 2 });
bl('fisher', 'Рыбацкие мостки', 4, { plank: 4, rope: 2 }, { solid: 1, job: 'fish', tech: 't_hunt', lab: 2, d: 'Нужна вода не дальше 5 клеток.' }); bl('cellar', 'Погреб', 4, { stone: 10, wood: 4 }, { solid: 1, store: 200, cold: 1, tech: 't_store', lab: 3, d: 'Еда на складе портится втрое медленнее.' });
bl('stall', 'Торговая лавка', 4, { plank: 6, cloth: 2 }, { solid: 1, job: 'trade', tech: 't_trade', lab: 3, d: 'Торговец продаёт товары проезжим по вашей цене.' }); bl('stable', 'Караванный двор', 4, { wood: 12, rope: 4 }, { solid: 1, job: 'caravan', tech: 't_trade', lab: 4, d: 'Отправка караванов в другие поселения.' });
bl('mailbox', 'Почтовый ящик', 4, { plank: 3, iron: 1 }, { solid: 1, station: 'mail', tech: 't_post', d: 'Почтальон начнёт заезжать к вам.' }); bl('tower', 'Сторожевая вышка', 4, { wood: 10, stone: 5 }, { solid: 1, job: 'guard', tech: 't_guard', lab: 4, light: 4 });
bl('hall', 'Ратуша', 4, { brick: 20, plank: 12, glass: 4 }, { solid: 1, station: 'hall', tech: 't_town', lab: 12, comfort: 5, d: 'Открывает развитие поселения выше хутора.' });
bl('windmill', 'Ветряк', 5, { plank: 8, cloth: 4, parts: 3 }, { solid: 1, kw: 6, tech: 't_mech', lab: 6 }); bl('steam', 'Паровая машина', 5, { iron: 14, parts: 10, copper: 8 }, { solid: 1, kw: 18, fuel: 'coal', tech: 't_steam', lab: 8 }); bl('solar', 'Солнечная панель', 5, { glass: 6, circuit: 3, steel: 2 }, { kw: 10, solid: 1, tech: 't_circ', lab: 6 });
bl('drill', 'Автобур', 5, { steel: 12, parts: 12, wire: 6 }, { solid: 1, kw: -5, auto: 'mine', tech: 't_auto', lab: 8, d: 'Добывает руду без рабочих, круглосуточно.' }); bl('afarm', 'Автоферма', 5, { steel: 9, parts: 12, wire: 9 }, { solid: 1, kw: -4, auto: 'farm', tech: 't_auto', lab: 8, d: 'Обслуживает 16 грядок, растит и зимой.' });
bl('esmelt', 'Электропечь', 5, { steel: 12, brick: 16, wire: 8 }, { solid: 1, kw: -5, auto: 'craft', station: 'furnace', tech: 't_elec', lab: 8, light: 3 }); bl('akitchen', 'Автокухня', 5, { steel: 10, parts: 12, wire: 8 }, { solid: 1, kw: -4, auto: 'craft', station: 'kitchen', tech: 't_auto', lab: 8 });
bl('afab', 'Сборочная линия', 5, { steel: 14, parts: 14, circuit: 5 }, { solid: 1, kw: -8, auto: 'craft', station: 'anvil', tech: 't_circ', lab: 10 }); bl('turret', 'Турель', 5, { steel: 5, parts: 4, circuit: 1 }, { solid: 1, kw: -2, def: 14, tech: 't_def', lab: 6 });
bl('drone', 'Дрон-станция', 5, { steel: 12, circuit: 12, battery: 6 }, { solid: 1, kw: -6, tech: 't_net', lab: 8, d: 'Исполняет торговые правила компьютера.' });
// постройки деревень, игроку недоступны
bl('tipi', 'Чум', 9, {}, { solid: 1, hp: 9e9, big: 1 }); bl('tent', 'Шатёр', 9, {}, { solid: 1, hp: 9e9, big: 1 }); bl('hut', 'Хижина на сваях', 9, {}, { solid: 1, hp: 9e9, big: 1 }); bl('filler', '', 9, {}, { solid: 1, hp: 9e9 });
bl('market', 'Прилавок', 9, {}, { solid: 1, hp: 9e9, use: 'market' }); bl('board', 'Доска объявлений', 9, {}, { solid: 1, hp: 9e9, use: 'board' }); bl('vchest', 'Чужой сундук', 9, {}, { solid: 1, hp: 9e9, use: 'steal' }); bl('grave', 'Ваши вещи', 9, {}, { hp: 9e9, use: 'grave' });
bl('vwell', 'Колодец', 9, {}, { solid: 1, hp: 9e9, station: 'well' }); bl('vfire', 'Общий костёр', 9, {}, { hp: 9e9, light: 7, heat: 6, station: 'fire' }); bl('vmill', 'Мельница', 9, {}, { solid: 1, hp: 9e9 }); bl('vtower', 'Башня', 9, {}, { solid: 1, hp: 9e9, light: 4 }); bl('vlamp', 'Фонарь', 9, {}, { hp: 9e9, light: 5 });

// ================= РЕЦЕПТЫ =================
const STATIONS = { hand: 'Руки', fire: 'Костёр', bench: 'Верстак', kitchen: 'Кухня', furnace: 'Плавильня', anvil: 'Наковальня', loom: 'Ткацкий станок', alch: 'Алхимическая стойка', lab: 'Лаборатория', draft: 'Чертёжный стол' };
const RECIPES = [];
// t - часы работы; для игрока ускорено
function rc(out, n, inp, st, t, p) { RECIPES.push(Object.assign({ id: RECIPES.length, out, n, in: inp, st, t, skill: { kitchen: 'cook', fire: 'cook', alch: 'alchemy', lab: 'science' }[st] || 'craft' }, p)); }
rc('rope', 1, { fiber: 4 }, 'hand', .3); rc('axe1', 1, { stick: 2, stone: 3, fiber: 2 }, 'hand', .5); rc('pick1', 1, { stick: 2, stone: 4, fiber: 2 }, 'hand', .5); rc('spear', 1, { stick: 4, stone: 2, rope: 1 }, 'hand', .5); rc('flask', 1, { fiber: 5, resin: 1 }, 'hand', .3);
rc('water', 1, { rawwater: 1 }, 'fire', .15); rc('roast', 1, { meat: 1 }, 'fire', .3); rc('ffish', 1, { fish: 1 }, 'fire', .25); rc('soup', 1, { mushroom: 3, water: 1 }, 'fire', .4, { back: 'flask' }); rc('tea', 1, { h_forest: 1, water: 1 }, 'fire', .3, { back: 'flask' }); rc('coal', 1, { wood: 2 }, 'fire', .6);
rc('plank', 2, { wood: 1 }, 'bench', .25); rc('rod', 1, { stick: 3, rope: 1 }, 'bench', .4); rc('bow', 1, { stick: 4, rope: 2, resin: 1 }, 'bench', .8, { tech: 't_guard' }); rc('arrow', 6, { stick: 2, stone: 1 }, 'bench', .3, { tech: 't_guard' }); rc('bag', 1, { hide: 2, rope: 1 }, 'bench', .7); rc('pack', 1, { leather: 3, rope: 2 }, 'bench', 1.2); rc('leather', 1, { hide: 1, salt: 1 }, 'bench', .5);
rc('paper', 2, { fiber: 6, water: 1 }, 'bench', .4, { back: 'flask' }); rc('ink', 1, { coal: 1, resin: 1 }, 'bench', .3); rc('larmor', 1, { leather: 5, rope: 2 }, 'bench', 1.6, { tech: 't_guard' }); rc('pottery', 1, { clay: 3, coal: 1 }, 'bench', .7); rc('blueprint', 1, { paper: 2, ink: 1 }, 'draft', .6, { tech: 't_draft' }); rc('notes', 1, { paper: 2, ink: 1, h_forest: 1 }, 'bench', 1);
rc('flour', 1, { wheat: 2 }, 'kitchen', .2, { tech: 't_cook' }); rc('bread', 2, { flour: 2, water: 1 }, 'kitchen', .4, { tech: 't_cook', back: 'flask' }); rc('stew', 1, { meat: 1, veg: 1, water: 1 }, 'kitchen', .5, { tech: 't_cook', back: 'flask' }); rc('pie', 1, { flour: 2, berry: 5, honey: 1 }, 'kitchen', .7, { tech: 't_cook' }); rc('salted', 2, { meat: 2, salt: 1 }, 'kitchen', .4, { tech: 't_cook' });
rc('ale', 2, { wheat: 4, water: 1, honey: 1 }, 'kitchen', .9, { tech: 't_cook', back: 'flask' }); rc('hotpot', 1, { meat: 1, mushroom: 2, h_snow: 1, water: 1 }, 'kitchen', .7, { tech: 't_cook', back: 'flask' }); rc('spiced', 1, { fish: 1, spice: 1, salt: 1 }, 'kitchen', .5, { tech: 't_cook' }); rc('feast', 1, { stew: 1, pie: 1, ale: 1, spice: 1 }, 'kitchen', 1.4, { tech: 't_cook' });
rc('brick', 2, { clay: 2, coal: 1 }, 'furnace', .35, { tech: 't_brick' }); rc('copper', 1, { copper_ore: 2, coal: 1 }, 'furnace', .5, { tech: 't_metal' }); rc('iron', 1, { iron_ore: 2, coal: 1 }, 'furnace', .6, { tech: 't_metal' }); rc('gold', 1, { gold_ore: 2, coal: 1 }, 'furnace', .7, { tech: 't_metal' }); rc('glass', 1, { sand: 2, coal: 1 }, 'furnace', .45, { tech: 't_glass' }); rc('steel', 1, { iron: 1, coal: 2 }, 'furnace', .9, { tech: 't_steel' }); rc('iron', 1, { scrap: 2, coal: 1 }, 'furnace', .6, { tech: 't_metal' });
rc('axe2', 1, { iron: 2, stick: 2 }, 'anvil', 1, { tech: 't_smith' }); rc('pick2', 1, { iron: 3, stick: 2 }, 'anvil', 1, { tech: 't_smith' }); rc('sword1', 1, { iron: 3, leather: 1 }, 'anvil', 1.4, { tech: 't_smith' }); rc('ihelm', 1, { iron: 3, cloth: 1 }, 'anvil', 1.2, { tech: 't_smith' }); rc('iarmor', 1, { iron: 8, leather: 2 }, 'anvil', 2.4, { tech: 't_smith' }); rc('toolset', 1, { iron: 1, plank: 2 }, 'anvil', .9, { tech: 't_smith' }); rc('jewel', 1, { gold: 1, quartz: 1 }, 'anvil', 1.6, { tech: 't_smith' });
rc('axe3', 1, { steel: 2, plank: 1 }, 'anvil', 1.4, { tech: 't_steel' }); rc('pick3', 1, { steel: 3, plank: 1 }, 'anvil', 1.4, { tech: 't_steel' }); rc('sword2', 1, { steel: 3, leather: 1 }, 'anvil', 1.8, { tech: 't_steel' }); rc('shelm', 1, { steel: 3, cloth: 1 }, 'anvil', 1.6, { tech: 't_steel' }); rc('sarmor', 1, { steel: 8, leather: 3 }, 'anvil', 3, { tech: 't_steel' });
rc('parts', 1, { iron: 1, copper: 1 }, 'anvil', .8, { tech: 't_mech' }); rc('wire', 2, { copper: 1, resin: 1 }, 'anvil', .5, { tech: 't_elec' }); rc('battery', 1, { copper: 2, iron: 1, sap: 1 }, 'anvil', 1, { tech: 't_elec' }); rc('circuit', 1, { quartz: 2, gold: 1, wire: 1 }, 'anvil', 1.6, { tech: 't_circ' }); rc('lens', 1, { glass: 2, quartz: 1 }, 'anvil', .9, { tech: 't_glass' }); rc('bigpack', 1, { leather: 5, steel: 1, rope: 4 }, 'anvil', 1.8, { tech: 't_steel' });
rc('cloth', 1, { fiber: 6 }, 'loom', .4, { tech: 't_loom' }); rc('clothes', 1, { cloth: 3 }, 'loom', .9, { tech: 't_loom' }); rc('hat', 1, { hide: 1, cloth: 1 }, 'loom', .6, { tech: 't_loom' }); rc('furcoat', 1, { hide: 4, cloth: 2 }, 'loom', 1.4, { tech: 't_loom' });
rc('p_heal', 1, { h_forest: 2, h_plains: 1, water: 1 }, 'alch', .5, { tech: 't_alch' }); rc('p_calm', 1, { h_plains: 2, h_mount: 1, water: 1 }, 'alch', .6, { tech: 't_alch' }); rc('p_warm', 1, { h_desert: 1, h_forest: 1, water: 1 }, 'alch', .5, { tech: 't_alch' }); rc('p_anti', 1, { h_swamp: 1, h_forest: 1, water: 1 }, 'alch', .4, { tech: 't_alch' });
rc('p_might', 1, { h_mount: 2, h_desert: 1, water: 1 }, 'alch', .8, { tech: 't_alch' }); rc('p_swift', 1, { h_desert: 2, honey: 1, water: 1 }, 'alch', .8, { tech: 't_alch' }); rc('p_shade', 1, { h_blight: 1, h_swamp: 2, water: 1 }, 'alch', 1, { tech: 't_alch' }); rc('herbicide', 2, { sap: 1, salt: 2, h_desert: 1 }, 'alch', .7, { tech: 't_alch' }); rc('bomb', 1, { coal: 3, resin: 1, salt: 1 }, 'alch', .7, { tech: 't_alch' });
rc('am_calm', 1, { gold: 1, h_mount: 5 }, 'alch', 1.6, { tech: 't_alch' }); rc('am_life', 1, { gold: 1, core: 1 }, 'alch', 2, { tech: 't_alch' }); rc('am_luck', 1, { gold: 2, quartz: 1 }, 'alch', 1.6, { tech: 't_alch' });
rc('blade', 1, { steel: 6, voidshard: 3, core: 2 }, 'lab', 4, { tech: 't_void' }); rc('resonator', 1, { circuit: 6, battery: 4, core: 4, seal: 3, voidshard: 4 }, 'lab', 6, { tech: 't_void' });

// ================= ТЕХНОЛОГИИ =================
const ERAS = ['Ремесло', 'Металл', 'Механика', 'Электричество', 'Вычисления'];
const TECHS = {};
function tc(id, name, era, rp, items, req, d) { TECHS[id] = { id, name, era, rp, items, req, d }; }
tc('t_stone', 'Каменная кладка', 0, 18, { stone: 10 }, [], 'Каменные стены, колодец, очаг'); tc('t_farm', 'Земледелие', 0, 22, { s_wheat: 4 }, [], 'Грядки и амбар фермера'); tc('t_hunt', 'Промысел', 0, 20, { hide: 2 }, [], 'Охотники и рыбаки'); tc('t_cook', 'Кулинария', 0, 24, { salt: 2, mushroom: 4 }, [], 'Кухня и сложные блюда');
tc('t_store', 'Хранение', 0, 26, { plank: 8 }, [], 'Стеллажи и погреб'); tc('t_loom', 'Ткачество', 0, 28, { fiber: 20 }, [], 'Ткань, одежда, кровати'); tc('t_draft', 'Черчение', 0, 26, { paper: 2, ink: 1 }, [], 'Чертёжный стол и чертежи'); tc('t_guard', 'Оборона', 0, 34, { spear: 1, hide: 2 }, [], 'Вышка, лук, кожаный доспех'); tc('t_trade', 'Торговое дело', 0, 40, { pottery: 2 }, ['t_store'], 'Лавка и караваны');
tc('t_metal', 'Плавка', 1, 60, { clay: 8, copper_ore: 4 }, ['t_stone'], 'Плавильня, шахта, слитки'); tc('t_brick', 'Обжиг', 1, 50, { clay: 10 }, ['t_metal'], 'Кирпич, плитка, статуи'); tc('t_smith', 'Кузнечное дело', 1, 80, { iron: 3 }, ['t_metal'], 'Наковальня, железное снаряжение'); tc('t_glass', 'Стекло и оптика', 1, 75, { sand: 10 }, ['t_metal'], 'Стекло, линзы, окна');
tc('t_alch', 'Алхимия', 1, 75, { h_forest: 3, h_swamp: 2 }, ['t_glass'], 'Зелья, гербицид, амулеты'); tc('t_post', 'Почтовая служба', 1, 45, { paper: 4 }, ['t_trade'], 'Почтовый ящик, письма, вести'); tc('t_town', 'Управление', 1, 110, { brick: 8, paper: 6 }, ['t_brick', 't_trade'], 'Ратуша и рост поселения'); tc('t_sci', 'Научный метод', 1, 85, { notes: 2 }, ['t_draft'], 'Полки, учёные работают быстрее'); tc('t_star', 'Астрономия', 1, 110, { lens: 1, notes: 1 }, ['t_glass', 't_sci'], 'Телескоп и созвездия');
tc('t_steel', 'Сталь', 2, 160, { iron: 6, coal: 10 }, ['t_smith'], 'Стальное снаряжение и стены'); tc('t_mech', 'Механика', 2, 170, { iron: 4, copper: 4 }, ['t_smith'], 'Механизмы и ветряк'); tc('t_steam', 'Паровая тяга', 2, 230, { parts: 4 }, ['t_mech', 't_steel'], 'Паровая машина');
tc('t_elec', 'Электричество', 3, 300, { copper: 8, sap: 2 }, ['t_steam'], 'Провода, лампы, электропечь'); tc('t_auto', 'Автоматизация', 3, 380, { parts: 8, wire: 6 }, ['t_elec'], 'Автобур, автоферма, автокухня'); tc('t_def', 'Турели', 3, 320, { parts: 6, scrap: 10 }, ['t_elec', 't_guard'], 'Автоматическая оборона'); tc('t_circ', 'Полупроводники', 3, 450, { quartz: 8, gold: 2 }, ['t_elec', 't_glass'], 'Микросхемы, солнце, сборка');
tc('t_comp', 'Компьютер', 4, 650, { circuit: 4 }, ['t_circ', 't_auto'], 'Биржа, правила, расчёты'); tc('t_lab', 'Лаборатория', 4, 750, { circuit: 4, core: 1 }, ['t_circ', 't_alch'], 'Высшая наука'); tc('t_net', 'Сеть рынков', 4, 600, { circuit: 4, battery: 2 }, ['t_comp', 't_post'], 'Живые цены и торговые дроны'); tc('t_void', 'Резонанс пустоты', 4, 1100, { core: 3, voidshard: 2, seal: 1 }, ['t_lab', 't_comp', 't_star'], 'Резонатор и клинок');

// ================= НАВЫКИ, ХАРАКТЕРИСТИКИ, ПЕРКИ =================
const SKILLS = {
  survival: ['Выживание', 'Голод и жажда -3% за уровень'], wood: ['Рубка', 'Скорость рубки +9%, шанс двойной добычи +2%'], mining: ['Добыча', 'Скорость добычи +9%, шанс двойной добычи +2%'], combat: ['Бой', 'Урон +5% за уровень'],
  build: ['Строительство', 'Скорость стройки +12%, цена блоков -1,5%'], craft: ['Ремесло', 'Скорость +8%, экономия сырья +1,5%'], cook: ['Кулинария', 'Сытность блюд +4%'], alchemy: ['Алхимия', 'Сила зелий +5%, двойной сбор трав'],
  trade: ['Торговля', 'Цены выгоднее на 1,2% за уровень'], stealth: ['Скрытность', 'Заметность -5% за уровень'], lead: ['Лидерство', 'Выработка рабочих +2%, найм дешевле'], science: ['Наука', 'Очки знаний +4% за уровень'],
};
const ATTRS = { str: ['Сила', 'Груз +5 кг, урон +3%'], end: ['Выносливость', 'Здоровье +10, бодрость +8'], wil: ['Воля', 'Разум падает на 6% медленнее'], cha: ['Обаяние', 'Дружба +8%, цены -1%'], agi: ['Ловкость', 'Скорость +2%, скрытность +4%'], int: ['Интеллект', 'Знания +6%, крафт +4%'] };
const PERKS = [
  ['mule', 'Вьючный кот', 'str', 3, 'Груз +20 кг'], ['cleave', 'Размах', 'str', 6, 'Удары бьют всех врагов в дуге с полным уроном'], ['titan', 'Титан', 'str', 9, 'Перегруз не замедляет до 130%'],
  ['iron', 'Железный желудок', 'end', 3, 'Сырая еда и вода не вызывают болезнь'], ['second', 'Второе дыхание', 'end', 6, 'Раз в день смертельный удар оставляет 1 здоровья'], ['bear', 'Медвежья шкура', 'end', 9, 'Холод и жара не вредят здоровью'],
  ['calm', 'Холодная голова', 'wil', 3, 'Погода вдвое слабее давит на разум'], ['seer', 'Ясновидец', 'wil', 6, 'Галлюцинации показывают скрытые клады'], ['anchor', 'Якорь', 'wil', 9, 'Разум не падает ниже 20'],
  ['charm', 'Мурлыка', 'cha', 3, 'Первая встреча даёт +10 к дружбе'], ['broker', 'Маклер', 'cha', 6, 'Кошелёк рынков для вас на 40% больше'], ['king', 'Градоначальник', 'cha', 9, 'Жалованье рабочих -25%'],
  ['paws', 'Мягкие лапы', 'agi', 3, 'Кража без шума: видимость -25%'], ['dash', 'Рывок', 'agi', 6, 'Уклонение вдвое дешевле'], ['ghost', 'Призрак', 'agi', 9, 'Ночью вас почти не видно'],
  ['study', 'Пытливый ум', 'int', 3, 'Изучение предметов даёт +50% знаний'], ['thrift', 'Рациональность', 'int', 6, 'Блоки стоят на 15% дешевле'], ['genius', 'Гений', 'int', 9, 'Технологии стоят на 20% меньше'],
].map(p => ({ id: p[0], name: p[1], attr: p[2], need: p[3], d: p[4] }));

const BUFFS = { warm: 'Тепло', might: 'Сила', swift: 'Скорость', shade: 'Тень', tipsy: 'Хмель', sick: 'Отравление', cold: 'Холод', heat: 'Зной', wet: 'Промок', rested: 'Отдых', bleed: 'Кровотечение', inst: 'Инстинкт' };

// ================= СЛОЖНОСТЬ =================
const DIFFS = [
  { id: 0, name: 'Странник', d: 'Для знакомства. Стройка мгновенная, рынки щедрые, смерть почти ничего не отнимает.', ehp: .75, edmg: .6, need: .7, cost: .8, labour: 0, wage: .75, tech: .8, spread: .06, purse: 1.6, raid: 9, threat: .6, spoil: .4, san: .65, detect: .7, ban: 3, death: 0, interest: .02, upkeep: .4, spawn: .6, stars: 5, season: 0, regen: 1.5, gold: 60, contract: 1.25, visit: 1.4 },
  { id: 1, name: 'Поселенец', d: 'Задуманный баланс. Стройка требует труда, налёты реальны, долги и ошибки ощутимы.', ehp: 1, edmg: 1, need: 1, cost: 1, labour: 1, wage: 1, tech: 1, spread: .14, purse: 1, raid: 6, threat: 1, spoil: 1, san: 1, detect: 1, ban: 6, death: 1, interest: .04, upkeep: 1, spawn: 1, stars: 7, season: 0, regen: 1, gold: 25, contract: 1, visit: 1 },
  { id: 2, name: 'Выживший', d: 'Дорогая стройка, жадные рынки, осенний старт. Смерть забирает всё, что было с собой.', ehp: 1.35, edmg: 1.25, need: 1.25, cost: 1.4, labour: 1.8, wage: 1.35, tech: 1.4, spread: .26, purse: .7, raid: 4.5, threat: 1.5, spoil: 1.6, san: 1.4, detect: 1.3, ban: 12, death: 2, interest: .07, upkeep: 1.7, spawn: 1.4, stars: 9, season: 2, regen: .6, gold: 8, contract: .9, visit: .8 },
  { id: 3, name: 'Обречённый', d: 'Жестокий режим. Зима через шесть дней, налёты каждые три дня, строить вдвое дороже, каждая смерть навсегда срезает здоровье.', ehp: 1.8, edmg: 1.5, need: 1.55, cost: 2, labour: 3, wage: 1.55, tech: 2, spread: .32, purse: .45, raid: 3, threat: 2.2, spoil: 2.4, san: 1.9, detect: 1.7, ban: 30, death: 3, interest: .11, upkeep: 2.6, spawn: 1.9, stars: 12, season: 2, regen: .3, gold: 0, contract: .8, visit: .6 },
];
const SEASONS = ['Весна', 'Лето', 'Осень', 'Зима'], SEASON_DAYS = 6;
const SEASON_GROW = [1.1, 1.25, .8, .06], SEASON_TEMP = [0, 7, -5, -17];
const WEATHERS = {
  clear: { name: 'Ясно', san: .35, d: 'Разум отдыхает' }, cloud: { name: 'Облачно', san: 0, d: 'Без влияния' }, rain: { name: 'Дождь', san: -.9, temp: -5, d: 'Промокаете, разум падает' }, storm: { name: 'Гроза', san: -2.2, temp: -7, d: 'Сильно давит на разум, молнии' },
  fog: { name: 'Туман', san: -1.4, d: 'Плохая видимость, тревога' }, snow: { name: 'Снег', san: -.5, temp: -4, d: 'Холодно' }, blizzard: { name: 'Метель', san: -2.4, temp: -14, d: 'Смертельный холод без огня' }, sand: { name: 'Песчаная буря', san: -2, temp: 5, d: 'Режет глаза и разум' },
  aurora: { name: 'Полярное сияние', san: 2.2, d: 'Исцеляет разум' }, spores: { name: 'Споры', san: -3, d: 'Гниль дышит, надевайте шлем' },
};
const BIOWEATHER = [
  { clear: 40, cloud: 25, rain: 20, storm: 6, fog: 9 }, { clear: 48, cloud: 25, rain: 15, storm: 8, fog: 4 }, { clear: 26, cloud: 16, snow: 34, blizzard: 13, aurora: 11 }, { clear: 66, cloud: 14, sand: 20 },
  { fog: 34, rain: 28, cloud: 20, storm: 8, clear: 10 }, { clear: 28, cloud: 26, snow: 22, fog: 10, storm: 14 }, { spores: 48, fog: 28, cloud: 24 }, { cloud: 1 }, { cloud: 1 },
];

// ================= СУЩЕСТВА =================
const MOBS = {};
function mb(id, name, p) { p.id = id; p.name = name; p.r = p.r || .35; MOBS[id] = p; }
// ai: flee, neutral, hostile
mb('deer', 'Олень', { b: [0], hp: 32, spd: 4.6, ai: 'flee', xp: 6, drop: [['meat', 2, 3], ['hide', 1, 2]], w: 5 }); mb('hare', 'Заяц', { b: [0, 1], hp: 9, spd: 5, ai: 'flee', xp: 3, drop: [['meat', 1, 1], ['hide', 0, 1]], w: 6 });
mb('wolf', 'Волк', { nimble: 1, b: [0], hp: 40, dmg: 15, spd: 4.4, ai: 'hostile', aggro: 7, xp: 12, drop: [['meat', 1, 2], ['hide', 1, 1]], w: 2.4, nightw: 5, pack: 2 }); mb('boar', 'Кабан', { b: [0, 1], hp: 55, dmg: 17, spd: 4.2, ai: 'neutral', xp: 12, drop: [['meat', 2, 4], ['hide', 1, 1]], w: 2 });
mb('bison', 'Бизон', { b: [1], hp: 95, dmg: 22, spd: 3.4, ai: 'neutral', xp: 20, drop: [['meat', 4, 6], ['hide', 2, 3]], w: 3, r: .5 }); mb('fox', 'Лис-вор', { nimble: 1, b: [1], hp: 22, dmg: 3, spd: 5.2, ai: 'thief', aggro: 7, xp: 9, drop: [['hide', 1, 1]], w: 1.6 }); mb('bandit', 'Разбойник', { nimble: 1, b: [1, 3], hp: 70, dmg: 20, spd: 3.9, ai: 'hostile', aggro: 7, xp: 24, drop: [['cloth', 0, 2], ['bread', 0, 1], ['@gold', 6, 26]], w: .9, nightw: 1.8, cat: 1 });
mb('arctic', 'Песец', { b: [2], hp: 14, spd: 5.2, ai: 'flee', xp: 4, drop: [['meat', 1, 1], ['hide', 1, 1]], w: 4 }); mb('musk', 'Овцебык', { b: [2], hp: 110, dmg: 24, spd: 3, ai: 'neutral', xp: 22, drop: [['meat', 4, 6], ['hide', 3, 4]], w: 3, r: .5 }); mb('bear', 'Белый медведь', { b: [2], hp: 150, dmg: 30, spd: 4, ai: 'hostile', aggro: 5, xp: 40, drop: [['meat', 4, 6], ['hide', 3, 4]], w: 1.2, r: .5 });
mb('camel', 'Верблюд', { b: [3], hp: 80, spd: 3.6, ai: 'flee', xp: 10, drop: [['meat', 3, 4], ['hide', 2, 2]], w: 3, r: .45 }); mb('scorp', 'Скорпион', { b: [3], hp: 38, dmg: 16, spd: 3.4, ai: 'hostile', aggro: 5, xp: 14, poison: 1, drop: [['sap', 0, 1], ['fiber', 0, 1]], w: 2.4, nightw: 4 }); mb('snake', 'Песчаная змея', { b: [3], hp: 20, dmg: 17, spd: 4.4, ai: 'hostile', aggro: 3.4, xp: 9, poison: 1, drop: [['hide', 1, 1]], w: 2 });
mb('toad', 'Жаба', { b: [4], hp: 16, spd: 2.8, ai: 'flee', xp: 4, drop: [['meat', 1, 1]], w: 4 }); mb('heron', 'Цапля', { b: [4], hp: 18, spd: 4.8, ai: 'flee', xp: 5, drop: [['meat', 1, 2], ['fish', 0, 1]], w: 3 }); mb('leech', 'Трясинник', { b: [4], hp: 60, dmg: 18, spd: 3, ai: 'hostile', aggro: 5.5, xp: 18, poison: 1, drop: [['sap', 1, 2], ['clay', 0, 2]], w: 2.2, nightw: 4 });
mb('goat', 'Горный козёл', { b: [5], hp: 45, dmg: 13, spd: 4.8, ai: 'neutral', xp: 9, drop: [['meat', 2, 3], ['hide', 1, 2]], w: 4 }); mb('golem', 'Каменный голем', { b: [5], hp: 190, dmg: 32, spd: 2.3, ai: 'hostile', aggro: 5, xp: 45, armor: .3, drop: [['stone', 4, 8], ['iron_ore', 0, 3], ['quartz', 0, 2]], w: 1.1, r: .5 }); mb('bat', 'Пещерная тень', { b: [7], hp: 24, dmg: 12, spd: 5, ai: 'hostile', aggro: 7, xp: 10, drop: [['hide', 0, 1]], w: 4, fly: 1 });
// растения в доспехах
mb('squire', 'Терновый оруженосец', { b: [0, 6], plant: 1, hp: 70, dmg: 21, spd: 3.1, ai: 'hostile', aggro: 7, xp: 26, drop: [['scrap', 1, 2], ['sap', 0, 1]], w: .35, nightw: 1.3 }); mb('burr', 'Репейный латник', { b: [1, 6], plant: 1, hp: 85, dmg: 22, spd: 3, ai: 'hostile', aggro: 7, xp: 30, drop: [['scrap', 1, 2], ['sap', 0, 1]], w: .3, nightw: 1.2 });
mb('frost', 'Морозник', { b: [2, 7], plant: 1, hp: 105, dmg: 24, spd: 2.7, ai: 'hostile', aggro: 7, xp: 36, chill: 1, drop: [['scrap', 1, 3], ['sap', 0, 1], ['h_snow', 0, 1]], w: .35, nightw: 1.3 }); mb('cactk', 'Кактусовый крестоносец', { b: [3], plant: 1, hp: 120, dmg: 23, spd: 2.5, ai: 'hostile', aggro: 6, xp: 38, thorns: .25, drop: [['scrap', 2, 3], ['cfruit', 0, 2]], w: .35, nightw: 1.3 });
mb('sundew', 'Рыцарь-росянка', { b: [4, 7], plant: 1, hp: 95, dmg: 21, spd: 2.8, ai: 'hostile', aggro: 7, xp: 36, poison: 1, ranged: 1, drop: [['scrap', 1, 2], ['sap', 1, 2]], w: .4, nightw: 1.4 }); mb('mossk', 'Мшистый исполин', { b: [5, 7], plant: 1, hp: 210, dmg: 34, spd: 2.1, ai: 'hostile', aggro: 6, xp: 60, armor: .35, drop: [['scrap', 3, 5], ['sap', 1, 1]], w: .3, nightw: 1, r: .45 });
mb('captain', 'Капитан павшего ордена', { b: [6, 7], plant: 1, hp: 380, dmg: 38, spd: 3.1, ai: 'hostile', aggro: 8, xp: 140, armor: .3, big: 1, drop: [['seal', 1, 1], ['scrap', 3, 5], ['core', 0, 1]], w: .22, r: .45 });
mb('shade', 'Наваждение', { b: [], hp: 1, dmg: 0, spd: 3.6, ai: 'illusion', aggro: 12, xp: 0, drop: [] });
mb('horse', 'Лошадь', { b: [1], hp: 70, spd: 5.8, ai: 'flee', xp: 8, drop: [['meat', 3, 4], ['hide', 2, 2]], w: 1.6, r: .45, tame: 1 });

// ================= ХАРАКТЕРЫ =================
// likes/hates - подход в разговоре; gift - любимые категории
const TEMPERS = {
  kind: { name: 'Добрый', frame: 'soft', icon: 'heart', speed: 26, likes: ['listen', 'truth'], hates: ['threat'], gift: ['food', 'herb'], haggle: .6, brave: .5, honest: .9 },
  grump: { name: 'Ворчливый', frame: 'heavy', icon: 'cloud', speed: 40, likes: ['truth', 'silence'], hates: ['flatter', 'joke'], gift: ['dish', 'tool'], haggle: .3, brave: .7, honest: .7 },
  greedy: { name: 'Жадный', frame: 'ledger', icon: 'coin', speed: 22, likes: ['flatter', 'deal'], hates: ['listen'], gift: ['mat', 'good'], haggle: .1, brave: .4, honest: .3 },
  coward: { name: 'Трусливый', frame: 'shiver', icon: 'drop', speed: 14, likes: ['listen', 'joke'], hates: ['threat', 'truth'], gift: ['potion', 'body'], haggle: .8, brave: .1, honest: .5 },
  proud: { name: 'Гордый', frame: 'royal', icon: 'crown', speed: 34, likes: ['flatter', 'truth'], hates: ['joke', 'threat'], gift: ['good', 'weapon'], haggle: .2, brave: .8, honest: .7 },
  mystic: { name: 'Загадочный', frame: 'star', icon: 'eye', speed: 52, likes: ['silence', 'listen'], hates: ['deal', 'flatter'], gift: ['herb', 'loot'], haggle: .5, brave: .6, honest: .6 },
  merry: { name: 'Весёлый', frame: 'wave', icon: 'note', speed: 16, likes: ['joke', 'flatter'], hates: ['silence', 'threat'], gift: ['dish', 'drink'], haggle: .6, brave: .5, honest: .6 },
  mad: { name: 'Безумный', frame: 'glitch', icon: 'spiral', speed: 9, likes: ['joke', 'silence'], hates: ['truth', 'deal'], gift: ['loot', 'raw'], haggle: .5, brave: .9, honest: .4 },
  strict: { name: 'Строгий', frame: 'tactic', icon: 'shield', speed: 30, likes: ['truth', 'deal'], hates: ['flatter', 'joke'], gift: ['weapon', 'mat'], haggle: .2, brave: 1, honest: 1 },
  scholar: { name: 'Учёный', frame: 'report', icon: 'book', speed: 24, likes: ['truth', 'listen'], hates: ['threat', 'flatter'], gift: ['misc', 'herb'], haggle: .4, brave: .3, honest: .8 },
};
const APPROACH = { listen: 'Выслушать', truth: 'Говорить прямо', joke: 'Пошутить', flatter: 'Польстить', silence: 'Помолчать рядом', deal: 'Говорить о деле', threat: 'Пригрозить' };
const RELS = [[-100, 'Враг'], [-50, 'Недруг'], [-15, 'Чужой'], [10, 'Знакомый'], [35, 'Приятель'], [60, 'Друг'], [85, 'Лучший друг']];
const relName = v => { let r = RELS[0][1]; for (const x of RELS) if (v >= x[0]) r = x[1]; return r; };
const TRAITS = { hard: ['Трудяга', 'Выработка +25%'], lazy: ['Лентяй', 'Выработка -25%, жалованье ниже'], thief: ['Нечист на лапу', 'Иногда таскает со склада'], glutton: ['Обжора', 'Ест вдвое больше'], loyal: ['Верный', 'Не бунтует'], quick: ['Способный', 'Учится вдвое быстрее'], tough: ['Крепкий', 'Лучше в обороне'], plain: ['Обычный', 'Без особенностей'] };
const JOBN = { soldier: 'Солдат', craft: 'Мастер', science: 'Учёный', farm: 'Фермер', lumber: 'Лесоруб', mine: 'Шахтёр', hunt: 'Охотник', fish: 'Рыбак', trade: 'Торговец', caravan: 'Караванщик', guard: 'Стражник', build: 'Строитель' };
const GEOLOGY = [
  { stone: 5, clay: 2, coal: 2, copper_ore: 1 }, { stone: 5, clay: 3, coal: 1.5, salt: 1 }, { stone: 4, iron_ore: 2.5, quartz: .7, coal: 1 }, { sand: 5, salt: 2, gold_ore: .5, copper_ore: 1.5 }, { clay: 6, coal: 1.5, iron_ore: .8 }, { stone: 3, iron_ore: 3.5, copper_ore: 2, coal: 2.5, gold_ore: .35, quartz: .5 }, { stone: 3, coal: 3, quartz: 1, iron_ore: 2 },
];

// ================= ПОСЕЛЕНИЯ =================
const CULT = [
  { biome: 0, folk: 'Лесовики', home: 'log', prod: { wood: 24, berry: 16, mushroom: 10, resin: 5, meat: 7, hide: 4, h_forest: 4, plank: 10, honey: 2 }, need: { iron: .18, salt: .3, cloth: .2, bread: .5, toolset: .05, pottery: .1, coal: .3, flour: .2, iron_ore: .2, copper: .05, glass: .08, paper: .1, leather: .06, brick: .15, spice: .03, furcoat: .01, steel: .03 } },
  { biome: 1, folk: 'Хлеборобы', home: 'farm', prod: { wheat: 30, flour: 9, bread: 19, veg: 22, cloth: 5, ale: 5, h_plains: 4, rope: 6, s_wheat: 8, s_veg: 5 }, need: { wood: .9, toolset: .08, salt: .3, stone: .7, iron: .12, clothes: .06, meat: .4, brick: .4, leather: .1, berry: .4, copper_ore: .15, iron_ore: .3, honey: .06, glass: .06, resin: .12, clay: .2, fiber: .5, jewel: .008, plank: .3 } },
  { biome: 2, folk: 'Кочевники льда', home: 'tipi', prod: { fish: 18, meat: 14, hide: 9, quartz: 1.5, h_snow: 5, leather: 4, furcoat: .4 }, need: { wood: .8, coal: .8, bread: .5, ale: .3, iron: .12, tea: .2, veg: .4, fiber: .5, mushroom: .5, rope: .15, cloth: .15, honey: .06, spice: .05, wheat: .4, copper: .05, resin: .1, h_plains: .05 } },
  { biome: 3, folk: 'Дети песка', home: 'tent', prod: { sand: 14, glass: 5, gold_ore: 1.2, spice: 4, salt: 14, cfruit: 14, h_desert: 5, jewel: .25 }, need: { water: 1.4, wood: .7, bread: .6, cloth: .25, meat: .4, rope: .2, veg: .4, hide: .25, copper: .1, copper_ore: .2, stone: .4, plank: .35, paper: .12, clay: .3, quartz: .05, mushroom: .3, flour: .3, ink: .05, h_snow: .04, gold: .02 } },
  { biome: 4, folk: 'Топяной народ', home: 'hut', prod: { clay: 14, h_swamp: 7, fiber: 18, mushroom: 14, p_heal: 1.2, p_anti: 1.4, pottery: 3, paper: 4, ink: 1.5, fish: 7 }, need: { salt: .4, bread: .5, iron: .14, toolset: .05, meat: .3, cloth: .2, plank: .4, wheat: .6, coal: .3, sand: .3, cfruit: .3, h_mount: .05, h_forest: .06, hide: .12, berry: .3, glass: .05, honey: .05 } },
  { biome: 5, folk: 'Рудокопы', home: 'stone', prod: { stone: 22, coal: 20, iron_ore: 10, copper_ore: 8, iron: 3.5, copper: 2.5, toolset: 1.4, brick: 8, h_mount: 4 }, need: { bread: .7, ale: .5, meat: .5, wood: .8, cloth: .2, veg: .5, rope: .2, leather: .14, resin: .2, quartz: .06, sand: .4, gold_ore: .06, flour: .3, wheat: .3, p_anti: .03, fiber: .3, cfruit: .3, h_desert: .04, h_swamp: .04, furcoat: .015, jewel: .006, steel: .06, clay: .25 } },
];
const COMMON_NEED = { water: .08, wood: .25, meat: .2, veg: .2, bread: .3, fish: .15, clothes: .02, p_heal: .02 };
const TRADE_EXTRA = ['steel', 'gold', 'lens', 'parts', 'wire', 'circuit', 'battery', 'jewel', 'stew', 'pie', 'soup', 'salted', 'roast', 'ffish', 'hotpot', 'spiced', 'feast', 'p_calm', 'p_warm', 'p_might', 'p_swift', 'p_shade', 'herbicide', 'bomb', 'scrap', 'sap', 'core', 'hat', 'notes', 'stick', 'tea', 's_herb', 'h_blight', 'seal', 'voidshard'];

// ================= СОЗВЕЗДИЯ =================
// точки 0..100, линии по индексам, сезоны видимости
const STARS = [
  ['cat', 'Большой Кот', [[10, 80], [20, 30], [35, 50], [60, 50], [78, 28], [85, 78], [50, 92]], '0-1,1-2,2-3,3-4,4-5,5-6,6-0', [0, 1], 'Груз +4 кг', { carry: 4 }],
  ['axe', 'Топор', [[20, 90], [45, 55], [60, 34], [40, 18], [80, 48]], '0-1,1-2,2-3,2-4,3-4', [0, 3], 'Рубка +10%', { wood: .1 }],
  ['well', 'Колодец', [[20, 40], [20, 85], [75, 85], [75, 40], [48, 12]], '0-1,1-2,2-3,3-4,4-0,0-3', [1, 2], 'Жажда -6%', { thirst: .06 }],
  ['rider', 'Почтальон', [[10, 60], [35, 50], [62, 52], [85, 35], [40, 85], [68, 88], [48, 20]], '0-1,1-2,2-3,1-4,2-5,1-6,6-2', [0, 2], 'Скорость +3%', { speed: .03 }],
  ['scale', 'Весы', [[50, 10], [50, 85], [15, 30], [85, 30], [8, 60], [92, 60]], '0-1,2-3,2-4,3-5', [1, 3], 'Цены выгоднее на 3%', { trade: .03 }],
  ['loaf', 'Каравай', [[10, 60], [25, 30], [52, 20], [78, 30], [90, 60], [50, 78]], '0-1,1-2,2-3,3-4,4-5,5-0', [1, 2], 'Голод -6%', { hunger: .06 }],
  ['knight', 'Последний рыцарь', [[50, 8], [32, 32], [68, 32], [50, 55], [30, 92], [70, 92], [92, 12]], '0-1,0-2,1-3,2-3,3-4,3-5,2-6', [2, 3], 'Урон растениям +8%', { plant: .08 }],
  ['hearth', 'Очаг', [[50, 12], [28, 45], [70, 42], [40, 65], [60, 65], [18, 90], [84, 90]], '0-1,0-2,1-3,2-4,3-4,5-3,4-6,5-6', [0, 3], 'Разум восстанавливается быстрее', { calm: .08 }],
  ['eye', 'Глаз', [[6, 50], [35, 22], [66, 22], [94, 50], [66, 78], [35, 78], [50, 50]], '0-1,1-2,2-3,3-4,4-5,5-0,1-6,6-4', [2, 3], 'Наука +8%', { science: .08 }],
  ['tower', 'Башня', [[30, 92], [70, 92], [34, 40], [66, 40], [50, 8]], '0-2,1-3,2-3,2-4,3-4,0-1', [0, 1], 'Стройка +15%', { build: .15 }],
  ['snake', 'Змей', [[8, 20], [30, 12], [48, 34], [34, 58], [56, 76], [80, 64], [92, 88]], '0-1,1-2,2-3,3-4,4-5,5-6', [1, 2], 'Скрытность +6%', { stealth: .06 }],
  ['root', 'Безмолвный Корень', [[50, 6], [50, 38], [22, 60], [78, 60], [8, 92], [38, 92], [62, 92], [94, 92]], '0-1,1-2,1-3,2-4,2-5,3-6,3-7', [2, 3], 'Здоровье +12', { hp: 12 }],
].map(s => ({ id: s[0], name: s[1], pts: s[2], lines: s[3].split(',').map(l => l.split('-').map(Number)), seasons: s[4], bonus: s[5], b: s[6] }));

const COLONY_LV = [
  { name: 'Стоянка', r: 16, pop: 2, need: null },
  { name: 'Хутор', r: 20, pop: 5, gold: 60, items: { plank: 16, stone: 16 }, blocks: { bench: 1, chest: 1, pallet: 1 } },
  { name: 'Деревня', r: 26, pop: 11, gold: 350, items: { brick: 20, cloth: 8, toolset: 2 }, blocks: { hall: 1, well: 1, stall: 1, field: 8 } },
  { name: 'Городок', r: 32, pop: 20, gold: 1400, items: { steel: 12, glass: 16, parts: 8 }, blocks: { tower: 2, stable: 1, desk: 1, kitchen: 1, mailbox: 1 } },
  { name: 'Город', r: 40, pop: 34, gold: 5000, items: { circuit: 8, steel: 40, jewel: 4 }, blocks: { comp: 1, drill: 1, afarm: 1, statue: 2 } },
];
