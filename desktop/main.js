'use strict';
const { app, BrowserWindow, dialog, ipcMain, Menu, net, protocol, screen, session, shell } = require('electron');
const path = require('node:path'), fs = require('node:fs/promises'), { pathToFileURL } = require('node:url');
const { Store, parse, atomic, MAX } = require('./store.js'), EN = require('../game/js/en.js');
let LANG = 'en'; const tr = s => LANG === 'ru' ? s : EN[s] ?? s; // язык присылает игра

const GAME = path.join(__dirname, '..', 'game'), HOST = 'korni://game/', MAC = process.platform === 'darwin';
const arg = k => { const a = process.argv.find(a => a.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : null; };
const PROBE = arg('probe'); // проверка сборки: свой каталог данных, отчёт в файл
app.setPath('userData', PROBE ? path.join(PROBE, 'data') : path.join(app.getPath('appData'), 'Корни пустоты')); // папка данных прежняя, хотя приложение теперь называется по-английски
protocol.registerSchemesAsPrivileged([{ scheme: 'korni', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!PROBE && !app.requestSingleInstanceLock()) app.quit();

let win = null, store = null, closing = false;
const csp = "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'";
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png' };
async function serve(req) {
  const u = new URL(req.url), rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html', file = path.normalize(path.join(GAME, rel));
  if (u.host !== 'game' || !file.startsWith(GAME + path.sep) || !types[path.extname(file)]) return new Response('Нет такого файла', { status: 404 });
  try { return new Response(await fs.readFile(file), { headers: { 'content-type': types[path.extname(file)], 'content-security-policy': csp, 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' } }); } catch (e) { return new Response('Нет такого файла', { status: 404 }); }
}

const filters = () => [{ name: tr('Мир Корней пустоты'), extensions: ['korni'] }];
const API = {
  info: async () => ({ ...await store.info(), platform: process.platform, version: app.getVersion() }),
  list: () => store.list(), read: (f, w) => store.read(f, w), write: (f, t, k) => store.write(f, t, k), backups: f => store.backups(f), readBackup: (f, b) => store.readBackup(f, b), copyOld: () => store.copyOld(), useDefault: () => store.useDefault(),
  trash: async (f, w) => { await shell.trashItem(store.at(f, w)); }, reveal: async () => { const i = await store.info(); await shell.openPath(i.ok ? i.dir : store.reserve); },
  pick: async () => { const r = await dialog.showOpenDialog(win, { title: tr('Папка или диск для миров'), buttonLabel: tr('Хранить миры здесь'), properties: ['openDirectory', 'createDirectory'] }); return r.canceled ? { cancel: true } : store.use(r.filePaths[0]); },
  saveAs: async (name, text) => { if (typeof text !== 'string' || text.length > MAX) throw new Error('мир слишком большой'); parse(text); const r = await dialog.showSaveDialog(win, { title: tr('Экспорт мира'), defaultPath: path.join(app.getPath('documents'), path.basename(String(name))), filters: filters() }); if (r.canceled) return { cancel: true }; await atomic(r.filePath, text); return { ok: true }; },
  open: async () => { const r = await dialog.showOpenDialog(win, { title: tr('Импорт мира'), properties: ['openFile'], filters: [...filters(), { name: tr('Все файлы'), extensions: ['*'] }] }); if (r.canceled) return { cancel: true }; const s = await fs.stat(r.filePaths[0]); if (s.size > MAX) throw new Error('файл слишком большой'); return { text: await fs.readFile(r.filePaths[0], 'utf8') }; },
  quit: async () => { win.close(); }, lang: async l => { LANG = l === 'ru' ? 'ru' : 'en'; menu(); },
};
ipcMain.handle('desk', async (e, k, ...a) => {
  if (!e.senderFrame || !e.senderFrame.url.startsWith(HOST) || !Object.hasOwn(API, k)) return { err: 'запрещено' };
  try { return { v: await API[k](...a) }; } catch (x) { return { err: x.code === 'ENOENT' ? 'файл не найден' : x.message }; }
});

function menu() {
  if (!MAC) return Menu.setApplicationMenu(null);
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: app.name, submenu: [{ role: 'about', label: tr('Об игре') }, { type: 'separator' }, { role: 'hide', label: tr('Скрыть') }, { role: 'hideOthers', label: tr('Скрыть остальные') }, { type: 'separator' }, { role: 'quit', label: tr('Выйти') }] },
    { label: tr('Правка'), submenu: [{ role: 'undo', label: tr('Отмена') }, { type: 'separator' }, { role: 'cut', label: tr('Вырезать') }, { role: 'copy', label: tr('Скопировать') }, { role: 'paste', label: tr('Вставить') }, { role: 'selectAll', label: tr('Выбрать всё') }] },
    { label: tr('Окно'), submenu: [{ role: 'minimize', label: tr('Свернуть') }, { role: 'togglefullscreen', label: tr('Во весь экран') }] },
  ]));
}
function open() {
  const a = screen.getPrimaryDisplay().workAreaSize;
  win = new BrowserWindow({ width: Math.min(1440, a.width), height: Math.min(900, a.height), minWidth: 760, minHeight: 520, backgroundColor: '#0b0b10', title: tr('Корни пустоты'), show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true, spellcheck: false, backgroundThrottling: !PROBE, devTools: !app.isPackaged } });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.on('close', e => { if (closing) return; e.preventDefault(); closing = true; const end = () => { clearTimeout(t); ipcMain.removeListener('closed', end); if (win && !win.isDestroyed()) win.destroy(); }, t = setTimeout(end, 6000); ipcMain.once('closed', end); win.webContents.send('closing'); }); // сначала сохраняем мир
  win.webContents.on('render-process-gone', () => { closing = true; }); win.on('closed', () => { win = null; closing = false; if (!MAC || PROBE) app.quit(); });
  win.loadURL(HOST + 'index.html'); return win;
}
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => { if (!MAC || PROBE) app.quit(); });
app.whenReady().then(async () => {
  protocol.handle('korni', serve); session.defaultSession.setPermissionRequestHandler((w, p, cb) => cb(p === 'clipboard-sanitized-write' || p === 'fullscreen' || p === 'pointerLock'));
  const data = app.getPath('userData'); store = await new Store({ conf: path.join(data, 'papka.json'), def: PROBE ? path.join(PROBE, 'worlds') : path.join(data, 'Миры'), reserve: path.join(data, 'Запасное место') }).init();
  if (MAC && !app.isPackaged) app.dock.setIcon(path.join(__dirname, 'build', 'icon.png')); // без упаковки значок в Dock сам не появится
  menu(); open(); app.on('activate', () => { if (!win) open(); }); if (PROBE) require('./probe.js')({ app, win, store, dir: PROBE, world: arg('world') });
}).catch(e => { console.error(e); dialog.showErrorBox(tr('Корни пустоты'), tr('Игра не запустилась: ') + tr(e.message)); app.exit(1); });
