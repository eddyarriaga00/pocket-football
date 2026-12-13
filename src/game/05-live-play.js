/* src/game/05-live-play.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- live tick ---------- */
  /* 3.91: footing. Outdoors in rain or snow nobody gets going or changes direction as fast (grip), and a man who
     plants hard at speed to go back the other way can lose his feet for a moment: a short stumble, never a fall.
     The slip has its own dice. Off in simulated games and in tests unless PG.dbg.gripOn. */
  let dbgGrip = false;
  const gripNow = () => (AUTO || QUIET || (window.PG_TEST && !dbgGrip) || !G.env || G.env.roof ? 1 : G.env.weather === 'rain' ? 0.86 : G.env.weather === 'snow' ? 0.78 : 1);
  function integrate(dt) {
    const grip = gripNow();
    for (const p of P) {
      if (p.down || p.eng || p.block) continue;
      if (p.slipCd > 0) p.slipCd -= dt;
      if (p.stun > 0) {
        p.stun -= dt;
        p.vx *= 0.8;
        p.vy *= 0.8;
      } else if (p.dive <= 0) {
        let ax = p.dvx - p.vx, ay = p.dvy - p.vy;
        const m = hyp(ax, ay), ma = p.acc * dt * grip;
        if (grip < 1 && !(p.slipCd > 0)) {
          const sp = hyp(p.vx, p.vy), want = hyp(p.dvx, p.dvy);
          if (sp > p.spd * 0.72 && want > p.spd * 0.5 && p.vx * p.dvx + p.vy * p.dvy < -0.2 * sp * want) {
            p.slipCd = 1.6;  // one roll a cut
            if (G.state === 'live' && Math.random() < (grip < 0.8 ? 0.08 : 0.05)) {
              p.stun = Math.max(p.stun || 0, 0.32);
              G.slips = (G.slips || 0) + 1;
            }
          }
        }
        if (m > ma) {
          ax *= ma / m;
          ay *= ma / m;
        }
        p.vx += ax;
        p.vy += ay;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.anim += hyp(p.vx, p.vy) * dt;
      if (p !== ps.carrier) {
        p.x = clamp(p.x, -2, FW + 2);
        p.y = clamp(p.y, -11, 111);
      }
    }
    /* nobody stands inside another man: two closer than 0.9 are pushed apart. 2.72: a pair 0.9 or more apart on
       either line cannot be, and is passed over before the distance is worked out (most of the 231 pairs) */
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j];
      if (a.down || b.down || a.eng === b || b.eng === a) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      if (!(dx < 0.9 && dx > -0.9 && dy < 0.9 && dy > -0.9)) continue;
      const d = hyp(dx, dy);
      if (d < 0.9 && d > 0.001) {
        const q = (0.9 - d) / 2 / d;
        a.x -= dx * q;
        a.y -= dy * q;
        b.x += dx * q;
        b.y += dy * q;
      }
    }
  }

  /* One step of a live play, in parts (1.40: these were stretches of tick). Every player's timers and what he does
     next; */
  function tickPlayers(dt, c, cl, off) {
    for (const p of P) {
      if (p.down) continue;
      p.tcd -= dt;
      p.immune -= dt;
      p.beat -= dt;
      p.juke -= dt;
      p.jcd -= dt;
      p.callT -= dt;
      p.manT -= dt;
      p.thrT -= dt;
      if (p.pump > 0) p.pump -= dt;
      p.spinT -= dt;
      p.stiff -= dt;
      p.truck -= dt;
      p.hurdle -= dt;
      p.pcd -= dt;
      p.hcd -= dt;
      p.hit -= dt;
      p.strip -= dt;
      p.dcd -= dt;
      p.flat -= dt;
      p.bull -= dt;  // pass-rush moves (2.66): a bull rush driving, and the wait before the next move
      p.rmcd -= dt;
      if (p.rd > 0 && ps.open) p.rd -= dt;
      if (p.dive > 0) {
        p.dive -= dt;
        p.wrapT -= dt;
        p.cutT -= dt;
        if (p.dive <= 0) {
          p.stun = p.wrapK ? 0.35 : 0.7;  // a missed wrap is back on balance soonest
          p.wrapK = false;
        }
        continue;
      }
      if (p.stun > 0) {
        p.dvx = p.dvy = 0;
        continue;
      }
      if (p.eng || p.block) continue;
      if (ps.fum && !ps.fum.scoop) {
        // a loose ball: everyone close goes for it, and dives when he is near enough
        const b = ps.loose, d = hyp(p.x - b.x, p.y - b.y);
        if (d < 15) {
          seek(p, b.x, b.y, 1, true);
          if (d < 2.3 && ps.fum.t > 0.3 && (AUTO || p !== G.sel) && p.team !== ps.fum.by.team && p.goScoop === undefined) p.goScoop = rnd() < 0.4;  // a defender may stay on his feet and try to pick it up
          if (d < 2.3 && ps.fum.t > 0.3 && (AUTO || p !== G.sel) && !p.goScoop) {
            p.vx = (b.x - p.x) / (d || 1) * p.spd * 1.5;
            p.vy = (b.y - p.y) / (d || 1) * p.spd * 1.5;
            p.dive = 0.26;
          }
        } else p.dvx = p.dvy = 0;
        continue;
      }
      if (p === c) {
        carrierCtl(p, dt);
        continue;
      }
      if (ps.turnover) {
        if (c && p.team === c.team) blockAI(p, cl);
        else if (c) pursue(p, c);
        else p.dvx = p.dvy = 0;
        continue;
      }
      if (p.team === off) offAI(p, cl);
      else defAI(p);
    }
  }

  /* ...the user's own block, when he is a blocker; */
  function tickUserBlock(dt, off, me) {
    if (me && off === 0 && !ps.turnover && me !== ps.carrier && !me.down && me.stun <= 0 && inp.manual && !(ps.mode === 'run' && !ps.handoff && me === ps.runner)) {
      if (me.block) {
        const d = me.block;
        release(d);
        me.beat = 0.5;
        d.immune = 0.4;
      }
      if (!me.eng) {
        manual(me);
        me.manT = 0.6;
        if (me.route && me.wp < me.route.pts.length && ps.mode === 'pass' && !ps.open) {
          // steering through a cut counts it as run: let go and he carries on to the next one, not back to this one
          const w = me.route.pts[me.wp], pv = me.wp ? me.route.pts[me.wp - 1] : [me.sx, me.sy], sx = w[0] - pv[0], sy = w[1] - pv[1], L = hyp(sx, sy) || 1;
          if (hyp(w[0] - me.x, w[1] - me.y) < 1.5 || ((me.x - pv[0]) * sx + (me.y - pv[1]) * sy) / L > L) me.wp++;
        }
        if ((ps.open || ps.mode === 'run' || !me.route) && me.beat <= 0) for (const o of P) if (o.team !== 0 && !o.down && !o.eng && o.stun <= 0 && o.immune <= 0 && o.dive <= 0 && dist(me, o) < 1.3) {
          engage(me, o, passPro());
          break;
        }
      }
    }
  }

  /* ...the men locked up in blocks; */
  /* the defender a person is steering: yours, or the friend's in head to head (UOD: set each step) */
  const UOD = [false, false], selU = d => (d === G.sel && UOD[0]) || (!!G.sel2 && d === G.sel2 && UOD[1]);
  function tickBlocks(dt, uod) {
    for (const d of P) {
      const b = d.eng;
      if (!b) continue;
      if (b.down || b.stun > 0 || d.down) {
        release(d);
        continue;
      }
      const g = ps.carrier || (ps.air ? { x: ps.air.x1, y: ps.air.y1 } : d);
      let ux = g.x - d.x, uy = g.y - d.y;
      const l = hyp(ux, uy) || 1;
      ux /= l;
      uy /= l;
      const run = ps.open || ps.mode === 'run', bd = b.team === 0 ? 1 : -1, sp = (run ? 0.5 : 1.0) * (d.bull > 0 ? 2.4 : 1);  // a bull rush walks the blocker back (2.66)
      /* on a run the blocker drives his man downfield; each run play says how hard its line comes off the ball */
      const push = (!run ? 0 : ps.mode === 'run' && G.op.run && b.isOL ? G.op.run.push || 0.9 : 0.9) * (d.bull > 0 ? 0.3 : 1);
      d.vx = ux * sp;
      d.vy = uy * sp + bd * push;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      const k = Math.min(1, dt * 12);
      b.x += (d.x + ux * 0.85 - b.x) * k;
      b.y += (d.y + uy * 0.85 - b.y) * k;
      b.vx = d.vx;
      b.vy = d.vy;
      b.anim += dt * 3;
      d.anim += dt * 3;
      d.shed -= dt * (run ? (l < 6 ? 4 : 1) : (l < 3.5 ? 2.5 : 1)) * (selU(d) ? 1.8 : 1);
      if (d.shed <= 0) {
        release(d);
        d.immune = 1.3;
        b.beat = 1.6;
      }
    }
  }

  /* ...and the tackles: every defender in reach of the man with the ball. True when the play ended here. */
  /* how likely this tackle is: the two men's ratings, a catch in the open, the kind of try (a dive, a wrap, a cut,
     a hit), help close by, and the runner's move. null: he hurdled a diving man, who never touches him */
  function tackleOdds(o, c2) {
    let pr = 0.76 + ((o.tkl ?? o.rt) - 75) * 0.006 - ((c2.brk ?? c2.rt) - 75) * 0.005;
    /* after a catch: an open-field tackle on a receiver, who has no blockers in front of him. Measured 2026-11-16 at
       70% made against the NFL's 85 to 90% (and 15% of completions went for touchdowns, about twice the league's),
       so it is surer; the run game, at 4.4 a carry, is left as it was. */
    if (ps.caught) pr += 0.14;
    if (o.eng) pr *= 0.42;
    if (o.dive > 0 && !(o.wrapT > 0) && !(o.cutT > 0)) pr += 0.2;
    if (o.wrapT > 0) pr += 0.28;  // a form tackle (2.29)
    if (o.cutT > 0) {
      pr += 0.22;  // low, at the legs
      if (c2.juke > 0) pr *= 0.75;  // a cut is easy to step past
    }
    for (const q of P) if (q.team === o.team && q !== o && !q.down && q.stun <= 0 && dist(q, c2) < 2.2) pr += 0.15;
    /* a juke: yours (your timing) leaves him grabbing air; the computer's works as well as the runner is elusive
       (it used to be the same 0.22 for both, and computer runners juked on most catches and broke nearly all of them) */
    if (c2.juke > 0) pr *= isCtl(c2) ? clamp(0.22 - ((c2.jk ?? 80) - 80) * 0.005, 0.12, 0.34) : clamp(0.45 - ((c2.jk ?? 80) - 80) * 0.01, 0.3, 0.65);  // 2.63: the computer's centred on 80, now that every back has a juke rating;: yours depends on his juke rating too (0.22 for every back before)
    if (ps.mode === 'run' && G.op.run && G.op.run.fast && ps.t < 0.8) pr *= 0.3;  // a sneak goes in behind the wedge: hard to stop for the first step or two
    if (c2.hurdle > 0) {
      if (o.dive > 0 && o.hit <= 0 && !(o.wrapT > 0)) return null;  // sailed over the diving (or cutting) tackler
      pr += 0.18;  // met in the air
    }
    if (o.cutT > 0) {}  // under the stiff arm and the lowered shoulder: neither beats a cut
    else if (c2.truck > 0) pr *= clamp(0.52 - ((c2.brk ?? c2.rt) - 75) * 0.008, 0.3, 0.7);
    else if (c2.stiff > 0) pr *= clamp(0.58 - ((c2.brk ?? c2.rt) - 80) * 0.008, 0.42, 0.74);  // 2.63: a stronger back's stiff arm holds off more (0.58 for all before)
    if (o.hit > 0) pr += 0.1;
    if (o.strip > 0) pr -= 0.2;
    if (c2 === ps.qb && ps.mode === 'pass' && !ps.thrown && !ps.open) pr = 0.93;
    if (selU(o)) pr += 0.1;
    if (o.team === 1) pr += 0.12 * sld('ctk');  // the slider
    return pr;
  }

  /* the harness's count of tackles tried after a catch */
  function tackleCount(o, c2, pr, made) {
    const T = window.PG_TKL = window.PG_TKL || { n: 0, made: 0, pr: 0, juke: 0, truck: 0, stiff: 0, eng: 0, first: 0, firstYds: 0, firstT: 0 };
    T.n++;
    if (!ps.tried) {  // the first try after the catch: how far he got before anybody reached him
      ps.tried = true;
      T.first++;
      T.firstYds += (c2.y - ps.cy) * G.dir;
    }
    T.pr += clamp(pr, 0.08, 0.97);
    if (made) T.made++;
    if (c2.juke > 0) T.juke++;
    if (c2.truck > 0) T.truck++;
    if (c2.stiff > 0) T.stiff++;
    if (o.eng) T.eng++;
  }

  /* he is down (or the ball is out): the slide, the fall forward, the hit's sound and feel, and the whistle unless
     the ball is loose. Always true: the play is over or turned into a scramble */
  function madeTackle(o, c2) {
    /* does the ball come out? rare on a normal tackle, likely enough on a hit stick or a strip to be worth the risk */
    let fum = 0.016 * G.wx.fum * clamp(1 - ((c2.brk ?? c2.rt) - 75) * 0.015, 0.5, 1.5);
    if (o.hit > 0) fum += 0.085;
    if (o.strip > 0) fum += 0.13;
    if (c2.hurdle > 0) fum *= 2.5;
    if (o.wrapT > 0) fum = 0;  // wrapped up: the ball stays in
    let out = false;  // this tackle knocks the ball loose (ps.fum may already be set: a scooped fumble being returned)
    if (rnd() < fum && !(ps.fum && ps.fum.scoop)) {
      out = true;
      ps.fum = { t: 0, by: c2, forced: o, y0: c2.y };  // y0: the spot of the fumble (fumbleBack)
      ps.loose = { x: c2.x, y: c2.y, z: 1.1, vx: c2.vx * 0.4 + rnd(-3, 3), vy: c2.vy * 0.4 + rnd(-3, 3), vz: 3.2 };
      if (!AUTO && G.me && o === G.me) G.my.ff = (G.my.ff || 0) + 1;
      credit(o, 'ff', 1);
    }
    const pw = clamp(0.45 + hyp(o.vx - c2.vx, o.vy - c2.vy) / 14, 0.5, 1.3);
    /* the pair keeps a little of its momentum and slides to a stop together */
    c2.slx = o.slx = o.vx * 0.45 + c2.vx * 0.3;
    c2.sly = o.sly = o.vy * 0.45 + c2.vy * 0.3;
    c2.sl = o.sl = 0.32;
    /* Falling forward (2.62): a runner going downhill is not stopped dead; he leans and drives and goes down a
       yard or a yard and a half past where he was first held, less when the tackler meets him square and hard, more for a
       strong back. The ball is spotted where he lands (the slide carries him there), short of the goal line.
       Not a sack, and not on a kick return. */
    ps.fall = 0;
    if (!out && !(c2 === ps.qb && ps.mode === 'pass' && !ps.thrown && !ps.open) && ps.mode !== 'ko') {
      const td = c2.team === 0 ? 1 : -1, vf = Math.max(0, c2.vy * td), tf = Math.max(0, -o.vy * td);
      let f = clamp(0.2 + vf * 0.15 - tf * 0.09 + ((c2.brk ?? c2.rt) - 75) * 0.01, 0, 1.6);
      if (o.hit > 0) f *= 0.3;  // stood up by the big hit
      f = Math.min(f, td > 0 ? Math.max(0, 99.6 - c2.y) : Math.max(0, c2.y - 0.4));
      ps.fall = f * td;
      c2.sly = o.sly = ps.fall / 0.183;  // the slide's 0.32 s, fading as it does, covers 0.183 s of this speed
    }
    c2.down = true;
    o.fell = 1;
    o.vx = o.vy = 0;
    ps.tackler = o;
    ps.userTkl = AUTO || o.team !== 0 || !G.sel ? 0 : o === G.sel ? 2 : G.sel.team === 0 && !G.sel.down && dist(G.sel, c2) < 2.6 ? 1 : 0;
    snd('hit', { power: pw, x: c2.x });
    if ((userP(c2) && c2.team === 0) || o === G.sel || pw > 1.05) buzz(Math.round(14 + pw * 22));  // you feel the ones you are in, and the big ones
    if (pw > 1.05 && !QUIET && !AUTO && PG.audio) PG.audio.crowd.ooh(0.6);
    hitFx(c2.x, c2.y);
    if (out) {
      // the whistle waits: the ball is live until somebody falls on it
      ps.carrier = null;
      G.sel = G.lock ? G.me : null;
      unblock();
      if (!AUTO && !QUIET) {
        buzz(45);
        toast('Fumble! Get on it');
        snd('shout', { x: c2.x });
        vo('fumble', { pri: 2 });
        if (PG.audio) PG.audio.crowd.ooh(0.9);
      }
      return true;
    }
    finish('tackle');
    return true;
  }

  /* he got away: the tackler is left stunned (on the turf after a cut, put on his back by a truck stick), the
     runner slowed */
  function brokenTackle(o, c2) {
    release(o);
    c2.shrugN = (c2.shrugN || 0) + 1;  // drawn as a stumble through the tackle (render3d.js); the game itself does not read it
    const moved = c2.truck > 0 ? 'truck' : c2.stiff > 0 ? 'stiff' : '';
    o.stun = o.cutT > 0 ? 1.5 : o.hit > 0 ? 1.3 : moved ? 1.2 : 0.9;  // a missed hit stick takes longer to recover from, a missed cut longest
    if (o.cutT > 0) o.flat = 1;  // left on the turf
    o.dive = 0;
    o.hit = 0;
    o.wrapT = 0;
    o.cutT = 0;
    if (moved) {
      const dx = o.x - c2.x, dy = o.y - c2.y, m = hyp(dx, dy) || 1;
      o.vx = dx / m * 5;
      o.vy = dy / m * 5;
      if (moved === 'truck') o.flat = 1.2;  // put on his back
    }
    c2.vx *= moved === 'truck' ? 0.6 : 0.7;
    c2.vy *= moved === 'truck' ? 0.6 : 0.7;
    snd('hit', { power: moved === 'truck' ? 0.9 : 0.45, x: c2.x });
    if (userP(c2) && c2.team === 0) toast(moved === 'truck' ? 'Ran him over!' : moved === 'stiff' ? 'Stiff arm!' : 'Broken tackle!');
  }

  function tickTackles(dt, uod, c2) {
    if (c2 && G.state === 'live') {
      for (const o of P) {
        if (o.team === c2.team || o.down || o.stun > 0 || o.tcd > 0) continue;
        const d = dist(o, c2);
        if (d > (o.wrapT > 0 ? 1.25 : o.cutT > 0 ? 1.5 : o.dive > 0 ? 1.7 : o.eng ? 1.15 : 1.05)) continue;
        o.tcd = 0.8;
        const pr = tackleOdds(o, c2);
        if (pr === null) continue;
        const made = rnd() < clamp(pr, 0.08, 0.97);
        if (!made && c2 === G.me) abilityOn(c2, 'Escape Artist');
        if (window.PG_TEST && ps.caught) tackleCount(o, c2, pr, made);  // test hook: tackles after a catch (tools/harness.js sets PG_TEST)
        if (made) return madeTackle(o, c2);
        brokenTackle(o, c2);
      }
      if (c2.team === 0 ? c2.y >= 100 : c2.y <= 0) finish('td');
      else if (c2.x < 0 || c2.x > FW) finish('oob');
      else if (c2.y < -10 || c2.y > 110 || ps.t > 30) finish('tackle');
    }
  }

  function tick(dt) {
    ps.t += dt;
    if (ps.rel && !ps.rel.done && ps.t - ps.rel.t < 0.5) {
      /* roughing the passer: a rusher who gets there just after the ball is gone, now and then hits him late and hard */
      const q = ps.rel.q;
      if (P.some(o => o.team !== q.team && !o.down && hyp(o.x - q.x, o.y - q.y) < 1.0)) {
        ps.rel.done = true;
        if (watched() && !ps.lateFlag && Math.random() < 0.06) ps.lateFlag = 'Roughing the passer';
      }
    }
    if (!G.drill && G.try2 == null && G.patKick == null) G.clock = Math.max(0, G.clock - dt);  // no clock in practice or on a try (a blocked extra point played out, 2.70)
    const off = ps.offTeam;
    if (ps.mode === 'run' && !ps.handoff) {
      const rn = ps.runner, dl = G.op.run.delay || 0;
      /* a run-pass option is handed off a second in, unless a throw is being wound up at that moment (then a little longer) */
      const give = ps.rpo ? ps.t > RPO_T && !(G.chg && ps.t < RPO_T + 0.6)
        : rn === ps.qb ? ps.t > (G.op.run.fast ? 0.1 : 0.45) : ps.mot && ps.mot.sweep ? dist(rn, ps.qb) < 1.8 || ps.t > 0.5  // from jet motion: handed off as he flies past
        : ps.t > dl + 0.3 && (G.op.run.toss || dist(rn, ps.qb) < 1.3 || ps.t > dl + 0.9);
      if (give) {
        // a toss is pitched at once, so the defense sees it sooner
        ps.handoff = true;
        ps.carrier = rn;
        openField(ps.keyed ? 0.08 : 0.24, ps.keyed ? 0.3 : 0.62);  // a keyed run (2.64) is read at once
      }
    }
    const cl = new Set();
    const c = ps.carrier;
    if (c && c === G.me && c === ps.qb && !ps.thrown && !ps.handoff && !ps.whl && (c.y - ps.los) * G.dir >= 10) {
      ps.whl = 1;
      abilityOn(c, 'Wheels');  // a ten-yard run of his own
    }
    const uod = userOnD(0), uod2 = !!G.net2 && userOnD(1);
    UOD[0] = uod;
    UOD[1] = uod2;
    if (uod2 && (!G.sel2 || G.sel2.team !== 1 || G.sel2.down)) asGuest(switchDef);  // the friend's defender (head to head)
    const me = AUTO ? null : G.me;
    if (c) {
      // the ball carrier's fastest moment, for the top speed card: his speed held over about a third of a second, the
      // way tracking chips report it (a juke or a hit is a jolt of a frame or two, not a speed; unsmoothed it read 27 mph)
      c.sv = (c.sv || 0) + (hyp(c.vx, c.vy) - (c.sv || 0)) * Math.min(1, dt / 0.35);
      c.top = Math.max(c.top || 0, c.sv);
    }
    for (const p of P) if (p.bt && !p.down && btValid(p)) cl.add(p.bt);
    if (uod) {
      if (G.lock) G.sel = G.me;
      else if (!G.sel || G.sel.team !== 0 || G.sel.down) switchDef();
    }
    tickPlayers(dt, c, cl, off);
    if (uod) {
      const s = G.sel;
      if (s && !s.down && s.stun <= 0 && !s.eng && s.dive <= 0 && inp.manual) manual(s);
    }
    if (uod2) {
      const s = G.sel2;
      if (s && !s.down && s.stun <= 0 && !s.eng && s.dive <= 0 && inp2.manual) manual(s);
    }
    // career: the locked player away from the ball (routes, blocking)
    tickUserBlock(dt, off, me);
    // engaged pairs
    tickBlocks(dt, uod);
    integrate(dt);
    // ball
    if (ps.air) {
      const a = ps.air;
      a.t += dt;
      const s = Math.min(1, a.t / a.T);
      a.x = lerp(a.x0, a.x1, s);
      a.y = lerp(a.y0, a.y1, s);
      a.z = 1.8 * (1 - s) + 1.2 * s + a.h * 4 * s * (1 - s);
      if (s >= 1) resolvePass();
    }
    if (ps.fum && !ps.fum.scoop && G.state === 'live' && scramble(dt)) return;
    // tackles
    const c2 = ps.carrier;
    if (tickTackles(dt, uod, c2)) return;
  }

  /* The box score: one line per player who did something on a played snap (simulated drives have no players).
     It feeds the player of the game. */
  function credit(p, k, v) {
    if (QUIET || !p || !G.box) return;
    const key = p.team + (p.bk || p.role), b = G.box[key] || (G.box[key] = { name: p.name, first: p.first || '', num: p.num, team: p.team, role: p.bk || p.role });
    b[k] = (b[k] || 0) + v;
    formAdd(p, key, k, v);
  }

  /* Hot and cold (2.12). Within a game a player's run of plays warms him up or cools him down: completions, touchdowns,
     big gains, sacks and takeaways add, picks, fumbles and stops subtract. At +3 he is hot (a few points on his
     ratings and a touch of speed, and a mark by his letter), at -3 cold (the other way); it takes a turn back past
     the middle to lose either. Played games only: never in simulations or the seeded test game (PG.dbg.formOn). */
  /* Only a perfect ball is caught (2.14, the owner: "make it so it's only a completion if it's perfect"): a throw of
     yours from the ring that is let go outside the green gets away from him (wide, high or at his feet), and only a
     defender can catch it. The computer's passers are not touched. Played games only (PG.dbg.strictOn for tests). */
  let dbgStrict = false, dbgCov = null;
  const strictOn = () => !window.PG_TEST || dbgStrict;
  let dbgForm = false;
  const formOn = () => !AUTO && !QUIET && !G.drill && (!window.PG_TEST || dbgForm);
  const FORMV = { comp: 0.8, att: -0.5, ptd: 1.5, pint: -2.5, rec: 0.6, td: 1.5, sack: 2, int: 2.5, ff: 1.5, fr: 1, tkl: 0.25 };
  function formAdd(p, key, k, v) {
    if (!formOn()) return;
    let d = FORMV[k] ?? 0;
    if (k === 'recyd') d = Math.min(1.5, v / 15);
    if (k === 'ryd') d = v >= 8 ? 1 : v <= 0 ? -0.7 : 0;
    if (!d) return;
    const F = G.form || (G.form = {}), f = F[key] || (F[key] = { v: 0, s: 0 });
    f.v = clamp(f.v + d, -4, 4);
    const was = f.s;
    if (f.v >= 3) f.s = 1;
    else if (f.v <= -3) f.s = -1;
    else if ((f.s === 1 && f.v < 1) || (f.s === -1 && f.v > -1)) f.s = 0;
    if (f.s !== was && f.s) {
      const say = () => toast(`#${p.num} ${p.name} ${f.s > 0 ? 'is heating up' : 'has gone cold'}`);
      later(say, 1400, () => G.ros && say());
    }
  }
  const formOf = (team, role) => (formOn() && G.form && G.form[team + role] ? G.form[team + role].s : 0);

  /* the rest of a pro stat sheet, kept apart from G.stats (which the seeded test game is pinned on): first downs,
     flags and their yards, sacks made, and seconds of possession */
  const ts = t => (G.ts || (G.ts = [0, 1].map(() => ({ fd: 0, pen: 0, peny: 0, sk: 0, top: 0 }))))[t];
  /* time of possession: the game clock that has run since the last look belongs to the side that had the ball then */
  function topTick() {
    const m = G.topM;
    if (m && !G.drill) ts(m.t).top += Math.max(-60, m.q === G.q ? m.clock - G.clock : m.clock);
    G.topM = { t: G.poss, q: G.q, clock: G.clock };
  }

  /* only: a side's own best man (the championship game's MVP comes from the winners, as it does in the pro game) */
  function playerOfGame(only) {
    const win = G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1, n = k => k || 0;
    let best = null, top = 0;
    for (const key in G.box) {
      const b = G.box[key];
      if (only !== undefined && b.team !== only) continue;
      const sc = (n(b.pyd) / 25 + n(b.ptd) * 4 - n(b.pint) * 2 + n(b.ryd) / 10 + n(b.recyd) / 10 + n(b.td) * 6 + n(b.tkl) + n(b.sack) * 2 + n(b.int) * 3 + n(b.ff) * 2 + n(b.fr) * 2) * (b.team === win ? 1.2 : 1);
      if (sc > top) {
        top = sc;
        best = b;
      }
    }
    if (!best || top < (only !== undefined ? 0.5 : 4)) return null;  // a side's own MVP is named even on a quiet day
    const b = best, parts = [];
    if (b.att) parts.push(`${n(b.comp)}/${b.att}, ${n(b.pyd)} yds` + (b.ptd ? `, ${b.ptd} TD` : ''));
    if (b.car) parts.push(`${b.car} car, ${n(b.ryd)} yds`);
    if (b.rec) parts.push(`${b.rec} rec, ${n(b.recyd)} yds`);
    if (b.td) parts.push(`${b.td} TD`);
    if (b.tkl) parts.push(`${b.tkl} tkl`);
    if (b.sack) parts.push(`${b.sack} sack${b.sack > 1 ? 's' : ''}`);
    if (b.int) parts.push(`${b.int} INT`);
    if (b.ff) parts.push(`${b.ff} forced fumble${b.ff > 1 ? 's' : ''}`);
    if (b.fr) parts.push(`${b.fr} fumble recover${b.fr > 1 ? 'ies' : 'y'}`);
    return { name: b.name, first: b.first || '', num: b.num, team: b.team, role: b.role, line: parts.join(' · ') };
  }

  const potdHtml = () => (G.potd ? `<button class="btn2" id="potd" style="margin:8px 0 2px">Watch the play of the game<small style="display:block;font-weight:500;text-transform:none;letter-spacing:0;color:var(--mute);margin-top:2px">${G.potd.text}</small></button>` : '');
  const potgHtml = () => {
    const p = playerOfGame();
    return p ? `<p class="potg"><small>Player of the game</small><b>#${p.num} ${p.first ? p.first + ' ' : ''}${p.name} · ${ab(p.team)}</b><span>${p.line}</span></p>` : '';
  };

  /* a ball on the ground: gravity, a dead bounce or two with a random kick, then it rolls to a stop */
  function bounce(b, dt) {
    b.vz -= 14 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    if (b.z < 0.16) {
      b.z = 0.16;
      if (b.vz < -1.2) {
        if (b.vz < -2.2) snd('thud', { x: b.x, power: clamp(-b.vz / 9, 0.25, 1) });  // the first bounces can be heard; the last little hops cannot
        b.vz = -b.vz * 0.45;
        b.vx = b.vx * 0.6 + rnd(-1.6, 1.6);
        b.vy = b.vy * 0.6 + rnd(-1.6, 1.6);
      } else {
        b.vz = 0;
        const fr = Math.pow(0.04, dt);
        b.vx *= fr;
        b.vy *= fr;
      }
    }
  }

  /* The ball is loose. Anyone who reaches it can fall on it; a miss sends it squirting away again. A defender who gets
     to it while it is still bouncing can scoop it up instead and run with it, the scoop-and-score. Out of bounds, or
     three seconds with nobody on it, and it stays with the team that lost it. Returns true when the play is over. */
  function scramble(dt) {
    const b = ps.loose, f = ps.fum;
    f.t += dt;
    bounce(b, dt);
    if (b.x < 0 || b.x > FW || b.y < -10 || b.y > 110) return recover(null);
    if (f.t > 0.35 && b.z < 1.3) for (const p of P) {
      if (p.down || p.fell || p.stun > 0 || p.flat > 0 || (p === f.by && !f.muff && !f.blk) || hyp(p.x - b.x, p.y - b.y) > 1.15) continue;  // a returner may fall on his own muff, a kicker on his blocked kick; a tackled runner cannot
      const mine = !AUTO && p === G.sel && p.team === 0;  // the player you are steering is surer of it
      if (rnd() < (mine ? 0.8 : 0.5)) {
        if (p.team !== f.by.team && !(p.dive > 0) && rnd() < (b.z > 0.35 ? 0.7 : 0.55)) return scoop(p);  // on his feet when he gets to it, cleanly: he is away
        return recover(p);
      }
      b.vx = rnd(-4.5, 4.5);
      b.vy = rnd(-4.5, 4.5);
      b.vz = 2.6;
      p.stun = 0.8;
      p.dive = 0;
      snd('hit', { power: 0.3 });
    }
    if (f.t > 3.2) {
      let best = null, bd = 1e9;
      for (const p of P) if (!p.down && !p.fell) {
        const d = hyp(p.x - b.x, p.y - b.y);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      return recover(best);
    }
    return false;
  }

  /* a defender picks the ball up on the run: the play goes on as a return, like an interception's */
  function scoop(p) {
    const f = ps.fum, b = ps.loose;
    f.scoop = true;
    f.own = false;
    ps.loose = null;
    ps.carrier = p;
    ps.gotY = p.y;  // where the defense gained it: the momentum rule (defDowned)
    ps.turnover = true;
    ps.open = true;
    p.dive = 0;
    b.z = 1;
    for (const q of P) {
      q.eng = null;
      q.block = null;
      if (q.team !== p.team && hyp(q.x - p.x, q.y - p.y) < 3) q.tcd = Math.max(q.tcd || 0, 0.45);  // the men round the ball have just dived or been knocked off it: a half-second start
    }
    credit(p, 'fr', 1);
    if (!AUTO && G.me && p === G.me) G.my.fr = (G.my.fr || 0) + 1;
    if (!AUTO && !QUIET) {
      toast('Scooped up!');
      vo('scoop', { pri: 2 });
      if (PG.audio) PG.audio.crowd.ooh(1);
      buzz(40);
    }
    return false;
  }

  /* NFL (3.27): an offense's fumble that goes forward and out of bounds comes back to the spot of the fumble; and on
     fourth down, on a try, or after the two-minute warning, only the man who fumbled may recover and advance it, so a team-mate
     who falls on it ahead of that spot (in the end zone too: no touchdown) has it at the spot of the fumble. The out of the end zone touchback is f.tb. Sets f.back when it applies. */
  function fumbleBack(f, b, p) {
    if (f.y0 == null || f.muff || f.blk || f.tb || p === f.by) return false;
    const restricted = G.try2 != null || G.patKick != null || (G.warned && G.warned[G.q]);
    if (p && !restricted && (G.down !== 4 || ps.turnover || ps.mode === 'ko' || f.by.team !== ps.offTeam)) return false;
    const ahead = (b.y - f.y0) * (f.by.team === 0 ? 1 : -1) > 0.05;
    if (!ahead) return false;
    f.back = true;
    return true;
  }

  /* p falls on the ball; null means it went out of bounds and goes back to the team that fumbled */
  function recover(p) {
    const f = ps.fum, b = ps.loose, own = !p || p.team === f.by.team;
    f.own = own;
    if (p) {
      p.fell = 1;
      p.vx = p.vy = 0;
      b.x = p.x;
      b.y = p.y;
      b.z = 0.3;
      b.vx = b.vy = b.vz = 0;
      credit(p, 'fr', 1);
      if (!AUTO && G.me && p === G.me) G.my.fr = (G.my.fr || 0) + 1;
    }
    /* the play is scored from where the ball ended up, by whoever has it */
    ps.carrier = p || Object.assign({}, f.by, { x: clamp(b.x, 0.5, FW - 0.5), y: clamp(b.y, -9.5, 109.5) });
    /* NFL: the offense's fumble that goes out of bounds in the end zone it is attacking is a touchback, the other
       side's ball at its own 20 (3.18; it used to be the fumbling side's ball at the 1). Not on a kick. */
    f.tb = !p && ps.mode !== 'ko' && !f.blk && f.by.team === ps.offTeam && (f.by.team === 0 ? b.y >= 100 : b.y <= 0);
    if (own && fumbleBack(f, b, p)) {
      ps.carrier = Object.assign({}, p || f.by, { x: clamp(b.x, 0.5, FW - 0.5), y: f.y0 });
      ps.fall = 0;
      finish(p ? 'tackle' : 'oob');
      return true;
    }
    if (p && (p.team === 0 ? b.y >= 100 : b.y <= 0)) finish('td');  // fallen on in the end zone he is attacking
    else if (own) finish(p ? 'tackle' : 'oob');
    else finish('fumble', { team: p.team });
    return true;
  }

  function addYds(t, g, td, sack) {
    if (ps.fum && ps.fum.blk && !td) return;  // a blocked kick fallen on: nobody's carry
    /* A fumble the offense got back belongs, on the stat sheet, to the man who fumbled: the lineman who fell on it
       is not given a carry or a catch. A quarterback stripped before he threw is a sack. */
    const fb = !td && ps.fum && ps.fum.by && ps.fum.by.team === t && ps.fum.by !== ps.carrier ? ps.fum.by : null;  // a recovery run in for a score stays the scorer's
    if (fb && fb === ps.qb && ps.mode === 'pass' && !ps.thrown && g < 0) sack = true;
    /* team totals the pro way: a sack's lost yards come off net passing, not rushing (a team no longer shows
       minus rushing yards for having had its quarterback sacked) */
    // Save only box-score keys, never player objects, until the coach decides.
    if (G.review?.wrong) {
      const delta = Math.round((G.review.trueY - ps.los) * G.dir) - g;
      if (delta) {
        const who = fb || ps.carrier;
        const credits = ps.caught ? [[ps.passer, 'pyd'], [who, 'recyd']] : sack ? [] : [[who, 'ryd']];
        G.review.yards = { delta, stat: ps.caught || sack ? 'pass' : 'rush',
          players: credits.filter(([p]) => p).map(([p, stat]) => [p.team + (p.bk || p.role), stat, p === G.me]) };
      }
    }
    if (ps.caught || sack) G.stats[t].pass += g;
    else G.stats[t].rush += g;
    const who = fb || ps.carrier;
    if (ps.caught) {
      credit(ps.passer, 'pyd', g);
      credit(who, 'recyd', g);
      if (td) credit(ps.passer, 'ptd', 1);
    } else if (!sack) {
      const bx = G.box && who && G.box[who.team + (who.bk || who.role)], was = bx ? bx.ryd || 0 : 0;
      credit(who, 'car', 1);
      credit(who, 'ryd', g);
      if (was < 100 && was + g >= 100) ps.hundred = who;  // 2.63: his hundredth yard of the game, for the broadcast's card
    }
    const me = QUIET ? null : G.me, my = G.my, c = who;
    if (!me) return;
    if (ps.caught) {
      if (ps.passer === me) {
        my.pyd += g;
        if (td) {
          my.ptd++;
          nickCall(me);
        }
      }
      if (c === me) {
        my.recyd += g;
        if (td) my.rectd++;
      }
    } else if (c === me && !sack) {
      my.car++;
      my.ryd += g;
      if (td) my.rtd++;
    }
  }

  /* the usual chart, late in the game: go for two when one point would leave you a score short */
  /* The modern two-point chart, by the lead after the touchdown: in the second half, down 2 (to tie), down 5 (to make it
     a field goal) and up 1 (so a field goal cannot beat you); from the fourth quarter on also down 8 (the "down 14"
     play: make it and the next touchdown and kick wins, miss it and two still ties), down 10 (to make it one score),
     up 4 (so two field goals only tie), up 5 (to make it 7) and up 12 (to make it 14). (It was the fourth quarter's last 60% only, without down 8: about
     one try in fifteen games, against the league's one in two.) */
  function wantsTwo(t) {
    const ld = G.score[t] - G.score[1 - t];
    if (G.q >= 4) return [-2, -5, -8, -10, 1, 4, 5, 12].includes(ld);
    return G.q === 3 && [-2, -5, 1].includes(ld);
  }

  /* After your touchdown: kick for one, or play a single snap from the two-yard line for two */
  function showPat() {
    const t = G.pat;
    G.state = 'call';
    P = [];
    ps = null;
    G.celeb = null;
    setBrief('');
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>After the touchdown</b><span>${ab(0)} ${G.score[0]} · ${ab(1)} ${G.score[1]}</span></div>
  <div class="cols"><button class="go sm" id="p1">Kick it<br><small>Extra point · 1</small></button><button class="go sm" id="p2">Go for two<br><small>One play from the 2</small></button></div></div>`;
    $('#p1').onclick = () => patKick(t);
    $('#p2').onclick = () => {
      G.pat = null;
      G.try2 = t;
      G.pendKO = null;
      setBall(t, t === 0 ? 98 : 2, FW / 2);
      hudKey = '';
      startCall();
    };
  }

  /* The extra point, kicked: the ball at the 15, a 32-yard field goal worth one, kicked with a swipe
     like any other. It used to be a roll of the dice, good 96 times in 100, with no kick at all. */
  function patKick(t) {
    G.pat = null;
    G.patKick = t;
    G.pendKO = null;
    scr.innerHTML = '';
    setBall(t, t === 0 ? 85 : 15, FW / 2);
    G.op = OFF.find(p => p.n === 'Field Goal');
    G.dp = DEF[0];
    hudKey = '';
    begin();
  }

  /* how the kick ends: one point or none, then the kickoff either way */
  function finishPat(good) {
    const off = G.patKick;
    G.patKick = null;
    if (good) G.score[off]++;
    if (G.lastScore) {
      G.lastScore.score = G.score.slice();
      G.lastScore.text += good ? ` (${kname(off) ? kname(off) + ' ' : ''}kick good)` : ' (kick missed)';
    }
    if (G.drive) G.drive.done = true;
    tryKickoff(off, good ? 'Extra point' : 'No good', good ? 'td' : 'inc');
    if (good) {
      react(off, 0.6, 1.6);
      if (off === 0) snd('chime');
    } else react(1 - off, 0.6, 1.6);
    endTry(off, 1.6, good ? 'It’s good' : 'No good', good ? 'Extra point' : 'The extra point is missed', 1500, good ? 'xp.good' : 'xp.miss');
  }

  /* every try ends the same way: the side that scored the touchdown kicks off; the whistle, the banner, the booth */
  function tryKickoff(off, last, sig) {
    kickoff(1 - off);
    G.last = last;
    G.sig = sig;
    G.rp = false;
    G.runoff = 0;
    ps.after = 0;
  }
  function endTry(off, deadT, big, sub, ms, voKey) {
    snd('whistle');
    G.state = 'dead';
    G.deadT = deadT;
    banner(big, sub, ms);
    vo(voKey, { pri: 2 });
    voScore(off, G.voS0);
    G.voS0 = null;
    hudKey = '';
    updHud();
  }

  // NFL 11-3-2. As on a normal return, possession in the end zone or
  // momentum from inside the five does not by itself concede a safety.
  function trySafety(kind, off) {
    const c = ps.carrier;
    if (!c || (kind !== 'tackle' && kind !== 'oob') || (c.team === 0 ? c.y > 0 : c.y < 100)) return false;
    if (c.team !== off && (ps.gotY == null || (c.team === 0 ? ps.gotY : 100 - ps.gotY) <= 5)) return false;
    const team = 1 - c.team;
    G.score[team]++;
    logScore(team, 'SAF', 'One-point safety on the try', null);
    G.try2 = G.patKick = null;
    unblock();
    tryKickoff(off, 'One-point safety', 'inc');
    react(team, 1, 2);
    endTry(team, 2, G.last, tname(team) + ' +1', 1800, 'safety');
    return true;
  }

  /* A blocked extra point (2.70). The try is over the moment the kicking side has the ball again or it is dead; the
     only score left in it is the defense's: picked up and run back into the other end zone, two points (the
     league's defensive two-point return). The side that scored the touchdown kicks off either way. */
  function finishBlockedPat(kind) {
    if (trySafety(kind, G.patKick)) return;
    const off = G.patKick, c = ps.carrier, two = kind === 'td' && !!c && c.team !== off;
    G.patKick = null;
    if (two) {
      G.score[1 - off] += 2;
      logScore(1 - off, 'D2', `${c.name || 'The defense'} returns a blocked extra point`, null);
    }
    if (G.lastScore) {
      G.lastScore.score = G.score.slice();
      G.lastScore.text += ' (kick blocked)';
    }
    if (G.drive) G.drive.done = true;
    unblock();
    tryKickoff(off, two ? 'Defensive two!' : 'Blocked', two ? 'td' : 'inc');
    react(1 - off, two ? 1.3 : 0.9, two ? 3 : 2);
    endTry(off, 2, two ? 'Returned for two!' : 'Blocked!', two ? `${c.name} goes the length of the field · ${tname(1 - off)} +2` : 'The extra point is blocked', 1800, 'xp.miss');
  }

  /* how a two-point try ends: in the end zone or not. No yards, no clock, then the kickoff. */
  function finishTry(kind) {
    const off = ps.offTeam, c = ps.carrier, good = kind === 'td' && !!c && c.team === off;
    if (trySafety(kind, off)) return;
    if (kind === 'td' && c && c.team !== off) {
      G.score[c.team] += 2;
      logScore(c.team, 'D2', 'Returned a two-point try', null);
      G.try2 = null;
      unblock();
      tryKickoff(off, 'Defensive two!', 'td');
      G.celeb = celebFor(c.team, c);
      react(c.team, 1.3, 3);
      return endTry(c.team, 2, G.last, tname(c.team) + ' +2', 1800, 'two.miss');
    }
    if (good) G.score[off] += 2;
    if (G.lastScore) {
      G.lastScore.score = G.score.slice();
      G.lastScore.text += good ? ' (two-point try good)' : ' (two-point try failed)';
    }
    G.try2 = null;
    unblock();
    tryKickoff(off, good ? 'Two points!' : 'No good', good ? 'td' : 'inc');
    if (good) {
      G.celeb = celebFor(off, c);
      react(off, 1.1, 3);
      if (off === 0) snd('chime');
    } else react(1 - off, 0.8, 2);
    endTry(off, 2, G.last, good ? `${tname(off)} convert the try` : 'The try fails', 1800, good ? 'two.good' : 'two.miss');
  }

  /* down by two scores or less, late in the fourth quarter: the kicking team needs the ball back */
  const lateAndBehind = k => G.q >= 4 && G.clock < Math.min(80, G.ql * 0.27) && G.score[k] < G.score[1 - k] && G.score[1 - k] - G.score[k] <= 16;

  /* got and y come from an onside kick that was played (2.69); without them it is settled at once (simulations) */
  function onside(k, played, y) {
    const got = played ?? rnd() < 0.09;  // declared onside kicks are recovered about 9 times in 100 under the current rules (13 before 2.68)
    G.pendKO = null;
    setBall(got ? k : 1 - k, y ?? (k === 0 ? 46 : 54), FW / 2);
    G.clock = Math.max(0, G.clock - (played === undefined ? 3 : 0));  // a played one has run its own clock
    G.last = 'Onside kick';
    G.rp = false;
    G.runoff = 0;
    P = [];
    ps = null;
    G.state = 'dead';
    G.deadT = 1.9;
    banner('Onside kick', got ? `${tname(k)} recover!` : `${tname(1-k)} fall on it`, 1700);
    if (!AUTO && !QUIET) {
      snd('kick');
      react(got ? k : 1 - k, got ? 1.2 : 0.6, 2.5);
      vo('onside', { pri: 2 });
      vo(got ? 'onside.got' : 'onside.lost', { ttl: 6 });
    }
    hudKey = '';
    updHud();
  }

