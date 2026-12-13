// Run in a fresh local game, with ?test enabled. Called by kickrules.py.
() => {
  const d = PG.dbg, $ = s => document.querySelector(s);
  let tests = 0;
  function check(ok, label) {
    if (!ok) throw Error(label);
    tests++;
  }
  function setup(poss, running = true) {
    d.auto(true);
    PG.startGame({a: 0, b: 3, ql: 900});
    d.auto(false);
    const g = d.G;
    Object.assign(g, {drive: null, called: null, dcalled: null, down: 2, poss, los: 50, fd: poss ? 46 : 54, bx: 26, togo: 4,
      clock: 61, runoff: running ? 13 : 0, q: 4, pendKO: null, score: [7, 14], paused: false});
    d.startCall();
    d.step(.01);
    return g;
  }
  for (const t of [0, 1]) {
    const g = setup(t);
    check($('#tmo').textContent.includes('1:14'), 'restored clock preview');
    $('.card').click();
    d.step(.02);
    check(g.state === 'pre' && !$('#lineTO').hidden, 'line timeout');
    $('#lineTO').click();
    check(g.state === 'call' && g.clock === 74 && g.runoff === 0, 'regroup');
    check(g.pc === 25 && g.to[0] === 2, '25 second reset');
    check(g.poss === t && g.los === 50 && g.down === 2, 'preserve possession');
    check(g.drive.plays === 0 && !g.called[t].length && !g.dcalled[1-t].length, 'cancel old call');
    $('.card').click();
    d.step(.01);
    check(g.drive.plays === 1 && g.called[t].length === 1, 'replacement play');
    $('#lineTO').click();
    check(g.to[0] === 2 && g.state === 'pre', 'no consecutive timeout');
  }
  const g = setup(0, false);
  check($('#lineTO').hidden, 'clock already stopped');
  g.pc = 10;
  d.step(.01);
  check(!$('#lineTO').hidden, 'delay warning');
  $('#lineTO').click();
  check(g.pc === 25 && g.clock === 61 && g.to[0] === 2, 'save play clock only');
  const h = setup(0);
  $('#tmo').click();
  check(h.pc === 25 && !h.adm && h.to[0] === 2 && !$('#tmo'), 'sheet timeout');
  const z = setup(0);
  z.to[0] = 0;
  $('.card').click();
  d.step(.02);
  check($('#lineTO').hidden, 'out of timeouts');
  const late = setup(0);
  $('.card').click();
  d.startCall();
  check(d.P.filter(p => p.team === 0).every(p => p.sy >= 44 && p.sy < 50), 'hurry-up alignment');
  late.q = 1;
  d.startCall();
  check(d.P.filter(p => p.team === 0).every(p => p.sy < 44), 'regular huddle');
  const warning = setup(0);
  warning.clock = 120.01;
  d.step(.03);
  check(warning.clock === 120 && !warning.runoff && $('#tmo').hidden, 'warning stops clock');
  check(warning.to[0] === 3, 'warning is free');
  const ot = setup(0);
  Object.assign(ot, {q: 5, ot: true, to: [2, 2]});
  d.step(.01);
  check($('#a0').dataset.to === '●●', 'OT timeout count');
  return tests + ' timeout checks passed';
}
