/* src/game/08-watched-drives-and-actions.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- a career's other drives, watched ----------
     The snaps your unit is not on the field for (the other team's offense, or a drive of your own the coach has you
     sitting out) are played in front of you, by the computer on both sides, instead of being worked out unseen.
     Two small buttons go with them: Fast forward runs everything at three times the speed until it is tapped again
     (the choice is remembered), and Skip drive works out the rest of this drive unseen, the way every such drive used
     to be, and shows the result. A punt you are back deep for, and your own team's kicks, are still yours. */
  const watching = () => (!!G.watch || !!G.coach) && !G.me && !AUTO && (G.state === 'pre' || G.state === 'live' || G.state === 'kicka' || (G.state === 'dead' && !!G.wd && G.wd.n === G.possN && G.pendKO == null && G.pat == null));  // not once the drive is over

  /* how far the drive being watched has come: " · play 4 · 32 yards" */
  function watchLine() {
    const d = G.drive, yd = d && d.team === G.poss ? Math.round((G.los - d.y0) * (G.poss === 0 ? 1 : -1)) : 0;
    return ` · play ${G.wd ? G.wd.plays : 1}${yd ? ` · ${yd} yard${Math.abs(yd) === 1 ? '' : 's'}` : ''}`;
  }

  function watchPlay(sit) {
    if (!G.wd || G.wd.n !== G.possN) G.wd = { n: G.possN, t: G.poss, s0: G.score.slice(), plays: 0, own: !!sit };
    G.wd.plays++;
    G.watch = true;
    G.op = cpuOff(G.poss);
    /* 2.8: in a career the other side's drives are watched, but the defense is yours to call if you like (the
       owner asked to choose the defense when the other side has the ball). Off in Settings, or with "Coach calls
       it" on the sheet. Not when your side has the ball and you are on the bench, nor on a kick. */
    if (!sit && G.poss === 1 && SET.calld !== false && G.op.cat !== 'special' && !G.drill) return showCall('def');
    G.dp = cpuDef();
    begin();
  }

  function toggleFF() {
    if (!watching()) return;
    SET.wff = !SET.wff;
    save('pg.settings', SET);
    snd('tick');
    toast(SET.wff ? 'Fast forward · 3x' : 'Normal speed');
  }

  function skipDrive() {
    if (!watching() || G.coach) return;  // a coach sees every play he calls
    voSkip();
    if (ps && ps.mode === 'ko') {
      // a kickoff: your offense starts from the touchback spot, where the ball was already put
      G.watch = G.rp = false;
      P = [];
      ps = null;
      clearCards(true);
      G.state = 'dead';
      G.deadT = 0.01;
      return;
    }
    const mid = G.state !== 'dead';
    G.skipN = G.possN;
    G.rp = false;
    clearCards(true);
    setBrief('');
    if (mid) return simDrives(G.wd.own, G.wd);  // the play in front of you is finished unseen, and the rest of the drive after it
    G.deadT = 0;  // between plays: the next call works out the rest
  }

  /* fourth down in a career: the coach sends the kicking unit out, and you may wave it off */
  function ask4th() {
    const fg = G.op.n === 'Field Goal', d = Math.round(100 - G.los + 17), kick = G.op, dp = G.dp;
    G.state = 'call';
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>Coach wants ${fg ? 'the kick' : 'to punt'}</b><span>${downTxt()}</span></div><div class="cols"><button class="go sm" id="g4K">${fg ? 'Kick it' : 'Punt'}<br><small>${fg ? d + '-yard field goal' : 'Pin them deep'}</small></button><button class="go sm" id="g4G">Go for it<br><small>${ORD[3]} & ${G.togo < 1 ? 'inches' : Math.max(1, Math.round(G.togo))}${G.lock === 'QB' ? ' · your call' : ''}</small></button></div></div>`;
    $('#g4K').onclick = () => {
      G.op = kick;
      G.dp = dp;
      begin();
    };
    $('#g4G').onclick = () => {
      G.go4 = true;  // the play caller leaves the kicks out for this snap
      G.op = cpuOff(0);
      G.dp = dp;
      if (!AUTO && !QUIET) {
        toast('The offense stays on the field');
        if (PG.audio) PG.audio.crowd.cheer(G.home === 1 ? 0.3 : 0.7, 1.6);
      }
      if (G.lock === 'QB') showCall('qb');
      else begin();
    };
  }

  function briefTxt() {
    const me = G.me;
    if (G.watch && !me && !AUTO) return ps && ps.mode === 'kick' && G.poss === 0 ? '' : G.wd && G.wd.own ? `<b>On the sideline</b><span>${G.bench ? '#' + G.bench.num + ' ' + G.bench.name : 'The backup'} is in for this drive${watchLine()}</span>` : `<b>Your defense is on</b><span>${ab(G.poss)} drive${watchLine()}</span>`;
    if (G.drill && G.drill.script && !AUTO) {
      const s = drillStep();
      return `<b>${s.h || (G.poss === 0 ? G.op.n : 'Defense')}</b><span>${s.say}</span>`;
    }
    if (!G.lock || !me) return '';
    if (me === ps.ret) return `<b>Punt return</b><span>Field it and run it back, or tap Fair catch if they are closing in.</span>`;  // a career receiver back deep
    let t;
    if (ps.offTeam === 0) {
      if (me === ps.qb) return '';
      if (ps.rpo) t = me.route && ps.recs.includes(me) ? `Run your ${RNAME[me.rn]} route. The quarterback throws it or hands off: tap Call if you are open.` : 'It may be a run: block your man.';
      else if (ps.mode === 'run') t = me === ps.runner ? 'You get the ball. Follow your blocks.' : me.route ? 'Sell the route, then block downfield.' : 'Lead the way and block.';
      else t = me.route ? `Run your ${RNAME[me.rn]} route. Tap Call when you are open.` : 'Stay in and pass block.';
      if (ps.mot && ps.mot.p === me) t = 'You go in motion first. ' + t;
      else if (ps.sh && ps.sh.men.some(m => m.p === me)) t = 'The offense shifts first: you move to your spot. ' + t;  // the coach's call has you moving before the snap
      return `<b>${G.op.n}</b><span>${t}</span>`;
    }
    t = me.asg === 'rush' ? 'Blitz. Get to the quarterback.' : me.asg === 'man' && me.man ? `Man coverage on #${me.man.num} ${me.man.name}.` : me.deep ? 'Deep zone. Keep everything in front of you.' : 'Underneath zone. Break on short throws.';
    return `<b>${G.dp.n}</b><span>${t}</span>`;
  }

  function setBrief(h) {
    const b = $('#brief');
    b.hidden = !h;
    b.innerHTML = h || '';
  }

  /* ---------- user actions ---------- */
  /* hot route: tapping a receiver before the snap steps him through the basic routes */
  const HOT = ['go', 'slant', 'out', 'in', 'curl', 'post'];

  function hotRoute(r) {
    const i = HOT.indexOf(r.rn);
    r.rn = HOT[(i + 1) % HOT.length];
    r.route = mkRoute(r, r.rn, G.dir);
    r.wp = 0;
    toast(r.let + ': ' + RNAME[r.rn]);
    snd('tick');
  }

  function switchDef() {
    if (G.lock) {
      G.sel = G.me;
      return;
    }
    const mine = P.filter(p => p.team === PV && !p.down);
    if (!mine.length) return;
    if (G.state === 'pre') {
      G.sel = mine[(mine.indexOf(G.sel) + 1) % mine.length];
      return;
    }
    const t = ps.carrier || (ps.fum ? ps.loose : ps.air ? { x: ps.air.x1, y: ps.air.y1 } : null);
    if (!t) return;
    let b = null, bd = 1e9;
    for (const p of mine) {
      if (p === G.sel) continue;
      const d = hyp(p.x - t.x, p.y - t.y) + (p.eng ? 4 : 0);
      if (d < bd) {
        bd = d;
        b = p;
      }
    }
    if (b) G.sel = b;
  }

  function diveDef() {
    const s = G.sel;
    if (!s || s.dive > 0 || s.stun > 0 || s.eng || s.down) return;
    const c = ps.carrier || (ps.fum ? ps.loose : null);  // dive at the ball carrier, or at the ball itself
    let ux = INP[PV].x, uy = INP[PV].y;
    if (c && dist(s, c) < 5) {
      ux = c.x - s.x;
      uy = c.y - s.y;
    }
    let m = hyp(ux, uy);
    if (m < 0.1) {
      ux = s.vx;
      uy = s.vy;
      m = hyp(ux, uy) || 1;
    }
    s.vx = ux / m * s.spd * 1.7;
    s.vy = uy / m * s.spd * 1.7;
    s.dive = 0.32;
  }

  /* The hard count: before the snap the quarterback barks a sudden, loud "Hut!" with no snap behind it, hoping a
     defender jumps. Once a play. In the league's penalty tables defensive offside and neutral zone infractions together
     come to under one a game and false starts to about two and a half, so it works about one time in eight (offside,
     five yards, replay the down) and backfires about one time in twenty-five (your own lineman flinches). */
  /* Pass protection, called before the snap on a pass play (Protect steps through them): Base; Slide left or right
     (each lineman takes the rusher toward that side first, which picks up an overload from there and leaves the other
     edge lighter); Max protect (the backs and the tight end stay in to block instead of running their routes, so
     there are fewer men to throw to). Left and right are as you see them. Simulations and the computer stay on Base. */
  const PROT = ['base', 'left', 'right', 'max'], PROT_TXT = { base: 'Base protection', left: 'Slide left', right: 'Slide right', max: 'Max protect' };

  function setProt(kind) {
    const off = ps.offTeam;
    if (ps.kept) for (const [p, route, rn] of ps.kept) {
      p.route = route;
      p.rn = rn;
      p.stayIn = false;
    }
    ps.kept = null;
    if (ps.dogs) for (const [d, asg, man] of ps.dogs) {
      d.asg = asg;
      d.man = man;
    }
    ps.dogs = null;
    ps.slide = kind === 'left' ? -G.dir : kind === 'right' ? G.dir : 0;
    if (kind === 'max') {
      const stay = P.filter(p => p.team === off && p.route && /^(RB|FB|TE)$/.test(p.role));
      if (!stay.length || P.filter(p => p.team === off && p.route).length - stay.length < 2) {
        lineCalls(off, ps.los, ps.bx, 0);
        return false;  // nobody to keep in, or nobody left to throw to
      }
      ps.kept = stay.map(p => [p, p.route, p.rn]);
      for (const p of stay) {
        p.route = null;
        p.stayIn = true;
      }
      /* the defenders who had those men in man coverage have nobody to cover. One in five comes after the quarterback
         (and are blocked like any rusher); the rest sit in a short zone over the ball, watching him. Before this they
         followed the blocker into the backfield and stood at the quarterback's elbow. */
      ps.dogs = [];
      for (const d of P) if (d.team !== off && d.asg === 'man' && stay.includes(d.man)) {
        ps.dogs.push([d, d.asg, d.man]);
        if (d.num % 5 < 1) d.asg = 'rush';
        else {
          d.asg = 'zone';
          d.deep = false;
          d.zx = clamp(lerp(d.man.x, ps.bx, 0.4), 4, FW - 4);
          d.zy = ps.los + G.dir * 4.5;
        }
        d.man = null;
      }
    }
    lineCalls(off, ps.los, ps.bx, ps.slide * 1.6);
    ps.prot = kind;
    ps.recs = P.filter(p => p.team === off && p.route && p !== ps.qb).sort((a, b) => a.x - b.x);
    ps.recs.forEach((p, i) => {
      p.let = recLet(i);
      p.col = LCOL[i];
    });
    return true;
  }

  function protect() {
    if (G.state !== 'pre' || !ps || ps.mode !== 'pass' || ps.rpo || P.some(p => p.jog)) return;
    if (!(G.lock ? G.me && G.me === ps.qb : G.poss === 0)) return;
    let i = PROT.indexOf(ps.prot || 'base');
    for (let k = 0; k < PROT.length; k++) {
      i = (i + 1) % PROT.length;
      if (setProt(PROT[i])) break;
    }
    G.pad = null;  // the letters may have changed
    snd('audible');
    toast(PROT_TXT[ps.prot]);
  }

  /* The set count (1.90). When a play, a field goal, a punt or your kickoff lines up, the Snap or Kick button is red
     and counts three seconds down while the men get to their spots (longer if somebody is still on his way);
     on a scrimmage play there is no count, and Snap is red only until your own men are set.
     Going early is a penalty, as it is on a field: a false start on a scrimmage play or a kick from scrimmage
     (five yards, the down again), offside on your kickoff (kicked again from five yards back). The first four
     tenths forgive a tap that was meant for the play card. With penalties off, and on an extra point, an early
     tap just does nothing. */
  const SETT = 3;
  function lockLeft() {
    if (!ps || !tween() || G.paused) return 0;
    /* a scrimmage play has no count (1.91): Snap is red only until every man on your side is set */
    if (G.state === 'pre' && (ps.mode === 'pass' || ps.mode === 'run') && (G.lock ? G.me === ps.qb : G.poss === 0)) return P.some(p => p.jog && p.team === 0) ? 0.01 : 0;
    if (G.state !== 'kickm' && !koMine()) return 0;
    return Math.max(SETT - G.preT, P.some(p => p.jog) ? 0.01 : 0);
  }
  function early() {
    if (lockLeft() <= 0) return false;
    if (G.preT < 0.4) return true;
    if (!flagsOn() || G.patKick != null) {
      const b = pad.querySelector('.pb.big');
      if (b) {
        b.classList.remove('nope');
        void b.offsetWidth;
        b.classList.add('nope');
      }
      return true;
    }
    buzz([30, 50, 30]);
    if (koMine()) {
      const recv = ps.offTeam, free = ps.ko.free;
      const back = ps.ko.back || 0, yards = Math.min(5, ((free ? 20 : 35) - back) / 2);
      ts(1 - recv).pen++;
      ts(1 - recv).peny += yards;
      G.koBack = back + yards;
      banner('Flag', `Offside, ${tname(1 - recv)} · ${yards < 5 ? 'Half the distance' : '5 yards'}`, 1700);
      snd('whistle');
      refCall('Offside, kicking team. Rekick.', 1 - recv, 0.55, yards < 5 ? ['ref.offk', 'ref.rekick'] : ['ref.offk', 'ref.yd.5', 'ref.rekick']);
      beginKickoff(recv, free);
    } else flag('False start', ps.offTeam);
    return true;
  }

  function hardCount() {
    if (G.state !== 'pre' || !ps || ps.hard || (ps.mode !== 'pass' && ps.mode !== 'run') || P.some(p => p.jog)) return;
    if (!(G.lock ? G.me && G.me === ps.qb : G.poss === 0)) return;
    ps.hard = true;
    G.pad = null;  // the button goes: one try a play
    snd('cadence', { x: ps.bx });
    snd('calls', { x: ps.bx, delay: 0.35 });
    const r = Math.random(), pen = SET.pen !== false && !G.drill, road = G.home === 1 && ps.offTeam === 0;  // on the road the crowd drowns the count out
    if (pen && r < (road ? 0.03 : 0.12)) {
      toast('They jumped!');
      flag('Neutral zone infraction', 1 - ps.offTeam);  // he drew the flinch (3.32)
    } else if (pen && r < (road ? 0.09 : 0.16)) flag('False start', ps.offTeam);
    else toast(road ? 'Hard count · the crowd drowned it out' : 'Hard count · nobody jumped');
  }

  /* Changes at the line of scrimmage. On offense Audible steps through four standby plays and Flip mirrors the play;
     on defense Audible steps through the coverage calls. The other side does not get to answer. */
  const AUDIBLES = ['Inside Zone', 'Slants', 'Four Verticals', 'HB Draw'];

  /* the standby plays for a call: itself, then a run, a short pass, a deep pass and an option from the same formation (so
     the players only shift a little), topped up from the old four */
  function audibleList(op) {
    if (!op || op.cat === 'special') return AUDIBLES;
    const out = [op.n], same = OFF.filter(p => p.f === op.f && p !== op && !p.quick && p.cat !== 'special' && !p.gadget && (!p.short || G.togo <= 2));
    for (const c of ['run', 'short', 'deep', 'rpo']) {
      const p = same.find(q => q.cat === c && !out.includes(q.n));
      if (p && out.length < 4) out.push(p.n);
    }
    for (const n of AUDIBLES) if (out.length < 4 && !out.includes(n)) out.push(n);
    return out;
  }

  function audible(flipIt) {
    if (G.state !== 'pre' || !ps || ps.mode === 'kick' || ps.mode === 'ko' || P.some(p => p.jog)) return;
    const mine = G.lock ? G.me && G.me === ps.qb : G.poss === 0;
    if (mine) {
      if (flipIt) G.flip = !G.flip;
      else {
        const L = G.audList || AUDIBLES;
        do G.audI = (G.audI + 1) % L.length;
        while (L[G.audI] === G.op.n);
        G.op = OFF.find(p => p.n === L[G.audI]);
        G.flip = false;
      }
      setupPlay(true);
      setBrief(briefTxt());
      toast(flipIt ? 'Flipped: ' + G.op.n : 'Audible: ' + G.op.n);
      snd('audible');
      if (Math.random() < 0.6) snd('calls', { x: ps.bx, delay: 0.45 });  // and the defense checks to it
    } else if (!G.lock && G.poss === 1 && !flipIt) {
      G.dp = DEF[(DEF.indexOf(G.dp) + 1) % DEF.length];
      setupPlay(true);
      toast('Defense: ' + G.dp.n);
    } else return;
    G.pad = null;  // redraw the buttons for the new play
    snd('tick');
  }

  /* Coverage calls before the snap (2.28): the corners pressed, off, or as called, and a double team on their best
     receiver. Players walk to their new spots, as on an audible. */
  function covCall(k) {
    if (G.state !== 'pre' || !ps || G.lock || G.poss !== 1 || ps.mode === 'kick' || ps.mode === 'ko' || P.some(p => p.jog)) return;
    const c = G.cov || (G.cov = { k: '', dbl: false });
    if (k === 'press') c.k = c.k === '' ? 'press' : c.k === 'press' ? 'off' : '';
    else c.dbl = !c.dbl;
    setupPlay(true);
    toast(k === 'press' ? (c.k === 'press' ? 'Press: corners up to jam' : c.k === 'off' ? 'Off: corners back seven' : 'Corners as called') : c.dbl ? (c.who ? `Double on #${c.who.num}` : 'Double team') : 'Double off');
    snd('tick');
    G.pad = null;
  }

  /* Hit stick: a short, hard lunge. More likely to bring him down and to jar the ball loose, slower to recover from a miss. */
  function hitStick() {
    const s = G.sel;
    if (!s || s.dive > 0 || s.stun > 0 || s.eng || s.down || s.dcd > 0) return;
    diveDef();
    if (s.dive > 0) {
      s.dive = 0.24;
      s.hit = 0.24;
      s.dcd = 1.4;
      const m = hyp(s.vx, s.vy) || 1;
      s.vx *= s.spd * 1.5 / m;
      s.vy *= s.spd * 1.5 / m;
    }
  }

  /* Two more ways to bring him down (2.29), each with its own risk:
     Wrap  a form tackle: a short step in and both arms round him. The surest, and the ball never comes out, but it
           reaches least far, so a back with room makes him miss more often.
     Cut   low at the legs: a stiff arm or a man lowering his shoulder does not beat it, but a hurdle sails over it, a
           juke beats it more easily, and a miss leaves the tackler on the turf. */
  /* Pass-rush moves (2.66, the owner, from the Madden list: "when you control a defensive lineman, there's no swim,
     bull rush or spin to beat your blocker"). While the man you play is locked up in a block, the buttons are Swim,
     Bull and Spin. Swim and spin try to get past him at once: won, you are free and he is left a step behind; lost,
     you are held up longer (a spin wins a little more often, but a lost one holds you longest). A bull rush drives the
     blocker back toward the passer for most of a second and wears him down, and costs nothing. Each works as your
     rating against his, an end better at swim and spin, a tackle better at bull. A second or so between moves. Tuned
     against the computer's pass plays (an end of 89 against tackles of 82 to 91): swimming at every chance, he was
     free before the throw on 37% of dropbacks and got to the passer on 20% (12% sacks), against 29%, 0% and 3% doing
     nothing (2.66). */
  function rushMove(k) {
    const s = G.sel, b = s && s.eng;
    if (!b || s.rmcd > 0 || s.stun > 0 || s.down) return;
    s.rmcd = 1.1;
    const edge = /DE|OLB/.test(s.role), fit = k === 'bull' ? (edge ? -0.06 : 0.08) : edge ? 0.08 : -0.06;
    const pr = clamp((k === 'swim' ? 0.08 : k === 'spin' ? 0.1 : 0.4) + ((s.rt ?? 75) - (b.rt ?? 75)) * 0.012 + fit, 0.03, 0.5), won = rnd() < pr;
    if (k === 'bull') {
      s.bull = won ? 0.9 : 0.35;
      s.shed -= won ? 0.4 : 0;
      snd('hit', { power: won ? 0.7 : 0.35, x: s.x });
      buzz(won ? 22 : 10);
      return;
    }
    if (won) {
      release(s);
      s.immune = 1.2;
      b.beat = 1.4;
      const t = ps.carrier || ps.qb, ux = t.x - s.x, uy = t.y - s.y, m = hyp(ux, uy) || 1;
      s.vx = ux / m * s.spd * 1.1;
      s.vy = uy / m * s.spd * 1.1;
      if (k === 'spin') s.spinT = 0.45;
      snd('juke');
      buzz(18);
      toast(k === 'swim' ? 'Swim: past him' : 'Spin: past him');
    } else {
      s.shed += k === 'spin' ? 1.0 : 0.6;  // he read it: held up longer
      buzz(8);
    }
  }

  function tackleKind(k) {
    const s = G.sel;
    if (!s || s.dive > 0 || s.wrapT > 0 || s.cutT > 0 || s.stun > 0 || s.eng || s.down || s.dcd > 0) return;
    diveDef();
    if (!(s.dive > 0)) return;
    const m = hyp(s.vx, s.vy) || 1, sp = s.spd * (k === 'wrap' ? 1.15 : 1.55);
    s.vx *= sp / m;
    s.vy *= sp / m;
    // still a lunge as far as moving goes (s.dive), with its own kind of tackle at the end of it
    s.dive = k === 'wrap' ? 0.3 : 0.34;
    if (k === 'wrap') {
      s.wrapT = s.dive;
      s.wrapK = true;
    }
    else s.cutT = s.dive;
    s.dcd = k === 'wrap' ? 0.8 : 1.1;
  }

  /* Strip: swipe at the ball for the next half second. The tackle is less sure, the fumble far more likely. */
  function stripBall() {
    const s = G.sel;
    if (!s || s.stun > 0 || s.eng || s.down || s.dcd > 0) return;
    s.strip = 0.5;
    s.dcd = 1.2;
  }

  function act(k, n) {
    if (G.netGuest) return netAct(k, n);  // head to head, the friend's phone: the press goes to the host's
    if (AUTO || G.paused) return;
    if (G.coach && (G.state === 'pre' || G.state === 'live' || G.state === 'kickm' || G.state === 'kicka') && !['ff', 'timeout'].includes(k)) return;  // coach mode: the players are the computer's
    if (k === 'ff') return toggleFF();
    if (k === 'skipd') return skipDrive();
    if (k === 'onside') {
      if (onsideOk()) {
        onsideSpots(true);  // declared: both sides walk to the onside line-up, and the swipe goes short (2.69)
        toast('Onside kick · swipe up');
      }
      return;
    }
    if (k === 'fair' || (k === 'main' && G.state === 'kicka')) {
      // wave for a fair catch: the ball is yours where it lands, and nobody may hit you
      if (G.state === 'kicka' && ps && ps.mode === 'kick' && ps.ret && ps.ret.team === 0 && !ps.fair && ps.air && !ps.kick.arg.tb) {
        ps.fair = true;
        ps.ret.fc = 1;
        toast('Fair catch called');
      }
      return;
    }
    if (k === 'main') {
      if (G.state === 'scene') {
        voSkip();
        endScene();
        return;
      }
      if (G.state === 'intro') {
        endIntro();
        return;
      }
      if ((koMine() || (G.state === 'kickm' && G.op.n !== 'Punt')) && !meterKick()) return;  // a touch screen kicks these with a swipe
      if ((G.state === 'pre' || G.state === 'kickm') && early()) return;  // before the count is done: a flag
      if (G.state === 'replay') {
        voSkip();
        endReplay();
        return;
      }
      if (koMine()) {
        // the kickoff on the meter (keyboard and controller): the middle of the green is a deep, straight kick into the
        // landing zone; further from the middle, shorter and off to the side
        const pos = 0.5 + 0.5 * Math.sin(G.meter * 4.2), acc = 1 - Math.abs(pos - 0.5) * 2;
        kickoffTo(lerp(23, 2, acc), (pos - 0.5) * 0.5 * (1 - acc * 0.6));
        toast(acc > 0.8 ? 'Deep kick' : acc > 0.45 ? 'Kick is away' : 'Short kick');
        return;
      }
      if (G.state === 'pre') {
        if (ps.mode !== 'pass' && ps.mode !== 'run' || P.some(p => p.jog)) return;
        if (G.lock) {
          if (G.me === ps.qb) snap();
          else if (G.me) G.preT = 99;
        } else if (G.poss === 0) snap();
      } else if (G.state === 'kickm') {
        if (P.some(p => p.jog)) return;  // the unit is still running on
        const pos = 0.5 + 0.5 * Math.sin(G.meter * 4.2);
        doKick(1 - Math.abs(pos - 0.5) * 2);
      }
      return;
    }
    if (k === 'audible' || k === 'flip') return audible(k === 'flip');
    if (k === 'press' || k === 'double') return covCall(k);
    if (k === 'hard') return hardCount();
    if (k === 'protect') return protect();
    if (k === 'motion') return userMotion();
    if (k === 'timeout') {
      if (G.state === 'pre' && regroupOK()) {
        if (timeout(0)) {
          // countSnap recorded the call at lineup. Replace it without charging
          // a drive play or advancing an injured player's recovery twice.
          G.drive.plays--;
          G.called[G.poss].pop();
          G.dcalled[1 - G.poss].pop();
          G.recalling = true;
          clearCards(true);
          G.review = null;  // the previous play was already offered for review
          startCall();
        }
      } else if ((G.state === 'dead' || G.state === 'call') && !G.lock && timeout(0)) {
        const b = $('#tmo');
        if (b) b.remove();
      }
      return;
    }
    if (k === 'switch' && G.state === 'pre' && G.poss === 1 && !G.lock) return switchDef();
    if (G.state !== 'live') return;
    const c = ps.carrier;
    if (k === 'pump') return pumpFake();
    if (k === 'slide') return qbSlide();
    if (k === 'away') {
      if (canPass() && !(ps.qb.pump > 0)) {
        const q = ps.qb;
        G.chg = null;
        throwTo(null, { x: q.x < FW / 2 ? -3 : FW + 3, y: q.y + G.dir * 9 });
        toast('Thrown away');
      }
      return;
    }
    if (k === 'num') {
      if (canPass()) startCharge(n);
      else if (userOnD()) {
        if (n === 0) switchDef();
        if (n === 1) diveDef();
      }
      return;
    }
    if (k === 'call') {
      const me = G.me;
      if (me && me.route && !ps.thrown && ps.offTeam === 0 && me !== ps.qb) {
        me.callT = 1.2;
        toast('Calling for it');
      }
      return;
    }
    if (c && userP(c) && !canPass()) {
      if (k === 'juke' && c.jcd <= 0) doJuke(c, (INP[c.team] || inp).x >= 0 ? 1 : -1);
      if (k === 'spin' && c.jcd <= 0) doSpin(c);
      if (k === 'power' && c.pcd <= 0 && c.hurdle <= 0) doPower(c);
      if (k === 'hurdle' && c.hcd <= 0 && c.truck <= 0) doHurdle(c);
    }
    if (userOnD()) {
      if (G.sel && G.sel.eng && (k === 'juke' || k === 'power' || k === 'spin')) return rushMove(k === 'juke' ? 'swim' : k === 'power' ? 'bull' : 'spin');  // the rush moves share the runner's keys
      if (k === 'switch') switchDef();
      if (k === 'dive') diveDef();
      if (k === 'wrap' || k === 'cut') tackleKind(k);
      if (k === 'hit') hitStick();
      if (k === 'strip') stripBall();
    }
  }

  function padKind() {
    if (G.netGuest) return G.pad2 || 'none';  // head to head, the friend's phone: the host works out its buttons
    if (AUTO || G.paused) return 'none';
    /* right after the whistle, while the clock is running: the one moment a timeout is worth calling */
    if (G.state === 'dead' && G.runoff > 0 && !G.lock && !G.drill && G.to && G.to[0] > 0) return 'timeout';
    if (G.coach && ps && (G.state === 'pre' || G.state === 'live' || G.state === 'kicka')) return 'coach' + (SET.wff ? 'F' : '');  // coach mode: fast forward, nothing else
    if (watching() && !(ps && ps.mode === 'kick' && G.poss === 0)) return (ps && ps.mode === 'ko' ? 'watchK' : 'watch') + (SET.wff ? 'F' : '');
    if (!ps) return 'none';
    const lk = G.lock, me = G.me;
    if (G.state === 'pre') {
      if (koMine()) return meterKick() ? (onsideOk() ? 'kickO' : 'kick') : onsideOk() ? 'onside' : 'none';
      if (ps.mode === 'kick' || ps.mode === 'ko') return 'none';
      if (lk) return me && me === ps.qb ? 'snap' : me ? 'ready' : 'none';
      return G.poss === 0 ? 'snap' : 'defpre';
    }
    if (G.state === 'kickm') return G.op.n === 'Punt' || meterKick() ? 'kick' : 'none';
    if (G.state === 'kicka') return ps.mode === 'kick' && ps.ret && ps.ret.team === 0 && !ps.fair && ps.air && !ps.kick.arg.tb ? 'fair' : 'none';  // your returner is under a punt
    if (G.state === 'live') {
      const c = ps.carrier;
      if (ps.fum && !ps.fum.scoop) return userOnD() ? 'loose' : 'none';
      if (c && userP(c)) return canPass() ? 'pass' : c === ps.qb && (c.y - ps.los) * G.dir > 0 ? 'carryq' : 'carry';
      if (userOnD()) return G.sel && G.sel.eng && !ps.thrown && !ps.turnover ? (lk ? 'rushlock' : 'rush') : lk ? 'deflock' : 'def';  // locked in a block: the rush moves
      if (lk && me && ps.offTeam === 0 && !ps.turnover && !me.down && me !== ps.qb) return me.route && (ps.mode === 'pass' || (ps.rpo && !ps.handoff)) && !ps.thrown ? 'route' : 'offball';
    }
    return 'none';
  }

  const TIPS = { snap: 'Snap is red until your players are set: tapping it then is a false start. Tap a receiver\u2019s letter to change his route. Motion sends a man across: a defender who follows him means man coverage.', pass: 'Hold a letter and a ring fills round him: let go in the green and it is caught. The farther he is, the longer the hold. Away throws it out of bounds; Pump fakes a throw.', carryq: 'Past the line your quarterback can Slide: the play ends there, and nobody may hit him.', carry: 'Drag to run. Juke or Spin slips a tackle, Power runs through one, Hurdle clears a diver.',
    def: 'Drag to chase the ball. Wrap is the sure tackle, Dive reaches, Hit jars it loose. Tap a defender, or Switch, to change player.', deflock: 'Drag to chase the ball. Wrap is the sure tackle, Cut goes low, Dive reaches, Hit jars it loose, Strip goes for the ball.', route: 'Follow your route. Tap Call when you are open.', rush: 'Locked up in a block: Swim or Spin to get past him, Bull to drive him back.', rushlock: 'Locked up in a block: Swim or Spin to get past him, Bull to drive him back.',
    offball: 'Drag to block for the ball carrier.', timeout: 'Time out stops the clock: you get back the seconds that just ran off.', fair: 'Fair catch: the ball is yours where it lands, with no return and no hit. Tap it if tacklers are closing in.', loose: 'Loose ball! Run to it and Dive on it.', ready: 'Tap Ready, or wait for the snap.', watch: 'You watch the plays you are not on the field for. Fast fwd runs them at three times the speed; Skip drive goes straight to the result.', watchK: 'Their kickoff, with your returner back deep. Skip starts your offense from the touchback spot.', kick: 'Tap Kick when the marker is in the green.', kickO: 'Kick when the marker is in the green. Onside kicks it short to try to get it back: about 1 in 11 is recovered.', onside: 'Swipe up to kick. Choose Onside before the run-up to try to get it back: about 1 in 11 is recovered.', coach: 'Coach mode: you call every play and the computer runs it. Fast fwd speeds it up; time outs and challenges are still yours.', defpre: 'Tap a defender, or Switch, to pick your man. Audible changes the coverage; Cushion moves the corners up or back; Double puts a safety over their best receiver.' };
  let tipT;

  function tip(kind) {
    const el = $('#tip'), t = TIPS[kind] || TIPS[String(kind).replace(/F$/, '')];  // the watch pad's tip is the same with fast forward on
    clearTimeout(tipT);
    /* a tip shows the first two times its buttons come up; in a camp drill it shows once per drill, whatever has been
       seen before, and after that the coaching card has the corner to itself */
    const coached = !!(G.drill && G.drill.script), seen = coached ? G.drill.tips || (G.drill.tips = {}) : SET.tips || (SET.tips = {});
    /* the tutorial's coach cards teach these, and its game does not count them as seen (2.71) */
    const taught = G.tut && /^(snap|pass|carry|def|deflock|defpre|kick|kickO|onside)$/.test(String(kind).replace(/F$/, ''));
    if (!t || AUTO || taught || (seen[kind] || 0) >= (coached ? 1 : 2)) {
      el.hidden = true;
      return;
    }
    seen[kind] = (seen[kind] || 0) + 1;
    if (!coached) save('pg.settings', SET);
    el.textContent = t;
    el.hidden = false;
    tipT = setTimeout(() => {
      el.hidden = true;
    }, 4500);
  }

  function setPad(kind) {
    if (G.pad === kind) return;
    G.pad = kind;
    pad.innerHTML = '';
    G.sprintBtn = 0;
    tip(kind);
    const B = (label, cls, down, up, k) => {
      const b = document.createElement('button');
      b.className = 'pb ' + cls;
      b.textContent = label;
      const h = k && hintOf(kind, k);
      if (h) b.insertAdjacentHTML('beforeend', `<kbd class="hk" aria-hidden="true">${h}</kbd>`);
      b.addEventListener('pointerdown', e => {
        e.preventDefault();
        down();
      });
      if (up) for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, up);
      pad.appendChild(b);
      return b;
    };
    const spr = () => B('Sprint', 'spr', () => G.sprintBtn = 1, () => G.sprintBtn = 0, 'sprint');
    if (kind === 'snap') {
      const more = ps && ps.mode !== 'kick';
      if (more) B('Audible', '', () => act('audible'), null, 'audible');  // the bottom row: Audible, then Snap in the corner under the thumb
      B('SNAP', 'big', () => act('main'), null, 'main');
      if (more) {
        B('Flip', '', () => act('flip'), null, 'flip');
        if (!ps.hard) B('Hard count', 'hc', () => act('hard'), null, 'hard');
        if (!ps.mot) B('Motion', '', () => act('motion'), null, 'motion');
        if (ps.mode === 'pass' && !ps.rpo) B(ps.prot === 'left' ? 'Slide L' : ps.prot === 'right' ? 'Slide R' : ps.prot === 'max' ? 'Max pro' : 'Protect', 'hc', () => act('protect'), null, 'protect');
      }
    } else if (kind === 'snapG') {
      // head to head, the friend's offense: Audible and Flip (2.51), Snap in the corner
      B('Audible', '', () => act('audible'), null, 'audible');
      B('Flip', '', () => act('flip'), null, 'flip');
      B('SNAP', 'big', () => act('main'), null, 'main');
    } else if (kind === 'defpreG') {
      B('Audible', '', () => act('audible'), null, 'audible');
      B('Switch', '', () => act('switch'), null, 'switch');
    }
    else if (kind === 'ready') B('READY', 'big', () => act('main'), null, 'main');
    else if (kind === 'kick') B('KICK', 'big', () => act('main'), null, 'main');
    else if (kind === 'onside') B('Onside', 'hc', () => act('onside'), null, 'onside');
    else if (kind === 'kickO') {
      B('KICK', 'big', () => act('main'), null, 'main');
      B('Onside', 'hc', () => act('onside'), null, 'onside');
    }
    else if (kind === 'pass') {
      ps.recs.forEach((r, i) => {
        const b = B(r.let, 'rc', () => startCharge(i), () => endCharge(i));  // hold to build power, let go to throw
        b.style.background = r.col;
        b.dataset.i = i;
      });
      B('Away', 'aw', () => act('away'), null, 'away');  // nobody open: throw it out of bounds (from inside the pocket it may be grounding)
      B('Pump', 'aw', () => act('pump'), null, 'pump');  // a fake throw: zone defenders may bite
    }
    else if (kind === 'carryq') {
      spr();
      B('Juke', '', () => act('juke'), null, 'juke');
      B('Spin', '', () => act('spin'), null, 'spin');
      B('Power', '', () => act('power'), null, 'power');
      B('Slide', 'hc', () => act('slide'), null, 'slide');  // the quarterback past the line: give yourself up, safely
    } else if (kind === 'carry') {
      spr();
      B('Juke', '', () => act('juke'), null, 'juke');
      B('Spin', '', () => act('spin'), null, 'spin');
      B('Power', '', () => act('power'), null, 'power');
      B('Hurdle', '', () => act('hurdle'), null, 'hurdle');
    } else if (kind === 'def') {
      spr();
      B('Dive', '', () => act('dive'), null, 'dive');
      B('Switch', '', () => act('switch'), null, 'switch');
      B('Hit', '', () => act('hit'), null, 'hit');
      B('Strip', '', () => act('strip'), null, 'strip');
      B('Wrap', '', () => act('wrap'), null, 'wrap');
      B('Cut', '', () => act('cut'), null, 'cut');
    } else if (kind === 'deflock') {
      spr();
      B('Dive', '', () => act('dive'), null, 'dive');
      B('Hit', '', () => act('hit'), null, 'hit');
      B('Strip', '', () => act('strip'), null, 'strip');
      B('Wrap', '', () => act('wrap'), null, 'wrap');
      B('Cut', '', () => act('cut'), null, 'cut');
    } else if (kind === 'rush' || kind === 'rushlock') {
      if (kind === 'rush') B('Switch', '', () => act('switch'), null, 'switch');
      B('Spin', '', () => act('spin'), null, 'spin');
      B('Bull', '', () => act('power'), null, 'power');
      B('Swim', '', () => act('juke'), null, 'juke');
    } else if (kind === 'route') {
      spr();
      B('Call', 'hot', () => act('call'), null, 'call');
    } else if (kind === 'offball') spr();
    else if (kind === 'defpre') {
      B('Switch', '', () => act('switch'), null, 'switch');
      B('Audible', '', () => act('audible'), null, 'audible');
      const cv = G.cov || {};
      B(cv.k === 'press' ? 'Press' : cv.k === 'off' ? 'Off' : 'Cushion', cv.k ? 'on' : '', () => act('press'), null, 'press');
      B('Double', cv.dbl ? 'on' : '', () => act('double'), null, 'double');
    } else if (kind === 'timeout') B('Time out', '', () => act('timeout'), null, 'timeout');
    else if (kind === 'fair') B('Fair catch', '', () => act('fair'), null, 'fair');
    else if (/^coach/.test(kind)) B(/F$/.test(kind) ? '3x · on' : 'Fast fwd', 'wt' + (/F$/.test(kind) ? ' on' : ''), () => act('ff'), null, 'ff').id = 'wFF';
    else if (/^watch/.test(kind)) {
      const f = /F$/.test(kind);
      B(/K/.test(kind) ? 'Skip' : 'Skip drive', 'wt', () => act('skipd'), null, 'skipd').id = 'wSkip';
      B(f ? '3x · on' : 'Fast fwd', 'wt' + (f ? ' on' : ''), () => act('ff'), null, 'ff').id = 'wFF';
    }
    else if (kind === 'loose') {
      spr();
      B('Dive', '', () => act('dive'), null, 'dive');
    }
    fitPad();
  }

  /* The pad takes exactly the width of its widest row of buttons, and the tip box and the play card beside it get
     everything that is left (the grid in the stylesheet does the sharing), so they cannot run under the buttons. */
  function fitPad() {
    pad.style.width = '';
    const bs = [...pad.children];
    if (bs.length) pad.style.width = Math.ceil(Math.max(...bs.map(b => b.offsetLeft + b.offsetWidth)) - Math.min(...bs.map(b => b.offsetLeft))) + 'px';
  }

  /* On a screen of buttons the keyboard works like a controller: the arrow keys move the ring, Enter (or Space once the
     ring is showing) presses, Escape goes back, Q and E change tabs. Returns whether it used the key. */
  const KNAV = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, 1], KeyS: [0, -1], KeyA: [-1, 0], KeyD: [1, 0] };
  function kbNav(e) {
    const ui = uiLayer();
    if (!ui || e.ctrlKey || e.metaKey || e.altKey) return false;
    const ring = !!GP.foc && (!ui.contains(GP.foc) || shown(GP.foc));  // showing, or showing before the screen was redrawn
    const press = b => {
      e.preventDefault();
      navUI(ui, 0, 0, i => i === b, 0);
      return true;
    };
    if (KNAV[e.code]) {
      e.preventDefault();
      const [x, y] = KNAV[e.code];
      GP.nav.dir = '';
      navUI(ui, ring ? x : 0, ring ? y : 0, () => false, 0);  // the first press only shows the ring
      GP.nav.dir = '';
      return true;
    }
    if (e.code === 'Enter' || e.code === 'NumpadEnter' || (e.code === 'Space' && ring)) return ring ? press(GB.A) : false;
    if (e.code === 'Escape' || e.code === 'Backspace') {
      if (G.paused || [...ui.querySelectorAll('.back, #pk')].some(shown)) return press(GB.B);
      return false;  // nothing to go back to (the play call): Escape pauses as before
    }
    if (e.code === 'KeyQ' || e.code === 'KeyE') return press(e.code === 'KeyQ' ? GB.LB : GB.RB);
    return false;
  }

  addEventListener('keydown', e => {
    if (e.target && (e.target.tagName === 'TEXTAREA' || (e.target.tagName === 'INPUT' && e.target.type !== 'range'))) return;
    if (CTL.kb) {  // the Controls screen is waiting for a key
      e.preventDefault();
      if (!/^(Shift|Control|Alt|Meta)/.test(e.code) && !e.repeat) bindKey(CTL.kb, e.code);
      return;
    }
    if (!/^(Shift|Control|Alt|Meta)/.test(e.code)) setInput('kb');
    if (kbNav(e)) return;
    keys[e.code] = 1;
    if (e.repeat) return;
    if (e.code === 'Space') {
      act('main');
      e.preventDefault();
    }
    const n = '12345'.indexOf(e.key);
    if (n >= 0) act('num', n);
    for (const [s] of KSLOT) {  // the action keys, where the player put them (Settings > Controls, 2.36)
      if (e.code !== keyOf(s)) continue;
      if (s === 'hit') act(watching() ? 'ff' : 'hit');
      else if (s === 'spin') {
        act('spin');
        act('skipd');
      } else if (s === 'wrap') act(G.state === 'live' ? 'wrap' : 'press');  // before the snap a coverage call, during the play the wrap tackle
      else if (s === 'hard') act(onsideOk() ? 'onside' : 'hard');  // on your kickoff the same key declares an onside kick
      else act(s);
    }
    if (e.code === 'Minus' || e.code === 'BracketLeft') zoomBy(-1);
    if (e.code === 'Equal' || e.code === 'BracketRight') zoomBy(1);
    if (e.code === 'Escape' || e.code === 'KeyP') G.paused ? closePause() : openPause();
  });
  addEventListener('keyup', e => {
    keys[e.code] = 0;
    const n = '12345'.indexOf(e.key);
    if (n >= 0) endCharge(n);
  });

