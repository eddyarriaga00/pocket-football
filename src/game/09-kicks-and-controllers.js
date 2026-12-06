/* src/game/09-kicks-and-controllers.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- the kick swipe ----------
     Your field goals, punts and kickoffs are kicked with a swipe up the screen: its angle is the aim, its length and
     speed the power. Punts also accept the timing meter. */
  const swipe = { id: null, x: 0, y: 0, t: 0 };
  const swipeKick = () => !AUTO && !G.paused && (G.state === 'kickm' || koMine());
  const koMine = () => G.state === 'pre' && !!ps && ps.mode === 'ko' && ps.offTeam === 1 && !G.drill && !G.coach;  // your team is kicking off (in a career too)
  /* A keyboard or a controller cannot swipe: with one in hand, field goals, extra points and kickoffs keep the timing
     meter (Space, or A) as punts do. A touch screen stays swipe only (2.80). */
  const meterKick = () => IN.mode === 'kb' || IN.mode === 'pad';
  /* 2.68: an onside kick may be declared before any kickoff, by either side, whatever the score (the 2026 rule): the
     Onside button, until the kicker sets off. Not in a career (the coach decides) or head to head. */
  const onsideOk = () => koMine() && !G.lock && !G.net && !G.tut && !!ps.ko && !ps.ko.free && !ps.ko.onside && G.kGo == null;

  function kickBySwipe(dx, dy, ms) {
    if (early()) return;  // swiped before the count was done: a flag
    if (tween() && P.some(p => p.jog) && (G.state === 'kickm' || G.preT < 6)) return;  // the kick waits for the men to be set
    const H = cv.clientHeight || 600, len = Math.hypot(dx, dy), pw = clamp(0.55 * len / (0.42 * H) + 0.45 * (len / Math.max(60, ms)) / 2.2, 0, 1.15), aim = Math.atan2(dx, -dy);
    if (G.state === 'kickm') {
      /* past 64 yards it takes more than a full swipe (2.68: a long, fast flick reaches 68) */
      const fg = G.op.n === 'Field Goal', d = ((G.poss === 0 ? 100 : 0) - ps.los) * G.dir + 17, need = clamp((d - 12) / 52, 0.15, 1.12);
      const straight = clamp(1 - Math.abs(aim) / 0.4, 0, 1), leg = clamp(1 - Math.max(0, need - pw) * 3, 0, 1) * (1 - Math.max(0, pw - Math.max(1, need)) * 0.6);
      doKick(fg ? straight * leg : clamp(pw, 0, 1) * (1 - Math.min(0.5, Math.abs(aim) * 0.6)), clamp(aim, -0.6, 0.6));
      toast(`Power ${Math.round(Math.min(1, pw) * 100)} · ${Math.abs(aim) < 0.03 ? 'straight' : Math.round(Math.abs(aim) * 57.3) + '° ' + (aim > 0 ? 'right' : 'left')}`);
      return;
    }
    /* a kickoff takes a bigger swing: a long, quick flick up the screen reaches the end zone, an ordinary swipe drops
       it in the landing zone */
    const kp = clamp(0.55 * len / (0.55 * H) + 0.45 * (len / Math.max(60, ms)) / 3.2, 0, 1.15);
    kickoffBy(kp, aim);
    toast(`Power ${Math.round(Math.min(1, kp) * 100)} · ${Math.abs(aim) < 0.03 ? 'straight' : Math.round(Math.abs(aim) * 57.3) + '° ' + (aim > 0 ? 'right' : 'left')}`);
  }

  /* ---------- the kick goes on its own (2.49) ----------
     When the red count is done on your field goal, extra point or punt, the ball is snapped without waiting for you,
     and on your kickoff the kicker starts his run-up. You still kick it: a swipe (punts also take the Kick button),
     while the holder has it down or the punter has it in his hands (the play animation waits for you there), or as the
     kicker runs up to the ball (kick on the way and his foot meets it when he gets there). Wait too long and the rush
     gets there: the kick is blocked. A kickoff has no rush: the kicker gets to the ball, hesitates, and mis-hits it
     short. KGO: when the hold is down (the renderer's kickHit less 0.12 s); KLATE: how long after that the rush
     arrives, or how long the kicker stands over the ball. Off in sims, for the computer's kicks and in head to head
     (G.net). */
  const KGO = { fg: 0.48, punt: 0.68 }, KLATE = { fg: 1.1, punt: 1.3, ko: 0.5 }, KO_RUN = 3.2;  // KO_RUN: the kicker's run-up, yards a second
  const kKind = () => (ps.mode === 'ko' ? 'ko' : G.op && G.op.n === 'Punt' ? 'punt' : 'fg');
  function kickGoOn() {
    return !AUTO && !G.net && !G.coach && !G.paused && (G.state === 'kickm' || koMine());
  }
  function kickGoTick(dt) {
    if (!kickGoOn()) return;
    if (G.kGo == null) {
      if (G.preT < SETT || P.some(p => p.jog) || lockLeft() > 0) return;
      G.kGo = 0;
      G.kArr = -1;
      G.kQ = null;
      const k = kKind(), dir = G.dir || 1, kicker = ps.qb;
      toast('Kick!');
      if (k === 'ko') return;  // the kicker sets off for the ball (below)
      /* the play has started: a stand-in flight for the renderer, which draws the snap and the hold (or the run-up)
         from it and holds them just before the foot meets the ball; the real flight replaces it when you kick */
      const x0 = kicker ? kicker.x : ps.bx, y0 = kicker ? kicker.y : ps.los;
      ps.air = { x0, y0, x1: k === 'fg' ? FW / 2 : x0, y1: k === 'fg' ? (G.poss === 0 ? 110 : -10) : ps.los + dir * 40, t: 0, T: 9, h: 0, kick: true, x: x0, y: y0, z: 0, pend: k };
      snd('snap');
      return;
    }
    G.kGo += dt;
    if (kKind() === 'ko') {
      /* the run-up: he jogs from where he stood to the ball; kicked on the way, it goes when he gets there */
      const kp = P.find(p => p.bk === 'K' && p.team !== ps.offTeam), bx = FW / 2, by = ps.los;
      if (kp && G.kArr < 0) {
        const dx = bx - kp.x, dy = by - kp.y, dd = hyp(dx, dy), stp = Math.min(KO_RUN * dt, Math.max(0, dd - 0.7));
        kp.vx = dd > 0.01 ? dx / dd * KO_RUN : 0;
        kp.vy = dd > 0.01 ? dy / dd * KO_RUN : 0;
        if (dd > 0.01) {
          kp.x += dx / dd * stp;
          kp.y += dy / dd * stp;
        }
        if (dd - stp <= 0.71) {
          G.kArr = G.kGo;
          kp.vx = kp.vy = 0;
        }
      } else if (!kp && G.kArr < 0) G.kArr = G.kGo;
      if (G.kArr >= 0 && G.kQ) {
        const q = G.kQ;
        G.kQ = null;
        kickoffTo(q[0], q[1]);
        return;
      }
      if (G.kArr >= 0 && G.kGo > G.kArr + KLATE.ko) {
        kickoffTo(26, (Math.random() - 0.5) * 0.3);  // short of the landing zone: their ball at their 40
        toast('Late · short kick');
      }
      return;
    }
    if (ps.air && ps.air.pend) ps.air.t = Math.min(G.kGo, KGO[ps.air.pend]);
    if (kKind() === 'fg' && ps.qb && G.kGo > 0.15) fgRush(dt, 1);
    else if (kKind() !== 'ko' && ps.qb && G.kGo > 0.15) {
      /* the snap is back: their front comes after the kicker, held up by the line, which gives ground a step at a time */
      const dir = G.dir || 1, kq = ps.qb;
      for (const p of P) {
        p.dvx = p.dvy = 0;
        if (p === kq || (p.role === 'FB' && p.team === G.poss && kKind() === 'fg')) continue;  // the kicker, and the holder (the renderer's too)
        const atLine = Math.abs(p.y - ps.los) < 3.5 && Math.abs(p.x - ps.bx) < 9;
        if (p.team !== G.poss && atLine) seek(p, kq.x, kq.y + dir * 1.2, 0.32);
        else if (p.team === G.poss && atLine) seek(p, p.x, ps.los - dir * 1.6, 0.25);
      }
      integrate(dt);
    }
    if (G.kGo > KGO[kKind()] + KLATE[kKind()]) {
      // too late: the rush is on him (a fair catch kick has no rush: he hurries it, and it is a poor one)
      if (ps.fck) {
        doKick(0.25, (Math.random() - 0.5) * 0.4);
        toast('Too late · a hurried kick');
      } else {
        doKick(0, undefined, true);
        toast('Too late · blocked');
      }
    }
  }
  /* The rush on a field goal or extra point (2.68). The men inside drive into the line in their own gaps and get
     nowhere much; the edge men come round the wings for the block point, a yard and a bit in front of the hold. The
     line sets and gives a little ground, the wings step out to wall off the edges. f: how hard (it dies away once
     the ball is gone). It used to send the whole front at the kicker, so they ended in one heap in the middle; and
     after the computer's kick nobody moved at all. */
  function fgRush(dt, f) {
    const dir = G.dir || 1, off = G.poss, h = P.find(p => p.team === off && p.bk === 'H') || P.find(p => p.team === off && p.role === 'FB'), bx = ps.bx, los = ps.los;
    const bpx = h ? h.x - 0.3 : bx, bpy = los - dir * 5.8;
    for (const p of P) {
      p.dvx = p.dvy = 0;
      if (p === ps.qb || p === h || p.down) continue;
      const side = Math.sign(p.sx - bx) || 1;
      if (p.team !== off) {
        if (Math.abs(p.sy - los) > 3.5) continue;  // the man back for a fake stays home
        if (Math.abs(p.sx - bx) > 3.5) seek(p, bpx + side * 0.7, bpy, 0.55 * f);  // round the edge
        else seek(p, p.sx + (bpx - p.sx) * 0.2, los - dir * 0.5, 0.3 * f);  // into the gap
      } else if (Math.abs(p.sy - los) < 2.2) {
        const wing = Math.abs(p.sy - los) > 1.2;
        seek(p, p.sx + (wing ? side * 0.9 : 0), los - dir * (wing ? 2 : 1), 0.25 * f);
      }
    }
    integrate(dt);
  }

  /* the real flight takes over the stand-in where it stood, so the snap carries on into the kick */
  function kickGoTake() {
    if (G.kGo == null) return;
    const t = ps.air && ps.air.pend ? Math.min(G.kGo, KGO[ps.air.pend]) : 0;  // a kickoff has no stand-in: he is at the ball
    G.kGo = null;
    return t;
  }

  /* your kickoff: the swipe decides where it comes down. Only full power reaches the end zone; less leaves a ball to
     return. Too little, and it comes down short of the landing zone (outside their 20): under the current kickoff rules
     that is no return at all, their ball at their own 40. Into the end zone in the air is a touchback to their 35, so
     the kick a coach wants usually lands inside their 10 and has to be returned. */
  function kickoffBy(pw, aim) {
    kickoffTo(-4 + (1 - clamp(pw, 0, 1.15)) * 44, aim);
  }

  /* deep: yards from their goal line where it was aimed to come down (below 0 is in the end zone); a leg is not a
     machine, so it comes down a couple of yards either side */
  function kickoffTo(deep, aim) {
    if (G.kGo != null && G.kArr < 0) {
      G.kQ = [deep, aim];  // kicked on the run-up: it goes when his foot gets to the ball
      return;
    }
    const k = ps.ko, own = 100, dir = -1;
    deep += rnd(-2.5, 2.5) + (k.free ? 15 : 0) + (k.back || 0) - along(1) * 0.3;  // a free kick starts fifteen yards further back, a kick after offside five; the wind carries it on or holds it up
    k.y = clamp(own + dir * deep, 55, 109);
    const rx = FW / 2 + aim * 40 + across() * 0.3;
    k.x = clamp(rx, 6, FW - 6);
    k.tb = (k.y - own) * dir < 0;
    k.short = !k.free && (k.y - own) * dir > 20;  // a free kick has no landing zone
    /* 2.68: aimed past the sideline it goes out of bounds (it used to be pulled back in): the receivers' ball at their
       40, as for one short of the landing zone. Out over the end zone is still a touchback. */
    k.oob = !k.tb && (rx < 0 || rx > FW);
    if (k.oob) k.x = rx < 0 ? -2 : FW + 2;
    ps.land = k.y;
    kickNow();
  }

  cv.addEventListener('pointerdown', e => {
    if (!swipeKick() || swipe.id !== null) return;
    swipe.id = e.pointerId;
    [swipe.x, swipe.y] = xy(e);
    swipe.t = performance.now();
  }, true);
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
    if (e.pointerId !== swipe.id) return;
    swipe.id = null;
    if (ev === 'pointercancel' || !swipeKick()) return;
    const [x, y] = xy(e), dx = x - swipe.x, dy = y - swipe.y;
    if (dy < -36 && Math.abs(dx) < -dy * 1.4) kickBySwipe(dx, dy, performance.now() - swipe.t);  // up the screen, not a tap or a sideways drag
  });

  /* a finger that came down on a receiver's letter throws wherever it comes up */
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => {
    if (G.chg && G.chg.pid !== null && G.chg.pid === e.pointerId) endCharge();
  });
  const xy = e => {
    const r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  /* Tap a defender to play him (2.64, the owner: "for defensive make sure u can tap a member to use them"). On your
     defense, before the snap or during the play, a quick tap (no drag) on one of your men makes him yours; a drag
     still moves the man you have, wherever it starts. Not in a career (you are one man) or on the friend's phone. */
  const tapDef = { id: null, x: 0, y: 0, t: 0 };
  const onMyD = () => !G.lock && !G.netGuest && !!ps && (G.state === 'pre' ? G.poss !== PV && ps.mode !== 'ko' : userOnD(PV));
  function defAt(x, y) {
    let best = null, bd = 1e9;
    for (const p of P) {
      if (p.team !== PV || p.down) continue;
      const a = pj(p.x, p.y, 0), b = pj(p.x, p.y, 1.9);
      if (!a || !b) continue;
      const r = Math.max(22, Math.abs(a.y - b.y) * 0.55), cx = a.x, cy = (a.y + b.y) / 2, d = hyp((x - cx) / r, (y - cy) / (r * 1.6));
      if (d < 1 && d < bd) {
        bd = d;
        best = p;
      }
    }
    return best;
  }
  cv.addEventListener('pointerdown', e => {
    if (!onMyD()) return;
    tapDef.id = e.pointerId;
    [tapDef.x, tapDef.y] = xy(e);
    tapDef.t = performance.now();
  });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, e => {
    if (e.pointerId !== tapDef.id) return;
    tapDef.id = null;
    if (ev === 'pointercancel' || !onMyD()) return;
    const [x, y] = xy(e);
    if (hyp(x - tapDef.x, y - tapDef.y) > 14 || performance.now() - tapDef.t > 350) return;  // a drag, or a hold: the stick
    const p = defAt(tapDef.x, tapDef.y);
    if (p && p !== G.sel) {
      G.sel = p;
      snd('tick');
      buzz(8);
    }
  });
  cv.addEventListener('pointerdown', e => {
    const [x, y] = xy(e);
    if (G.state === 'replay') {
      voSkip();
      endReplay();
      return;
    }
    if (canPass() || (G.netGuest && G.pad2 === 'pass')) {
      // the nearest letter, not the first one close enough: in a bunch they sit close together
      let best = null, bd = 30;
      for (const r of ps.recs) if (r.hx !== undefined && hyp(x - r.hx, y - r.hy) < bd) {
        bd = hyp(x - r.hx, y - r.hy);
        best = r;
      }
      if (best) {
        startCharge(ps.recs.indexOf(best), e.pointerId);
        return;
      }
    }
    if (G.state === 'pre' && ps.mode === 'pass' && userP(ps.qb) && ps.qb.team === 0 && !P.some(p => p.jog)) for (const r of ps.recs) if (r.hx !== undefined && hyp(x - r.hx, y - r.hy) < 26) {
      hotRoute(r);
      return;
    }
    if (stick.id === null && (G.state === 'live' || G.state === 'pre') && !koMine()) {
      // on your kickoff a finger on the field is a kick swipe, not the stick
      stick.id = e.pointerId;
      stick.ox = x;
      stick.oy = y;
      stick.x = stick.y = 0;
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== stick.id) return;
    const [x, y] = xy(e), R = 36;
    let dx = x - stick.ox, dy = y - stick.oy;
    const m = hyp(dx, dy);
    if (m > R) {
      stick.ox += dx * (m - R) / m;
      stick.oy += dy * (m - R) / m;
      dx = x - stick.ox;
      dy = y - stick.oy;
    }
    stick.x = dx / R;
    stick.y = -dy / R;
  });
  const stickUp = e => {
    if (e.pointerId === stick.id) {
      stick.id = null;
      stick.x = stick.y = 0;
    }
  };
  cv.addEventListener('pointerup', stickUp);
  cv.addEventListener('pointercancel', stickUp);

  function readInput() {
    let x = stick.x, y = stick.y;
    const kx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ky = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0);
    if (kx || ky) {
      const m = hyp(kx, ky);
      x = kx / m;
      y = ky / m;
    }
    if (!kx && !ky && hyp(x, y) < 0.18 && (GP.x || GP.y)) {
      x = GP.x;
      y = GP.y;
    }
    inp.x = x;
    inp.y = y;
    inp.manual = hyp(x, y) > 0.18;
    inp.sprint = !!(G.sprintBtn || keys.ShiftLeft || keys.ShiftRight || (keys.Space && G.state === 'live') || GP.sprint);
  }

  /* ---------- controllers ----------
     Any controller the browser sees (Xbox, PlayStation, Switch Pro and most others report the standard layout).
     On the field the left stick or the d-pad moves, RT (R2) sprints, the right stick zooms, Start pauses and View
     (Select) calls a time out; the face buttons do what the buttons beside the field do:
       before the snap  A snap (or Ready), Y hard count, LB audible, RB flip
       passing          A, B, X, Y and RB throw to the receiver wearing that letter (hold to build power, let go to throw)
       running          A power, B juke, X spin, Y hurdle      defense  A dive, B switch, X hit, Y strip
       a receiver       A calls for the ball                   kicks    A kicks, A calls a fair catch
     Off the field the d-pad or stick moves a ring between the buttons on screen, A presses, B goes back, LB and RB
     change tabs, LT and RT jump a page along the play-call row. */
  const GP = { on: false, prev: [], x: 0, y: 0, sprint: false, nav: { dir: '', t: 0 }, zoomT: 0, foc: null, last: null };
  const GB = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
  const GBN = Object.fromEntries(Object.entries(GB).map(([k, v]) => [v, k]));  // index to name
  const GLET = ['A', 'B', 'X', 'Y', 'RB'];  // the throw buttons, in the order of the receivers across the field
  /* What the player is holding: 'touch', 'kb' (a keyboard, the default on a computer) or 'pad'. The receivers' letters
     and the small badges on the buttons beside the field follow it, so they always name what to press. */
  const IN = { mode: window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches ? 'kb' : 'touch', ps: false };
  // a PlayStation controller's buttons are shapes, not letters
  const PSG = { A: '\u2715', B: '\u25CB', X: '\u25A1', Y: '\u25B3', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', VIEW: 'Share', START: 'Options' };
  const glyph = b => (IN.ps && PSG[b]) || b;
  const recLet = i => (IN.mode === 'pad' ? GLET.map(b => glyph(physOf(b))) : IN.mode === 'kb' ? '12345' : 'ABCDE')[i];
  function setInput(m) {
    if (IN.mode === m) return;
    IN.mode = m;
    if (ps && ps.recs) ps.recs.forEach((p, i) => (p.let = recLet(i)));
    G.pad = null;  // the buttons are drawn again with the new labels
  }
  addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch' || e.pointerType === 'pen') setInput('touch');
  }, { capture: true, passive: true });
  /* the key or button for each action on the pad (the receivers' buttons carry their own) */
  const KEYOF = { main: 'Space', sprint: 'Shift', juke: 'J', spin: 'K', switch: 'Q', dive: 'E', power: 'L', hurdle: 'H', hit: 'F', strip: 'R', timeout: 'T', audible: 'V', flip: 'X', press: 'Y', double: 'U', wrap: 'Y', cut: 'I', call: 'C', hard: 'G',
    motion: 'M', protect: 'O', away: 'Z', pump: 'B', slide: 'N', ff: 'F', skipd: 'K', fair: 'Space' };
  /* Remapping (2.36). The keyboard: each action key a slot, SET.keys { slot: code } over the defaults; Space, Shift,
     the arrows, W A S D, the numbers and the pause keys stay where they are. The controller: SET.pad { button the game
     means: button pressed }, a swap of the face buttons, bumpers and triggers (pollPad reads through it). */
  const KSLOT = [['juke', 'Juke', 'KeyJ'], ['spin', 'Spin, skip drive', 'KeyK'], ['power', 'Power move', 'KeyL'], ['hurdle', 'Hurdle', 'KeyH'], ['slide', 'Slide', 'KeyN'],
    ['switch', 'Switch player', 'KeyQ'], ['dive', 'Dive', 'KeyE'], ['hit', 'Big hit, fast forward', 'KeyF'], ['strip', 'Strip', 'KeyR'], ['wrap', 'Wrap tackle, press', 'KeyY'], ['cut', 'Cut tackle', 'KeyI'], ['double', 'Double team', 'KeyU'],
    ['audible', 'Audible', 'KeyV'], ['flip', 'Flip the play', 'KeyX'], ['hard', 'Hard count', 'KeyG'], ['motion', 'Motion', 'KeyM'], ['protect', 'Protection', 'KeyO'],
    ['away', 'Throw it away', 'KeyZ'], ['pump', 'Pump fake', 'KeyB'], ['call', 'Call for the ball', 'KeyC'], ['timeout', 'Time out', 'KeyT']];
  const KRES = /^(Space|Shift|Arrow|Key[WASDP]$|Digit|Numpad|Escape|Enter|Tab|Backspace|Minus|Equal|Bracket|Control|Alt|Meta|CapsLock|F\d|Fn)/;
  const keyOf = s => (SET.keys && SET.keys[s]) || (KSLOT.find(k => k[0] === s) || [])[2];
  const keyName = c => ({ Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Backquote: '`', IntlBackslash: '\\' })[c] || String(c || '').replace(/^Key/, '');
  const KALIAS = { press: 'wrap', ff: 'hit', skipd: 'spin', onside: 'hard' };  // actions that share a key with another
  const PADB = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT'];
  const physOf = b => (SET.pad && SET.pad[b]) || b;
  const CTL = { kb: null, pad: null, then: null };  // the slot or button waiting for a press on the Controls screen
  function bindKey(slot, code) {
    if (code === 'Escape') return ctlDone();
    if (KRES.test(code)) return toast('That key moves, throws or pauses: pick another');
    const was = keyOf(slot), other = KSLOT.find(k => k[0] !== slot && keyOf(k[0]) === code);
    SET.keys = SET.keys || {};
    if (other) SET.keys[other[0]] = was;  // the two swap
    SET.keys[slot] = code;
    for (const [s, , d] of KSLOT) if (SET.keys[s] === d) delete SET.keys[s];
    ctlDone();
  }
  function bindPad(b, p) {
    const was = physOf(b), other = PADB.find(x => x !== b && physOf(x) === p);
    SET.pad = SET.pad || {};
    if (other) SET.pad[other] = was;
    SET.pad[b] = p;
    for (const x of PADB) if (SET.pad[x] === x) delete SET.pad[x];
    ctlDone();
  }
  function ctlDone() {
    CTL.kb = CTL.pad = null;
    save('pg.settings', SET);
    snd('tick');
    G.pad = null;  // the field buttons are drawn again with their new labels
    if (CTL.then) CTL.then();
  }
  function hintOf(kind, k) {
    if (IN.mode === 'kb') {
      const s = KALIAS[k] || k;
      return KSLOT.some(x => x[0] === s) ? keyName(keyOf(s)) : KEYOF[k] || '';
    }
    if (IN.mode !== 'pad') return '';
    if (k === 'sprint') return glyph(physOf('RT'));
    if (kind === 'pass') return k === 'away' ? glyph(physOf('LB')) : k === 'pump' ? glyph(physOf('LT')) : '';
    const map = GMAP[kind] || {};
    for (const b in map) if (map[b] === k || (k === 'main' && map[b] === 'main')) return glyph(physOf(b));
    return k === 'timeout' ? glyph('VIEW') : '';
  }
  const GMAP = { snap: { A: 'main', X: 'motion', Y: 'hard', LB: 'audible', RB: 'flip', LT: 'protect' }, ready: { A: 'main' }, kick: { A: 'main' }, kickO: { A: 'main', Y: 'onside' }, onside: { Y: 'onside' }, fair: { A: 'fair' }, carry: { A: 'power', B: 'juke', X: 'spin', Y: 'hurdle' }, carryq: { A: 'power', B: 'juke', X: 'spin', Y: 'slide' },
    def: { A: 'dive', B: 'switch', X: 'hit', Y: 'strip', LB: 'wrap', RB: 'cut' }, deflock: { A: 'dive', X: 'hit', Y: 'strip', LB: 'wrap', RB: 'cut' }, rush: { A: 'power', B: 'juke', X: 'spin', LB: 'switch' }, rushlock: { A: 'power', B: 'juke', X: 'spin' }, route: { A: 'call' }, watch: { A: 'ff', B: 'skipd' }, watchF: { A: 'ff', B: 'skipd' }, watchK: { A: 'ff', B: 'skipd' }, watchKF: { A: 'ff', B: 'skipd' }, defpre: { B: 'switch', LB: 'audible', X: 'press', Y: 'double' }, loose: { A: 'dive' }, timeout: { A: 'timeout' } };
  addEventListener('gamepadconnected', e => toast('Controller connected' + (e.gamepad && e.gamepad.mapping === 'standard' ? '' : ' · buttons may differ')));
  addEventListener('gamepaddisconnected', () => toast('Controller disconnected'));

  const shown = el => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  };

  function pollPad(dt) {
    const all = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : [], gp = all.find(p => p.mapping === 'standard') || all[0];
    if (!gp) {
      if (GP.on) {
        GP.on = false;
        GP.x = GP.y = 0;
        GP.sprint = false;
        GP.gp = null;
        setInput(window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches ? 'kb' : 'touch');
      }
      return;
    }
    GP.gp = gp;
    const val0 = i => (gp.buttons[i] ? gp.buttons[i].value || (gp.buttons[i].pressed ? 1 : 0) : 0), raw = gp.buttons.map((_, i) => val0(i) > 0.5), rawWas = GP.raw || [];
    GP.raw = raw;
    if (CTL.pad) {  // the Controls screen is waiting for a button
      const p = PADB.find(b => raw[GB[b]] && !rawWas[GB[b]]);
      if (p) bindPad(CTL.pad, p);
      GP.prev = raw.slice();
      return;
    }
    /* the game's buttons read through the layout the player chose: `now[GB.A]` is whichever button plays A */
    const now = raw.slice(), val = i => val0(PADB.includes(GBN[i]) ? GB[physOf(GBN[i])] : i), was = GP.prev;
    for (const b of PADB) now[GB[b]] = !!raw[GB[physOf(b)]];
    GP.prev = now;
    const hit = i => now[i] && !was[i], rel = i => !now[i] && was[i];
    if (!GP.on) {
      if (!now.some(Boolean) && Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) < 0.5) return;  // it takes over from the first press, so a controller left plugged in changes nothing
      GP.on = true;
      IN.ps = /054c|dualsense|dualshock|playstation/i.test(gp.id || '');
      setInput('pad');  // the field buttons are drawn again with the controller's buttons on them
      const ui = uiLayer();
      if (ui) return navUI(ui, 0, 0, () => false, dt);  // on a screen the first press only shows the ring: it does not pick anything yet
    }
    if (IN.mode !== 'pad' && (now.some((v, i) => v && !was[i]) || Math.hypot(gp.axes[0] || 0, gp.axes[1] || 0) > 0.5)) setInput('pad');  // back on the controller after the keyboard or the screen
    let x = gp.axes[0] || 0, y = -(gp.axes[1] || 0);
    const m = Math.hypot(x, y);
    if (m < 0.2) x = y = 0;
    else if (m > 1) {
      x /= m;
      y /= m;
    }
    if (now[GB.RIGHT] || now[GB.LEFT] || now[GB.UP] || now[GB.DOWN]) {
      x = (now[GB.RIGHT] ? 1 : 0) - (now[GB.LEFT] ? 1 : 0);
      y = (now[GB.UP] ? 1 : 0) - (now[GB.DOWN] ? 1 : 0);
      const k = Math.hypot(x, y) || 1;
      x /= k;
      y /= k;
    }
    if (hit(GB.START)) {
      if (G.paused) closePause();
      else if (G.ros && G.state !== 'over' && G.state !== 'menu') openPause();
    }
    const ui = uiLayer();
    if (ui) {
      GP.x = GP.y = 0;
      GP.sprint = false;
      return navUI(ui, x, y, hit, dt, -(gp.axes[3] || 0));  // the right stick scrolls a long screen
    }
    if (GP.foc) GP.foc.classList.remove('gpf');
    GP.foc = null;
    GP.x = x;
    GP.y = y;
    GP.sprint = val(GB.RT) > 0.3;
    const zy = -(gp.axes[3] || 0);
    if (Math.abs(zy) > 0.6) {
      if ((GP.zoomT -= dt) <= 0) {
        zoomBy(zy > 0 ? 1 : -1);
        GP.zoomT = 0.28;
      }
    } else GP.zoomT = 0;
    if (hit(GB.VIEW)) act('timeout');
    const kind = G.pad || padKind();  // the buttons are being drawn again (the controller was just picked up): the press still counts
    if (kind === 'pass') {
      [GB.A, GB.B, GB.X, GB.Y, GB.RB].forEach((b, i) => {
        if (hit(b)) act('num', i);
        if (rel(b)) endCharge(i);
      });
      if (hit(GB.LB)) act('away');
      if (hit(GB.LT)) act('pump');
      return;
    }
    const map = GMAP[kind] || {};
    for (const k in map) if (hit(GB[k])) act(map[k]);
  }

  /* what a controller is pointing at when it is not playing: a dialog over the game, or the screen's own buttons */
  function uiLayer() {
    const ov = $('#ov');
    if (ov && !ov.hidden && ov.querySelector('button')) return ov;
    if (G.state !== 'pre' && G.state !== 'live' && scr.querySelector('button, input')) return scr;
    return null;
  }

  function gpFocus(el) {
    if (!el) return;
    if (GP.foc && GP.foc !== el) GP.foc.classList.remove('gpf');
    GP.foc = el;
    el.classList.add('gpf');
    if (el.tagName !== 'INPUT') el.focus({ preventScroll: true });
    const row = el.closest('.grid.row');
    if (row && row.pageTo) row.pageTo([...row.children].indexOf(el));
    else el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  function gpPress(el) {
    GP.last = { id: el.id, text: el.textContent.trim() };  // so the ring finds its place again when the screen is redrawn
    if (el.tagName === 'INPUT') {
      if (el.id === 'cn' && !el.value) {
        // no keyboard in hand: a name is picked for you (type over it if you have one)
        el.value = pick(SUR);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      el.focus();
      return;
    }
    el.click();
  }

  function navUI(root, x, y, hit, dt, sy) {
    const els = [...root.querySelectorAll('button, input, select, a[href], summary')].filter(el => !el.disabled && el.getAttribute('aria-disabled') !== 'true' && shown(el));
    if (!els.length) return;
    let cur = GP.foc && els.includes(GP.foc) ? GP.foc : null;
    if (!cur) {
      const L = GP.last, again = L && ((L.id && els.find(el => el.id === L.id)) || els.find(el => el.textContent.trim() === L.text));
      cur = again || els.find(el => el.matches('.card.sug, .go, .mode.main, #intro, #scn, #pr')) || els[0];
      gpFocus(cur);
    }
    const dir = Math.abs(x) > 0.5 || Math.abs(y) > 0.5 ? (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'R' : 'L') : y > 0 ? 'U' : 'D') : '';
    const move = d => {
      if (cur.tagName === 'INPUT' && cur.type === 'range' && (d === 'L' || d === 'R')) {
        // a slider (the difficulty): left and right move it a notch
        const v = clamp((parseFloat(cur.value) || 0) + (d === 'R' ? 1 : -1) * (parseFloat(cur.step) || 1), parseFloat(cur.min) || 0, parseFloat(cur.max) || 100);
        if (String(v) !== cur.value) {
          cur.value = String(v);
          cur.dispatchEvent(new Event('input', { bubbles: true }));
          cur.dispatchEvent(new Event('change', { bubbles: true }));
        }
        return;
      }
      if (cur.tagName === 'INPUT' && cur.inputMode === 'numeric' && (d === 'L' || d === 'R')) {
        cur.value = String(clamp((parseInt(cur.value, 10) || 0) + (d === 'R' ? 1 : -1), 1, 99));  // a number box: left and right change it
        cur.dispatchEvent(new Event('input', { bubbles: true }));
        return;
      }
      const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
      let best = null, bs = 1e9;
      for (const el of els) {
        if (el === cur) continue;
        const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
        const along = d === 'R' ? dx : d === 'L' ? -dx : d === 'D' ? dy : -dy, across = d === 'R' || d === 'L' ? Math.abs(dy) : Math.abs(dx);
        if (along <= 4) continue;
        const sc = along + across * 2.2;
        if (sc < bs) {
          bs = sc;
          best = el;
        }
      }
      if (best) gpFocus((cur = best));
    };
    if (sy && Math.abs(sy) > 0.25) {
      // scroll the screen the ring is on (the news, the feed, a long list) without moving the ring
      let sc = cur.parentElement;
      while (sc && sc !== root.parentElement && !(sc.scrollHeight > sc.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
      if (sc && sc !== root.parentElement) sc.scrollTop -= sy * Math.abs(sy) * dt * 1300;
    }
    if (dir !== GP.nav.dir) {
      GP.nav.dir = dir;
      GP.nav.t = 0.38;
      if (dir) move(dir);
    } else if (dir && (GP.nav.t -= dt) <= 0) {
      GP.nav.t = 0.11;
      move(dir);
    }
    if (hit(GB.A)) return gpPress(cur);
    if (hit(GB.B)) {
      if (G.paused) return $('#pk') ? $('#pk').click() : closePause();
      const b = [...root.querySelectorAll('.back, #pk')].find(shown);
      if (b) gpPress(b);
      return;
    }
    if (hit(GB.LB) || hit(GB.RB)) {
      // the tabs on this screen (the group holding the ring, or the first one)
      const groups = [...root.querySelectorAll('.tabs, .seg')].filter(shown), g = groups.find(g => g.contains(cur)) || groups[0];
      if (g) {
        const bs = [...g.querySelectorAll('button')].filter(shown), i = Math.max(0, bs.findIndex(b => b.classList.contains('on'))), nb = bs[clamp(i + (hit(GB.RB) ? 1 : -1), 0, bs.length - 1)];
        if (nb && nb !== bs[i]) gpPress(nb);
      }
      return;
    }
    if (hit(GB.LT) || hit(GB.RT)) {
      // a page along the play-call row
      const cards = [...root.querySelectorAll('.grid.row .card')];
      if (cards.length) {
        const i = Math.max(0, cards.indexOf(cur)), row = cards[0].parentElement, per = row.per ? row.per() : 3;
        gpFocus(cards[clamp(i - (i % per) + (hit(GB.RT) ? per : -per), 0, cards.length - 1)]);
      }
    }
  }

