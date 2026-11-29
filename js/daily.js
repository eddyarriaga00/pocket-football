/* PocketFootball: daily challenges. Three small jobs a day, the same for everyone that day, done in any mode. Each
   pays Legacy XP, which belongs to you and not to any one career; all three pay a bonus, and a run of full days pays
   more. Every Legacy level turns up a jersey (js/locker.js). Kept on this device with everything else. */
(() => {
  'use strict';
  const PG = window.PG, { load, save, scr, $ } = PG, esc = PG.esc, KEY = 'pg.daily.v1';
  /* xp: Legacy XP in all; day: the day `picks`, `prog` and `done` are for; bonus: today's all-three bonus was paid;
     streak: full days in a row up to `full`, the last full day */
  const S = Object.assign({ xp: 0, day: '', picks: [], prog: {}, done: {}, bonus: false, streak: 0, full: '' }, load(KEY, {}));

  /* [id, what to do, how much of it, XP, what a finished game adds (g: us, them, won, stats, mode, tc)] */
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
    ['timed', 'Catch three passes on time', 3, 150, g => g.tc || 0],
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
    const day = dayOf(), timedOn = !!(PG.SET && PG.SET.tcatch);
    if (S.day === day && S.picks.length === 3 && S.picks.every(of)) {
      /* timed catching is a setting, off to begin with: with it off, a "catch on time" challenge not yet started is
         swapped for the first other one that fits */
      const at = S.picks.indexOf('timed');
      if (at >= 0 && !timedOn && !S.prog.timed && !S.done.timed) {
        const groups = [['win', 'win2', 'margin'], ['career', 'season']];
        const sub = POOL.map(c => c[0]).find(id => id !== 'timed' && !S.picks.includes(id) && !groups.some(g => g.includes(id) && S.picks.some(p => g.includes(p))));
        if (sub) {
          S.picks[at] = sub;
          save(KEY, S);
        }
      }
      return;
    }
    let h = 2166136261;
    for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const next = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296;
    const left = POOL.map(c => c[0]).filter(id => id !== 'timed' || timedOn), picks = [], clash = [['win', 'win2', 'margin'], ['career', 'season']];
    while (picks.length < 3) {
      const id = left.splice(Math.floor(next() * left.length), 1)[0];
      if (clash.some(g => g.includes(id) && picks.some(p => g.includes(p)))) continue;
      picks.push(id);
    }
    if (S.full !== day && S.full !== dayBefore(day)) S.streak = 0;  // a day was missed
    Object.assign(S, { day, picks, prog: {}, done: {}, bonus: false });
    save(KEY, S);
  }

  function pay(xp) {
    const before = levelOf(S.xp).lv;
    S.xp += xp;
    const after = levelOf(S.xp).lv;
    for (let l = before; l < after; l++) if (PG.locker && PG.locker.find) PG.locker.find(PG.SET.me || 0);  // a level: a jersey
    return after > before ? after : 0;
  }

  const doneN = () => S.picks.filter(id => S.done[id]).length;

  PG.daily = {
    /* a finished game from any mode */
    game(g) {
      today();
      g.won = g.us > g.them;
      const got = [];
      let up = 0;
      for (const id of S.picks) {
        if (S.done[id]) continue;
        const c = of(id);
        S.prog[id] = Math.min(c[2], (S.prog[id] || 0) + Math.max(0, c[4](g) || 0));
        if (S.prog[id] >= c[2]) {
          S.done[id] = true;
          up = pay(c[3]) || up;
          got.push(c[1] + ' · +' + c[3]);
        }
      }
      if (doneN() === 3 && !S.bonus) {
        S.bonus = true;
        S.streak = S.full === dayBefore(S.day) ? S.streak + 1 : 1;
        S.full = S.day;
        const extra = BONUS + Math.min(STREAK_MAX, (S.streak - 1) * STREAK);
        up = pay(extra) || up;
        got.push('All three · +' + extra);
      }
      save(KEY, S);
      if (got.length) {
        if (PG.snd) PG.snd('chime');
        PG.banner(up ? 'Legacy level ' + up : 'Daily challenge', got.join(' · ') + ' XP', 3600);
      }
      return got;
    },
    /* the strip on the menu: three pips for today's three, the level and how far into it */
    strip() {
      today();
      const L = levelOf(S.xp);
      return `<button class="dly" id="mD"><span class="dp">${S.picks.map(id => `<i class="${S.done[id] ? 'on' : ''}"></i>`).join('')}</span><b>Daily ${doneN()}/3</b><span class="dl">Legacy ${L.lv}</span><span class="dbar"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></span></button>`;
    },
    open() {
      PG.toMenu();
      today();
      const L = levelOf(S.xp), now = new Date(), left = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 3600000));
      const row = id => {
        const c = of(id), n = S.done[id] ? c[2] : S.prog[id] || 0;
        return `<div class="dc${S.done[id] ? ' on' : ''}"><b>${esc(c[1])}</b><em>+${c[3]} XP</em><span class="dbar"><i style="width:${Math.round(n / c[2] * 100)}%"></i></span><small>${c[2] > 1 ? `${n} / ${c[2]}` : S.done[id] ? 'Done' : ''}</small></div>`;
      };
      const next = BONUS + Math.min(STREAK_MAX, (S.full === dayBefore(S.day) || S.full === S.day ? S.streak - (S.bonus ? 1 : 0) : 0) * STREAK);
      scr.innerHTML = `<div class="menu solid fill"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Daily <em>challenges</em></h1>
  <div class="dlv"><b>Legacy level ${L.lv}</b><span>${L.into} / ${L.need} XP</span><span class="dbar"><i style="width:${Math.round(L.into / L.need * 100)}%"></i></span><small>Every level turns up a jersey.</small></div>
  <h2 class="lkh">Today · new in ${left} hour${left === 1 ? '' : 's'}</h2>
  ${S.picks.map(row).join('')}
  <div class="dc${S.bonus ? ' on' : ''}"><b>All three</b><em>+${S.bonus ? BONUS + Math.min(STREAK_MAX, (S.streak - 1) * STREAK) : next} XP</em><span class="dbar"><i style="width:${Math.round(doneN() / 3 * 100)}%"></i></span><small>${S.streak > 0 ? `${S.streak} day${S.streak === 1 ? '' : 's'} in a row` : 'A day in a row adds 50'}</small></div>
  <p class="note">Any mode counts. Yards, points and passes add up over the day's games.</p></div>`;
      $('#bk').onclick = PG.showMenu;
    },
    levelOf,
    /* test hooks */
    get data() {
      return S;
    },
    test: { POOL, today, pay, reset() { Object.assign(S, { xp: 0, day: '', picks: [], prog: {}, done: {}, bonus: false, streak: 0, full: '' }); save(KEY, S); } },
  };
})();
