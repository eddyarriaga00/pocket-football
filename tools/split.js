#!/usr/bin/env node
/* Splits one long function into named parts, mechanically.

   node --expose-internals tools/split.js FILE FUNC CTX list
       prints FUNC's top-level statements (and the branches of its longest if / else-if chain) with their sizes
   node --expose-internals tools/split.js FILE FUNC CTX apply 'chain:0=name,chain:3=name,stmt:17=name,...'
       moves each picked region into a function of its own, placed before FUNC

   How the parts share what FUNC's own variables held: every variable declared at FUNC's top level that a moved
   part uses becomes a property of the module-level object CTX. One that is never assigned after it is declared
   stays an ordinary constant in FUNC, is copied into CTX once, and is read out at the top of each part that uses
   it. One that is assigned (hx, snap...) is CTX.name everywhere. Names are resolved by scope, so a part's own
   variable of the same name is left alone. */
'use strict';
const fs = require('fs'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [file, FUNC, CTX, mode, spec] = process.argv.slice(2);
let src = fs.readFileSync(file, 'utf8');
const parse = () => acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
const findFn = ast => {
  let hit = null;
  (function walk(n) {
    if (!n || typeof n.type !== 'string' || hit) return;
    if (n.type === 'FunctionDeclaration' && n.id && n.id.name === FUNC) hit = n;
    for (const k of Object.keys(n)) {
      const v = n[k];
      if (v && typeof v === 'object') (Array.isArray(v) ? v : [v]).forEach(walk);
    }
  })(ast);
  if (!hit) throw new Error('no function ' + FUNC);
  return hit;
};
const lineOf = pos => src.slice(0, pos).split('\n').length;
const chainOf = fn => {
  let best = null;
  for (const st of fn.body.body) if (st.type === 'IfStatement') {
    const br = [];
    let n = st;
    while (n && n.type === 'IfStatement') {
      br.push({ test: n.test, block: n.consequent });
      n = n.alternate;
    }
    if (n) br.push({ test: null, block: n });
    if (!best || br.length > best.br.length) best = { st, br };
  }
  return best;
};

/* ---- pass 1: one declarator to a statement, for FUNC's top-level declarations ---- */
{
  const fn = findFn(parse()), edits = [];
  for (const st of fn.body.body) if (st.type === 'VariableDeclaration' && st.declarations.length > 1) {
    const ind = src.slice(src.lastIndexOf('\n', st.start) + 1, st.start);
    const tail = src.slice(st.declarations[st.declarations.length - 1].end, st.end);  // the semicolon
    const parts = st.declarations.map(d => st.kind + ' ' + src.slice(d.start, d.end) + ';');
    void tail;
    edits.push([st.start, st.end, parts.join('\n' + ind)]);
  }
  edits.sort((a, b) => b[0] - a[0]).forEach(([a, b, t]) => (src = src.slice(0, a) + t + src.slice(b)));
}

if (mode === 'list') {
  const fn = findFn(parse()), ch = chainOf(fn);
  fn.body.body.forEach((st, i) => {
    const len = lineOf(st.end) - lineOf(st.start) + 1;
    if (len >= 6 || st === (ch && ch.st)) console.log(`stmt:${i}  line ${lineOf(st.start)}  ${len} lines  ${st.type}  ${src.slice(st.start, st.start + 90).split('\n')[0]}`);
  });
  if (ch) ch.br.forEach((b, i) => console.log(`  chain:${i}  line ${lineOf(b.block.start)}  ${lineOf(b.block.end) - lineOf(b.block.start) + 1} lines  ${b.test ? src.slice(b.test.start, b.test.end).slice(0, 100) : 'else'}`));
  process.exit(0);
}

/* ---- pass 2: resolve names, move the picks ---- */
const ast = parse(), fn = findFn(ast), body = fn.body.body, ch = chainOf(fn);
const top = new Map();  // name -> { st, d }
body.forEach((st, i) => {
  if (st.type !== 'VariableDeclaration') return;
  const d = st.declarations[0];
  if (d.id.type === 'ObjectPattern' && d.init && d.init.type === 'Identifier' && d.init.name === CTX) {
    // read out of the context already (this function is itself a part): its parts read the same names from it
    for (const q of d.id.properties) top.set(q.value.name, { st, d: null, i, had: true, id: q.value });
    return;
  }
  if (d.id.type !== 'Identifier') throw new Error('a pattern is declared at the top level, line ' + lineOf(st.start));
  top.set(d.id.name, { st, d, i });
});
const picks = spec.split(',').map(x => {
  const [sel, name] = x.split('='), [kind, n] = sel.split(':');
  if (kind === 'chain') {
    const b = ch.br[+n].block;
    if (b.type !== 'BlockStatement') throw new Error('branch is not a block: ' + sel);
    return { name, start: b.body[0].start, end: b.body[b.body.length - 1].end, outer: b, lead: src.lastIndexOf('{', b.body[0].start) + 1, whole: false, at: body.indexOf(ch.st) };
  }
  const st = body[+n];
  return { name, start: st.start, end: st.end, whole: true, at: +n };
});
const pickOf = pos => picks.find(k => pos >= (k.whole ? k.start : k.outer.start) && pos < (k.whole ? k.end : k.outer.end)) || null;

/* scope-aware walk of FUNC's body */
const declared = n => {
  const out = [];
  const pat = x => {
    if (!x) return;
    if (x.type === 'Identifier') out.push(x.name);
    else if (x.type === 'ObjectPattern') x.properties.forEach(q => pat(q.value || q.argument));
    else if (x.type === 'ArrayPattern') x.elements.forEach(pat);
    else if (x.type === 'AssignmentPattern') pat(x.left);
    else if (x.type === 'RestElement') pat(x.argument);
  };
  if (n.type === 'VariableDeclaration') n.declarations.forEach(d => pat(d.id));
  else if (n.type === 'FunctionDeclaration' && n.id) out.push(n.id.name);
  else if (n.type === 'ClassDeclaration' && n.id) out.push(n.id.name);
  else if (n.params) n.params.forEach(pat);
  return out;
};
const uses = [], assigned = new Set(), declIds = new Set();
for (const v of top.values()) declIds.add(v.d ? v.d.id : v.id);
(function walk(n, parent, key, scopes) {
  if (!n || typeof n.type !== 'string') return;
  let sc = scopes;
  if (/Function/.test(n.type)) {
    sc = scopes.concat([new Set(declared(n))]);
    if (n.type === 'FunctionDeclaration' && n.id) scopes[scopes.length - 1].add(n.id.name);
  } else if (n.type === 'BlockStatement' && n !== fn.body) {
    const s2 = new Set();
    n.body.forEach(st => declared(st).forEach(x => s2.add(x)));
    sc = scopes.concat([s2]);
  } else if (n.type === 'ForStatement' || n.type === 'ForInStatement' || n.type === 'ForOfStatement') {
    const init = n.init || n.left;
    sc = scopes.concat([new Set(init && init.type === 'VariableDeclaration' ? declared(init) : [])]);
  } else if (n.type === 'CatchClause') {
    sc = scopes.concat([new Set(n.param ? declared({ type: 'VariableDeclaration', declarations: [{ id: n.param }] }) : [])]);
  } else if (n.type === 'SwitchStatement') {
    const s2 = new Set();
    n.cases.forEach(c => c.consequent.forEach(st => declared(st).forEach(x => s2.add(x))));
    sc = scopes.concat([s2]);
  }
  if (n.type === 'Identifier' && !declIds.has(n)) {
    const prop = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand) || (parent.type === 'MethodDefinition' && key === 'key' && !parent.computed));
    const isKeyOfShorthand = parent && parent.type === 'Property' && parent.shorthand && key === 'key';
    if (!prop && !isKeyOfShorthand && top.has(n.name) && !sc.slice(1).some(s => s.has(n.name))) {
      uses.push({ n, short: !!(parent && parent.type === 'Property' && parent.shorthand), pick: pickOf(n.start) });
      const tgt = parent && ((parent.type === 'AssignmentExpression' && key === 'left') || parent.type === 'UpdateExpression' || ((parent.type === 'ForInStatement' || parent.type === 'ForOfStatement') && key === 'left')
        || parent.type === 'ArrayPattern' || (parent.type === 'Property' && key === 'value' && parent.inPattern) || (parent.type === 'AssignmentPattern' && key === 'left') || parent.type === 'RestElement');
      if (tgt) assigned.add(n.name);
    }
  }
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (!v || typeof v !== 'object') continue;
    if (n.type === 'ObjectPattern' && k === 'properties') v.forEach(q => (q.inPattern = true));
    if (Array.isArray(v)) v.forEach(c => walk(c, n, k, sc));
    else walk(v, n, k, sc);
  }
})(fn.body, fn, 'body', [new Set(top.keys())]);

