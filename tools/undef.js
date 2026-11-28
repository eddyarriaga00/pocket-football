#!/usr/bin/env node
/* Lists names a file uses and never declares, other than the browser's own: the mistake a deleted function or a
   mistyped name leaves behind, which `node --check` does not see and which only fails when that line runs.

     node --expose-internals tools/undef.js js/*.js */
'use strict';
const fs = require('fs'), acorn = require('internal/deps/acorn/acorn/dist/acorn');
const KNOWN = new Set(('window document navigator location localStorage sessionStorage console Math JSON Date Object Array String Number Boolean Symbol Map Set WeakMap WeakSet Promise Error TypeError RangeError ' +
  'RegExp parseInt parseFloat isNaN isFinite undefined NaN Infinity setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame performance fetch URL URLSearchParams Blob ' +
  'Response Request File FileReader Image Audio AudioContext OfflineAudioContext webkitAudioContext Float32Array Float64Array Uint8Array Uint16Array Uint32Array Int8Array Int16Array Int32Array Uint8ClampedArray ' +
  'ArrayBuffer DataView TextEncoder TextDecoder crypto atob btoa escape unescape encodeURIComponent decodeURIComponent encodeURI decodeURI matchMedia getComputedStyle history screen alert confirm prompt ' +
  'Event CustomEvent KeyboardEvent MouseEvent PointerEvent TouchEvent MutationObserver ResizeObserver IntersectionObserver HTMLElement HTMLInputElement HTMLCanvasElement Node Element caches self globalThis ' +
  'speechSynthesis SpeechSynthesisUtterance CompressionStream DecompressionStream structuredClone queueMicrotask arguments THREE PG firebase Peer Intl Reflect Proxy BigInt WebSocket indexedDB devicePixelRatio ' +
  'innerWidth innerHeight scrollTo open close focus visualViewport OffscreenCanvas createImageBitmap ImageData Path2D DOMParser XMLSerializer AbortController FormData Headers Notification Worker').split(' '));
for (const file of process.argv.slice(2)) {
  const ast = acorn.parse(fs.readFileSync(file, 'utf8'), { ecmaVersion: 'latest', sourceType: 'script', locations: true });
  const decl = new Set(), uses = new Map();
  const pat = x => {
    if (!x) return;
    if (x.type === 'Identifier') decl.add(x.name);
    else if (x.type === 'ObjectPattern') x.properties.forEach(q => pat(q.value || q.argument));
    else if (x.type === 'ArrayPattern') x.elements.forEach(pat);
    else if (x.type === 'AssignmentPattern') pat(x.left);
    else if (x.type === 'RestElement') pat(x.argument);
  };
  (function walk(n, parent, key) {
    if (!n || typeof n.type !== 'string') return;
    if (n.type === 'VariableDeclarator') pat(n.id);
    if (/Function/.test(n.type)) {
      if (n.id) decl.add(n.id.name);
      n.params.forEach(pat);
    }
    if (n.type === 'ClassDeclaration' && n.id) decl.add(n.id.name);
    if (n.type === 'CatchClause') pat(n.param);
    if (n.type === 'LabeledStatement') decl.add(n.label.name);
    if (n.type === 'Identifier') {
      const prop = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) || (parent.type === 'Property' && key === 'key' && !parent.computed && !parent.shorthand) || (parent.type === 'MethodDefinition' && key === 'key'));
      if (!prop && !uses.has(n.name)) uses.set(n.name, n.loc.start.line);
    }
    for (const k of Object.keys(n)) {
      const v = n[k];
      if (k === 'loc' || !v || typeof v !== 'object') continue;
      if (Array.isArray(v)) v.forEach(c => walk(c, n, k));
      else walk(v, n, k);
    }
  })(ast, null, null);
  const out = [...uses].filter(([name]) => !decl.has(name) && !KNOWN.has(name)).map(([name, line]) => `${file}:${line}  ${name}`);
  console.log(out.length ? out.join('\n') : file + ': every name is declared');
}
