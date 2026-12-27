/*
 * model.js: logic core for the existential-graphs tutorial. No DOM. Works in the
 * browser (global `EG`) and in node (`require('./js/model.js')` returns EG).
 *
 * DATA MODEL
 *   graph = { mode: 'alpha' | 'beta', nodes: { id: node }, seq: number }
 *   node  = { id, type, parent, x, y, ... }   (x, y = centre, absolute sheet coordinates)
 *     type 'sheet': id 'root', parent null, children: [ids]
 *     type 'cut'  : children: [ids]            (its box is computed from its contents)
 *     type 'pred' : label: string, args: [lineId]   (args.length = arity; 0 = proposition letter)
 *                   label '=' (EG.ID) is an identity junction (arity >= 2), drawn as a dot
 *     type 'line' : a line of identity. `parent` is its scope: the area holding its outermost
 *                   point (x, y is that point, the "hub"). Its ends are the pred hooks that
 *                   reference it. 0 ends = bare line ("something exists").
 *   An "area" (region) is the sheet or the inside of a cut; identified by the sheet/cut id.
 *   Invariant (kept by EG.normalize): a line's scope encloses the area of every pred attached.
 *
 * API (all functions take the graph first; editing functions mutate it)
 *   EG.newGraph(mode)                      -> graph
 *   EG.clone(g)                            -> deep copy
 *   EG.parse(text, opts?)                  -> graph, laid out. Throws EG.ParseError. opts.mode forces the mode.
 *   EG.serialize(g)                        -> EGL text
 *   EG.canon(g)                            -> canonical string (invariant under reordering and line renaming)
 *   EG.equal(g1, g2)                       -> boolean (same graph up to isomorphism)
 *   EG.formula(g, style)                   -> string; style 'literal' (¬ ∧ ∃ only) or 'idiomatic' (→ ∨ ∀ too)
 *   EG.truthTable(g)                       -> null for beta; else { letters, rows: [{vals, value}], verdict }
 *                                             verdict: 'tautology' | 'contradiction' | 'contingent'
 *   EG.equivalent(g1, g2)                  -> boolean, alpha only (same truth table); null if not alpha
 *   EG.lineNames(g)                        -> { lineId: 'x' | 'y' | ... }  (names used by formula/serialize)
 *
 *   geometry
 *   EG.textWidth(label)                    -> px; the app may replace this with a real measurement
 *   EG.size(g, id)                         -> { w, h } of a leaf (pred, line hub)
 *   EG.boxes(g)                            -> { id: { x, y, w, h } } top-left boxes of every node (cuts fit contents)
 *   EG.layout(g)                           -> assigns x, y to everything (automatic tidy layout)
 *   EG.translate(g, id, dx, dy)            -> move a node and all its descendants
 *   EG.regionAt(g, x, y, excludeId?)       -> id of deepest area containing the point (not inside excludeId)
 *
 *   structure
 *   EG.areaOf(g, id)                       -> id of the area the node sits in (its parent)
 *   EG.depth(g, areaId)                    -> number of cuts around that area (sheet = 0). Even = positive.
 *   EG.isInside(g, id, areaId)             -> true if node id is in areaId or deeper
 *   EG.lca(g, areaA, areaB)                -> deepest common enclosing area
 *   EG.ends(g, lineId)                     -> [{ pred, hook }]
 *
 *   free editing (Edit mode)
 *   EG.addPred(g, area, label, arity, x, y)  -> id   (beta: also creates one fresh line per hook)
 *   EG.addCut(g, area, x, y, wrapIds?)       -> id   (wrapIds: siblings in `area` to enclose)
 *   EG.addLine(g, area, x, y)                -> id   (bare line)
 *   EG.remove(g, id)                         (cut: with contents; line: its hooks get fresh separate lines)
 *   EG.unwrap(g, cutId)                      (delete the cut, keep its contents)
 *   EG.move(g, id, area)                     -> boolean (false if illegal, e.g. into itself)
 *   EG.mergeLines(g, a, b)                   -> id of the merged line (scope = outermost needed)
 *   EG.detach(g, predId, hook)               -> id of the fresh line now on that hook
 *   EG.rename(g, predId, label)
 *   EG.normalize(g)                          repair invariants (called by the functions above)
 *
 *   inference rules (Prove mode). Each returns { ok: true, ... } or { ok: false, why: 'reason' }.
 *   Pass dry = true to only test whether the rule applies.
 *   EG.rules.erase(g, id, dry)                       item in an even area (bare lines: anywhere)
 *   EG.rules.canInsert(g, area)                      insertion is free in odd areas, and inside a cut inserted
 *                                                    earlier in the same run of insertions (nodes flagged `fresh`)
 *   EG.rules.insertPred(g, area, label, arity, x, y, dry) -> { ok, id }   checked insertion, flags the new nodes fresh
 *   EG.rules.insertCut(g, area, x, y, dry)                -> { ok, id }   (empty cut)
 *   EG.rules.insertLine(g, area, x, y, dry)               -> { ok, id }   bare line, allowed anywhere
 *   EG.rules.endInsertion(g)                         clears the fresh flags (every other rule calls it)
 *   EG.rules.iterate(g, id, targetArea, x, y, dry)   copy into same or deeper area -> { ok, id }
 *   EG.rules.deiterate(g, id, dry)                   remove a copy justified by an outer/same-area original
 *   EG.rules.doubleCutAdd(g, area, ids, x, y, dry)   wrap siblings `ids` (may be []) in two cuts -> { ok, id }
 *   EG.rules.doubleCutRemove(g, cutId, dry)          cutId = either cut of an empty-ring double cut
 *   EG.rules.join(g, lineA, lineB, dry)              beta: identify two lines (inner scope must be odd)
 *   EG.rules.sever(g, predId, hook, dry)             beta: cut a line at a hook (needs an even area)
 */
