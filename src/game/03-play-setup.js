/* src/game/03-play-setup.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- play setup ---------- */
  function mkRoute(p, name, dir) {
    const d = ROUTES[name], s = d.abs ? 1 : (p.x < G.bx - 0.01 ? 1 : -1);
    const pts = d.p.map(([x, y]) => [clamp(p.x + x * s, 1.5, FW - 1.5), clamp(p.y + dir * y, -8.5, 108.5)]);
    const n = pts.length, a = n > 1 ? pts[n - 2] : [p.x, p.y], b = pts[n - 1], l = hyp(b[0] - a[0], b[1] - a[1]) || 1;
    return { pts, stop: !!d.stop, lx: (b[0] - a[0]) / l, ly: (b[1] - a[1]) / l };
  }

  function mkP(team, role, x, y) {
    const r = G.ros[team][role], ol = role in OLX;
    const p = { team, role, x, y, vx: 0, vy: 0, dvx: 0, dvy: 0, spd: r.spd, acc: (ol || role[0] === 'D' ? 9 : 13) * (PG.data.QUICK || 1), rt: r.rt, num: r.num, name: r.name, first: r.first || '',
      eng: null, block: null, shed: 0, immune: 0, beat: 0, stun: 0, down: false, tcd: 0, route: null, wp: 0, juke: 0, jcd: 0, dive: 0, anim: rnd(6), rd: 0, isOL: ol, asg: null, man: null,
      callT: 0, manT: 0, bt: null, rx: rnd(0.2, 0.45), thrT: 0, spinT: 0, fell: 0, jog: 0, wrapT: 0, cutT: 0,
      stiff: 0, truck: 0, hurdle: 0, pcd: 0, hcd: 0, hit: 0, strip: 0, dcd: 0, flat: 0, sl: 0, bull: 0, rmcd: 0 };  // move timers: power, hurdle, hit stick, strip, knocked flat
    if (r.x) Object.assign(p, r.x);
    const hc = formOf(team, role);
    if (hc) {
      // hot or cold: three points on every rating either way, and two percent of speed
      for (const k of ['rt', 'thr', 'pow', 'cat', 'rte', 'elu', 'pwr', 'hnd', 'tkl', 'shd', 'cov', 'bsk', 'jk', 'brk']) if (typeof p[k] === 'number') p[k] += hc * 3;
      p.spd *= 1 + hc * 0.02;
      p.hc = hc;
    }
    p.sx = x;
    p.sy = y;
    P.push(p);
    return p;
  }

  /* Lines both teams up for G.op against G.dp. With shift = true it is a change at the line (an audible or a flip):
     the same snap, so nothing is counted again and the players slide to their new spots instead of breaking a huddle. */
  /* punts are returned live when you run the whole team, or in a career when you are the returner; simulations and
     practice take a simulated return */
  const liveReturn = () => !AUTO && !QUIET && !G.drill && (!G.lock || G.kr);

  /* a career receiver back deep for a punt: the man fielding it is him (his number, name, speed and hands) */
  function asHero(p) {
    const h = G.ros[0][G.lock];
    Object.assign(p, { spd: h.spd, rt: h.rt, num: h.num, name: h.name }, h.x || {});
    p.hero = true;
    return p;
  }

  /* line calls: each rusher (linemen first, outside in, then blitzers) gets the nearest free blocker across from him.
     slide (yards, + toward larger x): the line is sliding that way, so each blocker counts as standing that much
     further over, takes the man to that side, and the far edge is the one left for a back. */
  function lineCalls(off, los, bx, slide) {
    for (const o of P) if (o.isOL) o.bt = null;
    const rush = P.filter(p => p.team !== off && p.asg === 'rush').sort((a, b) => Math.abs(a.y - los) - Math.abs(b.y - los) || Math.abs(b.x - bx) - Math.abs(a.x - bx)), taken = new Set();
    for (const r of rush) {
      let b = null, bd = 1e9;
      for (const o of P) {
        if (!o.isOL || taken.has(o)) continue;
        const q = Math.abs(o.x + slide - r.x);
        if (q < bd) {
          bd = q;
          b = o;
        }
      }
      if (b) {
        taken.add(b);
        b.bt = r;
      }
    }
  }

  /* 2.67: lining the defense up to the offense it sees, as real defenses do, and the quarterback following the play
     (offAI). Only in games someone plays (the simulations and the test page keep the old ways unless a test turns it
     on), so seeded results are unchanged. */
  let dbgAlign = false;
  const alignOn = () => dbgAlign || (!AUTO && !QUIET && !G.drill && !G.tut && !window.PG_TEST);

  /* which way the defense sets its strength: toward the tight end on the line, else toward more receivers, else
     toward the wide side of the field. +1 keeps the spots as written (strong to larger x), -1 mirrors them. */
  function strength(el, bx, los, dir) {
    const te = el.find(p => p.role === 'TE' && Math.abs(p.y - los) < 1 && Math.abs(p.x - bx) > 2);
    if (te) return Math.sign(te.x - bx) || 1;
    const n = s => el.filter(p => (p.x - bx) * s > 3.5).length, k = n(1) - n(-1);
    if (k) return Math.sign(k);
    return bx < FW / 2 ? 1 : -1;
  }

  /* a linebacker or safety in man on a slot or a split end walks out to him before the snap, with inside leverage
     (two and a half yards inside him, where the slant and the dig go), a linebacker 4.5 yards off, a safety 6. He
     used to stay where the call put him, as much as fourteen yards across the field from his man. (One yard inside
     looked tidier but let the slot win nine snaps in a hundred more.) One on a tight end or a back is already
     across from him in the box. A safety doubling over the top stays deep. */
  function manLeverage(d, bx, los, dir) {
    for (const r of ['OLB1', 'MLB', 'OLB2', 'SS', 'FS']) {
      const p = d[r], t = p && p.asg === 'man' && !p.over ? p.man : null;
      if (!t || Math.abs(t.x - bx) < 6.5) continue;
      const side = Math.sign(t.x - bx);
      p.x = clamp(t.x - side * 2.5, 1, FW - 1);
      p.y = los + dir * (/LB/.test(r) ? 4.5 : 6);
    }
  }

  /* The field goal and extra point unit as the league lines it up (2.68): the snapper, guards, tackles and both ends
     shoulder to shoulder (a yard apart, where an ordinary play splits them a yard and a half), a wing a yard behind
     and just outside each end, the holder seven yards back and the kicker behind him. Seven on the line, four off it.
     It used to be the I-formation with its receivers split out and the backs two yards off the tackles. */
  const FG_OL = { LT: -2, LG: -1, C: 0, RG: 1, RT: 2 };
  function fgUnit(o, off, bx, los, dir) {
    for (const p of P) if (p.team === off && p.role in FG_OL) p.x = bx + FG_OL[p.role];
    const at = (p, x, dy) => {
      if (!p) return;
      p.x = clamp(bx + x, 1, FW - 1);
      p.y = los - dir * dy;
    };
    at(o.X, -3, 0.6);  // the ends, on the line
    at(o.TE, 3, 0.6);
    at(o.RB, -3.75, 1.6);  // the wings
    at(o.Z, 3.75, 1.6);
  }

  /* ...and the side trying to block it: nine on the line (never more than six on either side of the snapper, and
     nobody over him: the rule), a linebacker a few yards off the ball to rush the middle, and one man back in case
     it is a fake. (They used to stand where their defense put them, corners out wide and safeties 13 yards deep.) */
  const FG_D = { DT1: [-0.85, 0.9], DT2: [0.85, 0.9], DE1: [-1.9, 0.9], DE2: [1.9, 0.9], OLB1: [-2.95, 0.9], OLB2: [2.95, 0.9], SS: [-4.3, 0.9], CB2: [4.3, 0.9], CB1: [-5.4, 1.3], MLB: [0.4, 2.7], FS: [0, 9] };
  function fgBlock(d, bx, los, dir) {
    for (const r in FG_D) {
      const p = d[r];
      if (!p) continue;
      p.x = clamp(bx + FG_D[r][0], 1, FW - 1);
      p.y = los + dir * FG_D[r][1];
    }
  }

  /* A fair catch kick is a free kick: nobody may rush it. The kicking side stands in a row a yard behind the spot,
     the other side in a row past ten yards from it, and nobody moves until the ball is away (fgRush leaves a man more than
     3.5 yards off the line where he is). d: the defense; the holder and kicker are already on the spot. */
  function fckLine(d, bx, los, dir) {
    const spot = los - dir * 7, off = G.poss, row = (list, y) => list.forEach((p, i) => {
      p.x = p.sx = clamp(5 + (FW - 10) * (i + 0.5) / list.length, 2, FW - 2);
      p.y = p.sy = y;
    });
    row(P.filter(p => p.team === off && p !== ps.qb && p.role !== 'FB'), spot - dir);
    row(Object.values(d), spot + dir * 11);  // eleven yards: past fgRush's reach (3.5 from the line laid out seven on)
  }

  /* a man placed dx across from the ball and dy upfield of the line, for the side going dir */
  const mkRel = (team, role, dx, dy, bx, los, dir) => mkP(team, role, clamp(bx + dx, 1, FW - 1), los + dir * dy);

  /* a new snap (not a change at the line): the coverage call, the drive, what each side has called */
  function countSnap() {
    G.cov = dbgCov ? { ...dbgCov } : null;  // press or off and a double team are called play by play (2.28: coverage calls; dbgCov only in tests)
    if (!G.recalling && !AUTO && !QUIET && G.op.cat !== 'special') healStep();
    G.recalling = false;
    G.cadence = false;  // the quarterback has not called it out yet
    G.dcall = false;  // nor the defense
    G.sig = null;  // what the officials signal after the play: 'td', 'fd', 'inc', 'to' (a timeout, or the two-minute warning)
    if (!G.drive || G.drive.team !== G.poss || G.drive.done) G.drive = { team: G.poss, plays: 0, y0: G.los, done: false, q0: G.q, c0: G.clock };  // a new possession
    G.drive.plays++;
    if (G.op.cat !== 'special') {
      // what each side has called this game, for the play callers (they avoid repeating themselves)
      (G.called || (G.called = [[], []]))[G.poss].push(G.op.n);
      (G.dcalled || (G.dcalled = [[], []]))[1 - G.poss].push(G.dp.n);
    }
  }

  /* a punt, a field goal or a fake of one: the kicker (or the holder) back, the backs as protectors */
  function kickLook(o, op, kick, off, bx, los, dir) {
    const kn = op.fake === 'punt' ? 'Punt' : op.fake === 'fg' ? 'Field Goal' : op.n;
    if (kick ? kn === 'Punt' || kn === 'Field Goal' : kn === 'Punt') asSpec(o.QB, kn === 'Punt' ? 'P' : 'K');  // on a fake field goal the quarterback is the holder
    o.QB.y = los - dir * (kn === 'Punt' ? 13 : 7.5);
    o.RB.x = bx - 2.5;
    o.RB.y = los - dir * 2;
    o.FB.x = bx + 2.5;
    o.FB.y = los - dir * 2;
    o.X.x = bx - 6;
    o.Z.x = bx + 7.5;
    if (kn === 'Field Goal' && kick) {
      /* a field goal has a holder (1.19): the fullback kneels seven yards back, just to the side of the spot, and
         the kicker stands two steps behind it and to the other side */
      o.FB.x = bx + 0.6;
      o.FB.y = los - dir * 7;
      o.QB.x = clamp(bx - 1.1, 1, FW - 1);
      o.QB.y = los - dir * 8.6;
    } else if (kn === 'Field Goal') {
      // the fake: the holder takes the snap where he kneels, the kicker's man stands where the kicker would
      o.QB.x = bx + 0.6;
      o.QB.y = los - dir * 7;
      asSpec(o.FB, 'K');
      o.FB.x = clamp(bx - 1.1, 1, FW - 1);
      o.FB.y = los - dir * 8.6;
    }
    if (kn === 'Field Goal') fgUnit(o, off, bx, los, dir);
  }

  /* each receiver's route for the play called (mirrored on a flipped play), and the letters to throw to them */
  function giveRoutes(o, f, op, kick, dir) {
    if (!kick) for (const r in f) {
      if (r === 'QB') continue;
      let nm = (op.r || {})[r];
      if (G.flip && nm && ROUTES[nm] && ROUTES[nm].abs) nm = nm.replace(/[LR]$/, m => (m === 'L' ? 'R' : 'L'));  // routes that name a side swap sides
      if (nm && ROUTES[nm]) {
        o[r].route = mkRoute(o[r], nm, dir);
        o[r].rn = nm;
        if (ps.mode === 'pass' || ps.rpo) ps.recs.push(o[r]);
      }
    }
    ps.recs.sort((a, b) => a.x - b.x).forEach((p, i) => {
      p.let = recLet(i);  // the key or controller button that throws to him, or a plain letter on a touch screen
      p.col = LCOL[i];
    });
  }

  /* the defense on its spots for the call: its strength, the call's own look, the corners over the widest men, each
     zone's spot for this snap; a field goal block; a keyed run; the run-pass option's read */
  function placeDefense(off, op, dp, kick, look, el, byx, bx, los, dir) {
    const d = {};
    const lineUp = !kick && alignOn(), ds = lineUp ? strength(el, bx, los, dir) : 1;  // 2.67: the defense sets its strength to the tight end's side
    for (const r of DEFR) {
      let [dx, dy] = DPOS[r];
      const ar = ds < 0 && /^CB/.test(r) ? (r === 'CB1' ? 'CB2' : 'CB1') : r;  // mirrored, each corner plays the other's part (he lines up on his own side)
      const a = kick ? 'rush' : (dp.a[ar] || 'rush'), al = !kick && !G.drill && dp.al && dp.al[ar];  // training camp keeps the plain spots it was tuned on
      if (al) {
        // the call's own look before the snap: a safety down in the box, a blitzer walked up
        dx += al[0];
        dy += al[1];
      }
      dx *= ds;
      /* a corner in man: 3.5 yards off as called, on the line to jam him (press), or 7 back (off) */
      const cush = G.cov && G.cov.k === 'press' ? 1 : G.cov && G.cov.k === 'off' ? 7 : 3.5;
      if (r === 'CB1') {
        dx = byx[0].x - bx;
        if (a === 'man') dy = cush;
      }
      if (r === 'CB2') {
        dx = byx[byx.length - 1].x - bx;
        if (a === 'man') dy = cush;
      }
      const p = mkRel(1 - off, r, dx, dy, bx, los, dir);
      p.asg = typeof a === 'string' ? a : 'zone';
      if (p.asg === 'zone') {
        // a couple of yards either way each snap, so the holes are not in the same places every time (not in camp)
        p.zx = clamp(bx + a.z[0] * ds + (G.drill ? 0 : rnd(-2.5, 2.5)), 3, FW - 3);
        p.zy = los + dir * (a.z[1] + (G.drill ? 0 : rnd(-1.5, 1.5)));
        p.deep = !!a.deep;
      }
      d[r] = p;
    }
    if (look && (op.fake === 'fg' || (kick && op.n === 'Field Goal'))) fgBlock(d, bx, los, dir);
    if (ps.fck) fckLine(d, bx, los, dir);
    /* a keyed run (2.64): the linebackers know it is coming and come downhill at the snap instead of reading it */
    if (ps.keyed && ps.mode === 'run') for (const r of ['OLB1', 'MLB', 'OLB2']) if (d[r].asg !== 'rush' && !d[r].deep) d[r].asg = 'rush';
    /* On a run-pass option each underneath zone defender either steps up at the run fake or sits in his zone: that is
       the read. (Only when such a play is called, which the computer never does, so seeded runs are not disturbed.) */
    if (ps.rpo) for (const r of DEFR) if (d[r].asg === 'zone' && !d[r].deep && /LB/.test(r)) d[r].bite = rnd() < 0.4 ? 0.55 : 0.08;
    return d;
  }

  /* man coverage: the corners take the widest men, the rest the nearest receiver still free (one with no route
     counts as further off); nobody left, he plays a short zone */
  function assignMan(d, el, byx, bx, los, dir) {
    const free = new Set(el), take = (p, t) => {
      p.man = t;
      free.delete(t);
    };
    if (d.CB1.asg === 'man') take(d.CB1, byx[0]);
    if (d.CB2.asg === 'man') take(d.CB2, byx[byx.length - 1]);
    for (const r of ['SS', 'OLB1', 'OLB2', 'FS', 'MLB']) {
      const p = d[r];
      if (p.asg !== 'man') continue;
      let b = null, bd = 1e9;
      for (const t of free) {
        const q = dist(p, t) + (t.route ? 0 : 8);
        if (q < bd) {
          bd = q;
          b = t;
        }
      }
      if (b) take(p, b);
      else {
        p.asg = 'zone';
        p.zx = bx;
        p.zy = los + dir * 8;
        p.deep = false;
      }
    }
  }

  /* the coverage calls (2.28; only ever made by a player, never by the computer) */
  function coverageCalls(d, el) {
    if (G.cov.k === 'press') for (const p of [d.CB1, d.CB2]) if (p.asg === 'man') p.press = true;
    if (G.cov.k === 'off') for (const p of [d.CB1, d.CB2]) if (p.asg === 'man') p.off = true;
    if (G.cov.dbl) {
      // a double on their best receiver: the free safety leaves the deep middle to sit over the top of him
      const best = el.filter(t => t.route && /^(X|Z|Y|SL|TE|H|WR)/.test(t.role)).sort((a, b) => (b.rt || 0) - (a.rt || 0))[0];
      if (best) {
        d.FS.asg = 'man';
        d.FS.man = best;
        d.FS.over = true;
        G.cov.who = best;
      }
    }
  }

  /* captains, a career's backup on a drive you sit, and the man you control */
  function whoIsWho(off, kick, d, selRole) {
    /* captains wear the patch (drawn by render3d.js): each side's quarterback and middle linebacker, and in a career
       you, once you are the starter */
    for (const p of P) p.capt = !kick && !G.drill && (p.role === 'QB' || p.role === 'MLB' || (!!G.lock && p.team === 0 && p.role === G.lock && G.share >= 0.99));
    if (G.lock && G.sit && G.bench && off === 0 && !kick && G.share < 1 && !G.drill) {
      // a drive you sit out: the backup is the one on the field, under his own name and number
      const b = P.find(p => p.team === 0 && p.role === G.lock), h = G.bench;
      if (b) Object.assign(b, { spd: h.spd, rt: h.rt, num: h.num, name: h.name, look: null, capt: false }, h.x || {});  // and he is dressed like the rest of the team, not in your gear
    }
    G.me = G.lock && !kick && !(G.watch && G.wd && G.wd.own) ? (P.find(p => p.team === 0 && p.role === G.lock) || null) : ps.ret && ps.ret.hero ? ps.ret : null;
    G.sel = G.lock ? G.me : off === 1 && !G.coach ? (selRole && d[selRole]) || d.MLB : null;
  }

  /* where each man starts from: his spot is set, then (a change at the line) he slides there from where he stood,
     or walks on from where he stood after the last play, or breaks the huddle */
  function settleIn(was, stood, kick, off, bx, los, dir) {
    for (const p of P) {
      if (!kick) p.y = clamp(p.y, -11, 111);  // a deep safety near the goal line stands where the first step of the play would put him, so he does not hop there at the snap
      p.sx = p.x;
      p.sy = p.y;
    }
    if (was) {
      for (const p of P) {
        // slide from where each man stood
        const w = was[p.team + p.role];
        if (!w) continue;
        p.x = w[0];
        p.y = w[1];
        const dd = hyp(p.sx - p.x, p.sy - p.y);
        if (dd > 0.15) p.jog = Math.max(3, dd / 0.7);
      }
      return;
    }
    if (stood?.length) walkOn(stood);  // from where they stood after the last play (or from the sideline)
    else if (!AUTO && !QUIET && !kick) {
      // break the huddle: both sides start bunched up and jog to their spots
      let io = 0, id = 0;
      for (const p of P) {
        const o = p.team === off, lead = p === ps.qb, n = lead ? 0 : o ? io++ : id++;
        const a = n / (o ? 10 : 11) * Math.PI * 2, r = lead ? 0 : o ? 2.2 : 3.2;
        p.x = clamp(bx + Math.cos(a) * r, 1, FW - 1);
        p.y = los + dir * (o ? -8.5 : 6) + Math.sin(a) * r * 0.7;
        p.jog = Math.max(3, hyp(p.sx - p.x, p.sy - p.y) / 1.1);
        p.wk = true;
      }
    }
    camUpd(0, true);
  }

  function setupPlay(shift) {
    G.untimed = false;  // a flag on an earlier down does not carry over (advance)
    const was = shift ? Object.fromEntries(P.map(p => [p.team + p.role, [p.x, p.y]])) : null, selRole = shift && G.sel ? G.sel.role : null, stood = shift ? null : stoodNow();
    if (!shift) countSnap();
    const off = G.poss, dir = off === 0 ? 1 : -1, op = G.op, dp = G.dp, bx = G.bx, fl = G.flip ? -1 : 1;
    /* a fair catch kick (3.31) is kicked from the spot of the catch, not seven yards behind a line: the play is laid
       out as a field goal from seven yards on, so the hold is on the spot and every field goal sum works unchanged */
    const fck = fckNow() && op.n === 'Field Goal', los = G.los + (fck ? dir * 7 : 0);
    G.dir = dir;
    P = [];
    for (const r of OLR) mkRel(off, r, OLX[r], -0.6, bx, los, dir);
    const f = FORM[op.f], o = {};
    for (const r in f) o[r] = mkRel(off, r, f[r][0] * fl, f[r][1], bx, los, dir);  // fl mirrors the formation when the play is flipped
    const kick = op.cat === 'special', look = kick || op.fake;  // a fake lines up as the kick it fakes
    ps = { t: 0, mode: kick ? 'kick' : op.run ? 'run' : 'pass', rpo: !!op.rpo, offTeam: off, qb: o.QB, carrier: o.QB, thrown: false, air: null, caught: false, handoff: false, open: false, turnover: false,
      think: 0, scr: false, runner: null, recs: [], pa: !!op.pa, los, fd: G.fd, bx, drop: { x: clamp(bx + (op.roll || 0) * fl, 4, FW - 4), y: los - dir * (f && f.QB[1] <= -4 ? 7.5 : 6.5) }, kick: null, passer: null, tgt: null, tackler: null };
    ps.keyed = adaptOn() && !!G.book && G.book.key === conceptOf(op.n) && op.cat !== 'special';  // 2.64: the play the other coach has keyed on: his men read it sooner
    if (!shift && G.bookNote && adaptOn()) {
      toast(G.bookNote);  // what the other coach has picked up on, once, as he changes his plan
      G.bookNote = null;
    }
    if (look) kickLook(o, op, kick, off, bx, los, dir);
    if (fck) {
      ps.fck = true;
      if (!AUTO && !QUIET && PG.audio) {
        PG.audio.pa('After the fair catch, the receiving team has elected to try a fair catch kick.', { wait: 0.3, clips: ['ref.fck'] });
        vo('fck', { pri: 1, ttl: 8 });
      }
    }
    if (ps.mode === 'run') {
      const rn = o[op.run.who];
      ps.runner = rn;
      rn.path = op.run.path.map(([x, y]) => [bx + x * fl, los + dir * y]);
      rn.pi = 0;
    }
    giveRoutes(o, f, op, kick, dir);
    const el = P.filter(p => !p.isOL && p !== o.QB), byx = [...el].sort((a, b) => a.x - b.x);
    const d = placeDefense(off, op, dp, kick, look, el, byx, bx, los, dir);
    assignMan(d, el, byx, bx, los, dir);
    if (G.cov && !kick) coverageCalls(d, el);
    if (!kick && alignOn()) manLeverage(d, bx, los, dir);
    lineCalls(off, los, bx, 0);
    ps.third = G.down === 3 && !kick ? off : null;  // counted when it ends: third downs tried and made
    ps.down0 = G.down;
    if (kick && op.n === 'Punt' && liveReturn()) {
      // the free safety drops back to field the punt
      const r = d.FS;
      r.x = FW / 2;
      r.y = clamp(los + dir * 40, 5, 95);
      r.asg = 'ret';
      ps.ret = r;
      if (r.team === 0 && G.lock && G.kr) asHero(r);
    }
    whoIsWho(off, kick, d, selRole);
    settleIn(was, stood, kick, off, bx, los, dir);
  }

  /* ---------- pre-snap motion ----------
     One man goes in motion before the snap: 'zip' (in toward the formation, then set), 'across' (behind the line to
     the other side, then set), 'jet' (full speed across, the ball snapped as he passes it) or 'orbit' (from the slot in
     front of a shotgun quarterback, round behind him and back toward his own side, snapped as he comes round). He steps
     off the line first, so he is a back while he moves. His route is built again from where he is at the snap, so a man
     who has crossed runs it to his new side. A defender in man coverage runs with him; a zone shifts instead, the
     safeties and linebackers sliding toward where he is going: that is the quarterback's read. On a jet sweep the man
     in motion is the ball carrier: the snap comes as he reaches the quarterback, and he takes it on the run. Only in
     games someone is watching (simulations never use it, so seeded runs are unchanged). */
  function planMotion(kind, who) {
    if (AUTO || QUIET || G.drill || !ps || ps.mot || (ps.mode !== 'pass' && ps.mode !== 'run')) return null;
    const off = ps.offTeam, bx = ps.bx, los = ps.los, dir = G.dir, gun = Math.abs(ps.qb.sy - los) > 3;
    const cand = who ? [who] : P.filter(p => p.team === off && p !== ps.runner && /^(X|Z|S|S2)$/.test(p.role) && Math.abs(p.sx - bx) >= 6 && Math.abs(p.sy - los) > 1);  // only a man already off the line: an end who left it would leave six on the line at the snap
    if (!cand.length) return null;
    const p = cand[Math.floor(Math.random() * cand.length)], side = Math.sign(p.sx - bx) || 1;
    if (!kind) {
      const r = Math.random();
      kind = r < 0.25 ? 'zip' : r < 0.55 ? 'across' : r < 0.8 ? 'jet' : 'orbit';
    }
    if (kind === 'orbit' && !(gun && /^S/.test(p.role) && Math.abs(p.sx - bx) < 11 && !P.some(q => q.team === off && q.role === 'RB' && Math.abs(q.sx - bx) < 1))) kind = 'across';  // a slot, a shotgun, nobody straight behind
    if (kind === 'jet' && ps.mode === 'pass' && !p.route) kind = 'across';
    const dm = kind === 'zip' ? 1.6 : gun ? 2.2 : 3.2, ty = los - dir * dm, Y = d => los - dir * d;
    let pts;
    if (kind === 'jet') pts = [[clamp(bx - side * 12, 3, FW - 3), ty]];
    else if (kind === 'orbit') pts = [[bx + side * 2.5, Y(2.2)], [bx - side * 2.6, Y(3)], [bx - side * 3.6, Y(6.2)], [bx - side * 1.5, Y(7.8)], [bx + side * 2, Y(7.6)], [bx + side * 6, Y(6.4)]];
    else {
      /* where he sets: the spot on that side farthest from everybody else in the backfield and the slots */
      const others = P.filter(q => q.team === off && q !== p && !q.isOL), at = Math.abs(p.sx - bx);
      let best = -1, tx;
      for (const a of [5.5, 7, 8.5, 10, 11.5]) {
        const x = bx + (kind === 'zip' ? side : -side) * a;
        if (x < 2.5 || x > FW - 2.5 || (kind === 'zip' && a > at - 2)) continue;
        const room = Math.min(...others.map(q => hyp(x - q.sx, ty - q.sy)));
        if (room > best) {
          best = room;
          tx = x;
        }
      }
      if (tx === undefined) return null;
      pts = [[tx, ty]];
    }
    for (const w of pts) w[0] = clamp(w[0], 2, FW - 2);
    const d = P.find(q => q.team !== off && q.asg === 'man' && q.man === p) || null;
    /* a zone slides toward where he is going: the deep men most, the linebackers some, the corners hold */
    const to = -side * (kind === 'zip' ? 0.4 : kind === 'orbit' ? 0.3 : 1);
    const zs = d ? [] : P.filter(q => q.team !== off && q.asg === 'zone').map(q => ({ q, x0: q.sx !== undefined ? q.sx : q.x, zx0: q.zx, k: to * (q.deep ? 2.6 : /LB/.test(q.role) ? 1.3 : /^SS|FS$/.test(q.role) ? 1.8 : 0) })).filter(z => z.k);
    ps.mot = { p, kind, side, pts, i: 0, x0: p.sx, v: kind === 'jet' ? Math.min(p.spd * 0.85, 8.5) : kind === 'zip' ? 4.2 : kind === 'orbit' ? 5.8 : 5.4, d, zs, go: false, done: false, ready: false, said: false,
      sweep: ps.mode === 'run' && p === ps.runner };
    return ps.mot;
  }

  function motionStep(dt) {
    const m = ps && ps.mot;
    if (!m || !m.go || m.done) return;
    const p = m.p;
    let st = m.v * dt;
    while (st > 0 && m.i < m.pts.length) {
      const [tx, ty] = m.pts[m.i], dx = tx - p.x, dy = ty - p.y, dd = hyp(dx, dy);
      if (dd <= st) {
        p.x = tx;
        p.y = ty;
        st -= dd;
        m.i++;
      } else {
        p.vx = dx / dd * m.v;
        p.vy = dy / dd * m.v;
        p.x += dx / dd * st;
        p.y += dy / dd * st;
        st = 0;
      }
    }
    p.anim += m.v * dt;
    if (m.i >= m.pts.length) {
      p.vx = p.vy = 0;
      m.done = true;
    }
    if (p.rn && p.route) p.route = mkRoute(p, p.rn, G.dir);  // his route moves with him
    const q = m.d;
    if (q && !q.down) {
      // his man runs with him, staying at his own depth
      const ex = p.x - q.x, mv = Math.min(Math.abs(ex), m.v * 1.1 * dt);
      q.vx = Math.abs(ex) < 0.05 ? 0 : Math.sign(ex) * m.v * 1.1;
      q.vy = 0;
      q.x += Math.sign(ex) * mv;
      q.anim += mv;
    }
    /* the zone's slide follows how far he has gone */
    const last = m.pts[m.pts.length - 1][0], f = clamp(Math.abs(p.x - m.x0) / Math.max(1, Math.abs(last - m.x0)), 0, 1);
    for (const z of m.zs) {
      const nx = clamp(z.x0 + z.k * f, 1, FW - 1), mv = nx - z.q.x;
      z.q.vx = Math.abs(mv) > 0.002 ? mv / dt : 0;
      z.q.x = nx;
      z.q.anim += Math.abs(mv);
      if (z.zx0 !== undefined) z.q.zx = clamp(z.zx0 + z.k * f, 3, FW - 3);
    }
    const crossed = (p.x - ps.bx) * -m.side;
    if (!m.ready) {
      if (m.sweep) m.ready = crossed >= -3.2 || m.done;  // a jet sweep: snapped a few yards before he reaches the quarterback
      else if (m.kind === 'jet') m.ready = crossed >= 1.5 || m.done;
      else if (m.kind === 'orbit') m.ready = m.i >= 4 || m.done;  // coming back round behind the quarterback
      else m.ready = m.done;
    }
    if (!m.said && (m.done || (m.kind !== 'orbit' && crossed > 0.5) || (m.kind === 'orbit' && m.i >= 3))) {
      m.said = true;
      if (userP(ps.qb) && ps.qb.team === 0 && !m.sweep) toast(m.d ? `Man coverage · #${m.d.num} went with him` : m.zs.length ? 'Zone · the safeties slid over' : 'Zone · nobody went with him');  // the read
    }
  }

  /* A shift: the offense lines up in another formation with the same men (or the mirror of this one), then on the
     quarterback's word everybody moves to the called formation at once and sets for a full second before the snap, as
     the rules ask. Nobody moves more than twelve yards. The corners walk out over whoever is outside. Like motion, only
     in games someone is watching. */
  function planShift() {
    if (AUTO || QUIET || G.drill || !ps || ps.mot || ps.sh || (ps.mode !== 'pass' && ps.mode !== 'run')) return null;
    const off = ps.offTeam, bx = ps.bx, los = ps.los, dir = G.dir, B = FORM[G.op.f];
    if (!B) return null;
    const roles = k => Object.keys(FORM[k]).filter(r => r !== 'QB').sort().join(), f0 = G.flip ? -1 : 1;
    /* every way to start: each formation with the same men, either way round, and the mirror of this one */
    const opts = Object.keys(FORM).filter(k => k !== G.op.f && roles(k) === roles(G.op.f)).flatMap(k => [[k, f0], [k, -f0]]).concat([[null, -f0]]);
    const build = ([fk, fl]) => {
      const A = fk ? FORM[fk] : B, men = [];
      for (const p of P) {
        if (p.team !== off || p.isOL || p === ps.qb || !A[p.role]) continue;
        const x = clamp(bx + A[p.role][0] * fl, 1.5, FW - 1.5), y = los + dir * A[p.role][1], d = hyp(x - p.sx, y - p.sy);
        if (d < 1 || d > 12) continue;
        men.push({ p, x, y, bx: p.sx, by: p.sy });
      }
      return { fk, men };
    };
    const ok = opts.map(build).filter(o => o.men.length >= 2);
    if (!ok.length) return null;
    const { fk, men } = ok[Math.floor(Math.random() * ok.length)];
    for (const m of men) {
      m.p.sx = m.x;
      m.p.sy = m.y;
      if (m.p.jog) m.p.jog = Math.max(3, hyp(m.p.x - m.x, m.p.y - m.y) / 1.1);
    }
    ps.sh = { men, ph: 'from', t: 0, from: fk };
    return ps.sh;
  }

  function shiftStep(dt) {
    const s = ps && ps.sh;
    if (!s) return;
    if (s.ph === 'from' && G.cadence && G.preT > 1 && !P.some(p => p.jog)) {
      s.ph = 'move';  // everybody at once
      for (const m of s.men) {
        m.p.sx = m.bx;
        m.p.sy = m.by;
        m.p.jog = clamp(hyp(m.p.x - m.bx, m.p.y - m.by) / 0.9, 3, m.p.spd * 0.7);
      }
    } else if (s.ph === 'move' && !P.some(p => p.jog)) {
      s.ph = 'set';
      s.t = 0;
    } else if (s.ph === 'set' && (s.t += dt) >= 1) s.ph = 'done';  // a full second set
    // the corners walk out over the outside men
    const sk = P.filter(p => p.team === ps.offTeam && !p.isOL && p !== ps.qb);
    if (!sk.length) return;
    const lo = Math.min(...sk.map(p => p.x)), hi = Math.max(...sk.map(p => p.x));
    for (const p of P) if (p.team !== ps.offTeam && (p.role === 'CB1' || p.role === 'CB2')) {
      const ex = (p.role === 'CB1' ? lo : hi) - p.x, mv = Math.min(Math.abs(ex), 6 * dt);
      p.vx = Math.abs(ex) < 0.05 ? 0 : Math.sign(ex) * 6;
      p.vy = 0;
      p.x += Math.sign(ex) * mv;
      p.anim += mv;
      p.sx = p.x;
    }
  }

  /* the user's quarterback sends a receiver in motion: across on a pass, a jet on a run */
  function userMotion() {
    if (G.state !== 'pre' || !ps || ps.mot || (ps.mode !== 'pass' && ps.mode !== 'run') || P.some(p => p.jog) || !userP(ps.qb) || ps.qb.team !== 0) return;
    const m = planMotion(ps.mode === 'run' ? 'jet' : 'across');
    if (!m) return toast('Nobody to send in motion from this formation');
    m.go = true;
    G.pad = null;  // the button goes: one man in motion a play
  }

  /* ---------- between plays: nobody vanishes, and nobody is dropped into place ----------
     When a play is over the men who were on the field stay on it: they walk (jog, when it is a long way) to where
     the next huddle forms, and the next line-up takes each man from where he then stands. A man who comes on for the
     next play (the kicking unit, a substitute) runs on from his own sideline. Not in simulations or drills. */
  const tween = () => !AUTO && !QUIET && (!G.drill || !!G.drill.prac);  // free practice walks back too
  function keepOn() {
    const old = P;
    P = [];
    if (!tween() || !old.length || !G.ros) return;
    const fast = !G.drill && !G.timeoutTaken && hurry(G.poss);
    const ko = G.pendKO, off = G.poss, dir = off === 0 ? 1 : -1, n = [0, 0];
    for (const o of old) {
      if (!G.ros[o.team] || !G.ros[o.team][o.role]) continue;
      const m = mkP(o.team, o.role, clamp(o.x, 0.5, FW - 0.5), clamp(o.y, -8, 108)), isO = m.team === off, a = n[m.team]++ / 11 * 6.283, r = isO ? 1.9 : 3.2;
      for (const k of ['num', 'name', 'first', 'bk', 'look', 'hero', 'capt']) if (o[k] !== undefined) m[k] = o[k];
      if (ko != null) {
        // a kickoff is next: each side gathers on its own half of the kick
        const own = ko === 0 ? 0 : 100, d2 = ko === 0 ? 1 : -1;
        m.sx = FW / 2 + Math.cos(a) * 7;
        m.sy = own + d2 * (m.team === ko ? 30 : 66) + Math.sin(a) * 2.5;
      } else if (fast) {
        // Hurry-up: keep width and return to the correct side of the line.
        const depth = isO ? (m.role === 'QB' ? 4 : m.role === 'RB' ? 6 : 1) : (o.asg === 'rush' ? 1.5 : 5);
        m.sx = clamp(o.sx ?? o.x, 1, FW - 1);
        m.sy = clamp(G.los + dir * (isO ? -depth : depth), -9, 109);
      } else {
        m.sx = clamp(G.bx + Math.cos(a) * r, 1, FW - 1);
        m.sy = G.los + dir * (isO ? -8.5 : 6) + Math.sin(a) * r * 0.7;
      }
      const dd = hyp(m.sx - m.x, m.sy - m.y);
      m.jog = dd > 0.3 ? clamp(dd / 3.5, 2.4, 10) : 0;  // a walk for a few yards, a jog for a long way
      m.wk = true;
    }
  }

  /* the new line-up starts from where the men stood: the same man if he is still on, else the nearest of his side
     who went off, else from the sideline. Each jogs to his spot; a long way is covered quicker, never in a blink. */
  function walkOn(stood) {
    const left = stood.slice(), todo = [];
    const take = (p, same) => {
      let b = -1, bd = 1e9;
      left.forEach((w, i) => {
        if (w.t !== p.team || (same && w.r !== p.role)) return;
        const d = hyp(w.x - p.sx, w.y - p.sy);
        if (d < bd) {
          bd = d;
          b = i;
        }
      });
      return b < 0 ? null : left.splice(b, 1)[0];
    };
    const place = (p, w) => {
      p.x = w.x;
      p.y = w.y;
      const dd = hyp(p.sx - p.x, p.sy - p.y);
      p.jog = dd > 0.15 ? dd / clamp(dd / 9, 1.1, 2.6) : 0;
      p.wk = true;
    };
    for (const p of P) {
      const w = take(p, true);
      if (w) place(p, w);
      else todo.push(p);
    }
    for (const p of todo) place(p, take(p, false) || { x: p.team === 0 ? 0.6 : FW - 0.6, y: clamp(p.sy, 28, 72) });
  }
  const stoodNow = () => (tween() ? P.map(p => ({ t: p.team, r: p.role, x: p.x, y: p.y })) : null);

  /* The walk between plays is always shown fast forward (the clocks are not): every step is still taken, three
     times as quick. A shift or a man in motion before the snap is football, and stays at its own speed. */
  const WALKFF = 3, WALKMAX = 26;  // no quicker than this many yards a second, or it would read as a jump
  function jogIn(dt) {
    const ff = SET.wff && watching() ? 1 : WALKFF;  // the fast forward button already runs three steps a frame
    for (const p of P) {
      if (!p.jog) continue;
      const t = p.wk ? dt * clamp(WALKMAX / p.jog, 1, ff) : dt, dx = p.sx - p.x, dy = p.sy - p.y, d = hyp(dx, dy), st = p.jog * t;
      if (d <= st) {
        p.x = p.sx;
        p.y = p.sy;
        p.vx = p.vy = 0;
        p.jog = 0;
        p.wk = false;
        p.wkx = 1;
      } else {
        p.vx = dx / d * p.jog;
        p.vy = dy / d * p.jog;
        p.x += p.vx * t;
        p.y += p.vy * t;
        p.anim += p.jog * t;
        p.wkx = t / dt;  // the drawing runs his stride at the same rate, so his feet keep their grip
      }
    }
  }

