/*
 * app.js: browser UI for the existential-graphs tutorial.
 * Rendering (SVG), interaction (Edit / Prove), reading strip, tutorial engine, examples gallery.
 * All logic lives in model.js (global EG); this file only draws and dispatches.
 *
 * Testing hooks: EG.app.load(egl, {mode, system, goal}), getGraph(), setMode(), setSystem(),
 * setTool(), select(ids), act(name), undo(), redo(), openStep(chapterId, n), renderStatic().
 * URL hash: #egl=...&mode=prove&system=beta&goal=...&tab=examples&step=<chapterId>.<n (1-based)>
 *           &example=<id>&theme=light&panel=0&shade=0&tool=cut
 */
(function () {
  'use strict';
  var EG = window.EG = window.EG || {};
  if (!EG.parse) { document.body.insertAdjacentHTML('afterbegin', '<p style="padding:20px">js/model.js failed to load.</p>'); return; }

  /* ---------- 1. helpers ---------- */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function unit(x, y) { var d = Math.hypot(x, y); return d < 1e-6 ? null : { x: x / d, y: y / d }; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function arr(v) { return v === undefined || v === null ? [] : [].concat(v); }

  var ICONS = {
    select: '<path d="M3.5 2l9 5.2-4.1 1.1L6.6 12.6z" fill="currentColor" stroke="none"/>',
    pred: '<text x="8" y="12.5" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="13" fill="currentColor" stroke="none">P</text>',
    cut: '<rect x="2" y="3.5" width="12" height="9" rx="4.5"/>',
    line: '<path d="M2 8h12" stroke-width="2.6"/><circle cx="8" cy="8" r="2.2" fill="currentColor"/>',
    sever: '<path d="M1.5 8h4M10.5 8h4" stroke-width="2.4"/><path d="M6.8 4.5l2.4 7"/>',
    del: '<path d="M3 4.5h10M6.2 4.5V3h3.6v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
    unwrap: '<rect x="2" y="3.5" width="12" height="9" rx="4.5" stroke-dasharray="2 2"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/>',
    clear: '<path d="M4 2h5.5L12 4.5V14H4z"/>',
    dcut: '<rect x="1.5" y="2.5" width="13" height="11" rx="5.5"/><rect x="4.5" y="5" width="7" height="6" rx="3"/>',
    rmdcut: '<rect x="1.5" y="2.5" width="13" height="11" rx="5.5" stroke-dasharray="2 2"/><rect x="4.5" y="5" width="7" height="6" rx="3" stroke-dasharray="2 2"/>',
    erase: '<path d="M4 4l8 8M12 4l-8 8"/>',
    iterate: '<rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="7" y="7" width="7" height="7" rx="1.5" fill="currentColor" fill-opacity=".25"/>',
    deiterate: '<rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="7" y="7" width="7" height="7" rx="1.5" stroke-dasharray="2 2"/>',
    undo: '<path d="M6 3L2.5 6.5 6 10M3 6.5h6.5a3.5 3.5 0 010 7H7"/>',
    redo: '<path d="M10 3l3.5 3.5L10 10M13 6.5H6.500a3.5 3.5 0 000 7H9"/>',
    tidy: '<path d="M2 3.5h5v3.500H2zM9 3.5h5v3.500H9zM2 9.5h5v3.500H2zM9 9.5h5v3.500H9z"/>',
    fit: '<path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4"/>',
    shade: '<circle cx="8" cy="8" r="5.5"/><path d="M8 2.5a5.5 5.5 0 010 11z" fill="currentColor" stroke="none"/>',
    theme: '<circle cx="8" cy="8" r="3"/><path d="M8 1.500v1.800M8 12.700v1.800M1.500 8h1.800M12.700 8h1.800M3.400 3.400l1.300 1.300M11.300 11.300l1.300 1.300M12.600 3.400l-1.300 1.300M4.700 11.300l-1.300 1.300"/>',
    panel: '<path d="M2 3h12v10H2zM10 3v10"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- 2. text measurement ---------- */

  var LABEL_FONT = 'italic 19px Georgia, "Times New Roman", "DejaVu Serif", serif';
  var measureCtx = null, widthCache = {};
  try { measureCtx = document.createElement('canvas').getContext('2d'); } catch (e) { /* keep the model's estimate */ }
  if (measureCtx) {
    EG.textWidth = function (label) {
      if (widthCache[label] === undefined) {
        measureCtx.font = LABEL_FONT;
        widthCache[label] = Math.ceil(measureCtx.measureText(label).width) + 2;
      }
      return widthCache[label];
    };
  }

  /* ---------- 3. geometry: hooks and lines of identity ---------- */

  var SIDES = { L: [-1, 0], R: [1, 0], B: [0, 1], T: [0, -1] };

  // Where hook `hook` of a predicate sits (D12), plus the outward direction of the line there.
  function hookPoint(g, boxes, predId, hook, hub) {
    var p = g.nodes[predId], b = boxes[predId];
    var cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    if (p.label === EG.ID) return { x: cx, y: cy, dx: 0, dy: 0 };
    var n = p.args.length, hw = b.w / 2 - 1, hh = b.h / 2 - 3;
    if (n === 1) { // nearest point of the label box toward the dot
      var vx = hub.x - cx, vy = hub.y - cy;
      if (Math.abs(vx) <= hw && Math.abs(vy) <= hh) return { x: cx - hw, y: cy, dx: 0, dy: 0 };
      var t = Math.min(Math.abs(vx) > 1e-6 ? hw / Math.abs(vx) : Infinity, Math.abs(vy) > 1e-6 ? hh / Math.abs(vy) : Infinity);
      return { x: cx + vx * t, y: cy + vy * t, dx: 0, dy: 0 };
    }
    var side = n === 3 ? ['L', 'B', 'R'][hook] : ['L', 'R', 'B', 'T'][hook % 4];
    var s = SIDES[side];
    return { x: cx + s[0] * hw, y: cy + s[1] * hh, dx: s[0], dy: s[1] };
  }

  function geometry(g) {
    var boxes = EG.boxes(g), hooks = [], lines = [], endsBy = {}, id, n;
    for (id in g.nodes) {
      n = g.nodes[id];
      if (n.type === 'pred') n.args.forEach(function (a, i) { (endsBy[a] = endsBy[a] || []).push({ pred: id, hook: i }); });
    }
    // label boxes are obstacles: a line should not run through a name
    var labels = [], used = {};
    for (id in g.nodes) if (g.nodes[id].type === 'pred' && g.nodes[id].label !== EG.ID) labels.push({ id: id, b: boxes[id] });
    function curveClear(c, own) {
      for (var k = 1; k < 16; k++) {
        var t = k / 16, u = 1 - t;
        var x = u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6];
        var y = u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7];
        for (var q = 0; q < labels.length; q++) {
          var b = labels[q].b, m = labels[q].id === own ? -5 : 1, my = labels[q].id === own ? -7 : -3;
          if (x > b.x - m && x < b.x + b.w + m && y > b.y - my && y < b.y + b.h + my) return false;
        }
      }
      return true;
    }
    function pathOf(c) { return 'M' + r1(c[0]) + ' ' + r1(c[1]) + 'C' + r1(c[2]) + ' ' + r1(c[3]) + ' ' + r1(c[4]) + ' ' + r1(c[5]) + ' ' + r1(c[6]) + ' ' + r1(c[7]); }
    // Path from the dot to a hook: direct if nothing is in the way, else an arc around the names.
    function route(hub, p, tan, sgn) {
      var dist = Math.hypot(p.x - hub.x, p.y - hub.y), k = Math.min(dist * 0.4, 46);
      var c = [hub.x, hub.y, tan ? hub.x + sgn * tan.x * k : hub.x, tan ? hub.y + sgn * tan.y * k : hub.y, p.x + p.dx * k, p.y + p.dy * k, p.x, p.y];
      if (dist < 30 || curveClear(c, p.pred)) return pathOf(c);
      var b = boxes[p.pred], unary = g.nodes[p.pred].args.length === 1, horiz = Math.abs(p.x - hub.x) >= Math.abs(p.y - hub.y);
      var fallback = null, fbPt = null;
      for (var di = 0; di < 4; di++) for (var si = 0; si < 2; si++) {
        var D = [30, 46, 64, 84][di], s = si ? 1 : -1, hx = p.x, hy = p.y, ox = p.dx, oy = p.dy;
        if (unary) { // attach on the side the arc arrives from
          if (horiz) { hx = b.x + b.w / 2; hy = b.y + b.h / 2 + s * (b.h / 2 - 3); ox = 0; oy = s; }
          else { hy = b.y + b.h / 2; hx = b.x + b.w / 2 + s * (b.w / 2 - 1); ox = s; oy = 0; }
        }
        var ex = hx - hub.x, ey = hy - hub.y, o = s * D * 1.33, cand;
        if (horiz) cand = [hub.x, hub.y, hub.x + ex * 0.2, hub.y + o, hx + ox * 28 - (ox ? 0 : ex * 0.2), hub.y + (ox ? o * 0.8 : o) + (oy ? 0 : ey), hx, hy];
        else cand = [hub.x, hub.y, hub.x + o, hub.y + ey * 0.2, hub.x + o + (ox ? 0 : ex), hy + oy * 36 - (oy ? 0 : ey * 0.2), hx, hy];
        if (!curveClear(cand, p.pred)) continue;
        var key = (horiz ? 'h' : 'v') + s + ':' + D;
        if (!used[key]) { used[key] = true; p.x = hx; p.y = hy; p.dx = ox; p.dy = oy; return pathOf(cand); }
        if (!fallback) { fallback = cand; fbPt = [hx, hy, ox, oy]; }
      }
      if (fallback) { p.x = fbPt[0]; p.y = fbPt[1]; p.dx = fbPt[2]; p.dy = fbPt[3]; return pathOf(fallback); }
      return pathOf(c);
    }
    for (id in g.nodes) {
      n = g.nodes[id];
      if (n.type !== 'line') continue;
      var hub = { x: n.x, y: n.y }, d;
      var pts = (endsBy[id] || []).map(function (e) {
        var hp = hookPoint(g, boxes, e.pred, e.hook, hub);
        hp.pred = e.pred; hp.hook = e.hook; return hp;
      });
      if (!pts.length) d = 'M' + r1(n.x - 20) + ' ' + r1(n.y) + 'H' + r1(n.x + 20);
      else {
        var tan = pts.length === 2 ? (unit(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || { x: 1, y: 0 }) : null;
        d = pts.map(function (p, i) { return route(hub, p, tan, i === 0 ? -1 : 1); }).join('');
      }
      pts.forEach(function (p) { // handle shown by the Sever tool, a little way along the line
        var u = (p.dx || p.dy) ? { x: p.dx, y: p.dy } : (unit(hub.x - p.x, hub.y - p.y) || { x: -1, y: 0 });
        var off = Math.min(10, Math.max(4, Math.hypot(hub.x - p.x, hub.y - p.y) / 2));
        hooks.push({ pred: p.pred, hook: p.hook, x: p.x + u.x * off, y: p.y + u.y * off });
      });
      lines.push({ id: id, d: d, hub: hub, n: pts.length });
    }
    return { boxes: boxes, hooks: hooks, lines: lines };
  }

  /* ---------- 4. SVG markup of a graph ---------- */

  // o: { sel: {id: true}, hover, drop: {id, ok}, join, hooks: bool, hookHover: 'pred:hook' }
  function markup(g, geo, o) {
    o = o || {};
    var sel = o.sel || {}, s = '';
    (function walk(area, depth) {
      g.nodes[area].children.forEach(function (c) {
        var n = g.nodes[c];
        if (n.type !== 'cut') return;
        var b = geo.boxes[c], r = Math.min(b.w / 2, b.h / 2, 30);
        var cls = 'cut ' + ((depth + 1) % 2 ? 'odd' : 'even') + (sel[c] ? ' sel' : '') + (o.hover === c ? ' hover' : '') + (n.fresh ? ' fresh' : '') +
          (o.drop && o.drop.id === c ? ' drop' + (o.drop.ok ? '' : ' no') : '');
        s += '<rect class="' + cls + '" x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" rx="' + r1(r) + '"/>';
        walk(c, depth + 1);
      });
    })('root', 0);
    geo.lines.forEach(function (l) { s += '<path class="loi' + (sel[l.id] ? ' sel' : '') + (g.nodes[l.id].fresh ? ' fresh' : '') + '" d="' + l.d + '"/>'; });
    for (var id in g.nodes) {
      var n = g.nodes[id];
      if (n.type !== 'pred') continue;
      var b = geo.boxes[id];
      if (n.label === EG.ID) {
        s += '<circle class="junction" cx="' + r1(n.x) + '" cy="' + r1(n.y) + '" r="2.6"/>';
        if (sel[id]) s += '<circle class="hub-ring" cx="' + r1(n.x) + '" cy="' + r1(n.y) + '" r="8"/>';
        continue;
      }
      s += '<g class="pred' + (sel[id] ? ' sel' : '') + (n.fresh ? ' fresh' : '') + (o.hover === id ? ' hover' : '') + '">' +
        '<rect class="pbox" x="' + r1(b.x) + '" y="' + r1(b.y) + '" width="' + r1(b.w) + '" height="' + r1(b.h) + '" rx="7"/>' +
        '<text x="' + r1(n.x) + '" y="' + r1(n.y) + '">' + esc(n.label) + '</text></g>';
    }
    geo.lines.forEach(function (l) {
      s += '<circle class="hub' + (sel[l.id] ? ' sel' : '') + (g.nodes[l.id].fresh ? ' fresh' : '') + '" cx="' + r1(l.hub.x) + '" cy="' + r1(l.hub.y) + '" r="5"/>';
      if (sel[l.id] || o.hover === l.id) s += '<circle class="hub-ring" cx="' + r1(l.hub.x) + '" cy="' + r1(l.hub.y) + '" r="9.5"/>';
      if (o.join === l.id) s += '<circle class="hub-ring join" cx="' + r1(l.hub.x) + '" cy="' + r1(l.hub.y) + '" r="13"/>';
    });
    if (o.hooks) geo.hooks.forEach(function (h) {
      s += '<circle class="hook' + (o.hookHover === h.pred + ':' + h.hook ? ' hover' : '') + '" cx="' + r1(h.x) + '" cy="' + r1(h.y) + '" r="5.5"/>';
    });
    return s;
  }

  /* ---------- 5. static thumbnails ---------- */

  function toGraph(x, system) {
    if (typeof x === 'string') return refineHubs(EG.parse(x, system === 'beta' ? { mode: 'beta' } : undefined));
    return x;
  }
  // After the automatic layout: a line with a single end on hook 2 or 3 of a predicate gets its dot
  // on that hook's side (D12), so "loves" shows one dot on the left and one on the right.
  function refineHubs(g) {
    var changed = false;
    for (var id in g.nodes) {
      var l = g.nodes[id];
      if (l.type !== 'line') continue;
      var es = EG.ends(g, id);
      if (es.length !== 1) continue;
      var p = g.nodes[es[0].pred], n = p.args.length;
      if (p.parent !== l.parent || n < 2 || p.label === EG.ID) continue;
      var side = SIDES[n === 3 ? ['L', 'B', 'R'][es[0].hook] : ['L', 'R', 'B', 'T'][es[0].hook % 4]];
      if (side[0] < 0) continue;
      var sz = EG.size(g, p.id);
      l.x = p.x + side[0] * (sz.w / 2 + 26); l.y = p.y + side[1] * (sz.h / 2 + 24);
      changed = true;
    }
    if (changed) { nudge(g); EG.boxes(g); }
    return g;
  }

  // Draws a non-interactive, auto-scaled picture of a graph into containerEl.
  // opts: { scale (default 0.8), maxWidth, maxHeight, shade (default: current setting) }
  function renderStatic(graphOrEgl, el, opts) {
    opts = opts || {};
    var g;
    try { g = toGraph(graphOrEgl); } catch (e) {
      el.textContent = String(graphOrEgl); el.classList.add('egl-error'); el.title = e.message || 'parse error';
      return null;
    }
    var geo = geometry(g), rb = geo.boxes.root, m = 8;
    var empty = !g.nodes.root.children.length;
    var x = empty ? -34 : rb.x - m, y = empty ? -16 : rb.y - m, w = empty ? 68 : rb.w + 2 * m, h = empty ? 32 : rb.h + 2 * m;
    var sc = opts.scale || 0.8;
    if (opts.maxWidth) sc = Math.min(sc, opts.maxWidth / w);
    if (opts.maxHeight) sc = Math.min(sc, opts.maxHeight / h);
    var shade = opts.shade === undefined ? S.shade : opts.shade;
    el.innerHTML = '<svg class="eg-svg' + (shade ? '' : ' noshade') + '" xmlns="http://www.w3.org/2000/svg" width="' + r1(w * sc) + '" height="' + r1(h * sc) +
      '" viewBox="' + r1(x) + ' ' + r1(y) + ' ' + r1(w) + ' ' + r1(h) + '">' + markup(g, geo, {}) + '</svg>';
    return el.firstChild;
  }

  // Replace every <span class="egl">text</span> inside root by a drawing.
  function hydrate(root, scale) {
    Array.prototype.forEach.call(root.querySelectorAll('span.egl'), function (sp) {
      if (sp.getAttribute('data-egl') !== null) return;
      var text = sp.textContent;
      sp.setAttribute('data-egl', text); sp.title = text;
      renderStatic(text, sp, { scale: scale || 0.6, maxWidth: 320 });
    });
  }

  /* ---------- 6. state ---------- */

  var S = {
    g: EG.newGraph('alpha'),
    system: 'alpha', mode: 'edit', tool: 'select',
    pending: null,          // { kind: 'iterate', ids } | { kind: 'dcut' }
    sel: [],
    view: { k: 1.3, tx: 0, ty: 0 },
    hist: [], redo: [],     // entries { g, step: {rule, desc} | null }
    premise: null, goals: [], goalEgl: null, reached: false,
    shade: true, theme: 'dark', panelOpen: true, tab: 'tutorial',
    hover: null, drop: null, join: null, hookHover: null,
    geo: null, lastArity: 1, proofOpen: true
  };
  var T = { view: 'list', ci: 0, si: 0, visited: {}, solved: {}, hint: false, outline: false, status: null, entry: null };
  var X = { filter: 'all', current: null, outline: false };
  var G = null;             // gesture in progress
  var spaceDown = false;

  var svg = $('#canvas'), content = $('#content'), sheetEl = $('#sheet');
  var popup = $('#popup'), popupName = $('#popup-name');
  var P = null;             // inline input state { pt, area, rename }

  function TUT() { return Array.isArray(EG.TUTORIAL) ? EG.TUTORIAL : []; }
  function EXS() { return Array.isArray(EG.EXAMPLES) ? EG.EXAMPLES : []; }

  /* ---------- 7. main render ---------- */

  function render() {
    var g = S.g, geo = S.geo = geometry(g), v = S.view, selMap = {};
    S.sel.forEach(function (id) { selMap[id] = true; });
    content.setAttribute('transform', 'translate(' + r1(v.tx) + ' ' + r1(v.ty) + ') scale(' + v.k.toFixed(4) + ')');
    var s = markup(g, geo, { sel: selMap, hover: S.hover, drop: S.drop, join: S.join, hooks: S.tool === 'sever', hookHover: S.hookHover });
    if (G && G.kind === 'band' && G.b) {
      s += '<rect class="band" x="' + Math.min(G.a.x, G.b.x) + '" y="' + Math.min(G.a.y, G.b.y) + '" width="' + Math.abs(G.a.x - G.b.x) + '" height="' + Math.abs(G.a.y - G.b.y) + '"/>';
    }
    content.innerHTML = s;
    svg.classList.toggle('noshade', !S.shade);
    sheetEl.classList.toggle('drop-root', !!(S.drop && S.drop.id === 'root' && S.drop.ok));
    sheetEl.classList.toggle('drop-root-no', !!(S.drop && S.drop.id === 'root' && !S.drop.ok));
    $('#empty-hint').hidden = g.nodes.root.children.length > 0 || !!P;
    var gs = 28 * v.k; while (gs < 14) gs *= 2;
    sheetEl.style.backgroundSize = gs + 'px ' + gs + 'px';
    sheetEl.style.backgroundPosition = (v.tx - gs / 2) + 'px ' + (v.ty - gs / 2) + 'px';
  }

  function sheetRect() { return sheetEl.getBoundingClientRect(); }
  function toSheet(e) {
    var r = sheetRect();
    return { x: (e.clientX - r.left - S.view.tx) / S.view.k, y: (e.clientY - r.top - S.view.ty) / S.view.k };
  }
  function toScreen(pt) { return { x: pt.x * S.view.k + S.view.tx, y: pt.y * S.view.k + S.view.ty }; }

  function fit() {
    var r = sheetRect(), W = r.width || 900, H = r.height || 600;
    var inset = S.mode === 'prove' && S.proofOpen && W > 700 ? 250 : 0;
    var rb = EG.boxes(S.g).root, has = S.g.nodes.root.children.length > 0;
    var bw = has ? rb.w : 0, bh = has ? rb.h : 0, cx = has ? rb.x + rb.w / 2 : 0, cy = has ? rb.y + rb.h / 2 : 0;
    var k = has ? clamp(Math.min((W - inset - 110) / Math.max(bw, 1), (H - 130) / Math.max(bh, 1)), 0.35, 1.6) : 1.3;
    S.view = { k: k, tx: inset + (W - inset) / 2 - cx * k, ty: H / 2 - cy * k - 6 };
    render();
  }

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.hidden = true; void t.offsetWidth;
    t.textContent = msg; t.className = kind || ''; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, kind === 'ok' ? 2600 : 4600);
  }

  /* ---------- 8. graph hygiene: hubs and overlaps ---------- */

  function topLevel(g, ids) { // drop ids that are missing or sit inside another selected item
    ids = ids.filter(function (id) { return g.nodes[id] && id !== 'root'; });
    return ids.filter(function (id) {
      return !ids.some(function (o) { return o !== id && g.nodes[o].type === 'cut' && EG.isInside(g, id, o); });
    });
  }
  function subtreeIds(g, id) {
    var out = [id], n = g.nodes[id];
    if (n && n.children) n.children.forEach(function (c) { out = out.concat(subtreeIds(g, c)); });
    return out;
  }

  // A line's dot must be drawn in its own area, never inside a cut nested in that area.
  function fixHubs(g) {
    for (var pass = 0; pass < 6; pass++) {
      var boxes = EG.boxes(g), changed = false;
      for (var id in g.nodes) {
        var l = g.nodes[id];
        if (l.type !== 'line') continue;
        var r = EG.regionAt(g, l.x, l.y);
        if (r === l.parent) continue;
        var c = r;
        while (c !== 'root' && g.nodes[c] && g.nodes[c].parent !== l.parent) c = g.nodes[c].parent;
        if (c === 'root' || !g.nodes[c]) continue;
        var b = boxes[c], m = 15;
        var opts = [[l.x - b.x, b.x - m, l.y], [b.x + b.w - l.x, b.x + b.w + m, l.y], [l.y - b.y, l.x, b.y - m], [b.y + b.h - l.y, l.x, b.y + b.h + m]];
        opts.sort(function (p, q) { return p[0] - q[0]; });
        l.x = opts[0][1]; l.y = opts[0][2]; changed = true;
      }
      if (!changed) break;
    }
  }

  // Push overlapping siblings apart (cuts and items in the same area must not overlap).
  function nudge(g, pinned) {
    var pin = {};
    (pinned || []).forEach(function (id) { pin[id] = true; });
    for (var it = 0; it < 60; it++) {
      var boxes = EG.boxes(g), moved = false;
      for (var id in g.nodes) {
        var kids = g.nodes[id].children;
        if (!kids || kids.length < 2) continue;
        for (var i = 0; i < kids.length; i++) for (var j = i + 1; j < kids.length; j++) {
          var a = kids[i], b = kids[j], A = boxes[a], B = boxes[b];
          var la = g.nodes[a].type === 'line', lb = g.nodes[b].type === 'line';
          var m = (la || lb) ? 4 : 10;
          var ox = Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x) + m;
          var oy = Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y) + m;
          if (ox <= 0 || oy <= 0) continue;
          var horiz = ox < oy, amt = (horiz ? ox : oy) + 0.5;
          var ca = horiz ? A.x + A.w / 2 : A.y + A.h / 2, cb = horiz ? B.x + B.w / 2 : B.y + B.h / 2;
          var dir = cb >= ca ? 1 : -1, fa, fb;
          if (pin[a] && !pin[b]) { fa = 0; fb = 1; }
          else if (pin[b] && !pin[a]) { fa = 1; fb = 0; }
          else if (la && !lb) { fa = 1; fb = 0; }
          else if (lb && !la) { fa = 0; fb = 1; }
          else { fa = 0.5; fb = 0.5; }
          if (fa) EG.translate(g, a, horiz ? -dir * amt * fa : 0, horiz ? 0 : -dir * amt * fa);
          if (fb) EG.translate(g, b, horiz ? dir * amt * fb : 0, horiz ? 0 : dir * amt * fb);
          moved = true;
          boxes = EG.boxes(g);
        }
      }
      if (!moved) break;
    }
  }

  /* ---------- 9. history ---------- */

  function commit(before, step, pinned) {
    fixHubs(S.g); nudge(S.g, pinned); fixHubs(S.g);
    S.hist.push({ g: before, step: step || null });
    if (S.hist.length > 300) S.hist.shift();
    S.redo = [];
    afterChange(true);
  }
  // Run fn on the graph; fn may return false to cancel. Returns fn's result.
  function mutate(fn, step, pinnedFn) {
    var before = EG.clone(S.g), r;
    try { r = fn(S.g); } catch (e) { S.g = before; toast(e.message, 'warn'); render(); return false; }
    if (r === false) { S.g = before; render(); return false; }
    commit(before, step, pinnedFn ? pinnedFn(r) : null);
    return r;
  }
  function undo() {
    if (!S.hist.length) return;
    var e = S.hist.pop();
    S.redo.push({ g: S.g, step: e.step });
    S.g = e.g; S.pending = null;
    afterChange(false);
  }
  function redo() {
    if (!S.redo.length) return;
    var e = S.redo.pop();
    S.hist.push({ g: S.g, step: e.step });
    S.g = e.g;
    afterChange(true);
  }
  function afterChange(userChange) {
    S.sel = S.sel.filter(function (id) { return S.g.nodes[id]; });
    S.hover = null; S.drop = null; S.join = null; S.hookHover = null;
    if (S.system === 'alpha' && S.g.mode === 'beta') S.system = 'beta';
    S.g.mode = S.system;
    var was = S.reached;
    S.reached = S.mode === 'prove' && S.goals.length > 0 && S.goals.some(function (gg) { return EG.equal(S.g, gg); });
    render(); updateReading(); updateBars(); updateProof(); updateStatus();
    if (S.reached && !was && userChange) toast('Goal reached.', 'ok');
    if (userChange) tutorialAutoCheck();
    save();
  }

  /* ---------- 10. loading graphs, modes, systems ---------- */

  function parseGoals(goal, system) {
    var out = [];
    arr(goal).forEach(function (t) { try { out.push(toGraph(t, system)); } catch (e) { /* skip bad goal */ } });
    return out;
  }

  // Put a graph on the sheet. opts: { system, mode, goal (EGL | [EGL] | graph), keepView }
  function loadGraph(src, opts) {
    opts = opts || {};
    var g;
    try { g = typeof src === 'string' ? toGraph(src, opts.system) : EG.clone(src); }
    catch (e) { toast('Could not read the graph: ' + e.message, 'warn'); return false; }
    closePopup(false);
    S.system = opts.system === 'beta' || g.mode === 'beta' ? 'beta' : 'alpha';
    g.mode = S.system;
    S.g = g; S.sel = []; S.hist = []; S.redo = []; S.pending = null; S.tool = 'select';
    if (opts.mode) S.mode = opts.mode;
    S.goals = parseGoals(opts.goal, S.system);
    S.goalEgl = S.goals.length ? arr(opts.goal).map(function (x) { return typeof x === 'string' ? x : EG.serialize(x); }) : null;
    S.premise = S.mode === 'prove' ? EG.clone(g) : null;
    S.reached = false;
    buildTools();
    afterChange(false);
    if (!opts.keepView) fit();
    return true;
  }

  function setMode(mode, opts) {
    opts = opts || {};
    if (mode !== 'edit' && mode !== 'prove') return;
    closePopup(false);
    var changed = S.mode !== mode;
    S.mode = mode; S.tool = 'select'; S.pending = null;
    if (opts.goal !== undefined) {
      S.goals = parseGoals(opts.goal, S.system);
      S.goalEgl = S.goals.length ? arr(opts.goal).slice() : null;
    }
    if (mode === 'prove' && (changed || !S.premise)) { S.premise = EG.clone(S.g); S.hist = []; S.redo = []; }
    if (mode === 'edit') S.premise = null;
    S.reached = false;
    buildTools();
    afterChange(false);
  }

  function hasBeta(g) {
    for (var id in g.nodes) { var n = g.nodes[id]; if (n.type === 'line' || (n.type === 'pred' && n.args.length)) return true; }
    return false;
  }
  function setSystem(sys) {
    if (sys !== 'alpha' && sys !== 'beta') return false;
    if (sys === 'alpha' && hasBeta(S.g)) {
      toast('This sheet has lines of identity, which Alpha does not have. Clear the sheet first, or stay in Beta.', 'warn');
      return false;
    }
    closePopup(false);
    S.system = sys; S.g.mode = sys;
    if (sys === 'alpha' && (S.tool === 'line' || S.tool === 'sever')) S.tool = 'select';
    buildTools();
    afterChange(false);
    return true;
  }
  function setTool(t) {
    if (S.system === 'alpha' && (t === 'line' || t === 'sever')) return;
    closePopup(true);
    S.tool = t; S.pending = null; S.hover = null; S.drop = null;
    render(); updateBars(); updateStatus();
  }

  /* ---------- 11. toolbar ---------- */

  var TOOL_DEFS = {
    select: { label: 'Select', icon: 'select', key: 'V', tip: 'Select and move things' },
    pred: { label: 'Predicate', icon: 'pred', key: 'P', tip: 'Click a spot, type a name' },
    cut: { label: 'Cut', icon: 'cut', key: 'C', tip: 'Click an empty spot for an empty cut; with items selected, wraps the selection' },
    line: { label: 'Line', icon: 'line', key: 'L', tip: 'A bare line of identity: "something exists"' },
    sever: { label: 'Sever', icon: 'sever', key: 'S', tip: 'Click a hook to detach the line there' }
  };
  var ACT_DEFS = {
    del: { label: 'Delete', icon: 'del', key: 'Del', tip: 'Delete the selection' },
    unwrap: { label: 'Unwrap', icon: 'unwrap', key: 'U', tip: 'Remove the selected cut, keep its contents' },
    clear: { label: 'Clear', icon: 'clear', tip: 'Clear the sheet' },
    dcut: { label: 'Double cut', icon: 'dcut', key: 'D', tip: 'Wrap the selection in two cuts, or add an empty double cut at the next click' },
    rmdcut: { label: 'Remove double cut', icon: 'rmdcut', key: 'R', tip: 'Select either cut of a double cut' },
    erase: { label: 'Erase', icon: 'erase', key: 'Del', tip: 'Erase the selected item (even area)' },
    iterate: { label: 'Iterate', icon: 'iterate', key: 'I', tip: 'Select an item, press Iterate, click the target area' },
    deiterate: { label: 'Deiterate', icon: 'deiterate', key: 'E', tip: 'Select the inner copy, press Deiterate' }
  };

  function tbButton(kind, name, def, label) {
    return '<button type="button" class="tb" data-' + kind + '="' + name + '" data-tip="' + esc(def.tip || '') + (def.key ? ' (' + def.key + ')' : '') + '">' +
      icon(def.icon) + '<span>' + esc(label || def.label) + '</span></button>';
  }
  function buildTools() {
    var beta = S.system === 'beta', s = '';
    var predLabel = beta ? 'Predicate' : 'Letter';
    var predDef = Object.assign({}, TOOL_DEFS.pred, { tip: beta ? 'Click a spot, type a name and choose the number of hooks (0-3)' : 'Click a spot and type a letter' });
    if (S.mode === 'edit') {
      s += tbButton('tool', 'select', TOOL_DEFS.select) + tbButton('tool', 'pred', predDef, predLabel) + tbButton('tool', 'cut', TOOL_DEFS.cut);
      if (beta) s += tbButton('tool', 'line', TOOL_DEFS.line) + tbButton('tool', 'sever', TOOL_DEFS.sever);
      s += '<span class="tb-sep"></span>' + tbButton('act', 'del', ACT_DEFS.del) + tbButton('act', 'unwrap', ACT_DEFS.unwrap) + tbButton('act', 'clear', ACT_DEFS.clear);
    } else {
      s += tbButton('tool', 'select', TOOL_DEFS.select) + '<span class="tb-sep"></span>' +
        tbButton('act', 'dcut', ACT_DEFS.dcut) + tbButton('act', 'rmdcut', ACT_DEFS.rmdcut) + tbButton('act', 'erase', ACT_DEFS.erase) +
        tbButton('act', 'iterate', ACT_DEFS.iterate) + tbButton('act', 'deiterate', ACT_DEFS.deiterate);
      if (beta) s += tbButton('tool', 'sever', Object.assign({}, TOOL_DEFS.sever, { tip: 'Click a hook to sever the line there (needs an even area)' }));
      var ins = ' Insertion only works in odd (shaded) areas.';
      s += '<span class="tb-sep"></span><span class="tb-label">Insert</span>' +
        tbButton('tool', 'pred', Object.assign({}, predDef, { tip: predDef.tip + '.' + ins }), predLabel) +
        tbButton('tool', 'cut', Object.assign({}, TOOL_DEFS.cut, { tip: 'Insert an empty cut.' + ins }));
      if (beta) s += tbButton('tool', 'line', Object.assign({}, TOOL_DEFS.line, { tip: 'Insert a bare line.' + ins }));
    }
    $('#tools').innerHTML = s;
    updateBars();
  }
  function buildAppBar() {
    function b(act, ic, label, tip, iconOnly) {
      return '<button type="button" class="tb' + (iconOnly ? ' icon-only' : '') + '" data-act="' + act + '" title="' + esc(tip) + '" aria-label="' + esc(label) + '">' +
        icon(ic) + (iconOnly ? '' : '<span>' + label + '</span>') + '</button>';
    }
    $('#bar-actions').innerHTML =
      b('undo', 'undo', 'Undo', 'Undo (Ctrl+Z)') + b('redo', 'redo', 'Redo', 'Redo (Ctrl+Shift+Z)') +
      '<span class="tb-sep"></span>' +
      b('tidy', 'tidy', 'Tidy', 'Tidy: automatic layout (T)') + b('fit', 'fit', 'Fit', 'Fit the graph in view (F)') +
      '<span class="tb-sep"></span>' +
      b('shade', 'shade', 'Shade odd areas', 'Shade odd areas, as in Peirce\'s later drawings', true) +
      b('theme', 'theme', 'Light / dark theme', 'Switch between dark and light theme', true) +
      b('panel', 'panel', 'Side panel', 'Show or hide the side panel', true);
  }

  function ruleCheck(name) { // { ok, why } for the prove-mode rule buttons, from dry runs
    var g = S.g, ids = topLevel(g, S.sel), r, i;
    if (name === 'erase' || name === 'deiterate') {
      if (!ids.length) return { ok: false, why: name === 'erase' ? 'Select the item to erase.' : 'Select the inner copy to deiterate.' };
      for (i = 0; i < ids.length; i++) { r = EG.rules[name](g, ids[i], true); if (!r.ok) return r; }
      return { ok: true };
    }
    if (name === 'rmdcut') {
      if (ids.length !== 1) return { ok: false, why: 'Select either cut of a double cut.' };
      return EG.rules.doubleCutRemove(g, ids[0], true);
    }
    if (name === 'iterate') {
      if (!ids.length) return { ok: false, why: 'Select the item to iterate first.' };
      for (i = 0; i < ids.length; i++) { r = EG.rules.iterate(g, ids[i], g.nodes[ids[i]].parent, 0, 0, true); if (!r.ok) return r; }
      return { ok: true };
    }
    if (name === 'dcut') {
      if (!ids.length) return { ok: true };
      return EG.rules.doubleCutAdd(g, g.nodes[ids[0]].parent, ids, 0, 0, true);
    }
    return { ok: true };
  }

  function updateBars() {
    Array.prototype.forEach.call(document.querySelectorAll('#tools .tb'), function (b) {
      var tool = b.getAttribute('data-tool'), act = b.getAttribute('data-act'), tip = b.getAttribute('data-tip') || '';
      if (tool) b.classList.toggle('on', S.tool === tool && !S.pending);
      if (act) {
        var soft = false, why = '';
        if (S.mode === 'prove') { var c = ruleCheck(act); soft = !c.ok; why = c.why || ''; }
        else if (act === 'del') soft = !S.sel.length;
        else if (act === 'unwrap') soft = !S.sel.some(function (id) { return S.g.nodes[id] && S.g.nodes[id].type === 'cut'; });
        else if (act === 'clear') soft = !S.g.nodes.root.children.length;
        b.classList.toggle('soft-off', soft);
        b.setAttribute('aria-disabled', soft ? 'true' : 'false');
        b.classList.toggle('armed', !!S.pending && ((S.pending.kind === 'iterate' && act === 'iterate') || (S.pending.kind === 'dcut' && act === 'dcut')));
        b.title = tip + (soft && why ? '\nNot now: ' + why : '');
      } else b.title = tip;
    });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-system button'), function (b) { b.classList.toggle('on', b.getAttribute('data-system') === S.system); });
    Array.prototype.forEach.call(document.querySelectorAll('#seg-mode button'), function (b) { b.classList.toggle('on', b.getAttribute('data-mode') === S.mode); });
    var u = $('[data-act="undo"]'), r = $('[data-act="redo"]'), sh = $('[data-act="shade"]');
    if (u) u.disabled = !S.hist.length;
    if (r) r.disabled = !S.redo.length;
    if (sh) sh.classList.toggle('on', S.shade);
    $('#truth-col').hidden = S.system !== 'alpha';
  }

  function updateStatus() {
    var el = $('#status'), prove = S.mode === 'prove', name = S.system === 'beta' ? 'Predicate' : 'Letter', t;
    if (S.pending && S.pending.kind === 'iterate') t = '<b>Iterate</b>: click the target area (the same area or one nested inside it). Esc cancels.';
    else if (S.pending && S.pending.kind === 'dcut') t = '<b>Double cut</b>: click where the empty double cut should go. Esc cancels.';
    else if (S.tool === 'select') t = prove ? '<b>Select</b>: pick an item, then apply a rule. Dragging only tidies the drawing; it never changes areas.'
      : '<b>Select</b>: drag to move; drag an item into or out of a cut to re-nest it. Shift-click adds to the selection.';
    else if (S.tool === 'pred') t = '<b>' + name + '</b>: click a spot' + (prove ? ' inside an odd (shaded) area' : '') + ', type a name, press Enter.';
    else if (S.tool === 'cut') t = '<b>Cut</b>: click ' + (prove ? 'inside an odd (shaded) area to insert an empty cut.' : 'a spot for an empty cut. To wrap items, select them first, then press Cut.');
    else if (S.tool === 'line') t = '<b>Line</b>: click ' + (prove ? 'inside an odd (shaded) area' : 'a spot') + ' to add a bare line of identity.';
    else if (S.tool === 'sever') t = '<b>Sever</b>: click a hook (the small rings) to detach the line there.';
    el.innerHTML = t || '';
    el.classList.toggle('armed', !!S.pending);
  }

  /* ---------- 12. descriptions for the proof log ---------- */

  function brief(g, id) {
    var n = g.nodes[id];
    if (!n) return '?';
    if (n.type === 'pred') return n.label === EG.ID ? 'identity' : n.label;
    if (n.type === 'line') return 'a line';
    if (n.type === 'sheet') return 'the sheet';
    var s = '(' + n.children.filter(function (c) { return g.nodes[c].type !== 'line'; }).map(function (c) { return brief(g, c); }).join(' ') + ')';
    return s.length > 26 ? s.slice(0, 23) + '...)' : s;
  }
  function areaName(g, a) { return a === 'root' ? 'the sheet' : 'cut ' + brief(g, a); }
  function briefs(g, ids) { return ids.map(function (id) { return brief(g, id); }).join(', '); }

  /* ---------- 13. edit-mode actions ---------- */

  function sameArea(g, ids) { return ids.every(function (id) { return g.nodes[id].parent === g.nodes[ids[0]].parent; }); }

  function actDelete() {
    var ids = topLevel(S.g, S.sel);
    if (!ids.length) return toast('Select something to delete first.');
    mutate(function (g) { ids.forEach(function (id) { if (g.nodes[id]) EG.remove(g, id); }); });
  }
  function actUnwrap() {
    var ids = S.sel.filter(function (id) { return S.g.nodes[id] && S.g.nodes[id].type === 'cut'; });
    if (!ids.length) return toast('Select a cut to unwrap.');
    mutate(function (g) { ids.forEach(function (id) { if (g.nodes[id]) EG.unwrap(g, id); }); });
  }
  function actClear() {
    if (!S.g.nodes.root.children.length) return;
    mutate(function () { S.g = EG.newGraph(S.system); });
    S.sel = []; fit();
  }
  function actTidy() {
    if (!S.g.nodes.root.children.length) return;
    var before = EG.clone(S.g);
    EG.layout(S.g); refineHubs(S.g);
    S.hist.push({ g: before, step: null }); S.redo = [];
    afterChange(false); fit();
  }
  function wrapSelection() { // Cut with items selected (Edit mode)
    var g = S.g, ids = topLevel(g, S.sel);
    if (!ids.some(function (id) { return g.nodes[id].type !== 'line'; })) return false;
    if (!sameArea(g, ids)) { toast('To wrap several items in one cut they must lie directly in the same area.', 'warn'); return true; }
    var id = mutate(function (gg) { return EG.addCut(gg, gg.nodes[ids[0]].parent, 0, 0, ids); });
    if (id) { S.sel = [id]; render(); updateBars(); }
    return true;
  }

  // Copy a parsed graph into area of g around (x, y). Returns the new top-level ids.
  function graft(g, sub, area, x, y) {
    var map = {}, id, out = [];
    for (id in sub.nodes) if (id !== 'root') map[id] = 'n' + (g.seq++);
    for (id in sub.nodes) {
      if (id === 'root') continue;
      var n = JSON.parse(JSON.stringify(sub.nodes[id]));
      n.id = map[id]; n.parent = n.parent === 'root' ? area : map[n.parent];
      if (n.children) n.children = n.children.map(function (c) { return map[c]; });
      if (n.args) n.args = n.args.map(function (a) { return map[a]; });
      n.x += x; n.y += y;
      g.nodes[n.id] = n;
    }
    sub.nodes.root.children.forEach(function (c) { g.nodes[area].children.push(map[c]); out.push(map[c]); });
    EG.normalize(g);
    return out;
  }

  function insertAllowed(area) { // Prove mode: insertion only in odd areas (or inside a cut being inserted)
    if (S.mode !== 'prove') return { ok: true };
    if (S.tool === 'line' && EG.rules.insertLine) return EG.rules.insertLine(S.g, area, 0, 0, true);
    return EG.rules.canInsert(S.g, area);
  }
  function anyFresh(g) { for (var id in g.nodes) if (g.nodes[id].fresh) return true; return false; }
  // Proof-log entry for an insertion; consecutive insertions are shown as one step.
  function insertStep(desc) { return S.mode === 'prove' ? { rule: 'Insert', desc: desc, cont: anyFresh(S.g) } : null; }
  function unwrapRule(r) { if (!r.ok) throw new Error(r.why); return r.id; }

  function addNamed(text, arity, area, pt) {
    var prove = S.mode === 'prove', g0 = S.g, where = areaName(g0, area);
    // a name, or (when it contains EGL punctuation and parses) a whole graph
    var sub = null;
    if (/[()*=:]/.test(text) && text !== '=') { try { sub = EG.parse(text, S.system === 'beta' ? { mode: 'beta' } : undefined); } catch (e) { sub = null; } }
    if (sub && S.system === 'alpha' && hasBeta(sub)) { toast('That text uses lines of identity; switch to Beta first.', 'warn'); return; }
    if (text === '=' && arity < 2) arity = 2;
    if (S.system === 'alpha') arity = 0;
    var ids = mutate(function (g) {
      if (sub) {
        var made = graft(g, sub, area, pt.x, pt.y);
        if (prove) made.forEach(function (m) { subtreeIds(g, m).forEach(function (k) { g.nodes[k].fresh = true; }); });
        return made;
      }
      if (prove && EG.rules.insertPred) return [unwrapRule(EG.rules.insertPred(g, area, text, arity, pt.x, pt.y))];
      return [EG.addPred(g, area, text, arity, pt.x, pt.y)];
    }, insertStep(text + ' into ' + where), function (r) { return r; });
    if (ids) { S.sel = ids.filter(function (id) { return S.g.nodes[id]; }); render(); updateBars(); }
  }

  /* ---------- 14. prove-mode rules ---------- */

  function applyRule(rule, desc, fn) {
    var before = EG.clone(S.g), r;
    try { r = fn(S.g); } catch (e) { r = { ok: false, why: 'Internal error: ' + e.message }; }
    if (!r || !r.ok) { S.g = before; render(); toast((r && r.why) || 'That rule does not apply here.', 'warn'); return null; }
    commit(before, { rule: rule, desc: desc }, r.pinned || null);
    return r;
  }
  function each(ids, fn) { // apply fn to every id; stop at the first refusal
    return function (g) {
      var last = { ok: true };
      for (var i = 0; i < ids.length; i++) { last = fn(g, ids[i], i); if (!last.ok) return last; }
      return last;
    };
  }

  function ruleErase() {
    var g = S.g, ids = topLevel(g, S.sel);
    if (!ids.length) return toast('Select the item to erase.', 'warn');
    applyRule('Erase', briefs(g, ids) + ' from ' + areaName(g, g.nodes[ids[0]].parent), each(ids, function (gg, id) { return EG.rules.erase(gg, id); }));
  }
  function ruleDeiterate() {
    var g = S.g, ids = topLevel(g, S.sel);
    if (!ids.length) return toast('Select the inner copy to deiterate.', 'warn');
    applyRule('Deiterate', briefs(g, ids) + ' from ' + areaName(g, g.nodes[ids[0]].parent), each(ids, function (gg, id) { return EG.rules.deiterate(gg, id); }));
  }
  function ruleRemoveDouble() {
    var g = S.g, ids = topLevel(g, S.sel);
    if (ids.length !== 1) return toast('Select either cut of a double cut.', 'warn');
    var r = applyRule('Remove double cut', 'around ' + (function () {
      var c = g.nodes[ids[0]];
      if (c.type !== 'cut') return brief(g, ids[0]);
      var inner = c.children.length === 1 && g.nodes[c.children[0]].type === 'cut' ? g.nodes[c.children[0]] : c;
      var inside = inner.children.filter(function (k) { return g.nodes[k].type !== 'line'; });
      return inside.length ? briefs(g, inside) : 'nothing';
    })(), function (gg) { return EG.rules.doubleCutRemove(gg, ids[0]); });
    if (r && r.ids) { S.sel = r.ids.filter(function (id) { return S.g.nodes[id]; }); render(); updateBars(); }
  }
  function ruleDoubleCut() {
    var g = S.g, ids = topLevel(g, S.sel);
    if (!ids.length) { S.pending = { kind: 'dcut' }; S.tool = 'select'; updateBars(); updateStatus(); render(); return; }
    var r = applyRule('Double cut', 'around ' + briefs(g, ids), function (gg) { return EG.rules.doubleCutAdd(gg, gg.nodes[ids[0]].parent, ids, 0, 0); });
    if (r && r.id) { S.sel = [r.id]; render(); updateBars(); }
  }
  function ruleIterateArm() {
    var c = ruleCheck('iterate');
    if (!c.ok) return toast(c.why, 'warn');
    S.pending = { kind: 'iterate', ids: topLevel(S.g, S.sel) }; S.tool = 'select';
    updateBars(); updateStatus(); render();
  }
  function pendingClick(pt) {
    var g = S.g, area = EG.regionAt(g, pt.x, pt.y), p = S.pending, r;
    if (p.kind === 'dcut') {
      r = applyRule('Double cut', 'empty, on ' + areaName(g, area), function (gg) {
        var res = EG.rules.doubleCutAdd(gg, area, [], pt.x, pt.y);
        if (res.ok) res.pinned = [res.id];
        return res;
      });
      if (r) { S.pending = null; S.sel = [r.id]; }
    } else {
      var ids = p.ids.filter(function (id) { return g.nodes[id]; }), made = [];
      r = applyRule('Iterate', briefs(g, ids) + ' into ' + areaName(g, area), function (gg) {
        var res = each(ids, function (g2, id, i) {
          var one = EG.rules.iterate(g2, id, area, pt.x + i * 34, pt.y + i * 10);
          if (one.ok) made.push(one.id);
          return one;
        })(gg);
        if (res.ok) res.pinned = made.slice();
        return res;
      });
      if (r) { S.pending = null; S.sel = made.filter(function (id) { return S.g.nodes[id]; }); }
    }
    render(); updateBars(); updateStatus();
  }
  function severAt(h) {
    var g = S.g, p = g.nodes[h.pred];
    if (S.mode === 'prove') {
      applyRule('Sever', 'the line at ' + brief(g, h.pred) + (p.args.length > 1 ? ', hook ' + (h.hook + 1) : ''), function (gg) { return EG.rules.sever(gg, h.pred, h.hook); });
    } else {
      if (EG.ends(g, p.args[h.hook]).length < 2) return toast('This line has nothing else attached; there is nothing to detach.');
      mutate(function (gg) { EG.detach(gg, h.pred, h.hook); });
    }
  }

  var ACTIONS = {
    del: function () { if (S.mode === 'prove') ruleErase(); else actDelete(); },
    unwrap: actUnwrap, clear: actClear, tidy: actTidy, fit: fit, undo: undo, redo: redo,
    dcut: ruleDoubleCut, rmdcut: ruleRemoveDouble, erase: ruleErase, iterate: ruleIterateArm, deiterate: ruleDeiterate,
    shade: function () { S.shade = !S.shade; render(); updateBars(); refreshThumbs(); save(); },
    theme: function () { setTheme(S.theme === 'dark' ? 'light' : 'dark'); save(); },
    panel: function () { setPanel(!S.panelOpen); save(); }
  };
  function act(name) {
    closePopup(true);
    if (name !== 'iterate' && name !== 'dcut') S.pending = null;
    if (ACTIONS[name]) ACTIONS[name]();
    updateBars(); updateStatus();
  }
  function toolPressed(t) {
    if (t === 'cut' && S.mode === 'edit' && S.sel.length) { closePopup(true); if (wrapSelection()) { S.tool = 'select'; updateBars(); updateStatus(); return; } }
    setTool(t);
  }

  /* ---------- 15. inline name input ---------- */

  function openPopup(pt, area, renameId) {
    P = { pt: pt, area: area, rename: renameId || null };
    var sc = toScreen(pt), r = sheetRect();
    popup.hidden = false;
    $('#popup-hooks').hidden = S.system !== 'beta' || !!renameId;
    $('#popup-arity').textContent = S.lastArity;
    popupName.value = renameId ? S.g.nodes[renameId].label : '';
    popupName.placeholder = S.system === 'beta' ? 'predicate' : 'letter';
    popup.style.left = clamp(sc.x, 30, Math.max(30, r.width - 250)) + 'px';
    popup.style.top = clamp(sc.y, 26, Math.max(26, r.height - 26)) + 'px';
    $('#empty-hint').hidden = true;
    popupName.focus(); popupName.select();
  }
  function closePopup(confirm) {
    if (!P) return;
    var p = P, text = popupName.value.trim();
    P = null; popup.hidden = true;
    if (confirm && text) {
      if (p.rename) {
        if (S.g.nodes[p.rename] && S.g.nodes[p.rename].label !== text) mutate(function (g) { EG.rename(g, p.rename, text); });
      } else if (S.g.nodes[p.area]) addNamed(text, S.lastArity, p.area, p.pt);
    } else render();
  }
  function stepArity(d) {
    S.lastArity = clamp(S.lastArity + d, 0, 3);
    $('#popup-arity').textContent = S.lastArity;
  }
  popupName.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); closePopup(true); svg.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); closePopup(false); svg.focus(); }
    else if (e.key === 'ArrowUp' && !$('#popup-hooks').hidden) { e.preventDefault(); stepArity(1); }
    else if (e.key === 'ArrowDown' && !$('#popup-hooks').hidden) { e.preventDefault(); stepArity(-1); }
    e.stopPropagation();
  });
  $('#popup-hooks').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { stepArity(+b.getAttribute('data-step')); popupName.focus(); }
  });
  popup.addEventListener('pointerdown', function (e) { e.stopPropagation(); });

  /* ---------- 16. pointer interaction on the sheet ---------- */

  function hitTest(pt) {
    var g = S.g, geo = S.geo, i, id;
    if (S.tool === 'sever' && !S.pending) {
      for (i = 0; i < geo.hooks.length; i++) if (Math.hypot(pt.x - geo.hooks[i].x, pt.y - geo.hooks[i].y) < 9) return { type: 'hook', pred: geo.hooks[i].pred, hook: geo.hooks[i].hook };
    }
    for (i = 0; i < geo.lines.length; i++) if (Math.hypot(pt.x - geo.lines[i].hub.x, pt.y - geo.lines[i].hub.y) < 10) return { type: 'line', id: geo.lines[i].id };
    for (id in g.nodes) {
      var n = g.nodes[id];
      if (n.type !== 'pred' && !(n.type === 'line')) continue;
      var b = geo.boxes[id], m = n.type === 'pred' && n.label !== EG.ID ? 0 : 5;
      if (pt.x >= b.x - m && pt.x <= b.x + b.w + m && pt.y >= b.y - m && pt.y <= b.y + b.h + m) return { type: n.type, id: id };
    }
    var r = EG.regionAt(g, pt.x, pt.y);
    return r !== 'root' ? { type: 'cut', id: r } : null;
  }

  // Lines that travel with dragged items: every end is on a dragged item and the dot shares their area.
  function companions(g, ids) {
    var inside = {}, parents = {}, out = [];
    ids.forEach(function (id) { parents[g.nodes[id].parent] = true; subtreeIds(g, id).forEach(function (s) { inside[s] = true; }); });
    for (var id in g.nodes) {
      var n = g.nodes[id];
      if (n.type !== 'line' || inside[id] || !parents[n.parent]) continue;
      var es = EG.ends(g, id);
      if (es.length && es.every(function (e) { return inside[e.pred]; })) out.push(id);
    }
    return out;
  }
  function detached(g, ids) { // copy of g without the dragged items, to find the area under the pointer
    var c = EG.clone(g);
    ids.forEach(function (id) {
      if (!c.nodes[id]) return;
      var p = c.nodes[c.nodes[id].parent];
      if (p) p.children = p.children.filter(function (k) { return k !== id; });
      subtreeIds(c, id).forEach(function (s) { delete c.nodes[s]; });
    });
    return c;
  }

  function startDrag(e, pt) {
    var g = S.g, main = topLevel(g, S.sel);
    if (!main.length) return;
    var snap = EG.clone(g), all = main.concat(companions(g, main));
    G = { kind: 'drag', main: main, ids: all, pt0: pt, sx: e.clientX, sy: e.clientY, snap: snap, base: detached(snap, all), moved: false, join: null, target: null };
  }
  function dragMove(e, pt) {
    if (!G.moved && Math.hypot(e.clientX - G.sx, e.clientY - G.sy) < 4) return;
    G.moved = true;
    var g = EG.clone(G.snap), dx = pt.x - G.pt0.x, dy = pt.y - G.pt0.y;
    G.ids.forEach(function (id) { EG.translate(g, id, dx, dy); });
    G.join = null; G.target = null;
    var single = G.main.length === 1 && g.nodes[G.main[0]].type === 'line' ? G.main[0] : null;
    if (single) {
      var me = g.nodes[single], best = 14;
      for (var id in g.nodes) {
        var o = g.nodes[id];
        if (o.type !== 'line' || id === single) continue;
        var d = Math.hypot(o.x - me.x, o.y - me.y);
        if (d < best) { best = d; G.join = id; }
      }
    }
    if (S.mode === 'edit' && !G.join) {
      var target = EG.regionAt(G.base, pt.x, pt.y);
      G.ids.forEach(function (id) { if (g.nodes[id] && g.nodes[id].parent !== target) EG.move(g, id, target); });
      G.target = target;
    }
    S.g = g;
    S.drop = G.target ? { id: G.target, ok: true } : null;
    S.join = G.join; S.hover = null;
    svg.className.baseVal = 'eg-svg cur-grabbing';
    render();
  }
  function dragEnd() {
    var d = G; G = null;
    S.drop = null; S.join = null;
    if (!d.moved) { render(); return; }
    var single = d.main.length === 1 && d.snap.nodes[d.main[0]].type === 'line' ? d.main[0] : null;
    if (d.join) { // dot dropped on another dot: join the two lines
      S.g = EG.clone(d.snap);
      if (S.mode === 'prove') {
        applyRule('Join', 'two lines' + joinDesc(S.g, d.join, single), function (gg) { return EG.rules.join(gg, d.join, single); });
      } else {
        var kept = mutate(function (gg) { return EG.mergeLines(gg, d.join, single); });
        if (kept) { S.sel = [kept]; render(); }
      }
      return;
    }
    if (S.mode === 'edit' && single && S.g.nodes[single].parent !== d.target) {
      S.g = d.snap; render();
      toast('The outermost point of a line must lie in an area that encloses all its hooks.', 'warn');
      return;
    }
    commit(d.snap, null, d.ids);
  }
  function joinDesc(g, a, b) {
    function names(l) { return EG.ends(g, l).map(function (e) { return brief(g, e.pred); }); }
    var all = names(a).concat(names(b));
    return all.length ? ' (' + all.slice(0, 4).join(', ') + ')' : '';
  }

  function onDown(e) {
    if (P) closePopup(true);
    var pt = toSheet(e);
    if (e.button === 1 || (e.button === 0 && spaceDown)) { e.preventDefault(); G = { kind: 'pan', sx: e.clientX, sy: e.clientY, tx: S.view.tx, ty: S.view.ty, moved: true }; return; }
    if (e.button !== 0) return;
    try { svg.focus({ preventScroll: true }); } catch (err) { /* ignore */ }
    if (S.pending) { pendingClick(pt); return; }
    var hit = hitTest(pt), area = EG.regionAt(S.g, pt.x, pt.y), ok;

    if (S.tool === 'select') {
      if (hit) {
        var has = S.sel.indexOf(hit.id) >= 0;
        if (e.shiftKey) S.sel = has ? S.sel.filter(function (i) { return i !== hit.id; }) : S.sel.concat([hit.id]);
        else if (!has) S.sel = [hit.id];
        render(); updateBars();
        if (S.sel.indexOf(hit.id) >= 0) { startDrag(e, pt); if (G) { G.clicked = hit.id; G.hadSel = has; G.shift = e.shiftKey; } }
      } else if (e.shiftKey) G = { kind: 'band', a: pt, b: null, base: S.sel.slice() };
      else G = { kind: 'pan', sx: e.clientX, sy: e.clientY, tx: S.view.tx, ty: S.view.ty, moved: false };
      return;
    }
    if (S.tool === 'sever') {
      if (hit && hit.type === 'hook') severAt(hit);
      else toast('Click one of the small rings: each marks a hook.');
      return;
    }
    ok = insertAllowed(area);
    if (!ok.ok) { toast(ok.why, 'warn'); return; }
    if (S.tool === 'pred') { e.preventDefault(); openPopup(pt, area); render(); return; }
    var prove = S.mode === 'prove', where = areaName(S.g, area), made;
    if (S.tool === 'cut') made = mutate(function (g) { return prove && EG.rules.insertCut ? unwrapRule(EG.rules.insertCut(g, area, pt.x, pt.y)) : EG.addCut(g, area, pt.x, pt.y); }, insertStep('a cut into ' + where), function (r) { return [r]; });
    else if (S.tool === 'line') made = mutate(function (g) { return prove && EG.rules.insertLine ? unwrapRule(EG.rules.insertLine(g, area, pt.x, pt.y)) : EG.addLine(g, area, pt.x, pt.y); }, insertStep('a line into ' + where), function (r) { return [r]; });
    if (made) { S.sel = [made]; render(); updateBars(); }
  }

  function onMove(e) {
    if (G) {
      if (G.kind === 'pan') {
        if (!G.moved && Math.hypot(e.clientX - G.sx, e.clientY - G.sy) < 4) return;
        G.moved = true;
        S.view.tx = G.tx + e.clientX - G.sx; S.view.ty = G.ty + e.clientY - G.sy;
        svg.className.baseVal = 'eg-svg cur-grabbing';
        render();
      } else if (G.kind === 'drag') dragMove(e, toSheet(e));
      else if (G.kind === 'band') {
        G.b = toSheet(e);
        var x0 = Math.min(G.a.x, G.b.x), x1 = Math.max(G.a.x, G.b.x), y0 = Math.min(G.a.y, G.b.y), y1 = Math.max(G.a.y, G.b.y), got = [];
        for (var id in S.g.nodes) {
          if (id === 'root') continue;
          var b = S.geo.boxes[id];
          if (b.x >= x0 && b.x + b.w <= x1 && b.y >= y0 && b.y + b.h <= y1) got.push(id);
        }
        S.sel = topLevel(S.g, G.base.concat(got.filter(function (i) { return G.base.indexOf(i) < 0; })));
        render();
      }
      return;
    }
    if (e.target !== svg && !svg.contains(e.target)) { if (S.hover || S.drop || S.hookHover) { S.hover = null; S.drop = null; S.hookHover = null; render(); } return; }
    hoverFeedback(toSheet(e));
  }

  function hoverFeedback(pt) {
    var hit = hitTest(pt), area = EG.regionAt(S.g, pt.x, pt.y);
    var hover = null, drop = null, hookHover = null, cur = '';
    if (spaceDown) cur = 'cur-grab';
    else if (S.pending) {
      var ok = true;
      if (S.pending.kind === 'iterate') ok = S.pending.ids.every(function (id) { return S.g.nodes[id] && EG.rules.iterate(S.g, id, area, 0, 0, true).ok; });
      drop = { id: area, ok: ok }; cur = ok ? 'cur-copy' : 'cur-no';
    } else if (S.tool === 'select') {
      if (hit) { hover = hit.id; cur = 'cur-move'; } else cur = 'cur-grab';
    } else if (S.tool === 'sever') {
      if (hit && hit.type === 'hook') { hookHover = hit.pred + ':' + hit.hook; cur = 'cur-pointer'; }
    } else {
      var a = insertAllowed(area);
      drop = { id: area, ok: a.ok }; cur = a.ok ? 'cur-cross' : 'cur-no';
    }
    var key = hover + '|' + (drop ? drop.id + drop.ok : '') + '|' + hookHover;
    svg.className.baseVal = 'eg-svg' + (cur ? ' ' + cur : '') + (S.shade ? '' : ' noshade');
    if (key !== hoverFeedback.last) { hoverFeedback.last = key; S.hover = hover; S.drop = drop; S.hookHover = hookHover; render(); }
  }

  function onUp() {
    if (!G) return;
    var g = G;
    if (g.kind === 'pan') { G = null; if (!g.moved && S.sel.length) { S.sel = []; render(); updateBars(); } svg.className.baseVal = 'eg-svg'; }
    else if (g.kind === 'band') { G = null; render(); updateBars(); }
    else if (g.kind === 'drag') {
      var moved = g.moved;
      dragEnd();
      if (!moved && g.hadSel && !g.shift && S.sel.length > 1) { S.sel = [g.clicked]; render(); }
      updateBars();
      svg.className.baseVal = 'eg-svg';
    }
  }

  function onWheel(e) {
    e.preventDefault();
    var r = sheetRect(), mx = e.clientX - r.left, my = e.clientY - r.top, v = S.view;
    var k = clamp(v.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), 0.25, 4);
    v.tx = mx - (mx - v.tx) * k / v.k; v.ty = my - (my - v.ty) * k / v.k; v.k = k;
    if (P) closePopup(true);
    render();
  }
  function onDblClick(e) {
    if (S.tool !== 'select' || S.pending) return;
    var hit = hitTest(toSheet(e));
    if (!hit || hit.type !== 'pred' || S.g.nodes[hit.id].label === EG.ID) return;
    if (S.mode === 'prove') return toast('Renaming is not an inference rule. Switch to Edit to rename.', 'warn');
    var n = S.g.nodes[hit.id];
    openPopup({ x: n.x - (S.geo.boxes[hit.id].w / 2 - 14), y: n.y }, n.parent, hit.id);
  }

  svg.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  svg.addEventListener('wheel', onWheel, { passive: false });
  svg.addEventListener('dblclick', onDblClick);
  svg.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  svg.addEventListener('pointerleave', function () { if (!G && (S.hover || S.drop || S.hookHover)) { S.hover = null; S.drop = null; S.hookHover = null; hoverFeedback.last = ''; render(); } });

  /* ---------- 17. keyboard ---------- */

  function isTyping(e) {
    var t = e.target;
    return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
  }
  window.addEventListener('keydown', function (e) {
    if (isTyping(e)) return;
    var k = e.key, mod = e.ctrlKey || e.metaKey;
    if (k === ' ') { spaceDown = true; e.preventDefault(); return; }
    if (mod && (k === 'z' || k === 'Z')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && (k === 'y' || k === 'Y')) { e.preventDefault(); redo(); return; }
    if (mod || e.altKey) return;
    if (k === 'Escape') {
      if (S.pending) S.pending = null;
      else if (S.tool !== 'select') S.tool = 'select';
      else S.sel = [];
      $('#truth-pop').hidden = true;
      render(); updateBars(); updateStatus(); return;
    }
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); act('del'); return; }
    var prove = S.mode === 'prove';
    switch (k.toLowerCase()) {
      case 'v': toolPressed('select'); break;
      case 'p': toolPressed('pred'); break;
      case 'c': toolPressed('cut'); break;
      case 'l': toolPressed('line'); break;
      case 's': toolPressed('sever'); break;
      case 't': act('tidy'); break;
      case 'f': act('fit'); break;
      case 'u': if (!prove) act('unwrap'); break;
      case 'd': if (prove) act('dcut'); break;
      case 'r': if (prove) act('rmdcut'); break;
      case 'i': if (prove) act('iterate'); break;
      case 'e': if (prove) act('deiterate'); break;
      default: return;
    }
    e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { if (e.key === ' ') spaceDown = false; });
  window.addEventListener('blur', function () { spaceDown = false; });

  /* ---------- 18. toolbar and app-bar clicks ---------- */

  $('#tools').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.getAttribute('data-tool')) toolPressed(b.getAttribute('data-tool'));
    else if (b.getAttribute('data-act')) act(b.getAttribute('data-act'));
  });
  $('#bar-actions').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b && !b.disabled) act(b.getAttribute('data-act'));
  });
  $('#seg-system').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) setSystem(b.getAttribute('data-system'));
  });
  $('#seg-mode').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b && b.getAttribute('data-mode') !== S.mode) setMode(b.getAttribute('data-mode'));
  });

  function setTheme(t) {
    S.theme = t === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', S.theme);
  }
  function setPanel(open) {
    S.panelOpen = !!open;
    document.body.classList.toggle('panel-closed', !S.panelOpen);
    var b = $('[data-act="panel"]'); if (b) b.classList.toggle('on', S.panelOpen);
  }
  function setTab(tab) {
    if (['tutorial', 'examples', 'rules'].indexOf(tab) < 0) return;
    S.tab = tab;
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'), function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    ['tutorial', 'examples', 'rules'].forEach(function (t) { $('#tab-' + t).hidden = t !== tab; });
    if (tab === 'tutorial') renderTutorial();
    if (tab === 'examples') renderExamples();
    if (tab === 'rules') renderRules();
  }
  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b) { setTab(b.getAttribute('data-tab')); save(); }
  });
  function refreshThumbs() { // thumbnails depend on the shading setting
    Array.prototype.forEach.call(document.querySelectorAll('span.egl[data-egl]'), function (sp) {
      var t = sp.getAttribute('data-egl'); sp.removeAttribute('data-egl'); sp.textContent = t;
    });
    $('#tab-rules').innerHTML = '';
    setTab(S.tab); updateProof();
  }

  /* ---------- 19. reading strip ---------- */

  var eglInput = $('#egl-input');
  function updateReading() {
    var g = S.g, idi = '', lit = '';
    try { idi = EG.formula(g, 'idiomatic'); lit = EG.formula(g, 'literal'); } catch (e) { idi = '(no reading)'; lit = ''; }
    $('#f-idiomatic').textContent = idi; $('#f-literal').textContent = lit;
    if (document.activeElement !== eglInput) {
      try { eglInput.value = EG.serialize(g); } catch (e) { eglInput.value = ''; }
      eglInput.classList.remove('invalid'); $('#egl-error').textContent = '';
    }
    var tEl = $('#truth'), pop = $('#truth-pop'), tt = null;
    if (S.system === 'alpha') { try { tt = EG.truthTable(g); } catch (e) { tt = null; } }
    if (!tt) { tEl.innerHTML = '<div class="truth-note">' + (S.system === 'alpha' ? 'Too many letters for a table.' : '') + '</div>'; pop.hidden = true; return; }
    var names = { tautology: 'Tautology', contradiction: 'Contradiction', contingent: 'Contingent' };
    var trues = tt.rows.filter(function (r) { return r.value; }).length;
    var s = '<span class="verdict ' + tt.verdict + '">' + names[tt.verdict] + '</span>';
    s += '<div class="truth-note">true in ' + trues + ' of ' + tt.rows.length + (tt.rows.length === 1 ? ' case' : ' cases');
    if (tt.letters.length >= 1 && tt.letters.length <= 4) s += ' &middot; <button type="button" class="linkbtn" id="tt-toggle">' + (pop.hidden ? 'show table' : 'hide table') + '</button>';
    else pop.hidden = true;
    s += '</div>';
    tEl.innerHTML = s;
    if (!pop.hidden) pop.innerHTML = truthTableHtml(tt);
  }
  function truthTableHtml(tt) {
    var s = '<table class="tt"><tr>' + tt.letters.map(function (l) { return '<th>' + esc(l) + '</th>'; }).join('') + '<th class="res">graph</th></tr>';
    tt.rows.forEach(function (r) {
      s += '<tr>' + r.vals.map(function (v) { return '<td>' + (v ? 'T' : 'F') + '</td>'; }).join('') + '<td class="res ' + (r.value ? 'T' : 'F') + '">' + (r.value ? 'T' : 'F') + '</td></tr>';
    });
    return s + '</table>';
  }
  $('#truth').addEventListener('click', function (e) {
    if (e.target.id !== 'tt-toggle') return;
    var pop = $('#truth-pop');
    pop.hidden = !pop.hidden;
    var col = $('#truth-col');
    pop.style.left = (col.offsetLeft + col.offsetWidth / 2) + 'px';
    updateReading();
  });
  eglInput.addEventListener('keydown', function (e) {
    e.stopPropagation();
    if (e.key === 'Escape') { eglInput.blur(); updateReading(); return; }
    if (e.key !== 'Enter') return;
    var g;
    try { g = EG.parse(eglInput.value, S.system === 'beta' ? { mode: 'beta' } : undefined); }
    catch (err) {
      eglInput.classList.add('invalid'); $('#egl-error').textContent = err.message || 'Could not parse this text.';
      if (typeof err.pos === 'number') { try { eglInput.setSelectionRange(err.pos, Math.min(err.pos + 1, eglInput.value.length)); } catch (e2) { /* ignore */ } }
      return;
    }
    eglInput.classList.remove('invalid'); $('#egl-error').textContent = '';
    var before = EG.clone(S.g), goal = S.goalEgl, hist = S.hist;
    eglInput.blur();
    loadGraph(g, { mode: S.mode, goal: goal });
    if (S.mode === 'edit') { S.hist = hist.concat([{ g: before, step: null }]); updateBars(); tutorialAutoCheck(); }
  });
  eglInput.addEventListener('input', function () { eglInput.classList.remove('invalid'); $('#egl-error').textContent = ''; });
  eglInput.addEventListener('blur', function () { updateReading(); });

  /* ---------- 20. proof card ---------- */

  function updateProof() {
    var el = $('#proof');
    if (S.mode !== 'prove') { el.hidden = true; return; }
    el.hidden = false;
    el.classList.toggle('reached', S.reached);
    var steps = [];
    S.hist.forEach(function (h) {
      if (!h.step) return;
      var last = steps[steps.length - 1];
      if (h.step.rule === 'Insert' && h.step.cont && last && last.step.rule === 'Insert') last.step.desc += '; ' + h.step.desc;
      else steps.push({ step: { rule: h.step.rule, desc: h.step.desc } });
    });
    var s = '<div class="proof-head"><span>Proof' + (steps.length ? ' &middot; ' + steps.length + (steps.length === 1 ? ' step' : ' steps') : '') + '</span>' +
      '<button type="button" data-p="toggle" title="Collapse or expand">' + (S.proofOpen ? 'hide' : 'show') + '</button></div>';
    if (S.proofOpen) {
      s += '<div class="proof-body">';
      s += '<div><div class="proof-sub">Premise</div><div class="thumb" id="th-premise"></div></div>';
      if (S.goals.length) {
        s += '<div class="goal-box' + (S.reached ? ' reached' : '') + '"><div class="proof-sub">Goal</div><div class="thumb" id="th-goal"></div>' +
          (S.reached ? '<div class="goal-flag"><i class="check-mark"></i>Goal reached</div>' : '') + '</div>';
      }
      s += '<div><div class="proof-sub">Steps</div>';
      if (steps.length) s += '<ol class="steps">' + steps.map(function (h) { return '<li><span><span class="rule">' + esc(h.step.rule) + '</span> <span class="desc">' + esc(h.step.desc) + '</span></span></li>'; }).join('') + '</ol>';
      else s += '<div class="proof-empty">No steps yet. Select something and apply a rule.</div>';
      s += '</div><div class="proof-actions"><button type="button" class="btn small" data-p="undo"' + (S.hist.length ? '' : ' disabled') + '>Undo</button>' +
        '<button type="button" class="btn small ghost" data-p="restart"' + (S.hist.length ? '' : ' disabled') + '>Restart</button></div></div>';
    } else if (S.reached) s += '<div class="proof-body"><div class="goal-flag"><i class="check-mark"></i>Goal reached</div></div>';
    el.innerHTML = s;
    if (S.proofOpen) {
      if (S.premise) renderStatic(S.premise, $('#th-premise'), { scale: 0.6, maxWidth: 196, maxHeight: 120 });
      if (S.goals.length) renderStatic(S.goals[0], $('#th-goal'), { scale: 0.6, maxWidth: 196, maxHeight: 120 });
      var list = $('.proof-body', el); if (list) list.scrollTop = list.scrollHeight;
    }
  }
  $('#proof').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    var p = b.getAttribute('data-p');
    if (p === 'toggle') { S.proofOpen = !S.proofOpen; updateProof(); }
    else if (p === 'undo') undo();
    else if (p === 'restart' && S.premise) {
      var before = EG.clone(S.g);
      S.g = EG.clone(S.premise); S.hist = []; S.redo = [{ g: before, step: null }]; S.redo = []; S.sel = []; S.pending = null;
      afterChange(false); fit();
    }
  });
  $('#proof').addEventListener('pointerdown', function (e) { e.stopPropagation(); });

  /* ---------- 21. tutorial engine ---------- */

  function stepKey(ci, si) { var ch = TUT()[ci]; return (ch ? ch.id : ci) + '.' + si; }
  function curStep() { var ch = TUT()[T.ci]; return ch && ch.steps ? ch.steps[T.si] : null; }

  function taskSolvedNow(task) {
    return arr(task.goal).some(function (t) {
      var gg;
      try { gg = EG.parse(t); } catch (e) { return false; }
      return task.check === 'equivalent' ? EG.equivalent(S.g, gg) === true : EG.equal(S.g, gg);
    });
  }
  function tutorialAutoCheck() {
    var st = T.view === 'step' ? curStep() : null;
    if (!st || !st.task) return;
    var key = stepKey(T.ci, T.si), ok = taskSolvedNow(st.task);
    if (ok && T.status !== 'ok') {
      T.status = 'ok';
      if (!T.solved[key]) { T.solved[key] = true; if (!S.reached) toast('Task solved.', 'ok'); }
      renderTutorial(); save();
    } else if (!ok && T.status) { T.status = null; renderTutorial(); }
  }
  function tutorialCheck() {
    var st = curStep();
    if (!st || !st.task) return;
    if (taskSolvedNow(st.task)) { T.status = 'ok'; T.solved[stepKey(T.ci, T.si)] = true; save(); }
    else {
      T.status = 'no'; T.statusText = 'Not yet. Compare the Reading below the sheet with what is asked.';
      if (st.task.check !== 'equivalent' && S.system === 'alpha') {
        var eq = arr(st.task.goal).some(function (t) { try { return EG.equivalent(S.g, EG.parse(t)) === true; } catch (e) { return false; } });
        if (eq) T.statusText = 'Close: your graph is logically equivalent to the expected one, but it is not the same graph.';
      }
      if ((st.mode || 'edit') === 'prove') T.statusText = 'Not yet: the sheet is not the goal graph. Keep applying rules (Undo takes a step back).';
    }
    renderTutorial();
  }

  // Load what a step asks for onto the sheet.
  function applyStep(ch, st) {
    var mode = st.mode === 'prove' ? 'prove' : 'edit';
    var goal = mode === 'prove' && st.task && st.task.goal ? st.task.goal : null;
    var sys = ch.system === 'beta' ? 'beta' : ch.system === 'alpha' ? 'alpha' : undefined;
    if (typeof st.graph === 'string') {
      if (!loadGraph(st.graph, { system: sys, mode: mode, goal: goal })) loadGraph('', { system: sys, mode: mode, goal: goal });
    } else {
      if (sys && sys !== S.system) { if (sys === 'beta' || !hasBeta(S.g)) { S.system = sys; S.g.mode = sys; } }
      S.mode = mode === 'prove' ? 'edit' : S.mode; // force a fresh premise below
      setMode(mode, { goal: goal });
    }
    T.entry = { g: EG.clone(S.g), system: S.system, mode: mode, goal: goal };
  }
  function openStep(ci, si, keepSheet) {
    var chs = TUT(), ch = chs[ci];
    if (!ch || !ch.steps || !ch.steps.length) return false;
    si = clamp(si, 0, ch.steps.length - 1);
    T.view = 'step'; T.ci = ci; T.si = si; T.hint = false; T.outline = false; T.status = null;
    (T.visited[ch.id] = T.visited[ch.id] || {})[si] = true;
    if (!keepSheet) applyStep(ch, ch.steps[si]);
    else T.entry = { g: EG.clone(S.g), system: S.system, mode: S.mode, goal: S.goalEgl };
    if (T.solved[stepKey(ci, si)] && ch.steps[si].task && taskSolvedNow(ch.steps[si].task)) T.status = 'ok';
    renderTutorial();
    $('#tab-tutorial').scrollTop = 0;
    save();
    return true;
  }
  function resetStep() {
    var e = T.entry;
    if (!e) return;
    loadGraph(e.g, { system: e.system, mode: e.mode, goal: e.goal });
    T.status = null; renderTutorial();
  }
  function stepMove(d) {
    var chs = TUT(), ci = T.ci, si = T.si + d;
    if (si < 0) { ci--; if (ci < 0) return; si = chs[ci].steps.length - 1; }
    else if (si >= chs[ci].steps.length) { ci++; if (ci >= chs.length) { T.view = 'list'; renderTutorial(); save(); return; } si = 0; }
    openStep(ci, si);
  }

  function renderTutorial() {
    var el = $('#tab-tutorial'), chs = TUT(), s = '';
    if (!chs.length) {
      el.innerHTML = '<h2>Tutorial</h2><div class="placeholder">The tutorial content (js/tutorial.js) is not loaded yet.<br>The sheet, the Examples and the Rules tab work without it.</div>';
      return;
    }
    if (T.view !== 'step' || !curStep()) {
      s += '<h2>Existential graphs, step by step</h2><p class="lead">Peirce\'s diagrammatic logic, built from the ground up on the sheet to the left. Alpha is propositional logic; Beta adds lines of identity for quantifiers.</p>';
      chs.forEach(function (ch, ci) {
        var n = (ch.steps || []).length, seen = Object.keys(T.visited[ch.id] || {}).filter(function (k) { return +k < n; }).length;
        var pct = n ? Math.round(100 * seen / n) : 0;
        s += '<button type="button" class="chapter' + (ci === T.ci && seen ? ' current' : '') + '" data-ch="' + ci + '">' +
          '<div class="chapter-top"><span class="chapter-title">' + esc(ch.title || ch.id) + '</span>' +
          (ch.system ? '<span class="badge ' + esc(ch.system) + '">' + esc(ch.system) + '</span>' : '') + '</div>' +
          '<div class="chapter-meta"><div class="bar' + (seen === n && n ? ' done' : '') + '"><i style="width:' + pct + '%"></i></div><span>' + seen + ' / ' + n + '</span></div></button>';
      });
      el.innerHTML = s;
      return;
    }
    var ch = chs[T.ci], st = curStep(), n = ch.steps.length, key = stepKey(T.ci, T.si);
    s += '<div class="step-nav"><button type="button" class="linkbtn" data-t="list">&larr; Chapters</button><span class="step-chapter">' + esc(ch.title || ch.id) + '</span></div>';
    s += '<div class="dots">' + ch.steps.map(function (x, i) {
      var c = (i === T.si ? 'cur ' : '') + ((T.visited[ch.id] || {})[i] ? 'seen ' : '') + (x.task ? 'has-task ' : '') + (T.solved[stepKey(T.ci, i)] ? 'solved' : '');
      return '<button type="button" class="' + c + '" data-step="' + i + '" title="' + esc((i + 1) + '. ' + (x.title || '')) + '"></button>';
    }).join('') + '</div>';
    s += '<h2>' + esc(st.title || '') + '</h2><div class="step-html">' + (st.html || '') + '</div>';
    if (st.task) {
      var t = st.task, solved = T.status === 'ok', prove = st.mode === 'prove';
      s += '<div class="task' + (solved ? ' solved' : '') + '"><div class="task-label">' + (solved ? 'Task solved' : 'Your turn') + '</div>' +
        '<div class="task-prompt step-html">' + (t.prompt || '') + '</div>';
      if (prove && t.goal) s += '<div class="proof-sub" style="margin-top:8px">Goal</div><div class="thumb" id="task-goal"></div>';
      if (solved) s += '<div class="task-status ok"><i class="check-mark"></i>' + (prove ? 'Goal reached. Well done.' : 'Correct. Well done.') + '</div>';
      else if (T.status === 'no') s += '<div class="task-status no">' + esc(T.statusText || 'Not yet.') + '</div>';
      s += '<div class="task-actions"><button type="button" class="btn small primary" data-t="check">Check</button>';
      if (t.hint) s += '<button type="button" class="btn small" data-t="hint">' + (T.hint ? 'Hide hint' : 'Hint') + '</button>';
      if (t.solution && t.solution.length) s += '<button type="button" class="btn small" data-t="outline">' + (T.outline ? 'Hide outline' : 'Show outline') + '</button>';
      s += '<button type="button" class="btn small ghost" data-t="reset">Reset step</button></div>';
      if (T.hint && t.hint) s += '<div class="reveal step-html"><div class="reveal-title">Hint</div>' + t.hint + '</div>';
      if (T.outline && t.solution) s += '<div class="reveal"><div class="reveal-title">Outline of one solution</div><ol>' + t.solution.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
      s += '</div>';
    } else if (typeof st.graph === 'string') {
      s += '<div class="task-actions"><button type="button" class="btn small ghost" data-t="reset">Reset step</button></div>';
    }
    var last = T.ci === chs.length - 1 && T.si === n - 1, first = T.ci === 0 && T.si === 0;
    s += '<div class="step-foot"><button type="button" class="btn" data-t="prev"' + (first ? ' disabled' : '') + '>&larr; Prev</button>' +
      '<span class="count">Step ' + (T.si + 1) + ' of ' + n + '</span>' +
      '<button type="button" class="btn primary" data-t="next">' + (last ? 'Finish' : T.si === n - 1 ? 'Next chapter &rarr;' : 'Next &rarr;') + '</button></div>';
    el.innerHTML = s;
    hydrate(el);
    var tg = $('#task-goal');
    if (tg) renderStatic(arr(st.task.goal)[0], tg, { scale: 0.7, maxWidth: 300, maxHeight: 150 });
    void key;
  }
  $('#tab-tutorial').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-ch')) {
      var ci = +b.getAttribute('data-ch'), ch = TUT()[ci], seen = Object.keys(T.visited[ch.id] || {}).map(Number);
      var si = ci === T.ci && seen.indexOf(T.si) >= 0 ? T.si : 0;
      openStep(ci, si); return;
    }
    if (b.hasAttribute('data-step')) { openStep(T.ci, +b.getAttribute('data-step')); return; }
    var t = b.getAttribute('data-t');
    if (t === 'list') { T.view = 'list'; renderTutorial(); save(); }
    else if (t === 'prev') stepMove(-1);
    else if (t === 'next') stepMove(1);
    else if (t === 'check') tutorialCheck();
    else if (t === 'hint') { T.hint = !T.hint; renderTutorial(); }
    else if (t === 'outline') { T.outline = !T.outline; renderTutorial(); }
    else if (t === 'reset') resetStep();
  });

  /* ---------- 22. examples gallery ---------- */

  function openExample(ex) {
    if (!ex) return false;
    var ok = loadGraph(ex.egl || '', { system: ex.system, mode: ex.goal ? 'prove' : 'edit', goal: ex.goal || null });
    if (!ok) return false;
    X.current = ex.id; X.outline = false; T.view = T.view === 'step' ? 'list' : T.view;
    renderExamples(); $('#tab-examples').scrollTop = 0; save();
    return true;
  }
  function renderExamples() {
    var el = $('#tab-examples'), exs = EXS(), s = '';
    if (!exs.length) {
      el.innerHTML = '<h2>Examples</h2><div class="placeholder">The example gallery (js/examples.js) is not loaded yet.</div>';
      return;
    }
    var cur = exs.filter(function (x) { return x.id === X.current; })[0];
    if (cur) {
      s += '<div class="detail"><div class="detail-label">On the sheet' + (cur.goal ? ' &middot; proof exercise' : '') + '</div>' +
        '<div class="detail-title">' + esc(cur.title || cur.id) + '</div>' +
        (cur.english ? '<div class="detail-english">' + esc(cur.english) + '</div>' : '') +
        (cur.note ? '<div class="note step-html">' + cur.note + '</div>' : '');
      if (cur.goal) s += '<p class="lead" style="margin:8px 0 0">The sheet is in Prove mode: transform the premise into the goal shown on the proof card.</p>';
      if (cur.proof && cur.proof.length) {
        s += '<div class="task-actions"><button type="button" class="btn small" data-x="outline">' + (X.outline ? 'Hide outline' : 'Show outline') + '</button></div>';
        if (X.outline) s += '<div class="reveal"><div class="reveal-title">Outline of one proof</div><ol>' + cur.proof.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div>';
      }
      s += '</div>';
    }
    s += '<div class="filters">' + [['all', 'All'], ['alpha', 'Alpha'], ['beta', 'Beta']].map(function (f) {
      return '<button type="button" class="chip' + (X.filter === f[0] ? ' on' : '') + '" data-filter="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>';
    var groups = [], by = {};
    exs.forEach(function (ex, i) {
      if (X.filter !== 'all' && ex.system !== X.filter) return;
      var gname = ex.group || 'Examples';
      if (!by[gname]) { by[gname] = []; groups.push(gname); }
      by[gname].push(i);
    });
    if (!groups.length) s += '<p class="lead" style="margin-top:14px">No examples for this system.</p>';
    groups.forEach(function (gname) {
      s += '<h3>' + esc(gname) + '</h3>';
      by[gname].forEach(function (i) {
        var ex = exs[i];
        s += '<button type="button" class="card' + (ex.id === X.current ? ' current' : '') + '" data-ex="' + i + '">' +
          '<div class="thumb" data-thumb="' + i + '"></div>' +
          '<div class="card-top"><span class="card-title">' + esc(ex.title || ex.id) + '</span>' +
          (ex.goal ? '<span class="badge proof">proof</span>' : '') +
          '<span class="badge ' + esc(ex.system || '') + '">' + esc(ex.system || '') + '</span></div>' +
          (ex.english ? '<div class="card-english">' + esc(ex.english) + '</div>' : '') + '</button>';
      });
    });
    el.innerHTML = s;
    hydrate(el);
    Array.prototype.forEach.call(el.querySelectorAll('[data-thumb]'), function (th) {
      var ex = exs[+th.getAttribute('data-thumb')], g = null;
      try { g = toGraph(ex.egl || '', ex.system); } catch (e) { g = null; }
      if (g) renderStatic(g, th, { scale: 0.62, maxWidth: 310, maxHeight: 70 }); else th.textContent = 'cannot draw: ' + ex.egl;
    });
  }
  $('#tab-examples').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-filter')) { X.filter = b.getAttribute('data-filter'); renderExamples(); }
    else if (b.hasAttribute('data-ex')) openExample(EXS()[+b.getAttribute('data-ex')]);
    else if (b.getAttribute('data-x') === 'outline') { X.outline = !X.outline; renderExamples(); }
  });

  /* ---------- 23. rules cheat-sheet ---------- */

  function renderRules() {
    var el = $('#tab-rules');
    if (el.innerHTML) return;
    function row(name, sub, text) { return '<div class="rule-row"><div class="rule-name">' + name + (sub ? '<small>' + sub + '</small>' : '') + '</div><div class="rule-text">' + text + '</div></div>'; }
    function syn(egl, text) { return '<span class="egl">' + esc(egl) + '</span><span class="t">' + text + '</span>'; }
    el.innerHTML =
      '<h2>Cheat-sheet</h2>' +
      '<p class="lead">Whatever is drawn on the sheet is asserted. Read a graph from the outside in.</p>' +
      '<h3>Alpha syntax</h3><div class="syn">' +
      syn('P', '<b>Letter</b>: the proposition P is asserted.') +
      syn('P Q', '<b>Juxtaposition</b>: P and Q.') +
      syn('(P)', '<b>Cut</b>: not P. A cut denies everything inside it.') +
      syn('(P (Q))', '<b>Scroll</b>: if P then Q.') +
      syn('((P) (Q))', 'P or Q.') +
      syn('()', 'The empty cut: falsehood.') +
      '</div>' +
      '<h3>Beta syntax</h3><div class="syn">' +
      syn('*x', '<b>Line of identity</b>: something exists. Its <b>dot</b> marks the outermost point.') +
      syn('man:x', '<b>Predicate</b> with one <b>hook</b>: something is a man.') +
      syn('man:x mortal:x', 'One line, two hooks: some man is mortal.') +
      syn('(man:x (mortal:x))', 'Dot inside an odd area: every man is mortal.') +
      syn('*x (P:x)', 'Dot outside the cut: something is not P.') +
      syn('*x *y (x=y)', 'Two lines, denied identity: at least two things.') +
      syn('loves:x,y', 'Two hooks: hook 1 leaves on the left, hook 2 on the right.') +
      '</div>' +
      '<h3>Areas</h3><p class="lead">An area is <b>even</b> if it lies inside an even number of cuts (the sheet itself: zero), <b>odd</b> otherwise. Odd areas are shaded.</p>' +
      '<h3>Inference rules (Prove mode)</h3>' +
      row('Erase', 'even area', 'Any graph in an <b>even</b> area may be erased. Select it, press Erase.') +
      row('Insert', 'odd area', 'Any graph may be drawn in an <b>odd</b> area. Use the Letter / Predicate, Cut or Line tool there.') +
      row('Iterate', '', 'A graph may be <b>copied</b> into its own area or any area nested inside it. Select it, press Iterate, click the target area.') +
      row('Deiterate', '', 'A graph that could have been produced by iteration may be <b>removed</b>. Select the inner copy, press Deiterate.') +
      row('Double cut', '', 'Two cuts with nothing between them may be drawn around any graph, or as an empty pair on any area.') +
      row('Remove double cut', '', 'Such a pair may be removed. Select either cut of the pair.') +
      row('Join', 'Beta, odd area', 'Drag a dot onto another dot to join two lines; the inner dot must lie in an <b>odd</b> area.') +
      row('Sever', 'Beta, even area', 'With the Sever tool, click a hook to cut the line there; needs an <b>even</b> area.') +
      '<h3>Edit-mode gestures</h3>' +
      '<ul><li>Drag an item into or out of a cut to re-nest it.</li><li>With items selected, <b>Cut</b> wraps the selection; <b>Unwrap</b> removes a cut and keeps its contents.</li>' +
      '<li>Drag a dot onto another dot to join lines; drag a dot into another area to move the line\'s outermost point.</li><li>Double-click a name to rename it.</li></ul>' +
      '<h3>Keyboard and mouse</h3><div class="keys">' +
      '<span><kbd>V</kbd></span><span>Select</span>' +
      '<span><kbd>P</kbd></span><span>Letter / Predicate</span>' +
      '<span><kbd>C</kbd></span><span>Cut</span>' +
      '<span><kbd>L</kbd> <kbd>S</kbd></span><span>Line, Sever (Beta)</span>' +
      '<span><kbd>Del</kbd></span><span>Delete (Edit) or Erase (Prove)</span>' +
      '<span><kbd>U</kbd></span><span>Unwrap (Edit)</span>' +
      '<span><kbd>D</kbd> <kbd>R</kbd> <kbd>I</kbd> <kbd>E</kbd></span><span>Double cut, Remove double cut, Iterate, Deiterate (Prove)</span>' +
      '<span><kbd>Ctrl+Z</kbd></span><span>Undo; with Shift, Redo</span>' +
      '<span><kbd>T</kbd> <kbd>F</kbd></span><span>Tidy, Fit</span>' +
      '<span><kbd>Esc</kbd></span><span>Cancel, back to Select</span>' +
      '<span>Wheel</span><span>Zoom</span>' +
      '<span>Drag</span><span>On empty space: pan (also middle button, or Space + drag). Shift + drag: select a region.</span>' +
      '</div>';
    hydrate(el, 0.66);
  }

  /* ---------- 24. persistence and URL hash ---------- */

  var STORE = 'eg-tutorial-v1', storageOff = false;
  function save() {
    if (storageOff) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({
        theme: S.theme, shade: S.shade, panelOpen: S.panelOpen, tab: S.tab,
        system: S.system, mode: S.mode, graph: S.g, premise: S.premise, goal: S.goalEgl,
        tut: { view: T.view, ci: T.ci, si: T.si, visited: T.visited, solved: T.solved },
        example: X.current
      }));
    } catch (e) { /* storage unavailable: carry on without it */ }
  }
  function restore(full) {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') return false;
    try {
      if (d.tut) { T.visited = d.tut.visited || {}; T.solved = d.tut.solved || {}; }
      if (!full) return false;
      setTheme(d.theme); S.shade = d.shade !== false; setPanel(d.panelOpen !== false);
      if (['tutorial', 'examples', 'rules'].indexOf(d.tab) >= 0) S.tab = d.tab;
      X.current = d.example || null;
      if (d.graph && d.graph.nodes && d.graph.nodes.root) {
        EG.boxes(d.graph); EG.serialize(d.graph); // throws if the saved graph is damaged
        loadGraph(d.graph, { system: d.system, mode: d.mode === 'prove' ? 'prove' : 'edit', goal: d.goal });
        if (d.mode === 'prove' && d.premise && d.premise.nodes) { S.premise = d.premise; updateProof(); }
      }
      if (d.tut && d.tut.view === 'step' && TUT()[d.tut.ci] && TUT()[d.tut.ci].steps[d.tut.si]) {
        T.view = 'step'; T.ci = d.tut.ci; T.si = d.tut.si;
        T.entry = { g: EG.clone(S.g), system: S.system, mode: S.mode, goal: S.goalEgl };
        var st = curStep();
        if (typeof st.graph === 'string') { try { T.entry.g = toGraph(st.graph, TUT()[T.ci].system); } catch (e) { /* keep */ } }
        if (st.task && T.solved[stepKey(T.ci, T.si)] && taskSolvedNow(st.task)) T.status = 'ok';
      }
      return true;
    } catch (e) { return false; }
  }

  function hashParams() {
    var out = {}, h = location.hash.replace(/^#/, '');
    if (!h) return out;
    h.split('&').forEach(function (kv) {
      var i = kv.indexOf('='), k = i < 0 ? kv : kv.slice(0, i), v = i < 0 ? '' : kv.slice(i + 1);
      try { out[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { out[k] = v; }
    });
    return out;
  }
  function openStepById(spec) { // "<chapterId>.<n>" with n counted from 1; "<chapterId>" opens its first step
    var chs = TUT(), i = spec.lastIndexOf('.'), id = spec, n = 1;
    if (i > 0 && /^\d+$/.test(spec.slice(i + 1)) && !chs.some(function (c) { return c.id === spec; })) { id = spec.slice(0, i); n = +spec.slice(i + 1); }
    for (var ci = 0; ci < chs.length; ci++) if (chs[ci].id === id) return openStep(ci, n - 1);
    return false;
  }
  function applyHash(p) {
    if (p.theme) setTheme(p.theme);
    if (p.shade !== undefined) S.shade = p.shade !== '0';
    if (p.panel !== undefined) setPanel(p.panel !== '0');
    if (p.step) { if (openStepById(p.step)) S.tab = 'tutorial'; }
    if (p.example) { var ex = EXS().filter(function (x) { return x.id === p.example; })[0]; if (ex && openExample(ex)) S.tab = 'examples'; }
    if (p.egl !== undefined) loadGraph(p.egl, { system: p.system, mode: p.mode === 'prove' ? 'prove' : 'edit', goal: p.goal });
    else {
      if (p.system) setSystem(p.system);
      if (p.mode) setMode(p.mode, p.goal !== undefined ? { goal: p.goal } : undefined);
    }
    if (p.tab) S.tab = p.tab;
    if (p.tool) setTool(p.tool);
    setTab(S.tab);
    afterChange(false); fit();
  }

  /* ---------- 25. public API and start-up ---------- */

  EG.app = {
    renderStatic: renderStatic,
    load: function (egl, opts) { return loadGraph(egl, opts || {}); },
    getGraph: function () { return S.g; },
    setMode: function (m, opts) { setMode(m, opts); },
    setSystem: setSystem,
    setTool: toolPressed,
    select: function (ids) { S.sel = arr(ids).filter(function (id) { return S.g.nodes[id]; }); render(); updateBars(); },
    getSelection: function () { return S.sel.slice(); },
    act: act, undo: undo, redo: redo, fit: fit,
    openStep: function (chapterId, n) { return openStepById(chapterId + (n ? '.' + n : '')); },
    openExample: function (id) { return openExample(EXS().filter(function (x) { return x.id === id; })[0]); },
    setTab: setTab, setTheme: setTheme,
    toScreen: function (pt) { var r = sheetRect(), s = toScreen(pt); return { x: s.x + r.left, y: s.y + r.top }; },
    state: S, tutorial: T
  };

  function init() {
    buildAppBar(); buildTools();
    var p = hashParams(), hasHash = Object.keys(p).length > 0;
    storageOff = p.nosave === '1';
    setTheme('dark'); setPanel(true);
    var restored = restore(!hasHash);
    if (hasHash) applyHash(p);
    else {
      if (!restored) { render(); }
      buildTools(); setTab(S.tab);
      afterChange(false);
      fit();
    }
    window.addEventListener('hashchange', function () { applyHash(hashParams()); });
    window.addEventListener('resize', function () { render(); });
  }
  init();
})();