(function (root) {
  'use strict';
  var EG = root.EG = root.EG || {};
  EG.ID = '=';

  /* ---------- basics ---------- */

  EG.newGraph = function (mode) {
    return { mode: mode || 'alpha', seq: 1,
      nodes: { root: { id: 'root', type: 'sheet', parent: null, children: [], x: 0, y: 0 } } };
  };
  EG.clone = function (g) { return JSON.parse(JSON.stringify(g)); };

  function newId(g) { return 'n' + (g.seq++); }
  function N(g, id) { return g.nodes[id]; }
  function isArea(n) { return n && (n.type === 'cut' || n.type === 'sheet'); }

  function attach(g, node, area) {
    node.parent = area;
    g.nodes[node.id] = node;
    N(g, area).children.push(node.id);
  }
  function unlink(g, id) {
    var p = N(g, N(g, id).parent);
    if (p) p.children = p.children.filter(function (c) { return c !== id; });
  }

  EG.areaOf = function (g, id) { return N(g, id).parent; };
  EG.depth = function (g, area) {
    var d = 0, n = N(g, area);
    while (n && n.type === 'cut') { d++; n = N(g, n.parent); }
    return d;
  };
  function chain(g, area) { // area, its parent, ..., root
    var out = [], n = N(g, area);
    while (n) { out.push(n.id); n = n.parent ? N(g, n.parent) : null; }
    return out;
  }
  EG.isInside = function (g, id, area) {
    var n = N(g, id);
    if (isArea(n) && id === area) return true;
    n = n.parent ? N(g, n.parent) : null;
    while (n) { if (n.id === area) return true; n = n.parent ? N(g, n.parent) : null; }
    return false;
  };
  function encloses(g, outer, inner) { return chain(g, inner).indexOf(outer) >= 0; }
  EG.lca = function (g, a, b) {
    var ca = chain(g, a), cb = chain(g, b);
    for (var i = 0; i < ca.length; i++) if (cb.indexOf(ca[i]) >= 0) return ca[i];
    return 'root';
  };
  EG.ends = function (g, lineId) {
    var out = [];
    for (var id in g.nodes) {
      var n = g.nodes[id];
      if (n.type === 'pred') n.args.forEach(function (a, i) { if (a === lineId) out.push({ pred: id, hook: i }); });
    }
    return out;
  };
  function subtree(g, id) { // ids of id and all descendants
    var out = [id], n = N(g, id);
    if (n.children) n.children.forEach(function (c) { out = out.concat(subtree(g, c)); });
    return out;
  }
  function lines(g) {
    return Object.keys(g.nodes).filter(function (id) { return g.nodes[id].type === 'line'; });
  }

  var HOOK_OFFSETS = [[-1, 0], [1, 0], [0, 1], [0, -1]];
  function freshLineFor(g, pred, hook) {
    var p = N(g, pred), arity = p.args.length;
    var s = EG.size(g, pred);
    var o = HOOK_OFFSETS[hook % 4];
    if (arity === 1) o = [-1, 0];
    var l = { id: newId(g), type: 'line',
      x: p.x + o[0] * (s.w / 2 + 26), y: p.y + o[1] * (s.h / 2 + 22) };
    attach(g, l, p.parent);
    p.args[hook] = l.id;
    return l.id;
  }

  EG.normalize = function (g) {
    var id, n;
    // children lists only reference live nodes
    for (id in g.nodes) {
      n = g.nodes[id];
      if (n.children) n.children = n.children.filter(function (c) { return g.nodes[c] && g.nodes[c].parent === n.id; });
    }
    // every hook has a line
    for (id in g.nodes) {
      n = g.nodes[id];
      if (n.type === 'pred') for (var i = 0; i < n.args.length; i++) {
        if (!n.args[i] || !g.nodes[n.args[i]]) freshLineFor(g, id, i);
      }
    }
    // line scope encloses every attached pred
    lines(g).forEach(function (l) {
      var ln = N(g, l), scope = ln.parent;
      EG.ends(g, l).forEach(function (e) { scope = EG.lca(g, scope, N(g, e.pred).parent); });
      if (scope !== ln.parent) { unlink(g, l); ln.parent = scope; N(g, scope).children.push(l); }
    });
    if (lines(g).length) g.mode = 'beta';
    return g;
  };

  /* ---------- free editing ---------- */

  EG.addPred = function (g, area, label, arity, x, y) {
    var p = { id: newId(g), type: 'pred', label: label, args: [], x: x || 0, y: y || 0 };
    attach(g, p, area);
    for (var i = 0; i < (arity || 0); i++) { p.args.push(null); freshLineFor(g, p.id, i); }
    if (arity) g.mode = 'beta';
    return p.id;
  };
  EG.addCut = function (g, area, x, y, wrapIds) {
    var c = { id: newId(g), type: 'cut', children: [], x: x || 0, y: y || 0 };
    attach(g, c, area);
    (wrapIds || []).forEach(function (w) {
      if (N(g, w) && N(g, w).parent === area && w !== c.id) { unlink(g, w); attach(g, N(g, w), c.id); }
    });
    EG.normalize(g);
    return c.id;
  };
  EG.addLine = function (g, area, x, y) {
    var l = { id: newId(g), type: 'line', x: x || 0, y: y || 0 };
    attach(g, l, area);
    g.mode = 'beta';
    return l.id;
  };
  function dropBareLines(g, candidates) {
    candidates.forEach(function (l) {
      if (g.nodes[l] && EG.ends(g, l).length === 0) { unlink(g, l); delete g.nodes[l]; }
    });
  }
  EG.remove = function (g, id) {
    var n = N(g, id);
    if (!n || n.type === 'sheet') return;
    if (n.type === 'line') {
      var es = EG.ends(g, id);
      unlink(g, id); delete g.nodes[id];
      es.forEach(function (e) { freshLineFor(g, e.pred, e.hook); });
      return;
    }
    var ids = subtree(g, id), touched = [];
    ids.forEach(function (i) { if (N(g, i).type === 'pred') touched = touched.concat(N(g, i).args); });
    unlink(g, id);
    ids.forEach(function (i) { delete g.nodes[i]; });
    dropBareLines(g, touched);
    EG.normalize(g);
  };
  EG.unwrap = function (g, cutId) {
    var c = N(g, cutId);
    if (!c || c.type !== 'cut') return;
    var p = c.parent;
    c.children.slice().forEach(function (k) { N(g, k).parent = p; N(g, p).children.push(k); });
    c.children = [];
    unlink(g, cutId); delete g.nodes[cutId];
    EG.normalize(g);
  };
  EG.move = function (g, id, area) {
    var n = N(g, id);
    if (!n || n.type === 'sheet' || !isArea(N(g, area))) return false;
    if (n.type === 'cut' && EG.isInside(g, area, id)) return false;
    if (n.parent === area) return true;
    unlink(g, id); n.parent = area; N(g, area).children.push(id);
    EG.normalize(g);
    return true;
  };
  EG.mergeLines = function (g, a, b) {
    if (a === b || !N(g, a) || !N(g, b)) return a;
    var scope = EG.lca(g, N(g, a).parent, N(g, b).parent);
    EG.ends(g, b).forEach(function (e) { N(g, e.pred).args[e.hook] = a; });
    unlink(g, b); delete g.nodes[b];
    if (N(g, a).parent !== scope) { unlink(g, a); N(g, a).parent = scope; N(g, scope).children.push(a); }
    EG.normalize(g);
    return a;
  };
  EG.detach = function (g, predId, hook) {
    var old = N(g, predId).args[hook];
    var id = freshLineFor(g, predId, hook);
    dropBareLines(g, [old]);
    return id;
  };
  EG.rename = function (g, predId, label) { N(g, predId).label = label; };

  /* ---------- EGL parser ---------- */

  function ParseError(msg, pos) { this.name = 'ParseError'; this.message = msg; this.pos = pos; }
  ParseError.prototype = Object.create(Error.prototype);
  EG.ParseError = ParseError;

  var IDENT0 = /[A-Za-z_]/, IDENT = /[A-Za-z0-9_'\-]/;

  EG.parse = function (text, opts) {
    var g = EG.newGraph('alpha'), i = 0, stack = ['root'];
    var byName = {}, declared = {};
    function line(name) {
      if (!byName[name]) {
        var l = { id: newId(g), type: 'line', x: 0, y: 0, parent: null };
        g.nodes[l.id] = l; byName[name] = l.id;
      }
      return byName[name];
    }
    function ident() {
      var s = i;
      if (!IDENT0.test(text[i] || '')) throw new ParseError('expected a name at position ' + i, i);
      while (i < text.length && IDENT.test(text[i])) i++;
      return text.slice(s, i);
    }
    function args() {
      var out = [ident()];
      while (text[i] === ',') { i++; out.push(ident()); }
      return out;
    }
    function pred(label, names) {
      var p = { id: newId(g), type: 'pred', label: label, args: names.map(line), x: 0, y: 0 };
      attach(g, p, stack[stack.length - 1]);
    }
    while (i < text.length) {
      var ch = text[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '(') {
        var c = { id: newId(g), type: 'cut', children: [], x: 0, y: 0 };
        attach(g, c, stack[stack.length - 1]); stack.push(c.id); i++; continue;
      }
      if (ch === ')') {
        if (stack.length === 1) throw new ParseError('unmatched ")" at position ' + i, i);
        stack.pop(); i++; continue;
      }
      if (ch === '*') {
        i++; var nm = ident();
        if (declared[nm]) throw new ParseError('line "' + nm + '" is declared twice', i);
        declared[nm] = true;
        var lid = line(nm);
        attach(g, N(g, lid), stack[stack.length - 1]);
        continue;
      }
      if (ch === '=') {
        i++;
        if (text[i] !== ':') throw new ParseError('expected "=:x,y,..." at position ' + i, i);
        i++; var a = args();
        if (a.length < 2) throw new ParseError('identity needs at least two lines', i);
        pred(EG.ID, a); continue;
      }
      var label;
      if (ch === '"') {
        var e = text.indexOf('"', i + 1);
        if (e < 0) throw new ParseError('unterminated quote', i);
        label = text.slice(i + 1, e); i = e + 1;
      } else if (IDENT0.test(ch)) {
        label = ident();
        if (text[i] === '=') { i++; pred(EG.ID, [label, ident()]); continue; }
      } else throw new ParseError('unexpected "' + ch + '" at position ' + i, i);
      if (text[i] === ':') { i++; pred(label, args()); } else pred(label, []);
    }
    if (stack.length > 1) throw new ParseError('missing ")"', i);
    // scopes of undeclared lines: smallest area containing all uses
    Object.keys(byName).forEach(function (nm) {
      var l = N(g, byName[nm]), es = EG.ends(g, l.id);
      if (!l.parent) {
        var scope = N(g, es[0].pred).parent;
        es.forEach(function (e) { scope = EG.lca(g, scope, N(g, e.pred).parent); });
        // put the hub next to the first child that carries one of its ends
        l.parent = scope;
        N(g, scope).children.push(l.id);
      } else {
        es.forEach(function (e) {
          if (!encloses(g, l.parent, N(g, e.pred).parent))
            throw new ParseError('line "' + nm + '" is used outside the area where it is declared (*' + nm + ')', 0);
        });
      }
    });
    g.mode = (opts && opts.mode) || (Object.keys(byName).length ? 'beta' : 'alpha');
    EG.layout(g);
    return g;
  };

  /* ---------- names, serialisation, canonical form ---------- */

  var NAMES = ['x', 'y', 'z', 'w', 'u', 'v', 't', 's', 'r'];
  function nameFor(k) { return k < NAMES.length ? NAMES[k] : 'x' + (k - NAMES.length + 1); }

  function orderedChildren(g, area) { // lines first, then preds, then cuts (stable)
    var rank = { line: 0, pred: 1, cut: 2 };
    return N(g, area).children.slice().sort(function (a, b) { return rank[N(g, a).type] - rank[N(g, b).type]; });
  }
  EG.lineNames = function (g) {
    var names = {}, k = 0;
    (function walk(area) {
      orderedChildren(g, area).forEach(function (c) {
        var n = N(g, c);
        if (n.type === 'line') names[c] = nameFor(k++);
        else if (n.type === 'cut') walk(c);
      });
    })('root');
    return names;
  };
  function quote(label) {
    return /^[A-Za-z_][A-Za-z0-9_'\-]*$/.test(label) ? label : '"' + label + '"';
  }
  function naturalScope(g, l) {
    var es = EG.ends(g, l);
    if (!es.length) return null;
    var s = N(g, es[0].pred).parent;
    es.forEach(function (e) { s = EG.lca(g, s, N(g, e.pred).parent); });
    return s;
  }
  EG.serialize = function (g) {
    var names = EG.lineNames(g);
    function item(c) {
      var n = N(g, c);
      if (n.type === 'line') return naturalScope(g, c) === n.parent ? null : '*' + names[c];
      if (n.type === 'cut') return '(' + area(c) + ')';
      var as = n.args.map(function (a) { return names[a]; });
      if (n.label === EG.ID) return as.length === 2 ? as[0] + '=' + as[1] : '=:' + as.join(',');
      return quote(n.label) + (as.length ? ':' + as.join(',') : '');
    }
    function area(a) {
      return orderedChildren(g, a).map(item).filter(function (s) { return s !== null; }).join(' ');
    }
    return area('root');
  };

  function permutations(arr) {
    if (arr.length <= 1) return [arr];
    var out = [];
    arr.forEach(function (x, i) {
      permutations(arr.slice(0, i).concat(arr.slice(i + 1))).forEach(function (p) { out.push([x].concat(p)); });
    });
    return out;
  }
  // Canonical string of the subtree at rootId. Lines scoped inside are renamed canonically;
  // lines scoped outside keep their id (so two subtrees match only if they use the same outer lines).
  function canonOf(g, rootId) {
    var ids = subtree(g, rootId);
    var inner = ids.filter(function (i) { return N(g, i).type === 'line'; });
    var innerSet = {}; inner.forEach(function (l) { innerSet[l] = true; });
    function sig(l) {
      var parts = EG.ends(g, l).map(function (e) {
        var p = N(g, e.pred);
        return p.label + '/' + (p.label === EG.ID ? 0 : e.hook) + '/' + EG.depth(g, p.parent);
      }).sort();
      return EG.depth(g, N(g, l).parent) + '|' + parts.join(';');
    }
    var sigs = {}; inner.forEach(function (l) { sigs[l] = sig(l); });
    var groups = {}, keys;
    inner.forEach(function (l) { (groups[sigs[l]] = groups[sigs[l]] || []).push(l); });
    keys = Object.keys(groups).sort();
    function render(naming) {
      function item(c) {
        var n = N(g, c);
        if (n.type === 'line') return '*' + naming[c];
        if (n.type === 'cut' || n.type === 'sheet') return '(' + n.children.map(item).sort().join(' ') + ')';
        var as = n.args.map(function (a) { return innerSet[a] ? naming[a] : '#' + a; });
        if (n.label === EG.ID) as.sort();
        return JSON.stringify(n.label) + ':' + as.join(',');
      }
      return item(rootId);
    }
    // enumerate orderings within tie groups (capped)
    var orders = [[]], cap = 5040;
    keys.forEach(function (k) {
      var perms = permutations(groups[k]), next = [];
      if (orders.length * perms.length > cap) perms = [groups[k]];
      orders.forEach(function (o) { perms.forEach(function (p) { next.push(o.concat(p)); }); });
      orders = next;
    });
    var best = null;
    orders.forEach(function (o) {
      var naming = {}; o.forEach(function (l, i) { naming[l] = 'v' + String.fromCharCode(65 + Math.floor(i / 26)) + String.fromCharCode(65 + i % 26); });
      var s = render(naming);
      if (best === null || s < best) best = s;
    });
    return best;
  }
  EG.canon = function (g) { return canonOf(g, 'root'); };
  EG.equal = function (g1, g2) { return EG.canon(g1) === EG.canon(g2); };

  /* ---------- reading: formulas ---------- */

  // AST: {t:'top'} {t:'bot'} {t:'atom',label,args} {t:'eq',a,b} {t:'not',a} {t:'and',as}
  //      {t:'or',as} {t:'imp',a,b} {t:'ex',vars,a} {t:'all',vars,a}
  function astArea(g, area, names) {
    var vars = [], items = [];
    orderedChildren(g, area).forEach(function (c) {
      var n = N(g, c);
      if (n.type === 'line') vars.push(names[c]);
      else if (n.type === 'cut') items.push({ t: 'not', a: astArea(g, c, names) });
      else if (n.label === EG.ID) {
        for (var i = 1; i < n.args.length; i++) items.push({ t: 'eq', a: names[n.args[i - 1]], b: names[n.args[i]] });
      } else items.push({ t: 'atom', label: n.label, args: n.args.map(function (a) { return names[a]; }) });
    });
    return { t: 'area', vars: vars, items: items };
  }
  function subst(node, from, to) {
    switch (node.t) {
      case 'atom': return { t: 'atom', label: node.label, args: node.args.map(function (a) { return a === from ? to : a; }) };
      case 'eq': return { t: 'eq', a: node.a === from ? to : node.a, b: node.b === from ? to : node.b };
      case 'not': return { t: 'not', a: subst(node.a, from, to) };
      case 'area': return { t: 'area', vars: node.vars, items: node.items.map(function (i) { return subst(i, from, to); }) };
    }
    return node;
  }
  // ∃b (a = b ∧ φ)  ==>  φ[a/b]
  function simplifyEq(area) {
    area = { t: 'area', vars: area.vars.slice(), items: area.items.slice() };
    var changed = true;
    while (changed) {
      changed = false;
      for (var i = 0; i < area.items.length; i++) {
        var it = area.items[i];
        if (it.t !== 'eq') continue;
        if (it.a === it.b) { area.items.splice(i, 1); changed = true; break; }
        var drop = area.vars.indexOf(it.b) >= 0 ? it.b : (area.vars.indexOf(it.a) >= 0 ? it.a : null);
        if (!drop) continue;
        var keep = drop === it.b ? it.a : it.b;
        area.items.splice(i, 1);
        area.vars = area.vars.filter(function (v) { return v !== drop; });
        area = subst(area, drop, keep);
        changed = true; break;
      }
    }
    area.items = area.items.map(function (it) { return it.t === 'not' ? { t: 'not', a: simplifyEq(it.a) } : it; });
    return area;
  }
  function conj(as) { return as.length === 0 ? { t: 'top' } : as.length === 1 ? as[0] : { t: 'and', as: as }; }
  function disj(as) { return as.length === 1 ? as[0] : { t: 'or', as: as }; }
  function quant(t, vars, a) { return vars.length ? { t: t, vars: vars, a: a } : a; }

  function literal(area) {
    return quant('ex', area.vars, conj(area.items.map(function (it) {
      return it.t === 'not' ? { t: 'not', a: literal(it.a) } : it;
    })));
  }
  function idiom(area) { // positive reading of an area
    return quant('ex', area.vars, conj(area.items.map(function (it) {
      return it.t === 'not' ? idiomNot(it.a) : it;
    })));
  }
  function idiomNot(area) { // reading of ¬(area)
    var pos = area.items.filter(function (it) { return it.t !== 'not'; });
    var neg = area.items.filter(function (it) { return it.t === 'not'; });
    if (!area.items.length) return area.vars.length ? { t: 'not', a: quant('ex', area.vars, { t: 'top' }) } : { t: 'bot' };
    if (!neg.length) {
      if (!area.vars.length && pos.length === 1 && pos[0].t === 'eq') return { t: 'neq', a: pos[0].a, b: pos[0].b };
      return { t: 'not', a: quant('ex', area.vars, conj(pos)) };
    }
    if (!pos.length && neg.length > 1) {
      // ¬(¬A ∧ ¬B): read cuts that themselves hold cuts (conditionals) as antecedents, the plain ones as consequents
      var nested = neg.filter(function (n) { // a lone inner cut (double cut) still reads as a consequent
        var nots = n.a.items.filter(function (i) { return i.t === 'not'; }).length;
        return nots > 0 && !(nots === 1 && n.a.items.length === 1);
      });
      if (nested.length && nested.length < neg.length) {
        var plain = neg.filter(function (n) { return nested.indexOf(n) < 0; });
        return quant('all', area.vars, { t: 'imp', a: conj(nested.map(function (n) { return idiomNot(n.a); })),
          b: disj(plain.map(function (n) { return idiom(n.a); })) });
      }
    }
    var consequent = disj(neg.map(function (n) { return idiom(n.a); }));
    if (!pos.length) return quant('all', area.vars, consequent);
    return quant('all', area.vars, { t: 'imp', a: conj(pos), b: consequent });
  }
  var PREC = { imp: 1, or: 2, and: 3, not: 4, ex: 4, all: 4, atom: 5, eq: 5, neq: 5, top: 5, bot: 5 };
  function show(n, min) {
    var s;
    switch (n.t) {
      case 'top': s = '⊤'; break;
      case 'bot': s = '⊥'; break;
      case 'atom': s = n.label + (n.args.length ? '(' + n.args.join(', ') + ')' : ''); break;
      case 'eq': s = n.a + ' = ' + n.b; break;
      case 'neq': s = n.a + ' ≠ ' + n.b; break;
      case 'not': s = '¬' + show(n.a, 4); break;
      case 'and': s = n.as.map(function (a) { return show(a, 3.5); }).join(' ∧ '); break;
      case 'or': s = n.as.map(function (a) { return show(a, 2.5); }).join(' ∨ '); break;
      case 'imp': s = show(n.a, 1.5) + ' → ' + show(n.b, 1.5); break;
      case 'ex': case 'all':
        s = n.vars.map(function (v) { return (n.t === 'ex' ? '∃' : '∀') + v; }).join('') + ' ' + show(n.a, 4);
        if (n.a.t === n.t || n.a.t === 'ex' || n.a.t === 'all' || n.a.t === 'not') s = s.replace(' ', '');
        break;
    }
    var p = PREC[n.t];
    if ((n.t === 'eq' || n.t === 'neq') && min >= 4) p = 3.9; // x = y under ¬ or a quantifier gets parentheses
    return p < min ? '(' + s + ')' : s;
  }
  EG.formula = function (g, style) {
    var area = astArea(g, 'root', EG.lineNames(g));
    return show(style === 'literal' ? literal(area) : idiom(simplifyEq(area)), 0);
  };

  /* ---------- alpha semantics ---------- */

  function letters(g) {
    var set = {};
    for (var id in g.nodes) if (g.nodes[id].type === 'pred') set[g.nodes[id].label] = true;
    return Object.keys(set).sort();
  }
  function isAlpha(g) {
    for (var id in g.nodes) {
      var n = g.nodes[id];
      if (n.type === 'line' || (n.type === 'pred' && n.args.length)) return false;
    }
    return true;
  }
  function evalArea(g, area, val) {
    return N(g, area).children.every(function (c) {
      var n = N(g, c);
      return n.type === 'cut' ? !evalArea(g, c, val) : !!val[n.label];
    });
  }
  function table(g, ls) {
    var rows = [];
    for (var m = 0; m < (1 << ls.length); m++) {
      var val = {}, vals = [];
      ls.forEach(function (l, i) { var b = !(m >> (ls.length - 1 - i) & 1); val[l] = b; vals.push(b); });
      rows.push({ vals: vals, value: evalArea(g, 'root', val) });
    }
    return rows;
  }
  EG.truthTable = function (g) {
    if (!isAlpha(g)) return null;
    var ls = letters(g);
    if (ls.length > 10) return null;
    var rows = table(g, ls);
    var t = rows.filter(function (r) { return r.value; }).length;
    return { letters: ls, rows: rows, verdict: t === rows.length ? 'tautology' : t === 0 ? 'contradiction' : 'contingent' };
  };
  EG.equivalent = function (g1, g2) {
    if (!isAlpha(g1) || !isAlpha(g2)) return null;
    var set = {}; letters(g1).concat(letters(g2)).forEach(function (l) { set[l] = true; });
    var ls = Object.keys(set).sort();
    if (ls.length > 12) return null;
    var a = table(g1, ls), b = table(g2, ls);
    return a.every(function (r, i) { return r.value === b[i].value; });
  };

  /* ---------- geometry ---------- */

  EG.PAD = 16;          // space between a cut and its contents
  EG.GAP = 18;          // space between siblings in the automatic layout
  EG.textWidth = function (label) { return label.length * 9.2; };
  EG.size = function (g, id) {
    var n = N(g, id);
    if (n.type === 'line') return EG.ends(g, id).length ? { w: 12, h: 12 } : { w: 40, h: 12 };
    if (n.type === 'pred') return n.label === EG.ID ? { w: 10, h: 10 } : { w: Math.max(20, EG.textWidth(n.label) + 12), h: 28 };
    return { w: 48, h: 40 }; // empty cut
  };
  EG.boxes = function (g) {
    var out = {};
    (function box(id) {
      var n = N(g, id), b;
      if (isArea(n) && n.children.length) {
        var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        n.children.forEach(function (c) {
          var cb = box(c);
          x0 = Math.min(x0, cb.x); y0 = Math.min(y0, cb.y);
          x1 = Math.max(x1, cb.x + cb.w); y1 = Math.max(y1, cb.y + cb.h);
        });
        var pad = n.type === 'cut' ? EG.PAD : 0;
        b = { x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
        n.x = b.x + b.w / 2; n.y = b.y + b.h / 2;
      } else {
        var s = n.type === 'sheet' ? { w: 0, h: 0 } : EG.size(g, id);
        b = { x: n.x - s.w / 2, y: n.y - s.h / 2, w: s.w, h: s.h };
      }
      out[id] = b;
      return b;
    })('root');
    return out;
  };
  EG.translate = function (g, id, dx, dy) {
    subtree(g, id).forEach(function (i) { N(g, i).x += dx; N(g, i).y += dy; });
  };
  EG.regionAt = function (g, x, y, excludeId) {
    var boxes = EG.boxes(g), best = 'root', bestDepth = 0;
    for (var id in g.nodes) {
      var n = g.nodes[id];
      if (n.type !== 'cut') continue;
      if (excludeId && (id === excludeId || EG.isInside(g, id, excludeId))) continue;
      var b = boxes[id];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        var d = EG.depth(g, id);
        if (d > bestDepth) { best = id; bestDepth = d; }
      }
    }
    return best;
  };

  // Order the children of an area for layout: source order for preds and cuts, each line hub
  // placed next to the children that carry its ends.
  function layoutOrder(g, area) {
    var kids = N(g, area).children;
    var solid = kids.filter(function (c) { return N(g, c).type !== 'line'; });
    var slots = solid.map(function () { return { before: [], after: [] }; });
    var loose = [];
    kids.forEach(function (c) {
      if (N(g, c).type !== 'line') return;
      var es = EG.ends(g, c), hit = [], lastHookOnly = true;
      solid.forEach(function (s, idx) {
        var inS = es.filter(function (e) { return e.pred === s || EG.isInside(g, e.pred, s); });
        if (inS.length) {
          hit.push(idx);
          inS.forEach(function (e) { var ar = N(g, e.pred).args.length; if (!(ar >= 2 && e.hook === ar - 1 && e.hook !== 2)) lastHookOnly = false; });
        }
      });
      if (!hit.length) loose.push(c);
      else if (hit.length === 1) (lastHookOnly && N(g, solid[hit[0]]).type === 'pred' ? slots[hit[0]].after : slots[hit[0]].before).push(c);
      else slots[hit[0]].after.push(c);
    });
    var out = [];
    solid.forEach(function (s, idx) { out = out.concat(slots[idx].before, [s], slots[idx].after); });
    return loose.concat(out);
  }
  EG.layout = function (g) {
    function place(id) { // lays out subtree around origin (0,0) = its top-left; returns {w,h}
      var n = N(g, id);
      if (!isArea(n)) { var s = EG.size(g, id); n.x = s.w / 2; n.y = s.h / 2; return s; }
      var order = layoutOrder(g, id);
      if (!order.length) { var e = n.type === 'cut' ? EG.size(g, id) : { w: 0, h: 0 }; n.x = e.w / 2; n.y = e.h / 2; return e; }
      var sizes = order.map(place);
      var total = sizes.reduce(function (a, s) { return a + s.w + EG.GAP; }, 0);
      var maxW = Math.max(560, Math.sqrt(total * 90) * 1.8);
      var rows = [[]], rw = 0;
      order.forEach(function (c, i) {
        if (rw > 0 && rw + sizes[i].w > maxW && N(g, c).type !== 'line') { rows.push([]); rw = 0; }
        rows[rows.length - 1].push(i); rw += sizes[i].w + EG.GAP;
      });
      var pad = n.type === 'cut' ? EG.PAD : 0, y = pad, W = 0;
      rows.forEach(function (row) {
        var h = Math.max.apply(null, row.map(function (i) { return sizes[i].h; })), x = pad;
        row.forEach(function (i) {
          EG.translate(g, order[i], x, y + (h - sizes[i].h) / 2);
          x += sizes[i].w + EG.GAP;
        });
        W = Math.max(W, x - EG.GAP + pad); y += h + EG.GAP;
      });
      var H = y - EG.GAP + pad;
      n.x = W / 2; n.y = H / 2;
      return { w: W, h: H };
    }
    var s = place('root');
    // centre on the origin
    N(g, 'root').children.forEach(function (c) { EG.translate(g, c, -s.w / 2, -s.h / 2); });
    N(g, 'root').x = 0; N(g, 'root').y = 0;
    return g;
  };

  /* ---------- inference rules ---------- */

  function no(why) { return { ok: false, why: why }; }
  function even(g, area) { return EG.depth(g, area) % 2 === 0; }
  var R = EG.rules = {};

  // Insertion may put a whole graph into an odd area. The app builds it piece by piece, so the
  // pieces inserted so far are flagged `fresh`; anything may still be added inside a fresh cut.
  // The flags are cleared as soon as any other rule is applied (R.endInsertion).
  function inFresh(g, area) { return chain(g, area).some(function (a) { return N(g, a).fresh; }); }
  R.endInsertion = function (g) { for (var id in g.nodes) delete g.nodes[id].fresh; };
  R.canInsert = function (g, area) {
    return !even(g, area) || inFresh(g, area) ? { ok: true }
      : no('Insertion is only allowed in an odd area (inside an odd number of cuts), or inside a cut you have just inserted.');
  };
  function markFresh(g, id) { subtree(g, id).forEach(function (i) { N(g, i).fresh = true; }); }
  R.insertPred = function (g, area, label, arity, x, y, dry) {
    var c = R.canInsert(g, area); if (!c.ok || dry) return c;
    var id = EG.addPred(g, area, label, arity, x, y);
    N(g, id).fresh = true; N(g, id).args.forEach(function (a) { N(g, a).fresh = true; });
    return { ok: true, id: id };
  };
  R.insertCut = function (g, area, x, y, dry) {
    var c = R.canInsert(g, area); if (!c.ok || dry) return c;
    var id = EG.addCut(g, area, x, y, []); N(g, id).fresh = true;
    return { ok: true, id: id };
  };
  R.insertLine = function (g, area, x, y, dry) { // a bare line may be added anywhere (non-empty universe)
    if (dry) return { ok: true };
    return { ok: true, id: EG.addLine(g, area, x, y) };
  };
  R.erase = function (g, id, dry) {
    var n = N(g, id);
    if (!n || n.type === 'sheet') return no('Nothing to erase.');
    if (n.type === 'line') {
      if (EG.ends(g, id).length) return no('To erase part of a line, sever it at a hook instead.');
    } else if (!even(g, n.parent)) return no('Erasure is only allowed in an even area; this item is inside an odd number of cuts.');
    if (!dry) { R.endInsertion(g); EG.remove(g, id); }
    return { ok: true };
  };
  function copySubtree(g, id, area) {
    var ids = subtree(g, id), map = {};
    ids.forEach(function (i) { map[i] = newId(g); });
    ids.forEach(function (i) {
      var n = JSON.parse(JSON.stringify(N(g, i)));
      n.id = map[i];
      n.parent = i === id ? area : map[n.parent];
      if (n.children) n.children = n.children.map(function (c) { return map[c]; });
      if (n.args) n.args = n.args.map(function (a) { return map[a] || a; });
      g.nodes[n.id] = n;
    });
    N(g, area).children.push(map[id]);
    return map[id];
  }
  R.iterate = function (g, id, target, x, y, dry) {
    var n = N(g, id);
    if (!n || n.type === 'sheet') return no('Select a graph to iterate.');
    if (n.type === 'line' && EG.ends(g, id).length) return no('Iterate a predicate or a cut; attached lines follow automatically.');
    if (!isArea(N(g, target))) return no('Pick a target area.');
    if (!encloses(g, n.parent, target)) return no('A graph may only be iterated into its own area or an area nested inside it.');
    if (n.type === 'cut' && EG.isInside(g, target, id)) return no('A graph cannot be iterated into itself.');
    if (dry) return { ok: true };
    R.endInsertion(g);
    var copy = copySubtree(g, id, target);
    if (x !== undefined && x !== null) EG.translate(g, copy, x - N(g, copy).x, y - N(g, copy).y);
    EG.normalize(g);
    return { ok: true, id: copy };
  };
  R.deiterate = function (g, id, dry) {
    var n = N(g, id);
    if (!n || n.type === 'sheet') return no('Select a graph to deiterate.');
    if (n.type === 'line') return no('Deiterate a predicate or a cut.');
    var me = canonOf(g, id), found = false;
    chain(g, n.parent).forEach(function (area) {
      N(g, area).children.forEach(function (c) {
        if (found || c === id || N(g, c).type !== N(g, id).type) return;
        if (N(g, c).type === 'cut' && EG.isInside(g, id, c)) return;
        if (canonOf(g, c) === me) found = true;
      });
    });
    if (!found) return no('Deiteration needs an identical copy in the same area or in an area enclosing this one (attached to the same lines).');
    if (!dry) { R.endInsertion(g); EG.remove(g, id); }
    return { ok: true };
  };
  R.doubleCutAdd = function (g, area, ids, x, y, dry) {
    ids = ids || [];
    if (!isArea(N(g, area))) return no('Pick an area.');
    for (var i = 0; i < ids.length; i++)
      if (!N(g, ids[i]) || N(g, ids[i]).parent !== area) return no('The selected items must all lie directly in the same area.');
    if (dry) return { ok: true };
    R.endInsertion(g);
    var outer = EG.addCut(g, area, x || 0, y || 0, []);
    var inner = EG.addCut(g, outer, x || 0, y || 0, []);
    ids.forEach(function (w) { unlink(g, w); attach(g, N(g, w), inner); });
    EG.normalize(g);
    return { ok: true, id: outer };
  };
  R.doubleCutRemove = function (g, cutId, dry) {
    var c = N(g, cutId);
    if (!c || c.type !== 'cut') return no('Select a cut.');
    var outer = null, inner = null;
    if (c.children.length === 1 && N(g, c.children[0]).type === 'cut') { outer = c; inner = N(g, c.children[0]); }
    else if (N(g, c.parent).type === 'cut' && N(g, c.parent).children.length === 1) { outer = N(g, c.parent); inner = c; }
    if (!outer) return no('This is not a double cut: the ring between the two cuts must be empty (lines may only pass through).');
    if (dry) return { ok: true };
    R.endInsertion(g);
    var kids = inner.children.slice();
    EG.unwrap(g, inner.id); EG.unwrap(g, outer.id);
    return { ok: true, ids: kids };
  };
  R.join = function (g, a, b, dry) {
    var la = N(g, a), lb = N(g, b);
    if (!la || !lb || la.type !== 'line' || lb.type !== 'line' || a === b) return no('Pick two different lines.');
    var inner, innerFresh;
    if (la.parent === lb.parent) { inner = la.parent; innerFresh = la.fresh || lb.fresh; }
    else if (encloses(g, la.parent, lb.parent)) { inner = lb.parent; innerFresh = lb.fresh; }
    else if (encloses(g, lb.parent, la.parent)) { inner = la.parent; innerFresh = la.fresh; }
    else return no('These lines live in separate areas; neither reaches the other.');
    // a line that came with a just-inserted predicate may be attached anywhere it reaches (part of the insertion)
    if (even(g, inner) && !innerFresh) return no('Joining lines is an insertion: the outermost point of the inner line must lie in an odd area.');
    if (dry) return { ok: true };
    var keep = inner === lb.parent ? a : b, drop = keep === a ? b : a;
    if (la.parent === lb.parent) { keep = lb.fresh && !la.fresh ? a : (la.fresh && !lb.fresh ? b : a); drop = keep === a ? b : a; }
    var keptFresh = N(g, keep).fresh && N(g, drop).fresh;
    var merged = EG.mergeLines(g, keep, drop);
    if (!keptFresh) delete N(g, merged).fresh;
    return { ok: true, id: merged };
  };
  R.sever = function (g, predId, hook, dry) {
    var p = N(g, predId);
    if (!p || p.type !== 'pred' || hook >= p.args.length) return no('Pick a hook of a predicate.');
    var l = N(g, p.args[hook]);
    if (EG.ends(g, l.id).length < 2) return no('This line has nothing else attached; there is nothing to sever.');
    // the new loose end may live in any even area between the predicate and the line's scope
    var target = null;
    chain(g, p.parent).some(function (area) {
      if (even(g, area)) { target = area; return true; }
      return area === l.parent;
    });
    if (!target || !encloses(g, l.parent, target)) return no('Severing a line is an erasure: it needs an even area between this hook and the line\'s outermost point.');
    if (dry) return { ok: true };
    R.endInsertion(g);
    var id = freshLineFor(g, predId, hook);
    if (target !== p.parent) { // put the loose end just outside the cut that holds the predicate
      var top = p; while (top.parent !== target) top = N(g, top.parent);
      var tb = EG.boxes(g)[top.id];
      unlink(g, id); N(g, id).parent = target; N(g, target).children.push(id);
      N(g, id).x = tb.x - 22; N(g, id).y = p.y;
    }
    return { ok: true, id: id };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = EG;
})(typeof window !== 'undefined' ? window : globalThis);
