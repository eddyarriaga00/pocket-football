/* PocketFootball: the staged test scenes. Not part of the game: a test page loads this file as a script
   (see tools/regress.js) and it adds its hooks to PG.r3d. It is built from the renderer's own parts, which
   PG.r3d.kit() hands over, so a staged tackle is posed by the same code a real one is. */
(function () {
  'use strict';
  const PG = window.PG, K = PG.r3d.kit();
  const { BUILD, CELEB_N, CHRX, CHRY, EL, ER, GEO, GEO_HI, HEADRY, HEELB, HIP, KL, KR, PART_DEFS, PELRX, PELRZ, PELY, PH, PSCALE, PW, SLX, SOLE, SRX, T, TG, TOE, applyPose, buildOf, celebrate, clamp, dress, footballParts, lerp, makeFigure, partMat, passZ, poseCrew, poseFor, poseRef, setBuild, settle, shoot, sideStepOf, stepOf, studioOf, throwBody, NPOSE } = K;
  /* test hook: the helmet close up, from the front, three quarters, the side and behind (the near model) */
  function headStrip(team, cell) {
    if (!K.renderer) return null;
    const st = studioOf(), w = cell || 220, cv = document.createElement('canvas'), x = cv.getContext('2d'), h = new T.Vector3(), keep = { p: st.cam.position.clone(), r: st.f.root.rotation.y };
    dress(st, team || PG.TEAMS[0], true, 12);
    const angles = [Math.PI, Math.PI + 0.75, Math.PI * 1.5, 0];
    cv.width = w * angles.length;
    cv.height = Math.round(w * (st.ph || PH) / (st.pw || PW));
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    angles.forEach((a, i) => {
      st.f.root.rotation.y = a;
      st.f.root.updateMatrixWorld(true);
      st.f.head.getWorldPosition(h);
      st.cam.position.set(h.x, h.y + 0.05, h.z + 1.45);
      st.cam.lookAt(h.x, h.y - 0.02, h.z);
      shoot(st, x, i * w, 0, w);
    });
    st.cam.position.copy(keep.p);
    st.cam.lookAt(0, 0.98, 0);
    st.f.root.rotation.y = keep.r;
    return cv.toDataURL('image/png');
  }

  /* test hook: the whole figure, large, from in front, three quarters, the side and behind. { far: true } draws the
     gameplay model instead of the close one; { team, home, num, look } dress him. */
  function modelStrip(opts) {
    if (!K.renderer) return null;
    const o = opts || {}, st = studioOf(), w = o.cell || 420, h = Math.round(w * PH / PW), cv = document.createElement('canvas'), x = cv.getContext('2d'), keep = { r: st.f.root.rotation.y, rt: st.rt, buf: st.buf };
    dress(st, o.team || PG.TEAMS[0], o.home !== false, o.num || 12, o.look);
    for (const name in st.meshes) for (const m of st.meshes[name]) m.geometry = (o.far ? GEO[name] : GEO_HI[name] || GEO[name]);
    st.rt = new T.WebGLRenderTarget(w, h, { samples: 4 });
    st.rt.texture.colorSpace = T.SRGBColorSpace;
    st.buf = new Uint8Array(w * h * 4);
    st.pw = w;
    st.ph = h;
    const angles = o.angles || [Math.PI, Math.PI + 0.75, Math.PI * 1.5, 0];
    if (o.role) setBuild(st.f, buildOf(o.role));
    st.f.root.scale.setScalar(1);
    st.cam.position.set(o.x || 0, o.y === undefined ? 1.05 : o.y + 0.07, o.dist || 5.4);  // o.dist, o.y, o.x: a closer look at one part of him
    st.cam.lookAt(o.x || 0, o.y === undefined ? 0.98 : o.y, 0);
    const was = st.f.cur.slice();
    if (o.pose) {
      // o.pose: joint values over the studio's stand, by name: { GR: 1, WRF: -0.5 }
      for (const k in o.pose) st.f.cur[K[k] !== undefined ? K[k] : +k] = o.pose[k];  // or by number
      applyPose(st.f);
    }
    cv.width = w * angles.length;
    cv.height = h;
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    angles.forEach((a, i) => {
      st.f.root.rotation.y = a;
      shoot(st, x, i * w, 0, w);
    });
    st.f.cur.set(was);
    applyPose(st.f);
    st.rt.dispose();
    Object.assign(st, { rt: keep.rt, buf: keep.buf, pw: 0, ph: 0 });
    st.f.root.rotation.y = keep.r;
    setBuild(st.f, BUILD.qb);
    st.f.root.scale.setScalar(1);
    st.cam.position.set(0, 1.05, 5.4);
    st.cam.lookAt(0, 0.98, 0);
    for (const name in st.meshes) for (const m of st.meshes[name]) m.geometry = GEO_HI[name] || GEO[name];
    return cv.toDataURL('image/png');
  }

  /* test hook: the quarterback through the throw (TK), one view a moment from x0 to x1 (0 to 3), seen from angle a
     (0: from in front, pi/2: from his left) */
  function throwStrip(x0, x1, n, a, cell) {
    if (!K.renderer) return null;
    const st = studioOf(), w = cell || 220, cv = document.createElement('canvas'), x = cv.getContext('2d'), keep = st.f.root.rotation.y;
    dress(st, PG.TEAMS[0], true, 12, null);
    cv.width = w * n;
    cv.height = Math.round(w * PH / PW);
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    st.f.root.rotation.y = a || 0;
    for (let k = 0; k < n; k++) {
      const c = st.f.cur, rp = st.f.root.position, px = rp.x, pz = rp.z;
      c.fill(0);
      const psi = throwBody(st.f, c, x0 + (x1 - x0) * k / Math.max(1, n - 1), true), ang = a || 0, off = K.TH_OFF * st.f.root.scale.y;
      c[HEADRY] = clamp(psi - c[CHRY], -1.3, 1.3);
      applyPose(st.f);
      st.f.root.rotation.y = ang - psi;
      st.f.root.updateMatrixWorld(true);
      /* the throwing hand as the game sets it (poseHands): closed round the ball with the wrist laid back until the
         release, then snapped through and open; `hand` in window.STRIP_HAND overrides it for tuning */
      const xx = x0 + (x1 - x0) * k / Math.max(1, n - 1), H = window.STRIP_HAND;
      c[K.GR] = H ? H[0] : xx < 2 ? 0.6 : -0.55;
      c[K.WRF] = H ? H[1] : xx < 2 ? -0.5 : 0.8;
      c[K.WRY] = H && H[2] !== undefined ? H[2] : xx < 2 ? K.aimPalm(st.f, 1, -Math.sin(ang) * 0.8, 0.6, -Math.cos(ang) * 0.8) : 0;
      applyPose(st.f);
      st.ballGone = xx >= 2;
      rp.x = px - Math.sin(ang) * off;
      rp.z = pz - Math.cos(ang) * off;
      if (!st.ball) {
        st.ball = new T.Group();
        st.ball.add(...K.footballParts());
        st.ball.scale.setScalar(1.45 / PSCALE);
        st.sc.add(st.ball);
      }
      st.ball.visible = !st.ballGone;
      st.f.root.updateMatrixWorld(true);
      const dir = new T.Vector3(-Math.sin(ang), 0.2, -Math.cos(ang)).normalize(), bp = new T.Vector3();
      K.gripBall(st.f, dir, bp, 1.45 / PSCALE);  // the game's own rule for the ball in his hand
      st.ball.position.copy(bp);
      st.ball.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), dir);
      shoot(st, x, k * w, 0, w);
      rp.x = px;
      rp.z = pz;
    }
    if (st.ball) st.ball.visible = false;
    st.f.root.rotation.y = keep;
    return cv.toDataURL('image/png');
  }

  /* ---------- test hooks for the stride ----------
     Nobody can watch the game move from a test, so the run is checked two ways: gait() measures the feet of a figure
     running at a steady speed, and strip() draws that run as a row of side views, one stride from left to right. */
  const runner = (speed, how) => {
    /* a player and a play that take poseFor down the "on the move" branch: running forward, or covering (facing a
       quarterback far behind him, or far to one side) so that the same speed is a backpedal or a shuffle */
    const p = { x: 26, y: 30, vx: 0, vy: speed, role: 'WR', team: how ? 1 : 0, asg: 'zone' }, far = { back: [26, -4000], side: [-4000, 30], diag: [-4000, 4030], backdiag: [-4000, -3970] }[how];
    const ps = { carrier: null, air: null, mode: 'pass', offTeam: 0, runner: null, los: 20, qb: far ? { x: far[0], y: far[1] } : null };
    return { p, s: { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null } };
  };
  let testFig = null;
  const FACING = { back: Math.PI, side: Math.PI / 2, diag: Math.PI / 4, backdiag: Math.PI * 0.75 };  // the heading each of those settles at

  function gaitTest(speed, opts) {
    const o = opts || {}, f = testFig || (testFig = makeFigure()), dt = 1 / (o.fps || 120), { p, s } = runner(speed, o.how), v = new T.Vector3(), cm = 91.44;
    setBuild(f, BUILD[o.build || 'slim']);
    f.snap = true;
    f.ph = 0;
    f.heading = FACING[o.how] || 0;
    f.gaitT = 0;
    const feet = [{ j: f.ankL, down: 0, n: 0, slips: [], at: null, hat: null, knee: 0 }, { j: f.ankR, down: 0, n: 0, slips: [], at: null, hat: null, knee: 0 }];
    let low = 9, high = 0, hipLo = 9, hipHi = 0;
    for (let t = 0; t < (o.seconds || 3); t += dt) {
      p.y += p.vy * dt;
      if (o.who === 'ref') poseRef(f, p, null, p.x, p.y + 30, dt);  // an official jogging up the field
      else if (o.who === 'crew') {
        poseCrew(f, speed, dt);
        f.root.position.set(p.x, 0, -p.y);
        f.root.rotation.y = f.heading;
      } else poseFor(f, p, s, dt);
      f.root.updateMatrixWorld(true);
      if (t < 0.7) continue;  // let the pose settle first
      hipLo = Math.min(hipLo, f.cur[PELY]);
      hipHi = Math.max(hipHi, f.cur[PELY]);
      feet.forEach((ft, k) => {
        const toe = ft.j.localToWorld(v.set(0, -SOLE, -TOE)), by = toe.y, bz = -toe.z, bx = toe.x;  // the toe,
        const heel = ft.j.localToWorld(v.set(0, -SOLE, HEELB)), hy = heel.y, hz = -heel.z, hx = heel.x, lowest = Math.min(by, hy);  // and the heel
        low = Math.min(low, lowest);
        high = Math.max(high, by);
        ft.n++;
        if (lowest < 0.006) {
          ft.down++;
          ft.knee = Math.max(ft.knee, -f.cur[k ? KR : KL]);
        }
        /* each end of the shoe is followed while it is itself within half a centimetre of the turf (a walker lands on
           the heel with the toe in the air, and leaves from the toe with the heel up): how far it moved while down */
        for (const [key, py, pz, px] of [['at', by, bz, bx], ['hat', hy, hz, hx]]) {
          if (py < 0.006) {
            const a = ft[key] || (ft[key] = [pz, pz, px, px]);
            a[0] = Math.min(a[0], pz);
            a[1] = Math.max(a[1], pz);
            a[2] = Math.min(a[2], px);
            a[3] = Math.max(a[3], px);
          } else if (ft[key]) {
            ft.slips.push(Math.hypot(ft[key][1] - ft[key][0], ft[key][3] - ft[key][2]));
            ft[key] = null;
          }
        }
      });
    }
    const slips = feet[0].slips.concat(feet[1].slips), r1 = x => Math.round(x * 10) / 10;
    return { speed, steps: slips.length, slideCm: r1(Math.max(0, ...slips) * cm), slideAvgCm: r1(slips.reduce((a, b) => a + b, 0) / Math.max(1, slips.length) * cm), sinksCm: r1(Math.max(0, -low) * cm), liftCm: r1(high * cm),
      onGround: Math.round(feet[0].down / feet[0].n * 100) + '%', kneeDeg: Math.round(Math.max(feet[0].knee, feet[1].knee) * 180 / Math.PI), hips: [r1(hipLo * 100) / 100, r1(hipHi * 100) / 100] };
  }

  function strip(speed, frames, opts) {
    if (!K.renderer) return null;
    const o = opts || {}, n = frames || 8, st = studioOf(), f = st.f, { p, s } = runner(speed, o.how), cell = o.cell || 150, cv = document.createElement('canvas'), dt = 1 / 240;
    const keep = { cur: f.cur.slice(), rot: f.root.rotation.y, pos: f.root.position.clone() };
    cv.width = cell * n;
    cv.height = Math.round(cell * PH / PW);
    const x = cv.getContext('2d');
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(st, (PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }])[o.team || 0], true, 12);
    st.floor.visible = true;
    f.snap = true;
    f.ph = 0;
    f.heading = FACING[o.how] || 0;
    f.gaitT = 0;
    const lat = o.how === 'side' ? 1 : /diag/.test(o.how || '') ? 0.7 : 0, T2 = speed > 0.01 ? 2 * lerp(stepOf(speed), sideStepOf(speed), lat) / speed : 1, steps = Math.round(T2 / n / dt);  // one cycle of two steps
    const sim = k => {
      for (let i = 0; i < k; i++) {
        f.root.scale.setScalar(PSCALE);  // the stride is worked out at the size he has on the field
        p.y += p.vy * dt;
        poseFor(f, p, s, dt);
      }
    };
    sim(Math.round(0.8 / dt));
    for (let i = 0; i < n; i++) {
      sim(steps);
      f.root.scale.setScalar(1);
      f.root.position.set(0, 0, 0);
      f.root.rotation.y = o.view === 'front' ? Math.PI : o.view === 'back' ? 0 : o.how === 'back' ? Math.PI / 2 : -Math.PI / 2;  // from the side, running left to right; or from in front
      shoot(st, x, i * cell, 0, cell);
    }
    st.floor.visible = false;
    f.cur.set(keep.cur);
    applyPose(f);
    f.root.scale.setScalar(1);
    f.root.rotation.y = keep.rot;
    f.root.position.copy(keep.pos);
    return cv.toDataURL('image/png');
  }

  /* ---------- test hooks for the tackle ----------
     A staged tackle: a runner going up the field at six yards a second is met by a tackler coming from `angle`
     (0 head on, 1.57 from the runner's right, 3.14 from behind), and from the hit on the two are moved exactly as
     the engine moves them. tackleTest() measures where they end up; tackleStrip() draws the fall as a row of frames. */
  /* gang: more defenders who are on the play when he goes down ([{ f: a figure, angle: where he comes from }]): they
     arrive a yard and a half from the runner as he is hit, and join the tackle (the pile) */
  function tackleRun(angle, fa, fb, until, each, gang) {
    const ux = Math.sin(angle), uy = Math.cos(angle), so = Math.abs(angle) > 2 ? 8 : 5, dt = 1 / 120;
    const c = { x: 26, y: 30, vx: 0, vy: 6, role: 'RB', team: 0 }, o = { x: 26, y: 30, vx: -ux * so, vy: -uy * so, role: 'MLB', team: 1, asg: 'rush' };
    const more = (gang || []).map((g, k) => ({ f: g.f, ux: Math.sin(g.angle), uy: Math.cos(g.angle), p: { x: 26, y: 30, vx: -Math.sin(g.angle) * 7, vy: -Math.cos(g.angle) * 7, role: k ? 'SS' : 'OLB1', team: 1, asg: 'rush' } }));
    const ps = { carrier: c, air: null, mode: 'run', offTeam: 0, runner: c, los: 10, qb: null, tackler: null, after: 0, handoff: true, t: 3, recs: [] };
    const s = { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1, P: [c, o, ...more.map(m => m.p)], figOf: q => (q === c ? fa : q === o ? fb : (more.find(m => m.p === q) || {}).f) };
    for (const m of more) {
      m.f.snap = true;
      m.f.fall = 0;
      m.f.gaitT = 0;
      m.f.ph = 0;
      m.f.heading = Math.atan2(-m.p.vx, m.p.vy);
    }
    for (const f of [fa, fb]) {
      f.snap = true;
      f.fall = 0;
      f.gaitT = 0;
      f.ph = 0;
    }
    fa.heading = 0;
    fb.heading = Math.atan2(-o.vx, o.vy);
    for (let t = -0.6; t <= until; t += dt) {
      if (t < 0) {
        c.y = 30 + c.vy * t;
        o.x = 26 + ux + o.vx * t;
        o.y = 30 + uy + o.vy * t;
        for (const m of more) {
          m.p.x = 26 + m.ux * 1.5 + m.p.vx * t;
          m.p.y = 30 + m.uy * 1.5 + m.p.vy * t;
        }
      } else {
        if (!c.down) {
          for (const m of more) m.p.vx = m.p.vy = 0;  // the whistle: the engine stops everyone where he is
          c.slx = o.slx = o.vx * 0.45 + c.vx * 0.3;
          c.sly = o.sly = o.vy * 0.45 + c.vy * 0.3;
          c.sl = o.sl = 0.32;
          c.down = true;
          o.fell = 1;
          o.vx = o.vy = 0;
          ps.tackler = o;
          s.G.state = 'dead';
          s.live = false;
        }
        for (const q of [c, o]) if (q.sl > 0) {
          q.sl -= dt;
          q.x += q.slx * dt;
          q.y += q.sly * dt;
          q.slx *= Math.pow(0.02, dt);
          q.sly *= Math.pow(0.02, dt);
        }
        ps.after += dt;
      }
      poseFor(fa, c, s, dt);
      fa.root.updateMatrixWorld(true);  // as the game does when it writes a figure out: the next man is posed against where this one really is
      poseFor(fb, o, s, dt);
      fb.root.updateMatrixWorld(true);
      for (const m of more) {
        poseFor(m.f, m.p, s, dt);
        m.f.root.updateMatrixWorld(true);
      }
      if (each) each(t, c, o, s);
    }
    fa.root.updateMatrixWorld(true);
    fb.root.updateMatrixWorld(true);
    return { c, o };
  }

  /* the shortest distance between two segments, each given by its two ends */
  function segDist(p1, q1, p2, q2) {
    const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), b = d1.dot(d2), c = d1.dot(r), den = a * e - b * b;
    let u = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0, w = e > 1e-9 ? (b * u + f) / e : 0;
    if (w < 0) {
      w = 0;
      u = a > 1e-9 ? clamp(-c / a, 0, 1) : 0;
    } else if (w > 1) {
      w = 1;
      u = a > 1e-9 ? clamp((b - c) / a, 0, 1) : 0;
    }
    return d1.multiplyScalar(u).add(p1).distanceTo(d2.multiplyScalar(w).add(p2));
  }

  let testFig2 = null;

  function tackleTest(angle, opts) {
    const o = opts || {}, fa = testFig || (testFig = makeFigure()), fb = testFig2 || (testFig2 = makeFigure()), cm = 91.44, r1 = x => Math.round(x * cm * 10) / 10;
    setBuild(fa, BUILD.back);
    setBuild(fb, BUILD.big);
    tackleRun(angle || 0, fa, fb, o.at === undefined ? 0.5 : o.at);
    const at = (j, x, y, z) => j.localToWorld(new T.Vector3(x, y, z)), sc = fa.root.scale.y;
    /* the runner's centre lines: trunk, thighs, shins */
    const run = [[at(fa.pelvis, 0, 0, 0), at(fa.chest, 0, 0.5, 0), 0.18], [at(fa.hipL, 0, 0, 0), at(fa.kneeL, 0, 0, 0), 0.1], [at(fa.hipR, 0, 0, 0), at(fa.kneeR, 0, 0, 0), 0.1],
      [at(fa.kneeL, 0, 0, 0), at(fa.ankL, 0, 0, 0), 0.07], [at(fa.kneeR, 0, 0, 0), at(fa.ankR, 0, 0, 0), 0.07]];
    const hands = [at(fb.elL, 0, -0.3, 0), at(fb.elR, 0, -0.3, 0)].map(h => Math.min(...run.map(([a, b, rad]) => segDist(h, h, a, b) - rad * sc)));  // from the hand to the runner's surface
    const trunk = [at(fb.pelvis, 0, 0, 0), at(fb.chest, 0, 0.5, 0)];
    const through = Math.max(...run.map(([a, b, rad]) => (rad + 0.17) * sc - segDist(trunk[0], trunk[1], a, b)));  // how far the tackler's trunk is inside the runner
    const low = f => Math.min(at(f.head, 0, 0, 0).y - 0.17 * sc, at(f.elL, 0, -0.3, 0).y - 0.06 * sc, at(f.elR, 0, -0.3, 0).y - 0.06 * sc, at(f.elL, 0, 0, 0).y - 0.06 * sc, at(f.elR, 0, 0, 0).y - 0.06 * sc,
      at(f.shL, 0, 0, 0).y - 0.1 * sc, at(f.shR, 0, 0, 0).y - 0.1 * sc, at(f.kneeL, 0, 0, 0).y - 0.09 * sc, at(f.kneeR, 0, 0, 0).y - 0.09 * sc, at(f.ankL, 0, 0, 0).y - 0.06 * sc, at(f.ankR, 0, 0, 0).y - 0.06 * sc,
      at(f.pelvis, 0, 0, 0).y - 0.16 * sc, at(f.chest, 0, 0.4, 0).y - 0.18 * sc);
    return { handsToRunnerCm: hands.map(r1), trunkInsideRunnerCm: r1(Math.max(0, through)), underTurfCm: { runner: r1(Math.max(0, -low(fa))), tackler: r1(Math.max(0, -low(fb))) },
      apartCm: r1(Math.hypot(fa.root.position.x - fb.root.position.x, fa.root.position.z - fb.root.position.z)) };
  }

  /* a figure with real meshes on its joints, for the test arena (the game itself draws instanced parts) */
  function meshed(sc) {
    const f = makeFigure(), meshes = {};
    sc.add(f.root);
    for (const [name, joints, color] of PART_DEFS) {
      meshes[name] = joints.map(j => {
        const m = new T.Mesh(GEO_HI[name] || GEO[name], partMat(name));
        if (K.skinPlain) K.skinPlain(f, m, name, joints.indexOf(j));
        m.userData.color = color;
        f[j].add(m);
        return m;
      });
    }
    return { f, meshes };
  }

  let arena = null;

  function arenaOf() {
    if (!arena) {
      const sc = new T.Scene(), pw = 400, ph = 300, cam = new T.PerspectiveCamera(24, pw / ph, 0.5, 80), key1 = new T.DirectionalLight(0xffffff, 2.4);
      sc.add(new T.HemisphereLight(0xe6eeff, 0x2a3a4a, 2.6));
      key1.position.set(-3, 6, 5);
      sc.add(key1);
      const floor = new T.Mesh(new T.BoxGeometry(40, 0.02, 40).translate(0, -0.01, 0), new T.MeshLambertMaterial({ color: 0x2f6b3a }));
      sc.add(floor);
      const rt = new T.WebGLRenderTarget(pw, ph, { samples: 4 });
      rt.texture.colorSpace = T.SRGBColorSpace;
      arena = { sc, cam, rt, floor, pw, ph, buf: new Uint8Array(pw * ph * 4), a: meshed(sc), b: meshed(sc) };
    }
    return arena;
  }

  function tackleStrip(angle, opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), times = o.times || [-0.06, 0.05, 0.12, 0.2, 0.3, 0.5, 0.95, 1.5], cell = o.cell || 300, cv = document.createElement('canvas'), teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }];
    cv.width = cell * times.length;
    cv.height = Math.round(cell * ar.ph / ar.pw);
    const x = cv.getContext('2d');
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[0], true, 28);
    dress(ar.b, teams[1] || teams[0], false, 52);
    /* gang: [angle, angle] puts one or two more defenders on the play (see tackleRun) */
    const gang = (o.gang || []).slice(0, 2).map((angle2, k) => {
      const m = ar[k ? 'd' : 'c'] || (ar[k ? 'd' : 'c'] = meshed(ar.sc));
      dress(m, teams[1] || teams[0], false, k ? 31 : 56);
      setBuild(m.f, k ? BUILD.db : BUILD.big);
      return { f: m.f, angle: angle2 };
    });
    for (const k of ['c', 'd']) if (ar[k]) ar[k].f.root.visible = gang.some(g => g.f === ar[k].f);
    times.forEach((t, i) => {
      tackleRun(angle || 0, ar.a.f, ar.b.f, t, null, gang);
      const mx = (ar.a.f.root.position.x + ar.b.f.root.position.x) / 2, mz = (ar.a.f.root.position.z + ar.b.f.root.position.z) / 2;
      ar.floor.position.set(mx, 0, mz);
      if (o.view === 'top') ar.cam.position.set(mx + 0.01, 13, mz + 3.5);
      else if (o.view === 'front') ar.cam.position.set(mx + 4, 2.4, mz - 11);  // from up the field, looking back at the runner
      else ar.cam.position.set(mx + 12, 2.2, mz + 0.01);  // from the side: the runner goes right to left
      ar.cam.lookAt(mx, 1, mz);
      shoot(ar, x, i * cell, 0, cell);
    });
    return cv.toDataURL('image/png');
  }

  /* ---------- test hooks for the catch ----------
     A receiver running up the field at seven yards a second with a pass coming down to him: 'leap', a defender a step
     behind him at the catch point; 'stretch', the ball a yard and a half wide of his line and nobody near. catchTest()
     measures the jump and the reach at the moment of the catch; catchStrip() draws it from the side, frame by frame. */
  function catchRun(kind, fa, fb, until) {
    const dt = 1 / 120, FL = 1.1, wide = kind === 'stretch', v = new T.Vector3();  // FL: the ball's K.time in the air
    const rec = { x: 26, y: 30, vx: 0, vy: 7, role: 'WR', team: 0, rn: 'go' }, def = { x: 26.7, y: 29.2, vx: 0, vy: 7, role: 'CB1', team: 1, asg: 'man' };
    const land = { x: 26 + (wide ? 1.6 : 0), y: 40 + (wide ? 0.5 : 0) }, from = { x: 26, y: 18 };
    const ps = { carrier: null, air: null, mode: 'pass', offTeam: 0, runner: null, los: 20, qb: from, recs: [rec], thrown: true, t: 2, tackler: null };
    const s = { ps, P: wide ? [rec] : [rec, def], G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1 };
    for (const f of [fa, fb]) {
      f.snap = true;
      f.fall = 0;
      f.gaitT = 0;
      f.ph = 0;
      f.leap = 0;
      f.heading = 0;
    }
    const m = { hipRise: 0, footClear: 0, arms: 0, lean: 0 };
    for (let t = -FL; t <= until + 1e-9; t += dt) {
      rec.y = 40 + 7 * t;
      def.y = rec.y - 0.8;
      if (t < 0) {
        const u = (t + FL) / FL;
        ps.air = { x0: from.x, y0: from.y, x1: land.x, y1: land.y, t: t + FL, T: FL, h: 5, target: rec, x: lerp(from.x, land.x, u), y: lerp(from.y, land.y, u), z: 1.8 + 5 * 4 * u * (1 - u) * 0.6 };
      } else {
        ps.air = null;
        ps.carrier = rec;
        ps.caught = true;
      }
      poseFor(fa, rec, s, dt);
      if (!wide) poseFor(fb, def, s, dt);
      if (Math.abs(t) < dt / 2 || (t > -dt && t <= 0)) {
        // the moment of the catch
        fa.root.updateMatrixWorld(true);
        m.hipRise = fa.cur[PELY] - HIP;
        m.footClear = Math.min(fa.ankL.localToWorld(v.set(0, -SOLE, 0.06)).y, fa.ankR.localToWorld(v.set(0, -SOLE, 0.06)).y);
        m.arms = (fa.cur[SLX] + fa.cur[SRX]) / 2;
        m.lean = fa.cur[CHRX] + fa.cur[PELRX];
      }
    }
    fb.root.visible = !wide;
    return m;
  }

  function catchTest(kind) {
    const ar = arenaOf(), m = catchRun(kind || 'leap', ar.a.f, ar.b.f, 0.6), r = x => Math.round(x * 100) / 100;
    ar.b.f.root.visible = true;
    const settled = ar.a.f.cur[PELY] - HIP, ok = Object.values(ar.a.f.cur).every(Number.isFinite);
    return { kind: kind || 'leap', hipRiseAtCatch: r(m.hipRise), lowestFootAtCatchCm: Math.round(m.footClear * 91.44), armsDeg: Math.round(m.arms * 57.3), leanDeg: Math.round(m.lean * 57.3), hipAfterLanding: r(settled), finite: ok };
  }

  function catchStrip(kind, opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), times = o.times || [-0.36, -0.24, -0.12, -0.04, 0, 0.12, 0.24, 0.4], cell = o.cell || 260, cv = document.createElement('canvas'), teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }];
    cv.width = cell * times.length;
    cv.height = Math.round(cell * ar.ph / ar.pw);
    const x = cv.getContext('2d');
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[0], true, 81);
    dress(ar.b, teams[1] || teams[0], false, 24);
    times.forEach((t, i) => {
      catchRun(kind || 'leap', ar.a.f, ar.b.f, t);
      const mx = ar.a.f.root.position.x, mz = ar.a.f.root.position.z;
      ar.floor.position.set(mx, 0, mz);
      ar.cam.position.set(mx + 12, 2.4, mz + 0.01);  // from the side: he runs right to left
      ar.cam.lookAt(mx, 1.4, mz);
      shoot(ar, x, i * cell, 0, cell);
    });
    ar.b.f.root.visible = true;
    return cv.toDataURL('image/png');
  }

  /* ---------- test hooks for the defense ----------
     One defender (the second figure) and one man of the offense (the first), staged for each thing a defender does;
     the moment itself is at t = 0. defStrip(kind, opts) draws it as a row of frames.
       'tackle' 'hit' 'dive' 'strip'  a runner going up the field and a defender arriving at opts.angle (0: head on);
                                      opts.miss: he does not bring him down (opts.moved 'stiff' or 'truck' says how
                                      he was beaten)
       'close'                        the last yards before a tackle, with no tackle
       'shed' 'rush' 'hold'           a blocker and a rusher locked up: the rusher gets free at 0; a pass rush that
                                      goes on (opts.run: against a run block); 'hold' with a runner passing beside
       'swat' 'pick'                  a pass arriving at a receiver with the defender on him
       'bat'                          a rusher in front of a quarterback who is winding up
       'stance'                       before the snap (opts.role) */
  function defRun(kind, fa, fb, until, o) {
    o = o || {};
    const dt = 1 / 120, ang = o.angle === undefined ? (kind === 'strip' ? 2.2 : kind === 'dive' ? 1.2 : 0) : o.angle, ux = Math.sin(ang), uy = Math.cos(ang);
    const off = { x: 26, y: 30, vx: 0, vy: 0, role: 'RB', team: 0 }, def = { x: 26, y: 31, vx: 0, vy: 0, role: o.role || 'MLB', team: 1, asg: 'rush', stun: 0, dive: 0, hit: 0, strip: 0 };
    const ps = { carrier: null, air: null, mode: 'run', offTeam: 0, runner: null, los: 20, qb: null, tackler: null, after: 0, handoff: true, t: 3, recs: [] };
    const s = { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1, P: [off, def], figOf: q => (q === off ? fa : q === def ? fb : null) };
    const run = /^(tackle|hit|dive|strip|close)$/.test(kind), lock = /^(shed|rush|hold)$/.test(kind), pass = kind === 'swat' || kind === 'pick', FL = 1.1;
    const so = o.speed || (Math.abs(ang) > 2 ? 8 : 5.5), lead = run ? 0.9 : lock ? (kind === 'shed' ? 0.8 : 0) : pass ? FL : 0.9;
    const burst = kind === 'hit' ? 1.5 : kind === 'dive' ? 1.7 : 1, t0 = kind === 'hit' ? -0.24 : kind === 'dive' ? -0.3 : 0;  // a dive or a hit is a burst of speed over the last quarter of a second
    for (const f of [fa, fb]) {
      f.snap = true;
      f.fall = f.sx = f.sy = f.leap = 0;
      f.gaitT = 0;
      f.ph = 0;
      f.dove = false;
      f.heading = 0;
      for (const k of Object.keys(f)) if (/^d[A-Z]/.test(k)) delete f[k];  // the defense's own timers start clean
    }
    setBuild(fa, buildOf(lock ? 'LG' : pass ? 'WR' : kind === 'bat' ? 'QB' : 'RB'));
    setBuild(fb, buildOf(lock || kind === 'bat' ? 'DE1' : pass ? 'CB1' : def.role));
    if (run) {
      ps.carrier = ps.runner = off;
      off.vy = 6;
      def.vx = -ux * so;
      def.vy = -uy * so;
      fb.heading = Math.atan2(-def.vx, def.vy);
    } else if (lock) {
      off.role = 'LG';
      def.role = 'DE1';
      def.y = 30.85;
      off.block = def;
      def.eng = off;
      ps.mode = o.run ? 'run' : 'pass';
      ps.qb = { x: 26, y: 23, vx: 0, vy: 0, team: 0 };
      fb.heading = Math.PI;
      if (o.run || kind === 'hold') {
        ps.carrier = ps.runner = { x: 27.6, y: 24, vx: 0, vy: 6, team: 0, role: 'RB' };
        ps.mode = 'run';
        s.P.push(ps.carrier);
      }
    } else if (pass) {
      off.role = 'WR';
      def.role = 'CB1';
      def.asg = 'man';
      off.vy = def.vy = 7;
      ps.mode = 'pass';
      ps.thrown = true;
      ps.qb = { x: 26, y: 18 };
      ps.recs = [off];
    } else if (kind === 'bat') {
      off.role = 'QB';
      def.role = 'DE1';
      ps.mode = 'pass';
      ps.qb = ps.carrier = off;
      def.y = 36;
      fb.heading = Math.PI;
    } else if (kind === 'stance') {
      s.pre = true;
      s.live = false;
      s.G.state = 'pre';
      s.G.preT = 2;
      ps.mode = 'pass';
      ps.qb = off;
      def.asg = 'man';
      def.y = 35;
      fb.heading = Math.PI;
    }
    let done = false;
    const clock = K.time;
    for (let t = -lead; t <= until + 1e-9; t += dt) {
      if (lock || kind === 'stance') K.time = (o.at || 0) + t;  // a block's moves and a stance's sway go by the clock: the staged K.time stands in for it
      if (run) {
        if (t < 0 || kind === 'close') {
          off.y = 30 + off.vy * Math.min(t, 0);
          const far = kind === 'strip' ? Math.max(0, -0.5 - t) * (so - 6) : t > t0 ? so * burst * -t : so * burst * -t0 + so * (t0 - t), on = t > t0 && burst > 1;
          def.x = 26 + ux * (0.95 + Math.max(0, far));
          def.y = (kind === 'strip' ? off.y : 30) + uy * (0.95 + Math.max(0, far));
          def.vx = -ux * so * (on ? burst : 1);
          def.vy = -uy * so * (on ? burst : 1);
          if (kind === 'strip' && t > -0.5) {
            def.vx = 0;
            def.vy = 6;
          }
          if (kind === 'hit') def.dive = def.hit = on ? -t : 0;
          if (kind === 'dive') def.dive = on ? -t + 0.02 : 0;
          if (kind === 'strip') def.strip = t > -0.45 ? 0.05 - t : 0;
        } else {
          if (!done) {
            done = true;
            if (o.miss) {
              off.shrugN = 1;
              def.stun = kind === 'hit' ? 1.3 : o.moved ? 1.2 : kind === 'dive' ? 0.7 : 0.9;
              def.dive = def.hit = 0;
              if (o.moved) {
                def.vx = ux * 5;
                def.vy = uy * 5;
                if (o.moved === 'truck') def.flat = 1.2;
                off[o.moved] = 0.4;
              }
            } else {
              off.slx = def.slx = def.vx * 0.45 + off.vx * 0.3;
              off.sly = def.sly = def.vy * 0.45 + off.vy * 0.3;
              off.sl = def.sl = 0.32;
              off.down = true;
              def.fell = 1;
              def.vx = def.vy = 0;
              ps.tackler = def;
              s.G.state = 'dead';
              s.live = false;
            }
          }
          if (o.miss) {
            off.y += off.vy * dt;
            def.stun = Math.max(0, def.stun - dt);
            if (def.flat > 0) def.flat -= dt;
            if (off.stiff > 0) off.stiff -= dt;
            if (off.truck > 0) off.truck -= dt;
            const k = Math.pow(0.03, dt);
            def.x += def.vx * dt;
            def.y += def.vy * dt;
            def.vx *= k;
            def.vy *= k;
          } else {
            for (const q of [off, def]) if (q.sl > 0) {
              q.sl -= dt;
              q.x += q.slx * dt;
              q.y += q.sly * dt;
              q.slx *= Math.pow(0.02, dt);
              q.sly *= Math.pow(0.02, dt);
            }
            ps.after += dt;
            def.hit -= dt;
            def.dive -= dt;
            def.strip -= dt;
          }
        }
      } else if (lock) {
        if (ps.carrier) ps.carrier.y = 30.5 + 6 * (t - (kind === 'hold' ? 0.6 : 0.2));
        if (kind === 'shed' && t >= 0) {
          if (!done) {
            done = true;
            def.eng = null;
            off.block = null;
            def.immune = 1.3;
            off.beat = 1.6;
          }
          def.immune -= dt;
          off.beat -= dt;
          const v = Math.min(6, 2 + t * 14);
          def.vx = 0.45 * v;
          def.vy = -0.9 * v;
          def.x += def.vx * dt;
          def.y += def.vy * dt;
        }
      } else if (pass) {
        off.y = 40 + 7 * Math.min(t, 0) + (t > 0 ? 7 * t - 3.5 * Math.min(t, 1) * Math.min(t, 1) * (kind === 'swat' ? 1 : 0) : 0);
        def.y = off.y - (o.gap === undefined ? 0.8 : o.gap);
        def.x = 26 + (o.side === undefined ? 0.7 : o.side);
        if (t < 0) {
          const u = (t + FL) / FL;
          ps.air = { x0: 26, y0: 18, x1: 26, y1: 40, t: t + FL, T: FL, h: 5, target: off, x: 26, y: lerp(18, 40, u), z: 1.8 + 5 * 4 * u * (1 - u) * 0.6 };
        } else if (!done) {
          done = true;
          ps.air = null;
          if (kind === 'pick') {
            ps.carrier = def;
            ps.turnover = true;
            ps.open = true;
          } else {
            s.G.state = 'dead';
            s.live = false;
            s.G.last = 'Pass broken up';
          }
        }
        if (t >= 0 && kind === 'swat') {
          off.vy = def.vy = Math.max(0, 7 - t * 7);
          ps.after += dt;
        }
      } else if (kind === 'bat') {
        def.y = Math.max(32.4, 32.4 - 5 * (t + 0.3));
        def.vy = def.y > 32.4 ? -5 : 0;
        s.charge = t > -0.5 && t < 0 ? (t + 0.5) / 0.5 : -1;
        s.G.chg = null;
        if (t >= 0 && !done) {
          done = true;
          off.thrT = 0.6;
          ps.thrown = true;
        }
        if (off.thrT > 0) off.thrT -= dt;
      }
      poseFor(fa, off, s, dt);
      fa.root.updateMatrixWorld(true);
      poseFor(fb, def, s, dt);
      fb.root.updateMatrixWorld(true);
    }
    K.time = clock;
    return { off, def, s };
  }

  function defStrip(kind, opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), cols = o.cols || 4, times = o.times || [-0.3, -0.18, -0.08, 0, 0.1, 0.22, 0.4, 0.7], cell = o.cell || 400, cv = document.createElement('canvas'), teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }];
    const ch = Math.round(cell * ar.ph / ar.pw);
    cv.width = cell * Math.min(cols, times.length);
    cv.height = ch * Math.ceil(times.length / cols);
    const x = cv.getContext('2d');
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[0], true, 28);
    dress(ar.b, teams[1] || teams[0], false, 52);
    for (const k of ['c', 'd']) if (ar[k]) ar[k].f.root.visible = false;
    if (!ar.ball) {
      ar.ball = new T.Group();
      ar.ball.add(...footballParts());
      ar.ball.scale.setScalar(1.45);
      ar.sc.add(ar.ball);
    }
    times.forEach((t, i) => {
      const r = defRun(kind, ar.a.f, ar.b.f, t, o), a = r.s.ps.air, who = o.on === 'off' ? ar.a.f : o.on === 'both' ? null : ar.b.f;
      const mx = who ? who.root.position.x : (ar.a.f.root.position.x + ar.b.f.root.position.x) / 2, mz = who ? who.root.position.z : (ar.a.f.root.position.z + ar.b.f.root.position.z) / 2;
      ar.ball.visible = !!a;
      if (a) ar.ball.position.set(a.x, passZ(a), -a.y);
      ar.floor.position.set(mx, 0, mz);
      const R = o.r || 12;
      if (o.view === 'top') ar.cam.position.set(mx + 0.01, R + 1, mz + 3.5);
      else if (o.view === 'front') ar.cam.position.set(mx + 2, 2.4, mz - R);
      else if (o.view === 'back') ar.cam.position.set(mx + 2, 2.4, mz + R);
      else if (o.view === 'threeq') ar.cam.position.set(mx + R * 0.7, 3.2, mz + R * 0.7);
      else ar.cam.position.set(mx + (o.flip ? -R : R), 2.2, mz + 0.01);
      ar.cam.lookAt(mx, o.look || 1.1, mz);
      shoot(ar, x, (i % cols) * cell, Math.floor(i / cols) * ch, cell);
      x.fillStyle = '#9fb3c8';
      x.font = '14px sans-serif';
      x.fillText(t.toFixed(2), (i % cols) * cell + 8, Math.floor(i / cols) * ch + 18);
    });
    ar.ball.visible = false;
    return cv.toDataURL('image/png');
  }

  /* test hook: the football close up, from the side, from above (the laces), three quarters and end on */
  function ballStrip(cell) {
    if (!K.renderer) return null;
    const ar = arenaOf(), w = cell || 400, cv = document.createElement('canvas'), x = cv.getContext('2d'), h = Math.round(w * ar.ph / ar.pw);
    if (!ar.ball) {
      ar.ball = new T.Group();
      ar.ball.add(...footballParts());
      ar.ball.scale.setScalar(1.45);
      ar.sc.add(ar.ball);
    }
    cv.width = w * 2;
    cv.height = h * 2;
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    const shown = ['a', 'b', 'c', 'd'].filter(k => ar[k]).map(k => [ar[k].f.root, ar[k].f.root.visible]);
    for (const [r] of shown) r.visible = false;
    ar.ball.visible = true;
    ar.ball.position.set(0, 1, 0);
    ar.ball.rotation.set(0, 0, 0);
    ar.floor.position.set(0, 0, 0);
    [[2.2, 1.15, 0.01], [0.3, 3.1, 0.6], [1.5, 1.9, 1.5], [0.25, 1.3, 2.1]].forEach((c, i) => {
      ar.cam.position.set(c[0], c[1], c[2]);
      ar.cam.lookAt(0, 1, 0);
      shoot(ar, x, (i % 2) * w, Math.floor(i / 2) * h, w);
    });
    for (const [r, v] of shown) r.visible = v;
    ar.ball.visible = false;
    return cv.toDataURL('image/png');
  }

  /* ---------- test hooks for eyes, blocks and the men beside a tackle ----------
     eyesTest(): a defender running up the field with the ball carrier at each of a set of angles round him; how far
     the helmet ends up from pointing at the carrier. blockTest(): a guard and a tackle locked up at a given distance;
     how far each hand is from the other man's trunk (0 is on him, less is in him). besideTest(): a staged tackle
     with another defender a yard or two off at an angle; whether he ends up standing in the two men on the ground. */
  const helmetYaw = f => {
    f.root.updateMatrixWorld(true);
    const a = f.head.localToWorld(new T.Vector3(0, 0, 0)), b = f.head.localToWorld(new T.Vector3(0, 0, -1));
    return Math.atan2(-(b.x - a.x), -(b.z - a.z));  // as a heading: 0 up the field
  };

  function eyesTest(opts) {
    const o = opts || {}, f = testFig || (testFig = makeFigure()), out = {};
    setBuild(f, BUILD.db);
    for (const deg of o.angles || [0, 30, 60, 90, 120, 150, 180, -45, -100]) {
      const an = deg * Math.PI / 180, c = { x: 26 - Math.sin(an) * 12, y: 30 + Math.cos(an) * 12, vx: 0, vy: 0, team: 0 };
      const p = { x: 26, y: 30, vx: 0, vy: o.speed === undefined ? 5 : o.speed, role: 'MLB', team: 1, asg: 'rush' };
      const ps = { carrier: c, air: null, mode: 'run', offTeam: 0, runner: c, los: 20, qb: null, t: 3, recs: [] };
      if (o.ball) {
        ps.carrier = null;
        ps.air = { x: c.x, y: c.y, z: o.ball, kick: true, t: 1, T: 3 };
      }
      const s = { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1 };
      f.snap = true;
      f.heading = 0;
      f.look = f.tip = 0;
      for (let i = 0; i < 120; i++) poseFor(f, p, s, 1 / 120);
      let off = helmetYaw(f) - an;
      off = Math.atan2(Math.sin(off), Math.cos(off));
      out[deg] = { helmetOffDeg: Math.round(off * 1800 / Math.PI) / 10, neckDeg: Math.round(f.cur[HEADRY] * 1800 / Math.PI) / 10, tipDeg: Math.round(f.tip * 1800 / Math.PI) / 10 };
    }
    return out;
  }

  let testFig3 = null;
  const handGaps = (f, of) => {
    /* each hand's distance from the other man's trunk, in centimetres: the palm's centre from the surface */
    f.root.updateMatrixWorld(true);
    of.root.updateMatrixWorld(true);
    const a = of.pelvis.localToWorld(new T.Vector3(0, 0, 0)), b = of.chest.localToWorld(new T.Vector3(0, 0.62, 0)), osc = of.root.scale.y;
    return [f.elL, f.elR].map(el => {
      const h = el.localToWorld(new T.Vector3(0, -0.3, 0));
      return Math.round((segDist(h, h, a, b) - 0.18 * of.bodyS.z * osc) * 91.44 * 10) / 10;
    });
  };

  function blockRun(dist, fa, fb, secs, turn) {
    const b = { x: 26, y: 30, vx: 0, vy: 0, role: 'LG', team: 0 }, d = { x: 26 + Math.sin(turn || 0) * dist, y: 30 + Math.cos(turn || 0) * dist, vx: 0, vy: 0, role: 'DT1', team: 1, asg: 'rush' };
    b.block = d;
    d.eng = b;
    const ps = { carrier: null, air: null, mode: 'pass', offTeam: 0, runner: null, los: 30, qb: null, t: 2, recs: [] };
    const s = { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1, figOf: q => (q === b ? fa : fb) };
    setBuild(fa, buildOf(b.role));
    setBuild(fb, buildOf(d.role));
    for (const f of [fa, fb]) {
      f.snap = true;
      f.fall = f.sx = f.sy = 0;
    }
    fa.heading = turn || 0;
    fb.heading = (turn || 0) + Math.PI;
    for (let t = 0; t < secs; t += 1 / 120) {
      poseFor(fa, b, s, 1 / 120);
      fa.root.updateMatrixWorld(true);
      poseFor(fb, d, s, 1 / 120);
      fb.root.updateMatrixWorld(true);
    }
  }

  function blockTest(dist, opts) {
    const o = opts || {}, fa = testFig || (testFig = makeFigure()), fb = testFig2 || (testFig2 = makeFigure());
    blockRun(dist === undefined ? 1 : dist, fa, fb, o.secs || 0.6, o.turn);
    const at = (j, y) => j.localToWorld(new T.Vector3(0, y, 0)), cm = v => Math.round(v * 91.44 * 10) / 10;
    return { blockerHandsCm: handGaps(fa, fb), defenderHandsCm: handGaps(fb, fa), elbowsDeg: [fa.cur[EL], fa.cur[ER], fb.cur[EL], fb.cur[ER]].map(v => Math.round(v * 180 / Math.PI)),
      drawnApartCm: cm(Math.hypot(fa.root.position.x - fb.root.position.x, fa.root.position.z - fb.root.position.z)),
      chestsApartCm: cm(segDist(at(fa.pelvis, 0), at(fa.chest, 0.5), at(fb.pelvis, 0), at(fb.chest, 0.5)) - 0.18 * (fa.bodyS.z * fa.root.scale.y + fb.bodyS.z * fb.root.scale.y)),
      helmetsApartCm: cm(at(fa.head, 0.1).distanceTo(at(fb.head, 0.1)) - 0.17 * (fa.root.scale.y + fb.root.scale.y)) };
  }

  /* the staged tackle of tackleRun() with a third man: a defender `off` yards from the runner at `angle2` when he goes
     down, who coasts to a stop the way the engine has everyone do after the whistle */
  function thirdRun(angle, angle2, fa, fb, fc, until, off) {
    const sx = Math.sin(angle2), sy = Math.cos(angle2);
    let o2 = null, world = null;
    tackleRun(angle, fa, fb, until, (t, c, o, s) => {
      if (!o2) {
        o2 = { x: 0, y: 0, vx: -sx * 4, vy: -sy * 4, role: 'OLB1', team: 1, asg: 'rush' };
        fc.snap = true;
        fc.fall = fc.sx = fc.sy = 0;
        fc.heading = Math.atan2(-o2.vx, o2.vy);
        setBuild(fc, BUILD.big);
        world = { ps: s.ps, G: s.G, pre: false, live: true, dir: 1, celeb: null, charge: -1, P: [c, o, o2], figOf: q => (q === c ? fa : q === o ? fb : fc) };
      }
      if (t < 0) {
        o2.x = 26 + sx * (off || 1.7) + o2.vx * t;
        o2.y = 30 + sy * (off || 1.7) + o2.vy * t;
      } else {
        const k = Math.pow(0.03, 1 / 120);
        o2.x += o2.vx / 120;
        o2.y += o2.vy / 120;
        o2.vx *= k;
        o2.vy *= k;
      }
      world.live = s.live;
      poseFor(fc, o2, world, 1 / 120);
      fc.root.updateMatrixWorld(true);
    });
    return o2;
  }

  /* where a man who was beside the tackle ends up: how far any part of his trunk or legs is inside the runner or the
     tackler (trunks, legs, necks and helmets), and how far from the engine's spot he had to be drawn */
  function besideTest(angle, angle2, opts) {
    const o = opts || {}, fa = testFig || (testFig = makeFigure()), fb = testFig2 || (testFig2 = makeFigure()), fc = testFig3 || (testFig3 = makeFigure()), r1 = x => Math.round(x * 91.44 * 10) / 10;
    setBuild(fa, BUILD.back);
    setBuild(fb, BUILD.big);
    settle.debug = true;
    thirdRun(angle || 0, angle2 === undefined ? 1.8 : angle2, fa, fb, fc, o.at === undefined ? 0.9 : o.at, o.off);
    settle.debug = false;
    const at = (j, x, y, z) => j.localToWorld(new T.Vector3(x, y, z)), sc = fc.root.scale.y;
    for (const f of [fa, fb, fc]) f.root.updateMatrixWorld(true);
    const lines = f => [[at(f.pelvis, 0, 0, 0), at(f.chest, 0, 0.5, 0), 0.18], [at(f.hipL, 0, 0, 0), at(f.kneeL, 0, 0, 0), 0.1], [at(f.hipR, 0, 0, 0), at(f.kneeR, 0, 0, 0), 0.1], [at(f.kneeL, 0, 0, 0), at(f.ankL, 0, 0, 0), 0.07],
      [at(f.kneeR, 0, 0, 0), at(f.ankR, 0, 0, 0), 0.07], [at(f.chest, 0, 0.6, 0), at(f.head, 0, 0.12, 0), 0.15]];  // trunk, thighs, shins, and the neck and helmet
    const mine = lines(fc), inside = set => Math.max(0, ...mine.map(([a, b, r]) => Math.max(...set.map(([c, d, r2]) => (r + r2) * sc - segDist(a, b, c, d)))));
    const NAMES = ['trunk', 'left thigh', 'right thigh', 'left shin', 'right shin', 'helmet'], worst = set => {
      let w = 0, at2 = '';
      mine.forEach(([a, b, r], i) => set.forEach(([c, d, r2], j) => {
        const v = (r + r2) * sc - segDist(a, b, c, d);
        if (v > w) {
          w = v;
          at2 = NAMES[i] + ' in his ' + NAMES[j];
        }
      }));
      return at2;
    };
    const low = Math.min(...[fc.head, fc.pelvis, fc.kneeL, fc.kneeR, fc.elL, fc.elR].map(j => at(j, 0, 0, 0).y - 0.08 * sc));
    const yd = v => Math.round(v * 91.44);
    const geo = { myPelvis: yd(at(fc.pelvis, 0, 0, 0).y), myChest: yd(at(fc.chest, 0, 0.5, 0).y), hisChest: yd(at(fb.chest, 0, 0.5, 0).y), hisHead: yd(at(fb.head, 0, 0.12, 0).y), runnerChest: yd(at(fa.chest, 0, 0.5, 0).y),
      trunkToHelmetCm: yd(segDist(at(fc.pelvis, 0, 0, 0), at(fc.chest, 0, 0.5, 0), at(fb.chest, 0, 0.5, 0), at(fb.head, 0, 0.12, 0))), drawnAt: [+fc.root.position.x.toFixed(2), +(-fc.root.position.z).toFixed(2)],
      tacklerAt: [+fb.root.position.x.toFixed(2), +(-fb.root.position.z).toFixed(2)], runnerAt: [+fa.root.position.x.toFixed(2), +(-fa.root.position.z).toFixed(2)] };
    geo.solver = settle.dbg;
    geo.runner = { side: fa.fallSide, dir: fa.fallDir, pely: +fa.cur[PELY].toFixed(2), pelrz: +fa.cur[PELRZ].toFixed(2), lowest: [['head', fa.head], ['elbowL', fa.elL], ['elbowR', fa.elR], ['handL', fa.elL, -0.3], ['handR', fa.elR, -0.3], ['kneeL', fa.kneeL], ['kneeR', fa.kneeR], ['shL', fa.shL], ['shR', fa.shR]].map(([n, j, y]) => [n, yd(at(j, 0, y || 0, 0).y)]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x.join(' ')).join(', ') };
    return { geo, worstInTackler: worst(lines(fb)), worstInRunner: worst(lines(fa)), pose: { pely: +fc.cur[PELY].toFixed(2), pelrx: +fc.cur[PELRX].toFixed(2), fall: +fc.fall.toFixed(2), scale: +sc.toFixed(2), off: [+fc.ox.toFixed(2), +fc.oy.toFixed(2)], y: +fc.root.position.y.toFixed(2) }, piled: fc.fall > 0, insideRunnerCm: r1(inside(lines(fa))), insideTacklerCm: r1(inside(lines(fb))), movedCm: r1(Math.hypot(fc.sx, fc.sy)), hipsCm: r1(at(fc.pelvis, 0, 0, 0).y), underTurfCm: r1(Math.max(0, -low)) };
  }

  /* every pairing of a tackler from four sides and a bystander from twelve, at three distances: the worst of each number */
  function besideSweep(opts) {
    const worst = { insideRunnerCm: 0, insideTacklerCm: 0, movedCm: 0, underTurfCm: 0 };
    let n = 0, moved = 0, piled = 0;
    for (const off of [1.1, 1.7, 2.3]) for (const a of [0, 1.57, 3.14, -1.57]) for (let b = -3; b <= 3.1; b += 0.5) {
      const r = besideTest(a, b, Object.assign({ off }, opts));
      n++;
      if (r.movedCm > 0.5) moved++;
      if (r.piled) piled++;
      for (const k in worst) worst[k] = Math.max(worst[k], r[k]);
    }
    return Object.assign({ stagings: n, moved, piled }, worst);
  }

  /* a block drawn from the side, from above and from behind the blocker, at the engine's distance */
  function blockStrip(opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), cell = o.cell || 300, cv = document.createElement('canvas'), teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }], views = ['side', 'top', 'back', 'threeq'];
    cv.width = cell * views.length;
    cv.height = Math.round(cell * ar.ph / ar.pw);
    const x = cv.getContext('2d');
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[0], true, 66);
    dress(ar.b, teams[1] || teams[0], false, 94);
    blockRun(o.dist === undefined ? 0.8 : o.dist, ar.a.f, ar.b.f, o.secs || 0.6, 0);
    const mx = (ar.a.f.root.position.x + ar.b.f.root.position.x) / 2, mz = (ar.a.f.root.position.z + ar.b.f.root.position.z) / 2;
    ar.floor.position.set(mx, 0, mz);
    views.forEach((v, i) => {
      if (v === 'top') ar.cam.position.set(mx + 0.01, 12, mz + 2);
      else if (v === 'back') ar.cam.position.set(mx + 1.5, 3.2, mz + 10);
      else if (v === 'threeq') ar.cam.position.set(mx + 7, 3.5, mz + 7);
      else ar.cam.position.set(mx + 11, 2.2, mz + 0.01);
      ar.cam.lookAt(mx, 1.5, mz);
      shoot(ar, x, i * cell, 0, cell);
    });
    return cv.toDataURL('image/png');
  }

  /* a defender running up the field toward the camera with the ball carrier at each angle in turn: where the helmet points */
  function eyesStrip(opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), angles = o.angles || [0, 45, 90, 130, 180, -60], cell = o.cell || 240, cv = document.createElement('canvas'), teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }];
    cv.width = cell * angles.length;
    cv.height = Math.round(cell * ar.ph / ar.pw);
    const x = cv.getContext('2d'), f = ar.a.f;
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[1] || teams[0], false, 52);
    ar.b.f.root.position.set(0, -50, 0);  // the other figure out of the picture
    ar.b.f.root.updateMatrixWorld(true);
    setBuild(f, BUILD.big);
    angles.forEach((deg, i) => {
      const an = deg * Math.PI / 180, c = { x: 26 - Math.sin(an) * 12, y: 30 + Math.cos(an) * 12, vx: 0, vy: 0, team: 0 }, p = { x: 26, y: 30, vx: 0, vy: o.speed === undefined ? 5 : o.speed, role: 'MLB', team: 1, asg: 'rush' };
      const ps = { carrier: c, air: o.ball ? { x: c.x, y: c.y, z: o.ball, kick: true, t: 1, T: 3 } : null, mode: 'run', offTeam: 0, runner: c, los: 20, qb: null, t: 3, recs: [] };
      if (o.ball) ps.carrier = null;
      f.snap = true;
      f.heading = 0;
      f.look = f.tip = f.twist = 0;
      for (let k = 0; k < 150; k++) poseFor(f, p, { ps, G: { state: 'live' }, pre: false, live: true, dir: 1, celeb: null, charge: -1 }, 1 / 120);
      f.root.updateMatrixWorld(true);
      ar.floor.position.set(f.root.position.x, 0, f.root.position.z);
      ar.cam.position.set(f.root.position.x + 0.01, o.high ? 9 : 2.6, f.root.position.z - (o.high ? 4 : 9));  // from up the field, looking back at him: his left is on the right of the picture
      ar.cam.lookAt(f.root.position.x, 1.8, f.root.position.z);
      shoot(ar, x, i * cell, 0, cell);
    });
    return cv.toDataURL('image/png');
  }

  /* every celebration as a picture ({ only: n } for one of the scorer's): the scorer's eighteen, the teammates' five, the beaten side's two, each at `at` seconds */
  function celebStrip(opts) {
    if (!K.renderer) return null;
    const o = opts || {}, ar = arenaOf(), at = o.at === undefined ? 1.8 : o.at, cell = o.cell || 200, teams = PG.TEAMS || [{ c1: '#c0392b', c2: '#f1f1f1' }];
    const list = o.only !== undefined ? [[true, 0.5, o.only]] : [...Array.from({ length: CELEB_N }, (_, v) => v).map(v => [true, 0.5, v]), ...[0, 1, 2, 3, 4].map(v => [false, (v + 0.5) / 5]), ['lost', 0.3], ['lost', 0.8]];
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), f = ar.a.f, keep = { seed: f.seed, t: K.celebT };
    cv.width = cell * list.length;
    cv.height = Math.round(cell * ar.ph / ar.pw);
    x.fillStyle = '#0d1524';
    x.fillRect(0, 0, cv.width, cv.height);
    dress(ar.a, teams[0], true, 22);
    ar.b.f.root.position.set(0, -50, 0);
    ar.b.f.root.updateMatrixWorld(true);
    setBuild(f, BUILD.back);
    K.celebT = at;
    list.forEach(([who, u, style], i) => {
      f.seed = u * 6.2832;
      TG.fill(0);
      TG[PELY] = HIP;
      TG[EL] = TG[ER] = 0.25;
      TG[CHRX] = -0.05;
      if (who === 'lost') {
        const p = { x: 0, y: 0, vx: 0, vy: 0, team: 1 };
        f.snap = true;
        f.heading = 0;
        poseFor(f, p, { ps: { carrier: null, air: null, mode: 'run', offTeam: 0, recs: [] }, G: { state: 'dead' }, celeb: { team: 0, who: null }, pre: false, live: false, dir: 1, charge: -1 }, 1);
      } else {
        celebrate(f, who, TG, style ?? -1, 0);
        f.cur.set(TG);
        applyPose(f);
      }
      f.root.position.set(0, 0, 0);
      f.root.rotation.y = 0;
      f.root.updateMatrixWorld(true);
      ar.floor.position.set(0, 0, 0);
      ar.cam.position.set(2.2, 2.3, -10.5);  // from in front of him, a little to one side
      ar.cam.lookAt(0, 1.55, 0);
      shoot(ar, x, i * cell, 0, cell);
    });
    f.seed = keep.seed;
    K.celebT = keep.t;
    return cv.toDataURL('image/png');
  }


  Object.assign(PG.r3d, {
    celebStrip, headStrip, modelStrip, throwStrip, blockStrip, eyesStrip,
    eyes: eyesTest, block: blockTest, beside: besideTest, besideSweep,
    tackle: tackleTest, tackleStrip, defRun, defStrip, ballStrip, catchTest, catchStrip,
    gait: gaitTest, strip,
    /* every staged scene (see defRun, tackleRun, catchRun, blockRun) at several moments, as one number each: the
       motions a watched game may never reach */
    stageHash() {
      const ar = arenaOf(), fa = ar.a.f, fb = ar.b.f, out = {}, keep = K.time;
      const hf = h => {
        for (const f of [fa, fb]) {
          for (let i = 0; i < NPOSE; i++) h = (h * 31 + Math.round(f.cur[i] * 1e4)) | 0;
          h = (h * 31 + Math.round(f.root.position.x * 1e3) + Math.round(f.root.position.z * 1e3) * 7 + Math.round(f.heading * 1e3) * 11) | 0;
        }
        return h;
      };
      const each = (name, run, times) => {
        let h = 7;
        for (const t of times) {
          K.time = 0;
          fa.seed = 1.1;
          fb.seed = 4.4;
          run(t);
          h = hf(h);
        }
        out[name] = h;
      };
      const T5 = [-0.2, 0, 0.15, 0.4, 0.9];
      for (const [kind, o] of [['tackle', {}], ['tackle', { angle: 1.57 }], ['tackle', { angle: 3.14 }], ['tackle', { miss: 1 }], ['tackle', { miss: 1, moved: 'stiff' }], ['tackle', { miss: 1, moved: 'truck' }],
        ['hit', {}], ['hit', { miss: 1 }], ['dive', {}], ['dive', { miss: 1 }], ['strip', {}], ['close', {}], ['shed', {}], ['rush', { at: 1.2 }], ['rush', { at: 2.7, run: 1 }], ['hold', {}], ['swat', {}], ['pick', {}],
        ['bat', {}], ['stance', { role: 'DE1' }], ['stance', { role: 'CB1' }], ['stance', { role: 'MLB' }]]) each(kind + JSON.stringify(o), t => defRun(kind, fa, fb, t, o), T5);
      for (const a of [0, 1.2, 2.6, -1.8]) each('tackleRun' + a, t => tackleRun(a, fa, fb, t, null, []), [-0.06, 0.12, 0.3, 0.95, 1.6, 2.4]);
      for (const k of ['leap', 'stretch']) each('catch ' + k, t => catchRun(k, fa, fb, t), [-0.36, -0.12, 0, 0.12, 0.4]);
      for (const d of [0.6, 1]) each('block ' + d, t => blockRun(d, fa, fb, t, 0), [0.3, 0.6, 1.4]);
      K.time = keep;
      return out;
    },
  });
})();
