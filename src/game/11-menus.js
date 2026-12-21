/* src/game/11-menus.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- UI ---------- */
  let bT, tT;

  function banner(big, sub, ms = 1600) {
    if (QUIET) return;
    if (big === 'Flag') G.flagT = performance.now() + ms + 600;  // the scoreboard says FLAG while the call is up (updHud)
    const b = $('#banner');
    /* 3.70: a touchdown's banner carries the scoring team's helmet, its band edged in the team's color */
    const tdT = /touchdown/i.test(big) && G.celeb && G.tm ? TEAMS[G.tm[G.celeb.team]] : null, hu = tdT && window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(tdT) : '';
    b.classList.toggle('td', !!hu);
    if (hu) b.style.setProperty('--tc', tdT.c1);
    b.innerHTML = `<b>${hu ? `<img class="bhm" src="${hu}" alt="">` : ''}${big}</b>${sub?`<span>${sub}</span>`:''}`;
    b.classList.add('on');
    clearTimeout(bT);
    bT = setTimeout(() => b.classList.remove('on'), ms);
  }

  function toast(t) {
    if (QUIET || AUTO) return;
    const b = $('#toast');
    b.textContent = t;
    b.classList.add('on');
    clearTimeout(tT);
    tT = setTimeout(() => b.classList.remove('on'), 1300);
  }

  let hudKey = '';

  const timeoutLabel = () => `Timeout · restore ${clockTxt(Math.ceil(G.clock + G.runoff - 1e-7))} · ${G.to[0]} left`;

  function updHud() {
    if (!G.ros && !G.netGuest) return;
    const pcs = pcShow() && G.pc !== undefined ? Math.max(0, Math.ceil(G.pc)) : -1;  // the play clock, on the scoreboard before every snap
    /* A flag on the field (1.104), the way a broadcast's score bar shows it: FLAG in the down cell from the moment one
       is thrown in a live play (a free play, a hold downfield, grounding, a block in the back) until the call has
       been announced */
    const flagUp = !!ps && ((G.state === 'live' || G.state === 'dead') && !!(ps.free || ps.dhold || ps.ground || ps.callBack)) || performance.now() < (G.flagT || 0);
    const s = Math.ceil(G.clock), ko = !!ps && ps.mode === 'ko', ln = G.lineFn ? G.lineFn(G.my, G.drill) : '', k = [G.state, G.runoff > 0, flagUp, pcs, G.pgr && G.pgr.n, G.score, G.q, s, G.poss, G.down, G.togo | 0, G.los | 0, ko, ln, G.drill && G.drill.left, G.drill && G.drill.reps.length, G.to, G.state === 'over' || G.state === 'replay'].join();
    if (k === hudKey) return;
    hudKey = k;
    const mine = $('#mine');
    mine.hidden = !ln || G.state === 'over' || G.state === 'replay';  // the result sheet and the replay badge take its place
    mine.textContent = ln + (pgAvg() ? ' · ' + pgAvg() : '');
    $('#s0').textContent = G.score[0];
    $('#s1').textContent = G.score[1];
    $('#qt').textContent = G.q > 4 ? 'OT' : ORD[G.q - 1];
    $('#clk').textContent = G.drill ? (G.drill.prac ? 'Rep ' + (G.drill.n - G.drill.left + 1) : Math.min(G.drill.n, G.drill.n - G.drill.left + 1) + '/' + G.drill.n) : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    if (G.drill) $('#qt').textContent = 'Rep';
    G.dnTxt = ko ? (ps.punt ? 'Punt return' : 'Kickoff') : downTxt();
    $('#dn').textContent = flagUp ? 'Flag' : G.dnTxt;
    const pcl = $('#pcl');
    pcl.hidden = pcs < 0;
    pcl.textContent = pcs >= 0 ? ':' + String(pcs).padStart(2, '0') : '';
    pcl.classList.toggle('lo', pcs >= 0 && pcs <= 5);
    $('#dn').classList.toggle('flag', flagUp);
    const capacity = G.q >= 5 && !G.mustWin ? 2 : 3;
    for (const t of [0, 1]) $('#a' + t).dataset.to = G.drill ? '' : '●'.repeat(G.to[t]) + '○'.repeat(Math.max(0, capacity - G.to[t]));
    const lineTO = $('#lineTO');
    lineTO.hidden = !regroupOK() || (G.state === 'call' && G.runoff > 0);
    if (!lineTO.hidden) lineTO.textContent = `Timeout · ${G.to[0]} left`;
    const tmo = $('#tmo');
    if (tmo && !G.netGuest) {
      tmo.hidden = !(G.runoff > 0 && G.to[0]);
      if (!tmo.hidden) tmo.textContent = timeoutLabel();
    }
    $('#sd0').classList.toggle('has', G.poss === 0);
    $('#sd1').classList.toggle('has', G.poss === 1);
  }

  /* Pinch zoom (2.54): allowed on the menus, for anyone who needs the text bigger; blocked in a game, where two
     fingers are steering and throwing (the viewport tag's scale, and touch-action on #app and .menu, via html.zm).
     Going back to max scale 1 also puts a zoomed page back to size as a game starts. */
  function zoomable(on) {
    document.documentElement.classList.toggle('zm', !!on);
    const m = document.querySelector('meta[name="viewport"]');
    if (m) m.setAttribute('content', on ? 'width=device-width,initial-scale=1,viewport-fit=cover' : 'width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover,user-scalable=no');
  }

  function toMenu() {
    dropBack();
    zoomable(true);
    bcHide();
    if ($('#cap')) $('#cap').classList.remove('on');
    if (PG.audio) PG.audio.scene('menu');
    clearTimeout(tipT);
    $('#tip').hidden = true;
    G = menuState(G.tm);
    P = [];
    ps = null;
    FX.length = 0;
    $('#hud').hidden = true;
    pad.innerHTML = '';
    pad.style.width = '';
    scr.innerHTML = '';
    setBrief('');
    $('#banner').classList.remove('on');
    $('#toast').classList.remove('on');  // a toast from the last play does not follow you to the menu
    $('#pgr').hidden = true;
    $('#meter').hidden = true;
    $('#rp').hidden = true;  // leaving in the middle of a replay used to leave its badge on the menu
    if ($('#tutc')) $('#tutc').hidden = true;  // a tutorial coach card does not follow you out of the game (3.02)
    const ov = $('#ov');
    if (!ov.hidden) {  // nor a pause or leave sheet: a friend's game ending under your "Leave the game?" left it over the result (3.02)
      ov.hidden = true;
      ov.innerHTML = '';
    }
    CONF.length = 0;
  }

  /* the top of the pause sheet: where the game stands, as on a scoreboard (badges, score, time outs left as dots,
     the quarter and clock between them, down and distance under). A drill shows its name and the reps left. */
  function pauseTop() {
    if (G.drill) return `<div class="pzs"><em>${esc(G.drill.title)} · ${G.drill.prac ? `${G.drill.reps.length} rep${G.drill.reps.length === 1 ? '' : 's'} run${G.lineFn && G.drill.reps.length ? ' · ' + esc(G.lineFn(G.my, G.drill)) : ''}` : `${G.drill.left} of ${G.drill.n} ${G.drill.left === 1 ? 'rep' : 'reps'} left`}</em></div>`;
    const s = Math.max(0, Math.ceil(G.clock)), side = t => {
      const tm = TEAMS[G.tm[t]], to = G.to ? G.to[t] : 0;
      const hu = window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(tm) : '';  // 3.62: the helmet, as on the result sheets
      return `<div class="mt${t === 0 ? ' me' : ''}">${hu ? `<i class="hm"><img src="${hu}" alt=""></i><em class="hab">${esc(tm.ab)}</em>` : `<i style="--c:${tm.c1};color:${inkOn(tm.c1)}">${esc(tm.ab)}</i>`}<b>${G.score[t]}</b><span class="tod" aria-label="${to} time outs left">${[0, 1, 2].map(i => `<u class="${i < to ? 'on' : ''}"></u>`).join('')}</span></div>`;
    };
    return `<div class="pzs"><div class="mu">${side(0)}<div class="mv">${G.ot ? 'OT' : 'Q' + Math.min(4, G.q)}<b>${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b></div>${side(1)}</div>${G.dnTxt ? `<em>${esc(G.dnTxt)}</em>` : ''}</div>`;
  }
  const sw = (id, label, on) => `<div class="opt"><span>${label}</span><button class="tog${on ? ' on' : ''}" id="${id}" role="switch" aria-checked="${!!on}" aria-label="${label}"><b>${on ? 'On' : 'Off'}</b><i></i></button></div>`;

  function openPause() {
    if (G.netGuest && G.state !== 'over') return netLeaveAsk();
    if (!G.ros || G.state === 'over' || G.paused) return;
    G.paused = true;
    if (PG.audio) PG.audio.muffle(true);  // the stadium goes dull and distant while the game is stopped
    const ov = $('#ov');
    ov.hidden = false;
    const draw = sure => {
      ov.innerHTML = sure
        ? `<div class="dlg"><h3>${G.drill?(G.drill.prac?'End practice?':'Leave drill?'):'Leave game?'}</h3><p>${G.drill?(G.drill.prac?'You will see how your reps went.':'This drill will not count. You can start it again.'):G.mode!=='exh'?'This game will not count. You can play it again.':'Your progress in this game will be lost.'}</p><button class="btn2 warn" id="pq2">${G.drill?(G.drill.prac?'End practice':'Leave drill'):'Leave game'}</button><button class="btn2" id="pk">Keep playing</button></div>`
        : `<div class="dlg"><h3>Paused</h3>${pauseTop()}${G.goalsFn?`<ul class="gl" style="margin:0 0 6px">${G.goalsFn(G.my).map(g=>`<li class="${g.ok?'ok':'no'}"><span>${g.d}</span></li>`).join('')}</ul>`:''}<button class="go sm" id="pr">Resume</button><div class="grp pzg">${sw('psn','Sound',SET.snd)}${sw('pan','Commentary',SET.ann!==false)}</div><button class="btn2 warn" id="pq">${G.drill?(G.drill.prac?'End practice':'Leave drill'):'Leave game'}</button></div>`;
      const on = (id, f) => {
        const el = $('#' + id);
        if (el) el.onclick = f;
      };
      on('pr', closePause);
      on('pk', () => draw(false));
      on('pq', () => draw(true));
      on('psn', () => {
        SET.snd = !SET.snd;
        save('pg.settings', SET);
        if (PG.audio) PG.audio.refresh();
        draw(false);
      });
      on('pan', () => {
        SET.ann = SET.ann === false;
        save('pg.settings', SET);
        if (PG.audio) PG.audio.refresh();
        draw(false);
      });
      on('pq2', () => {
        const cb = G.onQuit;
        closePause();
        toMenu();
        cb ? cb() : showMenu();
      });
    };
    draw(false);
  }

  function closePause() {
    $('#ov').hidden = true;
    $('#ov').innerHTML = '';
    G.paused = false;
    if (PG.audio) PG.audio.muffle(false);
  }

  $('#lineTO').onclick = () => act('timeout');
  $('#pz').onclick = openPause;

  /* Camera zoom. 1 is the standard view, bigger is closer. Players differ, so it goes from well back to right in: the
     two buttons under the scoreboard, the mouse wheel, or the minus and equals keys. */
  const ZOOMS = [0.6, 0.7, 0.8, 0.9, 1, 1.12, 1.25, 1.4, 1.6, 1.8];
  if (typeof SET.zoom !== 'number') SET.zoom = SET.camv === 'close' ? 1.25 : SET.camv === 'high' ? 0.8 : 1;  // the old three-way camera choice
  const zoomTxt = () => Math.round(SET.zoom * 100) + '%';

  function zoomBy(dir) {
    let i = 0;
    ZOOMS.forEach((v, k) => {
      if (Math.abs(v - SET.zoom) < Math.abs(ZOOMS[i] - SET.zoom)) i = k;
    });
    SET.zoom = ZOOMS[clamp(i + dir, 0, ZOOMS.length - 1)];
    save('pg.settings', SET);
    toast('Zoom ' + zoomTxt());
  }

  $('#zo').onclick = () => zoomBy(-1);
  $('#zi').onclick = () => zoomBy(1);
  let wheelT = 0;
  cv.addEventListener('wheel', e => {
    e.preventDefault();
    if (performance.now() - wheelT < 140 || G.state === 'menu') return;
    wheelT = performance.now();
    zoomBy(e.deltaY > 0 ? -1 : 1);
  }, { passive: false });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && G.ros && G.state !== 'over' && !AUTO && !window.PG_TEST) openPause();
  });  // PG_TEST: screenshots in the test pane hide the page

  /* the phone's back gesture (or the browser's Back) in a game opens the pause menu, instead of leaving the page and
     the game with it: a game puts one step in the page's history, and leaving the game takes it out again (2.71) */
  let backHeld = false, backGoing = false;  // backGoing: our step is being taken out; a game started meanwhile puts it back after
  function holdBack() {
    if (backHeld || AUTO || QUIET || window.PG_TEST) return;
    backHeld = true;
    if (backGoing) return;
    try {
      history.pushState({ pgGame: 1 }, '');
    } catch (_) {
      backHeld = false;
    }
  }
  function dropBack() {
    if (!backHeld) return;
    backHeld = false;
    if (backGoing) return;
    try {
      if (history.state && history.state.pgGame) {
        backGoing = true;
        history.back();
      }
    } catch (_) {}
  }
  addEventListener('popstate', () => {
    if (backGoing) {
      backGoing = false;
      if (backHeld) {
        backHeld = false;
        holdBack();
      }
      return;
    }
    if (!backHeld) return;
    backHeld = false;
    if (G.ros && G.state !== 'over' && G.state !== 'menu') {
      openPause();
      holdBack();
    }
  });

  /* turning the phone redraws everything at the new size (the layout itself is the stylesheet's) */
  addEventListener('orientationchange', () => setTimeout(() => {
    resize();
    G.pad = null;
  }, 120));

  function drawArt(c, pl, def, distance) {
    const x = c.getContext('2d'), w = c.width = 280, h = c.height = 200, sc = 7, ox = w / 2, oy = def ? h - 26 : h - 62, X = d => ox + d * sc, Y = d => oy - d * sc;
    x.fillStyle = '#104c40';
    x.fillRect(0, 0, w, h);
    // Five-yard turf bands and one-yard ticks stay aligned with the snap.
    x.fillStyle = '#155a49';
    for (let y = oy - 210; y < h; y += 70) x.fillRect(0, y, w, 35);
    x.fillStyle = 'rgba(255,255,255,.32)';
    for (let y = oy - 175; y < h; y += sc) {
      x.fillRect(0, y - 1, 7, 2);
      x.fillRect(w - 7, y - 1, 7, 2);
    }
    x.strokeStyle = 'rgba(255,255,255,.19)';
    x.lineWidth = 2;
    for (let y = oy - 175; y < h; y += 35) {
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(w, y);
      x.stroke();
    }
    x.strokeStyle = 'rgba(255,255,255,.6)';
    x.beginPath();
    x.moveTo(0, oy);
    x.lineTo(w, oy);
    x.stroke();
    // Use the same yard scale as the routes. Longer distances can fall outside the card.
    if (pl.cat !== 'special' && distance > 0 && Y(distance) >= 2) {
      x.fillStyle = '#ffda58';
      x.fillRect(0, Y(distance) - 2, w, 4);
    }
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const arrow = (pts, col, lw) => {
      x.strokeStyle = x.fillStyle = col;
      x.lineWidth = lw;
      x.beginPath();
      pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
      x.stroke();
      const n = pts.length, a = pts[n - 2], b = pts[n - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]);
      x.beginPath();
      x.moveTo(b[0] + Math.cos(an) * 9, b[1] + Math.sin(an) * 9);
      x.lineTo(b[0] + Math.cos(an + 2.3) * 8, b[1] + Math.sin(an + 2.3) * 8);
      x.lineTo(b[0] + Math.cos(an - 2.3) * 8, b[1] + Math.sin(an - 2.3) * 8);
      x.fill();
    };
    if (def) {
      for (const r of DEFR) {
        const a = pl.a[r] || 'rush', [dx, dy] = DPOS[r];
        if (a === 'rush') arrow([[X(dx), Y(dy)], [X(dx * 0.5), Y(-2)]], '#ff6b6b', 4);
        else if (a === 'man') {
          x.setLineDash([6, 6]);
          arrow([[X(dx), Y(dy)], [X(dx), Y(dy > 5 ? 4 : 0.5)]], '#d59bff', 3);
          x.setLineDash([]);
        } else {
          x.fillStyle = a.deep ? 'rgba(77,171,247,.5)' : 'rgba(255,255,255,.32)';
          x.beginPath();
          x.ellipse(X(clamp(a.z[0], -17, 17)), Y(Math.min(a.z[1], 22)), a.deep ? 38 : 30, a.deep ? 20 : 16, 0, 0, 7);
          x.fill();
        }
        x.fillStyle = '#fff';
        x.font = 'bold 17px sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('×', X(dx), Y(dy));
      }
      return;
    }
    if (pl.cat === 'special') {
      x.fillStyle = '#fff';
      x.font = '800 36px Archivo,Arial,sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(pl.quick ? pl.quick.toUpperCase() : pl.n === 'Punt' ? 'PUNT' : 'FG', ox, h / 2);
      return;
    }
    const f = FORM[pl.f];
    for (const r in f) {
      const [dx, dy] = f[r], nm = (pl.r || {})[r];
      if (pl.run && pl.run.who === r) arrow([[X(dx), Y(dy)], ...pl.run.path.map(([a, b]) => [X(a), Y(b)])], '#ffab54', 6);
      else if (nm && ROUTES[nm]) {
        const d = ROUTES[nm], s = d.abs ? 1 : dx < 0 ? 1 : -1;
        arrow([[X(dx), Y(dy)], ...d.p.map(([a, b]) => [X(dx + a * s), Math.max(8, Y(dy + b))])], pl.cat === 'run' ? 'rgba(255,255,255,.35)' : '#ffffff', pl.cat === 'run' ? 3 : 4);
      }
    }
    x.fillStyle = '#fff';
    for (const r of OLR) x.fillRect(X(OLX[r]) - 5, Y(-0.6) - 5, 10, 10);
    for (const r in f) {
      x.beginPath();
      x.arc(X(f[r][0]), Y(f[r][1]), 7, 0, 7);
      x.strokeStyle = '#072d2c';
      x.lineWidth = 4;
      x.stroke();
      x.fill();
    }
  }

  function coachReason(p) {
    if (p.quick === 'kneel') return 'Run out the clock with the lead.';
    if (p.quick === 'spike') return 'Stop the clock for the next snap.';
    if (p.n === 'Field Goal') return 'In kicking range for three points.';
    if (p.n === 'Punt') return 'Pin them back on fourth down.';
    if (p.cat === 'rpo') return 'Read the defense before committing to the run or pass.';
    if (p.cat === 'run' && G.down === 4) return 'Go for the first down on the ground.';
    if (p.cat === 'run') return G.togo <= 3 ? 'Only a few yards needed. Keep it on the ground.' : 'Use the ground game to set up a shorter next down.';
    for (const [role, route] of Object.entries(p.r || {})) {
      const path = ROUTES[route], start = FORM[p.f]?.[role];
      if (start && path?.p.some(([, y]) => y + start[1] >= G.togo)) {
        const target = G.try2 != null || G.togo >= (G.dir > 0 ? 100 - G.los : G.los) ? 'the goal line' : 'the first-down marker';
        const receiver = { X: 'wideout', Z: 'wideout', S: 'slot receiver', S2: 'slot receiver', TE: 'tight end', TE2: 'tight end', RB: 'back', FB: 'fullback' }[role] || role;
        return `The ${receiver}’s ${RNAME[route] || route} reaches ${target}.`;
      }
    }
    return 'Look for a short completion and yards after the catch.';
  }

  /* The play-call sheet. side: 'off' (your offense), 'def' (your defense), 'qb' (a career quarterback: the coach sends
     his call). Three plays show at a time, in a row you swipe (or scroll, or page with the arrows) for more: on the
     Coach tab the first three are the coach's three likeliest calls for this down, distance and score, then the rest of
     what he would call, in order. The other tabs hold every play of one kind, best first. */
  function showCall(side) {
    const off = side !== 'def', qbSide = side === 'qb';
    let ranked;
    if (side === 'def') ranked = rankDef();
    else if (!qbSide) ranked = rankOff(0);
    else {
      // the coach's call and two others of a different kind, from other formations where he can
      const cats = G.op.cat === 'run' ? ['short', G.togo > 6 ? 'deep' : 'short'] : G.op.cat === 'deep' ? ['run', 'short'] : ['run', 'deep'];
      if (G.down >= 3 && G.togo > 5) cats[cats.indexOf('run') < 0 ? 0 : cats.indexOf('run')] = 'short';
      if (G.op.cat !== 'rpo' && G.down <= 3 && G.togo >= 3 && G.togo <= 10 && Math.random() < 0.25) cats[1] = 'rpo';
      const picked = [G.op], skip = Math.random() < 0.75 ? OFF.filter(p => p.gadget) : [];  // a trick play is offered now and then, not every series
      for (const c of cats) {
        const p = pickOff(0, c, Math.random, { star: G.lock, not: [...picked, ...skip], f: G.op.f });
        if (p) picked.push(p);
      }
      // his call and two others first, then anything else in the book, in the order he would call it
      ranked = [...picked, ...rankOff(0).filter(p => !picked.includes(p) && p.cat !== 'special')];
    }
    const top = ranked[0], order = new Map(ranked.map((p, i) => [p, i]));
    const mine = off && !qbSide && PG.playbook ? PG.playbook.calls() : [];  // the player's own plays (2.39)
    const cats = off ? [['coach', 'Coach'], ['saved', 'Favorites'], ...(mine.length ? [['mine', 'Mine']] : []), ['run', 'Run'], ['rpo', 'RPO'], ['short', 'Short'], ['deep', 'Deep'], ...(qbSide || G.try2 != null ? [] : [['special', 'Special']])] : null;  // no kicks on a two-point try
    let cat = 'coach', fm = 'all';
    /* 2.7: three hundred plays more, so a filter under the tabs: the formation on offense, the kind of call on
       defense. The coach's tab keeps to his dozen best for the moment; the whole book is under the other tabs. */
    const FMS = off ? [['all', 'All'], ...Object.keys(FNAME).map(f => [f, FNAME[f].replace(/^Gun /, '')])] : [['all', 'All'], ['zone', 'Zone'], ['man', 'Man'], ['blitz', 'Blitz']];
    const rushOf = d => +((/rush (\d+)/.exec(d.d || '') || [])[1] || 4);
    const fmOk = p => fm === 'all' || (off ? p.f === fm : fm === 'blitz' ? rushOf(p) >= 5 : fm === 'man' ? /^Man|man under/i.test(p.d || '') : !/^Man/.test(p.d || '') && /zone|Zone/.test(p.d || ''));
    const saved = new Set(Array.isArray(SET.favoritePlays) ? SET.favoritePlays : []);
    const tag = (p, i) => cat === 'coach' || !off ? (i < 3 ? `<em>${['Coach’s pick', '2nd pick', '3rd pick'][i]}</em>` : '') : p === top ? '<em>Coach’s pick</em>' : '';
    const draw = () => {
      const all = !off || cat === 'coach' ? ranked : cat === 'saved' ? OFF.filter(p => saved.has(p.n) && (!(qbSide || G.try2 != null) || !['special', 'fake'].includes(p.cat))) : cat === 'mine' ? mine : OFF.filter(p => p.cat === cat || (cat === 'special' && p.cat === 'fake')).sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999));
      let list = all.filter(fmOk);
      if (off && cat === 'coach') list = list.slice(0, 12);
      if (!list.length && cat !== 'saved') list = all.slice(0, 12);  // nothing of that kind here: the best of the rest
      const card = (p, i) => {
        const call = `<button class="card${p===top?' sug':''}"><canvas></canvas>${tag(p,i)}<b>${esc(p.n)}</b><small>${esc(p.n==='Field Goal'&&G.patKick==null?(fckNow()?`Fair catch kick · ${Math.round((G.poss===0?100-G.los:G.los)+10)} yards · 3 points`:`${Math.round((G.poss===0?100-G.los:G.los)+17)} yards · 3 points`):p.quick==='kneel'&&(G.poss===0?G.los:100-G.los)<=1?'From your own 1: a safety':p.d||FNAME[p.f]||'')}</small></button>`;  // a field goal says how far it is (3.05)
        if (!off || p.mine) return call;
        return `<div class="callchoice">${call}<button class="favplay" data-fav="${i}" aria-label="Favorite ${esc(p.n)}" aria-pressed="${saved.has(p.n)}">${saved.has(p.n) ? '★ Saved' : '☆ Save'}</button></div>`;
      };
      scr.innerHTML = `<div class="sheet call"><div class="shd"><b>${side==='def'?'Set the defense':side==='qb'?'Coach sends in':'Call your play'}</b><span>${G.timeoutTaken?'Timeout · ':side!=='def'&&hurry(G.poss)?'No huddle · ':''}${downTxt()}</span></div>${G.runoff>0&&G.to[0]>0&&!G.lock&&!G.drill?`<button class="btn2" id="tmo" style="margin:0 0 8px">${timeoutLabel()}</button>`:''}${youChallenge()?`<button class="btn2" id="chal" style="margin:0 0 8px">Challenge the spot · ${G.chal?G.chal[0]:2} left</button>`:''}${G.drill?.lastSituation ? '<button class="btn2" id="repeatRep">Repeat this situation</button>' : ''}${off?`<div class="tabs">${cats.map(([k,l])=>`<button data-c="${k}" class="${k===cat?'on':''}">${l}</button>`).join('')}</div>`:''}<div class="fms" role="group" aria-label="${off ? 'Formation' : 'Kind of call'}">${FMS.map(([k, l]) => `<button data-fm="${k}" class="${k === fm ? 'on' : ''}" aria-pressed="${k === fm}">${l}</button>`).join('')}${side === 'def' && G.lock ? '<button id="dauto" class="dauto">Coach calls it</button>' : ''}</div>${off && cat === 'coach' && list[0] ? `<p class="note callwhy"><b>${esc(list[0].n)}</b> · ${esc(coachReason(list[0]))}</p>` : ''}${cat === 'saved' && !list.length ? '<p class="note">No favorites for this selection. Tap ☆ Save under a play to keep it here.</p>' : ''}<div class="grid row" id="crow">${list.map(card).join('')}</div><div class="pgbar"><button class="pgb" id="pgL" aria-label="Previous plays">‹</button><span id="pgN"></span><button class="pgb" id="pgR" aria-label="More plays">›</button></div></div>`;
      if ($('#repeatRep')) $('#repeatRep').onclick = () => {
        const last = G.drill.lastSituation, op = practicePlay(last.play);
        if (!op) return;
        G.op = op;
        G.dp = DEFN(last.dcall) || cpuDef();
        G.flipNext = last.flip;
        begin(true);
      };
      pager($('#crow'), list, side === 'def', G.try2 != null ? Math.abs(G.los - (G.poss ? 0 : 100)) : G.togo);
      scr.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => {
        const name = list[+b.dataset.fav].n;
        if (saved.has(name)) saved.delete(name);
        else saved.add(name);
        SET.favoritePlays = [...saved];
        save('pg.settings', SET);
        if (cat === 'saved') {
          const x = $('#crow').scrollLeft;
          draw();
          $('#crow').scrollLeft = x;
          (scr.querySelector(`[data-fav="${b.dataset.fav}"]`) || scr.querySelector('[data-c="saved"]')).focus({ preventScroll: true });
        } else {
          b.setAttribute('aria-pressed', String(saved.has(name)));
          b.textContent = saved.has(name) ? '★ Saved' : '☆ Save';
        }
      });
      scr.querySelectorAll('.card').forEach((el, i) => {
        el.onclick = () => {
          if (G.net && NET.pick) return netPicked(list[i]);  // head to head: the other coach's call comes over the link
          if (side === 'off') {
            G.op = list[i];
            G.dp = cpuDef();
          } else if (side === 'qb') G.op = list[i];
          else G.dp = list[i];
          begin();
        }
      });
      scr.querySelectorAll('.fms button').forEach(b => b.onclick = () => {
        fm = b.dataset.fm;
        const x = scr.querySelector('.fms').scrollLeft;
        draw();
        scr.querySelector('.fms').scrollLeft = x;
      });
      scr.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
        cat = b.dataset.c;
        draw();
        const t = scr.querySelector(`.tabs button[data-c="${cat}"]`);
        if (t && document.activeElement !== t && GP.on) gpFocus(t);  // a controller keeps its place on the tabs
      });
      const da = $('#dauto');
      if (da) da.onclick = () => {
        // back to watching their drives with the coach's calls; Settings turns it on again
        SET.calld = false;
        save('pg.settings', SET);
        toast('The coach calls the defense · Settings to change it');
        G.dp = cpuDef();
        begin();
      };
      const tmo = $('#tmo');
      if (tmo) tmo.onclick = () => {
        act('timeout');
        const label = $('.sheet.call .shd span');
        if (label && G.timeoutTaken) label.textContent = 'Timeout · ' + downTxt();
      };
      const ch = $('#chal');
      if (ch) ch.onclick = () => {
        resolveChallenge(0);
        startCall();  // the down, the distance, even the side of the ball may have changed
      };
    };
    draw();
  }

  /* A row of cards three at a time: swipe it, scroll it with a mouse wheel (up and down turn into across), or page it
     with the arrows under it, which also say where you are ("4–6 of 49"). */
  function pager(row, plays, defense, distance) {
    const n = plays.length, canvases = row.querySelectorAll('.card canvas');
    const painted = new Set();
    const L = $('#pgL'), R = $('#pgR'), N = $('#pgN');
    const perOf = () => parseInt(getComputedStyle(row).getPropertyValue('--per'), 10) || 3;  // three on a phone held upright, five on a wide screen
    const step = () => {
      const c = row.querySelector('.card');
      return c ? c.offsetWidth + parseFloat(getComputedStyle(row).columnGap || 8) : row.clientWidth / perOf();
    };
    const upd = () => {
      const per = perOf(), i = Math.round(row.scrollLeft / step()), a = Math.min(n, i + 1), b = Math.min(n, i + per);
      // Paint the visible cards and a buffer on either side. Cover a landscape
      // page too, so rotating a stationary phone needs no scroll to fill it.
      for (let k = Math.max(0, i - 1); k < Math.min(n, i + Math.max(5, per) + 1); k++) {
        if (painted.has(k)) continue;
        drawArt(canvases[k], plays[k], defense, distance);
        painted.add(k);
      }
      N.textContent = n <= per ? `${n} play${n === 1 ? '' : 's'}` : `${a}–${b} of ${n}`;
      L.setAttribute('aria-disabled', i <= 0 ? 'true' : 'false');
      R.setAttribute('aria-disabled', b >= n ? 'true' : 'false');
    };
    /* a page along, eased over a fifth of a second; the browser's own smooth scroll did not move a snapping row at all */
    const slide = x => {
      x = clamp(x, 0, row.scrollWidth - row.clientWidth);
      const x0 = row.scrollLeft, t0 = performance.now(), me = (row.sl = (row.sl || 0) + 1);
      row.style.scrollSnapType = 'none';
      const end = () => {
        if (row.sl !== me) return;
        row.sl++;
        row.scrollLeft = x;
        row.style.scrollSnapType = '';
        upd();
      };
      const f = now => {
        if (row.sl !== me) return;
        const u = Math.min(1, (now - t0) / 220);
        row.scrollLeft = x0 + (x - x0) * (1 - Math.pow(1 - u, 3));
        if (u < 1) requestAnimationFrame(f);
        else end();
      };
      requestAnimationFrame(f);
      setTimeout(end, 400);  // where frames are not running (a background tab), it still lands
    };
    const go = d => slide((Math.round(row.scrollLeft / step() / perOf()) + d) * perOf() * step());
    L.onclick = () => go(-1);
    R.onclick = () => go(1);
    row.addEventListener('scroll', upd, { passive: true });
    let acc = 0, lock = 0;
    row.addEventListener('wheel', e => {
      // a mouse wheel or a two-finger swipe turns pages: a small nudge on a snapping row would only spring back
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) e.preventDefault();
      else return;  // sideways swipes scroll the row natively
      acc += d;
      if (performance.now() < lock || Math.abs(acc) < 30) return;
      go(acc > 0 ? 1 : -1);
      acc = 0;
      lock = performance.now() + 320;
    }, { passive: false });
    row.pageBy = go;
    row.pageTo = i => {
      // the page holding card i (the controller's ring): scrolling it just into view would snap back to the page before
      const per = perOf(), x = Math.floor(i / per) * per * step();
      if (Math.abs(row.scrollLeft - x) > 2) slide(x);
    };
    row.per = perOf;
    upd();
  }

  /* every team, grouped by conference and division, for the team pickers */
  /* every team by conference and division; with `conf` only that conference's sixteen (the screen draws the two
     conferences as chips) */
  const confSeg = (id, conf) => `<div class="seg" id="${id}">${PG.data.CONF.map((c, ci) => `<button data-c="${ci}" class="${ci === conf ? 'on' : ''}">${c}</button>`).join('')}</div>`;
  const teamGrid = (sel, conf) => PG.data.CONF.map((c, ci) => conf != null && ci !== conf ? '' : (conf != null ? '' : `<h3 class="tgh">${c} Conference</h3>`) + PG.data.DIV.map((d, di) => `<small class="tgd">${c} ${d}</small>`
    + TEAMS.map((t, i) => [t, i]).filter(([t]) => t.conf === ci && t.div === di).map(([t, i]) => tmBtn(t, i, i === sel)).join('')).join('')).join('');

  /* 3.59: the team's helmet beside its name (a color bar where the 3D view is not loaded) */
  const tmIcon = t => {
    const u = window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(t) : '';
    return u ? `<i class="hi"><img src="${u}" alt=""></i>` : '<i></i>';
  };
  const tmBtn = (t, i, on) => `<button class="tm ${on?'on':''}" data-i="${i}" style="--c:${t.c1}">${tmIcon(t)}<b>${esc(t.city)}</b><span>${esc(t.name)}</span><u>${t.ovr}</u></button>`;

  /* small pictures for the menu: a mode's own picture, or the badge of the team a saved career or season is with */
  const MENU_ICON = {
    tut: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3L1.5 8.5 12 14l10.5-5.5z"/><path d="M5.5 11.2v4.3c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-4.3L12 14.6z"/></svg>',  // the tutorial (2.53)
    kit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 3l3.500 2 3.500-2 5.500 4-2.800 3.600-2.200-1.400V21H8V9.200L5.800 10.600 3 7z"/></svg>',
    career: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-4.6 3.4-7.5 8-7.5s8 2.9 8 7.5z"/></svg>',
    season: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 01-4 4.9V16h3v3H8v-3h3v-3.1A5 5 0 017 8zM3 4.5h3V9a3.5 3.5 0 01-3-3.4zm18 0v1.1A3.5 3.5 0 0118 9V4.5z"/></svg>',
    exh: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 21C0 10 10 0 21 3c3 11-7 21-18 18Z M8 16l8-8 M8 12l4 4 M12 8l4 4"/></g></svg>',
    camp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14zm0 3a4 4 0 100 8 4 4 0 000-8zm0 2.500a1.500 1.500 0 110 3 1.500 1.500 0 010-3z"/></svg>',
    set: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h9v2H4zm13 0h3v2h-3zm-3-2h2v6h-2zM4 16h3v2H4zm7 0h9v2h-9zm-3-2h2v6H8z"/></svg>',
    how: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-1 15h2v2h-2zm1.200-11c2.100 0 3.600 1.300 3.600 3.200 0 1.400-.7 2.200-1.900 3-.9.600-1.100.9-1.100 1.800h-2c0-1.600.4-2.300 1.600-3.100.900-.6 1.300-1 1.300-1.700s-.600-1.200-1.500-1.200-1.600.5-1.800 1.500l-2-.5C8.800 7.100 10.200 6 12.200 6z"/></svg>',
    online: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm6.900 9h-3a15.600 15.600 0 00-1.400-6.300A8 8 0 0118.900 11zM12 4.100c.900 1.100 1.800 3.400 2 6.900h-4c.200-3.500 1.100-5.800 2-6.900zM9.500 4.700A15.600 15.600 0 008.100 11h-3a8 8 0 014.400-6.300zM5.100 13h3a15.600 15.600 0 001.400 6.300A8 8 0 015.100 13zm6.900 6.900c-.900-1.100-1.800-3.400-2-6.900h4c-.200 3.500-1.100 5.800-2 6.900zm2.500-.600a15.600 15.600 0 001.400-6.300h3a8 8 0 01-4.400 6.300z"/></svg>',
    mile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.900 6.300 6.800.7-5.100 4.600 1.500 6.800L12 16.900 5.900 20.400l1.500-6.800L2.300 9l6.800-.7z"/></svg>',
    hall: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l10 5v2H2V7zM4 11h3v7H4zm6.500 0h3v7h-3zM17 11h3v7h-3zM2 20h20v2H2z"/></svg>',
  };
  const menuBadge = (i, kind) => {
    const t = i != null && TEAMS[i];
    const hu = t && window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(t) : '';  // 3.78: the team's helmet, as in the pickers
    return hu ? `<u class="mi hm" aria-label="${esc(t.ab)}"><img src="${hu}" alt=""></u>` : t ? `<u class="mi tb" style="--c:${t.c1};color:${inkOn(t.c1)}">${esc(t.ab)}</u>` : `<u class="mi">${MENU_ICON[kind]}</u>`;
  };

  /* A big picture of a player for the open part of a short screen on a tall phone: he stands in a pool of light in
     his team's color, a caption under his feet. Hidden on a short phone, where there is no room for him (css). */
  function heroHtml(team, home, num, look, cap) {
    const url = team && PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(team, home, num, look || null, 600) : null;
    return url ? `<div class="mhero" style="--c:${team.c1}"><img src="${url}" alt="">${cap ? `<span class="hcap">${cap}</span>` : ''}</div>` : '';
  }

  /* The title screen (1.27): the first thing on screen when the game opens. The stadium, the name coming in a word at
     a time, and one thing to do. The tap is also what lets a browser start the music. Not shown again after that,
     and not at all when the page is opened for testing (?test), where the menu is wanted at once. */
  /* the account, top right of the menu: your initials and name once signed in (a dot says whether your save is in it),
     Sign in until then */
  function acctChip() {
    const u = PG.account.user(), st = PG.account.status();
    return u ? `<button class="tacct in" id="mA" aria-label="Your account"><i data-st="${st}">${esc(PG.account.initials(u.name || u.email))}</i><span>${esc(String(u.name || 'Account').split(/\s+/)[0].slice(0, 12))}</span></button>`
      : '<button class="tacct" id="mA"><span>Sign in</span></button>';
  }

  let titled = /[?&]test\b/.test(location.search);

  function showTitle() {
    if (titled) return showMenu();
    toMenu();
    scr.innerHTML = `<button class="title" id="ts" aria-label="PocketFootball. Start"><small>v${esc(PG.data.VERSION)}</small><div class="tl"><span>Pocket</span><em>Football</em><i></i></div><p>Full 11-on-11 football, built for one hand.</p><div class="tgo">Tap to start</div></button>`;
    $('#ts').onclick = () => {
      titled = true;
      showMenu(true);
    };
  }

  function showMenu(intro) {
    PG.rosterYear = 0;  // outside a career or a season the rosters are the first year's
    toMenu();
    G.env = menuEnv();  // the stadium behind the menus: a clear night, or the one picked in Settings
    const nbNum = s => s.replace(/\b(season|week|year) (\d+)/gi, '$1\u00a0$2');  // "season 1" stays on one line (3.16)
    const cs = PG.career && PG.career.summary(), camp = PG.camp, offer = !!camp && camp.fresh() && !cs && !(PG.season && PG.season.summary());
    const ss = PG.season && PG.season.summary(), st = ss && PG.season.data ? PG.season.data.team : null;
    // the hero: your career player if there is one, else your season's team, else your team in the settings
    const cd = cs && PG.career.data, hi = cd ? cd.team : st != null ? st : SET.me || 0;
    /* The start menu (1.27, redrawn): the wordmark over the stadium, then down where the thumb is a featured card
       for your career with your player standing in it, the other modes as tiles two across, and a bar of small
       things along the bottom. `intro` is the first showing after the title screen: everything rises in. */
    const strip = s => String(s || '').replace(/^Continue:\s*/, ''), hw = PG.locker ? PG.locker.worn(hi) : '', url = PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(hw ? { ...TEAMS[hi], alt: hw } : TEAMS[hi], true, cd ? cd.num : 12, cd ? cd.look : null, 600) : null;  // in the jersey you wear for that team
    const helmet = !url && PG.r3d?.helmetIcon?.(TEAMS[hi]);
    const tile = (id, badge, name, sub) => `<button class="mtile" id="${id}">${badge}<b>${name}</b><span>${sub}</span></button>`;
    const bar = (id, icon, label) => `<button id="${id}">${icon}<span>${label}</span></button>`;
    scr.innerHTML = `<div class="menu home v2 fill${intro === true ? ' in' : ''}"><header class="mtop"><div><h1>Pocket <em>Football</em></h1>${PG.milestones && PG.milestones.title ? `<button class="utl" id="mU" aria-label="Your title: ${esc(PG.milestones.title())}. Change it">${esc(PG.milestones.title())}</button>` : ''}</div>${PG.account ? acctChip() : `<small>v${esc(PG.data.VERSION)}</small>`}</header>${PG.account ? PG.account.card() : ''}${PG.daily ? PG.daily.strip() : ''}
  ${tutNew()?'<div class="offer"><b>New here?</b><span>Your first game is the tutorial: every control, one at a time, in a real game.</span><div class="row2"><button class="go sm" id="oY">Play the tutorial</button><button class="btn2" id="oN">Skip it</button></div></div>':offer?'<div class="offer"><b>First time here?</b><span>Training camp teaches passing, running and tackling in three short drills.</span><div class="row2"><button class="go sm" id="oY">Start camp</button><button class="btn2" id="oN">Not now</button></div></div>':''}
  ${liveStrip()}<button class="hcard" id="mC" style="--c:${TEAMS[hi].c1}">${url ? `<img src="${url}" alt="">` : helmet ? `<img class="teamHelmet" src="${helmet}" alt="">` : ''}<span class="hk">Career</span><b${cd && Math.max(...cd.name.split(/[\s-]/).map(w => w.length)) > 8 ? ` class="long" style="--n:${Math.max(...cd.name.split(/[\s-]/).map(w => w.length))}"` : ''}>${cd ? esc(cd.name) : 'Start a career'}</b><span class="hs">${cd ? nbNum(esc(strip(cs).replace(cd.name + ' · ', ''))) : 'Build your quarterback.'}</span><span class="hgo">${cd ? 'Continue' : 'Begin'} ›</span></button>
  <div class="mgrid">${tile('mSe', menuBadge(st, 'season'), 'Season', ss ? nbNum(esc(strip(ss).split(' · ').slice(1).join(' · ').replace(/season (\d+), (.)/, (m, y, c) => 'Year ' + y + ' · ' + c.toUpperCase()))) : '17 games + playoffs')}${tile('mE', menuBadge(null, 'exh'), 'Exhibition', 'Pick two teams')}${camp ? tile('mT', menuBadge(null, 'camp'), 'Training camp', esc(camp.summary().split(' · ').pop())) : ''}${PG.online ? tile('mO', menuBadge(null, 'online'), 'Online', 'Chat or play a friend') : ''}${tile('mTu', menuBadge(null, 'tut'), 'Tutorial', SET.tut ? 'Replay the basics' : 'Start here · 4 minutes')}</div>
  <nav class="mbar">${bar('mS', MENU_ICON.set, 'Settings')}${bar('mH', MENU_ICON.how, 'How to play')}${PG.milestones ? bar('mM', MENU_ICON.mile, esc(PG.milestones.summary())) : ''}${PG.locker ? bar('mJ', MENU_ICON.kit, esc(PG.locker.summary())) : ''}${PG.career && PG.career.hall ? bar('mF', MENU_ICON.hall, 'Hall of fame') : ''}</nav>${SET.seen !== VERSION ? `<button class="wnp" id="mWn"><i class="ndot"></i><b>New in v${VERSION}</b><span>${esc(String(NEWS[0][2][0]).replace(/<[^>]+>/g, '').split(/[:.]/)[0])}</span><u>›</u></button>` : ''}</div>`;
    /* the offer is for the first look at the menu: any choice here answers it */
    const go = f => () => {
      if (camp) camp.seen();
      f();
    };
    /* a new player's first game is the tutorial (2.53): any of these asks first, once */
    $('#mC').onclick = go(() => tutFirst(() => PG.career ? PG.career.open() : showExh()));
    $('#mSe').onclick = go(() => tutFirst(() => PG.season ? PG.season.open() : showExh()));
    $('#mE').onclick = go(() => tutFirst(showExh));
    liveStripOn(showMenu);
    $('#mTu').onclick = go(tutStart);
    if (camp) $('#mT').onclick = go(camp.open);
    if (PG.online) $('#mO').onclick = go(PG.online.open);
    if (tutNew()) {
      $('#oY').onclick = go(tutStart);
      $('#oN').onclick = go(() => {
        SET.tut = 1;
        save('pg.settings', SET);
        showMenu();
      });
    } else if (offer) {
      $('#oY').onclick = go(camp.open);
      $('#oN').onclick = go(showMenu);
    }
    $('#mS').onclick = showSettings;
    $('#mH').onclick = showHow;
    if (PG.milestones) $('#mM').onclick = PG.milestones.open;
    if ($('#mU')) $('#mU').onclick = () => PG.milestones.open('ti');
    if ($('#mJ')) $('#mJ').onclick = PG.locker.open;
    if ($('#mD')) $('#mD').onclick = PG.daily.open;
    if ($('#mWn')) $('#mWn').onclick = () => showNews(showMenu, 'Menu');
    if ($('#mF')) $('#mF').onclick = go(() => PG.career.hall());
    if ($('#mA')) $('#mA').onclick = () => PG.account.open(showMenu);
    if (PG.account) PG.account.wire(showMenu);
  }

  /* ---------- the team editor ----------
     Any team can be renamed on this device: its city, nickname, short name and two colors. The game ships with its own
     names; what you type is kept in this browser only (pg.teams) and goes nowhere else. A team whose nickname you
     change loses its recorded calls (the booth would still say the old one), so the commentators leave its name out. */
  const TEAM0 = TEAMS.map(t => ({ city: t.city, name: t.name, ab: t.ab, c1: t.c1, c2: t.c2 }));

  function applyTeams() {
    const o = load('pg.teams', {}) || {};
    TEAMS.forEach((t, i) => {
      Object.assign(t, TEAM0[i], o[i] || {});
      t.custom = !!o[i] && t.name !== TEAM0[i].name;
    });
  }
  applyTeams();

  function showTeams(sel, back, conf = TEAMS[sel].conf) {
    back = back || showSettings;
    const o = load('pg.teams', {}) || {}, t = TEAMS[sel], clean = (v, n) => String(v || '').replace(/[<>&"]/g, '').trim().slice(0, n);
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ ${back === showSettings ? 'Settings' : 'Back'}</button><h1 class="sm">Edit <em>teams</em></h1>
  <p class="tag">Rename any team on this device: what you type stays in this browser, and every mode (your career too) uses it. Pick a team, change it, save.</p>
  <div class="ted" style="--c:${t.c1}"><i></i><div><b>${esc(t.city)} ${esc(t.name)}</b><span>${esc(t.ab)} · ${PG.data.CONF[t.conf]} ${PG.data.DIV[t.div]}${o[sel] ? ' · renamed' : ''}</span></div></div>
  <div class="cols"><div><label class="lbl" for="tc">City</label><input id="tc" maxlength="16" autocomplete="off" value="${esc(t.city)}"></div>
  <div><label class="lbl" for="tn">Nickname</label><input id="tn" maxlength="14" autocomplete="off" value="${esc(t.name)}"></div></div>
  <div class="cols" style="margin-top:8px"><div><label class="lbl" for="ta">Short name</label><input id="ta" maxlength="3" autocomplete="off" value="${esc(t.ab)}"></div>
  <div class="cols"><div><label class="lbl" for="t1">Jersey</label><input id="t1" type="color" value="${t.c1}"></div><div><label class="lbl" for="t2">Trim</label><input id="t2" type="color" value="${t.c2}"></div></div></div>
  <div class="row2"><button class="go sm" id="tsv">Save</button><button class="btn2" id="trs"${o[sel] ? '' : ' disabled'}>Back to ${esc(TEAM0[sel].name)}</button></div>
  <h2>Teams</h2>${confSeg('tcf', conf)}<div class="teams" id="tlist">${teamGrid(sel, conf)}</div>
  ${Object.keys(o).length ? '<button class="btn2 warn" id="tra" style="margin-top:12px">Put every team back</button>' : ''}</div>`;
    $('#bk').onclick = () => back();
    scr.querySelectorAll('#tlist .tm').forEach(b => b.onclick = () => showTeams(+b.dataset.i, back));
    scr.querySelectorAll('#tcf button').forEach(b => b.onclick = () => {
      snd('tick');
      keepScroll(() => showTeams(sel, back, +b.dataset.c));
    });
    $('#tsv').onclick = () => {
      const v = { city: clean($('#tc').value, 16) || TEAM0[sel].city, name: clean($('#tn').value, 14) || TEAM0[sel].name, ab: clean($('#ta').value, 3).toUpperCase() || TEAM0[sel].ab, c1: $('#t1').value, c2: $('#t2').value };
      const same = Object.keys(v).every(k => v[k] === TEAM0[sel][k]);
      if (same) delete o[sel];
      else o[sel] = v;
      save('pg.teams', o);
      applyTeams();
      toast(same ? 'Back to the original' : 'Saved: ' + v.city + ' ' + v.name);
      showTeams(sel, back);
    };
    $('#trs').onclick = () => {
      delete o[sel];
      save('pg.teams', o);
      applyTeams();
      showTeams(sel, back);
    };
    if ($('#tra')) $('#tra').onclick = () => {
      save('pg.teams', {});
      applyTeams();
      toast('Every team is back to its own name');
      showTeams(sel, back);
    };
  }

  /* The stadium behind the menus (Settings > Look): night, day or dusk for everyone; rain and snow come with the
     Mudder milestone (a win in rain or snow). */
  const MENV = [['night', 'Clear night', null], ['day', 'Afternoon', { time: 'day', weather: 'clear' }], ['dusk', 'Dusk', { time: 'dusk', weather: 'clear' }], ['rain', 'Rain', { time: 'night', weather: 'rain' }], ['snow', 'Snow', { time: 'dusk', weather: 'snow' }]];
  const wxOpen = () => !!(PG.milestones && PG.milestones.data.got.wx);
  const menvAt = () => {
    const i = MENV.findIndex(m => m[0] === SET.menv);
    return i > 2 && !wxOpen() ? 0 : Math.max(0, i);
  };
  const menuEnv = () => MENV[menvAt()][2];

  /* Settings > Controls (2.36): which button or key does what. Tap a row, then press the button or key you want for
     it; one already in use swaps places with it. */
  const PADDO = { A: 'Snap, throw to 1, dive, power', B: 'Throw to 2, juke, switch', X: 'Throw to 3, spin, hit, motion', Y: 'Throw to 4, hurdle, strip, hard count', LB: 'Throw away, audible, wrap tackle', RB: 'Throw to 5, flip, cut tackle', LT: 'Pump fake, protection', RT: 'Sprint' };
  let ctlTab = 'pad';
  function showControls() {
    const any = ctlTab === 'pad' ? SET.pad && Object.keys(SET.pad).length : SET.keys && Object.keys(SET.keys).length;
    const cap = b => glyph(b);
    const rows = ctlTab === 'pad'
      ? PADB.map(b => `<div class="opt ctl"><span><kbd>${cap(b)}</kbd>${PADDO[b]}</span><button class="chip${CTL.pad === b ? ' on' : ''}${physOf(b) !== b ? ' mv' : ''}" data-cb="${b}" aria-label="${PADDO[b]}: ${cap(physOf(b))}">${CTL.pad === b ? 'Press…' : cap(physOf(b))}</button></div>`).join('')
      : KSLOT.map(([s, l]) => `<div class="opt ctl"><span>${l}</span><button class="chip${CTL.kb === s ? ' on' : ''}${keyOf(s) !== KSLOT.find(k => k[0] === s)[2] ? ' mv' : ''}" data-ck="${s}" aria-label="${l}: ${keyName(keyOf(s))}">${CTL.kb === s ? 'Press…' : esc(keyName(keyOf(s)))}</button></div>`).join('');
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Settings</button><h1 class="sm">Controls</h1>
  <div class="seg" id="ctt"><button data-t="pad" class="${ctlTab === 'pad' ? 'on' : ''}">Controller</button><button data-t="kb" class="${ctlTab === 'kb' ? 'on' : ''}">Keyboard</button></div>
  <p class="note">${ctlTab === 'pad' ? (GP.on ? 'Tap a button, then press the one you want in its place.' : 'Connect a controller, tap a button here, then press the one you want in its place.') : 'Tap an action, then press its new key. Space, Shift, the arrows, W A S D, 1 to 5 and P stay as they are.'}</p>
  <div class="grp">${rows}</div>
  ${any ? '<button class="btn2" id="ctr" style="margin-top:12px">Back to the usual layout</button>' : ''}</div>`;
    const redraw = () => keepScroll(showControls);
    CTL.then = () => {
      if (scr.querySelector('#ctt')) redraw();
    };
    $('#bk').onclick = () => {
      CTL.kb = CTL.pad = null;
      showSettings();
    };
    scr.querySelectorAll('#ctt button').forEach(b => b.onclick = () => {
      ctlTab = b.dataset.t;
      CTL.kb = CTL.pad = null;
      snd('tick');
      showControls();
    });
    scr.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => {
      CTL.kb = null;
      CTL.pad = CTL.pad === b.dataset.cb ? null : b.dataset.cb;
      snd('tick');
      redraw();
    });
    scr.querySelectorAll('[data-ck]').forEach(b => b.onclick = () => {
      CTL.pad = null;
      CTL.kb = CTL.kb === b.dataset.ck ? null : b.dataset.ck;
      snd('tick');
      redraw();
    });
    if ($('#ctr')) $('#ctr').onclick = () => {
      if (ctlTab === 'pad') SET.pad = {};
      else SET.keys = {};
      ctlDone();
    };
  }

  function showSettings() {
    /* an On / Off setting is drawn as a switch (the word stays, small, beside it); anything else is a chip with its value */
    const chip = (id, label, val) => val === 'On' || val === 'Off'
      ? `<div class="opt"><span>${label}</span><button class="tog${val === 'On' ? ' on' : ''}" id="${id}" role="switch" aria-checked="${val === 'On'}" aria-label="${label}"><b>${val}</b><i></i></button></div>`
      : `<div class="opt"><span>${label}</span><button class="chip" id="${id}">${val}</button></div>`;
    const draw = () => {
      scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Settings</h1>
  <div class="hwj five stg"><button data-j="s0"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/></svg><span>Game</span></button><button data-j="s1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg><span>Look</span></button><button data-j="s2"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg><span>Sound</span></button><button data-j="s3"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M5 8.5h14M12 8.5v5.5M8.5 21l3.5-7 3.5 7"/></svg><span>Access</span></button><button data-j="s4"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/></svg><span>More</span>${SET.seen !== VERSION ? '<i class="ndot" aria-label="new"></i>' : ''}</button></div>
  <div data-pt="s0"><h2>Rules</h2><div class="grp">
  ${chip('spn','Penalties',SET.pen!==false?'On':'Off')}
  ${chip('sdc','Call the defense in a career',SET.calld!==false?'On':'Off')}
  <div class="opt"><span>Rule book</span><button class="chip" id="srul">Read</button></div>
  </div><h2>Playing</h2><div class="grp">
  ${chip('srp','Instant replays',SET.replay!==false?'On':'Off')}
  ${chip('slh','Buttons',SET.left?'Left side':'Right side')}
  <div class="opt"><span>Controls</span><button class="chip" id="sctl">${SET.keys && Object.keys(SET.keys).length || SET.pad && Object.keys(SET.pad).length ? 'Your layout' : 'Keys, controller'}</button></div>
  </div><h2>Sliders</h2><div class="grp">
  ${SLIDERS.map(([k, l]) => {
        const v = SET.sl && SET.sl[k] != null ? SET.sl[k] : 50;
        return `<div class="opt"><span>${l}</span><div class="step sld"><button class="chip" data-sl="${k}" data-d="-10" aria-label="${l}: less">−</button><b style="--v:${v}%">${v}</b><button class="chip" data-sl="${k}" data-d="10" aria-label="${l}: more">+</button></div></div>`;
      }).join('')}
  ${SET.sl && Object.values(SET.sl).some(v => v !== 50) ? '<div class="opt"><span>Back to 50</span><button class="chip" id="slr">Reset</button></div>' : ''}
  </div><p class="note">50 plays as the game does; your difficulty level sets the rest.</p><h2>Your team’s touchdown celebration</h2><div class="seg wrap" id="stc">${['Mix it up', ...CELEBS].map((n, i) => `<button data-c="${i - 1}" class="${i - 1 === (SET.celeb ?? -1) ? 'on' : ''}">${n}</button>`).join('')}</div></div>
  <div data-pt="s1"><div class="grp">
  <div class="opt"><span>Accent color</span><div class="sw" id="acc">${Object.entries(ACCENTS).map(([k,c])=>`<button data-a="${k}" class="${k===SET.acc?'on':''}${accOpen(k)?'':' lock'}" style="--c:${c}" aria-label="${k} accent${accOpen(k)?'':', opens at '+ACC_EARN[k][1]+' milestones'}"></button>`).join('')}</div></div>
  ${chip('sgf','Graphics',R3?'3D':'Classic 2D')}
  ${R3?chip('slk','Style',SET.look!=='classic'?'Stylized':'Classic'):''}
  ${R3?chip('spx','Sharpness',SET.px==='bal'?'Balanced':'High')+`<div class="opt"><span>Camera zoom</span><div class="step"><button class="chip" id="szo" aria-label="Zoom out">−</button><b>${zoomTxt()}</b><button class="chip" id="szi" aria-label="Zoom in">+</button></div></div>`+chip('scn','Camera before the snap',SET.cin===false?'Standard':'Cinematic')+chip('scut','Cutscenes',SET.cuts!==false?'On':'Off')+chip('sfx','Glow and color pass',SET.fx!==false?'On':'Off')+chip('sdt','Close-up player models',SET.detail!==false?'Detailed':'Simple'):''}
  ${chip('smv','Stadium behind the menus',MENV[menvAt()][1])}
  </div></div>
  <div data-pt="s2"><div class="grp">
  ${chip('svl','Volume',['Low','Medium','High'][SET.vol??2])}
  ${chip('ssn','Effects and crowd',SET.snd?'On':'Off')}
  ${chip('smu','Music',SET.mus?'On':'Off')}
  ${chip('san','Commentary',SET.ann!==false?'On':'Off')}
  ${chip('scp','Commentary captions',SET.cap?'On':'Off')}
  ${navigator.vibrate?chip('shp','Vibration',SET.hap!==false?'On':'Off'):''}
  </div><p class="note">Captions show what the announcers, the referee and the stadium are saying, with the sound on or off.</p></div>
  <div data-pt="s3"><div class="grp">
  ${chip('sbg','Larger text',SET.big?'On':'Off')}
  ${chip('shc','Stronger contrast',SET.hc?'On':'Off')}
  ${chip('srm','Less motion',SET.rm?'On':'Off')}
  <div class="opt"><span>Color-blind friendly receivers</span><button class="tog${SET.cb ? ' on' : ''}" id="scb" role="switch" aria-checked="${!!SET.cb}" aria-label="Color-blind friendly receiver colors"><b>${SET.cb ? 'On' : 'Off'}</b><i></i></button></div>
  <div class="opt lcs"><span>Receivers 1 to 5</span><div>${LCOL.map((c, i) => `<i style="background:${c}">${i + 1}</i>`).join('')}</div></div>
  ${chip('sbb','Game button size',SET.bigb?'Large':'Normal')}
  </div><p class="note">Less motion stills the menus’ slides and pulses.</p></div>
  <div data-pt="s4"><button class="wnc" id="snew"><small>What’s new</small><b>Version ${VERSION}</b><span>${SET.seen !== VERSION ? 'New since you last looked ›' : 'See every update ›'}</span></button><h2>Help</h2><div class="grp">
  <div class="opt"><span>About</span><button class="chip" id="sabt">Credits</button></div>
  ${chip('stp','Control tips',SET.tips&&Object.keys(SET.tips).length?'Show again':'On')}
  </div><h2>League</h2><div class="grp">
  <div class="opt"><span>Team names and colors</span><button class="chip" id="steams">Edit teams</button></div>
  <div class="opt"><span>Rosters</span><button class="chip" id="sros">53 a team</button></div>
  </div><h2>Saves</h2><div class="grp">
  ${PG.account ? `<div class="opt"><span>Account</span><button class="chip" id="sacc">${PG.account.user() ? 'Open' : 'Sign in'}</button></div>` : ''}<div class="opt"><span>Back up, restore, erase</span><button class="chip" id="sdat">Open</button></div>
  </div></div>`;
      parts('set');
      const on = (id, f) => {
        const el = $('#' + id);
        if (el) el.onclick = () => {
          f();
          save('pg.settings', SET);
          keepScroll(draw);
        }
      };
      $('#bk').onclick = showMenu;
      $('#steams').onclick = () => showTeams(0);
      $('#sros').onclick = () => showRosters(SET.me || 0);
      $('#sdat').onclick = () => showData();
      if ($('#sacc')) $('#sacc').onclick = () => PG.account.open(showSettings);
      $('#sabt').onclick = showAbout;
      $('#srul').onclick = () => showRules(showSettings, 'Settings');
      $('#sctl').onclick = () => showControls();
      $('#snew').onclick = () => showNews(showSettings, 'Settings');
      for (const [id, k] of [['sbg', 'big'], ['shc', 'hc'], ['srm', 'rm'], ['scp', 'cap'], ['scb', 'cb'], ['sbb', 'bigb'], ['slh2', 'left']]) on(id, () => {
        SET[k] = !SET[k];
        applyTheme();
      });
      scr.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => {
        SET.sl = SET.sl || {};
        const k = b.dataset.sl;
        SET.sl[k] = clamp((SET.sl[k] ?? 50) + +b.dataset.d, 0, 100);
        save('pg.settings', SET);
        snd('tick');
        keepScroll(draw);
      });
      if ($('#slr')) $('#slr').onclick = () => {
        SET.sl = {};
        save('pg.settings', SET);
        snd('tick');
        keepScroll(draw);
      };
      scr.querySelectorAll('#stc button').forEach(b => b.onclick = () => {
        SET.celeb = +b.dataset.c;
        save('pg.settings', SET);
        snd('tick');
        keepScroll(draw);
      });
      scr.querySelectorAll('#acc button').forEach(b => b.onclick = () => {
        if (!accOpen(b.dataset.a)) return toast(`Opens at ${ACC_EARN[b.dataset.a][1]} milestones · you have ${PG.milestones ? PG.milestones.n() : 0}`);
        SET.acc = b.dataset.a;
        save('pg.settings', SET);
        applyTheme();
        keepScroll(draw);
      });
      on('sgf', () => {
        SET.gfx = R3 ? '2d' : '3d';
        setGfx(SET.gfx !== '2d');
      });
      on('slk', () => {
        // the stadium and the players are built in one style when the page starts, so a change reloads (saves are kept)
        SET.look = SET.look !== 'classic' ? 'classic' : 'toon';
        save('pg.settings', SET);
        location.reload();
      });
      on('spx', () => {
        SET.px = SET.px === 'bal' ? 'hi' : 'bal';
        resize();
      });
      on('szo', () => zoomBy(-1));
      on('szi', () => zoomBy(1));
      on('smv', () => {
        const n = wxOpen() ? MENV.length : 3, i = (menvAt() + 1) % n;
        SET.menv = MENV[i][0];
        if (G.state === 'menu') G.env = menuEnv();
        if (!i && n === 3) toast('Rain and snow open with the Mudder milestone');
      });
      on('slh', () => {
        SET.left = !SET.left;
        applyTheme();
      });
      on('scn', () => {
        SET.cin = SET.cin === false;
      });
      on('scut', () => {
        SET.cuts = SET.cuts === false;
      });
      on('sfx', () => {
        SET.fx = SET.fx === false;
      });
      on('sdt', () => {
        SET.detail = SET.detail === false;
      });
      on('srp', () => {
        SET.replay = SET.replay === false;
      });
      on('sdc', () => {
        SET.calld = SET.calld === false;
      });
      on('svl', () => {
        SET.vol = ((SET.vol ?? 2) + 1) % 3;
        if (PG.audio) {
          PG.audio.refresh();
          PG.audio.play('chime');  // so you hear the new level
        }
      });
      on('ssn', () => {
        SET.snd = !SET.snd;
        if (PG.audio) PG.audio.refresh();
      });
      on('smu', () => {
        SET.mus = !SET.mus;
        if (PG.audio) PG.audio.refresh();
      });
      on('spn', () => {
        SET.pen = SET.pen === false;
      });
      on('san', () => {
        SET.ann = SET.ann === false;
        if (PG.audio) PG.audio.refresh();
      });
      on('shp', () => {
        SET.hap = SET.hap === false;
        if (SET.hap) buzz(30);
      });
      on('stp', () => {
        SET.tips = {};
      });
    };
    draw();
  }

  /* ---------- rosters ----------
     Any team's 53, as Season and Career show their own: pick the team along the top. */
  function showRosters(sel, back) {
    back = back || showSettings;
    const t = TEAMS[sel], n = TEAMS.length, to = i => keepScroll(() => showRosters((i + n) % n, back));
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ ${back === showSettings ? 'Settings' : 'Back'}</button><h1 class="sm">Rosters</h1>
  <div class="row"><button class="nav" id="rpl" aria-label="Previous team">‹</button>${tmBtn(t, sel, false)}<button class="nav" id="rpr" aria-label="Next team">›</button></div>
  <p class="note">${PG.data.CONF[t.conf]} ${PG.data.DIV[t.div]}</p>
  ${PG.roster.html(sel)}</div>`;
    $('#bk').onclick = back;
    $('#rpl').onclick = () => to(sel - 1);
    $('#rpr').onclick = () => to(sel + 1);
    scr.querySelector('.row .tm').onclick = () => to(sel + 1);
  }

  /* ---------- saves: back up, restore, erase ----------
     Everything the game keeps lives in this browser (the pg.* keys), and a browser can lose it: site data cleared, a
     new phone, a phone that tidies up sites not opened for a while. A backup is all of those keys in one small text
     file; restoring one puts them back, here or on another device. Nothing is sent anywhere. */
  const saveKeys = () => {
    const out = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('pg.') && !k.startsWith('pg.fingerprint') && !k.startsWith('pg.acct')) out.push(k);  // not the test baseline, and not who is signed in on this device
      }
    } catch (_) {}
    return out.sort();
  };

  function backupText() {
    const data = {};
    for (const k of saveKeys()) data[k] = localStorage.getItem(k);
    return JSON.stringify({ app: 'PocketFootball', v: 1, version: VERSION, at: new Date().toISOString(), data });
  }

  /* a backup's text, checked: { at, data } or null. Only this game's own keys, each one a value that reads back. */
  function readBackup(text) {
    try {
      const o = JSON.parse(String(text).trim());
      if (!o || o.app !== 'PocketFootball' || !o.data || typeof o.data !== 'object' || Array.isArray(o.data)) return null;
      const data = {};
      let size = 0;
      for (const k in o.data) {
        const v = o.data[k];
        if (!/^pg\.[\w.-]{1,60}$/.test(k) || k.startsWith('pg.fingerprint') || typeof v !== 'string') continue;
        JSON.parse(v);
        size += v.length;
        data[k] = v;
      }
      if (!Object.keys(data).length || size > 8e6) return null;
      return { at: typeof o.at === 'string' ? o.at : '', data };
    } catch (_) {
      return null;
    }
  }

  /* The save as an account keeps it (js/account.js): every key of the game's but the account's own bookkeeping, checked
     coming back the way a backup file is. summary() is what a save holds, in words: its careers by name, its season. */
  const cloudKey = k => !k.startsWith('pg.acct');
  PG_SAVES = {
    collect() {
      const data = {};
      for (const k of saveKeys()) if (cloudKey(k)) data[k] = localStorage.getItem(k);
      return data;
    },
    check(o) {
      if (!o || !o.pocketFootball || !o.data) return null;
      const r = readBackup(JSON.stringify({ app: 'PocketFootball', data: o.data }));
      if (!r) return null;
      for (const k of Object.keys(r.data)) if (!cloudKey(k)) delete r.data[k];
      return Object.keys(r.data).length ? r.data : null;
    },
    apply(data) {
      try {
        for (const k of saveKeys()) if (cloudKey(k) && !(k in data)) localStorage.removeItem(k);
        for (const k in data) localStorage.setItem(k, data[k]);
        return true;
      } catch (_) {
        return false;
      }
    },
    summary() {
      const names = [], rd = k => {
        try {
          return JSON.parse(localStorage.getItem(k) || 'null');
        } catch (_) {
          return null;
        }
      };
      const c = rd('pg.career.v1');
      if (c && c.name) names.push(String(c.name));
      for (const sl of rd('pg.career.slots') || []) if (sl && sl.name && !names.includes(String(sl.name))) names.push(String(sl.name));
      const careers = names.length, ss = PG.season && PG.season.summary();
      if (ss) names.push(String(ss).replace(/^Continue:\s*/, '').split(' · ')[0] + ' season');
      return { players: careers + (ss ? 1 : 0), names: names.slice(0, 4) };
    },
    changed() {
      return +localStorage.getItem('pg.acct.changed') || 0;
    },
  };

  function wipeSaves() {
    for (const k of saveKeys()) try {
      localStorage.removeItem(k);
    } catch (_) {}
    try {
      // erased, or about to be restored from a file: the copy in an account follows, or it would come straight back down
      localStorage.setItem('pg.acct.changed', String(Date.now()));
      if (PG.account) PG.account.saved();
    } catch (_) {}
  }

  /* inside another page (an embedded copy) a page may not hand over a file: there the backup is text */
  const framed = (() => {
    try {
      return window.self !== window.top;
    } catch (_) {
      return true;
    }
  })();

  function showData(msg, pend, sure) {
    const keys = saveKeys(), kb = Math.max(1, Math.round(keys.reduce((a, k) => a + (localStorage.getItem(k) || '').length, 0) / 1024));
    const cs = PG.career && PG.career.summary(), ss = PG.season && PG.season.summary(), has = keys.some(k => k !== 'pg.settings');
    const rows = [['Career', cs], ['Season', ss], ['Milestones', PG.milestones ? PG.milestones.summary() : '']].filter(r => r[1]).map(([a, b]) => [a, b.replace(/^(Continue: |Milestones )/, '')]);
    const when = pend && pend.at ? new Date(pend.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Settings</button><h1 class="sm">Saves</h1>
  <p class="tag">Kept in this browser only. A backup file keeps them safe and moves them to another device.</p>
  <div class="grp">${rows.map(([a, b]) => `<div class="opt"><span>${a}</span><b class="dv">${esc(b)}</b></div>`).join('') || '<div class="opt"><span>Nothing saved yet</span></div>'}
  <div class="opt"><span>Size</span><b class="dv">${kb} KB</b></div></div>
  ${msg ? `<p class="note dmsg" role="status">${esc(msg)}</p>` : ''}
  ${pend ? `<div class="offer"><b>Restore this backup?</b><span>${when ? 'From ' + when + ' · ' : ''}${Object.keys(pend.data).length} saved items. It replaces everything saved on this device.</span><div class="row2"><button class="go sm" id="dok">Replace</button><button class="btn2" id="dno">Cancel</button></div></div>` : `
  <h2>Back up</h2>${framed ? '<button class="go sm" id="dcp">Copy as text</button>' : '<div class="row2"><button class="go sm" id="dsv">Save file</button><button class="btn2" id="dcp">Copy as text</button></div>'}
  <h2>Restore</h2><div class="row2"><button class="btn2" id="dfl">Choose file</button><button class="btn2" id="dps">Use pasted text</button></div>
  <textarea id="dtx" class="dtx" rows="3" spellcheck="false" autocomplete="off" aria-label="Backup text" placeholder="Paste a backup here"></textarea>
  <input type="file" id="din" accept=".json,.txt,application/json,text/plain" hidden>
  <h2>Start over</h2><button class="btn2 warn" id="der"${has ? '' : ' disabled'}>${sure ? 'Sure? Everything is erased' : 'Erase everything'}</button>`}</div>`;
    $('#bk').onclick = showSettings;
    if (pend) {
      $('#dno').onclick = () => showData();
      $('#dok').onclick = () => {
        wipeSaves();
        try {
          for (const k in pend.data) localStorage.setItem(k, pend.data[k]);
        } catch (_) {
          return showData('This device is out of room for that backup.');
        }
        location.reload();
      };
      return;
    }
    const take = text => {
      const b = readBackup(text);
      showData(b ? '' : 'That is not a PocketFootball backup.', b);
    };
    if (!framed) $('#dsv').onclick = async () => {
      const text = backupText(), name = `pocketfootball-${new Date().toISOString().slice(0, 10)}.json`;
      try {
        const file = new File([text], name, { type: 'application/json' });
        if (IN.mode === 'touch' && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: 'PocketFootball backup' });
          return showData('Backup shared.');
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      try {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        showData('Backup saved as ' + name + '.');
      } catch (_) {
        showData('This browser would not save a file. Use Copy as text.');
      }
    };
    $('#dcp').onclick = async () => {
      const text = backupText(), box = $('#dtx');
      try {
        await navigator.clipboard.writeText(text);
        showData('Backup copied. Paste it somewhere safe.');
      } catch (_) {
        box.value = text;  // no clipboard here: the text goes in the box, selected, to copy by hand
        box.focus();
        box.select();
      }
    };
    $('#dfl').onclick = () => $('#din').click();
    $('#din').onchange = e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 9e6) return showData('That file is too big to be a backup.');
      const r = new FileReader();
      r.onload = () => take(r.result);
      r.onerror = () => showData('That file could not be read.');
      r.readAsText(f);
    };
    $('#dps').onclick = () => take($('#dtx').value);
    $('#der').onclick = () => {
      if (!sure) return keepScroll(() => showData('', null, true));
      wipeSaves();
      location.reload();
    };
  }

