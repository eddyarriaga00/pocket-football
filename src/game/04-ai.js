/* src/game/04-ai.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- AI ---------- */
  function seek(p, x, y, f = 1, fast) {
    const dx = x - p.x, dy = y - p.y, d = hyp(dx, dy);
    if (d < 0.05) {
      p.dvx = p.dvy = 0;
      return d;
    }
    const s = p.spd * f * (fast ? 1 : Math.min(1, d / 0.9 + 0.12));
    p.dvx = dx / d * s;
    p.dvy = dy / d * s;
    return d;
  }

  function pursue(p, c) {
    const t = Math.min(1.5, dist(p, c) / p.spd) * 0.95;
    seek(p, c.x + c.vx * t, c.y + c.vy * t, 1, true);
  }

  function openField(a, b, rallied) {
    if (ps.open) return;
    ps.open = true;
    // rallied: they were already running to the ball in the air, so a catch costs them no extra beat (no turn and find it)
    for (const d of P) if (d.team !== ps.offTeam) d.rd = d === G.me ? 0.05 : rnd(a, b) + (rallied ? 0 : (/CB|FS|SS/.test(d.role) ? 0.25 : 0) + (d.asg === 'man' ? 0.3 : 0));
  }

  function release(d) {
    if (d.eng) {
      d.eng.block = null;
      d.eng = null;
    }
  }

  function engage(b, d, pro) {
    d.eng = b;
    b.block = d;
    /* pass protection holds longer since everyone got quicker (2026-11-21): a rusher who is free closes on the
       quarterback sooner, and the pocket should last as long as it did (tuned over 48 computer games: sacks 4.8% of
       dropbacks against 4.3% before, where no change left them at 5.6%) */
    d.shed = (pro ? rnd(1.5, 3.8) * (1 + ((PG.data.QUICK || 1) - 1) * 3) : rnd(1.2, 2.7)) * Math.pow(b.rt / (d.shd ?? d.rt), 2) * (b.isOL ? 1 : 0.45);
  }

  function followRoute(p) {
    const r = p.route;
    if (p.wp < r.pts.length) {
      const w = r.pts[p.wp], nx = r.pts[p.wp + 1], dx = w[0] - p.x, dy = w[1] - p.y, d = hyp(dx, dy) || 1;
      /* A hard break is run under control: he throttles down over the last few yards so he can plant and cut at the
         mark. At full speed he ran two or three yards past it, and a ball thrown to the break (a curl, a hitch, an in)
         came down with nobody there. The sharper the turn, the more he slows; a stop at the end is the sharpest. */
      const ox = nx ? nx[0] - w[0] : r.stop ? -dx : r.lx, oy = nx ? nx[1] - w[1] : r.stop ? -dy : r.ly, ol = hyp(ox, oy) || 1;
      const turn = Math.acos(clamp((dx * ox + dy * oy) / (d * ol), -1, 1)), sharp = clamp((turn - 0.7) / 1.7, 0, 1);
      const f = sharp > 0 && d < 3.5 ? lerp(1 - 0.62 * sharp, 1, d / 3.5) : 1;
      if (seek(p, w[0], w[1], f, true) < 0.7) {
        p.wp++;
        p.cut = sharp;  // how hard that break was, and when: for the next half second he is still coming out of it
        p.cutAt = ps.t;
      }
    } else if (r.stop) {
      p.dvx = p.dvy = 0;
    } else {
      const tx = clamp(p.x + r.lx * 5, 1.5, FW - 1.5), ty = clamp(p.y + r.ly * 5, -8.5, 108.5);
      if (hyp(tx - p.x, ty - p.y) < 1) p.dvx = p.dvy = 0;
      else seek(p, tx, ty, 1, true);
    }
  }

  const passPro = () => ps.mode === 'pass' && !ps.thrown && !ps.open && !ps.turnover;

  /* a lineman keeps his assigned rusher until the play breaks into the open field or he gets beaten */
  const btValid = p => {
    const t = p.bt;
    return !!t && !ps.open && !ps.turnover && p.beat <= 0 && !t.down && t.stun <= 0 && (!t.eng || t.eng === p);
  };

  function blockAI(p, cl) {
    if (p.block) return;
    const prot = ps.carrier || (ps.air ? { x: ps.air.x1, y: ps.air.y1 } : ps.qb), pro = passPro();
    let best = null, bs = 1e9;
    if (btValid(p)) best = p.bt;
    else for (const o of P) {
      const help = pro && p.stayIn && cl.has(o);  // a man kept in to block has no rusher of his own: he helps on one who is still coming free
      if (o.team === p.team || o.down || o.eng || o.stun > 0 || (cl.has(o) && !help)) continue;
      const dc = dist(o, prot);
      if (pro && !(o.asg === 'rush' || dc < 6)) continue;
      let s = dist(p, o) + dc * 0.6 + (help ? 2.5 : 0);
      if (pro && ps.slide && p.isOL) s -= ps.slide * Math.sign(o.x - ps.bx) * 2.2;  // the line is sliding that way: each man looks to that side first
      if (s < bs) {
        bs = s;
        best = o;
      }
    }
    if (best && dist(p, best) < (pro ? 9 : 15)) {
      cl.add(best);
      let ux = prot.x - best.x, uy = prot.y - best.y;
      const l = hyp(ux, uy) || 1;
      if (pro && p.stayIn) {
        /* a back or tight end kept in by Max protect: he does not chase the rusher (who ran past him every time), he
           steps up into the man's path a couple of yards in front of the quarterback and meets him there */
        const gap = Math.min(2.2, l * 0.6);
        seek(p, prot.x - ux / l * gap, prot.y - uy / l * gap, 1, true);
        if (dist(p, best) < 1.7 && best.immune <= 0 && p.beat <= 0 && best.dive <= 0) engage(p, best, pro);
        return;
      }
      seek(p, best.x + ux / l * 0.9, best.y + uy / l * 0.9, 1, true);
      if (dist(p, best) < 1.3 && best.immune <= 0 && p.beat <= 0 && best.dive <= 0) engage(p, best, pro);
    } else if (pro) seek(p, p.sx, p.sy - G.dir * 1.2);
    else {
      const td = p.team === 0 ? 1 : -1;
      seek(p, lerp(p.x, prot.x, 0.3), prot.y + td * 5, 0.9, true);
    }
  }

  function zoneAI(d) {
    const dir = G.dir;
    if (d.fakeT > ps.t && ps.fake && !ps.thrown) {
      seek(d, ps.fake.x, ps.fake.y, 1, true);  // he bit on the pump fake: for a moment he is driving on a throw that never came
      return;
    }
    let tx = d.zx, ty = d.zy, b = null, bs = 1e9;
    for (const r of P) {
      if (r.team === d.team || !r.route) continue;
      if (d.deep) {
        if (Math.abs(r.x - d.zx) > 13) continue;
        const dep = (r.y - ps.los) * dir;
        if (dep < 8) continue;
        if (-dep < bs) {
          bs = -dep;
          b = r;
        }
      } else {
        const s = hyp(r.x - d.zx, r.y - d.zy);
        if (s < 8.5 && s < bs) {
          bs = s;
          b = r;
        }
      }
    }
    if (b) {
      if (d.deep) {
        tx = lerp(d.zx, b.x, 0.75);
        ty = ps.los + dir * Math.max((d.zy - ps.los) * dir, (b.y - ps.los) * dir + 3);
      } else {
        tx = lerp(d.zx, b.x + b.vx * 0.3, 0.8);
        ty = lerp(d.zy, b.y + b.vy * 0.3, 0.8) + dir * 0.5;
      }
    }
    /* The scramble drill (1.46). Once the quarterback has left the pocket with the ball (and the play is two and a half
       seconds old), or has held it past four, the underneath zones stop guarding grass: a man with nobody in his zone picks up the nearest
       receiver (one nobody else is on, if there is one) and one with a receiver in it closes on him. The deep men
       stay deep. Before this a scramble froze the zones where they stood and somebody always came open. */
    const qb = ps.qb;
    if (!d.deep && qb && ps.mode === 'pass' && !ps.thrown && !ps.open && ps.carrier === qb && !ps.rpo && ((Math.abs(qb.x - ps.bx) > 6.5 && ps.t > 2.4) || ps.t > 4.2)) {
      if (!b) {
        let best = 15;
        for (const r of P) {
          if (r.team === d.team || !r.route || r === qb) continue;
          let s = hyp(r.x - d.x, r.y - d.y);
          if (s >= best) continue;
          for (const o of P) if (o !== d && o.team === d.team && !o.down && hyp(o.x - r.x, o.y - r.y) < 2.6) {
            s += 6;  // somebody has him already
            break;
          }
          if (s < best) {
            best = s;
            b = r;
          }
        }
      }
      if (b) {
        tx = b.x + b.vx * 0.3;
        ty = b.y + b.vy * 0.3 + dir * 0.8;
      }
    }
    if (ps.rpo && !ps.handoff && !ps.thrown && d.bite) {
      // stepping up to stop the run he thinks he sees
      tx = lerp(tx, ps.bx, d.bite * 0.5);
      ty = lerp(ty, ps.los + dir * 1.2, d.bite);
    }
    seek(d, tx, ty, 1, !!b);
  }

  /* How far the difficulty slider is from Pro: -1 at Rookie, +1 at Legend, 0 when nobody is playing. Besides the
     opponent's ratings (startGame), it sets how fast the computer's defenders react to your throws, how often they
     hold on to a ball they get to, and how accurately the computer's quarterback throws. Training camp keeps its own
     scale (its stars were set without this). */
  const hard = () => AUTO || G.mode === 'camp' ? 0 : ((G.diff ?? 2) - 2) / 2;
  /* The sliders (Settings > Game, 2.35): on top of the level, each from 0 to 100 with 50 as the game plays without
     them. sld(k) is -1 to 1 (0 at 50). Not in simulations, training camp or the test runs (unless PG.dbg.sliders). */
  const SLIDERS = [['cqa', 'Their passing accuracy'], ['ccv', 'Their pass coverage'], ['ctk', 'Their tackling'], ['fat', 'Your fatigue']];
  let dbgSld = false;
  const sld = k => AUTO || G.mode === 'camp' || (window.PG_TEST && !dbgSld) || !SET.sl || SET.sl[k] == null ? 0 : clamp((SET.sl[k] - 50) / 50, -1, 1);

  /* The pursuit lunge (2.62): a computer defender a stride or two from the ball carrier throws himself at him, as
     yours does with Dive. They only ever ran at him before, so a man level with the runner could chase him for twenty
     yards at arm's length and never touch him: most long runs were that. Not on kick returns. */
  function lunge(d, c) {
    const dd = dist(d, c);
    if (d.dive > 0 || d.dcd > 0 || d.stun > 0 || d.eng || dd < 1.05 || dd > 1.7 || selU(d) || rnd() >= 1.2 * SDT) return;  // about one chance in four for each fifth of a second he spends in range
    const tx = c.x + c.vx * 0.15 - d.x, ty = c.y + c.vy * 0.15 - d.y, m = hyp(tx, ty) || 1;
    d.vx = tx / m * d.spd * 1.6;
    d.vy = ty / m * d.spd * 1.6;
    d.dive = 0.3;
    d.dcd = 1.2;
  }

  function defAI(d) {
    const a = ps.air, c = ps.carrier;
    if (a) {
      if (a.t < d.rx * (d.team === 1 ? (1 - 0.2 * hard()) * (1 - 0.25 * sld('ccv')) * (ps.keyed ? 0.7 : 1) : 1)) return;  // a keyed pass (2.64): they break on it sooner
      /* Everybody breaks on the throw: the men near it go for the ball, the rest rally toward where it comes down
         (they used to stand still beyond nine yards, and a catch then ran for fifteen more on average). */
      /* the man on him, and anybody within four yards, plays the ball; the rest take the angle to where the receiver
         will be a moment after the catch (he keeps running), not to where it lands: they used to arrive behind him,
         and he ran eight yards before the first hand touched him (NFL about three or four) */
      const t = a.target, lx = a.x1 + (t ? t.vx : 0) * 0.5, ly = a.y1 + (t ? t.vy : 0) * 0.5, far = hyp(a.x1 - d.x, a.y1 - d.y), left = Math.max(0.05, a.T - a.t);
      /* he breaks on the ball when he can get there in time (or nearly: a hand in at the catch is enough), as a
         defensive back does; otherwise he takes the angle to where the receiver will run after the catch. So a ball
         that gets there fast beats the men closing on it, and one that hangs lets them arrive. */
      if (far < 4 || d.man === t || far - d.spd * left < 1) seek(d, a.x1, a.y1, clamp(far / left / d.spd, 0.5, 1), true);  // timed, like the receiver (see offAI): flat out he ran past the spot
      else if (far < 9) seek(d, lx, ly, 1, true);
      else seek(d, lx, ly + G.dir * 3, 0.92, true);
      return;
    }
    if (!c) {
      d.dvx = d.dvy = 0;
      return;
    }
    if (d.asg === 'rush' || (ps.open && d.rd <= 0)) {
      pursue(d, c);
      if (ps.open && ps.mode !== 'ko') lunge(d, c);
      return;
    }
    if (d.asg === 'man' && d.man) {
      const m = d.man;
      /* Press (2.28): at the snap he gets his hands on the receiver. Won (his coverage against the route running), the
         receiver is held up for half a second; lost, he whiffs and turns to chase a step behind. */
      if (d.press && d.jam === undefined && ps.t > 0.05) {
        d.jam = rnd() < clamp(0.55 + ((d.cov ?? 80) - (m.rt ?? 75)) * 0.012, 0.25, 0.8);
        if (d.jam) m.jamT = ps.t + 0.5;
        else d.lagTo = ps.t + 0.45;
      }
      /* The break is where a receiver wins: when he cuts, his man keeps going for a beat before he turns and chases.
         How long depends on the cut (a hard one sells more), the receiver against the defender, and a little luck, so
         on any play a slant, an out or a curl can come open. (He used to mirror every cut without losing a step, and
         only the back in the flat was ever open.) */
      if (m.cutAt !== undefined && m.cutAt !== d.sawCut) {
        d.sawCut = m.cutAt;
        d.lagTo = (m.cut || 0) > 0.2 ? ps.t + clamp(0.06 + m.cut * 0.3 + ((m.rt ?? 75) - (d.cov ?? d.rt ?? 80)) * 0.008 + rnd(-0.1, 0.14), 0, 0.55) : 0;
      }
      if (d.lagTo > ps.t) {
        d.dvx = d.vx;
        d.dvy = d.vy;
        return;
      }
      // off: he keeps his cushion early, giving the short ball and taking away the deep one; the safety on a double sits over the top
      seek(d, m.x + m.vx * 0.15, m.y + m.vy * 0.15 + G.dir * (d.over ? 3.5 : d.off ? 0.9 + 2.8 * Math.max(0, 1 - ps.t / 2.4) : 0.9), 0.97 * (1 + ((d.cov ?? 80) - 80) * 0.0025), true);  // the safety on a double sits over the top
      return;
    }
    zoneAI(d);
  }

  function offAI(p, cl) {
    const a = ps.air;
    if (ps.mode === 'pass' && !ps.open) {
      if (a && a.target === p) {
        /* he times his run to get there with the ball, and catches it in stride: flat out at the spot he arrived early
           on a long ball, could not stop, and was a yard or two past it when it came down behind him */
        // (a ball well off target he runs to where it should have been, and it comes down out of his reach)
        const gx = a.off ? a.ix : a.x1, gy = a.off ? a.iy : a.y1, left = Math.max(0.05, a.T - a.t), far = hyp(gx - p.x, gy - p.y);
        seek(p, gx, gy, clamp(far / left / p.spd, 0.35, 1), true);
      } else if (p.route && !(a && p.wp >= p.route.pts.length)) {
        followRoute(p);
        if (p.jamT > ps.t) {
          p.dvx *= 0.35;  // jammed at the line
          p.dvy *= 0.35;
        }
      }
      else blockAI(p, cl);
      return;
    }
    if (p === ps.qb) {
      /* 2.67: once the ball is out of his hands he follows the play at a jog, eight yards behind it (he used to stand
         frozen where he let it go). Too far back to touch anything, and only in games someone plays. */
      const c = ps.carrier;
      if (c && c !== p && ps.t > 0.7 && (ps.mode === 'pass' || ps.mode === 'run') && alignOn()) {
        const ty = c.y - G.dir * 8;
        seek(p, p.x + (c.x - p.x) * 0.4, (ty - p.y) * G.dir > 0 ? ty : p.y, 0.45);  // never back the way he came
      }
      else p.dvx = p.dvy = 0;
      return;
    }
    if (ps.mode === 'run' && !ps.handoff && p === ps.runner) {
      const w = p.path[p.pi];
      if (ps.rpo) seek(p, w[0], w[1], 0.6, true);  // a run-pass option: he rides the mesh beside the quarterback until the ball is his
      else if (w && seek(p, w[0], w[1], 1, true) < 1) p.pi++;
      return;
    }
    if (ps.mode === 'run' && p.route && ps.t < 1.5) {
      followRoute(p);
      return;
    }
    blockAI(p, cl);
  }

  /* The runner's eyes (2.62). He looks down nine lanes, from straight upfield to about seventy degrees either side,
     and asks of each how far he could run before a defender gets to it: a defender reaches a spot when he can cover
     the distance in the time the runner takes to get there, once he has seen the ball (rd); a man on a block gets
     there slowly, if at all. He takes the lane with the most room, leaning upfield and toward the one he is already in
     (so he does not dither), and away from the sideline. Before this he only edged away from whoever was nearest, ran
     into the back of his own blockers and rarely found the cutback. Only on a designed run: after a catch or on a
     return he runs as before (carrierAI). */
  const LANES = [-1.2, -0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9, 1.2];
  function laneRoom(p, a, td) {
    const hx = Math.sin(a), hy = Math.cos(a) * td, v = Math.max(4, p.spd);
    let room = 8;
    for (const o of P) {
      if (o.team === p.team || o.down) continue;
      const rx = o.x - p.x, ry = o.y - p.y;
      if (rx * hx + ry * hy < -2 && hyp(rx, ry) > 2.5) continue;  // well behind him: a chase, not a wall
      const slow = o.eng ? 0.3 : o.stun > 0 ? 0.5 : 1, late = Math.max(0, o.rd || 0) + Math.max(0, o.stun || 0);
      for (let s = 1; s < room; s += 1) {
        const px = p.x + hx * s, py = p.y + hy * s;
        if (o.eng ? hyp(px - o.x, py - o.y) < 1.1 : hyp(px - o.x, py - o.y) < 1.2 + o.spd * slow * Math.max(0, s / v - late) * 0.85) {
          room = s - 1;
          break;
        }
      }
    }
    const sx = p.x + hx * room;
    if (sx < 1 || sx > FW - 1) room = Math.min(room, Math.max(0, (hx < 0 ? p.x - 1 : FW - 1 - p.x) / Math.max(0.05, Math.abs(hx))));
    return room;
  }

  function runnerAI(p) {
    const td = p.team === 0 ? 1 : -1;
    let best = p.lane ?? 0, bs = -1e9;
    for (const a of LANES) {
      const room = laneRoom(p, a, td);
      const sc = room * (0.55 + 0.45 * Math.cos(a)) - Math.abs(a - (p.lane ?? 0)) * 0.9;
      if (sc > bs) {
        bs = sc;
        best = a;
      }
    }
    p.lane = best;
    for (const o of P) {
      if (o.team === p.team || o.down || o.stun > 0 || o.eng) continue;
      const dx = p.x - o.x, ay = (o.y - p.y) * td, d = hyp(dx, o.y - p.y);
      if (d < 1.8 && p.jcd <= 0 && rnd() < 1.8 * SDT) doJuke(p, dx >= 0 ? 1 : -1);  // a rate, so it is the same at any frame rate
      else if (d < 2.2 && ay > 0.5 && p.pcd <= 0 && p.juke <= 0 && rnd() < 1.1 * SDT) doPower(p);
    }
    p.dvx = Math.sin(best) * p.spd;
    p.dvy = Math.cos(best) * td * p.spd;
  }

  function carrierAI(p) {
    if (ps.mode === 'run' && p === ps.runner && !ps.caught) return runnerAI(p);  // a designed run: he reads his blocks
    const td = p.team === 0 ? 1 : -1;
    let vx = 0;
    for (const o of P) {
      if (o.team === p.team || o.down || o.stun > 0) continue;
      const dx = p.x - o.x, ay = (o.y - p.y) * td, d = hyp(dx, o.y - p.y);
      if (d > 9 || ay < -1.5) continue;
      vx += (dx >= 0 ? 1 : -1) * (9 - d) / 9 * (o.eng ? 0.4 : 1) * 1.6 * (Math.abs(dx) < 4 ? 1 : 0.4);
      if (d < 1.8 && p.jcd <= 0 && rnd() < 1.8 * SDT) doJuke(p, dx >= 0 ? 1 : -1);  // a rate, so it is the same at any frame rate
      else if (d < 2.2 && ay > 0.5 && p.pcd <= 0 && p.juke <= 0 && rnd() < 1.1 * SDT) doPower(p);
    }
    if (p.x < 5) vx += (5 - p.x) * 0.5;
    if (p.x > FW - 5) vx -= (p.x - (FW - 5)) * 0.5;
    vx = clamp(vx, -1.3, 1.3);
    const m = hyp(vx, 1) / 0.93;
    p.dvx = vx / m * p.spd;
    p.dvy = td / m * p.spd;
  }

  function doJuke(p, s) {
    p.juke = 0.38 * (1 + ((p.jk ?? 80) - 80) * 0.012);
    p.jcd = 1.3;
    p.vx += s * 6;
    snd('juke');
  }

  function doSpin(p) {
    p.juke = 0.5 * (1 + ((p.jk ?? 80) - 80) * 0.012);
    p.jcd = 1.7;
    p.spinT = 0.5;
    p.vx *= 0.85;
    p.vy *= 0.85;
    snd('juke');
  }

  /* Power: lower the shoulder into a tackler who is right in front (truck), otherwise throw out a stiff arm */
  function doPower(p) {
    let near = null, nd = 3.4;
    for (const o of P) if (o.team !== p.team && !o.down && o.stun <= 0) {
      const d = dist(o, p);
      if (d < nd) {
        nd = d;
        near = o;
      }
    }
    const sp = hyp(p.vx, p.vy) || 1, ahead = near ? ((near.x - p.x) * p.vx + (near.y - p.y) * p.vy) / (nd * sp) : 0;
    if (near && nd < 2.5 && ahead > 0.6) p.truck = 0.55;
    else p.stiff = 0.75;
    p.pcd = 1.6;
    snd('juke');
  }

  /* Hurdle: over a diving tackler or a man on the ground; risky if someone is standing there to meet you */
  function doHurdle(p) {
    p.hurdle = 0.5;
    p.hcd = 1.8;
    snd('juke');
  }

  function manual(p) {
    const I = INP[p.team] || inp, b = I.sprint && (p.team === 1 || G.stam > 0.02) ? 1.15 : 1;
    p.dvx = I.x * p.spd * b;
    p.dvy = I.y * p.spd * b;
  }

  function lead(r, T) {
    let x = r.x, y = r.y, rem = r.spd * T * 0.93;
    const rt = r.route;
    if (!rt || r.manT > 0) return [clamp(x + r.vx * T, 1.5, FW - 1.5), clamp(y + r.vy * T, -8.5, 108.5)];
    if (r.cut > 0 && ps.t - r.cutAt < 0.7) rem = Math.max(0, rem - r.spd * 0.6 * r.cut * (1 - (ps.t - r.cutAt) / 0.7));  // just out of a break: not yet up to speed on the new line
    let i = r.wp;
    while (rem > 0 && i < rt.pts.length) {
      const w = rt.pts[i], d = hyp(w[0] - x, w[1] - y);
      if (d <= rem) {
        /* a break costs him ground: he slows into it and has to get going again (see followRoute), so the sharper
           the cut, the less far past it he will be */
        const nx = rt.pts[i + 1], ox = nx ? nx[0] - w[0] : rt.lx, oy = nx ? nx[1] - w[1] : rt.ly, ol = hyp(ox, oy) || 1;
        const turn = d > 0.01 && (nx || !rt.stop) ? Math.acos(clamp(((w[0] - x) * ox + (w[1] - y) * oy) / (d * ol), -1, 1)) : 0;
        x = w[0];
        y = w[1];
        rem = Math.max(0, rem - d - r.spd * 0.5 * clamp((turn - 0.7) / 1.7, 0, 1));
        i++;
      } else {
        x += (w[0] - x) / d * rem;
        y += (w[1] - y) / d * rem;
        rem = 0;
      }
    }
    if (rem > 0 && !rt.stop) {
      x += rt.lx * rem;
      y += rt.ly * rem;
    }
    return [clamp(x, 1.5, FW - 1.5), clamp(y, -8.5, 108.5)];
  }

  function pressure(q) {
    for (const o of P) if (o.team !== q.team && !o.down && !o.eng && o.stun <= 0 && dist(o, q) < 3.2) return true;
    return false;
  }

  const armRange = q => 32 + ((q.pow ?? q.rt) - 60) * 0.55;  // how far away the computer's quarterback will look for a man
  /* How far the ball can travel in the air, from his hand to where it comes down: about 55 yards for an ordinary
     NFL arm and 65 for the strongest (the long throws of a season are 60 to 65 air yards). That is with his feet
     set: with a rusher on him he cannot step into it and loses a sixth of it. A go route keeps going, so given
     time in the pocket the ball can be let go for a man forty and fifty yards downfield. */
  let FARQ = 0.9, FARE = 3, FARO = 0.3;
  let CPUOFF = 0.11;  // the computer's passers miss their man this much more often, now that an open man never drops one (resolvePass): completions stay near the NFL's
  const armMax = q => (44 + ((q.pow ?? q.rt) - 60) * 0.55) * (pressure(q) ? 0.84 : 1);

  /* type: 'bullet' (flat and fast), 'lob' (high and slow), or undefined for the default arc */
  /* Your throw: holding a receiver's letter (on the field, on the pad, or its number key) fills the throw ring, and
     letting go throws with that much on the ball. A quick tap floats it; a full bar fires it. */
  const CHARGE = 1.3;  // seconds from an empty ring to a full one (0.55 until 1.88, 1 until 1.92, 2 in 1.92; the owner settled on 1.3)
  /* the power for a hold of t seconds: the bar fills fast at first and slower near the top, so a quick tap is a
     touch pass rather than a ball that hangs for the defense (a straight fill made a natural tap an extreme lob) */
  const pwOf = t => Math.pow(clamp(t / CHARGE, 0, 1), 0.6);
  const RPO_T = 0.7;  // how long the quarterback holds a run-pass option before the back takes the ball

  /* The pump fake: the arm goes through the start of a throw and comes back. For those four tenths of a second he
     cannot throw (the rush keeps coming). It is sold to the shortest route on the field: zone defenders near that
     receiver may drive on him for half a second, and a deep safety over him may step down, which is what springs the
     route behind them. Good coverage men bite less. Once every second and a half; the computer never pumps. */
  function pumpFake() {
    const q = ps.qb;
    if (!canPass() || G.chg || q.pump > 0 || q.pumpCd > ps.t) return;
    q.pump = 0.42;
    q.pumpCd = ps.t + 1.5;
    const dir = G.dir;
    let r = null, best = 1e9;
    for (const x of ps.recs) if (x.route && !x.down) {
      const dep = (x.y - ps.los) * dir;
      if (dep > -1 && dep < best) {
        best = dep;
        r = x;
      }
    }
    if (!r) return;
    ps.fake = { x: r.x + r.vx * 0.3, y: r.y + r.vy * 0.3 };
    let bit = 0;
    for (const d of P) if (d.team !== q.team && d.asg === 'zone' && !d.down && hyp(d.x - r.x, d.y - r.y) < (d.deep ? 16 : 11)) {
      if (Math.random() < clamp((d.deep ? 0.4 : 0.65) - ((d.cov ?? 80) - 75) * 0.012, 0.15, 0.75)) {
        d.fakeT = ps.t + (d.deep ? 0.4 : 0.55);
        bit++;
      }
    }
    snd('tick');
    if (bit) toast(bit > 1 ? 'They bit on the pump' : 'He bit on the pump');
  }

  /* The quarterback's slide: past the line he gives himself up, feet first. The ball is dead where he starts it, and
     nobody may hit him: no fumble, and no chance of being shaken up. */
  function qbSlide() {
    const c = ps.carrier;
    if (AUTO || G.state !== 'live' || !c || c !== ps.qb || !userP(c) || c.down || ps.fum || (c.y - ps.los) * G.dir <= 0) return;
    c.down = true;
    c.slide = true;
    ps.slid = true;
    ps.tackler = null;
    toast('He slides');
    finish('tackle');
  }

  function startCharge(i, pid) {
    if (G.netGuest) return netChargeStart(i, pid);  // head to head, the friend's phone: timed here, thrown on the host's
    if (!canPass() || !ps.recs[i] || ps.recs[i].down || ps.qb.pump > 0) return;
    G.chg = { i, t: 0, pid: pid === undefined ? null : pid, half: bandOf(ps.recs[i]) };
    G.pwShow = null;
    $('#tip').hidden = true;  // the tip said "hold a letter": it makes way for the throw ring
  }

  function endCharge(i) {
    if (G.netGuest) return netChargeEnd(i);
    const c = G.chg;
    if (!c || (i !== undefined && i !== c.i)) return;
    G.chg = null;
    if (!canPass() || !ps.recs[c.i]) return;
    const pw = pwOf(c.t), r = ps.recs[c.i], half = c.half ?? BAND;
    throwTo(r, null, pw, half);
    if (!ps.air || ps.air.target !== r) return;
    /* the ring stays up for a moment, showing what was thrown and how close it was to the right ball */
    const ideal = ps.air.ideal, rel = relOf(pw - ideal, half);
    G.pwShow = { pw, t: 1, T: 1, r, half, ideal, rel, lift: c.pid !== null, cx: c.cx, cy: c.cy };
    if (!rel[0]) {
      buzz([12, 40, 12]);
      G.perfN = (G.perfN || 0) + 1;
    }
  }

  /* where a throw to r would meet him, and how long it would be in the air (sf: the power's speed factor) */
  function aimAt(q, r, sf) {
    const pf = 1 + ((q.pow ?? q.rt) - 80) * 0.006;
    let tx = r.x, ty = r.y, T = 0.6;
    for (let i = 0; i < 3; i++) {
      const d = hyp(tx - q.x, ty - q.y);
      T = Math.max(0.3, d / ((d > 25 ? 19 : 22) * pf * sf * (PG.data.QUICK || 1)));  // the ball is quicker by as much as the men are (2026-11-21), so a throw meets the coverage as it did
      [tx, ty] = lead(r, T);
    }
    return [tx, ty, T];
  }

  /* The right ball for a throw, 0 to 1 round the throw ring (2.46: the owner found the old way backwards). The
     farther the throw, the longer the hold: a quick tap for a five-yard out, about half the ring at twenty yards, most
     of it at forty-five (held for about a second). It used to run the other way (a bullet short, a tap deep), so a
     long hold on a deep ball always missed and the deep ball you were meant to throw was a slow, floating lob. Let go
     in the green and the throw is perfect, fading to nothing a quarter of the ring away. A perfect ball is placed
     where only he can get it: tighter, almost never picked, catchable with a man on him (resolvePass). */
  function idealPow(q, r) {
    const [tx, ty] = aimAt(q, r, 1);
    return clamp(0.3 + (hyp(tx - q.x, ty - q.y) - 5) * 0.0145, 0.3, 0.92);
  }
  const BAND = 0.12;  // half the perfect band, when nothing says otherwise (the computer's throws, the test player's)
  const throwQ = (dev, half) => clamp(1 - (Math.abs(dev) - (half ?? BAND)) / 0.23, 0, 1);

  /* How open he would be if you threw to him now, at an ordinary pace: the room the nearest defender would leave him
     when the ball got there, after reacting and running at it (as defAI does). The green ring on his letter. */
  function roomFor(r) {
    const q = ps.qb;
    if (!q || r.down) return 0;
    const [tx, ty, T] = aimAt(q, r, 1);
    if (hyp(tx - q.x, ty - q.y) > armMax(q)) return 0;
    let room = 99;
    const rx = 0.32 * (q.team === 0 ? (1 - 0.2 * hard()) * (1 - 0.25 * sld('ccv')) : 1);  // their usual reaction to a throw, quicker on the harder settings (defAI)
    for (const o of P) if (o.team !== q.team && !o.down && !o.eng) room = Math.min(room, Math.max(0, hyp(o.x - tx, o.y - ty) - o.spd * Math.max(0, T - rx)));
    return room;
  }

  /* The green on the throw ring (1.86): half its width, in power. The more open he is, the more green there is to let
     go in, so a wide green says "throw it" and a sliver says he is covered; the harder settings narrow it a little.
     2.60: a third of what it was, at the owner's word, to make a perfect throw a real test; 2.61: half, since a
     third was too hard. */
  const GREEN = 1 / 2;
  function bandOf(r) {
    if (dbgBand) return BAND;
    const open = clamp((roomFor(r) - 0.8) / 1.8, 0, 1);
    return lerp(0.085, 0.17, open) * GREEN * (1 - 0.15 * hard()) * (1 - 0.2 * sld('ccv'));
  }
  let dbgBand = false;  // tests: the band as it was before 1.86, the same for every throw
  /* what the let-go was, for the word under the ring: 0 perfect, 1 slightly off, 2 off; and which way */
  const relOf = (dev, half) => [Math.abs(dev) <= half ? 0 : Math.abs(dev) <= half + 0.09 ? 1 : 2, dev < 0 ? 'early' : 'late'];

  function throwTo(r, pt, type, band) {
    const q = ps.carrier;
    if (!q || ps.thrown) return;
    const option = ps.rpo && ps.mode === 'run';
    if (option) ps.mode = 'pass';  // the option is taken: from here it is a pass play
    let tx, ty, T = 0.6, d, offT = null;
    /* power, 0 to 1: a floated lob at 0 (slow, high), an ordinary pass at a half, a bullet at 1 (fast, flat).
       Yours throws what the throw ring says, and how near it is to the right ball (idealPow) is the throw's quality.
       The computer's quarterbacks throw at a half, and their quality is a roll that is better the more accurate they
       are. */
    const ideal = r ? idealPow(q, r) : 0.5, mine = typeof type === 'number';
    const pw = mine ? clamp(type, 0, 1) : type === 'bullet' ? 1 : type === 'lob' ? 0 : 0.5;
    const tq0 = !r ? 0 : mine ? throwQ(pw - ideal, band) : throwQ((rnd() - rnd()) * (2 + (85 - (q.thr ?? q.rt)) * 0.015));
    let tq = tq0;
    let sure = mine && band !== undefined && tq0 >= 1;  // let go in the ring's green: see resolvePass
    /* the ball's pace and height: the computer's from its kind of throw; yours from how far off the right ball the hold
       was (2.46): the right one is an ordinary spiral at any distance, too little floats it high and slow, too much
       drives it flat and hot */
    const k = mine ? clamp((pw - ideal) / 0.35, -1, 1) : pw * 2 - 1;
    const sf = k < 0 ? lerp(1, 0.9, -k) : lerp(1, 1.22, k), hf = k < 0 ? lerp(1, 1.35, -k) : lerp(1, 0.55, k);
    if (r) {
      const range = armMax(q);
      [tx, ty, T] = aimAt(q, r, sf);
      d = hyp(tx - q.x, ty - q.y);
      if (d > range) {
        const k = range / d;
        tx = q.x + (tx - q.x) * k;
        ty = q.y + (ty - q.y) * k;
        d = range;
      }
      /* Nobody is exact at sixty yards: past forty in the air even the right ball is less of a sure thing, down to
         a third of its worth at the end of his arm (NFL passers complete about one in three thrown that far) */
      const far = clamp((d - 40) / 22, 0, 1);
      tq *= 1 - far * FARQ;
      if (d > 25 && windOf().mph >= 8) tq *= 1 - clamp((d - 25) / 30, 0, 1) * (Math.abs(across()) * 0.6 + Math.max(0, -along(Math.sign(ty - q.y) || 1))) / 60;  // a long ball into or across a real wind is harder to put on him
      if (far > 0) sure = false;  // past forty yards in the air nothing is sure
      const pr = pressure(q), err = d * 0.03 * (1 + (85 - (q.thr ?? q.rt)) * 0.03) * (pr ? 1.9 : 1) * (ps.rpo ? 1.6 : 1) * (q.team === 1 ? (1 - 0.25 * hard()) * (1 - 0.45 * sld('cqa')) : 1) * (1 - 0.6 * tq) * (1 + far * FARE) * (sure ? 0.4 : 1);  // an option throw comes out of the mesh, feet not set; a perfect one is tighter
      tx = clamp(tx + (rnd() - rnd()) * err, 1, FW - 1);
      ty = clamp(ty + (rnd() - rnd()) * err, -9, 109);
      /* Now and then a throw gets away from him: behind the man, at his feet, over his head. Likelier on a long
         ball, with the rush on him, and the weaker the arm; a perfect throw (tq) never does. NFL passers miss their
         man on something like one throw in eight. */
      const offP = (0.05 + (mine ? 0 : CPUOFF) + Math.max(0, d - 10) * 0.003 + far * FARO + (pr ? 0.12 : 0) + Math.max(0, 85 - (q.thr ?? q.rt)) * 0.003) * (1 - tq) * (q.team === 1 ? (1 - 0.25 * hard()) * (1 - 0.45 * sld('cqa')) : 1) * (mine ? [0.3, 0.45, 0.55, 0.7, 0.85][G.diff ?? 2] ?? 0.55 : 1);  // yours miss less, by the difficulty: a miss you did nothing to cause feels random
      if (rnd() < offP || (mine && band !== undefined && tq0 < 1 && strictOn())) {  // 2.14: off the green, it gets away from him
        const ang = rnd(6.283), by = rnd(2.6, 4);
        offT = { ix: tx, iy: ty };
        tx = clamp(tx + Math.cos(ang) * by, 1, FW - 1);
        ty = clamp(ty + Math.sin(ang) * by, -9, 109);
      }
    } else {
      tx = pt.x;
      ty = pt.y;
      d = hyp(tx - q.x, ty - q.y);
      T = d / 20;
    }
    ps.air = { x0: q.x, y0: q.y, x1: tx, y1: ty, t: 0, T, h: (1.2 + d * 0.11) * hf, target: r, x: q.x, y: q.y, z: 1.8, dist: d, q: tq, q0: tq0, ideal, sure: sure && !!r, ...(offT ? { off: true, ix: offT.ix, iy: offT.iy } : {}) };
    if (r && watched() && !ps.free) {
      /* a defender had a fistful of jersey downfield; or (3.29) put a hand on a receiver more than five yards out
         before the ball was thrown, illegal contact: the same 5 yards and a first down */
      const h = Math.random();
      if (h < 0.021) ps.dhold = Object.assign(freeSnap(), { ic: h >= 0.015 });
    }
    ps.rel = { q, t: ps.t };
    if (q === G.me && !AUTO) {
      let pz = 99;  // how close the nearest rusher was as it left his hand
      for (const o of P) if (o.team !== q.team && !o.down) pz = Math.min(pz, hyp(o.x - q.x, o.y - q.y));
      ps.press = pz;
    }  // the release: a rusher who arrives in the next half second may hit him late (see tick)
    if (!r && watched() && Math.abs(q.x - ps.bx) < 4 && (q.y - ps.los) * G.dir < 0 && Math.random() < 0.35) ps.ground = q.y;  // thrown away from inside the pocket, nobody near it: grounding, when the officials see it  // he arrives as the ball leaves, and drives him into the turf
    if (!AUTO && !QUIET && PG.audio && d >= 24 && T >= 0.95) PG.audio.crowd.swell(T, q.team === 0 ? 0.6 : 0.42);  // a long ball: the stadium draws breath until it comes down
    if (d >= 26 && T >= 1.05) vo('deep', { every: 25 });
    if (option && r) {
      /* The read. An underneath defender who did not step up at the run fake and is standing in the throwing lane
         can get a hand on the ball (see resolvePass): throw when he bites, hand off when he sits. */
      const vx = tx - q.x, vy = ty - q.y, len2 = vx * vx + vy * vy || 1;
      let near = 2.6;
      for (const o of P) if (o.team !== q.team && !o.down && !o.eng && !(o.bite > 0.3) && (o.asg === 'zone' ? !o.deep : /LB/.test(o.role) && o.asg !== 'rush')) {
        const s = ((o.x - q.x) * vx + (o.y - q.y) * vy) / len2, off2 = hyp(q.x + vx * s - o.x, q.y + vy * s - o.y);
        if (s > 0.2 && s < 0.92 && off2 < near) {
          near = off2;
          ps.air.lane = o;
        }
      }
    }
    ps.thrown = true;
    ps.carrier = null;
    ps.passer = q;
    ps.tgt = r;
    if (G.mode === 'career' && !AUTO && !QUIET) {
      // how open the target and the career player were as the ball left (for the play grade)
      const sep = w => {
        let o = 99;
        if (w) for (const d of P) if (d.team !== q.team && !d.down) o = Math.min(o, dist(d, w));
        return o;
      };
      ps.thrOpen = sep(r);
      ps.meOpen = G.me && G.me !== q ? sep(G.me) : 0;
    }
    q.thrT = 0.6;  // drawing only: how long the throw and its finish take (TH_LEN in render3d.js)
    q.thrP = pw;  // the follow-through fits the power (drawing only)
    snd('throw');
    if (r && r === G.me && !QUIET) {
      G.my.tgt++;
      toast('Ball is yours!');
    }
    if (ps.offTeam === 1 && !G.lock && !G.coach) {
      let b = null, bd = 1e9;
      for (const o of P) if (o.team === 0 && !o.down) {
        const s = hyp(o.x - tx, o.y - ty);
        if (s < bd) {
          bd = s;
          b = o;
        }
      }
      if (b) G.sel = b;
    }
  }

  /* Chemistry between a career player and his partner (career.js keeps it, 0 to 100, 50 to start): -50 to +50 when
     this throw is between the two of them, else 0. It tilts the computer quarterback's read toward a receiver he
     trusts, and a ball between the two is caught a little more often. Career games only. */
  const chemOf = (a, b) => {
    const m = G.mate, me = G.me;
    if (!m || !me || !a || !b || a.team !== 0 || b.team !== 0) return 0;
    return (a === me && b.role === m.role) || (b === me && a.role === m.role) ? m.v - 50 : 0;
  };

  function qbAI(q, dt, past) {
    if (past || ps.scr) {
      carrierAI(q);
      return;
    }
    if (ps.t < 1.5) seek(q, ps.drop.x, ps.drop.y);
    else q.dvx = q.dvy = 0;
    const me = !AUTO && G.me && G.me.team === q.team ? G.me : null;
    if (me && me.callT > 0 && ps.t > 0.6 && me.route && !me.down && dist(me, q) < armMax(q) - 8) {
      throwTo(me);
      return;
    }
    ps.think -= dt;
    if (ps.t < 1.4 || ps.think > 0) return;
    ps.think = 0.22;
    let best = null, bo = 0, bsc = -1e9;
    const range = armRange(q) - 2, hot = !AUTO && G.me && G.me.team !== q.team ? G.me.man : null;
    for (const r of ps.recs) {
      if (r.down || (r.wp < 1 && ps.t < 2.3)) continue;
      if (dist(r, q) > range) continue;
      let open = 99;
      for (const o of P) if (o.team !== q.team && !o.down) open = Math.min(open, dist(o, r));
      /* A real read goes downfield first: how open he is counts for less past a few yards of room, and depth counts
         for more, most of all past the sticks on a late down; a dump-off behind the line is the last resort, not
         the first look (completions behind the line were 63% here against about 20% in the NFL). */
      const dep = (r.y - ps.los) * G.dir, sticks = dep >= G.togo ? (G.down >= 3 ? 1.6 : 0.6) : 0;
      const sc = Math.min(open, 5) + clamp(dep, -3, 25) * 0.16 + sticks - (dep < 0 ? 1 : 0) + rnd(1.2) + (r === me ? (me.role === 'RB' ? 1.2 : 3.5 + chemOf(q, r) * 0.03) : 0) + (hot && r === hot ? 2.2 : 0);
      if (sc > bsc) {
        bsc = sc;
        best = r;
        bo = open;
      }
    }
    const pr = pressure(q);
    if (pr && rnd() < 0.5) return;  // rattled: holds the ball a beat too long
    let need = (ps.t > 3.4 ? 1.3 : pr ? 1.2 : 2.7 - (ps.t - 1.5) * 0.35);
    if (best && best === me) need *= 0.65;
    if (best && bo >= need) throwTo(best);
    else if (pr) {
      const k = rnd();
      if (k < 0.2) throwTo(null, { x: q.x < FW / 2 ? -3 : FW + 3, y: q.y + G.dir * 9 });
      else if (k < 0.42) ps.scr = true;
    } else if (ps.t > 4.6) ps.scr = true;
  }

  /* The computer quarterback's read on a run-pass option, made once, half a second in: throw to a lettered receiver who
     has come clear (or who is calling for the ball), otherwise leave it with the back. No dice in it. */
  function rpoRead(q) {
    ps.rpoRead = true;
    const me = !AUTO && G.me && G.me.team === q.team ? G.me : null;
    let best = null, bo = 0;
    for (const r of ps.recs) {
      if (r.down) continue;
      let open = 99;
      for (const o of P) if (o.team !== q.team && !o.down) open = Math.min(open, dist(o, r));
      if (r === me && me.callT > 0) open += 3;
      if (open > bo) {
        bo = open;
        best = r;
      }
    }
    if (best && bo >= 3.4) throwTo(best, null, 0.65);
  }

  function carrierCtl(p, dt) {
    const user = userP(p);
    if (ps.mode === 'run' && !ps.handoff && p === ps.qb && ps.runner !== p) {
      seek(p, ps.runner.x, ps.runner.y, 0.7);
      if (ps.rpo && !user && !ps.rpoRead && ps.t > RPO_T - 0.25) rpoRead(p);
      return;
    }
    if (ps.mode === 'pass' && !ps.thrown && p === ps.qb && !ps.turnover) {
      const past = (p.y - ps.los) * G.dir > 0.3;
      if (past) openField(0.1, 0.4);
      if (!user) {
        qbAI(p, dt, past);
        return;
      }
      if ((INP[p.team] || inp).manual) manual(p);
      else if (past) carrierAI(p);
      else if (ps.t < 1.5) seek(p, ps.drop.x, ps.drop.y);
      else p.dvx = p.dvy = 0;
      return;
    }
    if (user && (INP[p.team] || inp).manual) {
      manual(p);
      return;
    }
    if (p.path && p.pi < p.path.length && !ps.caught && !ps.turnover) {
      const w = p.path[p.pi];
      if (seek(p, w[0], w[1], 1, true) < 1) p.pi++;
      return;
    }
    carrierAI(p);
  }

  const userOnD = (t = PV) => !AUTO && (t === 0 ? !G.coach && (!G.lock || !!G.me) : t === 1 && !!G.net2) && G.state === 'live' && (ps.fum && !ps.fum.scoop ? true : ps.carrier ? ps.carrier.team !== t : !!(ps.air && ps.offTeam !== t));  // a loose ball is anyone's; t: whose defense (1, the friend's in head to head)
  /* A forward pass is legal only from behind the line of scrimmage: once the passer's body is past it he may not
     throw, and he may not come back behind the line and throw either (the pro rule; a foot is the allowance for his
     body straddling the line). */
  const canPass = (t = PV) => {
    if (AUTO || G.state !== 'live' || !(ps.mode === 'pass' || (ps.rpo && !ps.handoff)) || ps.thrown || ps.turnover || ps.carrier !== ps.qb || !userP(ps.qb) || ps.qb.team !== t) return false;
    if ((ps.qb.y - ps.los) * G.dir >= 0.3) ps.past = true;
    return !ps.past;
  };

  /* a run-pass option thrown past a linebacker who never moved: he bats it down, and one time in four he keeps it */
  function laneBat(a, pm, my, me) {
    const d = a.lane;
    if (pm) my.att++;
    if (rnd() < 0.25) {
      unblock();
      ps.carrier = d;
      ps.turnover = true;
      ps.open = true;
      toast('Intercepted!');
      snd('hit');
      if (pm) my.pint++;
      if (me && d === me) my.int++;
      return;
    }
    a.x1 = d.x;
    a.y1 = d.y;
    dropBall(a);
    finish('inc', 'Batted down');
  }

  /* the nearest defender to a spot who could make a play on the ball, and how far off he is */
  function nearestFree(off, x, y) {
    let nd = null, ndd = 99;
    for (const o of P) if (o.team !== off && !o.down && o.stun <= 0 && !o.eng) {
      const d = hyp(o.x - x, o.y - y);
      if (d < ndd) {
        ndd = d;
        nd = o;
      }
    }
    return { nd, ndd };
  }

  /* the chance he catches it (cp) and the chance the nearest defender picks it off if he does not (ip) */
  function catchOdds(a, r, nd, ndd, dr, off) {
    /* How a pass is caught (since 2026-11-16, late): an accurate ball to a man with room (3.2 yards or more to the
       nearest defender when it gets there) is caught 94% of the time, less a little per yard past twenty in the air
       and plus or minus with his hands; a defender at the catch takes it down toward 33% (70% for a perfect
       throw), with no cliff between. (15% for a while on 2026-11-16 night: a person's ordinary throw into coverage
       was nearly always broken up, and throwing felt worse than before.)
       Before, even a wide-open, on-target catch failed one time in five (the league's completion rate leaned on it),
       which felt like throws that should be made going down at random.
       0.9 was 0.96 until 2026-11-14: receivers used to run two or three yards past every hard break, so balls thrown to
       hitches, curls and in-routes never found them, and the game was balanced with those misses in it. With the routes
       run properly the base chance came down, to keep completions near 58%. Since 2026-11-16 (evening) the receiver times
       his run to the ball and gets there (see offAI), so the base is 0.83 and a defender at the ball counts for more
       (0.6, was 0.42): an open man catches it, a covered one is a fight. */
    /* Since 2026-11-28 a catch is not a roll of the dice: a ball on the money (within his reach, 1.2 yards) to a man
       with nobody on him (2.2 yards or more to the nearest defender) is caught, at any distance. What stops a
       catch is a defender at the ball (a fight his hands and the throw's quality decide, as before), a ball he
       has to reach or dive for, or a wet one. How far it was thrown is the passer's problem (throwTo), not the
       receiver's: the 0.8% a yard past twenty that came off here made open men drop bombs at random. */
    const room = clamp((ndd - 0.4) / 1.8, 0, 1), hands = ((r.cat ?? r.rt) - 75) * 0.004;
    const tq = a.q || 0;  // a perfect ball (see idealPow) can be caught with a man on him: good hands count double there
    let cp = dr > 2.2 ? 0 : Math.min(1, lerp(lerp(0.33, 0.7, tq) + hands * 2, 1, room)) - (dr > 1.2 ? 0.25 - hands : 0);
    const ud = nd && nd === G.sel && off === 1 && !AUTO && ndd < 1.8;
    if (ud) cp -= 0.2;
    cp *= G.wx.cat;  // a wet or frozen ball is harder to hold
    /* Your throw let go in the ring's green (1.88) is caught: no roll for his hands, the weather or the coverage. The
       one thing that stops it is a defender right on him getting a hand to the ball, likelier the closer he is and
       the better his ball skills: about one in four with a good corner draped over him, never from a yard and a
       third away or more. */
    if (a.sure && dr <= 2.2) cp = 1 - (ndd < 1.3 ? clamp(0.3 * (1 - ndd / 1.3) * (1 + ((nd.bsk ?? nd.rt) - 75) * 0.02) * (1 + 0.25 * hard()), 0, 0.4) : 0);
    if (dr <= 2.2) cp += chemOf(ps.passer, r) * 0.001;  // up to five points either way between a career player and his partner
    ps.perf = tq >= 0.99 && ndd < 1.6;  // a perfect ball into tight coverage (the analyst says so if it is caught)
    ps.cpT = cp;  // how catchable it was, for the play grade (a drop is a catchable ball not caught)
    let ip = ndd < 1.5 ? 0.22 * (1 + ((nd.bsk ?? nd.rt) - 75) * 0.02) : 0;  // 0.22 with off-target throws and fairer contested catches (2026-11-16 night), 0.18 with the perfect throw (fewer picks on those), 0.16 since open men catch it (2026-11-16 late); 0.2 since the receivers reach the ball (2026-11-16 evening; more throws are contested, and a miss is a chance to pick it); 0.3 before, 0.38 until the reads went downfield: more balls are contested now, and picks ran at 4% of throws against the NFL's 2.2%
    if (dr > 2.2 && ndd < 1.6) ip = 0.4;
    if (ud) ip += 0.2;
    ip *= 1 - 0.75 * tq * tq;  // put where only he can get it, it is rarely picked
    if (off === 0) ip *= (1 + 0.2 * hard()) * (1 + 0.35 * sld('ccv'));  // your throw: the computer's hands are surer the harder the setting
    return { cp, ip };
  }

  /* a ball caught near the sideline or the end line: in, out, or only one foot down. '' when it is good */
  function feetIn(got, r) {
    /* Both feet in. A ball caught at the sideline or the end line counts only when the receiver comes down in bounds:
       caught with him already over the line it is incomplete, and within a yard of it he has to drag his toes, which
       sure hands manage more often (NFL: two feet or another body part down in bounds, no force-outs). */
    const inside = (x, y) => Math.min(x, FW - x, y + 10, 110 - y);  // yards inside the nearest sideline or end line
    const edge = inside(r.x, r.y), carry = inside(r.x + (r.vx || 0) * 0.3, r.y + (r.vy || 0) * 0.3);  // where his next steps take him
    let oob = '';
    ps.oob = '';
    if (got && edge < 0) oob = 'Caught out of bounds';
    else if (got && carry < 0) {
      // his momentum takes him over the line: he has to drag his toes in as he catches it
      if (rnd() > clamp(0.5 + edge * 0.3 + ((r.cat ?? r.rt) - 70) * 0.012, 0.25, 0.95)) oob = 'Only one foot in';
      else ps.toe = true;
    }
    if (window.PG_TEST) {  // test hook: how often the line decides a catch (tools/harness.js sets PG_TEST)
      const T = window.PG_FEET = window.PG_FEET || { got: 0, near: 0, toe: 0, one: 0, out: 0 };
      if (got) T.got++;
      if (got && carry < 0) T.near++;
      if (ps.toe) T.toe++;
      if (oob === 'Only one foot in') T.one++;
      if (oob === 'Caught out of bounds') T.out++;
    }
    return oob;
  }

  /* caught: his ball now, the stat lines, the defense turns to chase */
  function madeCatch(r, cp, off, pm, my, me) {
    ps.cp = cp;  // how likely the catch was: the card after an improbable one says so
    ps.cy = r.y;  // where he caught it (yards after the catch are counted from here)
    ps.carrier = r;
    ps.caught = true;
    if (ps.passer && ps.passer === G.me) {
      if (ps.press < 2) abilityOn(ps.passer, 'Quick Release');  // out before the rush got there
      else if (ps.thrOpen < 2) abilityOn(ps.passer, 'Pinpoint');  // into a tight window: a man within two yards
    }
    G.stats[off].comp++;
    G.stats[off].att++;
    credit(ps.passer, 'att', 1);
    credit(ps.passer, 'comp', 1);
    credit(r, 'rec', 1);
    openField(0.05, 0.2, true);
    if (ps.rpo) for (const o of P) if (o.team !== off && o.eng && !o.eng.isOL) {
      // an option pass is not a called screen: the receivers were blocking for a run, and the defense comes off those blocks to the ball
      release(o);
      o.immune = 1.5;
    }
    snd('catch', { x: r.x });
    if (ps.toe && !QUIET) toast('Toe tap · both feet in');
    if (pm) {
      my.att++;
      my.comp++;
    }
    if (me && r === me) my.rec++;
  }

  /* intercepted */
  function pickedOff(nd, pm, my, me) {
    unblock();
    ps.carrier = nd;
    ps.gotY = nd.y;  // where the defense gained it: the momentum rule (defDowned)
    ps.turnover = true;
    ps.open = true;
    toast('Intercepted!');
    snd('hit');
    vo('int', { pri: 2 });
    if (pm) {
      my.att++;
      my.pint++;
    }
    if (me && nd === me) my.int++;
  }

  /* incomplete: pass interference now and then, a breakup, and the reason it fell */
  function missedPass(a, r, nd, ndd, dr, off, pm, my, me) {
    /* pass interference: a defender on the receiver's back when a catchable ball falls incomplete */
    if (flagsOn() && nd && ndd < 2.2 && dr <= 2.2 && (a.y1 - ps.los) * G.dir > 1 && rnd() < 0.15) {
      dropBall(a);
      if (watched() && Math.random() < 0.3) {
        /* (3.29) now and then it is the receiver who pushed off: offensive pass interference, 10 yards from where the
           play started and the down again (half the distance near his own goal) */
        const room = off === 0 ? ps.los : 100 - ps.los, yd = Math.min(10, Math.max(1, Math.floor(room / 2)));
        return flagAfter('Offensive pass interference', off, ps.los - G.dir * yd, ps.bx, false, `${yd} yard${yd === 1 ? '' : 's'}, replay the down`);
      }
      const ez = off === 0 ? a.y1 >= 99 : a.y1 <= 1;
      return flagAfter('Pass interference', 1 - off, ez ? (off === 0 ? 99 : 1) : a.y1, a.x1, true, 'first down at the spot');
    }
    if (pm) my.att++;
    if (me && nd === me && ndd < 2.2) {
      my.pbu++;
      toast('Pass breakup!');
    }
    dropBall(a);
    /* say why: a hand in at the catch, a ball he could not get to (long or short of him, or off to the side), or a
       catchable ball on his hands that he did not hold */
    const ux = a.x1 - a.x0, uy = a.y1 - a.y0, along = ((a.x1 - r.x) * ux + (a.y1 - r.y) * uy) / (hyp(ux, uy) || 1);
    finish('inc', ndd < 2.2 ? 'Pass broken up' : dr > 1.2 ? (along > 0.8 ? 'Overthrown' : along < -0.8 ? 'Underthrown' : 'Off target') : 'Dropped');
  }

  function resolvePass() {
    const a = ps.air, r = a.target, off = ps.offTeam, my = G.my, me = QUIET ? null : G.me, pm = !!me && ps.passer === me;
    ps.air = null;
    if (!r) {
      if (pm) my.att++;
      dropBall(a);
      finish('inc', 'Thrown away');
      return;
    }
    if (a.lane && !a.lane.down && rnd() < 0.55) return laneBat(a, pm, my, me);
    const dr = hyp(r.x - a.x1, r.y - a.y1);
    const { nd, ndd } = nearestFree(off, a.x1, a.y1);
    const { cp, ip } = catchOdds(a, r, nd, ndd, dr, off);
    const got = rnd() < cp, oob = feetIn(got, r);
    if (got && !oob) madeCatch(r, cp, off, pm, my, me);
    else if (!got && nd && rnd() < ip) pickedOff(nd, pm, my, me);
    else if (oob) {
      // he had it, but not in bounds: an incomplete pass, and the clock stops
      ps.oob = oob;
      if (pm) my.att++;
      dropBall(a);
      finish('inc', oob);
    } else missedPass(a, r, nd, ndd, dr, off, pm, my, me);
  }

  function dropBall(a) {
    if (QUIET) return;
    ps.loose = { x: a.x1, y: a.y1, z: 1, vx: (a.x1 - a.x0) / a.T * 0.3 + rnd(-1, 1), vy: (a.y1 - a.y0) / a.T * 0.3 + rnd(-1, 1), vz: 2.2 };
  }

