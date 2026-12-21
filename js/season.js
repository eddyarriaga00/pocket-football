/* PocketFootball: Season mode.
   Take one team through the league and call every snap on both sides of the ball. The league itself
   (schedule, standings, simulated scores, playoffs) is in league.js; this file is the save and the screens. */
(() => {
  'use strict';
  /* 3.63: a team on the next-game card: its helmet with its letters under it (render3d helmetIcon), or the old letter disc */
  const mark = t => {
    const u = PG.r3d && PG.r3d.helmetIcon ? PG.r3d.helmetIcon(t) : '', e = PG.esc;
    return u ? `<i class="hm"><img src="${u}" alt=""></i><em class="hab">${e(t.ab)}</em>` : `<i style="--c:${t.c1};color:${PG.inkOn(t.c1)}">${e(t.ab)}</i>`;
  };
  const { TEAMS, load, save, scr, $ } = PG, LG = PG.league, KEY = 'pg.season.v1';
  const ZERO = () => ({ g: 0, pf: 0, pa: 0, pass: 0, rush: 0, to: 0, take: 0 });
  const full = i => `${TEAMS[i].city} ${TEAMS[i].name}`;

  /* the roster: one set of players for the whole season, with what each has done so far */
  const POSN = { QB: 'QB', RB: 'RB', FB: 'FB', TE: 'TE', X: 'WR', Z: 'WR', S: 'WR', S2: 'WR', LT: 'OL', LG: 'OL', C: 'OL', RG: 'OL', RT: 'OL',
    DE1: 'DE', DE2: 'DE', DT1: 'DT', DT2: 'DT', OLB1: 'LB', MLB: 'LB', OLB2: 'LB', CB1: 'CB', CB2: 'CB', FS: 'S', SS: 'S' };
  const STATS = ['att', 'comp', 'pyd', 'ptd', 'pint', 'car', 'ryd', 'rec', 'recyd', 'td', 'tkl', 'sack', 'int', 'ff', 'fr'];

  let S = load(KEY, null);
  if (S && S.v !== 1) S = null;
  if (S && PG.league) PG.league.fix(S);  // a season from the eight-team league: ratings for the new teams too
  if (S && S.qlV !== 1) {
    S.ql = 180;  // three-minute quarters are the default (2026-11-17): a length saved before then goes back to it once
    S.qlV = 1;
  }
  const persist = () => save(KEY, S);

  function ensureRoster() {
    if (!S.roster) S.roster = PG.mkRoster(S.team, 0, S.ovrs ? S.ovrs[S.team] : undefined);
    /* a season saved before the rosters (2026-11-17) had made-up starters: they take the roster's names and numbers,
       and keep the ratings they have grown into */
    if (PG.roster && !S.rosterV) {
      for (const role in S.roster) {
        const p = PG.roster.starter(S.team, role);
        if (p) Object.assign(S.roster[role], { name: p.last, first: p.first, num: p.num });
      }
      S.rosterV = 1;
    }
    /* a starter's speed is worked out from his rating each time, not kept: the saved one is from the speeds of the day it
       was saved (everyone is a little quicker since 2026-11-21) */
    for (const role in S.roster) {
      const p = S.roster[role], g = role === 'S2' ? 'S' : role.replace(/\d/, '');
      if (PG.BASE[g]) p.spd = PG.BASE[g] * (1 + (p.rt - 80) * 0.004);
    }
    if (!S.ps) S.ps = {};
  }

  /* between seasons every player's rating moves a little, mostly up */
  function ageRoster() {
    ensureRoster();
    for (const role in S.roster) {
      const p = S.roster[role], g = role === 'S2' ? 'S' : role.replace(/\d/, '');
      p.rt = PG.clamp(p.rt + Math.round(PG.rnd(-2, 3)), 58, 99);
      p.spd = PG.BASE[g] * (1 + (p.rt - 80) * 0.004);
    }
    S.ps = {};
  }

  function statLine(role) {
    const m = S.ps[role] || {}, out = [];
    if (m.att) out.push(`${m.comp || 0}/${m.att}, ${m.pyd || 0} yds, ${m.ptd || 0} TD`);
    if (m.car) out.push(`${m.car} car, ${m.ryd || 0} yds`);
    if (m.rec) out.push(`${m.rec} rec, ${m.recyd || 0} yds`);
    if (m.td) out.push(`${m.td} TD`);
    if (m.tkl) out.push(`${m.tkl} tkl`);
    if (m.sack) out.push(`${m.sack} sk`);
    if (m.int) out.push(`${m.int} INT`);
    return out.join(' · ');
  }

  function tabRoster() {
    ensureRoster();
    const top = (label, f, unit) => {
      let best = null;
      for (const role in S.ps) {
        const v = S.ps[role][f] || 0;
        if (v > 0 && (!best || v > best[1])) best = [role, v];
      }
      return best ? `<tr><td>${label}</td><td>${S.roster[best[0]].name} · ${best[1]}${unit}</td></tr>` : '';
    };
    const lead = top('Passing', 'pyd', ' yds') + top('Rushing', 'ryd', ' yds') + top('Receiving', 'recyd', ' yds') + top('Tackles', 'tkl', '') + top('Sacks', 'sack', '') + top('Interceptions', 'int', '');
    const group = (title, roles) => `<h2>${title}</h2><table class="lg">${roles.map(role => {
      const p = S.roster[role], l = statLine(role);
      return `<tr><td>${POSN[role]} · #${p.num} ${p.name}${l ? `<small>${l}</small>` : ''}</td><td>${p.rt}</td></tr>`;
    }).join('')}</table>`;
    /* the whole 53 (roster.js); the starters carry the ratings this season has grown and their stat lines */
    if (PG.roster) {
      const rt = {};
      for (const role in S.roster) rt[role] = S.roster[role].rt;
      return (lead ? `<h2>Team leaders</h2><table class="lg">${lead}</table>` : '<p class="note">Leaders and stat lines fill in as you play.</p>')
        + `<h2>Roster</h2>${PG.roster.html(S.team, S.ovrs ? S.ovrs[S.team] : undefined, { rt, stat: role => (S.roster[role] ? statLine(role) : '') })}`;
    }
    return (lead ? `<h2>Team leaders</h2><table class="lg">${lead}</table>` : '<p class="note">Leaders and stat lines fill in as you play.</p>')
      + group('Offense', PG.OFFR) + group('Defense', PG.DEFR);
  }

  function showNew() {
    const st = { team: PG.SET.me || 0, dl: PG.lvlOf(PG.SET), ql: 180, fr: false };
    st.conf = PG.TEAMS[st.team].conf;
    const draw = () => {
      scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Menu</button><h1 class="sm">New <em>season</em></h1>
        <p class="tag">The NFL calendar: 17 games in 18 weeks with a bye. Seven teams of each conference make the playoffs. You call and play every snap.</p>
        ${PG.kitsHtml([[st.team, true, 'Home'], [st.team, false, 'Away']]).replace('<em>vs</em>', '')}
        <h2>Your team</h2>${PG.confSeg('scf', st.conf)}<div class="teams" id="st">${PG.teamGrid(st.team, st.conf)}</div>
        <h2>Difficulty</h2>${PG.diffSlider('sd', st.dl)}
        <h2>Quarter length</h2><div class="seg" id="sq">${[60, 120, 180, 300].map(q => `<button data-q="${q}" class="${q === st.ql ? 'on' : ''}">${q / 60} min</button>`).join('')}</div>
        ${PG.franchise ? `<h2>Front office</h2><div class="seg" id="sfr"><button data-f="0" class="${st.fr ? '' : 'on'}">Just the games</button><button data-f="1" class="${st.fr ? 'on' : ''}">Franchise</button></div>${st.fr ? '<p class="note">You run the team too: contracts and the cap, the depth chart, free agency and the draft, season after season.</p>' : ''}` : ''}
        <button class="go dock" id="sgo">Start ${st.fr ? 'franchise' : 'season'}</button></div>`;
      $('#bk').onclick = PG.showMenu;
      scr.querySelectorAll('#st button').forEach(b => b.onclick = () => {
        st.team = +b.dataset.i;
        PG.keepScroll(draw);
      });
      scr.querySelectorAll('#scf button').forEach(b => b.onclick = () => {
        st.conf = +b.dataset.c;
        PG.snd('tick');
        PG.keepScroll(draw);
      });
      PG.bindDiff($('#sd'), v => st.dl = v);
      scr.querySelectorAll('#sq button').forEach(b => b.onclick = () => {
        st.ql = +b.dataset.q;
        PG.keepScroll(draw);
      });
      scr.querySelectorAll('#sfr button').forEach(b => b.onclick = () => {
        st.fr = b.dataset.f === '1';
        PG.snd('tick');
        PG.keepScroll(draw);
      });
      $('#sgo').onclick = () => {
        S = { v: 1, team: st.team, dl: st.dl, ql: st.ql, year: 1, titles: 0, log: [], stats: ZERO() };
        LG.start(S);
        if (st.fr && PG.franchise) {
          S.fr = PG.franchise.create(S);  // franchise (2.43): the 53 with contracts, kept with the season
          PG.franchise.apply(S);
        }
        ensureRoster();
        persist();
        PG.snd('whistle');
        hub('table');
      };
    };
    draw();
  }

  /* End-of-season honors. The league's best attack and defense come from the standings (the other teams are simulated,
     so they have scores but no players); the most valuable player is yours, from the season's stat lines. */
  function awards() {
    const games = i => Math.max(1, S.tab[i].w + S.tab[i].l + (S.tab[i].t || 0)), ids = S.tab.map((_, i) => i), per = (i, k) => S.tab[i][k] / games(i);
    const off = ids.slice().sort((a, b) => per(b, 'pf') - per(a, 'pf'))[0], def = ids.slice().sort((a, b) => per(a, 'pa') - per(b, 'pa'))[0];
    let mvp = null, top = 0;
    for (const role in S.ps || {}) {
      const m = S.ps[role], n = k => m[k] || 0;
      const v = n('pyd') / 25 + n('ptd') * 4 - n('pint') * 2 + (n('ryd') + n('recyd')) / 10 + n('td') * 6 + n('rec') * 0.5 + n('tkl') + n('sack') * 4 + n('int') * 6 + (n('ff') + n('fr')) * 3;
      if (v > top && S.roster && S.roster[role]) {
        top = v;
        mvp = role;
      }
    }
    return [mvp ? ['Your most valuable player', `${S.roster[mvp].name} · ${POSN[mvp]}`, statLine(mvp)] : null,
      ['Best offense', TEAMS[off].name, per(off, 'pf').toFixed(1) + ' points a game'], ['Best defense', TEAMS[def].name, per(def, 'pa').toFixed(1) + ' allowed a game']].filter(Boolean);
  }

  function nextCard() {
    if (S.phase === 'done') {
      const po = S.po;
      return `<div class="nx"><small>Season ${S.year} complete</small><h4>${po.finish}</h4>
        <p>${full(S.team)} finished ${LG.recTxt(S, S.team)}. ${po.champ === S.team ? 'You are the champions.' : `Champion: ${full(po.champ)}.`}</p>
        <ul class="aw">${awards().map(([l, who, why]) => `<li><span>${l}<small>${why}</small></span><b>${who}</b></li>`).join('')}</ul>
        <button class="go sm" id="nxs">Start season ${S.year + 1}</button></div>`;
    }
    /* the matchup at a glance, as on the career hub: the two badges with record and rating, the home side on the right */
    const o = LG.nextOpp(S), home = LG.home(S), side = i => `<div class="mt${i === S.team ? ' me' : ''}">${mark(TEAMS[i])}<b>${LG.recTxt(S, i)}</b><small>${S.ovrs[i]} OVR</small></div>`;
    return `<div class="nx${LG.prime(S) ? ' prime' : ''}"><small>${LG.label(S)}${LG.prime(S) ? ' · Primetime' : ''}</small>
      <div class="mu">${side(home ? o : S.team)}<div class="mv">at</div>${side(home ? S.team : o)}</div><h4>${home ? 'vs' : 'at'} ${full(o)}</h4>
      <div class="seg" id="srol" style="margin-top:8px">${[[0, 'Play'], [1, 'Coach']].map(([v, l]) => `<button data-v="${v}" class="${+!!S.coach === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <button class="go sm" id="play" style="margin-top:8px">${PG.live && PG.live.match(liveTag(LG.nextOpp(S))) ? 'Continue game' : S.coach ? 'Coach game' : 'Play game'}</button></div>`;  // coach mode (2.50): you call the plays, the computer plays them
  }

  function tabSchedule() {
    /* a row a game: a W or L badge and the score for the ones played, the week's number and the opponent's rating for
       the ones to come */
    /* two across, so the eighteen weeks fit a screen: the nickname, or on a narrow phone the short name */
    const nm = i => `<span class="nml">${PG.esc(TEAMS[i].name)}</span><span class="nms">${PG.esc(TEAMS[i].ab)}</span>`;
    const rows = S.log.map(g => `<div><i class="gb ${g.us > g.them ? 'w' : g.us < g.them ? 'l' : 't'}">${g.us > g.them ? 'W' : g.us < g.them ? 'L' : 'T'}</i><div><b>${g.us}–${g.them} ${nm(g.opp)}</b><small>${g.wk}</small></div></div>`);
    if (S.phase === 'reg') for (let w = S.week; w < S.sched.length; w++) {
      const m = S.sched[w].find(p => p.includes(S.team));
      if (!m) {
        rows.push(`<div class="tc"><i class="gb">${w + 1}</i><div><b>Bye week</b><small>No game</small></div></div>`);
        continue;
      }
      const o = m[0] === S.team ? m[1] : m[0];
      rows.push(`<div class="tc${w === S.week ? ' nx1' : ''}"><i class="gb" style="--c:${TEAMS[o].c1}">${w + 1}</i><div><b>${m[0] === S.team ? 'vs' : 'at'} ${nm(o)}</b><small>${S.ovrs[o]} OVR · ${LG.recTxt(S, o)}</small></div></div>`);
    }
    return `<div class="glog two">${rows.join('')}</div>`;
  }

  /* Standings: the tables, and last week's scores around the league as a second part */
  let tbTab = 'table';
  function tabTable() {
    const [table, scores] = LG.standingsHtml(S).split('<h2>Around the league</h2>'), chip = (k, l) => `<button data-tb="${k}" class="${tbTab === k ? 'on' : ''}">${l}</button>`;
    return `<div class="seg stab subt">${chip('table', 'Standings')}${chip('scores', 'Scores')}</div>`
      + (tbTab === 'scores' ? (scores ? '<h2>Last week around the league</h2>' + scores : '<p class="note">The other scores show here after each week.</p>') : table);
  }

  function tabTeam() {
    const s = S.stats, g = Math.max(1, s.g), per = v => (v / g).toFixed(1);
    const row = (l, v) => `<div><small>${l}</small><b>${v}</b><span>${per(v)} a game</span></div>`;  // a tile each: the total, and the figure per game under it
    return `<div class="stl">${row('Points', s.pf)}${row('Allowed', s.pa)}${row('Giveaways', s.to)}${row('Pass yards', s.pass)}${row('Rush yards', s.rush)}${row('Takeaways', s.take)}</div>
      ${s.g ? '' : '<p class="note">Team numbers show up after your first game.</p>'}`;
  }

  /* League: the leaders (every other team's starters are season lines drawn from their team's strength; your own men
     are their real numbers) and the weekly and monthly honors */
  const ROLES_AT = { QB: ['QB'], RB: ['RB', 'FB'], WR: ['X', 'Z', 'S', 'S2', 'TE'], DE: ['DE1', 'DE2', 'DT1', 'DT2', 'OLB1', 'OLB2', 'MLB'], CB: ['CB1', 'CB2', 'FS', 'SS', 'MLB', 'OLB1', 'OLB2'], LB: ['MLB', 'OLB1', 'OLB2', 'FS', 'SS', 'CB1', 'CB2'] };
  const fullName = role => (S.roster[role].first ? S.roster[role].first + ' ' : '') + S.roster[role].name;
  const lgOpt = () => ({
    /* your best man in a category, from the season's stat lines */
    mine(pos, f) {
      ensureRoster();
      let best = null;
      for (const role of ROLES_AT[pos] || []) {
        const v = (S.ps[role] && S.ps[role][f]) || 0;
        if (S.roster[role] && v > 0 && (!best || v > best.v)) best = { name: fullName(role), v };
      }
      return best;
    },
  });
  let lgTab = 'lead';
  const ldSt = { cat: null, conf: null }, honSt = { view: 'wk', i: null };
  function tabLeague() {
    const HN = PG.honors, chip = (k, l) => `<button data-lg="${k}" class="${lgTab === k ? 'on' : ''}">${l}</button>`;
    return `<div class="seg stab subt">${chip('lead', 'Leaders')}${chip('hon', 'Honors')}</div>` + (lgTab === 'hon' ? HN.html(S, lgOpt(), honSt) : HN.leadersHtml(S, lgOpt(), ldSt));
  }

  /* a small picture for each of the hub's tabs */
  const TAB_ICON = {
    table: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.500v-5h2.600v5zm4.200 0v-11h2.600v11zm4.200 0v-7.500h2.600v7.500z"/></svg>',
    sched: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 1.500h1.500V3h5V1.500H12V3h2v11H2V3h2zM3.500 6.500v6h9v-6z"/></svg>',
    team: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.500l5.500 2v4.200c0 3.300-2.300 5.600-5.500 6.800-3.200-1.200-5.500-3.500-5.500-6.800V3.500z"/></svg>',
    league: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.500h8v3.200a4 4 0 01-3.200 3.900V11H11v2H5v-2h2.200V9.600A4 4 0 014 5.700zM2 3.500h1.500v2.700A2.200 2.200 0 012 4.300zm12 0v.800a2.200 2.200 0 01-1.500 1.900V3.500z"/></svg>',
    fo: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 5h12v8.500H2zM5.500 5V3h5v2M2 8.500h12"/></svg>',
    roster: '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="5.500" cy="5" r="2.500"/><circle cx="11.500" cy="5.500" r="2"/><path d="M1 13.500c0-2.800 2-4.500 4.500-4.500s4.500 1.700 4.500 4.500zm9.800 0c0-1.600-.5-2.900-1.400-3.800.6-.3 1.300-.4 2-.4 2.100 0 3.600 1.500 3.600 4.200z"/></svg>',
  };

  function hub(tab) {
    PG.rosterYear = Math.max(0, (S.year || 1) - 1);  // the league's rosters are the ones of this season
    tab = tab || 'table';
    const t = TEAMS[S.team];
    let sure = false;
    const draw = () => {
      scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Menu</button>
        <div class="pc" style="--c:${t.c1}"><div><h3>${t.name}</h3><p>${t.city} · Season ${S.year} · ${LG.recTxt(S, S.team)}<br>${PG.LEVELS[PG.lvlOf(S)]} · ${S.ql / 60} min quarters${S.titles ? ` · ${S.titles} title${S.titles > 1 ? 's' : ''}` : ''}</p></div>
          <div class="ovr">${S.ovrs[S.team]}<small>OVR</small></div></div>
        ${nextCard()}
        <div class="tabs itabs five stick">${[['table', 'Standings'], ['sched', 'Schedule'], ['league', 'League'], ['team', 'Team'], S.fr && PG.franchise ? ['fo', 'Office'] : ['roster', 'Roster']].filter(([k]) => k !== 'league' || PG.honors).map(([k, l]) =>
          `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${TAB_ICON[k]}<span>${l}</span></button>`).join('')}</div>
        ${tab === 'table' ? tabTable() : tab === 'sched' ? tabSchedule() : tab === 'roster' ? tabRoster() : tab === 'fo' && S.fr && PG.franchise ? PG.franchise.html(S) : tab === 'league' ? tabLeague() : tabTeam()}
        ${tab === 'team' ? `<div class="stack"><button class="btn2 warn" id="ret">${sure ? 'Tap again to erase this season' : 'Start over'}</button></div>` : ''}</div>`;
      $('#bk').onclick = PG.showMenu;
      scr.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
        tab = b.dataset.t;
        sure = false;
        PG.keepScroll(draw);
        const pg = scr.querySelector('.menu'), bar = scr.querySelector('.tabs.stick');  // a new page starts at its top
        if (pg && bar) pg.scrollTop = Math.min(pg.scrollTop, bar.offsetTop);
      });
      scr.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => {
        tbTab = b.dataset.tb;
        PG.snd('tick');
        PG.keepScroll(draw);
      });
      scr.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => {
        lgTab = b.dataset.lg;
        PG.keepScroll(draw);
      });
      if (PG.honors) {
        PG.honors.bind(scr, honSt, () => PG.keepScroll(draw));
        PG.honors.bindLeaders(scr, ldSt, () => PG.keepScroll(draw));
      }
      if (tab === 'fo' && S.fr && PG.franchise) PG.franchise.bind(scr, S, () => PG.keepScroll(draw), persist);
      const pl = $('#play');
      if (pl) pl.onclick = play;
      scr.querySelectorAll('#srol button').forEach(b => (b.onclick = () => {
        S.coach = b.dataset.v === '1';
        PG.snd('tick');
        persist();
        PG.keepScroll(draw);
      }));
      const ns = $('#nxs');
      if (ns && S.fr && PG.franchise) ns.onclick = () => PG.franchise.offseason(S, persist, () => {
        // franchise: the off-season (aging, re-signing, free agency, the draft, cuts) comes first
        S.year++;
        S.log = [];
        S.stats = ZERO();
        LG.start(S);
        S.ps = {};
        PG.franchise.apply(S);
        persist();
        hub('table');
      });
      else if (ns) ns.onclick = () => {
        S.year++;
        S.log = [];
        S.stats = ZERO();
        LG.start(S);
        ageRoster();
        persist();
        hub('table');
      };
      if ($('#ret')) $('#ret').onclick = () => {
        if (!sure) {
          sure = true;
          PG.keepScroll(draw);
          return;
        }
        S = null;
        try {
          localStorage.removeItem(KEY);
        } catch (_) {}
        showNew();
      };
    };
    draw();
  }

  /* the name a saved game goes by: this season, this week, this opponent */
  const liveTag = opp => `season|${S.year}|${S.phase}|${LG.weekNo(S)}|${S.team}|${opp}`;
  function play() {
    const opp = LG.nextOpp(S);
    PG.snd('whistle');
    if (S.fr && PG.franchise) PG.franchise.apply(S);  // the depth chart's starters, and the team's rating from them
    ensureRoster();
    const pt = LG.prime(S), env = PG.envFor(S.year + 50, LG.weekNo(S), LG.late(S), LG.home(S) ? S.team : opp);  // the home city's weather
    const hol = S.phase === 'reg' && PG.holiday ? PG.holiday(2026 + (S.year || 1) - 1, LG.weekNo(S)) : null;  // a holiday game (2.31)
    if (hol) env.holiday = { k: hol.k, name: hol.name };
    if (pt) env.time = 'night';  // primetime is a night game
    const tag = liveTag(opp), sv = PG.live && PG.live.match(tag);  // this week's game, left part way: it picks up again (4.03)
    PG.startGame({ live: tag, resume: sv || null, a: S.team, b: opp, ql: S.ql, diff: PG.lvlOf(S), mode: 'season', coach: !!S.coach, ros0: S.roster, fix1: S.fr && PG.franchise && PG.franchise.rosFix ? PG.franchise.rosFix(S, opp) : null, ovr: [S.ovrs[S.team], S.ovrs[opp]], mustWin: S.phase !== 'reg', title: S.phase === 'final',
      away: !LG.home(S), prime: pt, around: LG.full(S) ? LG.preWeek(S) : null, race: LG.race(S), env,
      onEnd: r => gameEnd(r, opp), onQuit: () => hub('table') });
  }

  /* Your own men are named only for what they did: the week's honors after a win in which one of them had a big
     enough game (the bar moves with the quarter length), and the month's to a man named twice in it. */
  function honorsMine(r, w, won) {
    const HN = PG.honors, k = S.ql / 180, n = (b, f) => b[f] || 0, best = [null, null];
    const val = [b => n(b, 'pyd') / 25 + n(b, 'ptd') * 4 - n(b, 'pint') * 2 + (n(b, 'ryd') + n(b, 'recyd')) / 10 + n(b, 'td') * 6, b => n(b, 'tkl') + n(b, 'sack') * 4 + n(b, 'int') * 6 + (n(b, 'ff') + n(b, 'fr')) * 3];
    const DEF = PG.DEFR || [];
    for (const key in (r.box || {})) {
      const b = r.box[key];
      if (b.team !== 0 || !S.roster[b.role]) continue;
      const d = DEF.includes(b.role) ? 1 : 0, v = val[d](b);
      if (!best[d] || v > best[d].v) best[d] = { v, b };
    }
    const line = b => {
      const out = [];
      if (b.att) out.push(`${b.comp || 0}/${b.att}, ${b.pyd || 0} yds, ${b.ptd || 0} TD`);
      if (b.car) out.push(`${b.car} car, ${b.ryd || 0} yds`);
      if (b.rec) out.push(`${b.rec} rec, ${b.recyd || 0} yds`);
      if (b.td) out.push(`${b.td} TD`);
      if (b.tkl) out.push(`${b.tkl} tackles`);
      if (b.sack) out.push(`${b.sack} sack${b.sack === 1 ? '' : 's'}`);
      if (b.int) out.push(`${b.int} INT`);
      if (b.ff) out.push(`${b.ff} forced fumble${b.ff === 1 ? '' : 's'}`);
      return out.join(', ');
    };
    const bar = [9 + 12 * k, 8 + 9 * k], mo = HN.monthEnd(S, w);
    if (S.honLg !== S.lg || !S.honN) {
      // who of yours was named in which week, this season
      S.honLg = S.lg;
      S.honN = {};
    }
    for (let d = 0; d < 2; d++) {
      const x = best[d];
      if (won && x && x.v >= bar[d]) {
        const role = x.b.role;
        HN.mine(S, w, d, { name: fullName(role), pos: POSN[role], line: line(x.b) });
        S.honN[w + ':' + d] = role;
      }
      if (mo >= 0) {
        // the month: a man of yours named twice in it
        const [a, b] = HN.months(S)[mo], count = {};
        for (let i = a; i < b; i++) {
          const role = S.honN[i + ':' + d];
          if (role) count[role] = (count[role] || 0) + 1;
        }
        const top = Object.keys(count).sort((p, q) => count[q] - count[p])[0];
        if (top && count[top] >= 2 && S.roster[top]) HN.mineMonth(S, mo, d, { name: fullName(top), pos: POSN[top], line: `${count[top]} times Player of the Week` });
      }
    }
  }

  /* the week's round-up between the result and the hub (2.9): Players of the Week, the MVP race, the leaders */
  function recap(w) {
    const body = PG.honors.recapHtml(S, w, lgOpt());
    if (!body) return hub('table');
    scr.innerHTML = `<div class="menu solid fill"><h1 class="sm">Week ${w + 1} <em>recap</em></h1>${body}<button class="go" id="rcn">Continue</button></div>`;
    $('#rcn').onclick = () => hub('table');
  }

  function gameEnd(r, opp) {
    let us = r.score[0], them = r.score[1];
    if (S.phase !== 'reg' && us === them) {
      if (PG.rnd() < 0.5) us += 3;
      else them += 3;
    }  // a playoff game cannot end level
    const won = us > them, res = won ? 'W' : us === them ? 'T' : 'L', wk = LG.short(S), top = PG.finTop(r.ot ? 'Final · OT' : 'Final', 4, [us, them]), stats = PG.statTable();
    S.log.push({ wk, opp, us, them, res });
    ensureRoster();
    for (const k in (r.box || {})) {
      // every player's line from this game goes on his season
      const b = r.box[k];
      if (b.team !== 0 || !S.roster[b.role]) continue;
      const t = S.ps[b.role] || (S.ps[b.role] = {});
      for (const f of STATS) if (b[f]) t[f] = (t[f] || 0) + b[f];
    }
    const s = S.stats;
    s.g++;
    s.pf += us;
    s.pa += them;
    s.pass += r.stats[0].pass;
    s.rush += r.stats[0].rush;
    s.to += r.stats[0].to;
    s.take += r.stats[1].to;
    const reg0 = S.phase === 'reg', w0 = S.week, fin = LG.advance(S, opp, us, them);
    if (reg0 && PG.honors) honorsMine(r, w0, won);
    if (fin === 'Champion') {
      S.titles++;
      if (PG.milestones) PG.milestones.earn('title');
    }
    persist();
    const show = fresh => {
      // drawn again after watching the play of the game (it then stays on the part it was on)
      scr.innerHTML = `<div class="sheet fin"><div class="shd"><b>${won ? 'Victory' : res === 'T' ? 'Tie game' : 'Final'}</b><span>${wk} vs ${TEAMS[opp].ab}</span></div>
        ${top}${PG.partsHtml('sn', [['Team stats', stats], ['Scoring', (r.potdHtml || '') + (r.scoringHtml || '')], ['Player of the game', r.potgHtml || '']])}
        ${fin ? `<p class="note">${fin === 'Champion' ? 'Champions. The title is yours.' : 'Season over: ' + fin.toLowerCase() + '.'}</p>` : ''}${S.bye ? `<p class="note">Week ${S.bye.week + 1} is your bye week: the league plays on without you.</p>` : ''}
        <button class="go dock" id="rc">Continue</button></div>`;
      PG.parts('sres', fresh);
      $('#rc').onclick = () => {
        PG.toMenu();
        if (reg0 && PG.honors && PG.honors.recapHtml) recap(w0);
        else hub('table');
      };
      if ($('#potd')) $('#potd').onclick = () => PG.watchPotd(() => show());
    };
    show(true);
    if (fin === 'Champion') PG.banner('Champions!', full(S.team), 3000);
  }

  PG.season = {
    /* the home screen's Continue on a saved game: straight back in, when it is this season's game this week */
    resume() {
      if (S && PG.live && PG.live.match(liveTag(LG.nextOpp(S)))) play();
      else this.open();
    },
    open() {
      PG.toMenu();
      if (S) hub('table');
      else showNew();
    },
    summary() {
      if (!S) return null;
      const ph = LG.stage(S);
      return `Continue: ${TEAMS[S.team].name} · ${LG.recTxt(S, S.team)} · season ${S.year}, ${ph}`;
    },
    get data() {
      return S;
    },
  };
})();
