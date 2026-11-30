/* PocketFootball: the league's honors and leaders, as the NFL hands them out.
   Every week each conference names an Offensive, a Defensive and a Special Teams Player of the Week; every month the
   same three for the month, and the league names an offensive and a defensive Rookie of the Month. The other teams are
   simulated scores, so their winners are picked from the week's results (the best attacks, the stingiest defenses, a
   winning side for special teams) and their lines are drawn from a hash of the season and the week: the same every
   time you look, and none of the game's own dice are used. Your own team wins only with real numbers (mine()).
   The league leaders for a season you run as a team are here too (leaders()); a career keeps its own. */
(() => {
  'use strict';
  const { TEAMS } = PG, { CONF } = PG.data;
  const KIND = ['Offensive', 'Defensive', 'Special Teams'];
  const POSN = [['QB', 'QB', 'RB', 'WR'], ['DE', 'LB', 'CB', 'S'], ['K', 'P', 'KR']];  // quarterbacks win about half the offensive ones
  const SLOT = { QB: 'QB', RB: 'RB', WR: 'X', DE: 'DE1', LB: 'MLB', CB: 'CB1', S: 'FS', KR: 'S' };

  function hash(...n) {
    let h = 2166136261;
    for (const x of n) {
      h ^= (x | 0) + 0x9e3779b9;
      h = Math.imul(h, 16777619);
      h ^= h >>> 13;
    }
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  }
  const dice = (...n) => {
    let i = 0;
    return () => hash(...n, ++i);
  };
  const pick = (a, r) => a[Math.min(a.length - 1, Math.floor(r * a.length))];

  /* the months of a season: [first week, one past the last, name]. The NFL's 18 weeks run September to December
     (January's games count with December's); a shorter league is cut in three. */
  function months(L) {
    const n = L.sched ? L.sched.length : 0;
    if (n === 18) return [[0, 4, 'September'], [4, 8, 'October'], [8, 13, 'November'], [13, 18, 'December']];
    const a = Math.round(n / 3), b = Math.round(n * 2 / 3);
    return [[0, a, 'September'], [a, b, 'October'], [b, n, 'November']].filter(m => m[1] > m[0]);
  }
  const monthOf = (L, w) => months(L).findIndex(m => w >= m[0] && w < m[1]);
  const plays = (L, w, t) => !!L.sched[w] && L.sched[w].some(p => p.includes(t));

  const book = L => (L.hon && L.hon.lg === L.lg ? L.hon : (L.hon = { lg: L.lg, wk: [], me: {}, mm: {}, mr: {} }));

  /* a week is over: games is every result, [team, score, team, score]. Six winners, a team each: the Union's
     offense, defense and special teams, then the Frontier's. */
  function week(L, w, games) {
    const H = book(L), out = [];
    for (let c = 0; c < 2; c++) {
      const sides = [];
      for (const [a, sa, b, sb] of games) {
        if (TEAMS[a] && TEAMS[a].conf === c && a !== L.team) sides.push({ t: a, pf: sa, pa: sb });
        if (TEAMS[b] && TEAMS[b].conf === c && b !== L.team) sides.push({ t: b, pf: sb, pa: sa });
      }
      const won = sides.filter(s => s.pf > s.pa), pool = won.length ? won : sides;
      if (!pool.length) {
        out.push(-1, -1, -1);
        continue;
      }
      const off = pick(pool.slice().sort((x, y) => y.pf - x.pf).slice(0, 3), hash(L.lg, w, c, 1)).t;
      const def = pick(pool.slice().sort((x, y) => x.pa - y.pa).slice(0, 3), hash(L.lg, w, c, 2)).t;
      const rest = pool.filter(s => s.t !== off && s.t !== def);
      out.push(off, def, pick(rest.length ? rest : pool, hash(L.lg, w, c, 3)).t);
    }
    H.wk[w] = out;
  }

  /* a season already under way when the honors began: the weeks gone by are filled in from the standings */
  function ensure(L) {
    const H = book(L);
    if (!L.sched || !L.tab) return H;
    const upTo = L.phase === 'reg' ? L.week : L.sched.length, pct = i => (L.tab[i].w + 0.5 * (L.tab[i].t || 0)) / Math.max(1, L.tab[i].w + L.tab[i].l + (L.tab[i].t || 0));
    for (let w = 0; w < upTo; w++) {
      if (H.wk[w]) continue;
      const out = [];
      for (let c = 0; c < 2; c++) {
        const pool = TEAMS.map((_, i) => i).filter(i => TEAMS[i].conf === c && i !== L.team && plays(L, w, i)).sort((a, b) => pct(b) - pct(a)).slice(0, 8);
        for (let k = 0; k < 3; k++) out.push(pool.length ? pick(pool, hash(L.lg, w, c, k + 1)) : -1);
      }
      H.wk[w] = out;
    }
    return H;
  }

  /* your own: a real game's line. row: { name, pos, line } */
  function mine(L, w, k, row) {
    const H = book(L);
    H.me[w] = { k, name: row.name, pos: row.pos, line: row.line };
    if (!H.wk[w]) H.wk[w] = [-1, -1, -1, -1, -1, -1];
    H.wk[w][TEAMS[L.team].conf * 3 + k] = L.team;
  }
  const mineMonth = (L, m, k, row) => (book(L).mm[m] = { k, name: row.name, pos: row.pos, line: row.line });
  const mineRookie = (L, m, k, row) => (book(L).mr[m] = { k, name: row.name, pos: row.pos, line: row.line });
  /* how many times you have been Player of the Week in a month, at a kind */
  const mineIn = (L, m, k) => {
    const H = book(L), mo = months(L)[m];
    let n = 0;
    if (mo) for (let w = mo[0]; w < mo[1]; w++) if (H.me[w] && H.me[w].k === k) n++;
    return n;
  };
  /* the month that the game of week w closes for you, or -1 (your bye can be a month's last week) */
  function monthEnd(L, w) {
    const ms = months(L), m = monthOf(L, w);
    if (m < 0) return -1;
    const last = ms[m][1] - 1;
    return w === last || (w === last - 1 && !plays(L, last, L.team)) ? m : -1;
  }

  /* a man's name: the league's rosters, unless the mode has its own for him */
  function nameOf(L, o, t, pos) {
    const own = o && o.nameOf && o.nameOf(t, pos);
    if (own) return own;
    const R = PG.roster, p = R && (pos === 'K' || pos === 'P' ? R.spec(t, pos) : R.starter(t, SLOT[pos]));
    return p ? (o && o.short ? p.last : `${p.first} ${p.last}`) : TEAMS[t].name;
  }

  const half = v => (v % 1 ? v.toFixed(1) : String(v));
  /* one big game, at a position. k: the quarter length against three minutes. */
  function gameLine(pos, r, k) {
    const n = (lo, hi, min) => Math.max(min || 1, Math.round((lo + (hi - lo) * r()) * k));
    if (pos === 'QB') {
      const att = n(22, 30, 8), comp = Math.round(att * (0.68 + 0.12 * r()));
      return `${comp}/${att}, ${Math.round(att * (9 + 2.5 * r()))} yds, ${n(3, 5, 2)} TD`;
    }
    if (pos === 'RB') {
      const car = n(16, 24, 7);
      return `${car} car, ${Math.round(car * (5.5 + 2 * r()))} yds, ${n(2, 3, 1)} TD`;
    }
    if (pos === 'WR') {
      const rec = n(7, 11, 4);
      return `${rec} rec, ${Math.round(rec * (15 + 6 * r()))} yds, ${n(1.5, 3, 1)} TD`;
    }
    if (pos === 'DE') return `${half(Math.max(1.5, Math.round((2 + 1.5 * r()) * Math.max(k, 0.7) * 2) / 2))} sacks, ${n(4, 7, 3)} tackles${r() > 0.5 ? ', a forced fumble' : ''}`;
    if (pos === 'LB') return `${n(10, 15, 6)} tackles, ${r() > 0.5 ? 'a sack' : 'an interception'}${r() > 0.6 ? ', a forced fumble' : ''}`;
    if (pos === 'CB') return `${k >= 0.6 && r() > 0.4 ? '2 interceptions' : 'An interception returned for a touchdown'}, ${n(2, 4, 2)} passes broken up`;
    if (pos === 'S') return `An interception, ${n(7, 11, 4)} tackles${r() > 0.5 ? ', a forced fumble' : ''}`;
    if (pos === 'K') {
      const fg = Math.max(2, Math.round((3 + 2 * r()) * Math.min(1, k + 0.3)));
      return `${fg} of ${fg} field goals, long of ${48 + Math.floor(r() * 10)}`;
    }
    if (pos === 'P') {
      const pn = n(4, 6, 2);
      return `${pn} punts, ${(46 + r() * 6).toFixed(1)} average, ${Math.max(1, pn - 2)} inside the 20`;
    }
    return `${n(140, 200, 70)} return yards, a ${r() > 0.5 ? 'kickoff' : 'punt'} returned for a touchdown`;
  }
  /* a month of games (g of them) at a position */
  function monthLine(pos, r, k, g) {
    const n = (lo, hi, min) => Math.max(min || 1, Math.round((lo + (hi - lo) * r()) * k * g));
    if (pos === 'QB') return `${n(195, 240)} yds, ${n(1.8, 2.6)} TD, ${Math.round(r() * 2 * Math.max(k, 0.5))} INT`;
    if (pos === 'RB') return `${n(88, 115)} rushing yds, ${n(0.9, 1.4)} TD`;
    if (pos === 'WR') return `${n(5.5, 7.5)} rec, ${n(85, 110)} yds, ${n(0.7, 1.2)} TD`;
    if (pos === 'DE') return `${half(Math.max(2, Math.round((1 + 0.6 * r()) * Math.max(k, 0.6) * g * 2) / 2))} sacks, ${n(0.3, 0.6)} forced fumbles`;
    if (pos === 'LB') return `${n(8, 11)} tackles, ${half(Math.max(1, Math.round((0.4 + 0.4 * r()) * Math.max(k, 0.6) * g * 2) / 2))} sacks`;
    if (pos === 'CB') return `${Math.max(2, Math.round((0.5 + 0.4 * r()) * Math.max(k, 0.6) * g))} interceptions, ${n(1.4, 2.2)} passes broken up`;
    if (pos === 'S') return `${Math.max(2, Math.round((0.4 + 0.3 * r()) * Math.max(k, 0.6) * g))} interceptions, ${n(6, 8)} tackles`;
    if (pos === 'K') {
      const fg = Math.max(4, Math.round((1.8 + r()) * Math.min(1, k + 0.3) * g));
      return `${fg} of ${fg + (r() > 0.5 ? 1 : 0)} field goals, long of ${50 + Math.floor(r() * 9)}`;
    }
    if (pos === 'P') return `${(46 + r() * 5).toFixed(1)} yards a punt, ${n(1.5, 2.5)} inside the 20`;
    return `${(26 + r() * 6).toFixed(1)} yards a kick return, a touchdown`;
  }

  const kq = L => (L.ql || 180) / 180;
  const posAt = (L, o, w, s, t) => {
    const list = POSN[s % 3];
    let p = pick(list, hash(L.lg, w, s, 9));
    if (t === L.team && o && o.mePos === p) p = list[(list.indexOf(p) + 1) % list.length];  // not the man you play
    return p;
  };

  /* a week's six: [{ conf, kind, team, pos, name, line, me }] (null where nobody was named) */
  function weekRows(L, w, o) {
    const H = ensure(L), wk = H.wk[w];
    if (!wk) return [];
    return wk.map((t, s) => {
      const c = Math.floor(s / 3), k = s % 3, me = H.me[w];
      if (t < 0 || !TEAMS[t]) return null;
      if (me && me.k === k && t === L.team) return { conf: c, kind: k, team: t, pos: me.pos, name: me.name, line: me.line, me: true };
      if (t === L.team) return null;
      const pos = posAt(L, o, w, s, t);
      return { conf: c, kind: k, team: t, pos, name: nameOf(L, o, t, pos), line: gameLine(pos, dice(L.lg, w, s, 21), kq(L)) };
    });
  }

  /* a month's six, then the two rookies. A month goes to whoever was named most often in its weeks. */
  function monthRows(L, m, o) {
    const H = ensure(L), mo = months(L)[m], out = [];
    if (!mo) return out;
    const g = mo[1] - mo[0] - 1;  // a bye falls in most months
    for (let s = 0; s < 6; s++) {
      const c = Math.floor(s / 3), k = s % 3, mm = H.mm[m];
      if (mm && mm.k === k && c === TEAMS[L.team].conf) {
        out.push({ conf: c, kind: k, team: L.team, pos: mm.pos, name: mm.name, line: mm.line, me: true });
        continue;
      }
      const tally = {};
      for (let w = mo[0]; w < mo[1]; w++) {
        const t = H.wk[w] ? H.wk[w][s] : -1;
        if (t < 0 || t === L.team) continue;
        const key = t + ':' + posAt(L, o, w, s, t);
        tally[key] = (tally[key] || 0) + 1 + hash(L.lg, m, s, t) * 0.5;
      }
      const best = Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
      if (!best) {
        out.push(null);
        continue;
      }
      const [t, pos] = [+best.split(':')[0], best.split(':')[1]];
      out.push({ conf: c, kind: k, team: t, pos, name: nameOf(L, o, t, pos), line: monthLine(pos, dice(L.lg, m, s, 33), kq(L), g) });
    }
    for (let k = 0; k < 2; k++) {
      const mr = H.mr[m];
      if (mr && mr.k === k) {
        out.push({ conf: -1, kind: k, team: L.team, pos: mr.pos, name: mr.name, line: mr.line, me: true, rookie: true });
        continue;
      }
      const ids = TEAMS.map((_, i) => i).filter(i => i !== L.team), t = pick(ids, hash(L.lg, m, k, 41)), pos = pick(POSN[k], hash(L.lg, m, k, 43)), R = PG.roster;
      // a first-year man is not one of the listed starters: his name is the league's own, the same all season
      const name = R && R.FIRST && R.LAST ? (o && o.short ? '' : pick(R.FIRST, hash(L.lg, t, k, 45)) + ' ') + pick(R.LAST, hash(L.lg, t, k, 47)) : TEAMS[t].name;
      out.push({ conf: -1, kind: k, team: t, pos, name, line: monthLine(pos, dice(L.lg, m, k, 49), kq(L) * 0.85, g), rookie: true });
    }
    return out;
  }

  /* how far the honors have got: the weeks named, and the months that are complete */
  function done(L) {
    const H = ensure(L);
    let wk = -1;
    for (let w = 0; w < H.wk.length; w++) if (H.wk[w]) wk = w;
    const upTo = L.phase === 'reg' ? L.week : L.sched ? L.sched.length : 0;
    return { wk, mo: months(L).filter(m => upTo >= m[1]).length - 1 };
  }

  /* ---------- the page ---------- */
  const esc = s => PG.esc(String(s));
  const badge = t => `<i class="hb" style="--c:${TEAMS[t].c1};color:${PG.inkOn ? PG.inkOn(TEAMS[t].c1) : '#fff'}">${esc(TEAMS[t].ab)}</i>`;
  const rowHtml = (r, what) => `<div class="hr${r.me ? ' me' : ''}">${badge(r.team)}<div><small>${what}</small><b>${esc(r.name)} <em>${esc(r.pos)}</em></b><span>${esc(r.line)}</span></div></div>`;

  /* st: { view: 'wk' | 'mo', i } kept by the screen. Call bind() after putting the markup on the page. */
  function html(L, o, st) {
    const d = done(L), ms = months(L);
    if (d.wk < 0) return '<p class="note">The first Players of the Week are named after week 1.</p>';
    if (st.view === 'mo' && d.mo < 0) st.view = 'wk';
    const max = st.view === 'mo' ? d.mo : d.wk;
    if (st.i == null || st.i > max || st.i < 0) st.i = max;
    if (st.view === 'wk') while (st.i > 0 && !ensure(L).wk[st.i]) st.i--;
    const rows = st.view === 'mo' ? monthRows(L, st.i, o) : weekRows(L, st.i, o), per = st.view === 'mo' ? 'Month' : 'Week';
    const conf = c => {
      const mine = rows.filter(r => r && r.conf === c);
      return mine.length ? `<h3 class="dvh">${esc(CONF[c])} Conference</h3><div class="hn">${mine.map(r => rowHtml(r, `${KIND[r.kind]} Player of the ${per}`)).join('')}</div>` : '';
    };
    const mc = TEAMS[L.team].conf, rk = rows.filter(r => r && r.rookie);
    return `<div class="seg hnv"><button data-hv="wk" class="${st.view === 'wk' ? 'on' : ''}">Weekly</button><button data-hv="mo" class="${st.view === 'mo' ? 'on' : ''}"${d.mo < 0 ? ' disabled' : ''}>Monthly</button></div>
      <div class="hnp"><button data-hd="-1" aria-label="Earlier"${st.i <= 0 ? ' disabled' : ''}>‹</button><b>${st.view === 'mo' ? esc(ms[st.i][2]) : 'Week ' + (st.i + 1)}</b><button data-hd="1" aria-label="Later"${st.i >= max ? ' disabled' : ''}>›</button></div>
      ${conf(mc)}${conf(1 - mc)}${rk.length ? `<h3 class="dvh">Rookies of the Month</h3><div class="hn">${rk.map(r => rowHtml(r, `${KIND[r.kind]} Rookie of the Month`)).join('')}</div>` : ''}
      ${d.mo < 0 && st.view === 'wk' ? `<p class="note">The Players of the Month are named when ${esc(ms[0][2])} ends, after week ${ms[0][1]}.</p>` : ''}`;
  }
  function bind(root, st, redraw) {
    root.querySelectorAll('[data-hv]').forEach(b => b.onclick = () => {
      st.view = b.dataset.hv;
      st.i = null;
      redraw();
    });
    root.querySelectorAll('[data-hd]').forEach(b => b.onclick = () => {
      st.i += +b.dataset.hd;
      redraw();
    });
  }

  /* ---------- league leaders for a season you run as a team ----------
     Every other team's starter is a season line drawn from his team's strength and a seed (the figures a career's
     leader board uses: per game at three-minute quarters); your own men are their real numbers (o.mine(pos) gives
     { name, m } from the season's stat lines). */
  const LEAD = [['Passing yards', 'QB', 'pyd'], ['Passing TD', 'QB', 'ptd'], ['Rushing yards', 'RB', 'ryd'], ['Receiving yards', 'WR', 'recyd'], ['Sacks', 'DE', 'sack'], ['Interceptions', 'CB', 'int'], ['Tackles', 'LB', 'tkl']];
  function synth(L, i, pos) {
    const T = L.tab[i], g = T.w + T.l + (T.t || 0), k = kq(L), r = dice(L.lg, i, pos.charCodeAt(0), pos.charCodeAt(1), 61);
    const q = (1 + ((L.ovrs[i] || 83) - 83) * 0.02) * (0.8 + r() * 0.45), n = x => Math.round(x * g * k * (0.92 + r() * 0.16));
    if (pos === 'QB') {
      const att = n(19 + q * 3);
      return { pyd: Math.round(att * (6 + q * 1.3 + r() * 0.6)), ptd: Math.round(att * (0.022 + q * 0.02 + r() * 0.008)) };
    }
    if (pos === 'WR') {
      const rec = Math.round(n(5.4 + q * 1.2) * (0.6 + q * 0.06));
      return { recyd: Math.round(rec * (11 + q * 2 + r() * 2)) };
    }
    if (pos === 'RB') return { ryd: Math.round(n(13 + q * 3) * (3.6 + q * 0.7 + r() * 0.5)) };
    if (pos === 'DE') return { sack: Math.round((0.32 + q * 0.28) * g * k * (0.92 + r() * 0.16) * 2) / 2 };
    if (pos === 'CB') return { int: n(0.1 + q * 0.12) };
    return { tkl: n(4.6 + q * 1.6) };
  }
  function leaders(L, label, o, conf) {
    const cat = LEAD.find(c => c[0] === label) || LEAD[0], [, pos, f] = cat;
    const rows = TEAMS.map((t, i) => {
      const me = i === L.team, own = me && o && o.mine ? o.mine(pos, f) : null;
      if (me && !own) return null;
      return { name: me ? own.name : nameOf(L, o, i, pos), ab: t.ab, team: i, conf: t.conf, v: me ? own.v : synth(L, i, pos)[f] || 0, me };
    }).filter(r => r && (conf == null || r.conf === conf) && r.v > 0).sort((a, b) => b.v - a.v);
    return { label: cat[0], rows, show: v => half(v) };
  }
  /* the board as markup. st: { cat, conf } kept by the screen */
  function leadersHtml(L, o, st) {
    if (!L.tab || !L.tab.some(t => t.w + t.l + (t.t || 0) > 0)) return '<p class="note">The leaders fill in after week 1.</p>';
    if (!LEAD.some(c => c[0] === st.cat)) st.cat = LEAD[0][0];
    const B = leaders(L, st.cat, o, st.conf), top = B.rows.length ? B.rows[0].v : 0, at = B.rows.findIndex(r => r.me);
    const row = (r, i) => `<tr class="${r.me ? 'me' : ''}"><td><i class="rk">${i + 1}</i>${esc(r.name)} <span style="color:var(--mute)">${esc(r.ab)}</span><i class="lbar"><i style="width:${Math.max(3, Math.round(r.v / top * 100))}%"></i></i></td><td>${B.show(r.v)}</td></tr>`;
    return `${confSeg(st.conf)}<div class="seg wrap ld">${LEAD.map(c => `<button data-lc="${esc(c[0])}" class="${c[0] === st.cat ? 'on' : ''}">${esc(c[0])}</button>`).join('')}</div>
      <table class="lg ldt"><tr><th>${esc(B.label)}</th><th></th></tr>${B.rows.slice(0, 8).map(row).join('')}${at > 7 ? row(B.rows[at], at) : ''}</table>`;
  }
  /* League, or one conference: the same three buttons wherever a leader board is */
  const confSeg = conf => `<div class="seg lcf"><button data-lf="" class="${conf == null ? 'on' : ''}">League</button>${CONF.map((n, c) => `<button data-lf="${c}" class="${conf === c ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>`;
  function bindLeaders(root, st, redraw) {
    root.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => {
      st.cat = b.dataset.lc;
      redraw();
    });
    root.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => {
      st.conf = b.dataset.lf === '' ? null : +b.dataset.lf;
      redraw();
    });
  }

  /* The injury report around the league (2.58): two to four starters on other teams hurt each week, how, and for how
     long. Drawn from the season and the week on dice of its own, so a recap shows the same report each time it is
     opened and nothing in any game changes. */
  const INJ_POS = ['QB', 'RB', 'WR', 'WR', 'DE', 'LB', 'CB', 'S'], INJ_WHAT = ['Hamstring', 'Ankle', 'Knee', 'Shoulder', 'Concussion', 'High ankle', 'Groin', 'Hand', 'Calf', 'Ribs'];
  function injuries(L, w, o) {
    let s = (((L.year || L.season || 1) * 997 + w * 131 + (L.team || 0) * 7) >>> 0) || 1;
    const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296), n = 2 + Math.floor(r() * 3), out = [], used = new Set([L.team]);
    for (let k = 0; k < n; k++) {
      let t = Math.floor(r() * TEAMS.length);
      for (let g = 0; g < 8 && used.has(t); g++) t = Math.floor(r() * TEAMS.length);
      if (used.has(t)) continue;
      used.add(t);
      const pos = INJ_POS[Math.floor(r() * INJ_POS.length)], wk = 1 + Math.floor(r() * r() * 7);
      out.push({ t, pos, name: nameOf(L, o, t, pos), what: INJ_WHAT[Math.floor(r() * INJ_WHAT.length)], wk });
    }
    return out;
  }

  /* The weekly recap (2.9), the way a broadcast's Sunday round-up runs: each conference's Players of the Week, the MVP
     race (passing yards and touchdowns, weighed with how the team is doing), and the leader in each of four
     categories. w: the week just played (0-based). Markup only; the screen that shows it binds its Continue. */
  /* (the MVP race starts with week 4, when there is a race to speak of) */
  function recapHtml(L, w, o) {
    if (!L.tab || !L.tab.some(t => t.w + t.l + (t.t || 0) > 0)) return '';
    const rows = weekRows(L, w, o).filter(r => r && r.kind < 2), ab = t => TEAMS[t] ? TEAMS[t].ab : '';
    const pow = rows.map(r => `<tr class="${r.me ? 'me' : ''}"><td><small>${esc(CONF[r.conf])} ${r.kind ? 'D' : 'O'}</small> ${esc(r.name)} <span class="rmu">${esc(ab(r.team))}</span></td><td>${esc(r.line || '')}</td></tr>`).join('');
    const yd = leaders(L, 'Passing yards', o).rows, td = new Map(leaders(L, 'Passing TD', o).rows.map(r => [r.team, r.v]));
    const pct = t => {
      const T = L.tab[t], g = T.w + T.l + (T.t || 0);
      return g ? (T.w + (T.t || 0) / 2) / g : 0.5;
    };
    let all = w < 3 ? [] : yd.filter(r => L.tab[r.team].w + L.tab[r.team].l + (L.tab[r.team].t || 0) > 0).map(r => ({ ...r, s: (r.v / 20 + (td.get(r.team) || 0) * 4) * (0.55 + pct(r.team) * 0.9), line: `${half(r.v)} yds · ${td.get(r.team) || 0} TD` }));
    /* a career player's own line (2.50): his MVP score from his own season (o.meRace), ranked among the passers;
       shown in the top three, or under them with his place */
    const meR = w >= 3 && o && o.meRace ? o.meRace() : null;
    if (meR && meR.s > 0) all = all.filter(r => !r.me).concat([{ ...meR, me: true, s: meR.s * (0.55 + pct(meR.team) * 0.9) }]);
    all.sort((a, b) => b.s - a.s);
    const mvp = all.slice(0, 3), myAt = all.findIndex(r => r.me);
    if (myAt > 2) mvp.push({ ...all[myAt], at: myAt });
    const top = mvp.length ? mvp[0].s : 1;
    const race = mvp.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td><i class="rk">${(r.at ?? i) + 1}</i>${esc(r.name)} <span class="rmu">${esc(r.ab)} · ${L.tab[r.team].w}-${L.tab[r.team].l}</span><i class="lbar"><i style="width:${Math.max(4, Math.round(r.s / top * 100))}%"></i></i></td><td>${esc(r.line)}</td></tr>`).join('');
    const lead = ['Passing yards', 'Rushing yards', 'Receiving yards', 'Sacks'].map(c => {
      const b = leaders(L, c, o), r = b.rows[0];
      return r ? `<tr class="${r.me ? 'me' : ''}"><td><small>${esc(c)}</small> ${esc(r.name)} <span class="rmu">${esc(r.ab)}</span></td><td>${half(r.v)}</td></tr>` : '';
    }).join('');
    const inj = injuries(L, w, o).map(x => `<tr><td><small>${x.pos}</small> ${esc(x.name)} <span class="rmu">${esc(ab(x.t))}</span></td><td>${x.what} · ${x.wk === 1 ? 'week to week' : `out ${x.wk} wks`}</td></tr>`).join('');
    return `${pow ? `<h2 class="lkh">Players of the week</h2><table class="lg rcp">${pow}</table>` : ''}${race ? `<h2 class="lkh">MVP race</h2><table class="lg ldt rcp">${race}</table>` : ''}<h2 class="lkh">Leaders</h2><table class="lg rcp">${lead}</table>${inj ? `<h2 class="lkh">Injuries</h2><table class="lg rcp">${inj}</table>` : ''}`;
  }

  PG.honors = { recapHtml, KIND, months, monthOf, monthEnd, week, mine, mineMonth, mineRookie, mineIn, weekRows, monthRows, done, html, bind, leaders, leadersHtml, bindLeaders, confSeg };
})();
