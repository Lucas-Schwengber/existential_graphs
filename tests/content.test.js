// node tests/content.test.js : validates js/tutorial.js and js/examples.js against the schemas in SPECS.md
const EG = require('../js/model.js');
require('../js/examples.js'); require('../js/tutorial.js');
let fails = 0, n = 0;
function ok(c, msg) { n++; if (!c) { fails++; console.log('FAIL', msg); } }
function parses(t, where) { try { return EG.parse(t); } catch (e) { ok(false, where + ': "' + t + '" ' + e.message); return null; } n++; }
function spans(html, where) {
  const re = /<span class="egl">([\s\S]*?)<\/span>/g; let m;
  while ((m = re.exec(html || ''))) parses(m[1].replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&quot;/g, '"'), where + ' span');
}
const alphaOnly = g => !Object.values(g.nodes).some(x => x.type === 'line');
const ids = new Set();
(EG.EXAMPLES || []).forEach(ex => {
  const w = 'example ' + ex.id;
  ok(ex.id && !ids.has(ex.id), w + ': unique id'); ids.add(ex.id);
  ok(ex.title && ex.group && typeof ex.egl === 'string' && ex.english, w + ': required fields');
  ok(ex.system === 'alpha' || ex.system === 'beta', w + ': system');
  const g = parses(ex.egl, w); if (g && ex.system === 'alpha') ok(alphaOnly(g), w + ': alpha graph has lines');
  if (ex.goal !== undefined) { const t = parses(ex.goal, w + ' goal'); if (g && t) ok(!EG.equal(g, t), w + ': goal equals start'); }
  spans(ex.note, w);
});
const cids = new Set();
(EG.TUTORIAL || []).forEach(ch => {
  ok(ch.id && !cids.has(ch.id), 'chapter ' + ch.id + ': unique id'); cids.add(ch.id);
  ok(ch.title && (ch.system === 'alpha' || ch.system === 'beta') && Array.isArray(ch.steps) && ch.steps.length, 'chapter ' + ch.id + ': fields');
  (ch.steps || []).forEach((st, i) => {
    const w = 'step ' + ch.id + '.' + i;
    ok(st.title && st.html, w + ': title/html');
    ok(st.mode === undefined || st.mode === 'edit' || st.mode === 'prove', w + ': mode');
    const g = st.graph !== undefined ? parses(st.graph, w) : null;
    spans(st.html, w);
    if (st.task) {
      spans(st.task.prompt, w); spans(st.task.hint, w);
      ok(st.task.prompt && st.task.goal !== undefined, w + ': task prompt/goal');
      const goals = [].concat(st.task.goal).map(t => parses(t, w + ' goal'));
      const chk = st.task.check || 'equal';
      ok(chk === 'equal' || chk === 'equivalent', w + ': check');
      if (chk === 'equivalent') goals.forEach(t => ok(t && alphaOnly(t), w + ': equivalent check needs alpha goal'));
      if (g) goals.forEach(t => t && ok(chk === 'equal' ? !EG.equal(g, t) : !(alphaOnly(g) && EG.equivalent(g, t)), w + ': task already solved at start'));
    }
  });
});
console.log((EG.EXAMPLES || []).length + ' examples, ' + (EG.TUTORIAL || []).length + ' chapters, ' +
  (EG.TUTORIAL || []).reduce((a, c) => a + c.steps.length, 0) + ' steps');
console.log(fails ? fails + ' of ' + n + ' FAILED' : 'all ' + n + ' checks passed'); process.exit(fails ? 1 : 0);
