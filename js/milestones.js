/* PocketFootball: milestones. A short list of things worth doing once, earned in any mode and kept on this device.
   game.js reports every finished game here; Season, Career and the training camp report their own. */
(() => {
  'use strict';
  const PG = window.PG, { load, save, scr, $ } = PG, KEY = 'pg.milestones.v1';
  const S = Object.assign({ got: {}, games: 0 }, load(KEY, {}));

  /* [id, name, how to earn it, test on a finished game (left out when another screen reports it)] */
  const LIST = [
    ['win', 'First win', 'Win a game in any mode', g => g.won],
    ['shut', 'Shutout', 'Win without giving up a point', g => g.won && g.them === 0],
    ['pts', 'Light it up', 'Score 30 or more in a game', g => g.us >= 30],
    ['air', 'Air show', 'Throw for 200 yards in a game', g => g.stats[0].pass >= 200],
    ['gnd', 'Ground and pound', 'Run for 80 yards in a game', g => g.stats[0].rush >= 80],
    ['take', 'Ball hawks', 'Take the ball away twice in a game', g => g.stats[1].to >= 2],
    ['ot', 'Overtime', 'Win a game in overtime', g => g.won && g.ot],
    ['wx', 'Mudder', 'Win a game in rain or snow', g => g.won && (g.weather === 'rain' || g.weather === 'snow')],
    ['pro', 'Giant killer', 'Win on All-Pro or Legend', g => g.won && g.diff >= 3],
    ['ten', 'Season ticket', 'Finish ten games', () => S.games >= 10],
    ['camp', 'Camp graduate', 'Earn a star in all three training drills'],
    ['title', 'Champion', 'Win a title in Season or Career'],
    // added 2026-11-17
    ['gun', 'Gunslinger', 'Throw for 300 yards in a game', g => g.stats[0].pass >= 300],
    ['fifty', 'Half a hundred', 'Score 50 points in a game', g => g.us >= 50],
    ['rout', 'Statement', 'Win by 28 or more', g => g.us - g.them >= 28],
    ['close', 'Nail-biter', 'Win by 3 points or fewer', g => g.won && g.us - g.them <= 3],
    ['wall', 'Brick wall', 'Win holding them under 150 yards', g => g.won && g.stats[1].pass + g.stats[1].rush < 150],
    ['back', 'Comeback', 'Win after trailing by 14 or more', g => g.won && g.down >= 14],
    ['clutch', 'Clutch', 'Take the lead for good in the 4th quarter or overtime', g => g.won && g.late],
    ['leg', 'Legendary', 'Win on Legend', g => g.won && g.diff >= 4],
    ['fifty_g', 'Lifer', 'Finish 50 games', () => S.games >= 50],
    ['reg', 'Full slate', 'Finish a regular season in Season or Career'],
    ['perf', 'Perfect season', 'Go unbeaten through a regular season'],
    ['mvp', 'Most valuable', 'Win League MVP in Career'],
    ['hof', 'Hall of Famer', 'Be voted into the hall of fame'],
    // added 2026-11-29
    ['forty', 'Forty burger', 'Score 40 or more in a game', g => g.us >= 40],
    ['bomb', 'Bombs away', 'Throw for 400 yards in a game', g => g.stats[0].pass >= 400],
    ['doze', 'Bulldozer', 'Run for 150 yards in a game', g => g.stats[0].rush >= 150],
    ['bal', 'Balanced attack', 'Throw for 150 and run for 100 in one game', g => g.stats[0].pass >= 150 && g.stats[0].rush >= 100],
    ['clean', 'Clean hands', 'Win without a turnover', g => g.won && g.stats[0].to === 0],
    ['four', 'Thieves', 'Take the ball away four times in a game', g => g.stats[1].to >= 4],
    ['rain', 'Rain maker', 'Win a game in the rain', g => g.won && g.weather === 'rain'],
    ['snow', 'Snow day', 'Win a game in the snow', g => g.won && g.weather === 'snow'],
    ['hot', 'Hot streak', 'Win five games in a row', () => (S.ws || 0) >= 5],
    ['cent', 'Centurion', 'Finish 100 games', () => S.games >= 100]
  ];

  /* Titles: a name to wear under the wordmark on the start menu. Each comes with a milestone (its id) or a Legacy
     level (a number); Rookie is everyone's. The one worn is kept in S.title. */
  const TITLES = [['', 'Rookie'], ['win', 'Winner'], ['gun', 'Gunslinger'], ['wall', 'Brick Wall'], ['back', 'Comeback Kid'], ['clutch', 'Closer'], ['pro', 'Giant Killer'],
    [5, 'Veteran'], ['fifty_g', 'Lifer'], ['leg', 'Legend'], ['title', 'Champion'], ['perf', 'Perfect'], [10, 'Icon'], ['mvp', 'MVP'], ['hof', 'Hall of Famer'], ['bomb', 'Cannon'], ['hot', 'Red Hot'], ['cent', 'Centurion']];
  const legacy = () => (PG.daily && PG.daily.levelOf ? PG.daily.levelOf(PG.daily.data.xp).lv : 1);
  const hasTitle = ([k]) => k === '' || (typeof k === 'number' ? legacy() >= k : !!S.got[k]);
  const titleHow = ([k]) => k === '' ? 'Yours from the start' : typeof k === 'number' ? `Reach Legacy level ${k}` : LIST.find(m => m[0] === k)[2];
  const worn = () => {
    const t = TITLES.find(x => x[1] === S.title);
    return t && hasTitle(t) ? t[1] : 'Rookie';
  };

  /* a small line drawing for each */
  const ICON = {
    win: 'M6 21V4M6 4h11l-2.5 4L17 12H6',
    shut: 'M12 3l7 3v5c0 4.6-2.9 7.9-7 10-4.1-2.1-7-5.4-7-10V6z',
    pts: 'M12 3c.6 3.6 5 5.6 5 10.5a5 5 0 01-10 0c0-2.6 1.4-3.7 2.2-5.8C10.5 9 11.4 10.2 12 11.5 12.3 8.6 12 5.6 12 3z',
    air: 'M3 19c3.5-7 9.5-12 18-14M14.5 6.5l3-1.5-.5 3.5',
    gnd: 'M5 6l6 6-6 6M12 6l6 6-6 6',
    take: 'M4 8h13l-3-3M20 16H7l3 3',
    ot: 'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v4l3 2',
    wx: 'M7 14.5a3.8 3.8 0 01-.3-7.6A5 5 0 0116.5 6 3.6 3.6 0 0117 14.5zM8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5',
    pro: 'M3 20l6-11 4 6 3-4 5 9z',
    ten: 'M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4zM14.5 7v10',
    camp: 'M12 3l5 16H7zM5 19h14M9.6 11h4.8',
    title: 'M4 17l2-9 4 4 2-6 2 6 4-4 2 9zM4 20h16',
    gun: 'M4 12h11M11 8l4 4-4 4M17 6v12M20 9v6',
    fifty: 'M10 5H5v5c1-1 2-1.5 3-1.5a3.5 3.5 0 010 7c-1.4 0-2.5-.6-3-1.5M16.5 5a3.5 3.5 0 013.5 3.5v7a3.5 3.5 0 01-7 0v-7A3.5 3.5 0 0116.5 5z',
    rout: 'M4 18l6-6 4 4 6-8M15 8h5v5',
    close: 'M12 4a8 8 0 108 8M12 12l5-5M16 3h5v5',
    wall: 'M3 6h18v4H3zM3 14h18v4H3zM9 6v4M15 6v4M6 14v4M12 14v4M18 14v4',
    back: 'M4 18l5-7 4 3 7-9M15 5h5v5M4 6v4',
    clutch: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5h4M8 3.5L6 2M16 3.5L18 2',
    leg: 'M3 20l7-12 3.5 5 2.5-3 5 10zM10 8V3l4 1.6L10 6',
    fifty_g: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h3',
    reg: 'M4 5h16v15H4zM4 9h16M8 3v4M16 3v4M8 14l2.5 2.5L16 12',
    perf: 'M12 3a9 9 0 100 18 9 9 0 000-18zM8 12l3 3 5-6',
    mvp: 'M12 3l3 6h6l-5 4 2 7-6-4-6 4 2-7-5-4h6z',
    hof: 'M3 9l9-6 9 6M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18',
    forty: 'M9 5L4 13h6M9 9v10M16.500 5a3.500 3.500 0 013.500 3.500v7a3.500 3.500 0 01-7 0v-7A3.500 3.500 0 0116.500 5z',
    bomb: 'M4 19c2-8 7-13 16-14M20 5l-4 .500M20 5l-.500 4M5 13l-1.500-1.500M9 9L7.500 7.500',
    doze: 'M3 17h18M5 17V9h7l3 4h4v4M7 20a1.500 1.500 0 100-3 1.500 1.500 0 000 3zM17 20a1.500 1.500 0 100-3 1.500 1.500 0 000 3z',
    bal: 'M12 4v16M5 8h14M5 8l-2.500 6h5zM19 8l-2.500 6h5zM8 20h8',
    clean: 'M7 12V6.500a1.500 1.500 0 013 0V11m0-5.500a1.500 1.500 0 013 0V11m0-4a1.500 1.500 0 013 0v7a6 6 0 01-6 6c-3 0-4.500-1.500-6-4l-2-3.500a1.400 1.400 0 012.400-1.400L7 14',
    four: 'M4 8h13l-3-3M20 16H7l3 3M12 10.500v3',
    rain: 'M7 13a3.800 3.800 0 01-.300-7.600A5 5 0 0116.500 5 3.600 3.600 0 0117 13zM8 16v3M12 17v3M16 16v3',
    snow: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-1.500M12 6l2-1.500M12 18l-2 1.500M12 18l2 1.500',
    hot: 'M12 3c1 3.500 5 5.500 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .500 1.500 1 2 2 2.500C11 9 10.500 6 12 3z',
    cent: 'M5 4h14v16H5zM9 9h6M9 13h6M9 17h6'
  };

  function earn(ids) {
    const fresh = ids.filter(id => !S.got[id]);
    if (!fresh.length) return;
    const was = count();
    for (const id of fresh) S.got[id] = Date.now();
    S.fresh = (S.fresh || []).concat(fresh);  // not looked at yet: the menu says "new" and the screen opens on them
    save(KEY, S);
    /* a count reached opens an accent color (Settings, Look) */
    const open = Object.entries(PG.ACC_EARN || {}).filter(([, [, n]]) => was < n && count() >= n).map(([k]) => k);
    const news = TITLES.filter(t => fresh.includes(t[0])).map(t => 'New title: ' + t[1]).concat(open.length ? [`New accent color: ${open.join(', ')}`] : []);
    if (news.length) setTimeout(() => PG.toast && PG.toast(news.join(' · ')), 3400);
    PG.snd('chime');
    PG.banner(fresh.length > 1 ? 'Milestones' : 'Milestone', fresh.map(id => LIST.find(m => m[0] === id)[1]).join(' · '), 3200);
  }

  const count = () => LIST.filter(m => S.got[m[0]]).length;

  PG.milestones = {
    /* a finished game, from any mode: { us, them, stats, ot, diff, weather } */
    game(g) {
      S.games++;
      save(KEY, S);
      g.won = g.us > g.them;
      S.ws = g.won ? (S.ws || 0) + 1 : 0;  // wins in a row, for Hot streak
      let down = 0, late = false, ahead = false;
      for (const e of g.scores || []) {
        const d = e.score[0] - e.score[1];
        down = Math.max(down, -d);
        if (d > 0 && !ahead) late = e.q >= 4;  // the score that put you ahead (again)
        ahead = d > 0;
      }
      g.down = down;
      g.late = late && ahead;
      earn(LIST.filter(m => m[3] && m[3](g)).map(m => m[0]));
    },
    earn: id => earn([id]),
    /* a regular season played to the end, in Season or Career: your team's record */
    regEnd(rec) {
      earn(rec && !rec.l ? ['reg', 'perf'] : ['reg']);
    },
    summary: () => `Milestones ${count()}/${LIST.length}${S.fresh && S.fresh.length ? ' · new' : ''}`,
    n: () => count(),
    title: worn,
    open(tab) {
      PG.toMenu();
      /* two parts: what is left to earn (shown first while anything is left) and what is earned */
      const left = LIST.length - count(), isNew = S.fresh || [], show = tab === 'on' || tab === 'no' || tab === 'ti' ? tab : isNew.length ? 'on' : left ? 'no' : 'on', list = show === 'ti' ? [] : LIST.filter(m => !!S.got[m[0]] === (show === 'on')).sort((a, b) => isNew.includes(b[0]) - isNew.includes(a[0]));  // the new ones first
      const mine = TITLES.filter(hasTitle).length, earn = Object.values(PG.ACC_EARN || {}), nEarn = earn.length, cols = 6 + earn.filter(([, n]) => count() >= n).length;
      /* everything you have earned at a glance: each tile opens its own screen */
      const jer = PG.locker && PG.locker.counts ? PG.locker.counts() : [0, 0];
      scr.innerHTML = `<div class="menu solid fill"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Milestones</h1>
  <div class="awt">${[['ti', mine, TITLES.length, 'Titles'], ['je', jer[0], jer[1], 'Jerseys'], ['co', cols, 6 + nEarn, 'Colors'], ['lv', legacy(), 0, 'Legacy level']].map(([k, n, of, l]) => `<button data-aw="${k}"><b>${n}${of ? `<i>/${of}</i>` : ''}</b><small>${l}</small></button>`).join('')}</div>
  <div class="trp" style="margin-top:12px"><i style="width:${count() / LIST.length * 100}%"></i></div>
  <div class="mrw" aria-label="Accent colors to earn">${Object.entries(PG.ACC_EARN || {}).map(([k, [c, n]]) => `<span class="${count() >= n ? 'on' : ''}" style="--c:${c};left:${n / LIST.length * 100}%"><i></i><small>${n}</small></span>`).join('')}</div>
  <p class="note" style="margin:0 0 10px">Every fifth milestone opens a new accent color in Settings.</p>
  <div class="seg"><button data-t="no" class="${show === 'no' ? 'on' : ''}">To earn · ${left}</button><button data-t="on" class="${show === 'on' ? 'on' : ''}">Earned · ${count()}</button><button data-t="ti" class="${show === 'ti' ? 'on' : ''}">Titles · ${mine}</button></div>
  ${show === 'ti' ? `<div class="ttg">${TITLES.map(t => hasTitle(t) ? `<button data-ti="${t[1]}" class="${worn() === t[1] ? 'on' : ''}"><b>${t[1]}</b><small>${worn() === t[1] ? 'Wearing' : 'Tap to wear'}</small></button>` : `<button class="no" disabled><b>${t[1]}</b><small>${titleHow(t)}</small></button>`).join('')}</div><p class="note">Your title shows under the name of the game on the start menu.</p>` : ''}
  ${list.length || show === 'ti' ? '' : `<p class="note">${show === 'on' ? 'Nothing earned yet. Finish a game to start.' : 'Every milestone is earned.'}</p>`}<div class="tro ms${show === 'on' ? ' got' : ''}">${list.map(([id,name,how])=>`<div class="${S.got[id]?'on':''}${isNew.includes(id)?' new':''}"${show === 'on' ? ` title="${how}"` : ''}><i class="msi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[id]}"/></svg></i><b>${name}</b><span>${PG.nb(how)}</span><small>${S.got[id] ? (typeof S.got[id] === 'number' ? (show === 'on' ? '' : 'Earned ') + new Date(S.got[id]).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Earned') : 'Not yet'}</small></div>`).join('')}</div>
  <p class="note">${S.games} game${S.games===1?'':'s'} finished. Milestones count in every mode and are kept on this device.</p></div>`;
      scr.querySelectorAll('[data-aw]').forEach(b => b.onclick = () => {
        PG.snd('tick');
        const k = b.dataset.aw;
        if (k === 'ti') PG.milestones.open('ti');
        else if (k === 'je' && PG.locker) PG.locker.open();
        else if (k === 'co') PG.showSettings();
        else if (PG.daily) PG.daily.open();
      });
      $('#bk').onclick = PG.showMenu;
      if (isNew.length && show === 'on') {
        S.fresh = [];  // seen
        save(KEY, S);
      }
      scr.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
        PG.snd('tick');
        PG.milestones.open(b.dataset.t);
      });
      scr.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => {
        S.title = b.dataset.ti;
        save(KEY, S);
        PG.snd('chime');
        PG.keepScroll(() => PG.milestones.open('ti'));
      });
    },
    /* test hook */
    get data() {
      return S;
    }
  };
})();
