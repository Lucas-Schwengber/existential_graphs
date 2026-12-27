// node tests/model.test.js
const EG = require('../js/model.js');
let fails = 0, n = 0;
function eq(a, b, msg) { n++; if (a !== b) { fails++; console.log('FAIL', msg || '', '\n   got:', a, '\n  want:', b); } }
const F = (t, s) => EG.formula(EG.parse(t), s || 'idiomatic');
const find = (g, label, k) => Object.values(g.nodes).filter(x => x.type === 'pred' && x.label === label)[k || 0].id;
const cuts = g => Object.values(g.nodes).filter(x => x.type === 'cut').map(x => x.id);

// formulas
eq(F(''), '⊤'); eq(F('()'), '⊥'); eq(F('P Q'), 'P ∧ Q'); eq(F('(P)'), '¬P');
eq(F('(P (Q))'), 'P → Q'); eq(F('((P) (Q))'), 'P ∨ Q'); eq(F('(P (Q))', 'literal'), '¬(P ∧ ¬Q)');
eq(F('((P))'), 'P'); eq(F('(P Q)'), '¬(P ∧ Q)'); eq(F('(P (Q)) (Q (P))'), '(P → Q) ∧ (Q → P)');
eq(F('((P (Q)) (P))'), '(P → Q) → P');
eq(F('man:x'), '∃x man(x)'); eq(F('(man:x (mortal:x))'), '∀x (man(x) → mortal(x))');
eq(F('man:x (mortal:x)'), '∃x (man(x) ∧ ¬mortal(x))');
eq(F('*x (P:x)'), '∃x¬P(x)'); eq(F('(*x (P:x))'), '∀x P(x)'); eq(F('(P:x)'), '¬∃x P(x)');
eq(F('*x *y (x=y)'), '∃x∃y (x ≠ y)');
eq(F('(person:x (loves:x,y person:y))'), '∀x (person(x) → ∃y (loves(x, y) ∧ person(y)))');
eq(F('person:y (person:x (loves:x,y))'), '∃x (person(x) ∧ ∀y (person(y) → loves(y, x)))');
eq(F('(man:x (mortal:x))', 'literal'), '¬∃x (man(x) ∧ ¬mortal(x))');
eq(F('P:x (P:y (x=y))'), '∃x (P(x) ∧ ∀y (P(y) → x = y))');
eq(F('*x'), '∃x ⊤');
// round trip + canon
for (const t of ['(P (Q))', 'man:x (mortal:x)', '*x (P:x)', '*x *y (x=y)', '(person:x (loves:x,y person:y))', 'a:x b:x c:x', '=:x,y,z P:x Q:y R:z', '"is a man":x']) {
  const g = EG.parse(t); eq(EG.canon(EG.parse(EG.serialize(g))), EG.canon(g), 'roundtrip ' + t + ' -> ' + EG.serialize(g));
}
eq(EG.equal(EG.parse('P (Q (R))'), EG.parse('((R) Q) P')), true);
eq(EG.equal(EG.parse('loves:x,y man:x'), EG.parse('man:b loves:b,a')), true);
eq(EG.equal(EG.parse('loves:x,y man:x'), EG.parse('man:b loves:a,b')), false);
eq(EG.equal(EG.parse('*x (P:x)'), EG.parse('(P:x)')), false);
eq(EG.equal(EG.parse('R:x,y R:y,z R:z,x'), EG.parse('R:c,a R:a,b R:b,c')), true);
// truth tables
eq(EG.truthTable(EG.parse('(P (P))')).verdict, 'tautology'); eq(EG.truthTable(EG.parse('P (P)')).verdict, 'contradiction');
eq(EG.truthTable(EG.parse('(((P (Q)) (P)) (P))')).verdict, 'tautology');
eq(EG.equivalent(EG.parse('((P) (Q))'), EG.parse('((Q) (P)) ((P)(Q))')), true); eq(EG.truthTable(EG.parse('P:x')), null);
// rules: modus ponens  P (P (Q)) |- Q
let g = EG.parse('P (P (Q))');
let outer = cuts(g).find(c => EG.depth(g, c) === 1);
eq(EG.rules.erase(g, find(g, 'P', 1), true).ok, false, 'no erase in odd');
eq(EG.rules.deiterate(g, find(g, 'P', 0)).ok, false, 'cannot deiterate the outer copy');
eq(EG.rules.deiterate(g, find(g, 'P', 1)).ok, true); eq(EG.serialize(g), 'P ((Q))');
eq(EG.rules.doubleCutRemove(g, outer).ok, true); eq(EG.serialize(g), 'P Q');
eq(EG.rules.erase(g, find(g, 'P')).ok, true); eq(EG.serialize(g), 'Q');
// theorem from blank: (P (P))
g = EG.newGraph('alpha'); let r = EG.rules.doubleCutAdd(g, 'root', [], 0, 0); eq(r.ok, true);
eq(EG.rules.canInsert(g, r.id).ok, true); eq(EG.rules.canInsert(g, 'root').ok, false);
let p = EG.addPred(g, r.id, 'P', 0, 0, 0);
let inner = cuts(g).find(c => EG.depth(g, c) === 2);
eq(EG.rules.iterate(g, p, inner, 0, 0).ok, true); eq(EG.serialize(g), '(P (P))');
eq(EG.rules.iterate(g, p, 'root', 0, 0, true).ok, false);
// beta: Barbara-like. (man:x (mortal:x)) socrates:y man:y |- mortal:y
g = EG.parse('socrates:y man:y (man:x (mortal:x))');
outer = cuts(g).find(c => EG.depth(g, c) === 1); inner = cuts(g).find(c => EG.depth(g, c) === 2);
r = EG.rules.iterate(g, find(g, 'man', 0), outer); eq(r.ok, true);
let lx = g.nodes[find(g, 'mortal')].args[0], ly = g.nodes[find(g, 'socrates')].args[0];
eq(EG.rules.join(g, ly, lx, true).ok, true, 'join into odd');
EG.rules.join(g, ly, lx);
eq(EG.serialize(g), 'socrates:x man:x (man:x man:x (mortal:x))');
const inMan = Object.values(g.nodes).filter(x => x.type === 'pred' && x.label === 'man' && x.parent === outer);
eq(EG.rules.deiterate(g, inMan[0].id).ok, true); eq(EG.rules.deiterate(g, inMan[1].id).ok, true);
eq(EG.serialize(g), 'socrates:x man:x ((mortal:x))');
eq(EG.rules.doubleCutRemove(g, inner).ok, true); eq(EG.serialize(g), 'socrates:x man:x mortal:x');
eq(EG.formula(g), '∃x (socrates(x) ∧ man(x) ∧ mortal(x))');
// sever / join side conditions
g = EG.parse('P:x Q:x'); eq(EG.rules.sever(g, find(g, 'Q'), 0).ok, true); eq(EG.serialize(g), 'P:x Q:y');
let ls = Object.values(g.nodes).filter(x => x.type === 'line').map(x => x.id);
eq(EG.rules.join(g, ls[0], ls[1], true).ok, false, 'no join in even');
g = EG.parse('(P:x Q:x)'); eq(EG.rules.sever(g, find(g, 'Q'), 0, true).ok, false);
g = EG.parse('P:x (Q:x)'); eq(EG.rules.sever(g, find(g, 'Q'), 0).ok, true); eq(EG.serialize(g), '*y P:x (Q:y)');
g = EG.parse('P:x ((Q:x))'); eq(EG.rules.sever(g, find(g, 'Q'), 0).ok, true); eq(EG.serialize(g), 'P:x ((Q:y))');
g = EG.parse('(*x ((P:x)))'); eq(EG.rules.doubleCutRemove(g, cuts(g).find(c => EG.depth(g, c) === 2)).ok, true); eq(EG.serialize(g), '(P:x)');
g = EG.parse('(*x (P:x))'); eq(EG.rules.doubleCutRemove(g, cuts(g).find(c => EG.depth(g, c) === 1)).ok, false, 'line scoped in the ring blocks removal');
// editing
g = EG.newGraph('beta'); p = EG.addPred(g, 'root', 'loves', 2, 0, 0); eq(EG.serialize(g), 'loves:x,y');
let c = EG.addCut(g, 'root', 0, 0, [p]); eq(EG.serialize(g), '*x *y (loves:x,y)');
EG.mergeLines(g, g.nodes[p].args[0], g.nodes[p].args[1]); eq(EG.serialize(g), '*x (loves:x,x)');
EG.remove(g, p); eq(EG.serialize(g), '()');
// layout sanity: no NaN, siblings do not overlap
g = EG.parse('(person:x (loves:x,y person:y)) P ((Q) (R))'); const b = EG.boxes(g);
eq(Object.values(b).every(v => isFinite(v.x + v.y + v.w + v.h)), true, 'finite boxes');
const kids = g.nodes.root.children.map(k => b[k]);
let overlap = false; for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) { const A = kids[i], B = kids[j]; if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) overlap = true; }
eq(overlap, false, 'no sibling overlap');
// compound insertion: Peirce's law pieces; fresh flags
eq(F('((P (R)) (Q (S)) ((P Q (R S))))'), '(P → R) ∧ (Q → S) → (P ∧ Q → R ∧ S)'); eq(F('(P ((Q (R))))'), 'P → (Q → R)');
g = EG.parse('(P)'); c = cuts(g)[0]; r = EG.rules.insertCut(g, c, 0, 0); eq(r.ok, true);
eq(EG.rules.insertPred(g, r.id, 'Q', 0, 0, 0).ok, true, 'insert inside fresh cut'); eq(EG.serialize(g), '(P (Q))');
EG.rules.doubleCutAdd(g, 'root', [], 0, 0); eq(EG.rules.insertPred(g, r.id, 'R', 0, 0, 0, true).ok, false, 'fresh cleared by another rule');
g = EG.parse('P:x (Q:x)'); c = cuts(g)[0]; r = EG.rules.insertCut(g, c, 0, 0); let rp = EG.rules.insertPred(g, r.id, 'S', 1, 0, 0);
eq(EG.rules.join(g, g.nodes[find(g, 'P')].args[0], g.nodes[rp.id].args[0]).ok, true, 'fresh line joins in even area'); eq(EG.serialize(g), 'P:x (Q:x (S:x))');
console.log(fails ? fails + ' of ' + n + ' FAILED' : 'all ' + n + ' passed'); process.exit(fails ? 1 : 0);
