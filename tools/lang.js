// Тексты игры. node tools/lang.js wrap: обернуть новые русские строки в tr. node tools/lang.js: список строк без перевода.
const fs = require('fs'), path = require('path'); let acorn; try { acorn = require('acorn'); } catch (e) { acorn = require('/opt/node-tools/node_modules/acorn'); }
const DIR = path.join(__dirname, '../game/js'), RU = /[а-яё]/i, SKIP = new Set(['lang.js', 'en.js', 'lives.js', 'pages.js']);
function scan(f) { // все русские строки файла: ключ, место, обёрнута ли, внутри ли функции
  const s = fs.readFileSync(path.join(DIR, f), 'utf8'), ast = acorn.parse(s, { ecmaVersion: 2023 }), out = [];
  (function w(n, p, fn) {
    if (!n || typeof n.type !== 'string') return; const isF = /Function/.test(n.type);
    if (n.type === 'Literal' && typeof n.value === 'string' && RU.test(n.value) && !(p.type === 'Property' && p.key === n && !p.computed)) out.push({ k: n.value, a: n.start, b: n.end, fn, t: 0, ok: p.type === 'CallExpression' && p.callee.name === 'tr' });
    if (n.type === 'TemplateLiteral' && n.quasis.some(q => RU.test(q.value.cooked))) out.push({ k: n.quasis.map((q, i) => (i ? `{${i - 1}}` : '') + q.value.cooked).join(''), a: n.start, b: n.end, fn, t: 1, ok: p.type === 'TaggedTemplateExpression' });
    for (const q in n) { if (q === 'type') continue; const v = n[q]; if (Array.isArray(v)) v.forEach(c => c && w(c, n, fn || isF)); else if (v && typeof v.type === 'string') w(v, n, fn || isF); }
  })(ast, { type: '' }, false); return { s, out };
}
const files = () => fs.readFileSync(path.join(DIR, '../index.html'), 'utf8').match(/js\/\w+\.js/g).map(x => x.slice(3)).filter(f => !SKIP.has(f));
function keys() { const m = new Map(); for (const f of files()) for (const x of scan(f).out) if (!m.has(x.k)) m.set(x.k, f); return m; }
function wrap() { let n = 0; for (const f of files()) { let { s, out } = scan(f); for (const x of out.filter(x => x.fn && !x.ok).sort((a, b) => b.a - a.a)) { s = x.t ? s.slice(0, x.a) + 'tr' + s.slice(x.a) : s.slice(0, x.a) + 'tr(' + s.slice(x.a, x.b) + ')' + s.slice(x.b); n++; } fs.writeFileSync(path.join(DIR, f), s); } return n; }
const bare = () => files().flatMap(f => scan(f).out.filter(x => x.fn && !x.ok).map(x => f + ': ' + x.k));
const dict = () => new Function(fs.readFileSync(path.join(DIR, 'en.js'), 'utf8') + ';return EN;')();
// таблицы верхнего уровня с русским текстом, которых нет в LROOTS: их некому перевести
function lost() { const roots = fs.readFileSync(path.join(DIR, 'lang.js'), 'utf8').match(/LROOTS = \(\) => \[(.*?)\]/s)[1].split(/,\s*/).concat(files().flatMap(f => [...fs.readFileSync(path.join(DIR, f), 'utf8').matchAll(/XROOTS\.push\((.*?)\)/g)].flatMap(m => m[1].split(/,\s*/)))), out = []; for (const f of files()) { const { s, out: q } = scan(f), ast = acorn.parse(s, { ecmaVersion: 2023 }); for (const st of ast.body) if (st.type === 'VariableDeclaration') for (const d of st.declarations) if (q.some(x => !x.fn && x.a >= d.start && x.b <= d.end) && !roots.includes(d.id.name)) out.push(f + ': ' + d.id.name); } return out; }
// окна и ошибки приложения
const desk = () => ['main.js', 'store.js'].flatMap(f => [...fs.readFileSync(path.join(DIR, '../../desktop', f), 'utf8').matchAll(/(?:tr\(|need\([^;]*?, |new Error\()'([^']*[а-яё][^']*)'/gi)].map(m => m[1]));
module.exports = { keys, wrap, bare, dict, lost, desk };
if (require.main === module) { if (process.argv[2] === 'wrap') console.log('обёрнуто', wrap()); else { const d = fs.existsSync(path.join(DIR, 'en.js')) ? dict() : {}; let l = ''; for (const [k, f] of keys()) if (d[k] == null) { if (f !== l) console.log('#' + (l = f)); console.log(JSON.stringify(k)); } } }
