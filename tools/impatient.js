/* An impatient player, for the things a patient test never does: tapping through every cutscene, replay and intro
   the moment it starts (or halfway, or twice), turning fast forward on and off while a drive is watched, skipping a
   drive in the middle of a play, and mashing the snap button the whole game. Load after harness.js on a ?test page.

     IM.exh(how, games)         exhibitions            how: 'skip'   every scene, intro and replay tapped away at once,
     IM.career(pos, how, games) a new career                          fast forward on for every drive watched
                                                             'mash'   the snap button every few frames, whatever is up
                                                             'flip'   fast forward flipped and drives skipped at random
                                                             'watch'  nothing skipped: every scene and drive at 3x
   The game is stepped as its own loop steps it (three steps a frame while fast forward is on and a drive is being
   watched) and drawn every few frames. IM.bad lists what went wrong; IM.seen counts what was met. */
window.IM = (() => {
  const q = s => document.querySelector(s), d = () => PG.dbg;
  const bad = [], seen = {};
  const hit = k => (seen[k] = (seen[k] || 0) + 1);
  const key = (code, k) => {
    dispatchEvent(new KeyboardEvent('keydown', { code, key: k === undefined ? code : k, bubbles: true }));
    dispatchEvent(new KeyboardEvent('keyup', { code, key: k === undefined ? code : k, bubbles: true }));
  };
  const note = (what, G) => {
    const s = what + ' [' + G.state + ' q' + G.q + ' ' + Math.round(G.clock) + 's]';
    if (bad.length < 40 && !bad.includes(s)) bad.push(s);
  };

  function act(how) {
    const D = d(), G = D.G, r = Math.random();
    if (q('#scn')) {
      hit('scene up');
      if (how === 'skip' || (how === 'mash' && r < 0.3) || (how === 'flip' && r < 0.05)) {
        q('#scn').click();
        hit('scene skipped');
        if (r < 0.1 && q('#scn')) q('#scn').click();  // a double tap lands on whatever came next
        return;
      }
    }
    if (G.state === 'replay') {
      hit('replay up');
      if (how === 'skip' || (how !== 'watch' && r < 0.2)) {
        key('Space', ' ');
        hit('replay skipped');
        return;
      }
    }
    if (G.state === 'intro' && how !== 'watch' && (how === 'skip' || r < 0.2)) {
      key('Space', ' ');
      hit('intro skipped');
      return;
    }
    if (D.watching()) {
      hit('watching');
      if ((how === 'skip' || how === 'watch') && !PG.SET.wff) {
        key('KeyF', 'f');
        hit('fast forward on');
      } else if (how === 'flip' && r < 0.04) {
        key('KeyF', 'f');
        hit('fast forward flipped');
      } else if ((how === 'flip' && r > 0.985) || (how === 'mash' && r > 0.99)) {
        hit('drive skipped in ' + G.state);
        key('KeyK', 'k');
        return;
      }
    }
    if (how === 'mash' && r < 0.25 && !q('#screen .card') && !q('#screen .sheet') && !(D.lockLeft && D.lockLeft() > 0 && r > 0.0002)) key('Space', ' ');  // during the set count he mostly waits: now and then he goes early and is flagged
    H.bot();
  }

  function run(how, label) {
    const D = d(), going = () => !(D.G.state === 'menu' || q('#again') || q('#rc'));
    let n = 0, same = 0, sig = '', lastQ = 0, lastClock = 0;
    window.H_WATCH = how === 'skip' ? 0 : 1;  // the skipper lets the test player skip the other side's drives outright, as most players do
    while (going() && n++ < 1200000) {
      try {
        act(how);
        const steps = PG.SET.wff && D.watching() ? 3 : 1;
        for (let i = 0; i < steps; i++) if (i === 0 || (PG.SET.wff && D.watching())) D.step(0.0167);
        if (steps === 3) hit('frames at 3x');
        if (n % 3 === 0) D.render();
      } catch (e) {
        note('error: ' + String(e && e.stack || e).slice(0, 260), D.G);
        break;
      }
      const G = D.G, ps = D.ps;
      for (const [k, v] of [['los', G.los], ['clock', G.clock], ['togo', G.togo], ['score', G.score[0] + G.score[1]]]) if (!Number.isFinite(v)) note(k + ' = ' + v, G);
      if (G.clock < -0.5) note('clock below zero: ' + G.clock, G);
      if (G.q === lastQ && G.clock > lastClock + 0.5 && !G.ot && G.q <= 4) note('clock went up ' + lastClock.toFixed(1) + ' to ' + G.clock.toFixed(1), G);
      lastQ = G.q;
      lastClock = G.clock;
      if (G.state !== 'scene' && q('#scn')) note('a cutscene button left on screen', G);
      if (G.state !== 'replay' && !q('#rp').hidden) note('the replay badge left on screen', G);
      if (G.state === 'scene' && !G.scene) note('scene state with no scene', G);
      if ((G.state === 'live' || G.state === 'pre') && (!ps || !D.P.length)) note('a play with nobody on the field', G);
      if ((G.state === 'live' || G.state === 'pre') && q('#hud').hidden) note('the scoreboard hidden during a play', G);
      if (n % 30 === 0) for (const p of D.P || []) if (!Number.isFinite(p.x + p.y)) {
        note('a player off the map', G);
        break;
      }
      const s = [G.state, G.pad, G.q, G.clock.toFixed(1), G.score, ps && ps.t && ps.t.toFixed(1), G.scene && G.scene.t.toFixed(1), q('#screen').innerHTML.length, G.deadT && G.deadT.toFixed(1), G.rpI | 0, D.P.length && (D.P[0].x + D.P[0].y).toFixed(1)].join('|');
      if (s === sig) {
        if (++same > 2400) {
          note('stuck for 40 seconds: ' + s.slice(0, 90) + ' screen: ' + q('#screen').textContent.trim().slice(0, 60), G);
          break;
        }
      } else {
        same = 0;
        sig = s;
      }
    }
    if (going()) note(label + ': never ended', D.G);
    return D.G.score.join('-');
  }

  const after = () => {
    // from the result screen back to where the next game starts, tapping through whatever is shown
    if (q('#rc')) q('#rc').click();
    let k = 0;
    while (k++ < 12) {
      const b = q('#scn') || q('.ans') || q('#prgo') || q('#fdgo') || q('#awgo') || q('#rcn') || q('#chgo');
      if (!b) break;
      b.click();
    }
  };

  /* Leaving from the pause menu at awkward moments (in a cutscene, in a replay, in a drive watched at 3x, between
     plays), then a tap on whatever is left and a fresh game: nothing of the old game may be left on screen or run on. */
  function quitAt(when, start) {
    const D = d();
    start();
    const hitIt = {
      scene: () => D.G.state === 'scene',
      replay: () => D.G.state === 'replay',
      ff: () => D.watching() && D.G.state === 'live' && D.ps && D.ps.t > 0.4,
      dead: () => D.watching() && D.G.state === 'dead',
      pre: () => D.G.state === 'pre',
    }[when];
    window.H_WATCH = 1;
    let n = 0;
    while (!hitIt() && n++ < 400000) {
      if (D.G.state === 'menu' || q('#again') || q('#rc')) return when + ': the game ended first';
      if (when !== 'scene' && q('#scn')) q('#scn').click();
      if (D.watching() && !PG.SET.wff) key('KeyF', 'f');
      H.bot();
      for (let i = 0; i < (PG.SET.wff && D.watching() ? 3 : 1); i++) D.step(0.0167);
    }
    if (!hitIt()) return when + ': never reached';
    hit('quit in ' + when);
    key('Escape');
    if (!q('#pq')) return note('no pause menu in ' + when, D.G), when + ': no pause';
    for (let i = 0; i < 30; i++) D.step(0.0167);  // paused: nothing may move
    if (!hitIt() && when !== 'pre') note('the game moved on while paused in ' + when, D.G);
    q('#pq').click();
    q('#pq2').click();
    const G = D.G;
    if (D.G.paused) note('still paused after leaving in ' + when, G);
    if (q('#scn')) note('a cutscene button on the menu after leaving in ' + when, G);
    if (!q('#rp').hidden) note('the replay badge on the menu after leaving in ' + when, G);
    if (!q('#hud').hidden) note('the scoreboard on the menu after leaving in ' + when, G);
    if (!q('#ov').hidden) note('the pause sheet still up after leaving in ' + when, G);
    try {
      key('Space', ' ');
      key('KeyK', 'k');
      key('KeyF', 'f');
      for (let i = 0; i < 120; i++) {
        D.step(0.0167);
        if (i % 4 === 0) D.render();
      }
    } catch (e) {
      note('error on the menu after leaving in ' + when + ': ' + String(e && e.stack || e).slice(0, 200), D.G);
    }
    if (D.G.state !== 'menu' && !q('#screen').children.length) note('left in ' + when + ': state ' + D.G.state + ' with an empty screen', D.G);
    return when + ': ok';
  }

  return {
    bad, seen,
    exh(how = 'skip', games = 1, ql = 60) {
      const out = [];
      for (let i = 0; i < games; i++) {
        try {
          Object.assign(PG.SET, { ql, cuts: true });
          PG.showMenu();
          q('#mE').click();
          q('#go').click();
          out.push(run(how, 'exhibition'));
          if (!q('#again')) note('no result screen after an exhibition', d().G);
          else q('#again').click();
        } catch (e) {
          bad.push(String(e && e.stack || e).slice(0, 300));
        }
      }
      return { out, bad, seen };
    },
    /* every awkward moment, from an exhibition and from a career game, and a short game afterwards */
    quits() {
      const out = [];
      const exh = () => {
        PG.SET.cuts = true;
        PG.showMenu();
        q('#mE').click();
        q('#go').click();
      };
      const car = () => {
        PG.SET.cuts = true;
        H.newCareer('QB', String(Math.random() * PG.TEAMS.length | 0));
        q('#play').click();
      };
      for (const [when, start] of [['scene', car], ['replay', exh], ['ff', car], ['dead', car], ['pre', exh], ['scene', car], ['replay', car]]) {
        try {
          out.push(quitAt(when, start));
        } catch (e) {
          bad.push('quit in ' + when + ': ' + String(e && e.stack || e).slice(0, 300));
        }
      }
      out.push('then a game: ' + this.exh('skip', 1).out.join(','));
      return { out, bad, seen };
    },
    career(pos = 'QB', how = 'skip', games = 1) {
      const out = [];
      try {
        PG.SET.cuts = true;
        H.newCareer(pos, String(Math.random() * PG.TEAMS.length | 0));
        for (let i = 0; i < games; i++) {
          if (q('#chgo')) q('#chgo').click();  // a new season opens on its chapter's card (2.23)
          if (!q('#play')) {
            note('no Play button on the career screen: ' + q('#screen').textContent.trim().slice(0, 80), d().G);
            break;
          }
          q('#play').click();
          out.push(run(how, 'career ' + pos));
          if (!q('#rc')) {
            note('no result screen after a career game', d().G);
            break;
          }
          after();
        }
      } catch (e) {
        bad.push(String(e && e.stack || e).slice(0, 300));
      }
      return { out, bad, seen };
    },
  };
})();
