'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs/promises'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib');
const { Store, nameOk, parse, BACK, MARK } = require('../../desktop/store.js');
const world = (id, d, t) => 'KORNI2:Z' + zlib.deflateSync(JSON.stringify({ fmt: 'korni-world', v: 2, m: { id, n: 'Матрос', d, t }, data: '{}' })).toString('base64');
const F = 'Матрос-0123456789.korni', MIN = 60000;
async function make(o = {}) { const root = await fs.mkdtemp(path.join(os.tmpdir(), 'korni-')); const s = await new Store({ conf: path.join(root, 'app', 'papka.json'), def: path.join(root, 'def'), reserve: path.join(root, 'app', 'res'), ...o }).init(); return { root, s }; }

test('запись, список и чтение', async () => {
  const { s } = await make(); assert.deepEqual(await s.write(F, world('0123456789', 3, 1000)), { where: 'main' });
  const l = await s.list(); assert.equal(l.length, 1); assert.equal(l[0].m.d, 3); assert.equal(parse(await s.read(F)).m.n, 'Матрос');
});
test('чужие и опасные имена не проходят', async () => {
  for (const f of ['../a.korni', 'a/b.korni', 'a\\b.korni', '.a.korni', '._Матрос.korni', 'a.txt', 'a:b.korni', '', null, 'x'.repeat(130) + '.korni']) assert.equal(nameOk(f), false, String(f));
  const { s } = await make(); await assert.rejects(s.write('../a.korni', world('a', 1, 1))); await assert.rejects(s.readBackup(F, '../../x')); await assert.rejects(s.write(F, 'мусор'));
});
test('диск вынули: запись в запасное место, папка на его месте не создаётся, при возврате мир переезжает', async () => {
  const { root, s } = await make(), usb = path.join(root, 'usb'); await fs.mkdir(usb); await s.use(usb); await s.write(F, world('0123456789', 1, 1000));
  await fs.rename(usb, usb + '-off'); const r = await s.write(F, world('0123456789', 2, 2000)); assert.equal(r.where, 'reserve'); await assert.rejects(fs.stat(usb));
  let l = await s.list(); assert.deepEqual(l.map(w => [w.where, w.m.d]), [['reserve', 2]]); assert.equal((await s.info()).ok, false);
  await fs.rename(usb + '-off', usb); l = await s.list(); assert.deepEqual(l.map(w => [w.where, w.m.d]), [['main', 2]]); assert.equal((await s.info()).reserve, 0); assert.equal((await s.backups(F))[0].m.d, 1);
});
test('на том же месте другой диск: чужой диск не трогаем', async () => {
  const { root, s } = await make(), usb = path.join(root, 'usb'); await fs.mkdir(usb); await s.use(usb); await fs.rename(usb, usb + '-1'); await fs.mkdir(usb);
  assert.equal((await s.write(F, world('0123456789', 1, 1))).where, 'reserve'); assert.deepEqual(await fs.readdir(usb), []); assert.match((await s.info()).why, /другой диск/);
});
test('более новый мир на диске не затирается старым из запаса', async () => {
  const { root, s } = await make(), usb = path.join(root, 'usb'); await fs.mkdir(usb); await s.use(usb); await fs.writeFile(path.join(s.reserve, F), world('0123456789', 5, 5000)); await fs.writeFile(path.join(usb, F), world('0123456789', 9, 9000));
  assert.equal((await s.list())[0].m.d, 9); assert.equal((await s.backups(F))[0].m.d, 5);
});
test('копии: не чаще раза в десять минут и не больше пяти', async () => {
  let t = 1e12; const { s } = await make({ now: () => t }); for (let k = 0; k < 90; k++) { await s.write(F, world('0123456789', k, t)); t += 2 * MIN; }
  const b = await s.backups(F); assert.equal(b.length, 5); for (let k = 1; k < b.length; k++) assert.ok(b[k - 1].t - b[k].t >= 10 * MIN);
});
test('битый файл виден в списке и не мешает остальным', async () => {
  const { s } = await make(); await s.write(F, world('0123456789', 1, 1)); await fs.writeFile(path.join(s.dir, 'Битый.korni'), 'KORNI2:Zxxx'); await fs.writeFile(path.join(s.dir, '._' + F), 'x');
  const l = await s.list(); assert.equal(l.length, 2); assert.equal(l.find(w => w.f === 'Битый.korni').m, null);
});
test('смена папки: копирование старых миров, исходные на месте, выбор переживает перезапуск', async () => {
  const { root, s } = await make(); await s.write(F, world('0123456789', 4, 4)); const n = path.join(root, 'new'); await fs.mkdir(n); assert.equal((await s.use(n)).old, 1); assert.deepEqual(await s.copyOld(), { n: 1 }); assert.deepEqual(await s.copyOld(), { n: 0 });
  await fs.stat(path.join(root, 'def', F)); await fs.stat(path.join(n, MARK)); const q = await new Store({ conf: s.conf, def: s.def, reserve: s.reserve }).init(); assert.equal(q.dir, n); assert.equal((await q.list()).length, 1);
});
test('после записи не остаётся временных файлов, запись параллельно не портит мир', async () => {
  const { s } = await make(); await Promise.all(Array.from({ length: 20 }, (_, k) => s.write(F, world('0123456789', k, 1e12 + k)))); assert.equal(parse(await s.read(F)).m.d, 19); assert.deepEqual((await fs.readdir(s.dir)).filter(f => f.endsWith('.tmp')), []); void BACK;
});
