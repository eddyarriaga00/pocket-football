/* PocketFootball: the jersey locker. Alternate uniforms are found, not chosen from a list: finishing a game can turn
   one up, for the team you played as or for any other, and the big wins always do. Every team has the same six
   styles, each cut from its own two colors (js/render3d.js ALT draws them). What you have found is kept on this
   device with everything else, and one jersey a team can be put on: your side wears it in every mode. */
(() => {
  'use strict';
  const PG = window.PG, { load, save, scr, $ } = PG, esc = PG.esc, KEY = 'pg.locker.v1';
  /* own: { team abbreviation: [style ids] }, wear: { team abbreviation: style id }, games: finished games that rolled,
     fresh: found since the locker was last opened */
  const S = Object.assign({ own: {}, wear: {}, games: 0, fresh: 0 }, load(KEY, {}));
  const STYLES = [['night', 'Midnight'], ['frost', 'Frost'], ['solid', 'Solid'], ['flip', 'Flip'], ['slate', 'Slate'], ['chrome', 'Chrome']];
  const T = () => PG.TEAMS, ab = i => T()[i].ab, total = () => T().length * STYLES.length;
  const nameOf = id => (STYLES.find(s => s[0] === id) || ['', ''])[1];
  const has = (i, id) => (S.own[ab(i)] || []).includes(id);
  const count = () => Object.values(S.own).reduce((n, l) => n + l.length, 0);
  const worn = i => (T()[i] && S.wear[ab(i)] && has(i, S.wear[ab(i)]) ? S.wear[ab(i)] : '');

  /* its own dice: the game's are seeded in tests and in the sims, and a jersey must never change how a game plays */
  let seed = (Date.now() ^ (performance.now() * 1000)) >>> 0;
  const roll = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pick = l => l[Math.floor(roll() * l.length)];

  /* a jersey not yet found: for team i if it has one left and `mine` says so, else for anyone who has */
  let at = null, conf = null;  // the team and conference the locker is open on
  function unfound(i, mine) {
    const left = t => STYLES.map(s => s[0]).filter(id => !has(t, id));
    if (mine && left(i).length) return [i, pick(left(i))];
    const teams = T().map((_, t) => t).filter(t => left(t).length);
    if (!teams.length) return null;
    const t = pick(teams);
    return [t, pick(left(t))];
  }

  function give(i, id) {
    (S.own[ab(i)] || (S.own[ab(i)] = [])).push(id);
    S.fresh++;
    at = i;  // the locker opens on the team whose jersey was just found
    conf = T()[i].conf;
    save(KEY, S);
    return { team: i, style: id };
  }

  const portrait = (i, id, w) => (PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(id ? { ...T()[i], alt: id } : T()[i], true, 12, null, w) : null);

  /* the card that says so: over whatever is on screen for a few seconds, or until it is tapped */
  let hideT = 0;
  function card(d) {
    let el = $('#drop');
    if (!el) {
      el = document.createElement('button');
      el.id = 'drop';
      document.body.appendChild(el);
      el.onclick = () => el.classList.remove('on');
    }
    const url = portrait(d.team, d.style, 160);
    el.innerHTML = `${url ? `<img src="${url}" alt="">` : ''}<span><small>New jersey</small><b>${esc(nameOf(d.style))}</b><em>${esc(T()[d.team].city)} ${esc(T()[d.team].name)}</em></span>`;
    el.classList.add('on');
    clearTimeout(hideT);
    hideT = setTimeout(() => el.classList.remove('on'), 6500);
    if (PG.snd) PG.snd('chime');
  }

  PG.locker = {
    STYLES, nameOf, worn, has,
    /* a finished game: { team (yours), won, title }. The first game ever finds one; a title always does; otherwise
       two wins in five and about one loss in seven. Mostly for the team you played as, while it has any left. */
    game(g) {
      const first = !S.games && !count();
      S.games++;
      const p = first || (g.title && g.won) ? 1 : g.won ? 0.4 : 0.15;
      if (roll() >= p) return save(KEY, S), null;
      const u = unfound(g.team, roll() < 0.7);
      if (!u) return save(KEY, S), null;
      const d = give(u[0], u[1]);
      card(d);
      return d;
    },
    /* one for certain (a Legacy level, js/daily.js): for team i if it has any left, else for anyone */
    find(i) {
      const u = unfound(i, true);
      if (!u) return null;
      const d = give(u[0], u[1]);
      card(d);
      return d;
    },
    summary: () => `Jerseys ${count()}${S.fresh ? ' · new' : ''}`,
    counts: () => [count(), total()],
    /* the locker: what you have, a team at a time, the one you wear marked; tap to put one on or take it off */
    open(pickT) {
      PG.toMenu();
      S.fresh = 0;
      save(KEY, S);
      const mine = T().map((_, i) => i).filter(i => (S.own[ab(i)] || []).length), n = count(), own = i => (S.own[ab(i)] || []).length;
      /* a team at a time: the badges (one conference's sixteen, each with how many of its six you have) pick the team,
         and under them its six styles, the ones still to find dimmed */
      if (typeof pickT === 'number') at = pickT;
      if (at == null || !T()[at]) at = mine.length ? mine[0] : PG.SET.me || 0;
      if (conf == null) conf = T()[at].conf;
      const tile = (i, id, locked) => `<button class="${locked ? 'no' : worn(i) === id ? 'on' : ''}" ${locked ? 'disabled' : `data-t="${i}" data-s="${id}"`}>${worn(i) === id && !locked ? '<i>On</i>' : ''}<img src="${portrait(i, id, 168) || ''}" alt=""><b>${esc(nameOf(id))}</b><span>${locked ? 'Not found' : worn(i) === id ? 'Wearing' : 'Tap to wear'}</span></button>`;
      const inConf = c => T().map((_, i) => i).filter(i => T()[i].conf === c);
      scr.innerHTML = `<div class="menu solid fill"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Jerseys</h1>
  <p class="tag">${n} of ${total()} found. Finishing a game can turn one up.</p>
  <div class="trp" style="margin-top:12px"><i style="width:${n / total() * 100}%"></i></div>
  <div class="seg" id="lcf">${PG.data.CONF.map((c, ci) => `<button data-c="${ci}" class="${ci === conf ? 'on' : ''}">${c} · ${inConf(ci).reduce((a, i) => a + own(i), 0)}</button>`).join('')}</div>
  <div class="lkt">${inConf(conf).map(i => `<button data-i="${i}" class="${i === at ? 'on' : ''}${own(i) ? '' : ' none'}" aria-label="${esc(T()[i].name)}: ${own(i)} of ${STYLES.length}"><i style="--c:${T()[i].c1};color:${PG.inkOn(T()[i].c1)}">${esc(T()[i].ab)}</i><small>${own(i)}/${STYLES.length}</small></button>`).join('')}</div>
  <h2 class="lkh">${esc(T()[at].city)} ${esc(T()[at].name)} · ${own(at)} of ${STYLES.length}</h2><div class="lkg">${STYLES.map(s => tile(at, s[0], !has(at, s[0]))).join('')}</div></div>`;
      $('#bk').onclick = PG.showMenu;
      const redraw = t => {
        const top = scr.firstElementChild.scrollTop;
        if (PG.snd) PG.snd('tick');
        PG.locker.open(t);
        scr.firstElementChild.scrollTop = top;
      };
      scr.querySelectorAll('#lcf button').forEach(b => (b.onclick = () => {
        conf = +b.dataset.c;
        redraw();
      }));
      scr.querySelectorAll('.lkt button').forEach(b => (b.onclick = () => redraw(+b.dataset.i)));
      scr.querySelectorAll('.lkg button[data-t]').forEach(b => (b.onclick = () => {
        const i = +b.dataset.t, id = b.dataset.s;
        if (worn(i) === id) delete S.wear[ab(i)];
        else S.wear[ab(i)] = id;
        save(KEY, S);
        redraw();
      }));
    },
    /* test hooks: what is kept, and a jersey handed over without the dice */
    get data() {
      return S;
    },
    test: { give: (i, id) => give(i, id), card, reset() { S.own = {}; S.wear = {}; S.games = 0; S.fresh = 0; save(KEY, S); } },
  };
})();