/* which names the picks need */
const need = new Set();
for (const u of uses) if (u.pick) need.add(u.n.name);
const ctx = new Set([...need].filter(x => assigned.has(x))), fixed = new Set([...need].filter(x => !assigned.has(x)));
/* returns that would have left FUNC */
const retEdits = [];
(function walk(n, inFn) {
  if (!n || typeof n.type !== 'string') return;
  if (n.type === 'ReturnStatement' && !inFn && pickOf(n.start)) {
    // a part that ends FUNC early says so: it returns true, and FUNC returns on that
    if (n.argument) throw new Error('a part returns a value from ' + FUNC + ' at line ' + lineOf(n.start) + ' (' + pickOf(n.start).name + ')');
    pickOf(n.start).flag = true;
    retEdits.push([n.start, n.end, 'return true;']);
  }
  const f2 = inFn || /Function/.test(n.type);
  for (const k of Object.keys(n)) {
    const v = n[k];
    if (v && typeof v === 'object') (Array.isArray(v) ? v : [v]).forEach(c => walk(c, f2));
  }
})(fn.body, false);

const ARGS = CTX === '-';  // no context object: each part is handed the constants it reads as arguments
if (ARGS && ctx.size) throw new Error('parts assign ' + [...ctx].join(' ') + ': they need a context object');
const edits = retEdits;  // [start, end, text]
for (const u of uses) if (ctx.has(u.n.name)) edits.push([u.n.start, u.n.end, (u.short ? u.n.name + ': ' : '') + CTX + '.' + u.n.name]);
for (const x of ctx) {
  const { st, d } = top.get(x);
  if (!d) throw new Error(x + ' is read out of the context and then assigned');
  edits.push([st.start, d.id.end, CTX + '.' + x + (d.init ? '' : ' = undefined')]);
}
const apply = (a, b) => {
  let t = src.slice(a, b);
  edits.filter(e => e[0] >= a && e[1] <= b).sort((p, q) => q[0] - p[0]).forEach(([s0, e0, txt]) => (t = t.slice(0, s0 - a) + txt + t.slice(e0 - a)));
  return t;
};
const params = fn.params.map(q => src.slice(q.start, q.end)).join(', ');
const made = [], cuts = [];
for (const k of picks) {
  const from = k.whole ? src.lastIndexOf('\n', k.start) + 1 : k.lead, to = k.end;
  let text = apply(from, to).replace(/^\n+/, '');
  const lines = text.split('\n'), ind = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  text = lines.map(l => (l.trim() ? '    ' + l.slice(ind) : '')).join('\n');
  const mine = [...fixed].filter(x => uses.some(u => u.pick === k && u.n.name === x));
  const plist = ARGS ? [params, ...mine].filter(Boolean).join(', ') : params;
  k.plist = plist;
  made.push(`  function ${k.name}(${plist}) {\n` + (mine.length && !ARGS ? `    const { ${mine.join(', ')} } = ${CTX};\n` : '') + text + '\n  }\n');
  const callInd = k.whole ? src.slice(from, k.start) : src.slice(src.lastIndexOf('\n', k.start) + 1, k.start);
  cuts.push([from, to, (k.whole ? '' : '\n') + callInd + (k.flag ? `if (${k.name}(${k.plist})) return;` : `${k.name}(${k.plist});`)]);
}
/* the constants the parts read, copied into the context just before the first part that reads each one */
const shares = [], sharedSoFar = new Set();
for (const k of picks.slice().sort((x, y) => x.at - y.at)) {
  const names = [...fixed].filter(x => !top.get(x).had && !sharedSoFar.has(x) && uses.some(u => u.pick === k && u.n.name === x));
  for (const x of names) {
    if (top.get(x).i >= k.at) throw new Error(`${x} is declared at or after the part ${k.name} that reads it`);
    sharedSoFar.add(x);
  }
  if (!names.length) continue;
  const st = body[k.at], at = src.lastIndexOf('\n', st.start) + 1;
  const prev = shares.find(q => q[0] === at);
  if (prev) prev[3].push(...names);
  else shares.push([at, at, '', names, src.slice(at, st.start)]);
}
for (const q of shares) q[2] = `${q[4]}Object.assign(${CTX}, { ${q[3].join(', ')} });\n`;
if (ARGS) shares.length = 0;
/* rebuild: FUNC with the shell's own edits and the cuts; the new functions before it */
const shellEdits = edits.filter(e => !cuts.some(c => e[0] >= c[0] && e[1] <= c[1])).concat(cuts).concat(shares.map(q => [q[0], q[1], q[2]]));
let out = src.slice(fn.start, fn.end);
shellEdits.sort((p, q) => q[0] - p[0] || q[1] - p[1]).forEach(([s0, e0, txt]) => (out = out.slice(0, s0 - fn.start) + txt + out.slice(e0 - fn.start)));
const lineStart = src.lastIndexOf('\n', fn.start) + 1;
src = src.slice(0, lineStart) + made.join('\n') + '\n' + src.slice(lineStart, fn.start) + out + src.slice(fn.end);
fs.writeFileSync(file, src);
console.log('context: ' + [...ctx].join(' '));
console.log('shared constants: ' + [...fixed].join(' '));
console.log('parts: ' + picks.map(k => k.name).join(' '));
