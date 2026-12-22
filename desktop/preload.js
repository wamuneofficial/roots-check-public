'use strict';
// Единственная дверь из игры в систему: ни файлов, ни Node игра напрямую не видит.
const { contextBridge, ipcRenderer } = require('electron');
const call = k => async (...a) => { const r = await ipcRenderer.invoke('desk', k, ...a); if (r.err) throw new Error(r.err); return r.v; };
const api = {}; for (const k of ['info', 'list', 'read', 'write', 'trash', 'backups', 'readBackup', 'pick', 'useDefault', 'copyOld', 'reveal', 'saveAs', 'open', 'quit', 'lang']) api[k] = call(k);
api.onClose = f => ipcRenderer.on('closing', async () => { try { await f(); } catch (e) { } ipcRenderer.send('closed'); });
contextBridge.exposeInMainWorld('desk', api);
