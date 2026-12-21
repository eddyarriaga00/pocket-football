/* src/game/07-play-calling-and-clock.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- play calling ----------
     The computer's play caller, and your coach in a career. First the situation (kneel it out when ahead late, fourth
     down, how likely a run is at this down and distance, the two-minute drill), then one play from that bucket,
     weighted by the team's offense (SCHEME: formations it likes, play action, trick plays), the field (short-field
     plays near the goal line) and what this side has already called this game: the last call is all but ruled out,
     anything from the last four is unlikely, and every play gets less likely each time it is used. R is the dice:
     the seeded rnd for the computer, Math.random for a suggestion, so suggesting a play never moves a seeded run. */
  const schemeOf = t => SCHEME[G.tm[t]] || SCHEME[SCHEME.length - 1];

  /* one play of a category for side t. o.star: the career player's role (his coach leans on him); o.who: only runs by
     that role; o.back: only passes with a route for the back; o.not: plays to leave out; o.f: a formation to stay away from */
  function eligibleOff(t, cat, o = {}) {
    const toGoal = t === 0 ? 100 - G.los : G.los;
    let list = OFF.filter(p => p.cat === cat && !p.quick && (!p.short || G.togo <= 2) && (p.rz !== 2 || toGoal <= 25) && !(o.not && o.not.includes(p)));
    if (o.who) {
      const w = list.filter(p => p.run && p.run.who === o.who);
      if (w.length) list = w;
    }
    if (o.back) {
      const w = list.filter(p => p.r && p.r.RB);
      if (w.length) list = w;
    }
    return list;
  }

  function callHistory(t) {
    const names = G.called?.[t] || [], history = new Map();
    for (let i = 0; i < names.length; i++) {
      const name = names[i], entry = history.get(name);
      if (entry) {
        entry.used++;
        entry.ago = names.length - i;
      } else history.set(name, { used: 1, ago: names.length - i });
    }
    return history;
  }

  function offWeights(list, t, cat, o, history = callHistory(t)) {
    const toGoal = t === 0 ? 100 - G.los : G.los, S = schemeOf(t), star = o.star;
    return list.map(p => {
      let w = S.f[p.f] ?? 1;
      if (p.pa) w *= S.pa || 1;
      if (p.gadget) w *= 0.3 * (S.gadget || 1) * (star === 'X' && p.run.who === 'X' ? 3 : 1);
      if (toGoal <= 20) w *= p.rz ? 1.8 : cat === 'deep' ? 0.5 : 1;
      if (star === 'X') w *= (p.r && p.r.X) || (p.run && p.run.who === 'X') ? 1.4 : 0.6;
      if (o.f && p.f === o.f) w *= 0.25;
      const entry = history.get(p.n), ago = entry?.ago ?? 99;
      w *= ago === 1 ? 0.03 : ago <= 4 ? 0.15 : ago <= 10 ? 0.5 : 1;
      w /= 1 + (entry?.used || 0) * 0.5;
      return w;
    });
  }

  function pickOff(t, cat, R, o = {}) {
    const list = eligibleOff(t, cat, o);
    if (!list.length) return null;
    const ws = offWeights(list, t, cat, o);
    let tot = 0;
    for (const w of ws) tot += w;
    let x = R() * tot;
    for (let i = 0; i < list.length; i++) if ((x -= ws[i]) <= 0) return list[i];
    return list[list.length - 1];
  }

  /* the situation, without dice: a kick or kneel the moment demands (fixed), the chance of a run (pr), of an option
     (rpoQ) and of a deep pass when it is a pass (deep) */
  function callPlan(t) {
    const toGoal = t === 0 ? 100 - G.los : G.los, ld = G.score[t] - G.score[1 - t], S = schemeOf(t), c = { fixed: null };
    /* the fair catch kick (3.31): only with the half about to end, in range, and when three points are worth having */
    if (fckNow() && G.fck === t && (G.q === 2 || G.q >= 4) && G.clock <= 5 && toGoal + 10 <= 60 && (G.q === 2 || ld >= -3)) c.fixed = OFF.find(p => p.n === 'Field Goal');
    else if (G.q === 4 && ld > 0 && G.down <= 3 && G.clock <= Math.max(0, 4 - G.down - G.to[1 - t]) * 40 && !(toGoal >= 99 && ld <= 2)) c.fixed = OFF.find(p => p.quick === 'kneel');  // ahead late: run it out (not from its own 1 with two points or less in hand: that kneel is a safety, 3.04)
    else if (G.down === 4 && !(G.go4 && t === 0)) {
      const desp = G.q >= 4 && ld < 0 && G.clock < 100, inRange = toGoal + 17 <= (desp ? 60 : 55);  // 2.68: the range kickers have now (it was 52 either way)
      /* the modern fourth-down chart: go on 4th and 1 from your own 35 on (inside field goal range too), on 4th and 2
         or 3 between your own 45 and the edge of range (a punt gains little there and a kick is long), and on 4th and
         goal from the 2; two scores down in the second half, on 4th and 4 or less past your own 40. Ahead in the last
         five minutes, or with the half about to end, it is the kick. */
      const safe = (G.q >= 4 && ld > 0 && G.clock < 300) || ((G.q === 2 || G.q >= 4) && G.clock < 30);
      const go = !safe && ((G.togo <= 1.5 && toGoal <= 65) || (G.togo <= 3.5 && toGoal > 35 && toGoal <= 55) || (G.togo <= 2.5 && toGoal <= 2.5) ||
        (G.q >= 3 && ld <= -9 && G.togo <= 4.5 && toGoal <= 60));
      if (desp) {
        if (inRange && ld >= -3) c.fixed = OFF.find(p => p.n === 'Field Goal');
      } else if (!go) c.fixed = OFF.find(p => p.n === (inRange ? 'Field Goal' : 'Punt'));
    }
    /* how often he runs: about even on first down, a little under on second and long, mostly runs on short yardage,
       seldom on third and long. (It was 30% on first and ten: teams ran on 28% of their snaps, well under the pro
       game's two in five.) PG_RUN scales it, for measuring. */
    let pr = (G.down === 1 ? (G.togo > 7 ? 0.57 : 0.64) : G.togo > 7 ? 0.41 : G.togo < 3 ? 0.78 : 0.57) * (window.PG_RUN || 1);
    if (G.down >= 3 && G.togo > 4) pr = 0.12;
    pr = clamp(pr * (1 + (S.run || 0) * 2), 0.03, 0.85);  // a running team runs a little more
    const two = G.clock < 100 && (G.q === 2 || (G.q >= 4 && ld < 0));  // the two-minute drill: throw, and look deep
    if (two) pr = Math.min(pr, 0.15);
    // career: the coach leans on the user's position so they stay involved
    const star = G.lock && t === 0 && !AUTO ? G.lock : null;
    c.star = star;
    c.rpoQ = (star === 'QB' || star === 'X') && G.togo >= 3 && G.togo <= 10 ? 0.12 : 0;  // your coach likes an option now and then (never for a computer-only game)
    if (star === 'RB') pr = Math.max(pr, G.down >= 3 && G.togo > 6 ? 0.3 : 0.5);  // measured: at 0.6 a back's team scored too little to win
    else if (star === 'X') pr *= G.drill ? 0 : 0.5;
    else if (star === 'QB') pr *= 0.7;  // your coach still lets his quarterback throw
    const foe = G.lock && t === 1 && !AUTO ? G.lock : null;  // and the opponent tests a defender
    if (foe === 'MLB') pr = Math.min(0.75, pr + 0.15);
    else if (foe === 'CB1') pr *= 0.75;
    c.pr = pr;
    c.deep = clamp((G.togo > 8 ? 0.5 : 0.3) + (S.deep || 0) + (two && toGoal > 30 ? 0.15 : 0), 0.1, 0.75);
    return c;
  }

  function callOff(t, R) {
    const c = callPlan(t);
    if (c.fixed) {
      /* now and then a coach fakes it (2.17): fourth and three or less, about one kick in thirty, the way NFL coaches
         pick their spots. Math.random, and never in the simulations or the seeded test game, so those play as they did */
      const k = c.fixed.n, fk = k === 'Punt' ? 'Fake Punt' : k === 'Field Goal' ? (Math.random() < 0.5 ? 'Fake Field Goal' : 'Fake FG Keep') : null;
      if (fk && !AUTO && !QUIET && !window.PG_TEST && G.down === 4 && G.togo <= 3 && Math.random() < 0.035) return OFF.find(p => p.n === fk) || c.fixed;
      return c.fixed;
    }
    if (c.rpoQ && R() < c.rpoQ) return pickOff(t, 'rpo', R, { star: c.star });
    if (R() < c.pr) return pickOff(t, 'run', R, { star: c.star, who: c.star === 'RB' ? 'RB' : null });
    return pickOff(t, R() < c.deep ? 'deep' : 'short', R, { star: c.star, back: c.star === 'RB' });
  }

  /* The coach's ranking for the call sheet: every play he might call here, ordered by how likely the play caller above
     is to call it (the same plan and weights, as chances instead of dice), shaken a little with Math.random so the same
     down and distance does not always put the same three on top. A kick or kneel the moment demands goes first. */
  function rankOff(t) {
    const c = callPlan(t), r = Math.max(c.rpoQ, 0.06), odds = [], by = {}, history = callHistory(t);
    const q = { rpo: r, run: (1 - r) * c.pr, deep: (1 - r) * (1 - c.pr) * c.deep, short: (1 - r) * (1 - c.pr) * (1 - c.deep) };
    for (const cat in q) {
      const o = { star: c.star, who: cat === 'run' && c.star === 'RB' ? 'RB' : null, back: cat !== 'run' && c.star === 'RB' }, list = eligibleOff(t, cat, o), ws = offWeights(list, t, cat, o, history);
      const tot = ws.reduce((a, b) => a + b, 0) || 1;
      by[cat] = list.map((p, i) => [p, q[cat] * ws[i] / tot * (0.7 + 0.6 * Math.random())]).sort((a, b) => b[1] - a[1]);
      odds.push(...by[cat]);
    }
    /* His top three share out between the kinds of play by how likely each kind is (the way seats are shared out by
       votes): third and one gets two runs and a pass, first and ten a run, a short pass and a shot. Ranked by single
       plays instead, the kind with the fewest plays in the book would always fill the top. */
    const top = [], took = { rpo: 0, run: 0, deep: 0, short: 0 };
    for (let k = 0; k < 3; k++) {
      let bc = null, bv = 0;
      for (const cat in q) if (by[cat].length > took[cat] && q[cat] / (1 + took[cat]) > bv) {
        bv = q[cat] / (1 + took[cat]);
        bc = cat;
      }
      if (!bc) break;
      top.push(by[bc][took[bc]++][0]);
    }
    const ranked = [...top, ...odds.sort((a, b) => b[1] - a[1]).map(e => e[0]).filter(p => !top.includes(p))];
    return c.fixed ? [c.fixed, ...ranked] : ranked;
  }

  /* the same for the defense: the calls that fit the down and distance first, then the rest by how often they are called */
  function rankDef() {
    const pool = G.togo <= 1.5 || G.los <= 3 ? ['Goal Line'] : G.down >= 3 ? (G.togo >= 12 ? ['Prevent', 'Cover 4'] : G.togo >= 7 ? ['Cover 4', 'Cover 6', 'Tampa 2', 'Fire Zone'] : ['Cover 1 Man', 'Cover 2 Man', 'Man Blitz', 'Overload'])
      : G.togo >= 10 && G.down === 2 ? ['Cover 3', 'Cover 6', 'Zone Blitz'] : ['Cover 2', 'Cover 3', 'Tampa 2', 'Cover 1 Man', 'Fire Zone'];
    const last = G.dcalled && G.dcalled[0][G.dcalled[0].length - 1], fresh = pool.filter(n => n !== last).sort(() => Math.random() - 0.5);
    const names = [...fresh, ...pool, ...DBASE.map(d => d[0]), ...DEF.map(d => d.n)];
    return [...new Set(names)].map(DEFN);
  }

  /* the computer's call; half its plays are run to the other side (the formation and every route mirrored) */
  function cpuOff(t) {
    const op = callOff(t, rnd);
    G.flipNext = op.cat !== 'special' && !G.drill && rnd() < 0.5;
    return op;
  }

  const DEFN = n => DEF.find(d => d.n === n);
  const drillStep = () => G.drill.script[(G.drill.n - G.drill.left) % G.drill.script.length];

  /* The computer's coverage: goal line when a yard or the goal is at stake, deep shells on long yardage, otherwise one
     of the base calls, weighted (the all-out pressure less often) and steering away from what it called last time. */
  const DBASE = [['Cover 2', 1], ['Cover 3', 1.2], ['Cover 1 Man', 1], ['Man Blitz', 0.6], ['Zone Blitz', 0.8], ['Tampa 2', 0.8], ['Cover 6', 0.8], ['Cover 2 Man', 0.8], ['Fire Zone', 0.7], ['Overload', 0.45]];

  function cpuDef() {
    const toGoal = G.poss === 0 ? 100 - G.los : G.los;
    if ((G.togo <= 1.5 || toGoal <= 3) && rnd() < 0.55) return DEFN('Goal Line');
    if (G.togo > 12 && rnd() < 0.35) return DEFN('Prevent');
    if (G.togo > 10.5 && rnd() < 0.3) return DEFN('Cover 4');
    if (G.drill) return DEF[Math.floor(rnd(5))];  // training camp: the five base calls its star marks were set against
    const hist = (G.dcalled && G.dcalled[1 - G.poss]) || [], recent = hist.slice(-2), lean = adaptOn() ? readYou() : 0;
    const ws = DBASE.map(([n, w]) => w * (recent.includes(n) ? 0.25 : 1) * leanW(n, lean)), tot = ws.reduce((a, b) => a + b, 0);
    let x = rnd(tot);
    for (let i = 0; i < DBASE.length; i++) if ((x -= ws[i]) <= 0) return DEFN(DBASE[i][0]);
    return DEFN('Cover 2');
  }

  /* The coach across the field adapts (2.64, the owner, from the Madden list: "computer coaches that adapt during a
     game"). Against your offense he keeps a book on you from the calls you have already made (never the one you just
     picked): lean the run way and he calls the single-high and pressure looks that put eight men near the line; lean
     the pass way and he plays two deep and drops more men; and a play you keep coming back to (three of your last
     eight, in any formation) he keys on: the next time you call it his men read it a beat sooner, and on a run his
     linebackers come downhill at the snap. A mixed game plan is left alone.
     Played games against you only: not in simulations, training camp, the tutorial, head to head or the tests
     (PG.dbg.adaptOn). */
  let dbgAdapt = false;
  /* a play's concept, whatever the formation or side: the playbook names its many versions "Gun Inside Zone Right",
     "Bunch Inside Zone Left" and so on, and a coach keys on the concept */
  const conceptOf = n => String(n).replace(/^(Ace|Gun|I|Trips|Empty|Pistol|Bunch|Jumbo|Slot) /, '').replace(/ (Right|Left)$/, '');
  const adaptOn = () => !AUTO && !QUIET && !G.drill && !G.tut && !G.net && G.poss === 0 && (!window.PG_TEST || dbgAdapt);
  const RUNSTOP = ['Cover 3', 'Cover 1 Man', 'Fire Zone', 'Zone Blitz', 'Overload', 'Man Blitz'], PASSD = ['Cover 2', 'Tampa 2', 'Cover 6', 'Cover 2 Man'];
  const leanW = (n, l) => (!l ? 1 : l > 0 ? (RUNSTOP.includes(n) ? 1 + 1.3 * l : 1 - 0.6 * l) : PASSD.includes(n) ? 1 - 1.3 * l : 1 + 0.6 * l);
  function readYou() {
    const L = ((G.called && G.called[0]) || []).slice(-10);
    let lean = 0, key = null;
    if (L.length >= 4) {
      const cat = n => (OFF.find(p => p.n === n) || {}).cat, runs = L.filter(n => cat(n) === 'run').length + L.filter(n => cat(n) === 'rpo').length * 0.5;
      lean = clamp((runs / L.length - 0.5) / 0.3, -1, 1);
      const all = (G.called[0] || []).filter(n => cat(n) === 'run').length, ypc = all >= 4 ? G.stats[0].rush / all : 0;
      if (lean > 0 && ypc >= 5) lean = Math.min(1, lean + 0.25);  // and it is working: all the more reason
      const last8 = L.slice(-8).map(conceptOf), cnt = {};
      for (const n of last8) cnt[n] = (cnt[n] || 0) + 1;
      for (const n in cnt) if (cnt[n] >= 3 && (!key || cnt[n] > cnt[key])) key = n;
    }
    const was = G.book || {}, look = lean >= 0.6 ? 'run' : lean <= -0.6 ? 'pass' : null;
    if (key && key !== was.key) G.bookNote = `They are keying on ${key}`;
    else if (look && look !== was.look) G.bookNote = look === 'run' ? 'They are loading the box' : 'They are playing two deep';
    G.book = { key, look };
    return lean;
  }

  /* ---------- touchdown celebrations ----------
     The scorer's celebration (render3d.js draws them) is picked here, by Math.random so seeded runs are not touched.
     A career player who has chosen his own always does that one. About one in three, the whole side joins in on the
     same beat. */
  const CELEBS = ['Jump', 'Spike', 'Strut', 'Kneel', 'Roar', 'Bow', 'Shuffle', 'Salute', 'To the sky', 'Flex', 'Leap', 'Phone call', 'Push-ups', 'Shimmy', 'Rock the baby', 'Statue', 'Bow and arrow', 'Ball spin'];

  function celebFor(team, who) {
    const mine = who && who === G.me && G.heroCeleb >= 0;
    const ours = !mine && team === 0 && SET.celeb >= 0 && SET.celeb < CELEBS.length;  // your side's own, picked in Settings
    return { team, who, style: mine ? G.heroCeleb : ours ? SET.celeb : Math.floor(Math.random() * CELEBS.length), group: Math.random() < 0.45 ? 1 + Math.floor(Math.random() * 4) : 0 };  // the whole side together: 1 jumps, 2 shuffles, 3 poses for a picture, 4 does the wave
  }

  /* ---------- the coach's challenge ----------
     After a close spot (G.review) the side the ruling went against may challenge: two a game (a third once one is won), and a timeout is what
     is risked. Wrong on the field: overturned. Right: the ruling stands and the challenger loses a timeout. The
     computer challenges only a spot it can see was wrong, three times in four. */
  /* As in the pro game: no coach may challenge after the two-minute warning of either half or in overtime (the replay
     booth looks at those itself and puts a wrong spot right at no cost), and a coach who wins a challenge is given a
     third. */
  // Only coach-eligible plays leave a pending review. A warning during the
  // runoff must not change who can review a play snapped before the warning.
  const canChallenge = t => !!G.review && G.review.hurt === t && G.to && G.to[t] > 0 && (G.chal ? G.chal[t] : 2) > 0 && !G.drill;
  const youChallenge = () => canChallenge(0) && !G.lock;  // in a career the coach decides, not you

  function resolveChallenge(t, booth) {
    const r = G.review;
    G.review = null;
    if (!r) return;
    G.adm = true;
    if (!booth) {
      G.chal = G.chal || [2, 2];
      G.chal[t]--;
      G.chalWon = G.chalWon || [0, 0];
      if (r.wrong && !G.chalWon[t]++) G.chal[t]++;  // the first one he wins earns him a third
    }
    const dir = r.off === 0 ? 1 : -1;
    if (r.wrong) {
      if (r.made) setBall(r.off, r.trueY, r.x);  // he did get there: first down
      else {
        G.poss = r.off;  // he did not: the first down comes off
        G.los = clamp(r.trueY, 1, 99);
        G.bx = hash(r.x);
        G.down = r.down0 + 1;
        G.fd = r.fd;
        G.togo = (r.fd - G.los) * dir;
        if (G.down > 4) setBall(1 - r.off, G.los, G.bx);  // and that was fourth down
      }
      // The original ruling was already included in the box score.
      if (r.yards) {
        const { delta, stat, players } = r.yards;
        G.stats[r.off][stat] += delta;
        for (const [key, field, mine] of players) {
          if (G.box?.[key]) G.box[key][field] += delta;
          if (mine) G.my[field] += delta;
        }
      }
      const delta = r.made ? 1 : -1;
      ts(r.off).fd = Math.max(0, ts(r.off).fd + delta);
      if (r.down0 === 3 && G.third) {
        const third = G.third[r.off];
        third[1] = clamp(third[1] + delta, 0, third[0]);
      }
      G.last = r.made ? 'First down' : G.poss !== r.off ? 'Turnover on downs' : 'Short of the line';
      G.sig = r.made ? 'fd' : null;
      banner('Overturned', (booth ? 'Booth review · ' : '') + (r.made ? `${tname(r.off)} first down` : G.down > 4 || G.poss !== r.off ? 'Turnover on downs' : `${ORD[G.down - 1] || ''} & ${Math.max(1, Math.round(G.togo))}`), 2000);
    } else if (booth) {
      banner('Ruling stands', 'Booth review', 2000);
    } else {
      G.to[t] = Math.max(0, G.to[t] - 1);
      banner('Ruling stands', `${tname(t)} lose a timeout`, 2000);
    }
    if (!AUTO && !QUIET) {
      snd('whistle');
      if (!booth) vo('challenge', { pri: 1, ttl: 4 });
      if (PG.audio) PG.audio.pa((booth ? 'The previous play is under review.' : `The ${tname(t)} are challenging the spot.`) + ' After review, the ruling on the field ' + (r.wrong ? 'is reversed.' : 'stands.'), { wait: 1.6, clips: [booth ? 'ref.review' : 'ref.chal.' + tab(t), r.wrong ? 'ref.over' : 'ref.stands'].filter(Boolean) });
      if (r.wrong) setTimeout(() => {
        if (PG.audio && G.ros) PG.audio.crowd[t === 0 ? 'cheer' : 'boo'](0.6, 2);
      }, 3000);
    }
    hudKey = '';
    updHud();
  }

  /* ---------- the play clock ----------
     When the snap is yours (your offense, or your quarterback in a career) you have the pro game's play clock from
     the moment the play-call sheet opens: 40 seconds after an ordinary play, 25 after anything that stopped the game
     (a change of possession, a kick, a score, a flag, a timeout, the two-minute warning, a review). The last ten show beside the down and distance; at zero it is delay
     of game: five yards (half the distance near your own goal) and the down again. The computer never runs it out. */
  const PC = 40, PC_ADM = 25;
  const pcOn = () => !AUTO && !QUIET && !G.drill && !G.paused && G.ros && G.poss === 0 && G.pendKO == null && G.pat == null && (!G.lock || G.lock === 'QB') &&
    (G.state === 'call' || (G.state === 'pre' && !!ps && (ps.mode === 'pass' || ps.mode === 'run')));
  /* 2.13, the owner: "add a play clock just like madden and the nfl properly working". The clock is up on the
     scoreboard before every snap, whoever has the ball, and it runs with the game clock the way the NFL's do: after
     a play that ended in bounds the game clock keeps running while the play clock does (at the quarter's scale: a
     three-minute quarter runs at a fifth of real time), and it starts with the huddle's seconds already gone (the
     seconds the clock ran off as the play ended). After an incompletion, out of bounds or a stoppage the game clock
     waits for the snap. The two-minute warning stops it where it is; a clock that runs out before the snap ends the
     period. Only the side whose snap is yours can be flagged for delay; the computer always gets its play off. */
  const pcShow = () => !AUTO && !QUIET && !G.drill && !G.paused && G.ros && G.pendKO == null && G.pat == null &&
    (G.state === 'call' || (G.state === 'pre' && !!ps && (ps.mode === 'pass' || ps.mode === 'run' || ps.mode === 'kick')));
  function runGameClock(dt) {
    if (G.runoff <= 0 || G.clock <= 0) return;  // stopped: it waits for the snap
    const d = dt * clamp(G.ql / 900, 0.15, 1);
    if (warnHere() && !(G.warned && G.warned[G.q]) && G.clock > WARN && G.clock - d <= WARN) {
      // the two-minute warning: the clock stops at 2:00 on the dot
      G.clock = WARN;
      twoMinute();
      warnCall();
      G.pc = PC_ADM;
      hudKey = '';
      return;
    }
    G.clock -= d;
    G.runoff += d;  // a timeout now gives these back too
    if (G.clock <= 0) {
      // time ran out before the snap: the period is over
      G.clock = 0;
      G.runoff = 0;
      if (G.state === 'call') scr.innerHTML = '';
      P = [];
      ps = null;
      G.rp = false;
      G.state = 'dead';
      banner(G.q === 2 ? 'End of the half' : G.q >= 4 ? 'Time has run out' : `End of the ${ORD[G.q - 1]} quarter`, 'The clock ran out before the snap', 1600);
      next();
    }
  }

  function delayOfGame() {
    const off = G.poss, dir = off === 0 ? 1 : -1, room = off === 0 ? G.los : 100 - G.los, was = G.los;
    G.los = clamp(G.los - dir * Math.min(5, Math.max(1, Math.floor(room / 2))), 1, 99);
    const mv = Math.abs(G.los - was), yd = Math.round(mv);  // what the ball really moved: at its own 1 it cannot go back, and the distance does not grow
    G.togo += mv;
    G.adm = true;
    ts(off).pen++;
    ts(off).peny += yd;
    G.last = 'Delay of game';
    G.rp = false;  // a running game clock keeps running (3.08): delay of game does not stop it
    const ten = G.runoff > 0 ? tenSecond(off) : '';  // and in the last minute it can cost ten seconds (3.24)
    G.state = 'dead';
    G.deadT = 1.9;
    scr.innerHTML = '';
    banner('Flag', `Delay of game, ${tname(off)} · ${yd ? `${yd} yard${yd === 1 ? '' : 's'}` : 'half the distance'}`, 1700);
    snd('whistle');
    refCall(`Delay of game, offense. ${yd ? `${yd} yard penalty` : 'Half the distance to the goal'}. Replay the down.`, off, 0.4, ['ref.delay', yd ? 'ref.yd.' + yd : 'ref.half', 'ref.rep' + G.down, ten].filter(Boolean));
    analyst(ten === 'ref.runoff' ? 'a.runoff' : 'a.delay', 0.5, { big: true, ttl: 9 });
    hudKey = '';
    updHud();
  }

  function startCall() {
    liveSave();  // saved as it goes: a game left now picks up here (13w-resume)
    if (G.callout && G.q === 4 && G.clock < 150 && G.score[0] < G.score[1] && !G.voCallLate && !AUTO && !QUIET) {
      G.voCallLate = true;  // behind late in the game you talked about all week
      analyst('call.shaky', 1, { big: true, ttl: 10 });
    }
    topTick();
    const rv = G.review;  // a coach on the computer's side (or yours, in a career) throws the flag when he can see it was wrong
    if (rv && rv.wrong && canChallenge(rv.hurt) && (rv.hurt === 1 || G.lock) && Math.random() < 0.75) resolveChallenge(rv.hurt);
    if (G.review && !youChallenge()) G.review = null;
    G.pc = G.adm || G.pcN !== G.possN ? PC_ADM : PC - Math.min(15, Math.max(0, G.runoff || 0));  // the play clock starts again: 25 seconds after a stoppage or a change of possession, 40 otherwise, less the huddle when the clock ran on
    G.adm = false;
    G.pcN = G.possN;
    keepOn();
    ps = null;
    G.me = null;
    G.celeb = null;
    G.watch = G.go4 = false;
    G.state = 'call';
    updHud();
    setBrief('');
    if (PG.audio && PG.audio.half) PG.audio.halftime(false);  // the teams are back: the band leaves the field
    warnCall();
    if (!AUTO && !QUIET && G.pendKO == null && !G.timeoutTaken && hurry(G.poss) && G.drive && G.drive.team === G.poss && !G.drive.hurry) {
      G.drive.hurry = true;  // once a drive
      toast(`${tname(G.poss)} in the hurry-up · no huddle`);
      vo('hurry', { ttl: 4 });
      analyst('a.hurry', 0.35);
    }
    if (!AUTO && !QUIET && !G.drill && PG.audio && Math.random() < 0.3) PG.audio.band();  // the band fills some of the gaps between plays
    if (G.pendKO != null) {
      const t = G.pendKO, k = 1 - t;  // t receives, k kicks
      const free = !!G.freeK;
      G.freeK = false;
      /* yours is the Onside button on your kickoff (2.68: the league lets either side declare one at any time; this
         used to be a screen that stopped every kickoff you made while behind); the computer tries only when it is
         late and close */
      const yours = k === 0 && !AUTO && !G.lock && !G.coach;
      if (!G.drill && !yours && lateAndBehind(k)) {
        if (AUTO || QUIET || G.net) return onside(k, undefined, free ? (k === 0 ? 31 : 69) : undefined);
        G.pendKO = null;
        beginKickoff(t, free, true);  // a game someone is playing: it is lined up and kicked (2.69)
        if (G.lock && k === 1 && !G.me) G.watch = true;
        return;
      }
      G.pendKO = null;
      if (!AUTO && !G.drill) {
        beginKickoff(t, free);  // in a career, your team's kickoffs are yours too, and theirs when you return kicks
        if (G.lock && k === 1 && !G.me) G.watch = true;  // otherwise their kickoff is watched like their drives: your returner brings it out
        return;
      }
      if (!G.drill) simKick(t, free);
    }
    const fixed = G.drill?.prac;
    if (fixed?.play) {
      const play = practicePlay(fixed.play);
      if (play) {
        G.op = play;
        G.dp = DEFN(fixed.dcall) || cpuDef();
        G.flipNext = fixed.flip;
        return begin(true);
      }
    }
    if (G.drill && G.drill.script) {
      /* a guided drill: its script names the play for each rep */
      G.op = OFF.find(p => p.n === drillStep().p) || cpuOff(G.poss);
      G.dp = DEFN(G.drill.dcall) || cpuDef();
      G.flipNext = false;
      return begin();
    }
    if (AUTO) {
      G.op = cpuOff(G.poss);
      G.dp = cpuDef();
      return begin();
    }
    if (G.lock) {
      if (G.liveP) {
        const lp = G.liveP;
        G.liveP = null;
        if (G.pendKO == null && G.poss === 1 && G.down === 4) {
          G.op = lp.op;
          G.dp = lp.dp;
          return begin();  // their punt, with you back deep
        }
      }
      const skip = G.skipN === G.possN, res = skip && G.wd && G.wd.n === G.possN ? G.wd : null;  // Skip drive was tapped: the rest of it is worked out unseen
      if ((G.lockSide === 'off') !== (G.poss === 0)) return skip ? simDrives(false, res) : watchPlay(false);
      if (G.share < 1 && !G.drill) {
        // not the starter: the coach decides drive by drive whether you go in
        if (G.benchN !== G.possN) {
          G.benchN = G.possN;
          G.sit = rnd() > G.share;
        }
        if (G.sit) return skip ? simDrives(true, res) : watchPlay(true);
      }
      G.op = cpuOff(G.poss);
      G.dp = cpuDef();
      if (G.down === 4 && G.op.cat === 'special' && G.poss === 0 && G.try2 == null) return ask4th();  // his call is a kick: you may wave it off
      if (G.lock === 'QB' && G.op.cat !== 'special') return showCall('qb');
      return begin();
    }
    if (G.net && NET.role === 'host') return netCall();  // head to head: both coaches call (13z-net)
    if (G.poss === 0) showCall('off');
    else {
      G.op = cpuOff(1);
      if (G.op.cat === 'special') {
        G.dp = DEF[0];
        return begin();
      }
      showCall('def');
    }
  }

  /* kneel and spike resolve on the spot: no players, just the down and the clock */
  function quickPlay() {
    G.recalling = false;
    G.timeoutTaken = false;
    const off = G.poss, dir = off === 0 ? 1 : -1, kneel = G.op.quick === 'kneel';
    P = [];
    ps = null;
    scr.innerHTML = '';
    G.down++;
    if (kneel && (off === 0 ? G.los : 100 - G.los) <= 1) {
      /* at its own 1 the quarterback goes down behind the goal line: a safety, as any ball carrier downed in his own
         end zone (3.04). Two points, the clock stops, and his side kicks off from its own 20. */
      G.runoff = Math.min(3, G.clock);
      G.clock -= G.runoff;
      G.score[1 - off] += 2;
      logScore(1 - off, 'SAF', 'Kneel-down in the end zone', null);
      setBall(1 - off, off === 0 ? 65 : 35, FW / 2);
      G.pendKO = 1 - off;
      G.freeK = true;
      G.last = 'Safety!';
      G.rp = false;
      G.state = 'dead';
      G.deadT = 1.6;
      banner('Safety!', tname(1 - off) + ' +2', 1500);
      snd('whistle');
      updHud();
      return;
    }
    if (kneel) {
      const was = G.los;
      G.los = clamp(G.los - dir, 1, 99);
      G.togo += Math.abs(G.los - was);
      G.runoff = Math.min(40, G.clock);
      G.clock -= G.runoff;
      twoMinute();
    } else G.runoff = 0;
    let sub2 = kneel ? '40 seconds run off' : 'Clock stopped';
    if (G.down > 4) {
      setBall(1 - off, G.los, G.bx);
      sub2 = 'Turnover on downs';
    }
    G.last = kneel ? 'Kneel' : 'Spike';
    G.rp = false;
    G.state = 'dead';
    G.deadT = 1.3;
    cpuTimeout();
    banner(G.last, sub2, 1100);
    snd('whistle');
    updHud();
  }

  /* free practice (2.37): the other side runs what was picked for it, every rep */
  const OTYPE = { run: ['run'], short: ['short', 'rpo'], deep: ['deep'] };
  function pracCalls() {
    const pr = G.drill && G.drill.prac;
    if (!pr || G.op.cat === 'special') return;
    if (G.poss === 0 && pr.dcall) G.dp = DEFN(pr.dcall) || G.dp;
    if (G.poss === 1 && OTYPE[pr.otype]) for (let k = 0; k < 40 && !OTYPE[pr.otype].includes(G.op.cat); k++) G.op = cpuOff(1);
  }
  function practicePlay(name) {
    return OFF.find(p => p.n === name) || PG.playbook?.calls().find(p => p.n === name);
  }
  function begin(repeat) {
    if (!G.ros) return;  // a card from a sheet the game has already left behind (3.13)
    if (repeat !== true) pracCalls();
    if (G.op.quick) return quickPlay();
    scr.innerHTML = '';
    G.flip = !!G.flipNext && G.op.cat !== 'special';  // the computer's calls come mirrored half the time
    G.flipNext = false;
    G.audI = -1;
    G.audList = audibleList(G.op);
    setupPlay();
    if (!AUTO && !QUIET && !G.drill && G.op.run && /^Jet/.test(G.op.n)) planMotion('jet', ps.runner);  // a jet sweep is run from jet motion, for everybody
    if (!AUTO && !QUIET && !G.drill && (G.poss === 1 || (G.lock && G.me !== ps.qb))) {
      const r = Math.random();  // the computer's offense, and a career receiver's coach: a shift on about one snap in eight, motion on a third
      if (!(r < 0.12 && planShift()) && r < 0.45) planMotion();  // a formation that cannot shift sends a man in motion instead
    }  // the computer's offense, and a career receiver's coach, use motion on about a third of snaps
    if (G.aroundDue && !AUTO && !QUIET) {
      const q = G.aroundDue;
      G.aroundDue = 0;
      later(() => aroundCard(q), Math.max(500, 7600 - (performance.now() - bcAt)), () => G.ros && (G.aroundDue = q));  // snapped first: it waits for the next huddle  // after the quarter's team stats card, if that is still up
    }
    if (G.down === 3 && G.op.cat !== 'special' && !G.drill) thirdCard();
    G.preT = 0;
    if (G.op.cat === 'special') {
      const fg = G.op.n === 'Field Goal', d = Math.round(((G.poss === 0 ? 100 : 0) - ps.los) * G.dir + 17);  // ps.los: a fair catch kick is laid out seven yards on (setupPlay)
      if (G.poss === 0 && !AUTO && !G.coach) {
        // your team's kicks are yours, in a career too (the owner: "why are field goals still automatic")
        G.state = 'kickm';
        G.kGo = null;
        if (!fg || meterKick()) G.meter = rnd(3);
        voPre();
        return;
      }
      toast(fg ? `${d}-yard field goal attempt` : tname(G.poss) + ' punt');
    }
    G.state = 'pre';
    setBrief(briefTxt());
    if (!AUTO && PG.audio && ps.mode !== 'kick' && !G.drill) {
      const a = PG.audio, redZone = (G.poss === 0 ? 100 - G.los : G.los) < 20;
      if (G.poss !== (G.home || 0) && G.down >= 3) {
        if (G.home && G.poss === 0 && Math.random() < 0.35) analyst('a.loud', 1);  // your third down on the road: the analyst hears it too
        a.crowd.rise(2.2);  // the home crowd makes all the noise it can until the ball is snapped
        Math.random() < 0.5 ? a.crowd.chant(3) : a.crowd.clapBuild(2.4);
      } else if (G.poss === (G.home || 0) && (G.down === 3 || redZone) && Math.random() < 0.45) {
        if (Math.random() < 0.5) a.crowd.letsgo(2);  // "LET'S GO!" and the claps
        else {
          a.play('organ');
          setTimeout(() => {
            if (G.state === 'pre') a.crowd.cheer(0.45, 0.9);  // the crowd answers the riff
          }, 1250);
        }
      }
    }
    voPre();
  }

  function rememberSituation() {
    if (AUTO || QUIET || G.net || G.coach || G.patKick != null || G.try2 != null || !PG.camp) return;
    if (G.tm.some(i => TEAMS[i]?.star) || (G.drill && !G.drill.prac) || watching() || !['run', 'pass', 'kick'].includes(ps.mode)) return;
    if (ps.mode === 'kick' && (G.op.n !== 'Field Goal' || G.poss !== 0)) return;
    const situation = { side: G.poss === 0 ? 'off' : 'def', spot: G.poss === 0 ? G.los : 100 - G.los,
      down: G.down, togo: G.togo, hash: ps.bx, play: G.op.n, dcall: G.dp.n, flip: G.flip, a: G.tm[0], b: G.tm[1],
      diff: G.diff, env: { ...G.env }, wind: G.wind && { ...G.wind } };
    if (G.drill) G.drill.lastSituation = situation;
    else PG.camp.remember(situation);
  }
  function snap() {
    G.timeoutTaken = false;
    rememberSituation();
    G.fck = null;  // the fair catch kick is the first snap after the catch or never (setupPlay has read it into ps.fck)
    G.pn = (G.pn || 0) + 1;  // a new play: cards still waiting for the last one are dropped
    if (!AUTO && !QUIET) clearCards(true);
    G.review = null;  // too late to challenge
    G.chg = G.pwShow = null;
    setBrief('');
    if (PG.audio && PG.audio.catchUp && !AUTO && !QUIET) PG.audio.catchUp(false);  // a new play: lines still waiting about the last one are dropped
    if (G.form) for (const k in G.form) G.form[k].v *= 0.9;  // form fades a little every snap: a run has to be kept up
    snd('crash', { x: ps.bx });  // the two lines meet
    if (PG.audio) {
      PG.audio.crowd.stopClaps();
      PG.audio.crowd.settle();  // and the third-down noise falls away as the play starts
    }
    /* the play grade: what the career player's line was before this snap, to read what he did with it after */
    ps.gr = !AUTO && !QUIET && G.mode === 'career' && !G.drill && G.me && ps.offTeam === 0 && (ps.mode === 'pass' || ps.mode === 'run') ? { my: { ...G.my }, down: G.down, togo: G.togo, sc: G.score[0] } : null;
    REC.length = 0;
    for (const p of P) if (p.jog) {
      p.x = p.sx;
      p.y = p.sy;
      p.vx = p.vy = 0;
      p.jog = 0;
    }
    if (ps.sh) for (const p of P) if (p.team !== ps.offTeam && (p.role === 'CB1' || p.role === 'CB2')) p.vx = 0;  // the corners' walk ends where they stand
    const mo = ps.mot;
    if (mo && mo.go) {
      // the man in motion keeps his speed; his route starts where he is, and so does the defender who came with him
      for (const q of [mo.p, mo.d]) if (q) {
        q.sx = q.x;
        q.sy = q.y;
      }
      if (mo.p.rn && mo.p.route) mo.p.route = mkRoute(mo.p, mo.p.rn, G.dir);
      if (mo.sweep && mo.p.path) {
        // the sweep's path picks up ahead of him: the points he has already run past are dropped
        let i = 0;
        while (i < mo.p.path.length - 1 && (mo.p.path[i][0] - mo.p.x) * -mo.side < 0.5) i++;
        mo.p.pi = i;
      }
      if (mo.d) mo.d.vx = 0;
      for (const z of mo.zs) z.q.vx = 0;
      mo.done = true;
    }
    if (ps.mode === 'kick') return doKick(G.op.n === 'Field Goal' ? cpuFg() : rnd(0.7, 1));
    if (flagsOn()) {
      // once in a long while somebody jumps
      const r = rnd(), loud = G.home === 1 && ps.offTeam === 0 ? 0.008 : 0;  // on the road the crowd is at full voice when you snap it
      if (r < 0.011 + loud) return flag('False start', ps.offTeam);
      if (r < 0.02 + loud) return flag(r < 0.0155 + loud ? 'Encroachment' : 'Neutral zone infraction', 1 - ps.offTeam);  // a defender's foul before the snap blows it dead (3.32): offside at the snap is the free play below
      if (watched() && (ps.mode === 'pass' || ps.mode === 'run')) {
        const w = Math.random();
        if (w < 0.004) return flag('Illegal formation', ps.offTeam);  // not enough men on the line
        if (w > 0.9985) return flag('Too many men on the field', 1 - ps.offTeam);  // twelve defenders at the snap (3.29)
        if (w < 0.016) {
          ps.free = freeSnap();  // he jumped, but the play goes on
          toast('Flag at the snap · free play!');
          vo('flag', { pri: 1 });
        }
      }
    }
    G.state = 'live';
    ps.t = 0;
    snd('snap');
  }

  /* The computer's kicker, by the league's make rates: all but certain inside 30, about 93% in the 30s, 84% in the
     40s, 70% from 50 to 55, falling away past 60; rain and snow take some off. It returns a strike (acc) that doKick
     reads as made or missed, so the flight, the upright and the miss side work as before. (A strike drawn evenly
     from 0.55 to 1 made only about half from 50 and a third from 55.) */
  const FG_RATE = [[20, 0.995], [30, 0.97], [40, 0.9], [50, 0.78], [55, 0.68], [60, 0.5], [64, 0.3], [66, 0.15], [68, 0.05]];  // 2.68: on to 68 yards, the record since 2025 (it stopped at 63)
  /* Wind (2.5). Outdoors there is some: mostly a breeze, now and then a real wind, stronger with rain or snow; under a
     roof none. It blows the same way all game, the way a stadium's wind does over three hours. It rolls its own dice
     (Math.random), so a seeded game is drawn the same, and the simulations and the test player play without it
     (PG.dbg.wind turns it on for a test). mph, and a: the way it blows in field terms (0 toward the far end zone,
     y = 100). along(dir): how much of it is behind a ball going that way (+1 all of it, -1 straight into it); cross:
     how much is across the field. */
  let dbgWind = false;
  function rollWind(env) {
    if (AUTO || (window.PG_TEST && !dbgWind) || !env || env.roof) return { mph: 0, a: 0 };
    const u = Math.random(), mph = Math.round(Math.pow(u, 1.7) * 20 + (env.weather === 'clear' ? 0 : 4));
    return { mph, a: Math.random() * Math.PI * 2 };
  }
  /* The teams change ends every quarter (render3d.js turns the stadium round), and the wind stays with the stadium,
     so in field terms it turns round with them (3.34: it used to blow the same way for team 0 all game). G.wind.a is
     as the stadium stood for the opening kickoff before the toss; G.endsP holds the ends the coin toss and the
     halftime choice gave each pair of periods. */
  const endsOf = q => {
    const b = q % 2 ? q : q - 1;
    return ((G.endsP && G.endsP[b]) | 0) ^ (q % 2 ? 0 : 1);
  };
  const windOf = () => {
    const w = G.wind;
    if (!w) return { mph: 0, a: 0 };
    return endsOf(G.q) ? { mph: w.mph, a: w.a + Math.PI } : w;
  };
  /* Weather that turns during a game (2.6): at a quarter break, now and then, rain comes in, gets going as snow where
     it is cold enough, or blows over, and the wind picks up with it. About one outdoor game in four sees a change. The
     same rules as the wind: its own dice, never under a roof, in sims or in tests (PG.dbg.wxOn turns it on). */
  let dbgWx = false;
  const WXFX = { rain: { fum: 1.8, cat: 0.94, kick: 0.05 }, snow: { fum: 1.5, cat: 0.96, kick: 0.07 } };
  function weatherTurn() {
    const e = G.env;
    if (AUTO || QUIET || G.drill || (window.PG_TEST && !dbgWx) || !e || e.roof || Math.random() > 0.1) return;
    const cold = ['snow'].includes((TEAMS[G.tm[G.home || 0]] || {}).clim) || e.weather === 'snow', w = e.weather;
    const next = w === 'clear' ? (cold && Math.random() < 0.5 ? 'snow' : 'rain') : w === 'rain' ? (cold && Math.random() < 0.4 ? 'snow' : 'clear') : 'clear';
    G.env = { ...e, weather: next };
    G.wx = WXFX[next] || { fum: 1, cat: 1, kick: 0 };
    if (next !== 'clear' && G.wind) G.wind = { ...G.wind, mph: G.wind.mph + 3 + Math.round(Math.random() * 4) };
    if (PG.audio) PG.audio.weather(next);
    const say = () => toast(next === 'rain' ? (w === 'snow' ? 'The snow turns to rain' : 'Rain is starting to come down') : next === 'snow' ? (w === 'rain' ? 'The rain turns to snow' : 'Snow is starting to fall') : w === 'rain' ? 'The rain has stopped' : 'The snow has stopped');
    later(say, 2200, () => G.ros && say());  // after the quarter's banner, or as the next play starts
  }
  const along = dir => Math.cos(windOf().a) * dir * windOf().mph;
  const across = () => Math.sin(windOf().a) * windOf().mph;
  /* a field goal of d yards plays like one of d less the help (or plus the cost) of the wind, and a crosswind makes it
     harder to keep straight: about five yards for a 15 mph wind straight behind or into him */
  const fgWind = (d, dir) => d - along(dir) * 0.33 + Math.abs(across()) * 0.18;

  function cpuFg() {
    const d = fgWind(((G.poss === 0 ? 100 : 0) - ps.los) * G.dir + 17, G.dir), need = clamp(0.22 + Math.max(0, d - 22) * 0.019, 0.22, 0.96) + G.wx.kick;
    let p = 0.3;
    for (let i = 0; i < FG_RATE.length - 1; i++) if (d <= FG_RATE[i + 1][0]) {
      const [a, pa] = FG_RATE[i], [b, pb] = FG_RATE[i + 1];
      p = pa + (pb - pa) * clamp((d - a) / (b - a), 0, 1);
      break;
    }
    p -= G.wx.kick * 2;
    return rnd() < p ? Math.min(1, need + rnd() * (1 - need)) : rnd() * need * 0.999;
  }

  /* acc: 0 to 1, how well it was struck. aim (from a swipe, radians, + to the right of the kicker): which way a field
     goal misses, and where a punt goes; without it, as before. The game's generator is drawn the same either way. */
  /* NFL: the clock runs from the snap on a punt or a field goal: the snap and the hold or the punter's steps (about
     1.3 seconds), then the flight (kickTick). Before 3.31 a kick took no time at all, so a punt with a second left
     still gave the other side a play. Not on a try, a fair catch kick (a free kick: the clock waits for the receivers
     to touch it) or in practice. */
  const kickClock = () => ps.mode === 'kick' && G.patKick == null && G.try2 == null && !ps.fck && !G.drill;
  function doKick(acc, aim, late) {
    rememberSituation();
    if (kickClock()) G.clock = Math.max(0, G.clock - 1.3);
    const off = G.poss, dir = G.dir, los = ps.los, k = ps.qb, t0 = kickGoTake() || 0;  // late: the kick went on without you and you never kicked (2.49): blocked
    if (watched() && G.patKick == null) {
      /* a rusher hits the kicker after the ball is away (roughing); or (3.29) only brushes into him, running into the
         kicker: 5 yards from the old spot, no automatic first down */
      const r = Math.random();
      if (r < 0.012) ps.rk = freeSnap();
      else if (r < 0.03) ps.rk = Object.assign(freeSnap(), { into: true });
    }
    const { x1, y1, T, h } = G.op.n === 'Field Goal' ? fgFlight(acc, aim, late, off, dir, los, k) : puntFlight(acc, aim, late, off, dir, los);
    ps.air = { x0: k.x, y0: k.y, x1, y1, t: t0, T: T + t0, h, kick: true, x: k.x, y: k.y, z: 0 };
    ps.carrier = null;
    G.state = 'kicka';
    snd('kick');
    if (ps.kick.type === 'punt') vo('punt', { pri: 0 });
  }

  /* a field goal or extra point: good or not (and which way it misses), the flight, off the upright, or blocked */
  function fgFlight(acc, aim, late, off, dir, los, k) {
    let x1, y1, T, h;
    const d = ((off === 0 ? 100 : 0) - los) * dir + 17, dw = fgWind(d, dir), thr = clamp(0.22 + Math.max(0, dw - 22) * 0.019, 0.22, 0.96), blk = !ps.fck && (!!late || (watched() && Math.random() < (G.patKick == null ? 0.02 : 0.008))),  /* 2.70: an extra point can be blocked too, about one in 125 */ good = !blk && acc >= thr + G.wx.kick && dw <= 68, sg0 = rnd() < .5 ? -1 : 1, sg = aim === undefined || Math.abs(aim) < 0.01 ? sg0 : (aim > 0) === (off === 0) ? 1 : -1;  // a swipe to the kicker's right misses right
    x1 = FW / 2 + sg * (good ? (1 - acc) * 3.5 : 4.4 + rnd(3));
    y1 = (off === 0 ? 110 : -10) + dir * 10;
    T = 1.5 + d * 0.014;
    h = 7 + d * 0.07;
    ps.kick = { type: 'fg', arg: good, dist: d, side: sg * dir > 0 ? 'right' : 'left' };
    credit(k, G.patKick != null ? 'xpa' : 'fga', 1);
    if (good) credit(k, G.patKick != null ? 'xpm' : 'fgm', 1);
    /* Off the upright. A kick made or missed by a hair meets the post on its way: it goes on through, or it comes
       back out. Only where the ball flies changes. Whether the kick is good was settled above, the flight takes as
       long as it always did, and nothing here draws from the game's generator. */
    const py = off === 0 ? 110.6 : -10.6, sp = (py - k.y) / (y1 - k.y);
    if (d <= 68 && Math.abs(acc - thr - G.wx.kick) < 0.03 && sp > 0.3 && sp < 0.95) {
      x1 = k.x + (FW / 2 + sg * 3.1 - k.x) / sp;  // aimed so that it is at the upright as it crosses the goal line's back edge
      ps.kick.post = { s: sp, sg, y: py, hit: false };
    }
    if (blk) {
      // a hand gets up at the line (about one field goal in fifty, watched games only): it goes nowhere
      ps.kick.post = null;
      ps.kick.blocked = true;
      x1 = k.x + sg * 3;
      y1 = los + dir * 3;
      T = 0.6;
      h = 2.5;
      if (!AUTO && !QUIET && !G.drill?.prac) {
        /* 2.69: a blocked field goal is a live ball, as the rules have it. It comes off the hand a yard behind the
           line and bounces back toward the kicker; either side may fall on it, and the defense may pick it up and
           run (see kickTick and scramble). 2.70: a blocked extra point too, which the defense may return the
           length of the field for two points of its own (finishBlockedPat). */
        ps.kick.live = true;
        x1 = k.x + sg * 1.2 + (ps.bx - k.x) * 0.8;
        y1 = los - dir * 1.2;
        T = 0.28;
        h = 1;
      }
    }
    return { x1, y1, T, h };
  }

  /* a punt: how far, where, and how it ends when nobody returns it live, or blocked */
  function puntFlight(acc, aim, late, off, dir, los) {
    let x1, y1, T, h;
    const toGoal = off === 0 ? 100 - los : los;
    let d = 30 + acc * 20 + rnd(-3, 3);
    d += along(dir) * 0.3;  // the wind: about four yards for 15 mph behind him, and taken away into it
    /* from his own 38 on, the computer's punter does not kick it as far as he can: he hangs it 3 to 15 yards
       short of the goal line for the coverage to down it (the coffin corner) */
    if (aim === undefined && toGoal < 62) d = Math.max(20, Math.min(d, toGoal - rnd(3, 15)));
    const y = los + dir * d, xr = rnd(-12, 12), x = clamp((aim === undefined ? ps.bx + xr : ps.bx + dir * aim * 30 + xr * 0.25) + across() * 0.25, 4, FW - 4);
    let tb = off === 0 ? y >= 99 : y <= 1, fy = clamp(y - dir * rnd(0, 9), 2, 98), how = 'ret';
    /* how it ends when nobody returns it live: the league's mix. A fair catch about a third of the time, downed or
       out of bounds about one in seven, and the rest returned for about nine yards, now and then many more; one
       landing inside the 10 is mostly downed or fair caught, or (the nearer the goal line, the likelier) bounces in
       for a touchback. (It used to be returned 0 to 9 yards every time: no fair catches, no coffin corner.) */
    if (!tb && !ps.ret) {
      const left = off === 0 ? 100 - y : y, u = rnd();
      if (left < 10) {
        if (u < 0.5 * (10 - left) / 10) tb = true;  // the nearer the goal line, the likelier it bounces in
        else if (u < 0.55) [fy, how] = [clamp(y + dir * rnd(0, 3), 1, 99), 'down'];
        else [fy, how] = [y, 'fair'];
      } else if (u < 0.36) [fy, how] = [y, 'fair'];
      else if (u < 0.5) [fy, how] = [clamp(y + dir * rnd(0, 6), 2, 98), 'down'];
      else fy = clamp(y - dir * (rnd() < 0.03 ? rnd(20, 45) : 2 + rnd() ** 2 * 18), 2, 98);
    }
    if (tb) [fy, how] = [off === 0 ? 80 : 20, 'tb'];
    x1 = x;
    y1 = tb && !(off === 0 ? y < 99 : y > 1) ? (off === 0 ? 104 : -4) : y;  // a bounce into the end zone still comes down where it was kicked
    T = 2.4 + d * 0.02 + (ps.ret ? HANG : 0);  // a punt you can return hangs longer, so the coverage gets there and a fair catch is a real choice
    h = 13;
    ps.kick = { type: 'punt', arg: { y: fy, x, d: Math.round(d), tb, fair: how === 'fair', down: how === 'down' } };
    if (late || (watched() && Math.random() < 0.008)) {
      /* a blocked punt (about one in 125, watched games only): the ball dies behind the line and the other side
         has it there */
      const by = clamp(los - dir * (4 + Math.random() * 6), 2, 98);
      ps.ret = null;
      x1 = clamp(ps.bx + (Math.random() - 0.5) * 8, 4, FW - 4);
      y1 = by;
      T = 0.7;
      h = 2.5;
      ps.kick = { type: 'punt', arg: { y: by, x: x1, d: 0, tb: false, fair: false, down: true, blocked: true } };
    }
    return { x1, y1, T, h };
  }

  let HANG = 1;  // extra hang time, in seconds, on a punt that will be returned live

  /* where a punt comes down, and who has it (1.40: this and the next were stretches of kickTick). True when the
     play ended here. */
  function puntComesDown(dt, punt, a, s) {
    if (punt) {
      const recv = 1 - ps.offTeam, dir = recv === 0 ? 1 : -1, r = ps.ret;  // the coverage runs down, the return team drops to block
      let wave = 0;
      for (const p of P) {
        if (p === r) seek(p, a.x1, a.y1, 1);
        else if (p.team === recv) seek(p, lerp(p.sx, a.x1, 0.45), a.y1 + dir * clamp((p.sy - a.y1) * dir * 0.45, 6, 24), 0.8);
        else if (p === ps.qb) seek(p, a.x1, a.y1 + dir * 15, 0.7);  // the punter trails the play as the last man
        else seek(p, lerp(p.sx, a.x1, 0.3), a.y1 + dir * (wave++ % 3 === 2 ? 5 : 0), 0.96, true);  // every third man holds up five yards short: a second wave
      }
      integrate(dt);
      /* how close is the coverage to where the ball comes down? */
      let near = 99;
      for (const p of P) if (p.team !== recv && !p.down) near = Math.min(near, hyp(p.x - a.x1, p.y - a.y1));
      if (recv === 1 && s > 0.75 && !ps.fcSeen) {
        // the computer's returner looks up once, late: if a tackler will be on him as the ball arrives, he waves for a fair catch
        ps.fcSeen = true;
        if (near - 8 * (1 - s) * a.T < 3 && rnd() < 0.8) {
          ps.fair = true;
          r.fc = 1;
          if (!QUIET) toast('Fair catch called');
        }
      }
      if (s >= 1) {
        ps.air = null;
        unblock();
        if (!tween() || hyp(r.x - a.x1, r.y - a.y1) > 3) {
          // a game being watched: he catches it where he stands, a step from the spot, and is not moved onto it
          r.x = a.x1;
          r.y = a.y1;
        }
        /* a punt is easy to drop: more so in rain or snow, and with a tackler in your face. A fair catch is the safe way. */
        const muff = rnd() < (ps.fair ? 0.01 : 0.015 + (near < 2.5 ? 0.035 : 0)) * G.wx.fum * (r.hero && r.cat ? 1.45 - r.cat / 110 : 1);  // a career returner's hands count
        if (ps.fair && !muff) {
          r.fc = 0;
          snd('catch');
          finish('punt', { fair: true, tb: false, d: ps.kick.arg.d, y: clamp(a.y1, 1, 99), x: a.x1 });
          return true;
        }
        // caught (or dropped): from here it is a return, played like a kickoff return
        Object.assign(ps, { mode: 'ko', punt: true, offTeam: recv, qb: null, carrier: muff ? null : r, open: true, turnover: true, handoff: true, land: a.y1, gotY: a.y1, t: 0 });
        r.fc = 0;
        G.dir = dir;
        G.sel = null;
        G.state = 'live';
        hudKey = '';
        if (muff) {
          ps.fum = { t: 0, by: r, forced: null, muff: true };
          ps.loose = { x: a.x1, y: a.y1, z: 1.1, vx: rnd(-3, 3), vy: -dir * rnd(1, 4), vz: 3 };
          r.stun = 0.6;
          snd('hit', { power: 0.3 });
          if (!AUTO && !QUIET) {
            buzz(45);
            toast('Muffed! Get on it');
            vo('punt.muff', { pri: 2 });
            if (PG.audio) PG.audio.crowd.ooh(0.9);
          }
        } else {
          snd('catch');
          if (!AUTO && !QUIET) toast(recv === 0 ? 'Punt return: run!' : 'Cover the punt');
        }
      }
      return true;
    }
  }

  /* ...and a kickoff */
  function kickoffComesDown(dt, a, s) {
    if (ps.mode === 'ko') {
      const dir = G.dir, r = ps.ret;  // everyone runs under the kick
      for (const p of P) {
        if (p === r) seek(p, a.x1, a.y1, 1);
        else if (ps.ko.dyn) {
          /* the current rule: the cover men and the blockers stand until the ball is fielded; the kicker may follow
             his kick, and the second man back deep gets in front of the returner */
          if (p.bk === 'K') seek(p, FW / 2, ps.los - dir * 12, 0.5);
          else if (p.team === ps.offTeam && p.role === 'RB') seek(p, lerp(p.sx, a.x1, 0.6), a.y1 + dir * 7, 0.8);
          else p.dvx = p.dvy = 0;
        } else if (p.team === ps.offTeam) seek(p, lerp(p.sx, a.x1, 0.45), a.y1 + dir * clamp((p.sy - a.y1) * dir * 0.45, 6, 24), 0.8);
        else seek(p, lerp(p.sx, a.x1, 0.3), a.y1, 0.96, true);
      }
      integrate(dt);
      if (s >= 1) {
        ps.air = null;
        if (ps.ko.tb) {
          finish('kotb');
          return true;
        }
        if (ps.ko.bnc) {
          // it hits the turf: everyone may go now (the rule), and the ball skips on toward the goal line
          ps.ko.lz = true;
          ps.roll = { t: 0 };
          ps.loose = { x: a.x1, y: a.y1, z: 0.3, vx: (a.x1 - a.x0) / a.T * 0.15, vy: (a.y1 - a.y0) / a.T * rnd(0.2, 0.45), vz: 2.6 };
          snd('thud', { x: a.x1, power: 0.6 });
          return true;
        }
        if (ps.ko.short || ps.ko.oob) {
          finish('koshort', ps.ko.oob);
          return true;
        }
        ps.carrier = r;
        ps.gotY = a.y1;  // where the returner got it: the momentum rule (finishReturn)
        if (!tween() || hyp(r.x - a.x1, r.y - a.y1) > 3) {
          // a game being watched: he catches it where he stands, a step from the spot, and is not moved onto it
          r.x = a.x1;
          r.y = a.y1;
        }
        G.state = 'live';
        ps.t = 0;
        snd('catch');
      }
      return true;
    }
  }

  /* The onside kick, played (2.69). Declared, both sides line up the old way: the kicker's ten men a yard behind the
     ball, five each side; the receivers' hands team, nine of them, ten to fifteen yards off, and two further back.
     jog: they move there from where they stand (your Onside button, during the line-up), never popping into place. */
  function onsideSpots(jog) {
    const k = ps.ko, recv = ps.offTeam, dir = G.dir, ky = ps.los;
    k.onside = true;
    let j = 0, h = 0, m = 0;
    for (const p of P) {
      let tx, ty;
      if (p.team !== recv) {
        if (p.bk === 'K') [tx, ty] = [FW / 2, ky + dir * 3];
        else [tx, ty] = [FW / 2 + KO_X[j++], ky + dir * 1];
      } else if (p.role === 'RB') [tx, ty] = [FW / 2 - 6, ky - dir * 27];
      else if (p === ps.ret) [tx, ty] = [FW / 2 + 4, ky - dir * 34];
      else if (KO_FRONT.includes(p.role)) [tx, ty] = [FW / 2 + (h++ - 2) * 9, ky - dir * 11];
      else [tx, ty] = [FW / 2 + [-17, -5, 5, 17][m++ % 4], ky - dir * 14];
      p.sx = tx;
      p.sy = ty;
      if (jog) {
        const dd = hyp(tx - p.x, ty - p.y);  // the walk between plays (walkOn): a jog, shown three times as quick
        p.jog = dd > 0.15 ? dd / clamp(dd / 9, 1.1, 2.6) : 0;
        p.wk = p.jog > 0;
      }
      else [p.x, p.y] = [tx, ty];
    }
  }

  /* The kick: driven into the turf a few yards out, it takes a high hop and comes down twelve or so yards from the
     tee, and both sides go for it. Who comes up with it is the same one roll as before (about 9 in 100 for the kicking
     side); the player of that side nearest the ball is the one who gets there. */
  function onsideKick(t0) {
    const dir = G.dir, side = Math.random() < 0.5 ? -1 : 1;
    ps.onk = { t: 0, got: rnd() < 0.09, side, who: null, wt: 0 };
    ps.air = { x0: FW / 2, y0: ps.los, x1: FW / 2 + side * 2, y1: ps.los - dir * 3.2, t: t0, T: 0.3 + t0, h: 0.15, kick: true, x: FW / 2, y: ps.los, z: 0 };
    G.state = 'kicka';
    snd('kick');
    vo('onside', { pri: 2 });
  }

  function onsideTick(dt) {
    const o = ps.onk, dir = G.dir, k = 1 - ps.offTeam;
    o.t += dt;
    const a = ps.air;
    if (a) {
      a.t += dt;
      const s = Math.min(1, a.t / a.T);
      a.x = lerp(a.x0, a.x1, s);
      a.y = lerp(a.y0, a.y1, s);
      a.z = 0.2 + a.h * 4 * s * (1 - s);
      if (s >= 1) {
        ps.air = null;
        ps.loose = { x: a.x1, y: a.y1, z: 0.2, vx: o.side * (1.5 + Math.random() * 1.5), vy: -dir * (7.5 + Math.random() * 2), vz: 7.2 };  // the high hop
        snd('thud', { x: a.x1, power: 0.7 });
      }
    }
    const b = ps.loose || a;
    if (ps.loose) bounce(ps.loose, dt);
    for (const p of P) {
      if (p === o.who) {
        if (p.fell) continue;
        seek(p, b.x, b.y, 1, true);
        if (hyp(p.x - b.x, p.y - b.y) < 1) {
          p.fell = 1;
          p.vx = p.vy = p.dvx = p.dvy = 0;
          Object.assign(ps.loose || {}, { x: p.x, y: p.y, z: 0.3, vx: 0, vy: 0, vz: 0 });
        }
      } else if (p.bk === 'K') seek(p, b.x, b.y + dir * 3, 0.6);
      else seek(p, b.x + (b.vx || 0) * 0.5, b.y + (b.vy || 0) * 0.5, 1, true);  // everyone goes for it
    }
    integrate(dt);
    if (ps.loose && !o.who && (ps.los - ps.loose.y) * dir >= 10 && ps.loose.z < 1.6) {
      // past the ten yards it has to go before the kicking side may touch it: whoever was going to get it, gets it
      const team = o.got ? k : 1 - k;
      let bd = 1e9;
      for (const p of P) if (p.team === team && !p.down && p.bk !== 'K') {
        const d = hyp(p.x - ps.loose.x, p.y - ps.loose.y);
        if (d < bd) {
          bd = d;
          o.who = p;
        }
      }
    }
    if (o.who && o.who.fell) o.wt += dt;
    if (o.wt > 0.7 || o.t > 5) {
      const y = ps.loose ? ps.loose.y : ps.los - dir * 12;
      ps.loose = null;
      onside(k, o.got, clamp(y, 1, 99));
    }
  }

  /* A kickoff skipping along the turf (2.69). The returner runs to it and picks it up; the cover men come as soon as it
     lands. Picked up in the end zone, the computer's returner downs it there: a touchback, but to the 20, since it
     landed in the field first. Over the end line untouched, the same. Yours may run it out. */
  function rollTick(dt) {
    const b = ps.loose, r = ps.ret, recv = ps.offTeam, dir = G.dir, own = recv === 0 ? 0 : 100;
    ps.roll.t += dt;
    bounce(b, dt);
    b.x = clamp(b.x, 2, FW - 2);
    for (const p of P) {
      if (p === r) seek(p, b.x + b.vx * 0.25, b.y + b.vy * 0.25, 1, true);
      else if (p.team !== recv) seek(p, lerp(p.x, b.x, 0.6), b.y, 0.95, true);
      else seek(p, lerp(p.sx, b.x, 0.4), b.y + dir * 9, 0.7);
    }
    integrate(dt);
    if ((b.y - own) * dir < -10) {
      ps.loose = ps.roll = null;
      finish('kotb', 20);
      return;
    }
    if (ps.roll.t > 0.2 && b.z < 1.5 && (hyp(r.x - b.x, r.y - b.y) < 1.2 || ps.roll.t > 6)) {
      ps.loose = ps.roll = null;
      r.x = b.x;
      r.y = b.y;
      const deep = (own - r.y) * dir;  // yards deep in the end zone
      if (deep > 0.5 && !userP(r)) {
        finish('kotb', 20);  // he takes a knee
        return;
      }
      ps.carrier = r;
      ps.gotY = r.y;  // picked up where it rolled to: the momentum rule (finishReturn)
      G.state = 'live';
      ps.t = 0;
      snd('catch');
    }
  }

  function kickTick(dt) {
    if (ps.onk) return onsideTick(dt);
    if (ps.roll) return rollTick(dt);
    const a = ps.air;
    a.t += dt;
    if (kickClock()) G.clock = Math.max(0, G.clock - dt);  // the game clock runs while a punt or field goal is in the air (3.31)
    if (ps.kick && ps.kick.type === 'fg' && !AUTO && !QUIET && a.t < 1.6) fgRush(dt, 1 - a.t / 1.6);  // the rush carries on as the ball goes, and dies away
    const s = Math.min(1, a.t / a.T);
    a.x = lerp(a.x0, a.x1, s);
    a.y = lerp(a.y0, a.y1, s);
    a.z = 0.3 + a.h * 4 * s * (1 - s);
    const post = ps.kick && ps.kick.post;
    if (post && s >= post.s) {
      /* it has met the upright: on through and a little inward when the kick is good, back out toward the field and
         wide when it is not, falling as it goes */
      const good = ps.kick.arg, out = a.y1 > a.y0 ? 1 : -1, tau = (s - post.s) * a.T;
      a.rvx = good ? -post.sg * 2.6 : post.sg * 2.2;
      a.rvy = good ? out * 7 : -out * 3.4;
      a.rvz = (good ? 1.5 : 0.6) - 14 * tau;
      a.x = FW / 2 + post.sg * 3.1 + a.rvx * tau;
      a.y = post.y + a.rvy * tau;
      a.z = Math.max(0.2, 0.3 + a.h * 4 * post.s * (1 - post.s) + (good ? 1.5 : 0.6) * tau - 7 * tau * tau);
      if (!post.hit) {
        post.hit = true;
        if (!AUTO && !QUIET) {
          snd('doink', { x: a.x });
          buzz(30);
          toast(good ? 'Off the upright, and in!' : 'Off the upright!');
          if (PG.audio) PG.audio.crowd.ooh(1);  // the whole stadium, whichever side it is on
        }
      }
    }
    const punt = ps.mode === 'kick' && ps.ret && ps.kick && ps.kick.type === 'punt' && !ps.kick.arg.tb;
    if (puntComesDown(dt, punt, a, s)) return;
    if (kickoffComesDown(dt, a, s)) return;
    if (s >= 1 && ps.kick.live) {
      /* the blocked field goal, loose behind the line */
      const k = ps.qb, dir = G.dir;
      ps.air = null;
      ps.fum = { t: 0, by: k, forced: null, blk: true, pat: G.patKick != null };
      ps.loose = { x: a.x1, y: a.y1, z: 1.2, vx: rnd(-4, 4), vy: -dir * rnd(2, 7), vz: rnd(2, 4.5) };
      ps.carrier = null;
      for (const p of P) if (p.team === G.poss && p !== k && Math.abs(p.sy - ps.los) < 2.2) p.stun = 0.5;  // the line has its back to it: a beat to turn round, while the rushers are already running at it
      G.state = 'live';
      ps.t = 0;
      snd('hit', { power: 0.5 });
      if (!AUTO && !QUIET) {
        toast('Blocked! The ball is loose');
        if (PG.audio) PG.audio.crowd.ooh(1);
        buzz(40);
      }
      return;
    }
    if (s >= 1) {
      const k = ps.kick;
      if (k.post && !AUTO && !QUIET) ps.loose = { x: a.x, y: a.y, z: a.z, vx: a.rvx, vy: a.rvy, vz: a.rvz };  // the ball is still coming down off the post: it lands and bounces while the officials signal
      ps.air = null;
      finish(k.type, k.arg);
    }
  }

  /* the cover men across the receivers' 40 (2.68, the rule exactly): five each side of the ball, on each side two
     outside the numbers and two between the numbers and the hash marks, the fifth inside the hash. Yards from the
     middle of the field; the numbers are 7 to 9 yards in from the sideline, the hash marks 23.6. (They were spread
     evenly, which put the second man from each sideline on the numbers.) */
  const KO_X = [-23, -20.5, -10, -5, -1.5, 1.5, 5, 10, 20.5, 23];
  const KO_COVER = ['DE1', 'DT1', 'OLB1', 'CB1', 'SS', 'MLB', 'FS', 'CB2', 'OLB2', 'DT2', 'DE2'], KO_FRONT = ['LT', 'LG', 'C', 'RG', 'RT'], KO_MID = ['TE', 'FB', 'X', 'S'];

  function beginKickoff(recv, free, onside) {
    scr.innerHTML = '';
    const stood = stoodNow();
    // NFL 6-1-3: the same setup zone and release apply after a safety.
    const back = G.koBack || 0;  // kicked again after offside on the kicking team: five yards further back
    G.koBack = 0;
    const kt = 1 - recv, dir = recv === 0 ? 1 : -1, own = recv === 0 ? 0 : 100, ky = own + dir * ((free ? 80 : 65) + back), dyn = !window.PG_KOOLD;
    G.dir = dir;
    G.op = { n: 'Kickoff', cat: 'special' };
    G.dp = DEF[0];
    P = [];
    G.me = null;
    G.sel = null;
    let j = 0;
    KO_COVER.forEach((r, i) => {
      const k = i === 5, m = dyn ? mkP(kt, r, k ? FW / 2 : FW / 2 + KO_X[j++], k ? ky + dir * 3 : own + dir * 40.6) : mkP(kt, r, 4 + i * (FW - 8) / 10, ky + dir * (k ? 4 : 1));
      m.asg = 'rush';
      if (k) asSpec(m, 'K');
    });
    const fy = dyn ? 34.4 : free ? 67 : 52, my = dyn ? [32.4, 31, 31, 32.4] : free ? [46, 46, 46, 46] : [31, 31, 31, 31];  // 2.68: five on their 35 (the 2026 rule; it was seven), the other four in the zone behind it
    KO_FRONT.forEach((r, i) => mkP(recv, r, (dyn ? 11 : 8) + i * (FW - (dyn ? 22 : 16)) / 4, own + dir * fy));
    const mine = recv === 0 && G.lock && G.kr;  // a career receiver is the man back deep: he and the other receiver swap places
    KO_MID.forEach((r, i) => mkP(recv, mine && r === 'X' ? 'Z' : r, (dyn ? 4 : 10) + i * (FW - (dyn ? 8 : 20)) / 3, own + dir * my[i]));
    mkP(recv, 'RB', FW / 2 - 7, own + dir * (dyn ? 8 : free ? 28 : 14));
    const ret = mkP(recv, mine ? 'X' : 'Z', FW / 2 + (dyn ? 5 : 0), own + dir * (free ? 16 : 4));
    if (mine) G.me = G.sel = ret;
    const ly = clamp(own + dir * (free ? rnd(12, 26) : rnd(-2, 10)) - along(-dir) * 0.3 * dir, -9, 109), lx = clamp(FW / 2 + rnd(-12, 12) + across() * 0.3, 6, FW - 6);  // the wind on the kick (it goes toward the receivers' goal, -dir)
    ps = { t: 0, mode: 'ko', offTeam: recv, qb: null, carrier: null, thrown: false, air: null, caught: false, handoff: true, open: true, turnover: true, think: 0, scr: false, runner: null, recs: [], pa: false,
      los: ky, fd: ky, bx: FW / 2, drop: null, kick: null, passer: null, tgt: null, tackler: null, ret, land: ly, ko: { x: lx, y: ly, tb: (ly - own) * dir <= 0, short: (ly - own) * dir > 20, dyn, free: !!free, back } };
    if (onside) onsideSpots(false);
    if (stood) walkOn(stood);
    G.state = 'pre';
    G.preT = 0;
    G.kGo = null;
    camUpd(0, true);
    toast(onside ? 'Onside kick!' : mine ? 'Kickoff · you are back deep' : free ? 'Free kick from the 20' : 'Kickoff');
    snd('roll', { dur: 1.42 });  // the drum line builds to the kick, which comes a second and a half after the teams line up
    if (PG.audio && !AUTO && !QUIET) PG.audio.crowd.kickoff();  // and the crowd's long "ohhh" with it
    updHud();
  }

  function kickNow() {
    G.timeoutTaken = false;
    G.pn = (G.pn || 0) + 1;
    if (!AUTO && !QUIET) clearCards(true);
    const k = ps.ko;
    REC.length = 0;
    const t0 = kickGoTake() || 0;  // the run-up had started on its own (2.49): the kick carries on from there
    if (k.onside) return onsideKick(t0);
    /* 2.69: about three kicks in ten that come down four or more yards out are driven low and hit the turf in the
       landing zone, then skip on toward the goal line (see rollTick). Its own dice: only games someone plays get here. */
    const own = ps.offTeam === 0 ? 0 : 100, out = (k.y - own) * (ps.offTeam === 0 ? 1 : -1);
    const d = Math.abs(k.y - ps.los);
    k.bnc = k.dyn && !k.tb && !k.short && !k.oob && out >= 4 && Math.random() < 0.3;
    ps.air = { x0: FW / 2, y0: ps.los, x1: k.x, y1: k.y, t: t0, T: (k.bnc ? 2.1 + d * 0.012 : 2.6 + d * 0.016) + t0, h: k.bnc ? 6 : 15, kick: true, x: FW / 2, y: ps.los, z: 0 };
    G.state = 'kicka';
    snd('kick');
    if (PG.audio && !AUTO && !QUIET) PG.audio.crowd.cheer(0.45, 1.6);
    if (G.q === 3 && !G.voHalf) {
      G.voHalf = true;
      vo('half.back', { pri: 0 });
    } else vo('kickoff', { pri: 0 });
    if (G.q === 3 && !G.paBack && !AUTO && !QUIET && PG.audio) {
      G.paBack = true;  // the second half: the home side is welcomed back out (3.32)
      const h = G.tm[G.home || 0];
      PG.audio.pa('Ladies and gentlemen, please welcome back your ' + TEAMS[h].name + '!', { announcer: true, wait: 2.8, clips: ['pa.back.' + vk(h)] });
    }
  }

  /* A kickoff nobody sees (simulations, and the drives a career plays out of sight): 2.68. It used to be a touchback
     every time, so every such drive began at the 35. Now the league's 2025 mix under the current rules: about one in
     five kicked into the end zone in the air (the touchback at the 35, already spotted), one in fifty short of the
     landing zone or out of bounds (their 40), and the rest fielded between three yards deep and their 10 and brought
     back about 26 yards, now and then a lot further. That starts the drive near the 31 on the average, as it did in
     2025 (30.6 to 31.0 depending on the count). */
  function simKick(t, free) {
    const u = rnd(), at = y => setBall(t, t === 0 ? y : 100 - y, FW / 2);
    if (free) return at(u < .02 ? 50 : Math.round(rnd(12, 20) + rnd(12, 25)));
    if (u < 0.2) return;
    if (u < 0.22) return at(40);
    const caught = rnd(-3, 10), ret = 17 + rnd() * 15 + (rnd() < 0.05 ? rnd(10, 35) : 0);
    at(Math.round(clamp(caught + ret, 1, 85)));
  }

  /* Career: play the snaps the user's unit is not on the field for, headless, until their unit is back on. */
  /* Plays out drives nobody is controlling: the other unit's, or (own = true) one drive of your own unit that the
     coach has you watching from the sideline. */
  /* res: a drive that was being watched until Skip drive was tapped (who has it, the score when it began, the plays so
     far), so the result line counts all of it; with a play still running (not 'dead'), that play is finished first. */
  function simDrives(own, res) {
    const was = AUTO, t = res ? res.t : G.poss, s0 = res ? res.s0 : G.score.slice(), n0 = res ? res.n : G.possN;
    let plays = res ? res.plays : 0, over = false, guard = 0, mid = !!res && !!ps && (G.state === 'pre' || G.state === 'live' || G.state === 'kicka');
    AUTO = true;
    QUIET = true;
    G.watch = false;
    while (mid || (!over && guard++ < 300 && (own ? G.possN === n0 : (G.lockSide === 'off') !== (G.poss === 0)))) {
      if (mid) {
        mid = false;
        G.me = G.sel = null;
        if (G.state === 'pre') snap();  // lined up: snapped where they stand
      } else {
        if (G.poss === t) plays++;
        G.op = cpuOff(G.poss);
        G.dp = cpuDef();
        if (G.kr && !own && G.poss === 1 && G.op.n === 'Punt') {
          G.liveP = { op: G.op, dp: G.dp };  // they are punting: you are their returner, so this one is played live
          break;
        }
        if (G.op.quick) quickPlay();
        else {
          G.flip = !!G.flipNext && G.op.cat !== 'special';
          G.flipNext = false;
          setupPlay();
          G.state = 'pre';
          snap();
        }
      }
      let n = 0;
      while (G.state !== 'dead' && n++ < 4000) {
        if (G.state === 'live') tick(0.02);
        else if (G.state === 'kicka') kickTick(0.02);
        else break;
      }
      if (G.state !== 'dead' && ps) {
        G.state = 'live';
        ps.carrier = null;
        ps.air = null;
        finish('inc');
      }
      over = advance();
    }
    AUTO = was;
    QUIET = false;
    P = [];
    ps = null;
    G.me = null;
    const mine = t === 0, pts = G.score[t] - s0[t], other = G.score[1 - t] - s0[1 - t];
    let big, sub;
    if (pts >= 6) {
      big = mine ? 'Touchdown!' : `${ab(t)} touchdown`;
      sub = `${tname(t)} · ${plays}-play drive`;
    } else if (pts === 3) {
      big = mine ? 'Field goal' : `${ab(t)} field goal`;
      sub = `${tname(t)} · ${plays}-play drive`;
    } else if (other > 0) {
      big = mine ? 'Turnover' : 'Defense scores!';
      sub = `${tname(1-t)} +${other}`;
    } else {
      big = mine ? 'Drive stalls' : 'Defense holds';
      sub = G.liveP ? `${ab(1)} punt · get back deep` : G.last || '';
    }
    G.state = 'dead';
    G.deadT = 2.3;
    banner(big, own ? 'You watched this one from the sideline' : sub, 2100);
    updHud();
    /* the booth sums the drive up in a line: it was played out of sight */
    if (pts >= 6) vo('td.team.' + tab(t), { pri: 2 });
    else if (pts === 3) vo('fg.good', { pri: 2 });
    else if (other > 0) vo(other >= 6 ? 'td.return' : 'safety', { pri: 2 });
    else if (chance(0.7)) {
      vo('drive.stop');
      analyst('a.stop', 0.3);
    }
    if (pts || other) voScore(pts ? t : 1 - t, s0);
    if (pts >= 6 && mine) {
      confetti(0);
      snd('fanfare');
      react(0, 1.2, 4);
    } else if (pts >= 6) react(1, 1, 3);
    else if (pts === 0 && !mine) react(0, 0.5, 2);
  }

