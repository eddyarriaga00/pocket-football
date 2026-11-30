/* Where the ball is drawn against the hands, frame by frame. Load after tools/harness.js, in the test pane:
     BC.start(ql); BC.more(steps)   the same in pieces, for a test pane that gives a call only so long: start a
                            watched exhibition, then call more() until it returns done
     BC.run(games, ql)      watched exhibitions (every play and scene drawn), returns the frames where the ball,
                            drawn and not in the air or on the turf, is more than 0.25 yd from every hand on the
                            field, or moves more than 0.8 yd in one frame without being in the air, grouped by what
                            was going on (state, play kind, scene, celebration)
     BC.bad                 the worst frames of each group, with the step they came at, to film with tools/film.js
   Turn sound off first. */
window.BC = (() => {
  const d = () => PG.dbg, q = s => document.querySelector(s);
  const groups = {}, bad = {}, film = {};
  function what() {
    const G = d().G, ps = d().ps || {};
    return [G.state, ps.mode || '-', G.scene ? 'scene:' + G.scene.kind : '', G.celeb ? 'celeb' : '', ps.handoff ? 'handoff' : '', ps.thrown ? 'thrown' : '', ps.loose ? 'loose' : '',
      ps.carrier ? (ps.carrier === ps.qb ? 'qb' : ps.carrier.role) : 'nobody'].filter(Boolean).join(' ');
  }
  let st = null;
  function start(ql = 60, seed = 4242) {
    Object.assign(PG.SET, { wx: 'clear', tod: 'day', snd: false, ql, me: 3, opp: 9, diff: 1 });
    PG.audio.deaf(true);
    window.H_WATCH = 1;
    d().seed(seed);
    PG.r3d.reseed && PG.r3d.reseed();
    PG.showMenu();
    q('#mE').click();
    q('#go').click();
    st = { step: 0, last: null, ring: [], tail: null };
  }
  function more(steps = 1500) {
    for (let n = 0; n < steps; n++) {
      if (['over', 'menu'].includes(d().G.state)) return { done: true, step: st.step };
      H.bot();
      d().step(1 / 60);
      d().render();
      st.step++;
      look(st);
    }
    return { done: false, step: st.step, q: d().G.q, clock: Math.round(d().G.clock) };
  }
  function look(s) {
    const R = PG.r3d, P = d().P || [], ps = d().ps || {}, a = ps.air, L = R.limbsOf(0);
    if (!L || !R.holdOf(0)) {
      s.last = null;
      return;
    }
    const b = L.ball, k = what();
    let near = 9, who = -1;
    for (let i = 0; i < P.length; i++) {
      const h = R.holdOf(i);
      if (h && Math.min(h[0], h[1]) < near) {
        near = Math.min(h[0], h[1]);
        who = i;
      }
    }
    /* a row for this frame, kept for the frames around a flagged one */
    const c = ps.carrier, ci = P.indexOf(c), hc = ci >= 0 ? R.holdOf(ci) : null, f = PG.r3d.figs && ci >= 0 ? null : null;
    const row = [s.step, d().G.state, ps.mode, +(ps.t || 0).toFixed(2), c ? c.role : '-', (ps.handoff ? 'H' : '') + (ps.thrown ? 'T' : '') + (a ? 'A' : '') + (ps.caught ? 'C' : ''),
      'ball ' + b.map(v => v.toFixed(2)).join(','), 'own ' + (hc ? hc.map(v => v.toFixed(2)).join('/') : '-'), 'near ' + near.toFixed(2) + (who >= 0 ? ' ' + P[who].role : ''), c ? `pump ${(c.pump || 0).toFixed(2)} thrT ${(c.thrT || 0).toFixed(2)} open ${ps.open ? 1 : 0} down ${c.down ? 1 : 0} sack ${ps.sack ? 1 : 0}` : ''].join(' ');
    (s.ring = s.ring || []).push(row);
    if (s.ring.length > 10) s.ring.shift();
    if (s.tail && s.tail.n-- > 0) s.tail.rows.push(row);
    const flying = !!a || ps.loose || b[2] < 0.42 || R.spiked || (d().G.state === 'live' && ps.t < 0.17 && !ps.thrown && !ps.handoff);  // the snap is a throw of its own; a spiked ball bounces away by design
    const jump = s.last && !flying && Math.hypot(b[0] - s.last[0], b[1] - s.last[1], b[2] - s.last[2]) > 0.8;
    s.last = b;
    if ((!flying && near > 0.42) || jump) {  // the ball is 0.3 from tip to middle: two hands on it sit about that far from its centre
      const key = (jump ? 'JUMP ' : 'FLOAT ') + k;
      groups[key] = (groups[key] || 0) + 1;
      (bad[key] = bad[key] || []).length < 4 && bad[key].push({ step: s.step, near: +near.toFixed(2), h: +b[2].toFixed(2), q: d().G.q, clock: Math.round(d().G.clock) });
      if ((film[key] = film[key] || []).length < 2 && !(s.tail && s.tail.n > 0)) {
        s.tail = { n: 8, rows: s.ring.slice() };
        film[key].push(s.tail.rows);
      }
    }
  }
  /* frames from..to of the started game, one row each: the ball, the carrier and his own two hands */
  function trace(from, to) {
    const rows = [], R = PG.r3d;
    while (st.step < to && !['over', 'menu'].includes(d().G.state)) {
      H.bot();
      d().step(1 / 60);
      d().render();
      st.step++;
      if (st.step < from) continue;
      const P = d().P, ps = d().ps || {}, c = ps.carrier, ci = P.indexOf(c), L = R.limbsOf(0), h = ci >= 0 ? R.holdOf(ci) : null;
      rows.push([st.step, d().G.state, ps.mode, +(ps.t || 0).toFixed(2), c ? c.role : '-', ps.handoff ? 'H' : '', ps.thrown ? 'T' : '', ps.air ? 'A' : '', L ? L.ball.map(v => +v.toFixed(2)).join(',') : '', h ? h.map(v => +v.toFixed(2)).join('/') : ''].join(' '));
    }
    return rows;
  }
  const report = () => Object.entries(groups).sort((x, y) => y[1] - x[1]);
  function run(games = 1, ql = 60) {
    const R = PG.r3d;
    let step = 0, last = null;
    for (let g = 0; g < games; g++) {
      Object.assign(PG.SET, { wx: 'clear', tod: 'day', snd: false, ql });
      PG.audio.deaf(true);
      window.H_WATCH = 1;
      PG.showMenu();
      q('#mE').click();
      q('#go').click();
      let n = 0;
      while (n++ < 200000 && !['over', 'menu'].includes(d().G.state)) {
        H.bot();
        d().step(1 / 60);
        d().render();
        step++;
        const P = d().P || [], ps = d().ps || {}, a = ps.air, L = R.limbsOf ? R.limbsOf(0) : null;
        if (!L) continue;
        const b = L.ball, k = what();
        if (!R.holdOf(0)) {
          last = null;
          continue;
        }
        let near = 9;
        for (let i = 0; i < P.length; i++) {
          const h = R.holdOf(i);
          if (h) near = Math.min(near, h[0], h[1]);
        }
        const flying = !!a || ps.loose || b[2] < 0.42;
        const jump = last && !flying && Math.hypot(b[0] - last[0], b[1] - last[1], b[2] - last[2]) > 0.8;
        last = b;
        if ((!flying && near > 0.42) || jump) {  // the ball is 0.3 from tip to middle: two hands on it sit about that far from its centre
          const key = (jump ? 'JUMP ' : 'FLOAT ') + k;
          groups[key] = (groups[key] || 0) + 1;
          (bad[key] = bad[key] || []).length < 4 && bad[key].push({ step, near: +near.toFixed(2), h: +b[2].toFixed(2), q: d().G.q, clock: Math.round(d().G.clock) });
        }
      }
    }
    const out = Object.entries(groups).sort((x, y) => y[1] - x[1]);
    return out;
  }
  return { start, more, trace, report, run, groups, bad, film, get st() { return st; } };
})();
