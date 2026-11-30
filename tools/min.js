#!/usr/bin/env node
/* Prints a JavaScript file with its comments and the spaces it does not need taken out, for the web build
   (tools/build.py). It works on the tokens of the parser that ships inside Node, so strings, templates and regular
   expressions are copied exactly; a line break is kept wherever the source had one between two tokens (so automatic
   semicolons fall exactly where they did), and one space is kept only where two tokens would otherwise run together.
   The result is checked to parse to the same program; if it does not, the tool fails and the build stops.

     node --expose-internals tools/min.js js/game.js */
'use strict';
const fs = require('fs');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const OPT = { ecmaVersion: 'latest', sourceType: 'script' };
const src = fs.readFileSync(process.argv[2], 'utf8');
const tree = s => JSON.stringify(acorn.parse(s, OPT), (k, v) => (k === 'start' || k === 'end' ? undefined : v));

const W = c => /[\w$]/.test(c) || c.charCodeAt(0) > 127, OP = c => /[-+*/%=<>!&|^~?.:]/.test(c);
let out = '', prev = null;
for (const t of acorn.tokenizer(src, OPT)) {
  const s = src.slice(t.start, t.end);
  if (prev) {
    const gap = src.slice(prev.end, t.start), a = out[out.length - 1], b = s[0];
    if (/[\n\r]/.test(gap) || gap.includes(String.fromCharCode(0x2028)) || gap.includes(String.fromCharCode(0x2029))) out += '\n';
    else if (gap && ((W(a) && W(b)) || (OP(a) && OP(b)))) out += ' ';
  }
  out += s;
  prev = t;
}
out += '\n';
if (tree(out) !== tree(src)) {
  process.stderr.write('not the same program after minifying: ' + process.argv[2] + '\n');
  process.exit(1);
}
process.stdout.write(out);
