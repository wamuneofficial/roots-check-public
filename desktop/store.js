'use strict';
// Файлы миров: выбранная папка, запасное место, резервные копии. Без Electron, чтобы проверять тестами.
const fs = require('node:fs/promises');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const MAGIC = 'KORNI2:', EXT = '.korni', MARK = '.korni-papka', BACK = 'Резервные копии';
const MAX = 64 * 1024 * 1024, KEEP = 5, GAP = 10 * 60 * 1000;

const nameOk = f => typeof f === 'string' && f.length <= 120 && f.endsWith(EXT) && !f.startsWith('.') && f === path.basename(f) && !/[\\/:*?"<>|\u0000-\u001f]/.test(f);
const backOk = f => typeof f === 'string' && /^\d{13}\.korni$/.test(f);
function need(v, t) { if (!v) throw new Error(t); }

function parse(text) { // заголовок мира без загрузки в игру
  const t = text.trim(); need(t.startsWith(MAGIC), 'это не файл мира');
  const k = t[MAGIC.length], raw = Buffer.from(t.slice(MAGIC.length + 1), 'base64');
  const e = JSON.parse((k === 'Z' ? zlib.inflateSync(raw, { maxOutputLength: MAX * 2 }) : raw).toString('utf8'));
  need(e.fmt === 'korni-world' && e.m && typeof e.data === 'string', 'это не файл мира'); return e;
}
async function atomic(file, text) { // либо старый файл целиком, либо новый целиком
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(3).toString('hex')}.tmp`, h = await fs.open(tmp, 'w');
  try { await h.writeFile(text, 'utf8'); await h.sync(); } finally { await h.close(); }
  for (let k = 0; ; k++) try { return await fs.rename(tmp, file); } catch (e) { // на Windows файл может на миг держать антивирус
    if (k < 6 && ['EPERM', 'EBUSY', 'EACCES'].includes(e.code)) { await new Promise(r => setTimeout(r, 40 * (k + 1))); continue; } await fs.rm(tmp, { force: true }); throw e;
  }
}
const exists = f => fs.access(f).then(() => true, () => false);

class Store {
  // conf: файл настроек приложения, def: обычная папка, reserve: запасное место
  constructor({ conf, def, reserve, now = Date.now }) { this.conf = conf; this.def = def; this.reserve = reserve; this.now = now; this.c = {}; this.chain = Promise.resolve(); }
  async init() {
    try { this.c = JSON.parse(await fs.readFile(this.conf, 'utf8')) || {}; } catch (e) { this.c = {}; }
    if (typeof this.c.dir !== 'string') { delete this.c.dir; delete this.c.mark; } await fs.mkdir(this.reserve, { recursive: true }); return this;
  }
  get dir() { return this.c.dir || this.def; }
  async saveConf() { await fs.mkdir(path.dirname(this.conf), { recursive: true }); await atomic(this.conf, JSON.stringify(this.c)); }

  // Свою папку создаём сами. Выбранную никогда: если диск вынут, на его месте появилась бы пустая папка.
  async status() {
    const d = this.dir;
    try {
      if (!this.c.dir) await fs.mkdir(d, { recursive: true });
      if (!(await fs.stat(d)).isDirectory()) return { ok: false, why: 'это не папка' };
      if (this.c.dir) { const m = await fs.readFile(path.join(d, MARK), 'utf8').catch(() => ''); if (m.trim() !== this.c.mark) return { ok: false, why: 'подключён другой диск' }; }
      const t = path.join(d, `.${process.pid}-${crypto.randomBytes(3).toString('hex')}.tmp`); await fs.writeFile(t, ''); await fs.rm(t, { force: true }); return { ok: true };
    } catch (e) { return { ok: false, why: { ENOENT: 'диск или папка не найдены', EACCES: 'нет прав на запись', EPERM: 'нет прав на запись', EROFS: 'диск только для чтения', ENOSPC: 'на диске нет места' }[e.code] || 'ошибка ' + (e.code || e.message) }; }
  }
  async use(dir) { // выбрать папку или диск
    need(path.isAbsolute(dir), 'нужен полный путь'); need((await fs.stat(dir)).isDirectory(), 'это не папка');
    const mf = path.join(dir, MARK); let m = (await fs.readFile(mf, 'utf8').catch(() => '')).trim();
    if (!/^[0-9a-f]{16}$/.test(m)) { m = crypto.randomBytes(8).toString('hex'); await fs.writeFile(mf, m); }
    const old = this.dir; if (path.resolve(old) !== path.resolve(dir)) this.old = old; this.c.dir = dir; this.c.mark = m; await this.saveConf();
    return { dir, old: this.old && (await this.names(this.old)).length };
  }
  async useDefault() { if (this.c.dir) this.old = this.dir; delete this.c.dir; delete this.c.mark; await this.saveConf(); return { old: this.old && (await this.names(this.old)).length }; }
  async names(d) { try { return (await fs.readdir(d)).filter(nameOk); } catch (e) { return []; } }
  async copyOld() { // копируем, а не переносим: старые файлы остаются
    need(this.old, 'прежней папки нет'); let n = 0;
    for (const f of await this.names(this.old)) { const a = path.join(this.old, f), b = path.join(this.dir, f); const t = await fs.readFile(a, 'utf8'); let na = 0, nb = -1; try { na = parse(t).m.t; } catch (e) { continue; } if (await exists(b)) try { nb = parse(await fs.readFile(b, 'utf8')).m.t; } catch (e) { } if (nb >= na) continue; await atomic(b, t); n++; } return { n };
  }

  // Когда диск вернулся, новые миры из запасного места переезжают в папку. Старую версию перед заменой кладём в копии.
  async reconcile() {
    for (const f of await this.names(this.reserve)) {
      const a = path.join(this.reserve, f), b = path.join(this.dir, f), text = await fs.readFile(a, 'utf8'); let na, nb = 0, old = null; try { na = parse(text).m.t; } catch (e) { continue; }
      if (await exists(b)) { old = await fs.readFile(b, 'utf8'); try { nb = parse(old).m.t; } catch (e) { } } // время берём из файла мира: у флешек часы файлов грубые
      if (nb > na) await this.keep(f, text, na); else { if (old !== null && nb < na) await this.keep(f, old, nb || this.now()); await atomic(b, text); } await fs.rm(a);
    }
  }
  async keep(f, text, t) { // резервная копия, храним последние KEEP
    const d = path.join(this.dir, BACK, f.slice(0, -EXT.length)); await fs.mkdir(d, { recursive: true });
    await atomic(path.join(d, String(Math.round(t)).padStart(13, '0') + EXT), text);
    const l = (await fs.readdir(d)).filter(backOk).sort(); for (const x of l.slice(0, -KEEP)) await fs.rm(path.join(d, x));
  }
  run(f) { const p = this.chain.then(f); this.chain = p.catch(() => { }); return p; } // операции строго по очереди

  write(f, text, mark) { // mark: сразу положить этот же мир и в копии (перед налётом)
    return this.run(async () => {
      need(nameOk(f), 'недопустимое имя файла'); need(typeof text === 'string' && text.length < MAX, 'мир слишком большой'); parse(text);
      const s = await this.status(); let why = s.why;
      if (s.ok) try {
        await this.reconcile(); const file = path.join(this.dir, f);
        if (await exists(file)) { const l = await this.backups_(f), was = await fs.readFile(file, 'utf8'); let t = 0; try { t = parse(was).m.t; } catch (e) { } if (t && (!l.length || this.now() - +l[0].b.slice(0, 13) > GAP)) await this.keep(f, was, t); }
        await atomic(file, text); if (mark) await this.keep(f, text, this.now()).catch(() => { }); return { where: 'main' };
      } catch (e) { why = e.code || e.message; }
      await atomic(path.join(this.reserve, f), text); return { where: 'reserve', why };
    });
  }
  list() {
    return this.run(async () => {
      const s = await this.status(), out = []; if (s.ok) await this.reconcile().catch(() => { });
      for (const [where, d] of [['main', s.ok && this.dir], ['reserve', this.reserve]]) if (d) for (const f of await this.names(d)) { const st = await fs.stat(path.join(d, f)); let m = null; try { need(st.size < MAX, 'велик'); m = parse(await fs.readFile(path.join(d, f), 'utf8')).m; } catch (e) { } out.push({ f, where, t: m ? m.t : st.mtimeMs, m }); } return out;
    });
  }
  at(f, where) { need(nameOk(f), 'недопустимое имя файла'); return path.join(where === 'reserve' ? this.reserve : this.dir, f); }
  read(f, where) { return this.run(() => fs.readFile(this.at(f, where), 'utf8')); }
  async backups_(f) { const d = path.join(this.dir, BACK, f.slice(0, -EXT.length)); let l = []; try { l = (await fs.readdir(d)).filter(backOk).sort().reverse(); } catch (e) { } return l.map(b => ({ b, d })); }
  backups(f) { return this.run(async () => { need(nameOk(f), 'недопустимое имя файла'); const o = []; for (const { b, d } of await this.backups_(f)) { let m = null; try { m = parse(await fs.readFile(path.join(d, b), 'utf8')).m; } catch (e) { } o.push({ b, t: +b.slice(0, 13), m }); } return o; }); }
  readBackup(f, b) { return this.run(async () => { need(nameOk(f) && backOk(b), 'недопустимое имя файла'); return fs.readFile(path.join(this.dir, BACK, f.slice(0, -EXT.length), b), 'utf8'); }); }
  async info() { const s = await this.status(); return { dir: this.dir, isDef: !this.c.dir, ok: s.ok, why: s.why || '', reserve: (await this.names(this.reserve)).length }; }
}
module.exports = { Store, parse, atomic, nameOk, MAGIC, EXT, BACK, MARK, MAX };
