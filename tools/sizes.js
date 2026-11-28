#!/usr/bin/env node
/* The longest functions in each file given, longest first: where a refactor would pay most.
     node --expose-internals tools/sizes.js [howMany] js/*.js */
'use strict';
const fs = require('fs'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const args = process.argv.slice(2), top = /^\d+$/.test(args[0]) ? +args.shift() : 25, all = [];
for (const file of args) {
  const ast = acorn.parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  (function walk(n, name, depth) {
    if (!n || typeof n.type !== 'string') return;
    if (/Function/.test(n.type) && depth >= 1) all.push({ file, name: (n.id && n.id.name) || name || '(anonymous)', line: n.loc.start.line, len: n.loc.end.line - n.loc.start.line + 1 });
    const d = /Function/.test(n.type) ? depth + 1 : depth;
    for (const k of Object.keys(n)) {
      const v = n[k];
      if (k === 'loc' || !v || typeof v !== 'object') continue;
      const nm = n.type === 'VariableDeclarator' && n.id.type === 'Identifier' ? n.id.name : n.type === 'Property' && n.key.type === 'Identifier' ? n.key.name : n.type === 'AssignmentExpression' && n.left.type === 'Identifier' ? n.left.name : null;
      if (Array.isArray(v)) v.forEach(c => walk(c, nm, d));
      else walk(v, nm, d);
    }
  })(ast, null, 0);
}
all.sort((a, b) => b.len - a.len);
for (const f of all.slice(0, top)) console.log(String(f.len).padStart(5) + '  ' + f.file + ':' + f.line + '  ' + f.name);
