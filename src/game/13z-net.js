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
  const NOG = new Set(['ros', 'box', 'scores', 'pgr', 'mateLog', 'potd', 'hl', 'drive', 'around', 'highs', 'recs', 'wd', 'liveP', 'toss', 'onEnd', 'onQuit', 'lineFn', 'goalsFn', 'race', 'my', 'form', 'stats', 'drill', 'callout', 'mate', 'hero', 'scene']);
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
    NET.send(m);
  }

  /* guest: put what came in onto the field */
  function netApply(m) {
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
    NET.send({ t: 'call', side: mineOff ? 'def' : 'off', dn: downTxt(), down: G.down, togo: G.togo, two: G.try2 != null });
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
      scr.innerHTML = `<div class="sheet call"><div class="shd"><b>${off ? 'Call your play' : 'Set the defense'}</b><span>${esc(m.dn || '')}</span></div><div class="tabs">${TABS.map(([k, l]) => `<button data-c="${k}" class="${k === cat ? 'on' : ''}">${l}</button>`).join('')}</div><div class="grid row" id="crow">${list.map(p => `<button class="card"><canvas></canvas><b>${esc(p.n)}</b><small>${esc(p.d || FNAME[p.f] || '')}</small></button>`).join('')}</div><div class="pgbar"><button class="pgb" id="pgL" aria-label="Previous plays">‹</button><span id="pgN"></span><button class="pgb" id="pgR" aria-label="More plays">›</button></div></div>`;
      pager($('#crow'), list.length);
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

  function netMsg(m) {
    if (!m || typeof m !== 'object') return;
    if (NET.role === 'host') {
      if (m.t === 'bye') return PG.net.lost();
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
    G = Object.assign(menuState(), { state: 'dead', mode: 'net', net: true, netGuest: true, tm: [o.a, o.b], env: o.env || { time: 'night', weather: 'clear' }, score: [0, 0], q: 1, ql: o.ql || 120, clock: o.ql || 120, to: [3, 3], poss: 0, down: 1, togo: 10, los: 25, dir: 1, bx: FW / 2, coach: true });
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
    startGame({ a: o.a, b: o.b, ql: o.ql || 120, mode: 'exh', coach: true, diff: 2, env: o.env, onEnd: r => {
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
          if (k) {
            k.guest = G.poss === 0 ? cpuDef() : cpuOff(1);
            if (k.host) netGo();
          }
          NET.role = null;
          G.net = false;
          toast(`${NET.name} left · the computer takes their side`);
        } else if (NET.role === 'guest') {
          netOver({ lost: true });
        }
      },
      /* test hook: the size of the last frames sent */
      test: { enc, dec, delta, snap: () => (NET.cache = NET.cache || {}, netSnap) }
    }
  });
