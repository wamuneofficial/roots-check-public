'use strict';
// Запускает собранную игру с самопроверкой: клавиши, запись, загрузка, сохранение при закрытии, мир с другой системы.
const { spawnSync } = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..'), out = path.join(root, 'probe-out'), N = 'Roots of the Void';
const app = { darwin: `dist/mac-arm64/${N}.app/Contents/MacOS/${N}`, win32: 'dist/win-unpacked/KorniPustoty.exe', linux: 'dist/linux-unpacked/korni-pustoty' }[process.platform];
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const r = spawnSync(path.join(root, app), [...(process.platform === 'linux' ? ['--no-sandbox'] : []), `--probe=${out}`, `--world=${path.join(root, 'tests', 'world.korni')}`], { stdio: 'inherit', timeout: 150000 });
const f = path.join(out, 'report.json'), rep = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; console.log(JSON.stringify(rep, null, 1));
if (!rep || !rep.pass) { console.log('Не прошло. Код выхода: ' + r.status); process.exit(1); } console.log('Готовая игра работает');
