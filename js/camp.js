/* PocketFootball: training camp. Three short guided drills (passing, running, tackling), five plays each, scored
   with one to three stars. The engine runs them as scripted practice reps (PG.startGame with drill, side, script):
   this file holds the scripts, the scoring and the screens. */
(() => {
  'use strict';
  const PG = window.PG, { TEAMS, SET, load, save, scr, $ } = PG, esc = PG.esc, KEY = 'pg.camp.v1';
  const S = Object.assign({ best: {}, seen: false }, load(KEY, {}));
  const persist = () => save(KEY, S);
  const yds = n => `${n} yard${n === 1 ? '' : 's'}`;
  const gainTxt = g => g > 0 ? yds(g) : g === 0 ? 'no gain' : 'loss of ' + -g;
  const count = (r, f) => r.filter(f).length, sum = (r, f) => r.reduce((t, x) => t + f(x), 0);
  const starsHtml = n => `<i class="stars" role="img" aria-label="${n} of 3 stars"><u>${'★'.repeat(n)}</u>${'☆'.repeat(3 - n)}</i>`;

  /* script: one entry per rep. p is the offensive play, say is the coaching card shown before the snap, h its heading.
     dcall: the defense for every rep (left out, the computer picks as it would in a game).
     marks: the score needed for one, two and three stars. rep(): [went well, what to print] for one rep.
     The marks were set from test players (tools/harness.js, H.camp): a player who never touches the screen is run by
     the computer and lands around one star, one who plays the drill as taught lands on two or three. */
  const DRILLS = [
    { id: 'pass', name: 'Passing', side: 'off', dcall: 'Cover 3', what: 'Find the open receiver and get him the ball.',
      how: ['Tap Snap. Each receiver has a letter over his head.', 'Hold a letter, or its button: the green bar fills with power. Let go to throw.', 'The farther the throw, the longer the hold: a tap for a short one, most of the ring for a deep ball.', 'After the catch you are the receiver: drag to run.'],
      script: [{ p: 'Slants', say: 'Quick throws. As a receiver cuts inside, a short hold on his letter: the green comes early on a short throw.' }, { p: 'Curl Flat', say: 'The outside receivers stop and turn back to you. Throw when one turns.' },
        { p: 'Stick', say: 'Three short routes. Pick the receiver with no defender close to him.' }, { p: 'Smash', say: 'A corner route goes deep behind a short one. Hold longer for the corner, a tap for the short one.' },
        { p: 'Four Verticals', say: 'Everybody goes deep. Hold most of the ring and let go in the green: a deep ball over the top.' }],
      marks: [2, 3, 4], markTxt: n => `${n} completions`, score: r => count(r, x => x.caught),
      total: r => `${count(r, x => x.caught)} of ${r.length} complete · ${yds(sum(r, x => x.caught ? x.gain : 0))}`, chip: (r, n) => `Complete ${count(r, x => x.caught)} / ${n}`,
      rep: x => x.caught ? [true, (x.td ? 'Touchdown · ' : 'Complete · ') + gainTxt(x.gain)] : [false, x.big.replace(/!$/, '')] },
    { id: 'run', name: 'Running', side: 'off', what: 'Take the handoff and gain all the ground you can.',
      how: ['Tap Snap. The handoff is automatic, then you are the runner.', 'Drag to steer and hold Sprint once you are in the open.', 'Juke or Spin slips a tackler. Power runs through one in front of you.', 'Hurdle jumps a defender who dives at your legs.'],
      script: [{ p: 'Inside Zone', say: 'Straight ahead. Find the gap between your blockers and hit it.' }, { p: 'Off Tackle', say: 'Run just outside your tackle. Juke when a defender squares up to you.' },
        { p: 'Toss Sweep', say: 'A pitch to the outside. Get around the corner, then turn upfield and Sprint.' }, { p: 'Counter', say: 'Start one way, then cut back behind your blockers. Power runs through a tackler.' },
        { p: 'HB Draw', say: 'It looks like a pass at first. Take the late handoff and run up the middle.' }],
      marks: [20, 45, 75], markTxt: n => `${n} yards`, score: r => sum(r, x => x.gain), total: r => `${yds(sum(r, x => x.gain))} on ${r.length} carries`, chip: r => `Yards ${sum(r, x => x.gain)}`,
      rep: x => [x.gain >= 4, (x.td ? 'Touchdown · ' : '') + gainTxt(x.gain)] },
    { id: 'tackle', name: 'Tackling', side: 'def', dcall: 'Cover 3', what: 'Get to the ball carrier and bring him down.',
      how: ['You start as the middle linebacker, the player with the ring.', 'Drag to chase the ball. Tap Dive when you are a step or two away.', 'Switch jumps to your defender nearest the ball.', 'Hit is a harder lunge and Strip goes for the ball. Both miss more often.'],
      script: [{ p: 'Inside Zone', h: 'Run up the middle', say: 'Drag toward the runner and tap Dive when you are a step or two away.' }, { p: 'Toss Sweep', h: 'Run to the outside', say: 'He is going wide. Cut him off instead of chasing from behind.' },
        { p: 'Off Tackle', h: 'Switch', say: 'If the play runs away from you, tap Switch to take the defender nearest the ball.' }, { p: 'Counter', h: 'Hit', say: 'Try Hit: a short, hard lunge that can knock the ball loose. Miss and you are on the ground.' },
        { p: 'HB Draw', h: 'Strip', say: 'Try Strip: a swipe at the ball. A weaker tackle, a better chance of a fumble.' }],
      marks: [2, 3, 4], markTxt: n => `In on ${n} tackles`, score: r => count(r, x => x.tkl), total: r => `In on ${count(r, x => x.tkl)} of ${r.length} tackles · ${yds(sum(r, x => x.gain))} allowed`,
      chip: (r, n) => `Tackles ${count(r, x => x.tkl)} / ${n}`,
      rep: x => [x.tkl > 0, (x.tkl === 2 ? 'Your tackle' : x.tkl === 1 ? 'In on the tackle' : x.takeaway ? 'Takeaway' : x.td ? 'Touchdown' : 'A teammate got there first') + ' · ' + gainTxt(x.gain)] }
  ];
  /* the score against the three marks: a bar that fills to the score with a tick at each star's mark */
  const marksBar = (d, score) => {
    const top = Math.max(d.marks[2], score, 1) * 1.08, pc = v => Math.max(0, Math.min(100, v / top * 100)).toFixed(1);
    return `<div class="mkb" role="img" aria-label="${d.markTxt(Math.max(0, score))}"><div class="mkt"><i style="width:${pc(score)}%"></i>${d.marks.map(m => `<u class="${score >= m ? 'on' : ''}" style="left:${pc(m)}%"></u>`).join('')}</div><div class="mkl">${d.marks.map((m, i) => `<span class="${score >= m ? 'on' : ''}" style="left:${pc(m)}%">${m}</span>`).join('')}</div></div>`;
  };
  const DRILL_ICON = {
    pass: '<ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5"/>',
    run: '<path d="M4 12h12M11 6l6 6-6 6"/>',
    tackle: '<path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z"/>'
  };
  const dIcon = d => `<i class="dic"><svg viewBox="0 0 24 24" aria-hidden="true">${DRILL_ICON[d.id]}</svg></i>`;
  const starsFor = (d, score) => count(d.marks, m => score >= m);
  const bestStars = d => S.best[d.id] ? S.best[d.id].stars : 0;
  const totalStars = () => sum(DRILLS, bestStars);

  function open() {
    PG.toMenu();
    const n = totalStars();
    scr.innerHTML = `<div class="menu read fill campm"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Training camp</h1>
  <p class="tag">Three short drills, five plays each. Earn up to three stars in every one.</p>
  <div class="cmt" role="img" aria-label="${n} of 9 stars"><div>${DRILLS.map(d=>`<span>${[0,1,2].map(i=>`<u class="${i<bestStars(d)?'on':''}"></u>`).join('')}</span>`).join('')}</div><b>${n}<small> / 9</small></b></div>
  ${PG.hero ? PG.hero(TEAMS[SET.me || 0], false, 12, null, '') : ''}
  ${DRILLS.map(d=>`<button class="mode cmd" data-d="${d.id}">${dIcon(d)}<b>${d.name}</b><span>${PG.nb(S.best[d.id]?S.best[d.id].text:d.what)}</span>${starsHtml(bestStars(d))}${marksBar(d, S.best[d.id] ? S.best[d.id].score : 0)}</button>`).join('')}
  <button class="mode cmd prc" id="cpr"><i class="dic"><svg viewBox="0 0 24 24" aria-hidden="true">${PRAC_ICON}</svg></i><b>Free practice</b><span>Any play against the coverage you pick, as often as you like.</span></button>
  ${S.last ? `<button class="btn2" id="lastSnap">Repeat last game situation · ${esc(S.last.play)}</button>` : ''}
  <button class="btn2" id="fieldGoals">Field goals · five swipe kicks</button>
  ${PG.playbook ? `<button class="mode cmd prc" id="cpb"><i class="dic"><svg viewBox="0 0 24 24" aria-hidden="true">${BOOK_ICON}</svg></i><b>Your plays</b><span>${PG.playbook.calls().length ? `${PG.playbook.calls().length} drawn · call them under Mine` : 'Draw your own routes and keep a playbook.'}</span></button>` : ''}
  <p class="note">${n===9?'Nine stars out of nine. You are ready for anything.':n?`${n} of 9 stars so far.`:'Nothing here counts against you. Repeat a drill as often as you like.'}</p></div>`;
    $('#bk').onclick = PG.showMenu;
    for (const b of scr.querySelectorAll('[data-d]')) b.onclick = () => card(DRILLS.find(d => d.id === b.dataset.d));
    $('#cpr').onclick = () => pracSetup();
    if ($('#lastSnap')) $('#lastSnap').onclick = () => pracStart(S.last);
    $('#fieldGoals').onclick = () => pracStart({ side: 'off', play: 'Field Goal', spot: 69, down: 4, togo: 4 });
    if ($('#cpb')) $('#cpb').onclick = () => PG.playbook.open();
  }

  /* ---------- free practice (2.37) ----------
     Your side and the other side's call are picked here; every rep then starts from the spot, down and distance picked,
     and you call any play from the usual call sheet. No clock, no score, as many reps as you like: pause and End
     practice to see how they went. S.prac keeps the last setup. */
  const BOOK_ICON = '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M8.5 14.5l2.5-3 2 2 3-4"/>';
  const PRAC_ICON = '<path d="M4 20V5M4 5h10l-2 3.5 2 3.5H4"/><circle cx="18" cy="17" r="2.5"/>';
  const COVS = ['Cover 2', 'Cover 3', 'Cover 1 Man', 'Cover 4', 'Tampa 2', 'Cover 6', 'Cover 2 Man', 'Man Blitz', 'Zone Blitz', 'Fire Zone'];
  const OTYPES = [['run', 'Runs'], ['short', 'Short passes'], ['deep', 'Deep passes']];
  const SPOTS = [[25, 'Own 25'], [50, 'Midfield'], [80, 'Red zone'], [95, 'Goal line']];
  const situations = [
    { label: '3rd & 4', spot: 50, down: 3, togo: 4 },
    { label: '4th & 1', spot: 80, down: 4, togo: 1 },
    { label: 'Goal from the 5', spot: 95, down: 3, togo: 5 }
  ];
  function pracSetup() {
    const p = S.prac = Object.assign({ side: 'off', dcall: '', otype: '', spot: 25, down: 1, togo: 10 }, S.prac || {});
    const seg = (id, list, on) => `<div class="seg wrap" id="${id}">${list.map(([v, l]) => `<button data-v="${v}" class="${String(v) === String(on) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Training camp</button><h1 class="sm">Free practice</h1>
  <h2>You play</h2>${seg('pside', [['off', 'Offense'], ['def', 'Defense']], p.side)}
  ${p.side === 'off' ? `<h2>Their coverage</h2>${seg('pcov', [['', 'Mix']].concat(COVS.map(c => [c, c])), p.dcall)}` : `<h2>Their offense runs</h2>${seg('poty', [['', 'Mix']].concat(OTYPES), p.otype)}`}
  <h2>Quick situations</h2>${seg('psituation', situations.map((s, i) => [i, s.label]), situations.findIndex(s => s.spot === p.spot && s.down === p.down && s.togo === p.togo))}
  <h2>Ball on</h2>${seg('pspot', SPOTS, p.spot)}
  <h2>Down</h2>${seg('pdown', [[1,'1st'],[2,'2nd'],[3,'3rd'],[4,'4th']], p.down)}
  <h2>Yards to go</h2>${seg('ptogo', [1,2,4,5,7,10,15].map(n => [n,n]), p.togo)}
  <p class="note">The gold line marks the target. On third and fourth down, convert on offense or force a stop on defense. Pause to end practice.</p>
  <button class="go dock" id="go">Start practice</button></div>`;
    const pickIn = (id, k, num) => scr.querySelectorAll(`#${id} button`).forEach(b => (b.onclick = () => {
      p[k] = num ? +b.dataset.v : b.dataset.v;
      persist();
      PG.snd('tick');
      PG.keepScroll ? PG.keepScroll(pracSetup) : pracSetup();
    }));
    scr.querySelectorAll('#psituation button').forEach(b => b.onclick = () => {
      const { spot, down, togo } = situations[+b.dataset.v];
      Object.assign(p, { spot, down, togo });
      persist();
      PG.snd('tick');
      PG.keepScroll(pracSetup);
    });
    pickIn('pside', 'side');
    pickIn('pcov', 'dcall');
    pickIn('poty', 'otype');
    pickIn('pspot', 'spot', true);
    pickIn('pdown', 'down', true);
    pickIn('ptogo', 'togo', true);
    $('#bk').onclick = open;
    $('#go').onclick = () => pracStart(p);
  }

  function pracStart(p) {
    persist();
    const me = p.a ?? (SET.me || 0), kicking = p.play === 'Field Goal';
    let reps = [], lastCount = -1, summary;
    PG.snd('whistle');
    PG.startGame({ a: me, b: p.b ?? ((me + 3) % TEAMS.length), mode: 'camp', diff: p.diff ?? PG.lvlOf(SET), drill: kicking ? 5 : 999, side: p.side, title: kicking ? Math.round(117 - p.spot) + '-yard field goal' : 'Free practice', env: p.env || { time: SET.tod || 'day', weather: SET.wx || 'clear' },
      prac: { ...p },
      line: (my, dr) => {
        if (!dr) return '';
        reps = dr.reps;
        // The HUD asks every frame. Reps are appended only when a play finishes.
        if (lastCount !== reps.length) {
          lastCount = reps.length;
          summary = pracLine(p, reps);
        }
        return summary;
      }, onEnd: r => pracDone(p, r.drill.reps), onQuit: () => pracDone(p, reps) });
  }

  function wonRep(p, x) {
    if (x.kick) return x.kick === 'Good';
    const converted = x.td || x.big === 'First down';
    if (p.down >= 3) return p.side === 'off' ? converted : !converted;
    if (p.side === 'off') return !x.takeaway && (converted || x.gain >= 4 || x.caught);
    return x.takeaway || (!converted && x.gain <= 3);
  }

  /* how the reps went, in a line: completions and yards on offense, stops on defense */
  function pracLine(p, reps) {
    if (p.play === 'Field Goal') return `${Math.round(117 - p.spot)} yards · ${count(reps, x => x.kick === 'Good')}/${reps.length} made${reps.length ? ' · ' + reps[reps.length - 1].kick : ''}`;
    if (!reps.length) return 'Rep 1';
    if (p.down >= 3 && !reps.some(x => x.kick)) {
      const made = count(reps, x => wonRep(p, x));
      return `${made}/${reps.length} ${p.side === 'off' ? 'converted' : 'stopped'} · ${(sum(reps, x => x.gain) / reps.length).toFixed(1)} a play`;
    }
    if (p.side === 'off') {
      const pass = reps.filter(x => x.caught || /Incomplete|Interception|Sack/.test(x.big || ''));
      return `${yds(Math.round(sum(reps, x => x.gain)))} · ${(sum(reps, x => x.gain) / reps.length).toFixed(1)} a play${pass.length ? ` · ${count(pass, x => x.caught)}/${pass.length} passes` : ''}`;
    }
    const st = count(reps, x => wonRep(p, x));
    return `${st} stop${st === 1 ? '' : 's'} in ${reps.length} · ${(sum(reps, x => x.gain) / reps.length).toFixed(1)} a play`;
  }

  function pracDone(p, reps) {
    PG.toMenu();
    const good = x => wonRep(p, x);
    const res = x => x.kick || (x.big === 'First down' ? 'First down · ' : x.td ? 'Touchdown · ' : x.takeaway ? 'Takeaway · ' : x.big && !/!$/.test(x.big) ? '' : x.big ? x.big.replace(/!$/, '') + ' · ' : '') + gainTxt(Math.round(x.gain));
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>Free practice</b><span>${reps.length ? `${reps.length} rep${reps.length === 1 ? '' : 's'} · ${pracLine(p, reps)}` : 'No reps run'}</span></div>
  ${reps.length ? `<div class="pbar" role="img" aria-label="${count(reps, good)} of ${reps.length} reps went your way">${reps.map(x => `<i class="${good(x) ? 'ok' : ''}"></i>`).join('')}</div>
  <ol class="rps">${reps.slice(-12).map((x, i, a) => `<li class="${good(x) ? 'ok' : 'no'}"><i>${reps.length - a.length + i + 1}</i><span>${esc(x.play)}</span><b>${res(x)}</b></li>`).join('')}</ol>` : ''}
  <button class="go" id="ag">Practice again</button><div class="row2"><button class="btn2" id="ch">Change setup</button><button class="btn2" id="cm">Camp</button></div></div>`;
    $('#ag').onclick = () => pracStart(p);
    $('#ch').onclick = pracSetup;
    $('#cm').onclick = open;
  }

  /* what the drill asks for, before it starts */
  function card(d) {
    const b = S.best[d.id];
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Training camp</button><h1 class="sm">${d.name}</h1><p class="tag">${d.what}</p>
  <h2>How</h2><ol class="stp">${d.how.map((t,i)=>`<li><i>${i+1}</i><span>${t}</span></li>`).join('')}</ol>
  <h2>Stars</h2><div class="mk3">${d.marks.map((m,i)=>`<div class="${b&&b.stars>i?'on':''}">${starsHtml(i+1)}<b>${d.markTxt(m)}</b></div>`).join('')}</div>
  ${b?`<p class="note">Your best: ${b.text}.</p>`:''}<button class="go" id="go">Start drill</button></div>`;
    $('#bk').onclick = open;
    $('#go').onclick = () => start(d);
  }

  function start(d) {
    S.seen = true;
    persist();
    const me = SET.me || 0;
    PG.snd('whistle');
    PG.startGame({ a: me, b: (me + 3) % TEAMS.length, mode: 'camp', diff: 0, drill: d.script.length, side: d.side, script: d.script, dcall: d.dcall, title: d.name + ' drill', env: { time: 'day', weather: 'clear' },
      line: (my, dr) => dr ? d.chip(dr.reps, dr.n) : '', onEnd: r => done(d, r.drill.reps), onQuit: open });
  }

  function done(d, reps) {
    const score = d.score(reps), stars = starsFor(d, score), text = d.total(reps), was = S.best[d.id], best = !was || score > was.score, nextMark = d.marks[stars], nx = DRILLS[DRILLS.indexOf(d) + 1];
    if (best) S.best[d.id] = { score, stars, text };
    persist();
    if (PG.milestones && DRILLS.every(x => bestStars(x) > 0)) PG.milestones.earn('camp');
    if (stars) PG.snd(stars === 3 ? 'fanfare' : 'chime');
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>${d.name} drill</b><span>${text}</span></div>
  <div class="campst big">${starsHtml(stars)}${marksBar(d, score)}<span>${stars===3?'Three stars. Nothing left to prove here.':stars?`${d.markTxt(nextMark)} for the next star.`:`${d.markTxt(nextMark)} earns the first star.`}${best&&was?' A new best.':''}</span></div>
  <ol class="rps">${reps.map((x,i)=>{const[ok,t]=d.rep(x);return`<li class="${ok?'ok':'no'}"><i>${i+1}</i><span>${x.play}</span><b>${t}</b></li>`}).join('')}</ol>
  <button class="go" id="nx">${nx?'Next: '+nx.name:'Back to camp'}</button><div class="row2"><button class="btn2" id="ag">Try again</button><button class="btn2" id="cm">${nx?'Camp':'Menu'}</button></div></div>`;
    $('#nx').onclick = () => nx ? start(nx) : open();
    $('#ag').onclick = () => start(d);
    $('#cm').onclick = () => {
      if (nx) return open();
      PG.toMenu();
      PG.showMenu();
    };
  }

  PG.camp = {
    open, remember(situation) { S.last = situation; persist(); }, start: id => start(DRILLS.find(d => d.id === id)), practice: pracSetup,
    /* true until the player has answered the first-launch offer or opened the camp */
    fresh: () => !S.seen,
    seen() {
      if (S.seen) return;
      S.seen = true;
      persist();
    },
    summary() {
      const n = totalStars();
      return n ? `Three short drills · ${n} of 9 stars` : 'Passing, running and tackling';
    },
    /* test hooks */
    DRILLS,
    get data() {
      return S;
    }
  };
})();
