/* src/game/02-scenes.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- cutscenes ----------
     A cutscene is a short scripted moment in the stadium: a few actors (ordinary players, staged), props render3d.js
     draws for it, a camera path (render3d.js SCENECAM), a caption, the stadium's sound. playScene() puts the game in
     state 'scene', stages the actors as P, and hands back to `then` when the time is up or the screen is tapped.
     Never in simulations or practice, and Settings can turn them off. Every scene is in SCENES: dur, setup(o) for
     the actors and props, update(sc, dt) to move them, and cues: [time, fn] fired once. */
  const SCENE_PS = { mode: 'scene', carrier: null, air: null, loose: null, recs: [], los: 50, bx: FW / 2, offTeam: 0, fd: 60, qb: null, thrown: true };
  const cutsOn = () => !AUTO && !QUIET && !G.drill && !G.net && SET.cuts !== false && !!R3;  // not head to head: the other phone could not follow a scene  // the 3D view draws them; the flat fallback skips them

  function rosterMan(team, role, k) {
    const r = G.ros[team] && G.ros[team][role];
    return { x: FW / 2, y: 50, vx: 0, vy: 0, team, role, num: r ? r.num : 10 + k, name: r ? r.name : 'Player', act: null };
  }

  /* a cut through black: the screen is dark for a moment and comes up on what is next (into and out of a cutscene) */
  let dipT = 0;

  function dip() {
    let e = $('#dip');
    if (!e) {
      e = document.createElement('i');
      e.id = 'dip';
      scr.parentNode.appendChild(e);
    }
    e.classList.remove('on');
    void e.offsetWidth;  // so the animation starts again
    e.classList.add('on');
    clearTimeout(dipT);
    dipT = setTimeout(() => e.classList.remove('on'), 800);  // and it is taken off whatever the animation did: it can never be left covering the game
  }

  function playScene(kind, o, then) {
    const S = SCENES[kind];
    if (!S || !cutsOn()) return then();
    dip();
    const sc = { kind, t: 0, dur: S.dur, then, cues: (S.cues || []).slice(), o: o || {}, prev: G.state === 'over' ? 'over' : 'dead' };
    G.scene = sc;
    G.state = 'scene';
    P = S.setup(sc) || [];
    ps = Object.assign({}, SCENE_PS);
    cam.snap = true;
    $('#hud').hidden = true;
    scr.innerHTML = `<button class="scene" id="scn"><div class="cap">${sc.cap || ''}</div><small>Tap to skip</small></button>`;
    for (const id of ['#banner', '#toast']) $(id).classList.remove('on');  // nothing from the game is left lying over the picture
    $('#scn').onclick = () => {
      voSkip();
      endScene();
    };
  }

  /* a cutscene away from a game (the draft, the hall of fame): a quiet stadium in the home side's colors, then back to
     the menus. then(true) when it played, then(false) when cutscenes are off. */
  function cinema(kind, o, then) {
    if (!cutsOn() || G.ros) return then(false);
    G = menuState([o.team, o.vs != null ? o.vs : (o.team + 3) % TEAMS.length]);
    G.state = 'dead';
    G.env = o.env || { time: 'night', weather: 'clear' };
    playScene(kind, o, () => {
      G = menuState(G.tm);
      $('#hud').hidden = true;
      then(true);
    });
  }

  function stepScene(dt) {
    const sc = G.scene, S = SCENES[sc.kind];
    if (!sc.hold) sc.t += dt;  // a question on screen (the coin toss call) holds the scene
    while (sc.cues.length && sc.cues[0][0] <= sc.t) sc.cues.shift()[1](sc);
    if (S.update) S.update(sc, dt);
    for (const p of P) {
      // an actor with somewhere to go runs there, eases in and stops; an actor with nowhere to go stands
      if (p.go && sc.t >= (p.at || 0)) {
        if (p.via && p.via.length && hyp(p.via[0][0] - p.x, p.via[0][1] - p.y) < 0.9) p.via.shift();  // a waypoint passed at a run
        const to = p.via && p.via.length ? p.via[0] : p.go, last = to === p.go;
        const dx = to[0] - p.x, dy = to[1] - p.y, d = hyp(dx, dy), sp = !last ? p.spd || 6.5 : d > 0.25 ? Math.min(p.spd || 6.5, d * 2.2) : 0, e = 1 - Math.exp(-dt * 6);
        p.vx += ((d ? dx / d : 0) * sp - p.vx) * e;
        p.vy += ((d ? dy / d : 0) * sp - p.vy) * e;
        if (d <= 0.25 && p.then) {
          p.act = p.then;
          p.then = null;
        }
      } else {
        p.vx *= Math.pow(0.02, dt);
        p.vy *= Math.pow(0.02, dt);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.anim = (p.anim || 0) + hyp(p.vx, p.vy) * dt;
    }
    if (sc.t >= sc.dur) endScene();
  }

  function endScene() {
    const sc = G.scene;
    if (!sc || G.state !== 'scene') return;
    G.scene = null;
    P = [];
    ps = null;
    G.state = sc.prev;
    dip();
    scr.innerHTML = '';
    $('#hud').hidden = sc.prev === 'over';
    cam.snap = true;
    sc.then();
  }

  const SCENES = {
    /* Game day: the team runs out of the tunnel behind its starter, you first in a career, through smoke and two
       jets of flame, the announcer calls them in and the place goes up. Then the camera rises behind them. */
    walkout: {
      dur: 7,
      setup(sc) {
        const t = TEAMS[G.tm[0]], roles = ['QB', 'RB', 'X', 'Z', 'S', 'TE', 'LT', 'LG', 'C', 'RG', 'RT'], lead = G.lock && roles.includes(G.lock) ? G.lock : 'QB';
        const order = [lead, ...roles.filter(r => r !== lead)];
        const A = order.map((role, k) => {
          const p = rosterMan(0, role, k), side = k === 0 ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2), row = Math.floor((k + 1) / 2);
          p.x = FW / 2 - 10 + (k ? (k % 2 ? 0.75 : -0.75) : 0);  // two abreast in the tunnel, left of the goal post (render3d.js TUN_X)
          p.y = -5.6 - Math.ceil(k / 2) * 1.5;
          p.go = [FW / 2 + side * 2.3 + (k ? (Math.random() - 0.5) : 0), k === 0 ? 15 : 12.5 - row * 0.9 + Math.random() * 0.8];
          p.via = [[FW / 2 - 10 + side * 0.5, -2.5]];  // straight out of the mouth first, then fan out
          p.at = k === 0 ? 0.5 : 1.1 + k * 0.17;
          p.spd = k === 0 ? 7 : 6.3;
          p.then = 'cheer';
          p.lead = k === 0;
          return p;
        });
        const me = A[0];
        sc.cap = `<small>${esc(t.city)} · game day</small><b>${esc(t.name)} take the field</b>${G.lock ? `<span>#${me.num} ${esc(me.name)} leads them out</span>` : ''}`;
        sc.lead = me;
        return A;
      },
      cues: [
        [0.3, () => {
          // at home the announcer brings you out; on the road nobody here is glad to see you
          if (!G.home && PG.audio && PG.audio.pa) G.welcomed = PG.audio.pa('Ladies and gentlemen, welcome to ' + TEAMS[G.tm[0]].name + ' football!', { announcer: true, wait: 0, clips: ['pa.welcome.' + vk(G.tm[0])] }) > 0;
        }],
        [0.95, () => {
          snd('boom');
          if (PG.audio) G.home ? PG.audio.crowd.boo(0.6) : PG.audio.crowd.cheer(1.25, 4.5);
        }],
        [2.6, () => {
          if (PG.audio) G.home ? PG.audio.crowd.ooh(0.3) : PG.audio.crowd.cheer(0.9, 3);
        }],
      ],
    },
  };

  /* The rival face-off: you and him at midfield, arms folded, face to face. He points at you, you answer with a fist
     to your chest, and his words (and yours, if you called him out) are on the caption. */
  SCENES.faceoff = {
    dur: 6.6,
    setup(sc) {
      const R = G.rivalry, role = G.lock || 'QB', me = rosterMan(0, role, 0), him = rosterMan(1, role, 1);
      me.x = FW / 2 - 0.95;
      him.x = FW / 2 + 0.95;
      me.y = him.y = 50;
      me.face = -Math.PI / 2;  // toward +x, at him
      him.face = Math.PI / 2;
      me.act = him.act = 'fold';
      him.name = R.name;
      sc.me = me;
      sc.him = him;
      const opp = TEAMS[G.tm[1]];
      sc.cap = `<small>Rival game · ${esc(opp.city)} ${esc(opp.name)}</small><b>${esc(me.name)} vs ${esc(R.name)}</b>${R.quote ? `<span>“${esc(R.quote)}” — ${esc(R.name)}</span>` : ''}${R.mine ? `<span>You said: “${esc(R.mine)}”</span>` : ''}`;
      return [me, him];
    },
    cues: [
      [0.2, () => PG.audio && PG.audio.crowd.cheer(0.5, 2)],
      [3.1, sc => {
        sc.him.act = 'point';
        snd('ooh');
      }],
      [4.7, sc => {
        sc.me.act = 'chest';
        if (PG.audio) PG.audio.crowd.cheer(0.9, 2.5);
      }],
    ],
  };

  /* The final whistle: the two leaders (you, in a career, and the man who plays your position for them) walk to
     midfield and shake hands. The winners are behind theirs, celebrating; the losers turn and walk off. Confetti
     when it is your win at home. Every watched game ends with it, before the final screen. */
  SCENES.final = {
    dur: 5.6,
    setup(sc) {
      const role = G.lock && G.ros[1][G.lock] ? G.lock : 'QB', me = rosterMan(0, role, 0), him = rosterMan(1, role, 1), w = G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1;
      me.x = FW / 2 - 7;
      him.x = FW / 2 + 7;
      me.y = him.y = 50;
      me.go = [FW / 2 - 0.8, 50];
      him.go = [FW / 2 + 0.8, 50];
      me.spd = him.spd = 3.1;
      me.then = him.then = 'shake';
      me.face = -Math.PI / 2;
      him.face = Math.PI / 2;
      const rest = [];
      for (const t of [0, 1]) ['RB', 'X', 'Z', 'TE', 'C', 'MLB'].forEach((r, k) => {
        const p = rosterMan(t, r, k + 2), side = t === 0 ? -1 : 1;
        p.x = FW / 2 + side * (3.4 + (k % 3) * 1.6 + Math.random() * 0.4);  // behind their man and a little upfield of him, where the camera in front can see them
        p.y = 52.6 + Math.floor(k / 3) * 1.9 + Math.random() * 0.5;
        if (t === w) {
          p.act = 'cheer';
          p.lead = k === 0;
          p.face = side > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else if (w >= 0) {
          p.go = [p.x + side * 16, p.y + (Math.random() - 0.5) * 3];  // the long walk to the sideline
          p.spd = 2.2 + Math.random() * 0.5;
          p.at = 0.3 + k * 0.25;
        } else p.act = 'clap';  // a tie: a hand for each other
        rest.push(p);
      });
      sc.me = me;
      sc.him = him;
      sc.win = w;
      sc.cap = `<small>Final${G.ot ? ' · overtime' : ''}</small><b>${ab(0)} ${G.score[0]} · ${ab(1)} ${G.score[1]}</b><span>${w < 0 ? 'All square' : esc(TEAMS[G.tm[w]].city + ' ' + TEAMS[G.tm[w]].name) + ' win'}</span>`;
      return [me, him, ...rest];
    },
    cues: [
      [0.3, sc => {
        if (!PG.audio) return;
        const home = G.home || 0;
        if (sc.win === home) PG.audio.crowd.cheer(1.1, 4.5);
        else if (sc.win >= 0) PG.audio.crowd.aww ? PG.audio.crowd.aww(0.5) : PG.audio.crowd.ooh(0.3);
      }],
      [1.2, sc => {
        if (sc.win === 0 && !G.home) confetti(0);
      }],
      [3.0, () => snd('chime')],
    ],
  };

  /* An injury timeout: he stays down, two trainers in team gear jog out from his bench and kneel by him, and then
     help him off, an arm over each of their shoulders, while his teammates clap him off; the crowd applauds. For the
     worst of them the cart drives out instead and takes him off lying on its bed. o: { team, role, num, name, x, y,
     cart, sub }. The camera and the cart are in render3d.js (SCENECAM.injury, props.cart). */
  SCENES.injury = {
    dur: 7.4,
    setup(sc) {
      const o = sc.o, side = o.team === 0 ? -1 : 1, x = clamp(o.x, 5, FW - 5), y = clamp(o.y, 6, 94), A = [];
      const bx = side < 0 ? Math.max(-1.6, x - 10) : Math.min(FW + 1.6, x + 10);  // on their way out already (the scene opens on them a few strides away)
      sc.side = side;
      sc.edge = o.team === 0 ? -2.2 : FW + 2.2;  // where his walk ends, at his sideline
      /* the trainers come from the sideline at a jog; a beat with him once they are there, then up (or the cart) */
      sc.upAt = 0.35 + Math.abs(x - bx) / 6.6 + 1.3;
      sc.dur = sc.upAt + (o.cart ? 5 : 4);
      const me = { x, y, vx: 0, vy: 0, team: o.team, role: o.role, num: o.num, name: o.name, act: null, down: true, slide: true, lying: true, face: side < 0 ? Math.PI / 2 : -Math.PI / 2 };
      sc.me = me;
      A.push(me);
      sc.tr = [0, 1].map(k => {
        const g = [x - side * 1.05, y + (k ? 0.8 : -0.8)], t = { x: bx, y: y + (k ? 2 : -2), vx: 0, vy: 0, team: o.team, role: 'TR', num: 0, name: 'Trainer', hoodie: true, go: g, spd: 6.6, at: 0.15 + k * 0.15, then: 'aid' };
        t.face = Math.atan2(-(x - g[0]), y - g[1]);
        A.push(t);
        return t;
      });
      // three of his own unit stand by, helmets off in spirit: they clap him off
      const unit = OFFR.includes(o.role) ? ['C', 'LT', 'RB', 'X', 'TE'] : ['MLB', 'DE1', 'FS', 'CB1', 'OLB1'];
      sc.mates = unit.filter(r => r !== o.role).slice(0, 3).map((r, k) => {
        const m = rosterMan(o.team, r, k + 2), a = (k - 1) * 0.8 + (side < 0 ? 0 : Math.PI);
        m.x = clamp(x + side * 2.6 + Math.cos(a) * 1.2 * -side, 2, FW - 2);
        m.y = y + (k - 1) * 1.6;
        m.face = Math.atan2(-(x - m.x), y - m.y);
        A.push(m);
        return m;
      });
      if (o.cart) {
        const d = { x: x - side * 2.4, y }, cx0 = bx + side * 1.5, drv = { x: cx0, y: y - 5, vx: 0, vy: 0, team: o.team, role: 'TR', num: 0, name: 'Driver', hoodie: true, act: 'sit', face: 0 };
        sc.cart = { x: cx0, y: y - 5, h: Math.atan2(d.y - (y - 5), d.x - cx0), to: d, spd: 0, at: 0.4 };  // out a beat behind the trainers, and there before they are done
        sc.drv = drv;
        A.push(drv);
      }
      sc.cap = `<small>Injury timeout</small><b>#${o.num} ${esc(o.name)}</b><span>${o.cart ? 'The cart is out' : 'Shaken up'} · ${esc(o.sub)} comes in</span>`;
      return A;
    },
    update(sc, dt) {
      if (!sc.up && sc.t >= sc.upAt) {
        sc.up = true;
        (sc.o.cart ? INJ_CART : INJ_UP)(sc);
      }
      const C = sc.cart;
      if (C && sc.t >= C.at && C.to) {
        // the cart: out to him, a stop, then back to the sideline with him on the bed
        const dx = C.to.x - C.x, dy = C.to.y - C.y, d = hyp(dx, dy), want = d > 0.15 ? Math.min(4.2, d * 1.6) : 0;
        C.spd += (want - C.spd) * Math.min(1, dt * 2.5);
        if (d > 0.05) {
          C.h = Math.atan2(dy, dx);
          C.x += dx / d * C.spd * dt;
          C.y += dy / d * C.spd * dt;
        }
      }
      if (C && sc.drv) {
        const cx = Math.cos(C.h), cy = Math.sin(C.h);
        sc.drv.x = C.x + cx * 1.2;
        sc.drv.y = C.y + cy * 1.2;
        sc.drv.face = Math.atan2(-cx, cy);
        sc.drv.lift = 0.05;
        if (sc.onCart) {
          sc.me.x = C.x - cx * 1.25;
          sc.me.y = C.y - cy * 1.25;
          sc.me.face = Math.atan2(-cx, cy) + Math.PI / 2;  // lengthways on the bed (a man lying down lies across his facing)
        }
      }
    },
    cues: [
      [0.1, sc => {
        vo('inj.down', { pri: 1 });
        if (PG.audio) PG.audio.crowd.settle();
      }],
    ],
  };
  /* the injury scene's two endings, run from its update when the trainers have had their moment with him */
  const INJ_UP = sc => {
    // up and off: his arms over their shoulders, a slow walk to his sideline, his teammates clapping
    const me = sc.me, y = me.y;
    Object.assign(me, { down: false, slide: false, lying: false, arms: 'over', go: [sc.edge, y + 1.5], spd: 1.45 });
    sc.tr.forEach((t, k) => Object.assign(t, { act: null, then: null, x: me.x + (k ? 0.05 : -0.05), y: y + (k ? 0.78 : -0.78), arms: k ? 'R' : 'L', go: [sc.edge, y + 1.5 + (k ? 0.78 : -0.78)], spd: 1.45, at: 0 }));
    for (const m of sc.mates) m.act = 'clap';
    snd('applause', { level: 0.75, dur: 3.6 });
    sc.cut = true;
  };
  const INJ_CART = sc => {
    // onto the bed (the camera cuts as he is lifted), and back to the sideline
    const C = sc.cart;
    sc.onCart = true;
    sc.me.lift = 1.02;
    C.to = { x: sc.edge, y: C.y + 9 };
    C.at = sc.t + 0.5;
    sc.tr.forEach((t, k) => Object.assign(t, { act: null, then: null, go: [sc.edge + sc.side * 0.6, C.y + 9 + (k ? 1.6 : -1.6)], spd: 2.6, at: sc.t + 0.6 }));
    for (const m of sc.mates) m.act = 'clap';
    snd('applause', { level: 0.8, dur: 4 });
    sc.cut = true;
  };

  /* Halftime: both teams jog off toward their own ends while the band comes on; the score on the caption. */
  SCENES.half = {
    dur: 5.7,
    setup(sc) {
      const A = [];
      for (const t of [0, 1]) ['QB', 'RB', 'X', 'Z', 'TE', 'LT', 'C', 'RG'].forEach((r, k) => {
        const p = rosterMan(t, r, k), end = t === 0 ? -1 : 1;
        p.x = 8 + Math.random() * (FW - 16);
        p.y = 50 + end * (3 + Math.random() * 14);
        p.go = [FW / 2 + (k - 3.5) * 2.2, t === 0 ? -6 : 106];
        p.spd = 5.2 + Math.random() * 1.2;
        p.at = Math.random() * 0.7;
        A.push(p);
      });
      const d = G.score[0] - G.score[1];
      sc.cap = `<small>Halftime</small><b>${ab(0)} ${G.score[0]} · ${ab(1)} ${G.score[1]}</b><span>${d === 0 ? 'Level at the break' : `${tname(d > 0 ? 0 : 1)} lead by ${Math.abs(d)}`}</span>`;
      return A;
    },
    cues: [[0.2, () => PG.audio && PG.audio.crowd.cheer(0.5, 3)]],
  };

  /* ---------- four more scenes (1.28) ---------- */

  /* The anthem, before the toss of a big game (a playoff, primetime, a rival, and now and then any game): both sides
     in a line down their own side of the field, hand on heart, facing the same end. The camera walks down your line, then
     cuts high behind both as the fireworks go up and the crowd lets go. */
  SCENES.anthem = {
    dur: 6.8,
    setup(sc) {
      const A = [], roles = ['QB', 'RB', 'X', 'Z', 'S', 'TE', 'LT', 'LG', 'C', 'RG', 'RT'], lead = G.lock && roles.includes(G.lock) ? G.lock : 'QB';
      for (const tm of [0, 1]) [lead, ...roles.filter(r => r !== lead)].forEach((role, k) => {
        const p = rosterMan(tm, G.ros[tm][role] ? role : roles[k], k);
        p.x = FW / 2 + (tm === 0 ? -9 : 9);  // on the numbers, not the sidelines: an upright phone could not see both lines at once
        p.y = 38 + k * 2.3;
        p.face = 0;  // up the field, toward the big board
        p.act = 'heart';
        A.push(p);
      });
      const t0 = TEAMS[G.tm[0]], t1 = TEAMS[G.tm[1]];
      sc.fw = 3.7;  // the fireworks, from the cut to the wide shot
      sc.cap = `<small>${esc(TEAMS[G.tm[G.home || 0]].city)} · before kickoff</small><b>The anthem</b><span>${esc(t0.name)} and ${esc(t1.name)}</span>`;
      return A;
    },
    cues: [
      [0.2, () => PG.audio && PG.audio.crowd.ooh && PG.audio.crowd.ooh(0.2)],
      [3.7, () => {
        snd('boom');
        if (PG.audio) PG.audio.crowd.cheer(1.2, 4);
      }],
      [5, () => snd('boom')],
    ],
  };

  /* The huddle before the second half: your eleven in a ring, arms on each other, bouncing, one man in the middle with
     something to say. Hands in, hands up, and they run out. */
  SCENES.huddle = {
    dur: 5.4,
    setup(sc) {
      const roles = ['QB', 'RB', 'X', 'Z', 'S', 'TE', 'LT', 'LG', 'C', 'RG', 'RT'], lead = G.lock && roles.includes(G.lock) ? G.lock : 'QB', cx = FW / 2, cy = 36;
      const A = [lead, ...roles.filter(r => r !== lead)].map((role, k) => {
        const p = rosterMan(0, G.ros[0][role] ? role : 'QB', k), a = (k - 1) / 10 * Math.PI * 2;
        p.x = k ? cx + Math.cos(a) * 2.5 : cx;
        p.y = k ? cy + Math.sin(a) * 2.5 : cy;
        p.face = k ? Math.atan2(-(cx - p.x), cy - p.y) : 0;
        p.act = k ? 'huddle' : 'cheer';
        p.lead = k === 0;
        p.go = [cx + (k - 5) * 3.6, cy + 13 + (k % 3)];  // out toward midfield, spread across it
        p.at = 3.9 + (k % 4) * 0.08;
        p.spd = 6.6;
        return p;
      });
      sc.cx = cx;
      sc.cy = cy;
      const t = TEAMS[G.tm[0]], d = G.score[0] - G.score[1];
      sc.cap = `<small>Second half</small><b>${esc(t.name)} break the huddle</b><span>${d > 0 ? `Up by ${d}` : d < 0 ? `Down by ${-d}` : 'All square'}</span>`;
      return A;
    },
    cues: [
      [0.2, () => PG.audio && PG.audio.crowd.cheer(0.5, 3)],
      [3, () => {
        for (const p of P) p.act = 'break';
        snd('ooh');
      }],
      [3.8, () => {
        for (const p of P) p.act = null;
        if (PG.audio) PG.audio.crowd.cheer(0.9, 2.5);
      }],
    ],
  };

  /* The walk-off: a game won on its last score. The man who won it where he won it, his whole side sprinting off
     the bench to bury him, the other side down on a knee or walking away, fireworks. o: { team, role, num, name, x,
     y }. It takes the place of the handshake. */
  SCENES.walkoff = {
    dur: 6.4,
    setup(sc) {
      const o = sc.o, w = o.team, side = w === 0 ? -1 : 1, x = clamp(o.x == null ? FW / 2 : o.x, 8, FW - 8), y = clamp(o.y == null ? 50 : o.y, 4, 96), A = [];
      const me = rosterMan(w, G.ros[w][o.role] ? o.role : 'QB', 0);
      if (o.name) Object.assign(me, { name: o.name, num: o.num });
      Object.assign(me, { x, y, act: 'cheer', lead: true, face: side < 0 ? -Math.PI / 2 : Math.PI / 2 });  // turned to his own bench, which is on its way
      A.push(me);
      ['RB', 'X', 'Z', 'TE', 'LT', 'LG', 'C', 'RG', 'RT', 'MLB', 'CB1', 'FS'].forEach((role, k) => {
        if (!G.ros[w][role]) return;
        const p = rosterMan(w, role, k + 1), a = k * 2.39996, r = 1.7 + (k % 3) * 0.75;
        p.x = side < 0 ? -1.5 : FW + 1.5;
        p.y = y + (k - 5.5) * 2.6;
        p.go = [clamp(x + Math.cos(a) * r, 1, FW - 1), y + Math.sin(a) * r];
        p.at = 0.15 + k * 0.1;
        p.spd = 8.6;
        p.then = 'cheer';
        A.push(p);
      });
      ['QB', 'RB', 'X', 'C', 'MLB', 'FS'].forEach((role, k) => {
        if (!G.ros[1 - w][role]) return;
        const p = rosterMan(1 - w, role, k + 20);
        p.x = clamp(x - side * (7 + k * 2.2), 2, FW - 2);  // on the far side of him from the bench that is coming
        p.y = y + (k % 2 ? 3 : -3) + k;
        if (k % 2) p.act = 'beaten';
        else {
          p.go = [side < 0 ? FW + 2 : -2, p.y + (k - 2) * 2];  // the long walk to their own sideline
          p.spd = 2.3;
          p.at = 0.6 + k * 0.3;
        }
        A.push(p);
      });
      sc.me = me;
      sc.side = side;
      sc.fw = 1.4;
      const tm = TEAMS[G.tm[w]];
      sc.cap = `<small>Final · ${G.ot ? 'overtime' : 'on the last score'}</small><b>${esc(tm.name)} win it, ${Math.max(G.score[0], G.score[1])}–${Math.min(G.score[0], G.score[1])}</b><span>#${me.num} ${esc(me.name)}</span>`;
      return A;
    },
    cues: [
      [0.1, sc => {
        if (PG.audio) PG.audio.crowd.cheer(1.4, 6);
        if (sc.o.team === 0) {
          snd('horn');
          confetti(0);
        }
      }],
      [1.4, () => snd('boom')],
      [3, sc => {
        snd('boom');
        if (sc.o.team === 0) confetti(0);
      }],
    ],
  };

  /* Awards night, when one of them is yours: the stage at midfield under the lights of an empty stadium, you on it
     with the trophy over your head, flash bulbs and a fanfare. o: { team, name, num, award, season }. */
  SCENES.award = {
    dur: 6.2,
    setup(sc) {
      const o = sc.o, me = { x: FW / 2, y: 50, vx: 0, vy: 0, team: 0, role: o.pos || 'QB', num: o.num, name: o.name, act: 'trophy', face: Math.PI, lift: 0.45 };
      sc.me = me;
      sc.cap = `<small>Awards night · season ${o.season || ''}</small><b>${esc(o.award || 'Award winner')}</b><span>#${o.num} ${esc(o.name)}</span>`;
      return [me];
    },
    cues: [
      [0.1, () => {
        snd('fanfare');
        if (PG.audio) PG.audio.crowd.cheer(0.9, 5);
      }],
      [2.6, () => snd('boom')],
    ],
  };

  /* The championship: a stage at midfield in team colors, the trophy over your head (render3d.js holds it in your
     hands), your teammates around the stage, confetti and fireworks, the fanfare and the crowd. */
  SCENES.trophy = {
    dur: 8.5,
    setup(sc) {
      const t = TEAMS[G.tm[0]], o = sc.o, role = G.lock || 'QB', me = rosterMan(0, role, 0);
      me.x = FW / 2;
      me.y = 50;
      me.face = Math.PI;  // facing the near sideline and the camera
      me.act = 'trophy';
      me.lift = 0.45;  // on the stage
      if (o.name) me.name = o.name;
      const others = ['RB', 'X', 'Z', 'TE', 'LT', 'C', 'S', 'RG'].map((role, k) => {
        const p = rosterMan(0, role, k + 1), a = Math.PI * (0.06 + 0.88 * (k / 7)), r = 4.2 + (k % 2) * 0.7;
        p.x = FW / 2 + Math.cos(a) * r * 1.45;  // round the back and the ends of the stage, so the camera in front sees you
        p.y = 50 + Math.sin(a) * r * 0.9 + 0.6;
        p.face = Math.atan2(-(me.x - p.x), me.y - p.y);  // turned to you
        p.act = 'cheer';
        return p;
      });
      sc.me = me;
      sc.cap = `<small>Season ${o.season || ''} · champions</small><b>The ${esc(t.name)} win the title</b>${G.lock ? `<span>#${me.num} ${esc(me.name)} lifts the trophy</span>` : ''}`;
      return [me, ...others];
    },
    cues: [
      [0.1, () => {
        snd('fanfare');
        if (PG.audio) PG.audio.crowd.cheer(1.4, 6);
        confetti(0);
      }],
      [2.4, () => {
        snd('boom');
        confetti(0);
      }],
      [4.6, () => {
        snd('boom');
        if (PG.audio) PG.audio.crowd.cheer(1.2, 4);
        confetti(0);
      }],
      [6.6, () => confetti(0)],
    ],
  };

  /* The coin toss: three captains a side face each other across the referee at midfield. The visiting captain calls
     it, he flips it (render3d.js flies it up and down), it lands, he points to the side that won, the choices are
     made, the referee says what the winner chose and the winners celebrate. In a career you are a captain once you
     are the starter. Overtime (3.34) has a toss of its own, the same way. */
  SCENES.toss = {
    dur: 5.8,
    setup(sc) {
      const t0 = TEAMS[G.tm[0]], t1 = TEAMS[G.tm[1]], mine = G.lock && G.share >= 0.99 ? G.lock : null;
      const roles0 = mine ? [mine, ...['QB', 'C', 'RB'].filter(r => r !== mine)].slice(0, 3) : ['QB', 'C', 'RB'], roles1 = ['QB', 'C', 'RB'];
      const A = [];
      roles0.forEach((role, k) => {
        const p = rosterMan(0, role, k);
        p.x = FW / 2 - 1.9;
        p.y = 50 + (k - 1) * 1.05;
        p.face = -Math.PI / 2;  // toward the referee
        p.act = 'stand';
        A.push(p);
      });
      roles1.forEach((role, k) => {
        const p = rosterMan(1, role, k + 3);
        p.x = FW / 2 + 1.9;
        p.y = 50 + (k - 1) * 1.05;
        p.face = Math.PI / 2;
        p.act = 'stand';
        A.push(p);
      });
      const ref = { x: FW / 2, y: 50.6, vx: 0, vy: 0, team: 0, role: 'REF', num: 12 + Math.floor(Math.random() * 60), name: 'Referee', ref: true, face: Math.PI, act: 'coin' };
      A.push(ref);
      sc.ref = ref;
      const where = G.toss && G.toss.ot ? 'Overtime coin toss' : 'Coin toss · midfield';
      sc.cap = `<small>${where}</small><b>${esc(t0.name)} vs ${esc(t1.name)}</b><span>${mine ? `#${A[0].num} ${esc(A[0].name)} is a captain` : 'The captains meet the referee'}</span>`;
      return A;
    },
    cues: [
      [0.6, sc => {
        // the visiting captain calls it before he flips it: the scene waits at midfield for you or your friend
        if (!G.toss || G.toss.call) return;
        sc.hold = true;
        tossCall(() => (sc.hold = false));
      }],
      [1.35, sc => (sc.ref.act = 'flip')],
      [3.0, () => snd('mic')],
      [3.15, sc => {
        const T = G.toss;
        if (!T) return;
        tossWin();
        const win = T.win;
        sc.ref.act = win === 0 ? 'signalL' : 'signalR';
        const w = TEAMS[G.tm[win]], c = $('#scn .cap'), head = `<small>${T.ot ? 'Overtime coin toss' : 'Coin toss · midfield'}</small><b>${COIN(T.coin)} · ${esc(w.name)} win the toss</b>`;
        for (const p of P) if (!p.ref && p.team === win) p.act = 'cheer';
        if (PG.audio) PG.audio.crowd.cheer(win === (G.home || 0) ? 0.8 : 0.4, 2);  // louder when the home side wins it
        if (c) c.innerHTML = head + `<span>${tossWho(T.def ? 1 - win : win) === 'cpu' ? 'Their choice' : 'Your choice'}</span>`;
        sc.hold = true;
        tossChoose(() => {
          G.tossSaid = !!tossSay(0.1);
          if (c) c.innerHTML = head + `<span>They ${tossWhat()}</span>`;
          sc.hold = false;
        });
      }],
    ],
  };

  /* The coin toss, as the NFL has it (3.34). The visiting captain calls it in the air. The winner takes one of: to
     receive, to kick off, the goal to defend, or (before the game, not in overtime) to defer, which hands the first
     choice to the other side and keeps the second half's for himself. The side that did not choose first takes what
     is left: the goal when the ball was chosen, the ball (receive or kick) when the goal was. At halftime the side
     with the second-half option takes the ball and the other picks its goal (halfTurn); overtime's third period
     starts the same way, with the loser of the overtime toss taking the ball. The ends matter for the wind, which
     changes sides with the teams every quarter. You call and choose for your side when you are its captain (always in
     an exhibition or a season), your friend for theirs in head to head; otherwise the captains do, the way most
     teams do: defer, then take the ball, and the wind when it is strong. Simulations keep the old coin. */
  const COIN = c => (c === 'heads' ? 'Heads' : 'Tails');
  const newToss = ot => ({ ot: !!ot, mine: !G.lock || G.share >= 0.99, net: !!G.net, coin: Math.random() < 0.5 ? 'heads' : 'tails', caller: 1 - (G.home || 0), call: null, win: null, def: false, a: null, pick: null, e: null, ball: null });
  const windy = () => !!G.wind && G.wind.mph >= 5 && !(G.env && G.env.roof);
  /* the ends for a pair of periods (G.endsP[1], [3], [5], [7]: 0 as the stadium stands at kickoff, 1 turned round),
     so that team t has the wind at its back in the first of the two (back) or in its face */
  const endWith = (t, back) => {
    const w = Math.cos((G.wind || { a: 0 }).a) * (t === 0 ? 1 : -1) > 0 ? 0 : 1;
    return back ? w : 1 - w;
  };
  const endNorth = (t, north) => (north === (t === 0) ? 1 : 0);  // the far end of the stadium as it stands at kickoff is north
  const northOf = (t, e) => e === (t === 0 ? 1 : 0);
  const tossWho = t => (t === 0 && G.toss.mine ? 'me' : t === 1 && G.toss.net ? 'net' : 'cpu');
  /* the computer's captains: defer seven times in ten, as most teams do now, otherwise take the ball; with a strong
     wind now and then the goal instead. Picking a goal, the wind at their back in the period that counts most: the
     first of a game or of overtime, or the fourth quarter when the choice is made at halftime. */
  function cpuFirst() {
    const T = G.toss, w = windy() ? G.wind.mph : 0;
    if (w >= 12 && Math.random() < (T.ot ? 0.1 : 0.2)) return 'goal';
    return !T.ot && !T.def && Math.random() < 0.7 ? 'defer' : 'receive';
  }
  const cpuGoal = (t, late) => (windy() ? endWith(t, !late) : 0);

  /* a question for side t: opts are [value, label]; the computer's captain answers with cpu() */
  function tossQ(t, title, sub, opts, cpu, done) {
    const w = tossWho(t);
    if (w === 'cpu') return done(cpu());
    if (w === 'net') return netToss({ title, sub, opts: opts.map(o => o[1]) }, i => done((opts[i] || opts[0])[0]));
    tossAsk(title, sub, opts.map(o => o[1]), i => done(opts[i][0]));
  }
  function tossCall(done) {
    const T = G.toss;
    if (T.call) return done();
    tossQ(T.caller, T.ot ? 'Overtime coin toss' : 'Coin toss', 'You are the visiting captain · call it', [['heads', 'Heads'], ['tails', 'Tails']], () => (Math.random() < 0.5 ? 'heads' : 'tails'), v => {
      T.call = v;
      done();
    });
  }
  function tossWin() {
    const T = G.toss;
    if (T.win == null) T.win = T.call === T.coin ? T.caller : 1 - T.caller;
  }
  function goalOpts(t) {
    return windy() ? [[endWith(t, true), 'With the wind'], [endWith(t, false), 'Into the wind']] : [[endNorth(t, true), 'North goal'], [endNorth(t, false), 'South goal']];
  }
  const DID = { receive: 'will receive', kick: 'will kick off' };
  function tossChoose(done) {
    const T = G.toss;
    tossWin();
    if (T.pick == null) {
      // the first choice: the winner's, or after he deferred the other side's
      const a = T.def ? 1 - T.win : T.win, opts = [['receive', 'Receive'], ['kick', 'Kick off'], ['goal', 'Pick a goal']];
      if (!T.ot && !T.def) opts.splice(1, 0, ['defer', 'Defer']);
      const title = T.def ? `${TEAMS[G.tm[T.win]].name} defer` : `${COIN(T.coin)} · you won the toss`;
      return tossQ(a, title, T.def ? 'First-half choice is yours' : 'Your choice', opts, cpuFirst, v => {
        if (v === 'defer') T.def = true;
        else {
          T.a = a;
          T.pick = v;
        }
        tossChoose(done);
      });
    }
    if (T.e == null) {
      // the goal: the first chooser's if he took it, otherwise the other side's
      const g = T.pick === 'goal' ? T.a : 1 - T.a;
      return tossQ(g, g === T.a ? 'Pick a goal' : `${TEAMS[G.tm[T.a]].name} ${DID[T.pick]}`, 'Which goal do you defend?', goalOpts(g), () => cpuGoal(g, false), v => {
        T.e = v;
        tossChoose(done);
      });
    }
    if (T.pick === 'goal' && T.ball == null) {
      const b = 1 - T.a;
      return tossQ(b, `${TEAMS[G.tm[T.a]].name} pick a goal`, 'Receive or kick off?', [['receive', 'Receive'], ['kick', 'Kick off']], () => 'receive', v => {
        T.ball = v;
        tossChoose(done);
      });
    }
    done();
  }
  /* who receives the opening kickoff of the game (or of overtime) */
  const tossFirst = T => (T.pick === 'receive' ? T.a : T.pick === 'kick' ? 1 - T.a : T.ball === 'receive' ? 1 - T.a : T.a);

  function tossApply() {
    const T = G.toss, first = tossFirst(T);
    (G.endsP || (G.endsP = {}))[T.ot ? G.q : 1] = T.e;
    if (T.net) netNote(`${COIN(T.coin)} · ${TEAMS[G.tm[T.win]].name} ${tossWhat()}`);
    kickoff(first);
    if (T.ot) {
      G.otS = { first, lost: 1 - T.win, a: false, b: false };  // after the kickoff, so that is not counted as a change of possession
      banner('Overtime', `Both sides get the ball · ${tname(first)} receive`, 1600);
    } else {
      G.first = first;
      G.recv2 = T.def ? T.win : 1 - T.win;  // the second-half option: it takes the ball
    }
  }

  /* the second half, or overtime's third period: the side with the option takes the ball, the other its goal */
  function halfTurn(r, q) {
    if (G.toss) (G.endsP || (G.endsP = {}))[q] = cpuGoal(1 - r, true);
    kickoff(r);
  }

  /* what the winner chose, for the caption and the referee */
  function tossWhat() {
    const T = G.toss, w = T.win;
    if (T.def) return 'defer to the second half';
    if (T.pick === 'goal') return `defend the ${northOf(w, T.e) ? 'north' : 'south'} goal`;
    return T.pick === 'kick' ? 'kick off' : 'receive';
  }
  const tossLine = () => {
    const T = G.toss, n = TEAMS[G.tm[T.win]].name;
    return T.def ? `The ${n} have won the toss, and have deferred to the second half.` : `The ${n} have won the toss, and will ${tossWhat()}.`;
  };
  function tossSay(wait) {
    const T = G.toss, k = T.def ? 'ref.defer.' : T.pick === 'kick' ? 'ref.kick.' : T.pick === 'goal' ? (northOf(T.win, T.e) ? 'ref.gn.' : 'ref.gs.') : 'ref.toss.';
    return PG.audio && PG.audio.pa ? PG.audio.pa(tossLine(), { wait, clips: [k + vk(G.tm[T.win])] }) : 0;
  }

  /* a question at the foot of the screen, over a cutscene if one is playing: done(the index of the button). The
     buttons keep their old ids, which the test players look for. */
  const TSID = { Heads: 'tsH', Tails: 'tsT', Receive: 'tsR', Defer: 'tsD', 'Kick off': 'tsK', 'Pick a goal': 'tsG' };
  function tossAsk(title, sub, labels, done) {
    const el = document.createElement('div');
    el.className = 'sheet tsheet';
    el.innerHTML = `<div class="shd"><b>${esc(title)}</b><span>${esc(sub)}</span></div><div class="cols">${labels.map((l, i) => `<button class="go sm" id="${TSID[l] || 'ts' + i}" data-i="${i}">${esc(l)}</button>`).join('')}</div>`;
    scr.appendChild(el);
    const scn = $('#scn');
    if (scn) scn.style.display = 'none';  // over a cutscene: no tap-to-skip under the buttons while the question is up
    for (const b of el.querySelectorAll('button')) b.onclick = e => {
      e.stopPropagation();
      el.remove();
      if (scn) scn.style.display = '';
      done(+b.dataset.i);
    };
  }

  /* after the scene (or with none): whatever was not asked yet is asked now, then the kickoff is spotted */
  function tossDone(next) {
    const T = G.toss;
    if (!T) return next();
    G.state = 'toss';
    if (!T.call) return tossCall(() => tossDone(next));
    if (T.e == null || T.pick == null || (T.pick === 'goal' && T.ball == null)) {
      tossWin();
      if (tossWho(T.win) === 'me' && !T.def && T.pick == null) toast(`${COIN(T.coin)} · you won the toss`);
      return tossChoose(() => {
        if (T.ot && !G.tossSaid) G.tossSaid = !!tossSay(0.1);  // before a game the intro says it
        tossDone(next);
      });
    }
    tossApply();
    G.state = 'dead';
    next();
  }

  /* Draft day: a stage at midfield with the draft board behind it in the new team's colors. You walk up onto it, shake
     the commissioner's hand, then turn to the cameras holding up your new jersey (render3d.js draws it with your name
     and number) while the announcer reads the pick. */
  SCENES.draft = {
    dur: 7.6,
    setup(sc) {
      const o = sc.o, t = TEAMS[o.team], role = o.pos === 'WR' ? 'X' : 'QB';
      const me = { x: FW / 2 - 7.5, y: 47.6, vx: 0, vy: 0, team: 0, role, num: o.num, name: o.name, act: null, spd: 3.2, via: [[FW / 2 - 5.4, 48.8]], go: [FW / 2 - 0.75, 49.6], then: 'shake', face: -Math.PI / 2, at: 0.2 };
      const boss = { x: FW / 2 + 0.75, y: 49.6, vx: 0, vy: 0, team: 1, role: 'BOSS', num: 0, name: '', suit: true, act: 'stand', face: Math.PI / 2, lift: 0.45 };
      sc.me = me;
      sc.boss = boss;
      sc.cap = `<small>The draft · pick ${o.pick} of ${TEAMS.length}</small><b>The ${esc(t.city)} ${esc(t.name)} select ${esc(o.name)}</b><span>${o.pos === 'WR' ? 'Wide receiver' : 'Quarterback'} · #${o.num}</span>`;
      return [me, boss];
    },
    update(sc) {
      sc.me.lift = sc.me.x > FW / 2 - 4.9 ? 0.45 : 0;  // up the step onto the stage
    },
    cues: [
      [0.4, sc => {
        const o = sc.o;
        if (PG.audio && PG.audio.pa) PG.audio.pa(`With pick number ${o.pick}, the ${TEAMS[o.team].city} ${TEAMS[o.team].name} select ${o.name}.`, { announcer: true, anywhere: true, wait: 0.1,
          clips: ['pa.draft.' + o.pick, 'pa.select.' + vk(o.team)].concat(o.pos === 'QB' ? ['pa.qb'] : o.pos === 'WR' ? ['pa.wr'] : []) });
      }],
      [2.7, sc => (sc.boss.act = 'shake')],
      [4.5, sc => {
        sc.me.act = 'hold';
        sc.me.face = Math.PI;  // to the cameras
        sc.boss.act = 'clap';
        snd('fanfare');
        confetti(0);
      }],
    ],
  };

  /* The podium: before the questions, you behind it in a team hoodie and cap, hands on it, a cluster of microphones
     in front and the team's backdrop behind, cameras flashing. */
  SCENES.podium = {
    dur: 4.2,
    setup(sc) {
      const o = sc.o, t = TEAMS[o.team];
      const me = { x: FW / 2, y: 50.4, vx: 0, vy: 0, team: 0, role: 'QB', num: o.num, name: o.name, act: 'podium', face: Math.PI, hoodie: true };
      sc.me = me;
      sc.cap = `<small>Postgame · ${esc(o.head || '')}</small><b>${esc(o.name)} at the podium</b>`;
      return [me];
    },
    cues: [[0.3, () => snd('tick')], [1.1, () => snd('tick')], [2.4, () => snd('tick')]],
  };

  /* The hall of fame: a stage at midfield under the hall's board, your bust on a pedestal under a cloth in team colors,
     you beside it in a dark jacket. A drum roll, the cloth comes off, you wave to the applause. */
  SCENES.hof = {
    dur: 7.4,
    setup(sc) {
      const o = sc.o;
      const me = { x: FW / 2 - 0.7, y: 49.9, vx: 0, vy: 0, team: 0, role: 'QB', num: o.num, name: o.name, suit: true, act: 'stand', face: Math.PI, lift: 0.45 };
      sc.me = me;
      sc.cap = `<small>Hall of fame · class ${o.cls}</small><b>${esc(o.name)}</b><span>${esc(o.pos)} · ${o.seasons} season${o.seasons === 1 ? '' : 's'}${o.rings ? ` · ${o.rings} title${o.rings > 1 ? 's' : ''}` : ''}</span>`;
      return [me];
    },
    cues: [
      [1.3, () => snd('roll', { dur: 1.3 })],
      [2.7, sc => {
        snd('applause', { level: 0.85, dur: 3.6 });
        snd('fanfare');
        confetti(0);
        const c = $('#scn .cap');
        if (c) c.innerHTML = `<small>Hall of fame · class ${sc.o.cls}</small><b>${esc(sc.o.name)} is inducted</b><span>${esc(sc.o.verdict || '')}</span>`;
      }],
      [3.1, sc => (sc.me.act = 'wave')],
    ],
  };
  const esc = window.PG.esc;

  function endIntro() {
    if (G.state !== 'intro') return;
    scr.innerHTML = '';
    G.state = 'dead';
    banner('Kickoff', tname(G.first) + ' ball', 1500);
    const hol = G.env && G.env.holiday;
    if (hol && !G.holSaid) {
      // the booth's word for the day (captions only: the recorded voices have none)
      G.holSaid = 1;
      setTimeout(() => capSay({ thanks: 'Happy Thanksgiving. Football and a full plate: the best day of the year.', xmas: 'Merry Christmas from the stadium. Somebody is getting a gift today.', halloween: 'Halloween weekend, and plenty of costumes in the stands.' }[hol.k], 3.6), 5200);
    }
    cam.snap = true;
    if (!G.welcomed) welcome();
    startCall();
  }

  /* the stadium announcer welcomes everybody as the teams line up for the opening kick, and the crowd roars back */
  function welcome() {
    if (AUTO || QUIET || G.drill || !PG.audio || !PG.audio.pa) return;
    const a = PG.audio, home = TEAMS[G.tm[G.home || 0]], len = a.pa('Ladies and gentlemen, welcome to ' + home.name + ' football!', { announcer: true, wait: 0.3, clips: ['pa.welcome.' + vk(G.tm[G.home || 0])] });
    if (len) setTimeout(() => {
      if (G.ros && G.state !== 'menu' && G.state !== 'over') a.crowd.cheer(0.7, 2.5);
    }, Math.max(400, len * 1000 - 350));
  }

