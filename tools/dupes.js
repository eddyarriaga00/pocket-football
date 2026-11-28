#!/usr/bin/env node
/* Finds code that was written twice: runs of at least N lines (default 6) that are the same, spacing aside, in
   two places, in one file or across files. Prints the longest runs first.

     node tools/dupes.js [N] js/*.js */
'use strict';
const fs = require('fs');
const args = process.argv.slice(2), N = /^\d+$/.test(args[0]) ? +args.shift() : 6;
const lines = [];
for (const f of args) fs.readFileSync(f, 'utf8').split('\n').forEach((t, i) => lines.push({ f, n: i + 1, t: t.replace(/\/\/.*$/, '').replace(/\s+/g, ' ').trim() }));
const weak = t => t.length < 8 || /^[\]}); ,]*$/.test(t);
const at = new Map();
for (let i = 0; i + N <= lines.length; i++) {
  let ok = lines[i].f === lines[i + N - 1].f, strong = 0;
  for (let k = 0; ok && k < N; k++) if (!weak(lines[i + k].t)) strong++;
  if (!ok || strong < N - 1) continue;
  const key = lines.slice(i, i + N).map(l => l.t).join('\n');
  (at.get(key) || at.set(key, []).get(key)).push(i);
}
const seen = new Set(), found = [];
for (const list of at.values()) if (list.length > 1) for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
  let i = list[a], j = list[b];
  if (seen.has(i + ':' + j) || j - i < N) continue;
  while (i > 0 && lines[i - 1].t === lines[j - 1].t && lines[i - 1].f === lines[i].f && lines[j - 1].f === lines[j].f && i - 1 !== j) {
    i--;
    j--;
  }
  let len = 0;
  while (i + len < j && j + len < lines.length && lines[i + len].t === lines[j + len].t && lines[i + len].f === lines[i].f && lines[j + len].f === lines[j].f) {
    seen.add((i + len) + ':' + (j + len));
    len++;
  }
  if (len >= N) found.push({ len, a: lines[i], b: lines[j] });
}
found.sort((x, y) => y.len - x.len);
for (const d of found.slice(0, 60)) console.log(`${d.len} lines  ${d.a.f}:${d.a.n}  =  ${d.b.f}:${d.b.n}   ${d.a.t.slice(0, 70)}`);
console.log(found.length + ' repeated runs of ' + N + ' lines or more');
