'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs/promises'), os = require('node:os'), path = require('node:path'), zlib = require('node:zlib');
const { Store } = require('../../desktop/store.js');
const world = (d, t, why) => 'KORNI2:Z' + zlib.deflateSync(JSON.stringify({ fmt: 'korni-world', v: 2, m: { id: '0123456789', n: 'Матрос', d, t, why }, data: '{}' })).toString('base64');
const F = 'Матрос-0123456789.korni', MIN = 60000;

test('копия перед налётом ложится сразу, всего копий не больше пяти', async () => {
  let t = 1e12; const root = await fs.mkdtemp(path.join(os.tmpdir(), 'korni-')); const s = await new Store({ conf: path.join(root, 'app', 'papka.json'), def: path.join(root, 'def'), reserve: path.join(root, 'app', 'res'), now: () => t }).init();
  await s.write(F, world(1, t)); assert.equal((await s.backups(F)).length, 0); t += MIN; assert.deepEqual(await s.write(F, world(2, t, 'raid'), 1), { where: 'main' });
  let b = await s.backups(F); assert.equal(b[0].m.why, 'raid'); assert.equal(b[0].m.d, 2); assert.equal((await s.list())[0].m.d, 2); for (let k = 0; k < 8; k++) { t += MIN; await s.write(F, world(3 + k, t, 'raid'), 1); }
  b = await s.backups(F); assert.equal(b.length, 5); assert.equal(b[0].m.d, 10);
});
