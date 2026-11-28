/* Regression fingerprints, for refactors: numbers that must come out the same before and after a change that is
   not meant to alter anything. Load after stage.js (the staged scenes:
   PG.r3d.stageHash and the strips), harness.js, audit.js and film.js, on a page opened with ?test.

     RG.pose(4000)   a watched, seeded exhibition: every figure's pose and place, every frame, as one number (h),
                     and the camera, ball and markers as another (sc)
                     (what the engine fingerprint, H.fingerprint, cannot see: the drawing of the players)
     await RG.ui()   the audit's walk through the menus with seeded dice: the markup of every screen, hashed;
                     returns { all, screens: [[label, hash]...] }
     RG.diff(a, b)   the screens whose hashes differ between two RG.ui() results

   Run each one twice on the old code first: a number that is not the same twice running is of no use (the time
   of day is in some screens, and those are left out by comparing two runs of the same code). */
window.RG = (() => {
  const q = s => document.querySelector(s), d = () => PG.dbg;
  const hash = t => {
    let h = 7;
    for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return h;
  };

  function dice(fn) {
    const real = Math.random;
    let s = 20261128;
    Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const done = () => {
      Math.random = real;
      d().seed(0);
    };
    try {
      const r = fn();
      if (r && r.then) return r.finally(done);
      done();
      return r;
    } catch (e) {
      done();
      throw e;
    }
  }

  function pose(steps) {
    const keep = { tod: PG.SET.tod, wx: PG.SET.wx, pen: PG.SET.pen, snd: PG.SET.snd };
    return dice(() => {
      Object.assign(PG.SET, { tod: 'day', wx: 'clear', pen: true, snd: false });
      PG.audio.deaf(true);
      d().seed(4242);
      window.H_WATCH = 1;
      PG.showMenu();
      PG.r3d.reseed();
      q('#mE').click();
      q('#go').click();
      let h = 7, n = 0, sc = 7;
      const marks = [];
      while (n++ < (steps || 4000) && d().G.state !== 'over' && d().G.state !== 'menu') {
        H.bot();
        d().step(1 / 60);
        d().render();
        h = (h * 31 + PG.r3d.poseHash(window.RG_N)) | 0;
        sc = (sc * 31 + PG.r3d.sceneHash()) | 0;
        if (n % 500 === 0) marks.push(h);
      }
      Object.assign(PG.SET, keep);
      PG.showMenu();
      return { h, sc, n, marks, score: d().G.score.join('-') };
    });
  }

  async function ui() {
    const screens = [];
    return dice(async() => {
      d().seed(99);
      A.tap = label => {
        const el = q('#screen') || document.body;
        screens.push([label, hash(el.innerHTML.replace(/\s+/g, ' '))]);
      };
      try {
        A.clear();
        await A.menus();
      } finally {
        A.tap = null;
      }
      return { all: hash(JSON.stringify(screens)), screens };
    });
  }

  /* a seeded career: two games as a quarterback, then everything the career holds, hashed part by part */
  async function career() {
    return dice(async() => {
      d().seed(31337);
      const r = await X.career('QB', 2), c = PG.career.data || {}, parts = {};
      for (const k of Object.keys(c).sort()) parts[k] = hash(JSON.stringify(c[k]) || '');
      return { out: r.out, bad: r.bad.length, parts };
    });
  }

  /* everything, on a freshly loaded page whose saves were wiped first (RG.wipe(), then reload): one object to keep */
  async function all(steps) {
    const p = pose(steps || 6000), fp = hash(H.fingerprint()), c = await career(), u = await ui();
    return { pose: p.h, scene: p.sc, marks: p.marks, fp, career: c, ui: u.screens };
  }

  function wipe() {
    for (const k of Object.keys(localStorage)) if (/^pg\./.test(k) && !/^pg\.fingerprint/.test(k)) localStorage.removeItem(k);
  }

  /* what differs between two RG.all() results (same code: what is not repeatable; old and new code: a regression) */
  function compare(a, b) {
    const out = [];
    if (a.pose !== b.pose) out.push('pose (first mark that differs: ' + a.marks.findIndex((m, i) => m !== b.marks[i]) + ')');
    if (a.scene !== undefined && b.scene !== undefined && a.scene !== b.scene) out.push('camera, ball and markers');
    if (a.fp !== b.fp) out.push('engine fingerprint');
    if (JSON.stringify(a.career.out) !== JSON.stringify(b.career.out)) out.push('career scores ' + a.career.out + ' / ' + b.career.out);
    for (const k of Object.keys(a.career.parts)) if (a.career.parts[k] !== b.career.parts[k]) out.push('career.' + k);
    const A2 = { screens: a.ui }, B2 = { screens: b.ui };
    for (const x of diff(A2, B2)) out.push('screen ' + x);
    return out;
  }

  const diff = (a, b) => {
    const out = [];
    for (let i = 0; i < Math.max(a.screens.length, b.screens.length); i++) {
      const x = a.screens[i], y = b.screens[i];
      if (!x || !y || x[0] !== y[0] || x[1] !== y[1]) out.push((x ? x[0] : '-') + ' | ' + (y ? y[0] : '-'));
    }
    return out;
  };

  return { pose, ui, career, all, wipe, compare, diff, hash };
})();
