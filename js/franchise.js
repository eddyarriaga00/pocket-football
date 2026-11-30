/* PocketFootball: franchise (2.43). A Season (js/season.js) started with the front office on: you also run the team.
   Your 53 are kept with the save (S.fr.men), each with a rating, an age, how good he could become, a jersey number, a
   contract (dollars a year, years left) and a place on the depth chart. The league's salary cap is the NFL's for 2025
   ($279.2 million). Before every game your starters, as the depth chart has them, are the men on the field, and the
   team's rating is theirs. Between seasons: everyone a year older (the young get better, the old slower), some retire,
   contracts run down; then re-signing, free agency, a seven-round draft in reverse order of the standings, and cuts
   to 53. The other 31 teams sign the men you let go who are good enough (2.52: leave, rosFix). Random draws (ages, prospects, who signs where) use their
   own dice: a game never plays differently because of them. */
(() => {
  'use strict';
  const PG = window.PG, { TEAMS, scr, $ } = PG, esc = PG.esc;
  const CAP = 279.2, MAX = 53;
  const R = () => PG.roster, COMP = () => R().COMP;
  /* the starters each position needs (the engine's slots, in depth order), and the fewest men it may be left with */
  const SLOTS = () => Object.fromEntries(COMP().map(([pos, , slots]) => [pos, slots]));
  const NEED = { QB: 2, RB: 2, FB: 1, WR: 5, TE: 2, OT: 3, OG: 3, C: 2, DE: 3, DT: 3, OLB: 3, MLB: 2, CB: 4, FS: 1, SS: 1, K: 1, P: 1, LS: 1 };
  /* dollars (millions a year) for a man rated 85 at each position; the rest scale from it */
  const BASE = { QB: 34, DE: 16, OT: 14, WR: 14, CB: 12, DT: 11, OLB: 9, MLB: 8, FS: 8, SS: 7, RB: 7, TE: 7, OG: 9, C: 8, FB: 1.6, K: 3.5, P: 2.8, LS: 1.3 };
  const salOf = (pos, ovr) => Math.max(0.8, Math.round((BASE[pos] || 2) * Math.pow(Math.max(0, ovr - 58) / 27, 2.3) * 10) / 10);
  let seed = (Date.now() ^ 0x5f3759df) >>> 0;
  const roll = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const rint = (a, b) => a + Math.floor(roll() * (b - a + 1));
  const pickOf = a => a[Math.floor(roll() * a.length)];
  const money = v => '$' + (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + 'M';
  const payroll = F => F.men.reduce((t, m) => t + (m.yrs > 0 ? m.sal : 0), 0) + (F.dead || 0);  // a deal that has run out is off the books
  const room = F => Math.round((CAP - payroll(F)) * 10) / 10;

  function numFor(F, pos) {
    const worn = new Set(F.men.map(m => m.num)), rg = (COMP().find(c => c[0] === pos) || [, , , [[1, 99]]])[3];
    for (const [a, b] of rg) for (let i = 0; i < 40; i++) {
      const n = rint(a, b);
      if (!worn.has(n)) return n;
    }
    for (let n = 1; n < 100; n++) if (!worn.has(n)) return n;
    return 0;
  }
  const newName = F => {
    const used = new Set(F.men.map(m => m.last));
    let last = pickOf(R().LAST);
    for (let i = 0; i < 30 && used.has(last); i++) last = pickOf(R().LAST);
    return { first: pickOf(R().FIRST), last };
  };

  /* ---------- the rest of the league (2.52) ----------
     A man who leaves you (released, let go, cut, or a free agent you passed on) is looked at by the other 31: one good
     enough (66 or better) is signed by a team, the weaker ones by the teams that need a starter more often. He plays
     for them in your games against them for the years of his deal (rosFix), and the Moves list shows where everyone
     went. */
  const SIGN_AT = 66;
  function leave(S, m, why) {
    const F = S.fr;
    if (!F || !m) return -1;
    F.moves = F.moves || [];
    F.around = F.around || {};
    let to = -1;
    if (m.ovr >= SIGN_AT) {
      const others = TEAMS.map((_, i) => i).filter(i => i !== S.team), w = others.map(i => Math.max(1, 96 - (S.ovrs[i] || 80)));  // the weaker the team, the likelier it bids
      let r = roll() * w.reduce((a, b) => a + b, 0);
      to = others[others.length - 1];
      for (let k = 0; k < others.length; k++) if ((r -= w[k]) <= 0) {
        to = others[k];
        break;
      }
      const yrs = m.age >= 32 ? 1 : rint(1, 3);
      (F.around[to] = F.around[to] || []).push({ pos: m.pos, first: m.first, last: m.last, ovr: m.ovr, age: m.age, num: m.num, until: (S.year || 1) + yrs });
    }
    F.moves.unshift({ first: m.first, last: m.last, pos: m.pos, ovr: m.ovr, why, to, year: S.year || 1 });
    F.moves.length = Math.min(F.moves.length, 40);
    return to;
  }
  /* a team's roster for a game against you, with the men it signed from you in it: each takes the slot of the
     weakest starter at his position when he is better than him */
  function rosFix(S, team) {
    const F = S.fr, list = F && F.around && F.around[team];
    if (!list || !list.length) return null;
    const live = list.filter(m => m.until >= (S.year || 1));
    if (!live.length) return null;
    return ros => {
      for (const m of live) {
        const slots = (SLOTS()[m.pos] || []).filter(r => ros[r]);
        if (!slots.length) continue;
        const weak = slots.reduce((a, b) => (ros[b].rt < ros[a].rt ? b : a));
        if (ros[weak].rt >= m.ovr) continue;
        const g = weak === 'S2' ? 'S' : weak.replace(/\d/, '');
        ros[weak] = Object.assign({}, ros[weak], { rt: m.ovr, spd: (PG.BASE[g] || 6) * (1 + (m.ovr - 80) * 0.004), num: m.num, name: m.last, first: m.first, ex: true });
      }
    };
  }
  const toTxt = to => (to >= 0 ? `signs with ${TEAMS[to].city}` : 'nobody signs him');

  /* the franchise as the season starts: the team's 53 from roster.js, with contracts */
  function create(S) {
    const team = R().team(S.team), ovr = S.ovrs[S.team], F = { v: 1, men: [], id: 1, dead: 0, log: [] };
    for (const p of team) {
      const o = Math.round(PG.clamp(ovr + p.d, 45, 99)), young = p.age <= 25;
      F.men.push({ id: F.id++, first: p.first, last: p.last, pos: p.pos, num: p.num, age: p.age, ovr: o, pot: Math.min(99, o + (young ? rint(2, 12) : rint(0, 3))), sal: salOf(p.pos, o), yrs: rint(1, 5), dc: p.depth });
    }
    /* a team built over the cap is brought under it the way a real one would be: its dearest deals restructured */
    while (room(F) < 8) {
      const m = F.men.slice().sort((a, b) => b.sal - a.sal)[rint(0, 4)];
      m.sal = Math.round(m.sal * 0.85 * 10) / 10;
    }
    return F;
  }

  /* the depth chart: a position's men in order (dc), and the engine's starters from it */
  const atPos = (F, pos) => F.men.filter(m => m.pos === pos).sort((a, b) => a.dc - b.dc);
  function renumber(F, pos) {
    atPos(F, pos).forEach((m, i) => (m.dc = i + 1));
  }
  function starters(F) {
    const out = {};
    for (const [pos, slots] of Object.entries(SLOTS())) atPos(F, pos).slice(0, slots.length).forEach((m, i) => (out[slots[i]] = m));
    return out;
  }
  /* before a game (season.js play): the field roster and the team's rating from the men the depth chart starts */
  function apply(S) {
    const F = S.fr;
    if (!F) return;
    const st = starters(F), keep = S.roster || {};
    S.roster = {};
    for (const role of [...PG.OFFR, ...PG.DEFR]) {
      const m = st[role], g = role === 'S2' ? 'S' : role.replace(/\d/, '');
      if (!m) continue;
      S.roster[role] = { rt: m.ovr, spd: PG.BASE[g] * (1 + (m.ovr - 80) * 0.004), num: m.num, name: m.last, first: m.first, fid: m.id };
      if (keep[role] && keep[role].fid !== m.id && S.ps) delete S.ps[role];  // a new man in the slot: his line starts over
    }
    const list = Object.values(st);
    if (list.length) S.ovrs[S.team] = Math.round(list.reduce((t, m) => t + m.ovr, 0) / list.length + 1);
  }

  /* ---------- the front office tab ---------- */
  let view = 'depth', posSel = 'QB';
  function html(S) {
    const F = S.fr, used = payroll(F), r = room(F), st = new Set(Object.values(starters(F)).map(m => m.id));
    const bar = `<div class="fcap"><div><b>${money(used)}</b><small>of ${money(CAP)} cap</small></div><div><b class="${r < 0 ? 'neg' : ''}">${money(Math.abs(r))}</b><small>${r < 0 ? 'over' : 'room'}</small></div><div><b>${F.men.length}</b><small>of ${MAX} men</small></div></div><div class="trp" style="margin:6px 0 10px"><i style="width:${Math.min(100, used / CAP * 100)}%"></i></div>`;
    const seg = `<div class="seg stab subt"><button data-fv="depth" class="${view === 'depth' ? 'on' : ''}">Depth chart</button><button data-fv="pay" class="${view === 'pay' ? 'on' : ''}">Contracts</button><button data-fv="moves" class="${view === 'moves' ? 'on' : ''}">Moves</button></div>`;
    if (view === 'moves') {
      const mv = F.moves || [];
      return bar + seg + (mv.length ? `<table class="lg fct">${mv.map(m => `<tr><td>${m.pos} · ${esc(m.first[0])}. ${esc(m.last)}<small>${esc(m.why)} · ${m.ovr} OVR · season ${m.year}</small></td><td>${m.to >= 0 ? `<b>${TEAMS[m.to].ab}</b><small>signed</small>` : '<small>unsigned</small>'}</td></tr>`).join('')}</table><p class="note">Men you let go who are good enough are signed by other teams, and play for them against you.</p>` : '<p class="note">Nobody has left yet. Men you release, let go or cut, and free agents you pass on, sign with other teams, and play for them against you.</p>');
    }
    if (view === 'pay') {
      const list = F.men.slice().sort((a, b) => b.sal - a.sal);
      return bar + seg + `<table class="lg fct">${list.map(m => `<tr><td>${m.pos} · #${m.num} ${esc(m.first[0])}. ${esc(m.last)}<small>${m.age} · ${m.ovr} OVR${st.has(m.id) ? ' · starter' : ''}</small></td><td>${money(m.sal)}<small>${m.yrs} yr${m.yrs === 1 ? '' : 's'}</small></td><td><button class="chip" data-cut="${m.id}">Release</button></td></tr>`).join('')}</table>
        <p class="note">Releasing a man frees his pay but leaves a year of it on the cap (dead money).${F.dead ? ` Dead money this season: ${money(F.dead)}.` : ''}</p>`;
    }
    const poss = COMP().map(c => c[0]), men = atPos(F, posSel), n = (SLOTS()[posSel] || []).length || 1;
    return bar + seg + `<div class="fms" id="fpos" role="group" aria-label="Position">${poss.map(p => `<button data-fp="${p}" class="${p === posSel ? 'on' : ''}" aria-pressed="${p === posSel}">${p}</button>`).join('')}</div>
      <table class="lg fdc">${men.map((m, i) => `<tr class="${i < n ? 'st' : ''}"><td><i>${i + 1}</i>#${m.num} ${esc(m.first)} ${esc(m.last)}<small>${m.age} · could be ${m.pot}</small></td><td>${m.ovr}</td><td>${i ? `<button class="chip" data-up="${m.id}" aria-label="Move ${esc(m.last)} up">▲</button>` : ''}</td></tr>`).join('')}</table>
      <div class="row2" style="margin-top:10px"><button class="btn2" id="fauto">Best men first</button><button class="btn2" id="fall">All positions</button></div>
      <p class="note">The first ${n === 1 ? 'man starts' : n + ' start'}. Tap ▲ to move a man up the chart.</p>`;
  }
  function bind(root, S, redraw, persist) {
    const F = S.fr;
    root.querySelectorAll('[data-fv]').forEach(b => (b.onclick = () => {
      view = b.dataset.fv;
      PG.snd('tick');
      redraw();
    }));
    root.querySelectorAll('[data-fp]').forEach(b => (b.onclick = () => {
      posSel = b.dataset.fp;
      PG.snd('tick');
      const x = root.querySelector('#fpos').scrollLeft;
      redraw();
      const f = root.querySelector('#fpos');
      if (f) f.scrollLeft = x;
    }));
    root.querySelectorAll('[data-up]').forEach(b => (b.onclick = () => {
      const m = F.men.find(x => x.id === +b.dataset.up), list = atPos(F, m.pos), i = list.indexOf(m);
      if (i > 0) [list[i - 1].dc, m.dc] = [m.dc, list[i - 1].dc];
      renumber(F, m.pos);
      apply(S);
      persist();
      PG.snd('tick');
      redraw();
    }));
    const best = all => {
      for (const pos of all ? COMP().map(c => c[0]) : [posSel]) {
        atPos(F, pos).sort((a, b) => b.ovr - a.ovr).forEach((m, i) => (m.dc = i + 1));
      }
      apply(S);
      persist();
      PG.snd('tick');
      redraw();
    };
    if ($('#fauto')) $('#fauto').onclick = () => best(false);
    if ($('#fall')) $('#fall').onclick = () => best(true);
    root.querySelectorAll('[data-cut]').forEach(b => (b.onclick = () => {
      const m = F.men.find(x => x.id === +b.dataset.cut);
      if (!m) return;
      if (atPos(F, m.pos).length <= NEED[m.pos]) return PG.toast(`You need ${NEED[m.pos]} at ${m.pos}: sign one first`);
      if (b.dataset.sure !== '1') {
        b.dataset.sure = '1';
        b.textContent = 'Sure?';
        return;
      }
      F.men = F.men.filter(x => x !== m);
      F.dead = Math.round(((F.dead || 0) + Math.min(m.sal, m.sal * (m.yrs > 1 ? 1 : 0.5))) * 10) / 10;
      renumber(F, m.pos);
      const to = leave(S, m, 'released');
      apply(S);
      persist();
      PG.toast(`${m.first} ${m.last} released · ${toTxt(to)}`);
      redraw();
    }));
  }

  /* ---------- the off-season ---------- */
  function prospect(F, pos) {
    const n = newName(F), grade = Math.round(52 + Math.pow(roll(), 1.8) * 30);
    return { id: F.id++, first: n.first, last: n.last, pos, age: rint(21, 23), ovr: grade, pot: Math.min(99, grade + rint(4, 20)) };
  }
  const POSW = () => COMP().flatMap(([pos, n]) => Array(n).fill(pos));

  /* the start of it: a year older and better or slower, retirements, contracts run down */
  function age(S) {
    const F = S.fr, out = { up: [], down: [], gone: [] };
    F.dead = 0;
    for (const m of F.men.slice()) {
      m.age++;
      const d = m.age <= 23 ? rint(1, 6) : m.age <= 26 ? rint(-1, 4) : m.age <= 29 ? rint(-2, 2) : m.age <= 31 ? rint(-3, 1) : m.age <= 33 ? rint(-5, 0) : rint(-7, -1);
      const was = m.ovr;
      m.ovr = PG.clamp(d > 0 ? Math.min(m.pot, m.ovr + d) : m.ovr + d, 40, 99);
      if (m.ovr - was >= 3) out.up.push(m);
      if (was - m.ovr >= 3) out.down.push(m);
      m.yrs--;
      if ((m.age >= 36 && roll() < 0.6) || (m.age >= 33 && m.ovr < 68 && roll() < 0.45) || m.age >= 39) {
        F.men = F.men.filter(x => x !== m);
        out.gone.push(m);
      }
    }
    for (const pos of COMP().map(c => c[0])) renumber(F, pos);
    return out;
  }

  /* each screen of it ends by calling next() */
  function offseason(S, persist, done) {
    const F = S.fr, rep = F.aged === S.year ? { up: [], down: [], gone: [] } : age(S);  // once a year, even if the app is closed halfway
    F.aged = S.year;
    persist();
    const steps = [() => review(rep), resign, freeAgency, draft, cuts];
    let at = 0;
    const next = () => {
      persist();
      if (at < steps.length) steps[at++]();
      else {
        F.log.unshift({ year: S.year, men: F.men.length, pay: Math.round(payroll(F)) });
        done();
      }
    };
    const page = (title, sub, body, go, goTxt) => {
      PG.toMenu();
      scr.innerHTML = `<div class="menu solid fro"><h1 class="sm">${title}</h1><p class="tag">${sub}</p>${body}<button class="go" id="fgo">${goTxt || 'Continue'}</button></div>`;
      $('#fgo').onclick = go;
    };
    const capLine = () => `<div class="fcap"><div><b>${money(room(F))}</b><small>cap room</small></div><div><b>${F.men.length}</b><small>of ${MAX} men</small></div></div>`;
    const row = (m, right) => `<tr><td>${m.pos} · ${esc(m.first)} ${esc(m.last)}<small>${m.age} · ${m.ovr} OVR · could be ${m.pot}</small></td><td>${right}</td></tr>`;

    function review(r) {
      const li = (l, list, f) => list.length ? `<h2>${l}</h2><table class="lg">${list.slice(0, 8).map(m => `<tr><td>${m.pos} · ${esc(m.first)} ${esc(m.last)}<small>${m.age}</small></td><td>${f(m)}</td></tr>`).join('')}</table>` : '';
      page('Off-season', `Season ${S.year} is over. A year older: who grew, who slowed, who retired.`, li('Better', r.up, m => '▲ ' + m.ovr) + li('Slower', r.down, m => '▼ ' + m.ovr) + li('Retired', r.gone, m => m.ovr) || '<p class="note">Nobody changed much.</p>', next);
    }

    function resign() {
      const due = F.men.filter(m => m.yrs <= 0);
      for (const m of due) if (!m.ask) m.ask = { sal: Math.round(salOf(m.pos, m.ovr) * (1.05 + roll() * 0.2) * 10) / 10, yrs: m.age < 29 ? rint(2, 5) : rint(1, 2) };
      const draw = () => {
        const left = F.men.filter(m => m.yrs <= 0);
        page('Re-sign', left.length ? 'These contracts are up. Keep a man at his price, or let him go.' : 'Every expiring deal is settled.', capLine() + (left.length ? `<table class="lg fct">${left.map(m => row(m, `${money(m.ask.sal)}<small>${m.ask.yrs} yrs</small><span class="fbt"><button class="chip" data-k="${m.id}">Keep</button><button class="chip" data-g="${m.id}">Let go</button></span>`)).join('')}</table>` : ''), () => {
          for (const m of F.men.filter(x => x.yrs <= 0)) {
            F.men = F.men.filter(x => x !== m);  // anyone not kept walks
            leave(S, m, 'let go');
          }
          next();
        }, left.length ? 'Let the rest go' : 'Continue');
        scr.querySelectorAll('[data-k]').forEach(b => (b.onclick = () => {
          const m = F.men.find(x => x.id === +b.dataset.k);
          if (m.ask.sal > room(F)) return PG.toast('Not enough cap room');
          Object.assign(m, { sal: m.ask.sal, yrs: m.ask.yrs, ask: null });
          PG.snd('chime');
          PG.keepScroll(draw);
        }));
        scr.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => {
          const m = F.men.find(x => x.id === +b.dataset.g);
          F.men = F.men.filter(x => x !== m);
          PG.toast(`${m.first} ${m.last} · ${toTxt(leave(S, m, 'let go'))}`);
          PG.snd('tick');
          PG.keepScroll(draw);
        }));
      };
      draw();
    }

    function freeAgency() {
      const pool = Array.from({ length: 36 }, () => {
        const pos = pickOf(POSW()), n = newName(F), ovr = rint(64, 86), ag = rint(24, 32);
        return { id: F.id++, first: n.first, last: n.last, pos, age: ag, ovr, pot: Math.min(99, ovr + (ag < 27 ? rint(1, 5) : 0)), sal: Math.round(salOf(pos, ovr) * (0.9 + roll() * 0.4) * 10) / 10, yrs: ag < 29 ? rint(2, 4) : rint(1, 2) };
      }).sort((a, b) => b.ovr - a.ovr);
      let pos = 'all';
      const draw = () => {
        const list = pool.filter(m => pos === 'all' || m.pos === pos).slice(0, 14);
        page('Free agency', 'Other teams sign men too: each signing of yours, a few others are gone.', capLine() + `<div class="fms" id="ffp">${['all', ...new Set(pool.map(m => m.pos))].map(p => `<button data-ff="${p}" class="${p === pos ? 'on' : ''}">${p === 'all' ? 'All' : p}</button>`).join('')}</div>
          <table class="lg fct">${list.map(m => row(m, `${money(m.sal)}<small>${m.yrs} yrs</small><button class="chip" data-s="${m.id}">Sign</button>`)).join('') || '<tr><td>Nobody left here.</td></tr>'}</table>`, () => {
          for (const m of pool.slice(0, 10)) leave(S, m, 'free agent');  // the best of the rest sign around the league
          next();
        }, 'Done signing');
        scr.querySelectorAll('[data-ff]').forEach(b => (b.onclick = () => {
          pos = b.dataset.ff;
          PG.snd('tick');
          draw();
        }));
        scr.querySelectorAll('[data-s]').forEach(b => (b.onclick = () => {
          const m = pool.find(x => x.id === +b.dataset.s);
          if (m.sal > room(F)) return PG.toast('Not enough cap room');
          if (F.men.length >= MAX + 10) return PG.toast('Your camp roster is full (63)');
          pool.splice(pool.indexOf(m), 1);
          F.men.push(Object.assign(m, { num: numFor(F, m.pos), dc: 99 }));
          renumber(F, m.pos);
          const gone = [];
          for (let k = 0; k < 3 && pool.length; k++) {
            const g = pool.splice(rint(0, pool.length - 1), 1)[0];
            gone.push(g);
            leave(S, g, 'free agent');
          }
          PG.toast(`${m.first} ${m.last} signed · ${gone.map(g => g.last).join(', ')} went elsewhere`);
          PG.snd('chime');
          PG.keepScroll(draw);
        }));
      };
      draw();
    }

    /* the draft: seven rounds, the worst record first and the champion last; the other teams take the best man left */
    function draft() {
      const tab = S.tab || [], champ = S.po && S.po.champ, order = TEAMS.map((_, i) => i).sort((a, b) => {
        const w = i => (tab[i] ? tab[i].w + (tab[i].t || 0) / 2 : 8) + (i === champ ? 100 : 0);
        return w(a) - w(b) || a - b;
      });
      const pool = Array.from({ length: 7 * TEAMS.length + 40 }, () => prospect(F, pickOf(POSW()))).sort((a, b) => b.ovr + b.pot / 3 - (a.ovr + a.pot / 3));
      const mine = [];
      let pick = 0, pos = 'all';
      const total = 7 * order.length;
      const cpuTo = () => {
        while (pick < total && order[pick % order.length] !== S.team) {
          const k = Math.min(pool.length - 1, Math.floor(Math.pow(roll(), 2.2) * 4));
          pool.splice(k, 1);
          pick++;
        }
      };
      const take = m => {
        pool.splice(pool.indexOf(m), 1);
        const rd = Math.floor(pick / order.length) + 1, slot = pick % order.length;
        m.sal = rd === 1 ? Math.round((9.5 - slot * 0.21) * 10) / 10 : rd === 2 ? 1.9 : rd === 3 ? 1.3 : 0.95;
        m.yrs = 4;
        m.num = numFor(F, m.pos);
        m.dc = 99;
        m.rk = rd;
        F.men.push(m);
        renumber(F, m.pos);
        mine.push(m);
        pick++;
      };
      const draw = () => {
        cpuTo();
        if (pick >= total) {
          return page('The draft', `${mine.length} rookies join you.`, `<table class="lg">${mine.map(m => `<tr><td>Round ${m.rk} · ${m.pos} · ${esc(m.first)} ${esc(m.last)}<small>${m.age} · could be ${m.pot}</small></td><td>${m.ovr}</td></tr>`).join('')}</table>`, next);
        }
        const rd = Math.floor(pick / order.length) + 1, list = pool.filter(m => pos === 'all' || m.pos === pos).slice(0, 12);
        page(`Round ${rd} · pick ${pick % order.length + 1}`, 'You are on the clock. The board, best first:', `<div class="fms" id="fdp">${['all', 'QB', 'RB', 'WR', 'TE', 'OT', 'OG', 'C', 'DE', 'DT', 'OLB', 'MLB', 'CB', 'FS', 'SS'].map(p => `<button data-fd="${p}" class="${p === pos ? 'on' : ''}">${p === 'all' ? 'All' : p}</button>`).join('')}</div>
          <table class="lg fct">${list.map(m => row(m, `<button class="chip" data-d="${m.id}">Draft</button>`)).join('')}</table>${mine.length ? `<p class="note">Yours so far: ${mine.map(m => m.pos + ' ' + esc(m.last)).join(', ')}</p>` : ''}`, () => {
          // auto: the best left for every pick of yours still to come
          while (pick < total) {
            cpuTo();
            if (pick < total) take(pool[0]);
          }
          draw();
        }, 'Draft the rest for me');
        scr.querySelectorAll('[data-fd]').forEach(b => (b.onclick = () => {
          pos = b.dataset.fd;
          PG.snd('tick');
          draw();
        }));
        scr.querySelectorAll('[data-d]').forEach(b => (b.onclick = () => {
          take(pool.find(x => x.id === +b.dataset.d));
          PG.snd('chime');
          draw();
        }));
      };
      draw();
    }

    /* down to 53 (and up to what every position needs, from the men nobody signed) */
    function cuts() {
      for (const [pos, n] of Object.entries(NEED)) while (atPos(F, pos).length < n) {
        const m = prospect(F, pos);
        m.ovr = Math.max(m.ovr, rint(60, 66));
        F.men.push(Object.assign(m, { sal: 0.9, yrs: 1, num: numFor(F, pos), dc: 99 }));
        renumber(F, pos);
      }
      const draw = () => {
        const over = F.men.length - MAX, list = F.men.filter(m => atPos(F, m.pos).length > NEED[m.pos]).sort((a, b) => a.ovr - b.ovr).slice(0, 16);
        if (over <= 0) {
          for (const pos of COMP().map(c => c[0])) atPos(F, pos).sort((a, b) => b.ovr - a.ovr).forEach((m, i) => (m.dc = i + 1));  // the chart starts the season best men first
          apply(S);
          return page('Ready for camp', `${F.men.length} men · ${money(room(F))} cap room. The depth chart has the best men first: change it under Office.`, '', next, `Start season ${S.year + 1}`);
        }
        page('Cuts', `Down to ${MAX}: ${over} more to go. The lowest rated first.`, capLine() + `<table class="lg fct">${list.map(m => row(m, `${money(m.sal)}<button class="chip" data-c="${m.id}">Cut</button>`)).join('')}</table>`, () => {
          while (F.men.length > MAX) {
            const m = F.men.filter(x => atPos(F, x.pos).length > NEED[x.pos]).sort((a, b) => a.ovr - b.ovr)[0];
            if (!m) break;
            F.men = F.men.filter(x => x !== m);
            leave(S, m, 'cut');
          }
          draw();
        }, 'Cut the lowest for me');
        scr.querySelectorAll('[data-c]').forEach(b => (b.onclick = () => {
          const m = F.men.find(x => x.id === +b.dataset.c);
          F.men = F.men.filter(x => x !== m);
          renumber(F, m.pos);
          const to = leave(S, m, 'cut');
          if (to >= 0) PG.toast(`${m.first} ${m.last} · ${toTxt(to)}`);
          PG.snd('tick');
          PG.keepScroll(draw);
        }));
      };
      draw();
    }
    next();
  }

  PG.franchise = { create, apply, html, bind, offseason, rosFix, CAP, payroll, room, starters, test: { age, salOf, leave } };
})();
