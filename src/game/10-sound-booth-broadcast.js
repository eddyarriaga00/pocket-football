/* src/game/10-sound-booth-broadcast.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- sound and feedback ---------- */
  /* sounds are synthesized in audio.js */
  function snd(type, opts) {
    if (AUTO || QUIET) return;
    if (G && G.net && !G.netGuest) netSfx('s', type, opts);  // head to head: the friend's phone plays it too (2.51)
    const a = PG.audio;
    if (a) a.play(type, opts);
  }

  /* a short buzz on phones that can vibrate (most Android browsers; iPhones cannot from a web page) */
  let touched = false;  // browsers refuse to vibrate before the first tap
  addEventListener('pointerdown', () => {
    touched = true;
  }, { capture: true, once: true });

  function buzz(pattern) {
    if (AUTO || QUIET || SET.hap === false) return;
    if (IN.mode === 'pad') return rumble(pattern);
    if (!touched || !navigator.vibrate) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;  // a scripted tap is not a real one: the browser would refuse and log an error
    try {
      navigator.vibrate(pattern);
    } catch (_) {}
  }

  /* the same buzz as a controller's rumble: a pattern's buzzing parts added up, harder the longer it is */
  function rumble(pattern) {
    const va = GP.gp && GP.gp.vibrationActuator;
    if (!va || !va.playEffect) return;
    const ms = Array.isArray(pattern) ? pattern.reduce((t, v, i) => t + (i % 2 ? 0 : v), 0) : +pattern || 30;
    try {
      const r = va.playEffect('dual-rumble', { duration: Math.min(450, ms), strongMagnitude: clamp(ms / 160, 0.2, 0.9), weakMagnitude: clamp(ms / 100, 0.3, 1) });
      if (r && r.catch) r.catch(() => {});
    } catch (_) {}
  }

  /* ---------- the booth ----------
     What the two commentators say, and when. Their clips, and the rules for who may talk over whom, are in
     js/audio.js; this is the editorial side: which line fits the moment, and how often it is worth saying. All of it
     is cosmetic, so it uses Math.random and never the game's own generator (a seeded test run must not change
     because someone is listening), and none of it happens in simulated games or in practice. */
  const chance = p => Math.random() < p;
  const tab = t => vk(G.tm[t]);  // in the booth's keys
  const voSaid = {};
  let voClock = 0, voAn = -99;  // seconds of football the booth has sat through (step() counts them), and when the analyst last spoke

  /* Ask the booth for a line. o.every: not the same call again within that many seconds; the rest of o is the booth's
     own (see booth.say in js/audio.js). Returns whether it will be said. */
  /* the viewer skipped a cutscene, a replay or a drive: the booth drops what it had lined up about it (audio.js
     booth.catchUp), so the next call is about what is on screen */
  function voSkip() {
    if (PG.audio && PG.audio.catchUp) PG.audio.catchUp(true);
  }

  function vo(call, o) {
    if (AUTO || QUIET || G.drill || !PG.audio || !PG.audio.call) return false;
    if (o && o.every) {
      if (voClock - (voSaid[call] === undefined ? -1e9 : voSaid[call]) < o.every) return false;
      voSaid[call] = voClock;
    }
    if (G && G.net && !G.netGuest) netSfx('v', call, o);
    return PG.audio.call(call, o);
  }

  /* The analyst: p is how likely he is to speak. He waits for the play-by-play man to finish, and he leaves a few
     seconds between his own remarks unless the moment is a big one (o.big). */
  function analyst(call, p, o) {
    if (AUTO || QUIET || G.drill || !chance(p) || (voClock - voAn < 9 && !(o && o.big))) return;
    voAn = voClock;
    vo(call, Object.assign({ pri: 0, keep: true, ttl: 7 }, o));
  }

  /* after a scoring drive: how long it was, some of the time, and the analyst on why it worked */
  function voDrive(team, colour) {
    const d = G.lastScore && G.lastScore.team === team ? G.lastScore.drive : null;
    if (!d) return analyst(colour, 0.6, { big: true, ttl: 8 });
    const long = d.plays >= 10 || d.secs >= 240, quick = d.plays <= 3;
    if (long && chance(0.6)) vo('drive.long', { ttl: 9 });
    else if (quick && chance(0.6)) vo('drive.quick', { ttl: 9 });
    else if (d.plays <= 16 && chance(0.5)) vo('drive.plays.' + d.plays, { ttl: 9 });
    analyst(long ? 'a.drive' : quick ? 'a.quick' : colour, 0.65, { big: true, ttl: 10 });
  }

  /* after points: what they did to the game. s0 is the score before the play that brought them. */
  function voScore(t, s0) {
    if (!s0) return;
    const m0 = s0[t] - s0[1 - t], m1 = G.score[t] - G.score[1 - t];
    const call = m1 === 0 ? 'score.tie' : m0 <= 0 && m1 > 0 ? 'score.lead' : m0 > 0 ? (chance(0.4) ? 'score.extend' : '') : chance(0.6) ? 'score.cut' : '';
    if (!call) return;
    vo(call, { ttl: 10 });
    if (m0 <= 0) analyst('a.lead', 0.5, { big: true, ttl: 12 });
  }

  /* Before the snap: the down and distance, some of the time ("Third and six."), and what the moment means. A first
     down was already called when it was made, so it is only said to open a drive. */
  function voPre() {
    if (AUTO || QUIET || G.drill || !ps) return;
    const d = G.down, n = Math.max(1, Math.round(G.togo)), toGoal = G.poss === 0 ? 100 - G.los : G.los, goal = toGoal <= G.togo + 0.5, kick = ps.mode === 'kick', dr = G.drive || {};
    if (G.q === 3 && !G.voHalf) {
      G.voHalf = true;  // a career has no kickoff to say it over
      if (vo('half.back', { pri: 0 })) return;
    }
    /* the stadium announcer (3.32): the last minute of each half, and a third down for the visitors gets the crowd going */
    if (PG.audio && PG.audio.pa) {
      const h = (G.q === 2 || G.q === 4) && !G.ot && G.clock <= 60 && G.clock > 0 ? G.q : 0;
      if (h && !(G.paMin || (G.paMin = {}))[h]) {
        G.paMin[h] = true;
        PG.audio.pa(`One minute remaining in the ${h === 2 ? 'half' : 'game'}.`, { announcer: true, wait: 0.2, clips: [h === 2 ? 'pa.min.half' : 'pa.min.game'] });
      } else if (d === 3 && !kick && G.poss !== (G.home || 0) && G.try2 == null && voClock - (G.paThird == null ? -1e9 : G.paThird) > 150 && chance(0.6)) {
        G.paThird = voClock;
        PG.audio.pa("It's third down! Let's get loud!", { announcer: true, wait: 0.3, clips: ['pa.third'] });
        if (PG.audio.crowd && PG.audio.crowd.cheer) PG.audio.crowd.cheer(0.5, 2.5);
      }
    }
    if (G.q === 4 && G.clock < 60 && Math.abs(G.score[0] - G.score[1]) <= 8 && !G.voLate) {
      G.voLate = true;
      vo('late');
      analyst('a.close', 1, { big: true, ttl: 9 });
      return;
    }
    if (kick && G.op.n === 'Field Goal' && G.patKick == null) {
      const yards = Math.round(toGoal + (ps && ps.fck ? 10 : 17));
      const call = yards >= 50 ? 'fg.long' : yards <= 30 ? 'fg.short' : '';
      if (call && vo(call, { every: 45, ttl: 3 })) return;
    }
    if (!kick && d === 1 && G.try2 == null) {
      const call = toGoal >= 95 ? 'field.backed' : Math.abs(toGoal - 50) <= 2 ? 'field.mid' : '';
      if (call && vo(call, { every: 75, ttl: 3 })) return;
    }
    if (toGoal < 20 && !goal && !kick && dr.plays > 1 && !dr.voRz) {
      dr.voRz = true;  // the first snap inside the twenty on this drive
      if (chance(0.7)) {
        vo('redzone', { pri: 0 });
        analyst('a.redzone', 0.35);
        return;
      }
    }
    const num = k => (n <= 10 && chance(0.6) ? `down.${k}n.${n}` : '');
    let call = '';
    if (kick) call = d === 4 && chance(0.5) ? (goal ? 'down.4g' : num(4) || 'down.4') : '';
    else if (d === 1) call = goal ? 'down.1g' : dr.plays <= 1 && chance(0.45) ? 'down.1' : '';
    else if (d === 2) call = goal ? (chance(0.7) ? 'down.2g' : '') : chance(0.6) ? '' : num(2) || (n <= 3 ? 'down.2s' : n <= 7 ? 'down.2m' : 'down.2l');
    else if (d === 3) call = goal ? 'down.3g' : chance(0.15) ? '' : num(3) || (n <= 2 ? 'down.3s' : n <= 6 ? 'down.3m' : 'down.3l');
    else call = 'down.4go';
    if (!call) return;
    vo(call, { pri: d >= 3 ? 1 : 0, ttl: 2.5 });
    if (d === 3 && !goal) analyst('a.third', 0.22);
    else if (d === 4 && !kick) analyst('a.fourth', 0.5, { big: true });
  }

  /* ---------- broadcast graphics ----------
     Two cards across the top of the picture, the way a broadcast puts them up: a player's line in this game after a
     touchdown or a big play (yours, in a career), and both teams' numbers when they change ends after the first and
     third quarters. Short, in team colors, a plain fade in and out; never in simulations or practice. */
  let bcT = 0, bcAt = -1e9;
  const inkOn = hex => {
    // white on a dark team color, near-black on a light one (WCAG luminance)
    const v = parseInt(String(hex).slice(1), 16), ch = k => {
      const c = ((v >> k) & 255) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * ch(16) + 0.7152 * ch(8) + 0.0722 * ch(0) < 0.19 ? '#fff' : '#06101f';
  };
  const bcEsc = x => String(x).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const bcLive = () => !AUTO && !QUIET && !G.drill && !!G.ros && !!G.stats && G.state !== 'menu' && G.state !== 'over';  // a card on a timer may find the game gone

  /* A card that comes up a moment after a play belongs to that play: if the next one has been snapped by then (a skipped
     replay, a quick huddle), or the ball is live, it is dropped instead of covering the wrong play. */
  function later(fn, ms, miss) {
    const n = G.pn || 0, g0 = G;  // 3.69: and the same game (a touchdown's card turned up in a game started within two seconds of it)
    setTimeout(() => {
      if (G !== g0) return;  // another game: neither it nor its fallback
      if (!G.ros || (G.pn || 0) !== n || G.state === 'live' || G.state === 'kicka') return miss && miss();
      fn();
    }, ms);
  }

  /* what the last play left on the screen comes down: its banner and the small note over the field (and, at the snap,
     the broadcast card too) */
  function clearCards(all) {
    clearTimeout(bT);
    clearTimeout(tT);
    $('#banner').classList.remove('on');
    $('#toast').classList.remove('on');
    if (all) bcHide();
  }

  function bcShow(html, ms) {
    if (!bcLive()) return;
    const e = $('#bcast');
    if (!e) return;
    e.innerHTML = html;
    e.className = 'on';
    app.classList.add('bcon');  // the career stat line under the scorebug steps aside: the card says the same and more
    bcAt = performance.now();
    clearTimeout(bcT);
    bcT = setTimeout(bcHide, ms);
  }

  function bcHide() {
    clearTimeout(bcT);
    const e = $('#bcast');
    if (e) e.className = '';
    app.classList.remove('bcon');
  }

  const ROLE_NAME = { X: 'WR', Z: 'WR', S: 'WR', S2: 'WR' };  // the formation's letters, as a broadcast names them

  // one man's line in this game, from the box score
  function boxLine(b) {
    const n = k => b[k] || 0, out = [];
    if (b.att) out.push(`${n('comp')}/${b.att}`, `${n('pyd')} YDS`, ...(n('ptd') ? [`${b.ptd} TD`] : []), ...(n('pint') ? [`${b.pint} INT`] : []));
    if (b.rec) out.push(`${b.rec} REC`, `${n('recyd')} YDS`);
    if (b.car && !b.att) out.push(`${b.car} CAR`, `${n('ryd')} YDS`);
    if (n('td') && !b.att) out.push(`${b.td} TD`);
    return out.join(' · ');
  }

  /* the name on a card: with the career player's nickname, when he has one */
  const shownName = p => (p.nick ? `\u201c${p.nick}\u201d ${p.name}` : p.name);

  /* the booth calls the career player by his nickname after a touchdown of his (captions only: the recorded voices
     never say a name). Its own dice: a line must never change a game. */
  function nickCall(p) {
    if (!p || !p.nick || AUTO || QUIET) return;
    const n = p.nick, l = [`${n} with the touchdown strike.`, `That is why they call him ${n}.`, `${n} does it again.`, `Another one from ${n}.`];
    later(() => capSay(l[Math.floor(Math.random() * l.length)], 2.8), 4200);
  }

  /* 3.73: the team's helmet at the head of a card's team line, as a broadcast's lower third carries the logo */
  const bcHelm = t => {
    const u = window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(t) : '';
    return u ? `<img class="bch" src="${u}" alt="">` : '';
  };

  function playerCard(p, tag) {
    if (!bcLive()) return;
    const b = p && G.box && G.box[p.team + p.role], line = b && boxLine(b);
    if (!line) return;
    const t = TEAMS[G.tm[p.team]];
    bcShow(`<div class="bcard" style="--c:${t.c1};--k:${inkOn(t.c1)}"><b>${p.num}</b><div><strong>${bcEsc(shownName(p))}</strong><span>${bcHelm(t)}${bcEsc(t.name)} · ${bcEsc(p.sty || ROLE_NAME[p.role] || String(p.role).replace(/\d+$/, ''))}${tag ? ' · ' + tag : ''}</span><em>${line}</em></div></div>`, 4200);
  }

  /* one tracking number for a player: big on the left in his team's color, what it is, and the play it came from */
  /* ---------- the play grade ----------
     After every snap a career player is part of, a letter and the reason, the way the broadcast grades a player
     snap by snap: what he did with the ball, or for a receiver, whether he got open and held on to it. Handoffs he
     was not part of, run plays for a receiver, and snaps he sat out are not graded. The letters average into a
     game grade on his stat line. Chemistry with his partner moves with the same reads. */
  const GRP = { 'A+': 4.3, A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, F: 0 };
  const gradeOfPts = v => Object.entries(GRP).reduce((b, e) => (Math.abs(e[1] - v) < Math.abs(b[1] - v) ? e : b))[0];
  function gradeSnap() {
    const g = ps.gr, me = G.me, m = G.my;
    g.done = true;
    if (!me) return;
    const d = k => (m[k] || 0) - (g.my[k] || 0), td = G.score[0] - g.sc >= 6, qb = me === ps.qb;
    const lostFum = !!ps.fum && ps.fum.by === me && ps.turnover && !ps.fum.muff;
    const yds = qb ? d('pyd') + d('ryd') : d('recyd') + d('ryd'), first = !td && yds >= g.togo - 0.05, late = g.down >= 3;
    let gr = null, why = '';
    if (qb) {
      if (d('pint') > 0) [gr, why] = ['F', 'Interception'];
      else if (lostFum) [gr, why] = ['F', 'Fumble'];
      else if (G.last === 'Sack!' && ps.carrier === me) [gr, why] = ['D', 'Held it, took a sack'];
      else if (td && (d('ptd') > 0 || d('rtd') > 0)) [gr, why] = ['A+', d('ptd') > 0 ? 'Touchdown pass' : 'Ran it in'];
      else if (d('comp') > 0) [gr, why] = yds >= 20 ? ['A', 'Big-time throw'] : first ? ['A-', late ? 'Converted on ' + ORD[g.down - 1] + ' down' : 'Moved the chains'] : late ? ['C', 'Short of the sticks'] : yds >= 6 ? ['B', 'On time, on target'] : ['B-', 'Checkdown'];
      else if (d('att') > 0) [gr, why] = !ps.tgt ? ['C+', 'Threw it away'] : (ps.thrOpen || 0) >= 3 ? ['D', 'Missed an open man'] : (ps.cpT || 0) >= 0.62 ? ['C+', 'On the money, not caught'] : ['C-', 'Forced it into coverage'];
      else if (d('car') > 0) [gr, why] = first ? ['A-', 'Picked it up with his legs'] : yds >= 8 ? ['B+', 'Made something of nothing'] : yds > 0 ? ['C+', 'Scrambled for a few'] : ['C-', 'Nowhere to go'];
    } else {
      const mine = ps.tgt === me;
      if (lostFum) [gr, why] = ['F', 'Fumble'];
      else if (td && (d('rectd') > 0 || d('rtd') > 0)) [gr, why] = ['A+', 'Touchdown'];
      else if (d('rec') > 0) [gr, why] = yds >= 20 ? ['A', 'Big play'] : ps.toe ? ['A-', 'Toe tap at the line'] : first ? ['A-', late ? 'Converted on ' + ORD[g.down - 1] + ' down' : 'Moved the chains'] : late ? ['C+', 'Short of the sticks'] : yds >= 5 ? ['B', 'Caught it, got upfield'] : ['B-', 'Short catch'];
      else if (mine && ps.turnover) [gr, why] = ['C-', 'Picked off on his route'];
      else if (mine && ps.oob) [gr, why] = ps.oob === 'Only one foot in' ? ['C', 'One foot in'] : ['D', 'Stepped out before the catch'];
      else if (mine && (ps.cpT || 0) >= 0.62) [gr, why] = ['D', 'Dropped it'];
      else if (mine && ps.thrown) [gr, why] = ['C', 'Contested, broken up'];
      else if (d('car') > 0) [gr, why] = first ? ['A-', 'Moved the chains'] : yds >= 6 ? ['B', 'Good run'] : ['C', 'Stopped short'];
      else if (ps.thrown && ps.mode === 'pass') [gr, why] = (ps.meOpen || 0) >= 3.5 ? ['B', 'Got open, not thrown to'] : (ps.meOpen || 0) < 1.6 ? ['C', 'Blanketed in coverage'] : ['C+', 'Ran his route'];
    }
    /* chemistry: every ball thrown between him and his partner */
    if (ps.thrown && ps.passer && ps.tgt && chemOf(ps.passer, ps.tgt) !== undefined && G.mate && ((ps.passer === me && ps.tgt.role === G.mate.role) || (ps.tgt === me && ps.passer.role === G.mate.role))) {
      const L = G.mateLog;
      L.att++;
      if (d('rec') > 0 || d('comp') > 0) {
        L.comp++;
        L.yds += Math.max(0, yds);
        if (td) L.td++;
      } else if (ps.turnover) L.int++;
      else if ((ps.cpT || 0) >= 0.62 && !ps.oob) L.drop++;
    }
    if (!gr) return;
    const v = GRP[gr], P0 = G.pgr;
    P0.n++;
    P0.sum += v;
    if (!P0.best || v > GRP[P0.best[0]]) P0.best = [gr, why];
    if (!P0.worst || v < GRP[P0.worst[0]]) P0.worst = [gr, why];
    hudKey = '';
    const el = $('#pgr');
    if (!el) return;
    el.className = v >= 3.6 ? 'g-hi' : v >= 2.6 ? 'g-ok' : v >= 1.6 ? 'g-mid' : 'g-lo';  // own names: .mid is the score bug's middle
    el.innerHTML = `<b>${gr}</b><span>${why}</span>`;
    el.hidden = false;
    clearTimeout(gradeSnap.t);
    gradeSnap.t = setTimeout(() => (el.hidden = true), 3200);
  }
  const pgAvg = () => (G.pgr && G.pgr.n ? gradeOfPts(G.pgr.sum / G.pgr.n) : '');

  function statCard(p, big, what, play) {
    if (!bcLive() || !p) return;
    const t = TEAMS[G.tm[p.team]];
    bcShow(`<div class="bcard num" style="--c:${t.c1};--k:${inkOn(t.c1)}"><b>${big}</b><div><strong>${bcEsc(shownName(p))} #${p.num}</strong><span>${bcHelm(t)}${what}</span><em>${bcEsc(play)}</em></div></div>`, 4600);
  }

  /* Around the league at a quarter break: the other games this week, as far as they have got. Their finals were played
     out before kickoff (league.js preWeek), so a score here is a step on the way to the one in the standings later.
     Your division's games first. */
  const STEPS = [0, 3, 6, 7, 10, 13, 14, 16, 17, 20, 21, 23, 24, 27, 28, 30, 31, 34, 35, 37, 38, 41, 42, 44, 45, 48, 49, 52];
  function partial(final, q) {
    const want = final * q / 4;
    let s = 0;
    for (const v of STEPS) if (v <= want + 1.5 && v <= final) s = v;
    return s;
  }

  function aroundCard(q) {
    if (!bcLive() || !G.around || !G.around.length) return;
    const me = TEAMS[G.tm[0]], mine = g => TEAMS[g[0]].conf === me.conf && TEAMS[g[0]].div === me.div ? 0 : 1;
    const games = G.around.slice().sort((a, b) => mine(a) - mine(b)).slice(0, 4), row = ([a, sa, b, sb]) => `<tr><td>${partial(sa, q)}</td><th>${TEAMS[a].ab} · ${TEAMS[b].ab}</th><td>${partial(sb, q)}</td></tr>`;
    bcShow(`<div class="bstats"><div class="bh"><small>Around the league · end of Q${q}</small></div><table>${games.map(row).join('')}</table></div>`, 5200);
  }

  /* a career high, passed during this game: once a stat, and only once the old one was worth beating */
  const HIGHS = { pyd: ['passing yards', 120], ptd: ['touchdown passes', 2], comp: ['completions', 10], recyd: ['receiving yards', 60], rec: ['catches', 4], rectd: ['touchdown catches', 1], ryd: ['rushing yards', 30], kry: ['kick return yards', 40] };
  function highCheck() {
    const h = G.highs, my = G.my, me = G.me;
    if (!h || !my || !me) return;
    /* a league single-game record, passed live (career.js hands over the marks: { stat: [mark, name] }) */
    for (const k in G.recs || {}) if ((my[k] || 0) > G.recs[k][0] && !(G.hiSaid || (G.hiSaid = {}))['r' + k]) {
      G.hiSaid['r' + k] = G.hiSaid[k] = 1;
      const who = { team: 0, name: me.name, num: me.num }, v = my[k], [old, by] = G.recs[k];
      later(() => statCard(who, String(v), 'League record · ' + (HIGHS[k] ? HIGHS[k][0] : k), `past ${by}'s ${old}`), 2600);
      later(() => snd('applause', { level: 0.8, dur: 3 }), 2700);
      return;
    }
    for (const k in HIGHS) if ((my[k] || 0) > (h[k] || 0) && (h[k] || 0) >= HIGHS[k][1] && !(G.hiSaid || (G.hiSaid = {}))[k]) {
      G.hiSaid[k] = 1;
      const who = { team: 0, name: me.name, num: me.num }, v = my[k], old = h[k];
      later(() => statCard(who, String(v), 'Career high · ' + HIGHS[k][0], `the old one was ${old}`), 2600);
      return;  // one a play
    }
  }

  /* third down: how often the side with the ball has made it today */
  function thirdCard() {
    const t3 = G.third && G.third[G.poss];
    if (!bcLive() || !t3 || !t3[0] || performance.now() - bcAt < 7000) return;
    const t = TEAMS[G.tm[G.poss]];
    bcShow(`<div class="bcard num" style="--c:${t.c1};--k:${inkOn(t.c1)}"><b>3rd</b><div><strong>Third down · ${t.ab}</strong><span>${bcHelm(t)}${t3[1]} of ${t3[0]} today</span><em>${downTxt()}</em></div></div>`, 3600);
  }

  function teamStatsCard(title) {
    if (!bcLive()) return;
    const s = G.stats, t0 = TEAMS[G.tm[0]], t1 = TEAMS[G.tm[1]], row = (l, a, b) => `<tr><td>${a}</td><th>${l}</th><td>${b}</td></tr>`;
    bcShow(`<div class="bstats"><div class="bh"><span style="--c:${t0.c1};--k:${inkOn(t0.c1)}">${t0.ab}</span><small>${title}</small><span style="--c:${t1.c1};--k:${inkOn(t1.c1)}">${t1.ab}</span></div>
  <table>${row('Total yards', s[0].pass + s[0].rush, s[1].pass + s[1].rush)}${row('Passing', s[0].pass, s[1].pass)}${row('Rushing', s[0].rush, s[1].rush)}${row('Completions', `${s[0].comp}/${s[0].att}`, `${s[1].comp}/${s[1].att}`)}${row('Turnovers', s[0].to, s[1].to)}</table></div>`, 5600);
  }

  /* the stadium announcer when the home side scores (3.32): he says it over the crowd, after the booth's call */
  function paScore(t, key, text, wait) {
    const h = G.home || 0;
    if (t !== h || !PG.audio || !PG.audio.pa) return;
    PG.audio.pa(text, { announcer: true, wait, clips: [key + '.' + tab(h)] });
  }

  /* The call of the play that just ended: the play-by-play man says what happened, and the analyst, some of the time,
     says why. `good` is the kick's result, the punt's, or (after a touchdown) how the try went when it was settled on
     the spot; s0 is the score before the play. */
  function callPlay(kind, good, big, sub, gain, c, s0) {
    if (AUTO || QUIET || G.drill || !PG.audio || !PG.audio.call) return;
    const off = ps.offTeam, t = c ? c.team : off, ko = ps.mode === 'ko', down = kind === 'tackle' || kind === 'oob';
    if (kind === 'td') {
      const back = ko || t !== off;  // a return, or the defense's score
      const far = !back && Math.abs((off === 0 ? 100 : 0) - ps.los) >= 40;  // a touchdown from forty yards or more out
      vo(back && chance(0.6) ? 'td.return' : far && chance(0.7) ? 'td.long' : chance(0.45) ? 'td.team.' + tab(t) : 'td', { pri: 2 });
      if (sub && sub.includes('no try')) vo('notry', { pri: 1, ttl: 10 });  // the game is decided: no try (3.26)
      paScore(t, 'pa.td', 'Touchdown, ' + tname(t) + '!', 3.2);
      if (!back) voDrive(off, 'a.td');
      if (G.callout && t === 0 && !G.voCallTd && G.score[0] > G.score[1] && chance(0.75)) {
        G.voCallTd = true;  // the first time your side scores to lead, in the game you talked about all week
        vo('call.td', { ttl: 10 });
      }
      if (good) {
        if (good !== 'xp.good') vo(good, { ttl: 10 });  // the routine extra point goes without saying
        voScore(t, s0);
      } else G.voS0 = s0;  // your try comes after the celebration, and the booth's sums with it
    } else if (kind === 'fumble') {
      vo(ps.fum && ps.fum.muff ? 'ball.team.' + tab(t) : 'fumble.def', { pri: 2 });
      if (!(ps.fum && ps.fum.muff) && chance(0.5)) vo('ball.team.' + tab(t), { ttl: 6 });
      analyst('a.fumble', 0.6, { big: true });
    } else if (ps.fum && ps.fum.scoop && down) {
      if (chance(0.6)) vo('ball.team.' + tab(t), { ttl: 5 });  // "Scooped up!" was called as it happened
      analyst('a.fumble', 0.6, { big: true });
    } else if (ps.fum && down) vo(ps.fum.back ? (kind === 'oob' ? 'fum.back' : 'fum.late') : 'fumble.off', { ttl: 6 });  // came back to the spot (3.27)
    else if (big === 'Interception!') {
      if (chance(0.6)) vo('ball.team.' + tab(t), { ttl: 5 });  // "Intercepted!" was called as it happened
      analyst('a.int', 0.7, { big: true, ttl: 8 });
    } else if (sub === 'Turnover on downs') {
      vo('downs', { pri: 2 });
      analyst('a.downs', 0.6, { big: true });
    } else if (big === 'Sack!') {
      vo('sack', { pri: 2 });
      analyst('a.sack', 0.5, { big: true });
    } else if (big === 'Safety!') {
      vo('safety', { pri: 2 });
      voScore(1 - off, s0);
    } else if (kind === 'fg') {
      const post = ps.kick && ps.kick.post;
      vo(post ? (good ? 'fg.post.good' : 'fg.post.miss') : good ? 'fg.good' : 'fg.miss', { pri: 2 });
      if (good) voDrive(off, 'a.fggood');
      if (good) paScore(off, 'pa.fg', 'The kick is good! Three more points for your ' + tname(off) + '!', 2.6);
      else analyst('a.fgmiss', 0.4, { big: true });
      if (good) voScore(off, s0);
    } else if (kind === 'kotb' || big === 'Touchback') vo('touchback', { pri: 0 });
    else if (kind === 'punt') {
      if (good.tb || good.fair) vo(good.tb ? 'touchback' : 'punt.fair', { pri: 0 });
    } else if (ko && down) {
      if (Math.round((c.y - ps.land) * G.dir) >= (ps.punt ? 15 : 28)) {  // a punt return of fifteen is a good one
        vo(ps.punt ? 'punt.big' : 'kick.big', { pri: 2 });
        if (G.lock && c === G.me) analyst('a.ret.me', 0.7, { big: true });  // a career receiver who returns kicks too
        else analyst('a.return', 0.5, { big: true });
      } else if (chance(0.6)) vo('kick.return', { pri: 0 });
    } else if (down) {
      const first = big === 'First down', pass = ps.caught, short = { pri: first ? 1 : 0 };
      let said = false;
      /* who has it changes the call: the quarterback running, a tight end or a back catching it */
      const role = c ? c.role : '', qbRun = !pass && c === ps.qb && gain >= 2 && gain < 15, catcher = pass && gain >= 2 && gain < 20 ? (role === 'TE' ? 'pass.te' : /^(RB|FB)$/.test(role) ? 'pass.rb' : '') : '';
      if (qbRun && chance(0.75)) said = vo('run.qb', { pri: 1 });
      else if (catcher && chance(catcher === 'pass.rb' ? 0.4 : 0.55)) said = vo(catcher, short);  // backs catch a lot of short balls: not every one is worth naming
      else if (pass) said = gain >= 20 ? vo('pass.big', { pri: 2 }) : gain >= 8 ? chance(0.8) && vo('pass.good') : gain >= 0 && chance(0.35) && vo('pass.short', short);
      else said = gain >= 15 ? vo('run.big', { pri: 2 }) : gain >= 6 ? chance(0.8) && vo('run.good') : gain >= 1 ? chance(0.3) && vo('run.short', short) : chance(gain ? 0.75 : 0.6) && vo(gain ? 'run.loss' : 'run.none');
      // a third or fourth down converted gets its own call
      if (first && ps.down0 >= 3 && chance(0.85)) vo(ps.down0 === 4 ? 'conv4' : 'conv3', { pri: 1, ttl: 5 });
      else if (first && chance(said ? 0.7 : 0.55)) vo('first', { ttl: 5 });
      if (pass && ps.perf && ps.caught) analyst('a.perfect', 0.75, { big: true });
      else if (pass && gain >= 20) analyst('a.bigpass', 0.6, { big: true });
      else if (!pass && gain >= 15) analyst('a.bigrun', 0.6, { big: true });
      else if (qbRun && said) analyst('a.qbrun', 0.3);
      else if (first) analyst('a.first', 0.15, { every: 40 });
      else if (G.down === 4) analyst('a.stop', 0.4);  // third down, and they did not get there
      else if (!pass && gain >= 6) analyst('a.run', 0.15);
      else if (gain < 0) analyst('a.stop', 0.2);
    } else if (kind === 'inc') {
      const call = big === 'Thrown away' ? 'pass.away' : big === 'Pass broken up' || big === 'Batted down' ? 'pass.broken' : big === 'Overthrown' ? 'pass.over' : big === 'Dropped' ? 'pass.drop' : big === 'Underthrown' ? 'pass.under' : 'pass.inc';
      if (chance(call === 'pass.broken' ? 0.85 : 0.6)) vo(call, { ttl: 2 });
      if (call === 'pass.broken') analyst('a.cover', G.down === 4 ? 0.4 : 0.15);
      else if (call === 'pass.over') analyst('a.miss', G.down === 4 ? 0.4 : 0.15);
      else if (G.down === 4) analyst('a.stop', 0.3);
    }
  }

  /* A scoring drive, summed up on screen a moment after the score: plays, yards, time. */
  function driveCard(title, d) {
    if (!d || G.drill) return;
    setTimeout(() => {
      if (!G.ros || G.state === 'menu' || G.state === 'over') return;
      toast(`${title} · ${d.plays} play${d.plays === 1 ? '' : 's'} · ${d.yds} yard${Math.abs(d.yds) === 1 ? '' : 's'} · ${clockTxt(d.secs)}`);
    }, 1700);
  }

  /* the home crowd is on the user's side: it cheers what is good for team 0 and groans at the rest */
  function react(goodFor, size, dur) {
    if (AUTO || QUIET) return;
    const fans = G.home || 0;  // the crowd is the home team's: on the road your big plays get a groan
    if (goodFor === fans && R3) R3.cheer(size);
    const a = PG.audio;
    if (!a) return;
    if (goodFor === fans) a.crowd.cheer(size, dur);
    else if (size >= 0.7) {
      a.crowd.groan(size * 0.9);
      if (size >= 0.9) a.crowd.visitingFans(size);
    }
    else a.crowd.ooh(size);
  }

  function crowdLevel() {
    if (!G.ros || G.state === 'over') return 0.25;
    let v = 0.3;
    const toGoal = G.poss === 0 ? 100 - G.los : G.los;
    if (toGoal < 20) v += 0.2;
    if (G.down >= 3) v += 0.15;
    if (G.q >= 4 && Math.abs(G.score[0] - G.score[1]) <= 8) v += 0.2;
    if (G.state === 'live') v += 0.15;
    else if (G.poss !== (G.home || 0) && G.state === 'pre') v += 0.1;  // loud when the home defense is out there
    return Math.min(1, v);
  }

  function hitFx(x, y) {
    if (QUIET) return;
    FX.push({ x, y, t: 0 });
    if (!RM) shake = 0.2;
    try {
      if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(20);
    } catch (_) {}
  }

  function confetti(team) {
    if (QUIET || RM) return;
    const t = TEAMS[G.tm[team]];
    for (let i = 0; i < 80; i++) CONF.push({ x: rnd(W), y: rnd(-H * 0.35, 0), vx: rnd(-30, 30), vy: rnd(140, 340), a: rnd(6.3), c: pick([t.c1, t.c2, ACC, '#ffffff']) });
  }

