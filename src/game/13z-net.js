/* src/game/13z-net.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- head to head (2.41) ----------
     Two phones, one game. The host's phone runs it; the guest's draws what the host sends. Both coaches call their
     own side each snap (offense or defense, kicks too on fourth down) and the players run the calls, as in Coach
     mode. js/versus.js makes the link (PeerJS, a code to type) and passes messages both ways:
       host to guest: start (teams, sky), call (a sheet to show: side, down and distance), go (both have called),
                      snap (the field: what changed since the last one, about twenty a second), over (the final)
       guest to host: pick (the guest's call, by name)
     The field goes over as the engine's own objects, numbers rounded, a player written as his place in the list:
     a whole frame when the players or the play are new, after that only what changed. */
  const NET = { role: null, send: null, pick: null, t: 0, sentP: null, sentPs: null, cache: null, onEnd: null, name: 'Your friend' };
  const NOG = new Set(['ros', 'box', 'scores', 'pgr', 'mateLog', 'potd', 'hl', 'drive', 'around', 'highs', 'recs', 'wd', 'liveP', 'toss', 'onEnd', 'onQuit', 'lineFn', 'goalsFn', 'race', 'my', 'form', 'stats', 'drill', 'callout', 'mate', 'hero', 'scene', 'pad', 'sprintBtn', 'stam', 'paused', 'chg']);  // chg: a throw being wound up is drawn on the thrower's own phone
  const netOn = () => !!(G && G.net);

  function enc(v, d) {
    if (v == null || typeof v === 'boolean' || typeof v === 'string') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : 0;
    if (typeof v !== 'object') return undefined;
    const i = P.indexOf(v);
    if (i >= 0) return { $p: i };
    if (d > 2) return undefined;
    if (Array.isArray(v)) return v.length > 60 ? undefined : v.map(x => enc(x, d + 1));
    const o = {};
    for (const k in v) {
      const e = enc(v[k], d + 1);
      if (e !== undefined) o[k] = e;
    }
    return o;
  }
  function dec(v) {
    if (v == null || typeof v !== 'object') return v;
    if (v.$p != null && Object.keys(v).length === 1) return P[v.$p] || null;
    if (Array.isArray(v)) return v.map(dec);
    const o = {};
    for (const k in v) o[k] = dec(v[k]);
    return o;
  }
  /* what changed in obj since the last time (cache[key] holds what was sent, as text) */
  function delta(obj, key, skip) {
    const out = {}, was = NET.cache[key] || (NET.cache[key] = {});
    let any = false;
    for (const k in obj) {
      if (skip && skip.has(k)) continue;
      const e = enc(obj[k], 0);
      if (e === undefined) continue;
      const s = JSON.stringify(e);
      if (was[k] === s) continue;
      was[k] = s;
      out[k] = e;
      any = true;
    }
    return any ? out : null;
  }

  /* host: the field as it is now, as little as will do */
  function netSnap() {
    const m = { t: 'snap' };
    if (G.net2) {
      G.pad2 = padKind2();  // the friend's buttons, and how open each of their receivers is (the green on their ring)
      G.bands = G.pad2 === 'pass' ? ps.recs.map(r => +bandOf(r).toFixed(3)) : null;
    }
    if (NET.sentP !== P) {
      NET.sentP = P;
      for (const k in NET.cache) if (k[0] === 'p') delete NET.cache[k];
      m.Pn = P.length;
    }
    const pd = {};
    let any = false;
    P.forEach((p, i) => {
      const d = delta(p, 'p' + i, null);
      if (d) {
        pd[i] = d;
        any = true;
      }
    });
    if (any) m.P = pd;
    if (NET.sentPs !== ps) {
      NET.sentPs = ps;
      delete NET.cache.ps;
      m.psNew = true;
      if (!ps) m.ps = null;
    }
    if (ps) {
      const d = delta(ps, 'ps', null);
      if (d) m.ps = d;
    }
    const g = delta(G, 'G', NOG);
    if (g) m.G = g;
    if (NET.sfx && NET.sfx.length) {
      m.sfx = NET.sfx;
      NET.sfx = [];
    }
    NET.send(m);
  }

  /* the host's sounds and booth calls, sent with the next frame and played on the friend's phone (2.51) */
  function netSfx(k, a, b) {
    if (NET.role !== 'host' || !NET.send) return;
    let o = null;
    try {
      o = b == null ? null : JSON.parse(JSON.stringify(b));
    } catch (_) {}
    (NET.sfx || (NET.sfx = [])).push([k, a, o]);
    if (NET.sfx.length > 24) NET.sfx.shift();
  }
  function playSfx(list) {
    const A = PG.audio;
    if (!A || !Array.isArray(list)) return;
    for (const [k, a, b] of list) {
      if (typeof a !== 'string') continue;
      try {
        if (k === 's' && A.play) A.play(a, b || undefined);
        else if (k === 'v' && A.call) A.call(a, b || undefined);
      } catch (_) {}
    }
  }

  /* ---------- the coin toss and halftime on the friend's phone (2.51) ---------- */
  /* host: ask the friend to call the toss, or to choose; done() carries on once the answer is in */
  function netToss(ask, done) {
    const T = G.toss;
    NET.toss = { ask, done };
    NET.send({ t: 'toss', ask, coin: T.coin });
    toast(ask === 'call' ? `${NET.name} calls it` : `${NET.name} chooses`);
  }
  function netTossAns(v) {
    const k = NET.toss, T = G.toss;
    if (!k || !T) return;
    NET.toss = null;
    if (k.ask === 'call') T.call = v ? 'tails' : 'heads';
    else T.choice = v ? 'defer' : 'receive';
    k.done();
  }
  const netNote = s => NET.role === 'host' && NET.send && NET.send({ t: 'note', s });
  function netHalf(fh) {
    if (NET.role !== 'host' || !G.net || !NET.send) return;
    NET.send({ t: 'half', stats: G.stats, scores: G.scores || [], fh, poss: G.poss });
  }
  /* guest: the halftime sheet, from the host's numbers; the next call sheet replaces it */
  function netHalfShow(m) {
    G.stats = m.stats || G.stats;
    G.scores = m.scores || [];
    scr.innerHTML = `<div class="sheet fin"><div class="shd"><b>Halftime</b><span>${esc(tname(m.poss | 0))} get the ball</span></div>${finTop('Half', 2)}
  ${partsHtml('hf', [['Team stats', statTable()], ['Scoring', scoringHtml(m.fh || []) || '<p class="note">No points in the first half.</p>']])}<p class="note">The second half starts when ${esc(NET.name)} is ready.</p></div>`;
    parts('half', true);
    snd('whistle', { long: true });
  }

  /* guest: put what came in onto the field */
  function netApply(m) {
    if (m.sfx) playSfx(m.sfx);
    if (m.Pn != null) P = Array.from({ length: m.Pn }, () => ({}));
    if (m.P) for (const i in m.P) if (P[i]) Object.assign(P[i], dec(m.P[i]));
    if (m.psNew) ps = m.ps === null ? null : {};
    if (m.ps && ps) Object.assign(ps, dec(m.ps));
    if (m.G) {
      const was = G.state;
      Object.assign(G, dec(m.G));
      if (was === 'call' && G.state !== 'call' && scr.querySelector('.sheet.call')) scr.innerHTML = '';
    }
    G.netT = 0;
  }

  /* guest: between two of the host's frames the men keep going the way they were */
  function netGuestTick(dt) {
    netInput(dt);
    setPad(padKind());
    camUpd(dt);
    G.netT = (G.netT || 0) + dt;
    if (G.netT < 0.25) for (const p of P) if (!p.down && (p.vx || p.vy)) {
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
    }
    updHud();
  }

  /* host: a snap is called by both coaches before it is run */
  function netCall() {
    const mineOff = G.poss === 0;
    NET.pick = { host: null, guest: null };
    if (!mineOff) G.op = cpuOff(1);  // a stand-in while the sheets are up: the defense sheet reads the offense's look
    NET.send({ t: 'call', side: mineOff ? 'def' : 'off', dn: downTxt(), down: G.down, togo: G.togo, two: G.try2 != null, to: G.net2 && G.runoff > 0 && !G.drill ? G.to[1] : 0 });
    showCall(mineOff ? 'off' : 'def');
  }
  function netPicked(play) {
    NET.pick.host = play;
    if (!NET.pick.guest) {
      scr.innerHTML = `<div class="sheet nwait"><div class="shd"><b>${esc(play.n)}</b><span>Waiting for ${esc(NET.name)} to call</span></div><i class="nspin"></i></div>`;
      snd('tick');
    }
    netGo();
  }
  function netGo() {
    const k = NET.pick;
    if (!k || !k.host || !k.guest) return;
    if (G.poss === 0) {
      G.op = k.host;
      G.dp = k.guest;
    } else {
      G.op = k.guest;
      G.dp = k.host;
    }
    NET.pick = null;
    G.aud2 = null;  // the friend's audible list, worked out from the play they called
    NET.send({ t: 'go', op: G.op.n, dp: G.dp.n });
    begin();
  }

  /* guest: the call sheet, for the side the host says is ours: every play of a kind, three to a row */
  function netSheet(m) {
    const off = m.side === 'off', TABS = off ? [['run', 'Run'], ['short', 'Short'], ['deep', 'Deep'], ...(m.two ? [] : [['special', 'Special']])] : [['all', 'All'], ['zone', 'Zone'], ['man', 'Man'], ['blitz', 'Blitz']];
    let cat = off ? (m.togo > 7 ? 'short' : 'run') : 'all';
    const rushOf = d => +((/rush (\d+)/.exec(d.d || '') || [])[1] || 4);
    const draw = () => {
      const list = off ? OFF.filter(p => p.cat === cat && !p.mine && !(m.two && p.cat === 'special')) : DEF.filter(p => cat === 'all' || (cat === 'blitz' ? rushOf(p) >= 5 : cat === 'man' ? /^Man|man under/i.test(p.d || '') : !/^Man/.test(p.d || '') && /zone|Zone/.test(p.d || '')));
      scr.innerHTML = `<div class="sheet call"><div class="shd"><b>${off ? 'Call your play' : 'Set the defense'}</b><span>${esc(m.dn || '')}</span>${m.to > 0 ? `<button class="btn2 sm" id="ntmo">Time out · ${m.to | 0}</button>` : ''}</div><div class="tabs">${TABS.map(([k, l]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${l}</button>`).join('')}</div><div class="grid row" id="crow">${list.map(p => `<button class="card"><canvas></canvas><b>${esc(p.n)}</b><small>${esc(p.d || FNAME[p.f] || '')}</small></button>`).join('')}</div><div class="pgbar"><button class="pgb" id="pgL" aria-label="Previous plays">‹</button><span id="pgN"></span><button class="pgb" id="pgR" aria-label="More plays">›</button></div></div>`;
      pager($('#crow'), list.length);
      const tb = $('#ntmo');
      if (tb) tb.onclick = () => {
        NET.send({ t: 'act', k: 'timeout' });
        m.to = 0;
        tb.remove();
      };
      scr.querySelectorAll('#crow .card').forEach((el, i) => {
        drawArt(el.querySelector('canvas'), list[i], !off);
        el.onclick = () => {
          NET.send({ t: 'pick', n: list[i].n, side: m.side });
          snd('tick');
          scr.innerHTML = `<div class="sheet nwait"><div class="shd"><b>${esc(list[i].n)}</b><span>Waiting for ${esc(NET.name)}</span></div><i class="nspin"></i></div>`;
        };
      });
      scr.querySelectorAll('.tabs button').forEach(b => (b.onclick = () => {
        cat = b.dataset.c;
        snd('tick');
        draw();
      }));
    };
    draw();
  }

  /* ---------- the friend at the controls (2.42) ----------
     The friend's phone sends its stick (in: x, y, sprint, about twenty times a second) and its button presses (act).
     On the host the presses are carried out as team 1's: PV 1, and the friend's own picked defender in G.sel for the
     moment (asGuest). A throw comes over as the receiver and how long the button was held on the friend's phone, so
     the link's delay does not change the ball. */
  function asGuest(fn) {
    const s = G.sel;
    G.sel = G.sel2 || null;
    PV = 1;
    try {
      fn();
    } finally {
      PV = 0;
      G.sel2 = G.sel;
      G.sel = s;
    }
  }
  /* the friend's buttons, as the host sees them: the same kinds as the pad's own, worked out for team 1 */
  function padKind2() {
    if (G.net2 && G.state === 'dead' && G.runoff > 0 && !G.drill && G.to && G.to[1] > 0) return 'timeout';  // their own timeouts (2.51)
    if (!G.net2 || !ps) return 'none';
    if (G.state === 'pre') return ps.mode === 'pass' || ps.mode === 'run' ? (G.poss === 1 ? 'snapG' : 'defpreG') : 'none';
    if (G.state !== 'live') return 'none';
    const c = ps.carrier;
    if (ps.fum && !ps.fum.scoop) return userOnD(1) ? 'loose' : 'none';
    if (c && c.team === 1 && userP(c)) return canPass(1) ? 'pass' : 'carry';
    return userOnD(1) ? 'def' : 'none';
  }
  function actG(k, n, hold) {
    if (G.paused || !G.net2) return;
    if (k === 'timeout') {
      if ((G.state === 'dead' || G.state === 'call') && timeout(1)) NET.send({ t: 'note', s: `Timeout · ${G.to[1]} left` });
      return;
    }
    if (k === 'audible' || k === 'flip') return audibleG(k === 'flip');
    asGuest(() => {
      if (k === 'main' && G.state === 'pre' && G.poss === 1 && (ps.mode === 'pass' || ps.mode === 'run') && !P.some(p => p.jog)) return snap();
      if (k === 'switch' && G.state === 'pre' && G.poss === 0) return switchDef();
      if (G.state !== 'live') return;
      const c = ps.carrier;
      if (k === 'throw') {
        if (canPass(1)) {
          startCharge(n);
          if (G.chg) {
            G.chg.t = clamp(+hold || 0, 0, CHARGE + 1);
            endCharge(n);
          }
        }
        return;
      }
      if (k === 'away') {
        if (canPass(1) && !(ps.qb.pump > 0)) {
          const q = ps.qb;
          G.chg = null;
          throwTo(null, { x: q.x < FW / 2 ? -3 : FW + 3, y: q.y + G.dir * 9 });
        }
        return;
      }
      if (k === 'pump') return pumpFake();
      if (c && c.team === 1 && userP(c) && !canPass(1)) {
        if (k === 'juke' && c.jcd <= 0) doJuke(c, inp2.x >= 0 ? 1 : -1);
        if (k === 'spin' && c.jcd <= 0) doSpin(c);
        if (k === 'power' && c.pcd <= 0 && c.hurdle <= 0) doPower(c);
        if (k === 'hurdle' && c.hcd <= 0 && c.truck <= 0) doHurdle(c);
        return;
      }
      if (userOnD(1)) {
        if (k === 'switch' || (k === 'num' && n === 0)) switchDef();
        if (k === 'dive' || (k === 'num' && n === 1)) diveDef();
        if (k === 'wrap' || k === 'cut') tackleKind(k);
        if (k === 'hit') hitStick();
        if (k === 'strip') stripBall();
      }
    });
  }

  /* the friend's audibles (2.51): on offense the next of their standby plays, or the play flipped; on defense the next
     coverage. Players walk to their new spots, as on yours. */
  function audibleG(flipIt) {
    if (G.state !== 'pre' || !ps || ps.mode === 'kick' || ps.mode === 'ko' || P.some(p => p.jog)) return;
    let s;
    if (G.poss === 1) {
      if (flipIt) G.flip = !G.flip;
      else {
        const L = G.aud2 || (G.aud2 = audibleList(G.op));
        let i = L.indexOf(G.op.n), guard = 0;
        do i = (i + 1) % L.length;
        while (L[i] === G.op.n && guard++ < L.length);
        G.op = OFF.find(p => p.n === L[i]) || G.op;
        G.flip = false;
      }
      s = (flipIt ? 'Flipped: ' : 'Audible: ') + G.op.n;
    } else if (!flipIt) {
      G.dp = DEF[(DEF.indexOf(G.dp) + 1) % DEF.length];
      s = 'Defense: ' + G.dp.n;
    } else return;
    setupPlay(true);
    setBrief(briefTxt());
    snd('audible');
    NET.send({ t: 'note', s });
  }

  /* the friend's phone: presses go to the host; a throw is timed here and its ring drawn from the host's green */
  const NETOK = new Set(['main', 'switch', 'away', 'pump', 'juke', 'spin', 'power', 'hurdle', 'dive', 'wrap', 'cut', 'hit', 'strip', 'num', 'audible', 'flip', 'timeout']);
  function netAct(k, n) {
    if (k === 'num' && G.pad2 === 'pass') return netChargeStart(n, null);
    if (NETOK.has(k)) NET.send({ t: 'act', k, n: n | 0 });
  }
  function netChargeStart(i, pid) {
    if (G.pad2 !== 'pass' || !ps || !ps.recs || !ps.recs[i] || G.chg) return;
    G.chg = { i, t: 0, half: (G.bands && G.bands[i]) || BAND, mine: true, pid: pid === undefined ? null : pid };
    G.pwShow = null;
  }
  function netChargeEnd(i) {
    const c = G.chg;
    if (!c || !c.mine || (i !== undefined && i !== c.i)) return;
    G.chg = null;
    NET.send({ t: 'act', k: 'throw', n: c.i, hold: +c.t.toFixed(3) });
  }
  let inT = 0, inLast = '';
  function netInput(dt) {
    readInput();
    if (G.chg && G.chg.mine) {
      G.chg.t += dt;
      if (G.pad2 !== 'pass' || G.chg.t > CHARGE + 1) netChargeEnd();
    }
    inT += dt;
    const s = [inp.x.toFixed(2), inp.y.toFixed(2), inp.sprint ? 1 : 0].join();
    if (inT < 0.05 || (s === inLast && inT < 0.4)) return;
    inT = 0;
    inLast = s;
    NET.send({ t: 'in', x: +inp.x.toFixed(2), y: +inp.y.toFixed(2), s: inp.sprint ? 1 : 0 });
  }

  function netMsg(m) {
    if (!m || typeof m !== 'object') return;
    if (NET.role === 'host') {
      if (m.t === 'bye') return PG.net.lost();
      if (m.t === 'in') {
        inp2.x = clamp(+m.x || 0, -1, 1);
        inp2.y = clamp(+m.y || 0, -1, 1);
        inp2.manual = hyp(inp2.x, inp2.y) > 0.18;
        inp2.sprint = !!m.s;
        return;
      }
      if (m.t === 'act') return NETOK.has(m.k) || m.k === 'throw' ? actG(m.k, +m.n || 0, m.hold) : undefined;
      if (m.t === 'tossAns') return netTossAns(+m.v ? 1 : 0);
      if (m.t === 'pick' && NET.pick && !NET.pick.guest) {
        const want = G.poss === 0 ? 'def' : 'off', list = want === 'off' ? OFF : DEF, play = list.find(p => p.n === m.n && !p.mine);
        if (!play || m.side !== want) return;
        NET.pick.guest = play;
        netGo();
      }
      return;
    }
    if (NET.role !== 'guest') return;
    if (m.t === 'snap') netApply(m);
    else if (m.t === 'note' && typeof m.s === 'string') toast(m.s.slice(0, 80));  // textContent: no markup
    else if (m.t === 'half') netHalfShow(m);
    else if (m.t === 'toss') {
      const c = COIN(m.coin === 'tails' ? 'tails' : 'heads');
      if (m.ask === 'call') tossAsk('Coin toss', 'You are the visiting captain · call it', ['tsH', 'Heads'], ['tsT', 'Tails'], v => NET.send({ t: 'tossAns', v }));
      else tossAsk(`${c} · you won the toss`, 'Your choice', ['tsR', 'Receive'], ['tsD', 'Defer'], v => NET.send({ t: 'tossAns', v }));
    }
    else if (m.t === 'call') netSheet(m);
    else if (m.t === 'go') {
      if (scr.querySelector('.sheet')) scr.innerHTML = '';
    } else if (m.t === 'over') netOver(m);
  }

  /* guest: the game as the host starts it: the two teams, the sky, an empty field until the first frame comes */
  function netGuest(o) {
    NET.role = 'guest';
    NET.send = o.send;
    NET.name = o.name || 'Your friend';
    NET.onEnd = o.onEnd || null;
    toMenu();
    zoomable(false);
    G = Object.assign(menuState(), { state: 'dead', mode: 'net', net: true, netGuest: true, pad2: 'none', tm: [o.a, o.b], env: o.env || { time: 'night', weather: 'clear' }, score: [0, 0], q: 1, ql: o.ql || 120, clock: o.ql || 120, to: [3, 3], poss: 0, down: 1, togo: 10, los: 25, dir: 1, bx: FW / 2, coach: true });
    P = [];
    ps = null;
    camUpd(0, true);
    hudKey = '';
    scr.innerHTML = `<div class="sheet nwait"><div class="shd"><b>Kickoff soon</b><span>${esc(NET.name)} is setting up the game</span></div><i class="nspin"></i></div>`;
    if (PG.audio) PG.audio.scene('game');
    $('#hud').hidden = false;
    $('#a0').textContent = ab(0);
    $('#a1').textContent = ab(1);
    $('#sd0').style.setProperty('--c', TEAMS[o.a].c1);
    $('#sd1').style.setProperty('--c', TEAMS[o.b].c1);
  }

  /* guest: the pause button asks whether to leave */
  function netLeaveAsk() {
    const ov = $('#ov');
    ov.hidden = false;
    ov.innerHTML = `<div class="dlg"><h3>Leave the game?</h3><p>${esc(NET.name)} plays on against the computer.</p><button class="btn2 warn" id="nlq">Leave</button><button class="btn2" id="nlk">Stay</button></div>`;
    $('#nlk').onclick = () => {
      ov.hidden = true;
      ov.innerHTML = '';
    };
    $('#nlq').onclick = () => {
      ov.hidden = true;
      ov.innerHTML = '';
      NET.send({ t: 'bye' });
      netOver({ left: true });
    };
  }

  function netOver(m) {
    const was = NET.role;
    NET.role = null;
    if (was !== 'guest') return;
    G.state = 'over';
    P = [];
    ps = null;
    toMenu();
    if (NET.onEnd) NET.onEnd(m);
  }

  /* host: a game against the friend on the other phone. o: { a (yours), b (theirs), ql, env, name, send, onEnd } */
  function netHost(o) {
    NET.role = 'host';
    NET.send = o.send;
    NET.name = o.name || 'Your friend';
    NET.cache = {};
    NET.sentP = NET.sentPs = undefined;
    NET.t = 0;
    startGame({ a: o.a, b: o.b, ql: o.ql || 120, mode: 'exh', coach: !!o.coach, diff: 2, env: o.env, onEnd: r => {
      NET.send({ t: 'over', score: r.score });
      NET.role = null;
      if (o.onEnd) o.onEnd(r);
      else showFinal();
    }, onQuit: () => {
      NET.send({ t: 'over', score: G.score.slice(), quit: true });
      NET.role = null;
      if (o.onQuit) o.onQuit();
      else showMenu();
    } });
    G.net = true;
    if (G.toss) G.toss.net = true;  // the friend's side calls the toss (2.51)
    G.net2 = !o.coach;  // the friend steers team 1's players too (2.42); coach: both only call plays
    G.sel2 = null;
    for (const k of ['x', 'y']) inp2[k] = 0;
    inp2.manual = inp2.sprint = false;
    NET.send({ t: 'start', a: o.a, b: o.b, ql: G.ql, env: G.env });
  }

  /* each frame: the host sends the field about twenty times a second */
  function netFrame(dt) {
    if (NET.role !== 'host' || !G.net || !NET.send) return;
    NET.t += dt;
    if (NET.t < 0.05) return;
    NET.t = 0;
    try {
      netSnap();
    } catch (e) {
      console.error(e);
    }
  }

  Object.assign(window.PG, {
    net: {
      host: netHost, guest: netGuest, msg: netMsg,
      get role() {
        return NET.role;
      },
      /* the other phone has gone: the game carries on against the computer (host) or ends (guest) */
      lost() {
        if (NET.role === 'host') {
          const k = NET.pick;
          NET.send = () => {};
          if (NET.toss) netTossAns(Math.random() < 0.5 ? 1 : 0);  // a toss question they never answered
          if (k) {
            k.guest = G.poss === 0 ? cpuDef() : cpuOff(1);
            if (k.host) netGo();
          }
          NET.role = null;
          G.net = false;
          G.net2 = false;
          G.sel2 = null;
          toast(`${NET.name} left · the computer takes their side`);
        } else if (NET.role === 'guest') {
          netOver({ lost: true });
        }
      },
      /* test hook: the size of the last frames sent */
      test: { enc, dec, delta, snap: () => (NET.cache = NET.cache || {}, netSnap) }
    }
  });
