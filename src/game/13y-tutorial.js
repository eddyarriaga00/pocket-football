/* src/game/13y-tutorial.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- the tutorial game (2.53) ----------
     The first game a new player plays, and one to play again whenever they like (the start menu's Tutorial tile, How to
     play). A real game on the easiest level with no flags, taught by doing: each control is explained on a short coach
     card the first time it is needed (the game waits under the card), then played at game speed. The tutorial makes
     sure every lesson comes up: once you have run and thrown it jumps ahead to a field goal, a score is followed by
     your kickoff, and the other side's drive is your defense lesson. It ends with what you learned and where to go
     next. Taught in the order the research on game tutorials gives: the core action first, one thing at a time, in
     the moment it is needed, in plain words, skippable and replayable. */
  const TUT_PIC = {
    field: '<rect x="3" y="14" width="66" height="30" rx="3" class="tf"/><rect x="61" y="14" width="8" height="30" class="te"/><path d="M14 29h36" class="ta"/><path d="M44 23l7 6-7 6" class="ta"/><path d="M32 14v30" class="tl"/><path d="M14 9h18" class="tl"/>',
    tap: '<circle cx="36" cy="28" r="15" class="tg"/><path d="M31 21v14l11-7z" class="tfi"/><circle cx="52" cy="44" r="5" class="tfi"/>',
    drag: '<circle cx="22" cy="30" r="9" class="tfi"/><path d="M30 30h26" class="ta"/><path d="M50 24l7 6-7 6" class="ta"/>',
    hold: '<circle cx="36" cy="28" r="15" class="tr"/><path d="M36 13a15 15 0 0114.3 10.4" class="trg"/><circle cx="36" cy="28" r="5" class="tfi"/>',
    swipe: '<circle cx="36" cy="46" r="6" class="tfi"/><path d="M36 40V10" class="ta"/><path d="M29 17l7-7 7 7" class="ta"/>',
    def: '<circle cx="26" cy="30" r="10" class="tr"/><circle cx="26" cy="30" r="4" class="tfi"/><path d="M38 30h18" class="ta"/><circle cx="60" cy="30" r="4" class="tx"/>',
    card: '<rect x="12" y="8" width="20" height="28" rx="3" class="tc"/><rect x="38" y="8" width="20" height="28" rx="3" class="tc on"/><path d="M17 28c3-2 3-10 9-10" class="ta"/><path d="M43 28c3-2 3-10 9-10" class="ta"/>',
  };
  const TUT_CARDS = {
    welcome: { pic: 'field', h: 'Your first game', t: ['Carry the ball into the end zone at the far end: a touchdown, 6 points.', 'You get four tries, called downs, to gain 10 yards. Make it and you get four more.'], go: 'Let’s play' },
    call: { pic: 'card', h: 'Pick a play', t: ['The first cards are your coach’s picks. Tap one to call it.', 'Runs hand the ball off; Short and Deep plays throw it.'] },
    snap: { pic: 'tap', h: 'Snap the ball', t: ['Tap SNAP to start the play. It stays red until your players are set: wait for green.'], key: ['snap', 'main'] },
    run: { pic: 'drag', h: 'A run', t: ['After the snap your running back has the ball. Drag anywhere to steer him.', 'Hold Sprint in the open. Juke or Spin dodges a tackler.'] },
    pass: { pic: 'hold', h: 'A pass', t: ['Each receiver gets a letter. Hold his letter or its button and a ring fills.', 'Let go in the green to complete it. The farther he is, the longer you hold.'] },
    downs: { pic: 'field', h: 'Downs', t: ['The bar at the top keeps count: “2nd & 6” is your second try, with 6 yards to go.', 'Gain the 10 and it is first down again.'] },
    jump: { pic: 'swipe', h: 'Jump ahead: a field goal', t: ['Fourth down near their end zone: kick it through the posts for 3 points.'] },
    kick: { pic: 'swipe', h: 'Kick it', t: ['After the count the snap comes on its own: then kick. Swipe up on the field toward the posts.', 'Swipe longer and faster for distance. Wait too long and the rush can block it.'], key: ['kick', 'main'], keyT: 'Or stop the marker in the green with' },
    ko: { pic: 'swipe', h: 'Your kickoff', t: ['After you score, you kick off. A long, quick swipe up kicks it deep.', 'Angle your swipe to place the ball left or right as your kicker runs up.'], key: ['kick', 'main'], keyT: 'Or stop the marker in the green with' },
    dcall: { pic: 'card', h: 'Now you defend', t: ['Pick a defense. Zone guards an area, Man follows one receiver, Blitz sends extra rushers.'] },
    def: { pic: 'def', h: 'Stop them', t: ['You play the defender with the ring: tap any defender to take him, or Switch for the one nearest the ball.', 'After the snap drag to chase the ball carrier, then tap Wrap to tackle (Dive reaches farther).'], key: ['def', 'wrap'] },
  };
  const tutSeen = k => !!(G.tut && G.tut.seen[k]);

  /* a coach card over the game: the game waits under it */
  function tutCard(k, then) {
    const c = TUT_CARDS[k], T = G.tut;
    T.seen[k] = true;
    T.card = k;
    G.paused = true;
    const keyH = c.key ? hintOf(c.key[0], c.key[1]) : '', n = Object.keys(T.seen).length;
    let el = $('#tutc');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tutc';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-live', 'polite');
      ($('#ov') || scr).parentNode.appendChild(el);
    }
    el.className = 'tutw' + (k === 'welcome' ? ' big' : '');  // a light backdrop: nothing under the card takes a tap while it is up
    el.innerHTML = `<div class="tutc"><div class="tcd"><svg class="tpic" viewBox="0 0 72 56" aria-hidden="true">${TUT_PIC[c.pic]}</svg><div><small>Tutorial · ${Math.min(n, 9)} of 9</small><b>${c.h}</b>${c.t.map(s => `<p>${s}</p>`).join('')}${keyH ? `<p class="tky">${c.keyT || 'Or press'} <kbd>${esc(keyH)}</kbd></p>` : ''}</div></div>
  <div class="tbt"><button class="go sm" id="tutok">${c.go || 'Got it'}</button><button class="btn2" id="tutsk">Skip tutorial</button></div></div>`;
    el.hidden = false;
    snd('tick');
    const ok = () => {
      el.hidden = true;
      T.card = null;
      G.paused = false;
      if (then) then();
    };
    $('#tutok').onclick = ok;
    /* a tap beside the card is a Got it too, and on a card that says to pick a play it picks the one tapped (2.71) */
    el.onclick = e => {
      if (e.target !== el) return;
      ok();
      if (k !== 'call' && k !== 'dcall' || $('#tutc') && !$('#tutc').hidden) return;
      const under = document.elementFromPoint(e.clientX, e.clientY), card = under && under.closest('#screen .card');
      if (card) card.click();
    };
    $('#tutsk').onclick = () => tutEnd(true);
    $('#tutok').focus({ preventScroll: true });
  }

  /* each frame, before the game steps: the lesson for what is on screen, the first time it comes up */
  function tutTick() {
    const T = G.tut;
    if (!T || T.card || T.over) return;
    const st = G.state, mine = G.poss === 0;
    if (st === 'over') return tutEnd(false);
    if (st === 'call' && mine && G.pendKO == null) {
      if (!tutSeen('welcome')) return tutCard('welcome', () => tutCard('call'));
      /* once you have run and thrown (or after six snaps), jump ahead to a field goal, unless you have kicked already */
      if (!tutSeen('kick') && G.try2 == null && G.patKick == null && ((T.ran && T.threw) || T.offN >= 6) && OFF.some(p => p.n === 'Field Goal')) {
        G.los = G.dir === 1 ? 80 : 20;
        G.down = 4;
        G.togo = 6;
        G.fd = G.los + G.dir * 6;
        updHud();
        return tutCard('jump', () => {
          scr.innerHTML = '';
          G.op = OFF.find(p => p.n === 'Field Goal');
          G.dp = cpuDef();
          begin();
        });
      }
      if (T.defN >= 3 && tutSeen('def')) return tutEnd(false);
    }
    if (st === 'call' && !mine && !tutSeen('dcall') && scr.querySelector('.card')) return tutCard('dcall');
    if (st === 'kickm' && !tutSeen('kick')) return tutCard('kick');
    if (st === 'pre' && koMine() && !tutSeen('ko')) return tutCard('ko');
    if (st === 'pre' && ps && (ps.mode === 'run' || ps.mode === 'pass') && !P.some(p => p.jog)) {
      if (mine) {
        if (T.prePs !== ps) {
          T.prePs = ps;
          T.offN = (T.offN || 0) + 1;
        }
        if (!tutSeen('snap')) return tutCard('snap', () => !tutSeen(ps.mode) && tutCard(ps.mode === 'run' ? 'run' : 'pass'));
        if (ps.mode === 'run' && !tutSeen('run')) return tutCard('run');
        if (ps.mode === 'pass' && !tutSeen('pass')) return tutCard('pass');
      } else {
        if (T.dpreP !== ps) {
          T.dpreP = ps;
          T.defN = (T.defN || 0) + 1;
        }
        if (!tutSeen('def')) return tutCard('def');
      }
    }
    if (st === 'live' && ps && mine) {
      if (ps.mode === 'run') T.ran = true;
      if (ps.thrown) T.threw = true;
    }
    if (st === 'dead' && mine && T.offN >= 1 && !tutSeen('downs') && G.pendKO == null && G.down > 1) return tutCard('downs');
    /* the other side has had three snaps and you have been through every lesson that came up: done, a moment after
       the whistle (or at the next play call) */
    if (T.defN >= 3 && tutSeen('def') && ((st === 'dead' && G.deadT < 0.6) || st === 'call')) return tutEnd(false);
  }

  /* the end: what was learned and where to go next (skipped: straight back to the menu) */
  function tutEnd(skipped) {
    const T = G.tut;
    if (!T || T.over) return;
    T.over = true;
    SET.tut = 1;
    save('pg.settings', SET);
    const el = $('#tutc');
    if (el) el.hidden = true;
    G.paused = false;
    G.state = 'over';
    P = [];
    ps = null;
    toMenu();
    if (skipped) return showMenu();
    snd('chime');
    const row = (pic, b, s) => `<div class="tre"><svg class="tpic sm" viewBox="0 0 72 56" aria-hidden="true">${TUT_PIC[pic]}</svg><div><b>${b}</b><span>${s}</span></div></div>`;
    scr.innerHTML = `<div class="menu read tutend"><h1 class="sm">You’re <em>ready</em></h1><p class="tag">That is the whole game. The rest is practice.</p>
  ${row('card', 'Call a play', 'Your coach’s picks come first')}${row('tap', 'Snap', 'When the button turns green')}${row('drag', 'Run', 'Drag to steer, Sprint in the open')}${row('hold', 'Pass', 'Hold the letter, let go in the green')}${row('swipe', 'Kick', 'Swipe up to kick. Angle to aim.')}${row('def', 'Defend', 'Switch, chase, Wrap to tackle')}
  <button class="go" id="tuc">Start a career</button><div class="row2"><button class="btn2" id="tua">Play it again</button><button class="btn2" id="tum">Menu</button></div>
  <p class="note">Every control is in How to play, and the Tutorial tile on the menu plays this game again.</p></div>`;
    $('#tuc').onclick = () => (PG.career ? PG.career.open() : showMenu());
    $('#tua').onclick = tutStart;
    $('#tum').onclick = showMenu;
  }

  function tutStart() {
    const me = SET.me || 0;
    snd('whistle');
    startGame({ a: me, b: (me + 5) % TEAMS.length, ql: 300, diff: 0, mode: 'tut', tut: true, env: { time: 'day', weather: 'clear' }, onEnd: () => tutEnd(false), onQuit: () => tutEnd(true) });
  }

  /* a new player is one who has never played the tutorial, any game, a career or a season */
  const tutNew = () => !SET.tut && !(PG.career && PG.career.summary()) && !(PG.season && PG.season.summary()) && !(PG.camp && PG.camp.data && Object.keys(PG.camp.data.best || {}).length);  // a drill played counts; only opening camp does not

  /* before a new player's first game anywhere: it is the tutorial (or skip it, once) */
  function tutFirst(go) {
    if (!tutNew()) return go();
    const ov = $('#ov');
    ov.hidden = false;
    ov.innerHTML = `<div class="dlg"><h3>Your first game is the tutorial</h3><p>About four minutes: every control, one at a time, in a real game.</p><button class="go sm" id="tfy">Play the tutorial</button><button class="btn2" id="tfn">Skip it</button></div>`;
    const close = () => {
      ov.hidden = true;
      ov.innerHTML = '';
    };
    $('#tfy').onclick = () => {
      close();
      tutStart();
    };
    $('#tfn').onclick = () => {
      close();
      SET.tut = 1;
      save('pg.settings', SET);
      go();
    };
  }
