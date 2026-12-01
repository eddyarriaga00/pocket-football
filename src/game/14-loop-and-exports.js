/* src/game/14-loop-and-exports.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- what kind of play this is ----------
     A tag under the field for every snap: run, pass, play action, screen, run-pass option or kick, with the play's name.
     On defense it shows your own call before the snap, and a moment after it what the offense turned out to be doing
     (a fake takes longer to see through than a plain run). */
  const KIND = { run: 'Run', pass: 'Pass', pa: 'Play action', screen: 'Screen', rpo: 'RPO', kick: 'Kick', def: 'Defense' };
  const playKind = op => op.cat === 'special' ? 'kick' : op.rpo ? 'rpo' : op.run ? 'run' : op.pa ? 'pa' : Object.values(op.r || {}).some(r => /^screen/.test(r)) ? 'screen' : 'pass';
  let tagKey = '';

  function playTag() {
    const el = $('#ptype'), st = G.state, on = !!ps && !AUTO && (st === 'pre' || st === 'live' || st === 'kickm' || st === 'kicka');
    let k = '', txt = '';
    if (on) {
      if (ps.mode === 'ko') {
        k = 'kick';
        txt = ps.punt ? 'Punt return' : ps.offTeam === (G.netGuest ? 1 : 0) && st === 'live' ? 'Kick return' : 'Kickoff';
      } else if (ps.offTeam === (G.netGuest ? 1 : 0)) {  // head to head: on the friend's phone, their own side
        k = playKind(G.op);
        txt = k === 'rpo' && st === 'live' ? ps.thrown ? 'Thrown' : ps.handoff ? 'Handed off' : 'Throw or hand off' : G.op.n;  // while the option is live, the choice matters more than the name
      } else {
        const kind = playKind(G.op), seen = st === 'live' || st === 'kicka' ? ps.t > (kind === 'pa' || kind === 'screen' ? 1.1 : kind === 'rpo' ? RPO_T : 0.5) || kind === 'kick' : kind === 'kick';
        k = seen ? kind : 'def';
        txt = seen && kind === 'kick' ? G.op.n : G.dp.n;  // the badge says what they are doing; the words stay your own call
      }
    }
    const key = on ? k + '|' + txt : '';
    if (key === tagKey) return;
    tagKey = key;
    el.hidden = !on;
    if (!on) return;
    el.dataset.k = k;
    el.firstChild.textContent = KIND[k];
    el.lastChild.textContent = txt;
  }

  /* ---------- loop ---------- */
  function step(dt) {
    if (G.tut && !G.paused) tutTick();  // the tutorial's coach cards (13y): one may pause the game here
    if (G.paused) return;
    SDT = dt;
    voClock += dt;
    readInput();
    if (pcShow()) {
      G.pc = (G.pc === undefined ? PC : G.pc) - dt;
      runGameClock(dt);
      if (pcOn() && G.pc <= 0) delayOfGame();
      else if (!pcOn() && G.state === 'call') G.pc = Math.max(G.pc, 4);  // your thinking time on defense is not counted against their offense
    }
    const st = G.state;
    if (st === 'scene') {
      stepScene(dt);
      return;
    }
    if (st === 'intro') {
      G.introT += dt;
      /* the matchup stays up while the play-by-play man welcomes everybody in; a tap still skips it */
      const b = G.introT > 3.8 && G.introT < 7 && PG.audio && PG.audio.booth;
      if (G.introT > 3.8 && !(b && b.now && /^intro\.(?!away|home)/.test(b.now))) endIntro();
    } else if (st === 'call' || st === 'kickm') {
      jogIn(dt);  // the walk to the huddle, and the kicking unit running on
      if (st === 'kickm') {
        G.meter += dt;  // the kick's aiming line keeps swinging
        G.preT += dt;  // and the set count runs (lockLeft)
        kickGoTick(dt);  // then the snap goes on its own (2.49)
      }
    }
    else if (st === 'pre') {
      G.preT += dt;
      jogIn(dt);
      if (koMine()) kickGoTick(dt);  // your kickoff: the run-up starts on its own after the count (2.49)
      if (ps.mot && !ps.mot.go && G.cadence && G.preT > 0.9 && !P.some(p => p.jog)) ps.mot.go = true;
      motionStep(dt);
      shiftStep(dt);
      if (!G.dcall && ps.mode !== 'ko' && G.preT > 0.08 && !P.some(p => p.jog)) {
        // the defense has seen the formation: most snaps, somebody calls it out before the quarterback starts
        G.dcall = true;
        if (Math.random() < 0.7) snd('calls', { x: ps.bx });
      }
      if (!G.cadence && ps.mode !== 'ko' && G.preT > 0.5 && !P.some(p => p.jog)) {
        // everyone is set: the quarterback calls it out ("Ready ... set"), and the "Hut!" comes with the snap
        G.cadence = true;
        snd('cadence', { x: ps.bx });
      }
      if (ps.mode === 'ko') {
        if (koMine() && !AUTO) {
          G.meter += dt;
          if (G.preT > 8) kickoffBy(0.82, 0);  // nobody swiped: a standard kick
        } else if (G.preT > 1.5 && !(tween() && G.preT < 6 && P.some(p => p.jog))) kickNow();
      } else {
        /* the computer snaps for itself, and for the user when their player is not the quarterback */
        // head to head: the friend snaps their own (the computer does after 15 s)
        const auto = AUTO || G.coach || (G.lock ? G.me !== ps.qb : G.poss === 1 && !(G.net2 && G.preT < 15)), wait = AUTO ? 0.3 : G.drill && G.drill.script ? 5 : G.watch && !G.me ? 1.7 : G.lock && ps.mode !== 'kick' ? 3.4 : 2.2;
        const set = ((!ps.mot || ps.mot.ready) && (!ps.sh || ps.sh.ph === 'done')) || G.preT > wait + 8;  // a man in motion: the snap comes when he gets there (a jet, as he passes the ball); a shift: after the second set
        const here = AUTO || G.preT > wait + 6 || !P.some(p => p.jog);  // nobody is snapped to his spot: the snap waits for the last man
        if ((auto && G.preT > wait && set && here) || (ps.mot && ps.mot.sweep && ps.mot.ready) || (auto && pcShow() && G.pc < 1.5 && !P.some(p => p.jog))) snap();  // and before its play clock runs out  // a jet sweep is snapped on his timing, whoever is the quarterback
      }
    } else if (st === 'replay') replayStep(dt);
    else if (st === 'live') {
      if (G.chg) {
        // the bar fills while the letter is held; a hold well past full throws anyway, and a sack or a dead receiver cancels it
        const r = ps.recs[G.chg.i];
        if (!canPass(ps.qb ? ps.qb.team : 0) || !r || r.down) G.chg = null;
        else {
          G.chg.t += dt;
          G.chg.half = lerp(G.chg.half, bandOf(r), Math.min(1, dt * 7));  // the green breathes as he comes open or is closed on
          if (G.chg.t > CHARGE + 1) endCharge();
        }
      }
      if (G.pwShow && (G.pwShow.t -= dt) <= 0) G.pwShow = null;
      tick(dt);
      record();
      if (inp.sprint && inp.manual) G.stam = Math.max(0, G.stam - dt / 3.2 * (1 + 0.5 * sld('fat')));
      else G.stam = Math.min(1, G.stam + dt / 6 / (1 + 0.4 * sld('fat')));
    } else if (st === 'kicka') {
      kickTick(dt);
      if (ps && (ps.mode === 'ko' || ps.ret)) record();
    } else if (st === 'dead') {
      if (ps && ps.gr && !ps.gr.done) gradeSnap();
      coast(dt);
      G.deadT -= dt;
      if (G.deadT <= 0) next();
    }
    if (G.ros && !AUTO && PG.audio) {
      const lv = crowdLevel();
      if (Math.abs(lv - (G.crowdLv || 0)) > 0.04) {
        G.crowdLv = lv;
        PG.audio.crowd.set(lv);
      }
    }
    camUpd(dt);
    if (G.ros) {
      updHud();
      setPad(padKind());
      const s = pad.querySelector('.spr');
      if (s) s.style.setProperty('--st', G.stam);
    }
  }

  /* after the whistle players ease to a stop instead of freezing mid-stride; after a touchdown the scorer's teammates
     who are near enough run to him instead and gather round (cosmetic: never in simulations) */
  function coast(dt) {
    if (!ps) return;
    const k = Math.pow(0.03, dt), b = ps.loose, cel = AUTO || QUIET || !(ps.after > 0.35) ? null : G.celeb && G.celeb.who && !G.celeb.who.down ? G.celeb : G.moment && ps.after >= G.moment.at ? G.moment : null;
    if (b) bounce(b, dt);  // an incomplete pass bounces away
    ps.after = (ps.after || 0) + dt;
    if (ps.after < 0.8) record();
    for (const p of P) {
      if ((p.down || p.fell) && !(cel && cel.kind && (cel.who === p || p !== ps.carrier))) {  // in a moment everyone is back on his feet and free to move, but the man lying on the ball
        if (p.sl > 0) {
          // the tackle's last yard
          p.sl -= dt;
          p.x += p.slx * dt;
          p.y += p.sly * dt;
          p.slx *= Math.pow(0.02, dt);
          p.sly *= Math.pow(0.02, dt);
        }
        continue;
      }
      const w = cel && p.team === cel.team && p !== cel.who ? cel.who : null;
      if (w && hyp(w.x - p.x, w.y - p.y) < 40) {
        // a place in a loose ring round him, each man his own (golden-angle spacing), the nearer ones closest
        /* the side toward midfield is left open: that is where the camera is (render3d.js), and nobody stands in front of it */
        const i = P.indexOf(p), a = Math.atan2(w.y - 50, (w.x - FW / 2) * 0.35) + ((i * 0.618034) % 1 - 0.5) * 3.9, r = 1.9 + (i % 3) * 0.8, tx = clamp(w.x + Math.cos(a) * r, 0.6, FW - 0.6), ty = w.y + Math.sin(a) * r;
        const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy), spd = d > 0.35 ? Math.min(6.2, d * 1.8) : 0, e = 1 - Math.exp(-dt * 3.5);
        p.vx += ((d ? dx / d : 0) * spd - p.vx) * e;
        p.vy += ((d ? dy / d : 0) * spd - p.vy) * e;
        {
          // on his way round, he keeps out of the lane between the scorer and the camera
          const mx = (FW / 2 - w.x) * 0.35, my = 50 - w.y, ml = hyp(mx, my) || 1, ox = p.x - w.x, oy = p.y - w.y, along = (ox * mx + oy * my) / ml, across = (-ox * my + oy * mx) / ml;
          if (along > 0.3 && along < 16 && Math.abs(across) < 3.2) {
            const sd = across >= 0 ? 1 : -1, push = (3.2 - Math.abs(across)) * 14 * dt;
            p.vx += -my / ml * sd * push;
            p.vy += mx / ml * sd * push;
          }
        }
        for (const q of P) {
          // and they keep an arm's length from each other (and from him)
          if (q === p || q.team !== p.team || q.down || q.fell) continue;
          const ox = p.x - q.x, oy = p.y - q.y, o = hyp(ox, oy);
          if (o > 0.01 && o < 1.1) {
            p.vx += ox / o * (1.1 - o) * 6 * dt * 10;
            p.vy += oy / o * (1.1 - o) * 6 * dt * 10;
          }
        }
      } else if (cel && p.team !== cel.team && hyp(cel.who.x - p.x, cel.who.y - p.y) < 7) {
        /* the beaten side does not stand in the scorer's picture: anyone near him walks off to the side, out of the
           lane between him and the camera */
        const sc = cel.who, mx = (FW / 2 - sc.x) * 0.35, my = 50 - sc.y, ml = hyp(mx, my) || 1, px = -my / ml, py = mx / ml, ox = p.x - sc.x, oy = p.y - sc.y, o = hyp(ox, oy) || 1;
        const sd = ox * px + oy * py >= 0 ? 1 : -1, dx = px * sd * 1.6 + ox / o * 0.6, dy = py * sd * 1.6 + oy / o * 0.6, dl = hyp(dx, dy) || 1, e = 1 - Math.exp(-dt * 3.5);
        p.vx += (dx / dl * 3.4 - p.vx) * e;
        p.vy += (dy / dl * 3.4 - p.vy) * e;
        if (p.x < 1 || p.x > FW - 1) p.vx = 0;
      } else {
        p.vx *= k;
        p.vy *= k;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.anim += hyp(p.vx, p.vy) * dt;
      p.thrT -= dt;
      p.stun -= dt;
      p.dive -= dt;
      p.wrapT -= dt;
      p.cutT -= dt;
      p.juke -= dt;
      p.spinT -= dt;
    }
  }

  /* 3D when the library and WebGL are available, the 2D canvas otherwise */
  function setGfx(on) {
    const gl = $('#gl');
    if (on && PG.r3d) {
      try {
        if (!gl.dataset.ok) {
          PG.r3d.init(gl);
          gl.dataset.ok = '1';
        }
        R3 = PG.r3d;
        gl.hidden = false;
        resize();
      } catch (e) {
        console.warn('3D renderer unavailable, using 2D', e);
        R3 = null;
        gl.hidden = true;
      }
    } else {
      R3 = null;
      gl.hidden = true;
    }
  }

  let last = 0, slow = 0;

  /* Nobody can test every phone, so the game watches its own frame rate. If play stays under about 40 frames a
     second for a few seconds it gives up the most expensive effect that is still on: first the glow pass, then
     the sharpness, then the shadows; a replay that drags gives up the detailed close-up models first. A step lasts
     for this visit only (LOW). And a step that does not buy at least a tenth of the frame time back is undone, and
     nothing more is tried: the phone is being held to that rate (low power mode), not struggling to draw. */
  let slowSum = 0, slowN = 0, tried = null;

  function watchSpeed(raw) {
    if (!R3 || AUTO || window.PG_TEST || LOW.stop || G.paused || document.hidden || raw > 0.25 || (G.state !== 'live' && G.state !== 'pre' && G.state !== 'replay')) return;
    if (tried) {
      // the 150 frames after a step: did it help?
      tried.sum += raw;
      if (++tried.n < 150) return;
      if (tried.sum / tried.n > tried.was * 0.9) {
        LOW[tried.what] = false;
        LOW.stop = true;
        if (tried.what === 'px') resize();
      }
      tried = null;
      slow = slowSum = slowN = 0;
      return;
    }
    if (raw > 1 / 40) {
      slow++;
      slowN++;
      slowSum += raw;
    } else {
      slow = Math.max(0, slow - 2);
      if (!slow) slowSum = slowN = 0;
    }
    if (slow < 150) return;
    const was = slowSum / slowN;
    slow = slowSum = slowN = 0;
    let what = '';
    if (G.state === 'replay' && SET.detail !== false && !LOW.detail) what = 'detail';
    else if (SET.fx !== false && !LOW.fx) what = 'fx';
    else if (SET.px !== 'bal' && !LOW.px) what = 'px';
    else if (SET.shad !== false && !LOW.shad) what = 'shad';
    if (!what) return;
    LOW[what] = true;
    if (what === 'px') resize();
    tried = { what, was, sum: 0, n: 0 };
  }

  function frame(ts) {
    const raw = (ts - last) / 1000 || 0.016, dt = Math.min(0.034, raw);
    last = ts;
    FDT = dt;
    watchSpeed(raw);
    const n = window.FAST || 3;
    try {
      if (!AUTO) pollPad(dt);
      if (G.netGuest) netGuestTick(dt);  // head to head, the guest: the host's phone runs the game (13z-net)
      else {
        for (let i = 0; i < n; i++) if (i === 0 || window.FAST || (SET.wff && watching() && !G.net)) step(dt);  // fast forward: three steps a frame while you are only watching
        netFrame(dt);
      }
      render();
    } catch (e) {
      console.error(e);
    }
    requestAnimationFrame(frame);
  }

  /* What the other files use: career.js, season.js, league.js, render3d.js and audio.js all go through PG. */
  const PG = Object.assign(window.PG, {
    hero: heroHtml,
    TEAMS, NAMES: SUR, BASE, OFFR, DEFR, SET, CELEBS, LEVELS, lvlOf, diffSlider, bindDiff, rnd, pick, clamp, load, save, scr, $,
    startGame, showMenu, toMenu, acctChip, tutorial: { start: tutStart, get fresh() { return tutNew(); } }, banner, toast, snd, playScene, cinema, statTable, finTop, envFor, holiday, mkRoster, kitsHtml, watchPotd, keepScroll,
    vk, teamGrid, confSeg, parts, partsHtml, showTeams, showSettings, inkOn, drawArt,
    get saves() {
      return PG_SAVES;
    },
    boot() {
      resize();
      setGfx(SET.gfx !== '2d');
      showTitle();
      requestAnimationFrame(frame);
    },
    /* test hooks: tools/harness.js drives the game through these */
    dbg: {
      lockLeft,  // seconds until Snap or Kick may be pressed without a flag (the test players wait for it)
      set formOn(v) { dbgForm = !!v; }, set strictOn(v) { dbgStrict = !!v; }, get form() { return G.form; },
      set adaptOn(v) { dbgAdapt = !!v; }, get book() { return G.book; },  // the other coach's book on you (2.64), in tests only when switched on
      set covAll(v) { dbgCov = v || null; },
      set align(v) { dbgAlign = !!v; },  // align: the 2.67 defensive lineup in tests and the play lab  // covAll: { k: 'press'|'off'|'', dbl } on every snap, to measure the coverage calls
      set sliders(v) { dbgSld = !!v; }, sld,  // sliders: the Settings sliders count in test runs too
      get wind() { return G.wind; }, set windOn(v) { dbgWind = !!v; }, set wxOn(v) { dbgWx = !!v; }, weatherTurn, rollWind, fgWind,  // wind: off in tests unless windOn
      bandOf, set band(v) { dbgBand = !!v; },  // the green's half-width for a receiver; band = true pins it as before 1.86
      idealPow,  // the right power for a throw (the perfect band); the test player can aim for it
      CHARGE, holdFor: pw => CHARGE * Math.pow(clamp(pw, 0, 1), 1 / 0.6),  // how long to hold for a power
      roomFor,  // how open a receiver would be if thrown to now (the green ring); tools/passcheck.js checks it against what happens
      set cpuoff(v) {
        CPUOFF = v;
      },
      set far(v) {
        [FARQ, FARE, FARO] = v;
      },
      throwTo, armMax,  // a throw from a test, and how far his arm carries
      set hang(v) {
        HANG = v;
      },
      auto(v) {
        AUTO = v;
      },
      seed(n) {
        SEEDED = !!n;
        SEED = n | 0;
      },
      step, render, startCall, resolveChallenge, playScene, endScene, skipDrive, watching, beginKickoff, kickBySwipe,
      foc: gpFocus, ui: uiLayer, inp: () => inp, input: IN, padKind,  // the ring and the input mode, for tools/inputs.js
      pad: dt => pollPad(dt || 0.016),  // one read of the controller (the test page fakes navigator.getGamepads)
      /* The play lab, for balancing the playbook: one offensive play run n times, headless, from first and ten at the
         35 (o.los, o.down, o.togo to change that) against the computer's defense or o.def, every other snap mirrored.
         Returns each snap's yards, the throw, and how it ended. It leaves a finished test game behind. */
      lab(name, n = 40, o = {}) {
        const op = OFF.find(p => p.n === name);
        if (!op) throw new Error('no play ' + name);
        const was = AUTO, out = [];
        AUTO = true;
        startGame({ a: o.a ?? 0, b: o.b ?? 3, ql: 900, env: { time: 'night', weather: o.wx || 'clear' } });  // the weather pinned: rain or snow would decide the numbers
        QUIET = true;
        try {
          for (let i = 0; i < n; i++) {
            Object.assign(G, { poss: 0, los: o.los ?? 35, down: o.down ?? 1, togo: o.togo ?? 10, bx: FW / 2, score: [0, 0], q: 1, clock: 900, try2: null, pendKO: null });
            G.fd = G.los + G.togo;
            G.op = op;
            G.dp = o.def ? DEFN(o.def) : cpuDef();
            G.flip = i % 2 === 1;
            const s0 = { ...G.stats[0] };
            setupPlay();
            if (o.prot) setProt(o.prot);  // a protection call to measure: 'left', 'right' or 'max'
            G.state = 'pre';
            if (o.peek) o.peek(P, ps, -1);  // o.peek: a test's look at every man, lined up and then each step of the play
            snap();
            let k = 0;
            let held = 0, air = 0;
            while (G.state === 'live' && k++ < 4000) {
              if (o.hold && ps && !ps.thrown && ps.t < 6) ps.think = 1;  // o.hold: the quarterback keeps the ball, to time how long the protection lasts
              if (ps) held = ps.t;
              if (o.bomb && ps && !ps.thrown) {  // o.bomb: he waits that many seconds, then lets it go for the deepest man (how far the long ball carries)
                ps.think = 1;
                if (ps.t >= o.bomb && ps.carrier === ps.qb) {
                  const r = ps.recs.filter(w => !w.down).sort((a, b) => (b.y - a.y) * G.dir)[0];
                  if (r) {
                    throwTo(r, null, idealPow(ps.qb, r));
                    air = ps.air ? Math.round(ps.air.dist) : 0;
                  }
                }
              }
              if (o.hold && ps) for (const q of P) {
                if (q.eng) (q.wasEng = (q.wasEng || 0) + 1);
                if (q.block) (q.didBlock = (q.didBlock || 0) + 1);
              }
              tick(0.02);
              if (o.peek) o.peek(P, ps, k);
            }
            const s1 = G.stats[0];
            const tg = ps && ps.tgt;
            out.push({ air, y: s1.rush - s0.rush + s1.pass - s0.pass, comp: s1.comp - s0.comp, att: s1.att - s0.att, last: G.last, def: G.dp.n, to: tg ? tg.role + ':' + tg.rn : null, t: held,
              by: o.hold && ps && ps.tackler ? ps.tackler.role + ':' + ps.tackler.asg + ':' + (ps.tackler.wasEng || 0) : null,
              extra: o.hold ? P.filter(q => q.team === 0 && !q.isOL && !q.route && q !== (ps && ps.qb)).map(q => q.role + ':' + (q.didBlock || 0)).join(' ') : null });
          }
        } finally {
          AUTO = was;
          QUIET = false;
          P = [];
          ps = null;
          G.state = 'over';
        }
        return out;
      },
      get G() {
        return G;
      },
      get ps() {
        return ps;
      },
      get P() {
        return P;
      },
      get goalLine() {
        return goalLine;
      }
    }
  });
})();
