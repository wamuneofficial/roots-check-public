'use strict';
// Все скрипты игры живут в одной области видимости: одинаковые имена на верхнем уровне молча затирают друг друга.
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../game/js'), seen = {}; let bad = 0;
for (const f of fs.readdirSync(dir)) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^(?:async )?(?:function|const|let|var|class) (\w+)/gm)) { if (seen[m[1]]) { console.log(`${m[1]}: ${seen[m[1]]}, ${f}`); bad = 1; } seen[m[1]] = f; }
process.exitCode = bad;
// вторая проверка: все скрипты подряд, как их видит браузер. Повтор имени даёт ошибку разбора
{ const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '../game'); const list = [...fs.readFileSync(path.join(dir, 'index.html'), 'utf8').matchAll(/src="(js\/[^"]+)"/g)].map(m => m[1]); try { new vm.Script(list.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n')); } catch (e) { console.log(e.message); process.exitCode = 1; } }
