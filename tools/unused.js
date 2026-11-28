#!/usr/bin/env node
/* Lists names that a file declares and never uses: functions, constants and variables that nothing in the file
   reads. A name is counted as used if it appears anywhere else in the file as a name (so a name that two
   functions each declare for themselves can hide one that is unused: it errs toward saying nothing).

     node --expose-internals tools/unused.js js/game.js js/render3d.js ... */
'use strict';
const fs = require('fs');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, 'utf8'), ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  const decl = new Map(), uses = new Map();
  const add = (m, n, v) => (m.get(n) || m.set(n, []).get(n)).push(v);
  const pat = (n, kind) => {
    if (!n) return;
    if (n.type === 'Identifier') add(decl, n.name, { line: n.loc.start.line, kind, node: n });
    else if (n.type === 'ObjectPattern') n.properties.forEach(p => pat(p.value || p.argument, kind));
    else if (n.type === 'ArrayPattern') n.elements.forEach(e => pat(e, kind));
    else if (n.type === 'AssignmentPattern') pat(n.left, kind);
    else if (n.type === 'RestElement') pat(n.argument, kind);
  };
  const skip = new Set();
  (function walk(n, parent, key) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'VariableDeclarator') {
      pat(n.id, 'var');
      (function mark(x) {
        if (!x) return;
        if (x.type === 'Identifier') skip.add(x);
        else if (x.type === 'ObjectPattern') x.properties.forEach(p => mark(p.value || p.argument));
        else if (x.type === 'ArrayPattern') x.elements.forEach(mark);
        else if (x.type === 'AssignmentPattern') mark(x.left);
        else if (x.type === 'RestElement') mark(x.argument);
      })(n.id);
    }
    if (n.type === 'FunctionDeclaration' && n.id) {
      add(decl, n.id.name, { line: n.id.loc.start.line, kind: 'function', node: n.id });
      skip.add(n.id);
    }
    if (n.type === 'Identifier' && !skip.has(n)) {
      const prop = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand) || (parent.type === 'MethodDefinition' && key === 'key'));
      if (!prop) add(uses, n.name, n.loc.start.line);
    }
    for (const k of Object.keys(n)) {
      const v = n[k];
      if (k === 'loc' || !v || typeof v !== 'object') continue;
      if (Array.isArray(v)) v.forEach(c => walk(c, n, k));
      else walk(v, n, k);
    }
  })(ast, null, null);
  const out = [];
  for (const [name, list] of decl) if (!uses.has(name)) for (const d of list) out.push(`${file}:${d.line}  ${d.kind} ${name}`);
  console.log(out.length ? out.join('\n') : file + ': nothing unused');
}
