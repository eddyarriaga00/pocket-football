/* PocketFootball: the bigger playbook (2.7: the owner asked for 300 more plays). Loaded after js/data.js and before
   js/game.js; it adds to PG.data.OFF and PG.data.DEF in place, so everything that reads the playbook sees one book.
   The plays are the concepts real offenses and defenses run, put into every formation they fit:
   - runs: inside and outside zone, power, counter, trap, iso, duo, toss, sweep, pin and pull, draws and the
     quarterback's own runs, from each backfield that can run them;
   - run-pass options: a run with a quick throw attached, from the shotgun sets;
   - passes: about thirty pass concepts (shallow cross, curl-flat, levels, sail, smash, dagger, seam, double post and
     the rest), with play action and rollouts where a quarterback under center can sell them;
   - defenses: seven coverage shells, each with the pressures that fit it (a coverage keeps its deep players back).
   Every play is checked by tools/playcheck.js: only eligible men run routes, every role is in its formation. */
(() => {
  'use strict';
  const D = window.PG.data, { OFF, DEF, FORM } = D;
  const have = new Set(OFF.map(p => p.n).concat(DEF.map(p => p.n)));
  const PFX = { single: 'Ace', gun: 'Gun', iform: 'I', trips: 'Trips', empty: 'Empty', pistol: 'Pistol', bunch: 'Bunch', heavy: 'Jumbo', slot: 'Slot' };

  /* Where the receivers stand in each formation, by side: L1 the widest on the left, L2 inside him, R1 the widest on
     the right, R2 and R3 inside him; B the back, B2 the fullback. A concept is written once in these terms. */
  const SLOTS = {
    single: { L1: 'X', L2: 'S', R1: 'Z', R2: 'TE', B: 'RB' },
    gun: { L1: 'X', L2: 'S', R1: 'Z', R2: 'S2', B: 'RB' },
    iform: { L1: 'X', R1: 'Z', R2: 'TE', B: 'RB', B2: 'FB' },
    trips: { L1: 'X', R1: 'Z', R2: 'S2', R3: 'TE', B: 'RB' },
    empty: { L1: 'X', L2: 'S', L3: 'RB', R1: 'Z', R2: 'S2' },
    pistol: { L1: 'X', L2: 'S', R1: 'Z', R2: 'TE', B: 'RB' },
    bunch: { L1: 'X', R1: 'S2', R2: 'Z', R3: 'S', B: 'RB' },
    heavy: { L1: 'X', L2: 'S', R2: 'TE', B: 'RB', B2: 'FB' },
    slot: { L1: 'S', L2: 'X', R1: 'Z', R2: 'TE', B: 'RB' } };
  const UNDER = { single: 1, iform: 1, heavy: 1 };  // the quarterback under center: play action and boots sell best here
  /* side-bound routes: a flat, a swing or a screen goes to the side the man is on */
  const side = (slot, r) => {
    const left = slot[0] === 'L';
    if (r === 'flat') return left ? 'flatL' : 'flatR';
    if (r === 'swing') return left ? 'swingL' : 'swingR';
    if (r === 'screen') return left ? 'screenL' : 'screenR';
    return r;
  };

  /* [name, cat, routes by slot, extras]. A slot a formation does not have is skipped; a concept needs at least three
     routes in a formation to be put in it. */
  const PASS = [
    ['Shallow Cross', 'short', { L1: 'go', L2: 'drag', R1: 'curl', R2: 'in', B: 'flatR' }],
    ['Curl Flat', 'short', { L1: 'curl', L2: 'flat', R1: 'curl', R2: 'flat', B: 'swingL' }],
    ['Double Slants', 'short', { L1: 'slant', L2: 'slant', R1: 'hitch', R2: 'out', B: 'flatR' }],
    ['Hitch Flat', 'short', { L1: 'hitch', L2: 'flat', R1: 'hitch', R2: 'flat', R3: 'seam', B: 'angle' }],
    ['Spot', 'short', { L1: 'curl', R1: 'spot', R2: 'corner', R3: 'arrow', B: 'swingL' }],
    ['Arrow Hitch', 'short', { L1: 'hitch', L2: 'arrow', R1: 'hitch', R2: 'arrow', B: 'curl' }],
    ['Quick Slant Flat', 'short', { L1: 'slant', L2: 'flat', R1: 'slant', R2: 'flat', B: 'hitch' }],
    ['Stick Nod', 'short', { L1: 'go', R1: 'out', R2: 'hitch', R3: 'arrow', L2: 'slant', B: 'flatL' }],
    ['Drive Out', 'short', { L1: 'drag', L2: 'in', R1: 'out', R2: 'hitch', B: 'flatR' }],
    ['Angle', 'short', { L1: 'go', L2: 'curl', R1: 'go', R2: 'out', B: 'angle' }],
    ['Bubble Go', 'short', { L1: 'go', L2: 'bubble', R1: 'go', R2: 'bubble', B: 'drag' }],
    ['Smash Flat', 'short', { L1: 'hitch', L2: 'corner', R1: 'hitch', R2: 'flat', B: 'swingR' }],
    ['Cross Drag', 'short', { L1: 'drag', L2: 'curl', R1: 'drag', R2: 'curl', B: 'flatR' }],
    ['Outs', 'short', { L1: 'out', L2: 'out', R1: 'out', R2: 'out', R3: 'hitch', B: 'angle' }],
    ['Screen Right', 'short', { L1: 'go', L2: 'go', R1: 'go', R2: 'drag', B: 'screenR' }, { d: 'screen to the back' }],
    ['WR Screen', 'short', { L1: 'screen', L2: 'go', R1: 'hitch', R2: 'go', B: 'flatR' }, { d: 'screen to the outside man' }],
    ['Spacing Out', 'short', { L1: 'hitch', L2: 'spot', R1: 'out', R2: 'curl', R3: 'arrow', B: 'flatL' }],
    ['Y Option', 'short', { L1: 'go', L2: 'drag', R1: 'go', R2: 'spot', B: 'flatR' }],
    ['Levels Out', 'short', { L1: 'in', L2: 'drag', R1: 'out', R2: 'hitch', B: 'flatR' }],
    ['Sail', 'deep', { L1: 'go', L2: 'drag', R1: 'go', R2: 'sail', B: 'flatR' }],
    ['Smash', 'deep', { L1: 'hitch', L2: 'corner', R1: 'hitch', R2: 'corner', B: 'flatL' }],
    ['Dagger', 'deep', { L1: 'go', L2: 'in', R1: 'post', R2: 'drag', B: 'flatR' }],
    ['Seams', 'deep', { L1: 'curl', L2: 'seam', R1: 'curl', R2: 'seam', R3: 'seam', B: 'flatL' }],
    ['Double Post', 'deep', { L1: 'post', L2: 'post', R1: 'curl', R2: 'out', B: 'flatR' }],
    ['Post Corner', 'deep', { L1: 'post', L2: 'corner', R1: 'post', R2: 'corner', B: 'swingR' }],
    ['Verts', 'deep', { L1: 'go', L2: 'seam', R1: 'go', R2: 'seam', R3: 'go', B: 'hitch' }],
    ['Fades', 'deep', { L1: 'fade', L2: 'slant', R1: 'fade', R2: 'slant', B: 'flatR' }],
    ['Skinny Dig', 'deep', { L1: 'skinny', L2: 'in', R1: 'skinny', R2: 'in', B: 'flatL' }],
    ['Curl Wheel', 'deep', { L1: 'curl', L2: 'wheel', R1: 'curl', R2: 'wheel', B: 'angle' }],
    ['Out and Up', 'deep', { L1: 'outup', L2: 'hitch', R1: 'stopgo', R2: 'out', B: 'flatR' }],
    ['Slant and Go', 'deep', { L1: 'sluggo', L2: 'drag', R1: 'sluggo', R2: 'hitch', B: 'flatL' }],
    ['Comeback Seam', 'deep', { L1: 'comeback', L2: 'seam', R1: 'comeback', R2: 'seam', B: 'flatR' }],
    ['Deep Cross', 'deep', { L1: 'post', L2: 'in', R1: 'go', R2: 'drag', B: 'flatR' }],
    ['Corner Flat', 'deep', { L1: 'go', L2: 'corner', R1: 'curl', R2: 'flat', B: 'swingL' }],
    ['Go Post', 'deep', { L1: 'go', L2: 'post', R1: 'go', R2: 'curl', B: 'flatL' }]];
  /* the play-action and bootleg versions, for a quarterback under center or in the pistol */
  const PA = [
    ['PA Cross', 'deep', { L1: 'post', R1: 'go', R2: 'in', L2: 'drag', B2: 'flatR', B: 'flatL' }, { pa: 1 }],
    ['PA Boot Flat', 'short', { L1: 'drag', L2: 'in', R1: 'corner', R2: 'flat', B2: 'flatR' }, { pa: 1, roll: 7 }],
    ['PA Boot Left', 'short', { L1: 'corner', L2: 'flat', R1: 'drag', R2: 'drag', B: 'flatL' }, { pa: 1, roll: -7 }],
    ['PA Seam', 'deep', { L1: 'go', L2: 'seam', R1: 'post', R2: 'seam', B2: 'flatL' }, { pa: 1 }],
    ['PA Shot', 'deep', { L1: 'go', R1: 'post', R2: 'in', B2: 'flatR' }, { pa: 1, d: 'max protect' }],
    ['PA Leak', 'short', { L1: 'go', L2: 'in', R1: 'curl', R2: 'drag', B2: 'flatL' }, { pa: 1, rz: 1 }],
    ['Waggle', 'short', { L1: 'drag', R1: 'sail', R2: 'flat', B: 'flatR' }, { pa: 1, roll: 7 }],
    ['PA Slant', 'short', { L1: 'slant', L2: 'slant', R1: 'slant', R2: 'hitch', B2: 'flatR' }, { pa: 1, rz: 1 }]];

  /* runs: the carrier's path in yards from the ball [across, beyond the line], written to the right (s = 1) */
  const RUN = [
    ['Inside Zone', s => [[0.8 * s, -1], [1 * s, 4]], { push: 1.95 }],
    ['Outside Zone', s => [[2.8 * s, -4.1], [5.1 * s, -1.35], [5.8 * s, 4]], { push: 1.65 }],
    ['Power', s => [[1.2 * s, -3.6], [2.2 * s, -1], [2.6 * s, 4]], { push: 2.25 }],
    ['Trap', s => [[0.4 * s, -2.6], [0.6 * s, 4]], { push: 2.05 }],
    ['Duo', s => [[0.3 * s, -2.2], [0.5 * s, 4]], { push: 2.25 }],
    ['Iso', s => [[0.6 * s, -3], [0.8 * s, 4]], { push: 2.2 }, ['iform', 'heavy']],
    ['Toss', s => [[5 * s, -5], [7 * s, -1], [7.4 * s, 4]], { toss: 1, push: 1.6 }, ['single', 'iform', 'pistol', 'heavy']],
    ['Pin Pull', s => [[3 * s, -4.2], [5.5 * s, -1.4], [6.2 * s, 4]], { push: 1.75 }],
    ['Split Zone', s => [[-0.8 * s, -1.4], [0.6 * s, 0.5], [1.2 * s, 4]], { push: 2.1 }],  // starts away, cuts back behind the fullback or tight end
    ['Dive', s => [[0.4 * s, -2.6], [0.6 * s, 4]], { push: 2.2, fast: 1 }, ['single', 'iform', 'heavy', 'pistol']],
    ['Draw', s => [[0, -3], [1 * s, 4]], { delay: 0.6 }, ['gun', 'trips', 'bunch', 'slot', 'pistol']],
    ['Wham', s => [[0.6 * s, -2.8], [1 * s, 4]], { push: 2.1 }, ['single', 'pistol', 'heavy', 'iform']],
    ['Sweep', s => [[4.4 * s, -4.7], [7.4 * s, -1.8], [8.1 * s, 4]], { push: 1.6 }]];
  const QBRUN = [
    ['QB Power', s => [[1.2 * s, -3.5], [2 * s, 4]], { push: 2.45 }, ['gun', 'trips', 'pistol', 'empty', 'bunch', 'slot']],
    ['QB Counter', s => [[-0.6 * s, -4.4], [1.6 * s, -2.2], [2.2 * s, 4]], { push: 2.45 }, ['gun', 'trips', 'pistol', 'slot']],
    ['Read Keep', s => [[-1.2 * s, -3.8], [-3.5 * s, -1], [-4.5 * s, 4]], { push: 2.45 }, ['gun', 'trips', 'slot', 'bunch']]];
  /* RPOs: a run and the quick throws off it (the back's path runs right; the throws come from the other receivers) */
  const RPO = [
    ['RPO Stick', { L1: 'go', R1: 'out', R2: 'hitch' }],
    ['RPO Glance', { L1: 'skinny', R1: 'hitch', R2: 'bubble' }],
    ['RPO Pop', { L1: 'slant', R2: 'seam', R1: 'go' }],
    ['RPO Hitch', { L1: 'hitch', L2: 'hitch', R1: 'hitch' }],
    ['RPO Arrow', { L1: 'slant', L2: 'arrow', R1: 'hitch' }]];

  const add = [], put = p => {
    if (have.has(p.n)) return false;
    have.add(p.n);
    add.push(p);
    return true;
  };
  const fill = (f, routes) => {
    const S = SLOTS[f], r = {};
    for (const k in routes) if (S[k] && FORM[f][S[k]]) r[S[k]] = side(k, routes[k]);
    return r;
  };
  const FORMS = Object.keys(SLOTS);

  // passes: every concept in every formation it fits
  for (const [n, cat, routes, x] of PASS) for (const f of FORMS) {
    const r = fill(f, routes);
    if (Object.keys(r).length < 3) continue;
    put(Object.assign({ n: `${PFX[f]} ${n}`, cat, f, r }, x || {}, x && x.d ? { d: `${D.FNAME[f]} · ${x.d}` } : {}));
  }
  for (const [n, cat, routes, x] of PA) for (const f of ['single', 'iform', 'heavy', 'pistol']) {
    const r = fill(f, routes);
    if (Object.keys(r).length < 3) continue;
    put(Object.assign({ n: `${PFX[f]} ${n}`, cat, f, r, d: `${D.FNAME[f]} · ${x.roll ? 'roll out' : 'play action'}${x.d ? ', ' + x.d : ''}` }, x, { d: `${D.FNAME[f]} · ${x.roll ? 'roll out' : 'play action'}${x.d ? ', ' + x.d : ''}` }));
  }
  // runs: from every backfield that has the carrier, alternating the side so a book has both
  let k = 0;
  /* each run's push is 0.15 more than written: with them in, the league's run game came out half a yard a carry short
     of the old book's (H.sim, 48 games each way) */
  RUN.forEach(([n, path, x, only], ci) => FORMS.forEach((f, fi) => {
    if (only && !only.includes(f)) return;
    if (!FORM[f].RB || f === 'empty') return;
    if (/^(Power|Split Zone)$/.test(n) && Math.abs(FORM[f].RB[0]) > 1) return;  // from beside the quarterback these went nowhere in the sims (a back crossing his face): under center and the pistol only
    const s = (ci + fi) % 2 ? -1 : 1, r = x.delay ? fill(f, { L1: 'go', R1: 'go', L2: 'go', R2: 'go' }) : undefined;
    put(Object.assign({ n: `${PFX[f]} ${n} ${s > 0 ? 'Right' : 'Left'}`, cat: 'run', f, run: Object.assign({ who: 'RB', path: path(s) }, x, x.push ? { push: x.push + 0.15 } : {}) }, r ? { r } : {}, /Iso|Dive|Duo|Wham/.test(n) ? { rz: 1 } : {}));
  }));
  for (const [n, path, x, only] of QBRUN) for (const f of only) {
    const s = k++ % 2 ? -1 : 1;
    put({ n: `${PFX[f]} ${n} ${s > 0 ? 'Right' : 'Left'}`, cat: 'run', f, run: Object.assign({ who: 'QB', path: path(s) }, x), r: fill(f, { L1: 'go', R1: 'go' }) });
  }
  for (const [n, routes] of RPO) for (const f of ['gun', 'trips', 'pistol', 'slot', 'bunch']) {
    const r = fill(f, routes), rb = FORM[f].RB;
    if (!rb || Object.keys(r).length < 2) continue;
    delete r.RB;
    const s = rb[0] > 0 ? -1 : 1;  // the back runs away from where he lines up, across the quarterback
    put({ n: `${PFX[f]} ${n}`, cat: 'rpo', f, rpo: 1, d: `${D.FNAME[f]} · throw or hand off`, run: { who: 'RB', path: [[0.8 * s, rb[1] + 1.7], [0.6 * s, -1], [1 * s, 4]], push: 2.1 }, r });
  }

  /* the offense's share of the three hundred: 260, taken across the kinds so the book stays balanced */
  const want = { run: 80, rpo: 20, short: 85, deep: 75 }, got = { run: 0, rpo: 0, short: 0, deep: 0 }, keep = [];
  // round-robin over formations, so every formation gets its share before any gets a second helping
  const byF = {};
  for (const p of add) (byF[p.cat + '|' + p.f] || (byF[p.cat + '|' + p.f] = [])).push(p);
  for (const cat of Object.keys(want)) {
    const lists = FORMS.map(f => byF[cat + '|' + f] || []);
    for (let i = 0; got[cat] < want[cat] && lists.some(l => l.length > i); i++) for (const l of lists) if (l[i] && got[cat] < want[cat]) {
      keep.push(l[i]);
      got[cat]++;
    }
  }
  OFF.splice(OFF.findIndex(p => p.cat === 'special'), 0, ...keep);  // before the kicks, which stay last

  /* defenses: a shell (who drops where) and a pressure (who comes). A pressure never takes a deep player out of a zone
     shell, and the man shells cover with whoever is left. */
  const Z = (x, y, deep) => ({ z: [x, y], deep });
  const SHELL = {
    'Cover 0': { man: 1, a: { CB1: 'man', CB2: 'man', SS: 'man', FS: 'man', OLB1: 'man', OLB2: 'man', MLB: 'man' }, al: { SS: [-1, -5], FS: [1, -5.5] } },
    'Cover 1': { man: 1, a: { CB1: 'man', CB2: 'man', SS: 'man', OLB1: 'man', OLB2: 'man', MLB: Z(0, 7), FS: Z(0, 20, 1) }, al: { SS: [-1, -5], FS: [6, 2] } },
    'Cover 2': { a: { OLB1: Z(-9, 8), MLB: Z(0, 10), OLB2: Z(9, 8), CB1: Z(-17, 5), CB2: Z(17, 5), FS: Z(-11, 19, 1), SS: Z(11, 19, 1) } },
    'Cover 3': { a: { CB1: Z(-17, 19, 1), CB2: Z(17, 19, 1), FS: Z(0, 21, 1), SS: Z(14, 5), OLB1: Z(-14, 5), MLB: Z(-4, 9), OLB2: Z(5, 9) }, al: { SS: [2, -4.5] } },
    'Cover 4': { a: { CB1: Z(-17, 20, 1), CB2: Z(17, 20, 1), FS: Z(-6, 22, 1), SS: Z(6, 22, 1), OLB1: Z(-10, 7), MLB: Z(0, 8), OLB2: Z(10, 7) }, al: { FS: [-2, -2], SS: [2, -1] } },
    '2 Man': { man: 1, a: { CB1: 'man', CB2: 'man', OLB1: 'man', OLB2: 'man', MLB: 'man', FS: Z(-11, 20, 1), SS: Z(11, 20, 1) } },
    'Cover 6': { a: { CB1: Z(-17, 18, 1), FS: Z(-6, 21, 1), SS: Z(12, 19, 1), CB2: Z(17, 5), OLB1: Z(-10, 7), MLB: Z(0, 9), OLB2: Z(8, 8) }, al: { SS: [1, -1.5] } } };
  const PRESS = [
    ['Mike', ['MLB'], { MLB: [0.5, -1.4] }], ['Will', ['OLB1'], { OLB1: [0.3, -1.4] }], ['Sam', ['OLB2'], { OLB2: [-0.3, -1.4] }],
    ['Double A', ['MLB', 'OLB1'], { MLB: [0.9, -1.6], OLB1: [3.6, -1.6] }], ['Edge', ['OLB1', 'OLB2'], { OLB1: [-1, -1.4], OLB2: [1, -1.4] }],
    ['Strong Safety', ['SS'], { SS: [-1, -4.6] }], ['Free Safety', ['FS'], { FS: [2, -6] }], ['Corner', ['CB1'], {}], ['Boundary Corner', ['CB2'], {}],
    ['Fire', ['MLB', 'SS'], { MLB: [0.5, -1.4], SS: [-1, -4.6] }], ['Storm', ['OLB2', 'SS'], { OLB2: [-0.3, -1.4], SS: [-3, -4.6] }]];
  const dnew = [];
  for (const [sn, sh] of Object.entries(SHELL)) {
    if (sn !== 'Cover 0') {
      // the plain shell too, where the book does not have it already under its own name
      const n = sn === '2 Man' ? null : sn === 'Cover 1' ? 'Cover 1 Robber' : null;
      if (n && !have.has(n)) {
        have.add(n);
        dnew.push({ n, d: 'Man · a robber in the middle · rush 4', al: sh.al, a: sh.a });
      }
    }
    for (const [pn, who, al] of PRESS) {
      if (who.some(r => sh.a[r] && sh.a[r].deep)) continue;  // never the man who keeps the top on
      const a = Object.assign({}, sh.a), all = Object.assign({}, sh.al || {}, al);
      for (const r of who) a[r] = 'rush';
      if (sn === 'Cover 0' && !who.includes('MLB') && a.MLB === 'man') a.MLB = 'rush';  // zero coverage sends six at least
      const rush = 4 + Object.values(a).filter(v => v === 'rush').length, n = `${sn} ${pn} Blitz`;
      if (have.has(n)) continue;
      have.add(n);
      dnew.push({ n, d: `${sh.man ? 'Man' : 'Zone'} · rush ${rush}`, al: all, a });
    }
  }
  DEF.push(...dnew.slice(0, 300 - keep.length));
  D.PLAYS2 = { off: keep.length, def: Math.min(dnew.length, 300 - keep.length), avail: { off: add.length, def: dnew.length }, added: keep.concat(dnew.slice(0, 300 - keep.length)) };  // tests take them out again to compare
})();
