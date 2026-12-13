// Loaded by kickrules.py. Force the spot judge's roll, not the review result.
() => {
  const d = PG.dbg;
  let n = 0;
  function check(ok, name) {
    if (!ok) throw Error(name);
    n++;
  }
  function play(off, down, made, wrong, q = 1, pass = false) {
    d.auto(true);
    PG.startGame({a: 0, b: 3, ql: 900});
    const g = d.G, dir = off ? -1 : 1;
    Object.assign(g, {poss: off, down, los: 50 - dir * 4.5, fd: 50, togo: 4.5, bx: 26,
      q, clock: q === 2 ? 90 : 400, warned: q === 2 ? {2: 1} : {}, pendKO: null,
      op: PG.data.OFF.find(p => p.cat === 'run'), dp: PG.data.DEF[0]});
    d.setupPlay();
    d.auto(false);
    g.state = 'live';
    const ps = d.ps;
    ps.carrier = d.P.find(p => p.team === off && p.role === 'RB');
    if (pass) {
      ps.mode = 'pass';
      ps.caught = ps.thrown = true;
      ps.passer = ps.qb;
      g.me = ps.carrier;
    }
    ps.carrier.y = 50 - dir * .4;
    ps.fall = dir * (made ? .6 : .2);
    const random = Math.random;
    Math.random = () => wrong ? .2 : .8;
    try { d.finish('tackle'); } finally { Math.random = random; }
    return g;
  }
  for (const off of [0, 1]) {
    for (const made of [false, true]) {
      const g = play(off, 4, made, made);
      check(!g.review && d.FIN.booth === (made ? 'Overturned' : 'Confirmed'), 'fourth down booth');
      check(g.poss === (made ? off : 1-off) && g.down === 1, 'possession');
      check(g.to.every(t => t === 3) && !g.chal, 'free review');
      for (const q of [1,2,5]) {
        const h = play(off, 3, made, true, q);
        if (q === 1) {
          const hurt = made ? off : 1-off;
          check(d.canChallenge(hurt), 'challenge eligible');
          d.resolveChallenge(hurt);
          check(h.to[hurt] === 3 && h.chal[hurt] === 2, 'challenge won');
        } else check(!h.review && d.FIN.booth === 'Overturned', 'late booth');
        check(h.third[off].join() === '1,' + Number(made), 'third down');
        check((h.ts?.[off].fd || 0) === Number(made), 'first downs');
        check(h.stats[off].rush === (made ? 5 : 4), 'team yards');
        check(h.box[off + 'RB'].ryd === (made ? 5 : 4), 'runner yards');
        check(h.down === (made ? 1 : 4), 'next down');
      }
    }
    const pass = play(off, 3, true, true, 1, true);
    d.resolveChallenge(off);
    check(pass.stats[off].pass === 5, 'net passing');
    check(pass.box[off + 'QB'].pyd === 5, 'passer yards');
    check(pass.box[off + 'RB'].recyd === 5, 'receiver yards');
    check(pass.my.recyd === 5, 'controlled receiver');
    const g = play(off, 4, true, false);
    check(d.canChallenge(1-off), 'successful fourth down can be challenged');
    d.resolveChallenge(1-off);
    check(g.to[1-off] === 2 && g.chal[1-off] === 1, 'lost challenge');
  }
  return n + ' spot checks passed';
}
