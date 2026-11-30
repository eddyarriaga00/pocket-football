/* PocketFootball: daily challenges. Three small jobs a day, the same for everyone that day, done in any mode. Each
   pays Legacy XP, which belongs to you and not to any one career; all three pay a bonus, and a run of full days pays
   more. Every Legacy level turns up a jersey (js/locker.js). Kept on this device with everything else. */
(() => {
  'use strict';
  const PG = window.PG, { load, save, scr, $ } = PG, esc = PG.esc, KEY = 'pg.daily.v1';
  /* xp: Legacy XP in all; day: the day `picks`, `prog` and `done` are for; bonus: today's all-three bonus was paid;
     streak: full days in a row up to `full`, the last full day */
  const S = Object.assign({ xp: 0, day: '', picks: [], prog: {}, done: {}, bonus: false, streak: 0, full: '' }, load(KEY, {}));
  /* Since 1.95 a finished challenge is claimed, with a tap on this page: paid: { id: true } claimed today, bpaid: the
     all-three bonus claimed, late: XP left unclaimed when the day ran out, added then and said once. A save from
     before had everything paid as it was done. */
  if (!S.paid) {
    S.paid = { ...S.done };
    S.bpaid = !!S.bonus;
  }

  /* [id, what to do, how much of it, XP, what a finished game adds (g: us, them, won, stats, mode, perf)] */
  const POOL = [
    ['win', 'Win a game', 1, 100, g => +g.won],
    ['win2', 'Win two games', 2, 200, g => +g.won],
    ['games3', 'Finish three games', 3, 150, () => 1],
    ['pass', 'Throw for 250 yards', 250, 150, g => g.stats[0].pass],
    ['rush', 'Run for 100 yards', 100, 150, g => g.stats[0].rush],
    ['comp', 'Complete 15 passes', 15, 100, g => g.stats[0].comp],
    ['pts', 'Score 35 points', 35, 150, g => g.us],
    ['margin', 'Win a game by 10 or more', 1, 200, g => +(g.us - g.them >= 10)],
    ['hold', 'Hold a team under 10 points', 1, 200, g => +(g.them < 10)],
    ['take', 'Take the ball away twice', 2, 200, g => g.stats[1].to],
    ['clean', 'Finish a game without a turnover', 1, 150, g => +(g.stats[0].to === 0)],
    ['career', 'Play a career game', 1, 100, g => +(g.mode === 'career')],
    ['season', 'Play a season game', 1, 100, g => +(g.mode === 'season')],
    ['perfect', 'Throw three perfect passes', 3, 150, g => g.perf || 0],
  ];
  const BONUS = 150, STREAK = 50, STREAK_MAX = 250;
  const of = id => POOL.find(c => c[0] === id);
  const dayOf = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dayBefore = day => {
    const [y, m, d] = day.split('-').map(Number);
    return dayOf(new Date(y, m - 1, d - 1));
  };

  /* Legacy levels: the first takes 400 XP and each one after it 100 more */
  function levelOf(xp) {
    let lv = 1, need = 400;
    while (xp >= need) {
      xp -= need;
      lv++;
      need += 100;
    }
    return { lv, into: xp, need };
  }

  /* today's three: drawn by the date, so the day decides and not the dice, and no two of a kind (one of the two wins,
     one of the two modes) */
  function today() {
    const day = dayOf();
    /* "Catch three passes on time" went with timed catching (1.86): a day that had it keeps its place and its
       progress as "Throw three perfect passes" */
    const old = S.picks.indexOf('timed');
    if (old >= 0) {
      S.picks[old] = S.picks.includes('perfect') ? 'clean' : 'perfect';
      delete S.prog.timed;
      delete S.done.timed;
      save(KEY, S);
    }
    if (S.day === day && S.picks.length === 3 && S.picks.every(of)) return;
    let h = 2166136261;
    for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const next = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296;
    const left = POOL.map(c => c[0]), picks = [], clash = [['win', 'win2', 'margin'], ['career', 'season']];
    while (picks.length < 3) {
      const id = left.splice(Math.floor(next() * left.length), 1)[0];
      if (clash.some(g => g.includes(id) && picks.some(p => g.includes(p)))) continue;
      picks.push(id);
    }
    if (S.full !== day && S.full !== dayBefore(day)) S.streak = 0;  // a day was missed
    const owed = unclaimed();  // nothing earned is lost: what was left unclaimed goes in as the day turns
    if (owed) {
      pay(owed);
      S.late = (S.late || 0) + owed;
    }
    Object.assign(S, { day, picks, prog: {}, done: {}, bonus: false, paid: {}, bpaid: false });
    save(KEY, S);
  }

  function pay(xp) {
    const before = levelOf(S.xp).lv;
    S.xp += xp;
    const after = levelOf(S.xp).lv;
    for (let l = before; l < after; l++) if (PG.locker && PG.locker.find) PG.locker.find(PG.SET.me || 0);  // a level: a jersey
    return after > before ? after : 0;
  }

  /* the last seven days, today last: [letter, a full day in the streak, today] */
  function week() {
    const out = [], lit = new Set();
    if (S.full && S.streak > 0) for (let i = 0, d = S.full; i < Math.min(7, S.streak); i++, d = dayBefore(d)) lit.add(d);
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      out.push(['SMTWTFS'[d.getDay()], lit.has(dayOf(d)), i === 0]);
    }
    return out;
  }
  /* the Legacy levels that also bring a title (js/milestones.js TITLES), and a jersey for the road */
  const TITLE_AT = { 5: 'Veteran title', 10: 'Icon title' };
  const JERSEY = 'M8 3l-5 3 2 5 2-1v11h10V10l2 1 2-5-5-3c-.5 1.7-2 3-4 3S8.5 4.7 8 3z';
  const doneN = () => S.picks.filter(id => S.done[id]).length;
  const bonusXp = () => BONUS + Math.min(STREAK_MAX, (S.streak - 1) * STREAK);
  /* XP finished and not yet claimed */
  function unclaimed() {
    let n = 0;
    for (const id of S.picks) if (S.done[id] && !S.paid[id] && of(id)) n += of(id)[3];
    if (S.bonus && !S.bpaid) n += bonusXp();
    return n;
  }
  /* claim one (an id, or 'all3' for the bonus): pays it, and says so if it made a level */
  function claim(id) {
    let xp = 0;
    if (id === 'all3') {
      if (!S.bonus || S.bpaid) return 0;
      S.bpaid = true;
      xp = bonusXp();
    } else {
      if (!S.done[id] || S.paid[id]) return 0;
      S.paid[id] = true;
      xp = of(id)[3];
    }
    const up = pay(xp);
    save(KEY, S);
    if (PG.snd) PG.snd(up ? 'fanfare' : 'chime');
    if (up) PG.banner('Legacy level ' + up, 'A new jersey is in the locker', 3200);
    return xp;
  }

  PG.daily = {
    /* a finished game from any mode */
    game(g) {
      today();
      g.won = g.us > g.them;
      const got = [];
      for (const id of S.picks) {
        if (S.done[id]) continue;
        const c = of(id);
        S.prog[id] = Math.min(c[2], (S.prog[id] || 0) + Math.max(0, c[4](g) || 0));
        if (S.prog[id] >= c[2]) {
          S.done[id] = true;
          got.push(c[1]);
        }
      }
      if (doneN() === 3 && !S.bonus) {
        S.bonus = true;
        S.streak = S.full === dayBefore(S.day) ? S.streak + 1 : 1;
        S.full = S.day;
        got.push('All three');
      }
      save(KEY, S);
      if (got.length) {
        if (PG.snd) PG.snd('chime');
        PG.banner('Daily challenge done', got.join(' · ') + ' · claim ' + unclaimed() + ' XP on the Daily page', 3600);
      }
      return got;
    },
    /* the strip on the menu: three pips for today's three, the level and how far into it */
    strip() {
      today();
      const L = levelOf(S.xp);
      const owe = unclaimed();
      return `<button class="dly${owe ? ' claim' : ''}" id="mD"${owe ? ` aria-label="Daily challenges: ${owe} XP to claim"` : ''}><span class="dp">${S.picks.map(id => `<i class="${S.done[id] ? 'on' : ''}"></i>`).join('')}</span><b>Daily ${doneN()}/3</b><span class="dl">Legacy ${L.lv}</span><span class="dbar"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></span></button>`;
    },
    open() {
      PG.toMenu();
      today();
      const L = levelOf(S.xp), jc = PG.locker && PG.locker.counts ? PG.locker.counts() : [0, 1], allJ = jc[0] >= jc[1], now = new Date(), left = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 3600000));
      const xpOf = (id, xp) => S.done[id] && !S.paid[id] ? `<button class="dcl" data-c="${id}">Claim +${xp}</button>` : `<em>${S.paid[id] ? 'Claimed' : '+' + xp + ' XP'}</em>`;
      const row = id => {
        const c = of(id), n = S.done[id] ? c[2] : S.prog[id] || 0;
        return `<div class="dc${S.done[id] ? ' on' : ''}"><b>${esc(c[1])}</b>${xpOf(id, c[3])}<span class="dbar"><i style="width:${Math.round(n / c[2] * 100)}%"></i></span><small>${c[2] > 1 ? `${n} / ${c[2]}` : S.done[id] ? 'Done' : ''}</small></div>`;
      };
      const next = BONUS + Math.min(STREAK_MAX, (S.full === dayBefore(S.day) || S.full === S.day ? S.streak - (S.bonus ? 1 : 0) : 0) * STREAK);
      scr.innerHTML = `<div class="menu solid fill"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Daily <em>challenges</em></h1>
  <div class="dlv"><b>Legacy level ${L.lv}</b><span>${L.into} / ${L.need} XP</span><span class="dbar"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></span><small>${allJ ? 'Every jersey found.' : 'Every level turns up a jersey.'}</small></div>
  <h2 class="lkh">Today · new in ${left} hour${left === 1 ? '' : 's'}</h2>
  ${S.picks.map(row).join('')}
  <div class="dc${S.bonus ? ' on' : ''}"><b>All three</b>${S.bonus && !S.bpaid ? `<button class="dcl" data-c="all3">Claim +${bonusXp()}</button>` : `<em>${S.bpaid ? 'Claimed' : '+' + next + ' XP'}</em>`}<span class="dbar"><i style="width:${Math.round(doneN() / 3 * 100)}%"></i></span><small>${S.streak > 0 ? `${S.streak} day${S.streak === 1 ? '' : 's'} in a row` : 'A day in a row adds 50'}</small></div>
  <h2 class="lkh">Your week</h2><div class="dwk">${week().map(([d, on, t]) => `<span class="${on ? 'on' : ''}${t ? ' t' : ''}"><i></i><small>${d}</small></span>`).join('')}</div>
  <h2 class="lkh">Next levels</h2><div class="drd">${[1, 2, 3, 4].map(k => {
        const lv = L.lv + k, t = TITLE_AT[lv];
        return `<span class="${k === 1 ? 'nx' : ''}"><b>${lv}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${JERSEY}"/></svg><small>${t ? esc(t) : allJ ? 'Level up' : 'Jersey'}</small></span>`;
      }).join('')}</div>
  <p class="note">Any mode counts. Yards, points and passes add up over the day's games.</p></div>`;
      $('#bk').onclick = PG.showMenu;
      if (S.late) {
        PG.toast && PG.toast(`${S.late} XP left unclaimed yesterday was added`);
        S.late = 0;
        save(KEY, S);
      }
      scr.querySelectorAll('.dcl').forEach(b => (b.onclick = () => {
        const top = scr.firstElementChild.scrollTop, xp = claim(b.dataset.c);
        PG.daily.open();
        scr.firstElementChild.scrollTop = top;
        if (xp && PG.toast) PG.toast(`+${xp} Legacy XP`);
      }));
    },
    levelOf, claim, unclaimed,
    /* test hooks */
    get data() {
      return S;
    },
    test: { POOL, today, pay, reset() { Object.assign(S, { xp: 0, day: '', picks: [], prog: {}, done: {}, bonus: false, streak: 0, full: '', paid: {}, bpaid: false, late: 0 }); save(KEY, S); } },
  };
})();
