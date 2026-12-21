/* src/game/01-setup.js: the first piece of the engine (js/game.js is built from src/game/*.js in name order by
   tools/build.py; the engine is one closure, so a piece is not a script on its own). */
/* PocketFootball: engine, rendering, exhibition UI. Classic script, exposes window.PG.
   Coordinates are yards: x 0..53.33 across, y 0..100 between goal lines. Team 0 (the user) attacks +y. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const app = document.getElementById('app');
  app.innerHTML = `<canvas id="gl" hidden aria-hidden="true"></canvas><canvas id="c" role="img" aria-label="The field"></canvas><div id="wipe" aria-hidden="true"><i></i><b>PF</b></div><div id="bcast" aria-live="polite"></div><div id="cap" aria-live="polite"></div>
<div id="hud" hidden>
  <div class="bug">
    <div class="side" id="sd0"><i></i><img class="lg" id="lg0" alt="" hidden><b id="a0"></b><em></em><u id="s0">0</u></div>
    <div class="mid"><span id="qt">1st</span><span class="ck"><b id="clk">3:00</b><i id="pcl" hidden></i></span></div>
    <div class="side r" id="sd1"><i></i><img class="lg" id="lg1" alt="" hidden><b id="a1"></b><em></em><u id="s1">0</u></div>
  </div>
  <div class="sub"><button id="pz" aria-label="Pause"><span></span><span></span></button><span id="wind" hidden><i></i><b></b></span><div id="dn" aria-live="polite"></div><div id="zm"><button id="zo" aria-label="Zoom out">−</button><button id="zi" aria-label="Zoom in">+</button></div></div>
  <button id="lineTO" hidden></button>
  <div id="mine" hidden></div><div id="pgr" hidden></div>
  <div id="rp" hidden><i></i>Replay · tap to skip</div>
</div>
<div id="banner" role="status" aria-live="polite"></div><div id="toast" role="status" aria-live="polite"></div>
<div id="deck">
  <div id="meter" hidden><p id="mtxt"></p><div class="bar"><i id="ndl"></i></div></div>
  <div id="bl"><div id="tip" hidden></div><div id="brief" hidden></div></div>
  <div id="pad"></div>
  <div id="ptype" hidden><b></b><span></span></div>
</div>
<div id="screen"></div><div id="ov" hidden></div>`;

  const cv = $('#c'), ctx = cv.getContext('2d'), pad = $('#pad'), scr = $('#screen');
  /* 3.60: each team's helmet on the scoreboard beside its letters, as a broadcast shows the logos */
  const bugLogos = o => [o.a, o.b].forEach((ti, k) => {
    const im = $('#lg' + k), u = window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(TEAMS[ti]) : '';
    if (!im) return;
    im.hidden = !u;
    if (u) im.src = u;
  });
  const FW = 53.33, PITCH = 48 * Math.PI / 180, CS = Math.cos(PITCH), SN = Math.sin(PITCH), PS = 1.6, CAMH = 19.3;
  let W = 1, H = 1, F = 1, CY = 1, DPR = 1, AUTO = false, QUIET = false, FDT = 0.016, SDT = 0.016, shake = 0;  // FDT: last frame time, SDT: current simulation step
  let R3 = null;  // the 3D renderer (render3d.js) when it is active; null means the 2D canvas draws everything
  const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* Every random decision in the game comes through rand(). PG.dbg.seed(n) makes a run repeatable for tests; seed(0) goes back to Math.random. */
  let SEEDED = false, SEED = 0;
  const rand = () => {
    if (!SEEDED) return Math.random();
    SEED = (SEED + 0x6D2B79F5) | 0;
    let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const rnd = (a = 1, b) => b === undefined ? rand() * a : a + rand() * (b - a);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y), pick = a => a[Math.floor(rnd(a.length))];

  /* a saved value, or d when there is none. A damaged save reads as none: when d is a list or a table, what was
     stored has to be the same kind (a cut-off write or a hand edit can leave a number, null or the other kind) */
  function load(k, d) {
    try {
      const v = localStorage.getItem(k), o = v ? JSON.parse(v) : d, kind = x => Array.isArray(x) ? 'list' : x && typeof x === 'object' ? 'table' : '';
      return d && typeof d === 'object' && kind(o) !== kind(d) ? d : o;
    } catch (_) {
      return d;
    }
  }

  let PG_SAVES = null;  // what an account copies (set where the backup code is)

  function save(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      if (!k.startsWith('pg.acct')) {
        // an account keeps a copy of the save: note when it last changed, and let it know (js/account.js)
        localStorage.setItem('pg.acct.changed', String(Date.now()));
        if (window.PG && PG.account) PG.account.saved();
      }
    } catch (_) {}
  }

  const SET = Object.assign({ snd: true, mus: true, ql: 180, diff: 1, me: 0, opp: 5, acc: 'white', cap: true }, load('pg.settings', {}));  // cap: commentary captions, on unless switched off (1.97)
  /* What the game has given up by itself to keep the frame rate (watchSpeed): for this visit only, never saved. Until
     1.14 each step was written into the settings for good, so one slow minute (or a phone in its low power mode,
     which is held to 30 frames a second whatever is drawn) left the players plain from then on. Settings saved
     before 1.14 get the full look back once. */
  const LOW = { detail: false, fx: false, px: false, stop: false };
  delete SET.shad;  // discard the retired graphics preference from older saves
  if (!SET.q14) {
    delete SET.fx;
    delete SET.detail;
    delete SET.px;
    SET.q14 = 1;
  }
  /* white is the default accent since 2026-11-16 (the owner's pick); the settings saved before then carry the old
     default, blue, so that becomes white once, and any accent chosen after this sticks */
  if (SET.accV !== 2) {
    if (SET.acc === 'blue') SET.acc = 'white';
    SET.accV = 2;
    save('pg.settings', SET);
  }
  SET.ql = 180;  // an exhibition opens at three-minute quarters every time (2026-11-17); the last pick is not carried over

  /* ---------- difficulty: one slider, five steps ----------
     0 Rookie to 4 Legend, with Pro (2) in the middle. A game's `diff` is the step. Saves from before the slider hold
     `diff` on the old three-step scale (0 Rookie, 1 Pro, 2 All-Pro); the slider saves `dl`, and lvlOf reads either. */
  const LEVELS = ['Rookie', 'Starter', 'Pro', 'All-Pro', 'Legend'];
  const lvlOf = o => o && typeof o.dl === 'number' ? clamp(Math.round(o.dl), 0, 4) : [0, 2, 3][o && o.diff] ?? 2;
  const diffSlider = (id, v) => `<div class="dsl" id="${id}"><i class="lvl">${LEVELS.map((_, k) => `<u class="${k <= v ? 'on' : ''}"></u>`).join('')}</i>`
    + `<input type="range" min="0" max="4" step="1" value="${v}" style="--f:${v / 4}" aria-label="Difficulty" aria-valuetext="${LEVELS[v]}"><b>${LEVELS[v]}</b></div>`;
  /* the name and the bars follow the thumb as it moves; onSet hears the step once it is let go */
  function bindDiff(el, onSet) {
    const r = el && el.querySelector('input');
    if (!r) return;
    const show = () => {
      const v = +r.value;
      el.querySelector('b').textContent = LEVELS[v];
      r.setAttribute('aria-valuetext', LEVELS[v]);
      r.style.setProperty('--f', v / 4);
      el.querySelectorAll('.lvl u').forEach((u, k) => u.classList.toggle('on', k <= v));
    };
    r.oninput = show;
    r.onchange = () => {
      show();
      onSet(+r.value);
    };
  }

  /* the one accent color, picked in the menu: CSS reads it as --acc, the canvas as ACC */
  const ACCENTS = { blue: '#4c9aff', red: '#ff5a6b', orange: '#ff8437', teal: '#2fd6c1', violet: '#a58bff', white: '#eef2f8' };
  /* Captions (Settings > Comfort): the words of the line being said, under the scoreboard, with who says it. The
     words (js/captions.js, written by tools/captions.py) are fetched the first time captions are on. audio.js calls
     caption() as each recorded line starts. */
  const CAP_WHO = { p: 'Ellis Ward · Play-by-play', a: 'Cal Danner · Analyst', r: 'Referee', s: 'Stadium', q: 'Quarterback', d: 'Defense', e: 'Defense' };
  let capT = 0, capTag = null;
  function capWords() {
    if (window.PG.CAPS || capTag) return;
    capTag = document.createElement('script');
    capTag.src = 'js/captions.js' + (window.PG.VO && window.PG.VO.v ? '?' + window.PG.VO.v : '');  // the words go with the recording they were written from
    capTag.onerror = () => capTag = null;
    document.head.appendChild(capTag);
  }
  function caption(call, id, dur) {
    const el = $('#cap'), C = window.PG.CAPS;
    if (!el || !SET.cap || !C || !call) return;
    if (G.state === 'menu') return el.classList.remove('on');  // a line still on its way when the game ended: not over the menus
    let base = call, suf = '';
    if (!C.lines[base]) {
      const i = call.lastIndexOf('.');
      base = call.slice(0, i);
      suf = call.slice(i + 1);
    }
    const ln = C.lines[base];
    if (!ln) return;
    const take = parseInt(String(id).slice(base.replace(/\./g, '_').length + 1), 10) || 1, said = C.teams[suf] || '', flat = v => v.replace(/\s/g, '').toLowerCase();
    const tm = said && TEAMS.find(t => flat(t.name) === flat(said));  // the script spells some names the way they are said
    el.innerHTML = `<small>${CAP_WHO[ln[0]] || 'Booth'}</small>${esc((ln[1][take - 1] || ln[1][0] || '').replace('{team}', tm ? tm.name : said).replace('{n}', C.nums[+suf - 1] || suf))}`;
    el.classList.add('on');
    clearTimeout(capT);
    capT = setTimeout(() => el.classList.remove('on'), Math.max(1.8, (dur || 2) + 0.8) * 1000);
  }
  window.PG.caption = caption;

  /* An equipped ability that counted on this play (2.28): its name over the career player for a moment. Words only,
     never a change to the play: the abilities work through the ratings, this just says when one did. */
  function abilityOn(p, name) {
    if (!p || AUTO || QUIET || !p.perks || !p.perks.includes(name) || p.abT > 0) return;
    p.abN = name;
    p.abT = 1.8;
  }

  /* a booth line of its own, words only (the career player's nickname, 2.22): never over a caption still showing */
  function capSay(text, dur, tries = 8) {
    const el = $('#cap');
    if (!el || !SET.cap || G.state === 'menu' || AUTO) return;
    if (el.classList.contains('on')) {
      if (tries > 0) setTimeout(() => capSay(text, dur, tries - 1), 1500);
      return;
    }
    el.innerHTML = `<small>Booth</small>${esc(text)}`;
    el.classList.add('on');
    clearTimeout(capT);
    capT = setTimeout(() => el.classList.remove('on'), (dur || 2.6) * 1000);
  }

  const LCOL_0 = window.PG.data.LCOL.slice(), LCOL_CB = ['#ffffff', '#ff7a3d', '#56c8ff', '#3f7fe8', '#ff8fd0'];
  /* four more to earn: each opens at a count of milestones (js/milestones.js draws the same track) */
  const ACC_EARN = { rose: ['#ff7eb6', 5], lime: ['#8be36b', 10], ice: ['#7fd4ff', 15], magenta: ['#e36bff', 20] };
  for (const k in ACC_EARN) ACCENTS[k] = ACC_EARN[k][0];
  const accOpen = k => !ACC_EARN[k] || (window.PG.milestones ? window.PG.milestones.n() : 0) >= ACC_EARN[k][1];
  window.PG.ACC_EARN = ACC_EARN;
  let ACC = ACCENTS.blue;

  function applyTheme() {
    if (!ACCENTS[SET.acc]) SET.acc = 'white';
    /* comfort settings, read by the stylesheet: larger menu text, stronger contrast, less motion */
    const root = document.documentElement.classList;
    root.toggle('big', !!SET.big);
    root.toggle('hc', !!SET.hc);
    root.toggle('rm', !!SET.rm);
    /* the five receivers' colors: the usual set, or one that stays apart for red-green and blue-yellow color
       blindness (measured in simulated Lab distance: the usual set's closest pair is 1.7 for protanopia, this
       one's 13; 12.6 against 26 for deuteranopia) */
    (SET.cb ? LCOL_CB : LCOL_0).forEach((c, i) => window.PG.data.LCOL[i] = c);
    if (SET.cap) capWords();
    else if ($('#cap')) $('#cap').classList.remove('on');
    ACC = ACCENTS[SET.acc];
    document.documentElement.style.setProperty('--acc', ACC);
    app.classList.toggle('lefty', !!SET.left);
    app.classList.toggle('bigb', !!SET.bigb);  // larger buttons beside the field  // buttons on the left for left-handed play
  }

  applyTheme();

  /* While the game is paused the field does not move: it is drawn once and the picture held (2.93), not drawn again
     sixty times a second behind the pause sheet. A new size clears the canvases, so it is drawn again then. */
  /* The iPhone Duo's outer screen (about 466 by 678 points) has its camera pill in the top right corner, about 55 points
     wide and 130 down. Held upright, nothing you tap or read sits under it: html.pill moves those things aside (4.01). */
  function pillFit() {
    const s = window.screen || {}, duo = (w, h) => {
      const a = Math.min(w, h), b = Math.max(w, h);
      return a >= 430 && a <= 500 && a / b > 0.64 && a / b < 0.72;
    };
    /* by its shape and size, not exact numbers (4.02: 4.01 asked for exactly 466 by 678 and missed the phone itself):
       about 2 to 3 wide, 430 to 500 points across. Ordinary phones are near 1 to 2, the inner screen and tablets wider. */
    const on = (duo(s.width, s.height) || duo(innerWidth, innerHeight)) && innerHeight > innerWidth || /[?&]pill\b/.test(location.search);
    document.documentElement.classList.toggle('pill', on);
  }
  pillFit();
  addEventListener('resize', pillFit);
  /* every menu row that starts beside the pill ends before it (.pl); a row scrolled up passes under it, as under a
     clock. Looked at again whenever the screen's content changes. */
  let pillQ = 0;
  function pillRows() {
    pillQ = 0;
    if (!document.documentElement.classList.contains('pill')) return;
    for (const m of document.querySelectorAll('#screen .menu')) {
      for (const row of m.children) {
        const r = row.getBoundingClientRect();
        if (r.width) row.classList.toggle('pl', r.top + m.scrollTop < 155 && (r.right > 384 || row.classList.contains('pl')));
      }
    }
  }
  if (window.MutationObserver) new MutationObserver(() => {
    if (pillQ) return;
    pillQ = requestAnimationFrame(pillRows);
    setTimeout(pillRows, 600);  // and again once a menu's entrance has settled
  }).observe(scr, { childList: true, subtree: true });
  addEventListener('resize', () => requestAnimationFrame(pillRows));

  let heldPic = false;
  const BIGTOUCH = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
  function resize() {
    heldPic = false;
    const r = app.getBoundingClientRect();
    W = r.width || 1;
    H = r.height || 1;
    /* a big screen (a folding phone open, a tablet) is not drawn at its full sharpness: the 2D layer stays under
       2.4 million pixels and the 3D one under 1.9 million, about what a large phone draws, so it keeps its frame rate */
    const cap = n => BIGTOUCH ? Math.sqrt(n / (W * H)) : 9;  // a computer keeps its sharpness
    DPR = Math.min(2.5, window.devicePixelRatio || 1, cap(2.4e6));
    cv.width = W * DPR;
    cv.height = H * DPR;
    F = Math.min(W, H * 0.62) * 0.62;  // on a wide screen the flat field fits the height
    CY = H * 0.5;
    if (R3) R3.resize(W, H, Math.min(DPR, SET.px === 'bal' || LOW.px ? 1.5 : 9, cap(1.9e6)));
  }

  /* Folding or unfolding the phone changes the screen without turning it, so a new size alone redraws the buttons
     too; the size is read again a moment later, once the new screen has settled */
  let refit = 0;
  addEventListener('resize', () => {
    resize();
    if (G && G.state !== 'menu') G.pad = null;
    clearTimeout(refit);
    refit = setTimeout(resize, 250);
  });

  /* ---------- data (the tables are in data.js) ---------- */
  const VERSION = window.PG.data.VERSION || '1.0';
  const { TEAMS, SUR, OLR, OLX, OFFR, DEFR, BASE, NUM, FORM, FNAME, ROUTES, RNAME, OFF, DPOS, DEF, SCHEME, LCOL, ORD } = window.PG.data;

  /* ---------- state ---------- */
  const menuState = tm => ({ state: 'menu', tm: tm || [SET.me, SET.opp], los: 50, fd: 60, bx: FW / 2, poss: 0, score: [0, 0] });
  let G = menuState(), P = [], ps = null;
  const cam = { x: FW / 2, y: 36, fx: FW / 2, fy: 50 };
  const inp = { x: 0, y: 0, manual: false, sprint: false }, stick = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, keys = {};
  /* head to head (2.42): the friend on the other phone steers team 1 through inp2 (sent over the link). PV is the
     side an action is being worked out for: 0 nearly always, 1 while the friend's button press is carried out. */
  const inp2 = { x: 0, y: 0, manual: false, sprint: false }, INP = [inp, inp2];
  let PV = 0;
  const FX = [], CONF = [];

  /* a surname nobody in `used` has: one draw, then the next free one along the list (no further draws, so the game's
     generator runs exactly as it did when names could repeat) */
  function freeName(used, R = rnd) {
    let i = Math.floor(R(SUR.length));
    for (let k = 0; used.has(SUR[i]) && k < SUR.length; k++) i = (i + 1) % SUR.length;
    used.add(SUR[i]);
    return SUR[i];
  }
  const namesOf = ros => new Set(ros ? Object.values(ros).map(p => p && p.name).filter(Boolean) : []);

  /* A team's starters for a game, from its roster (roster.js: the same men every game, each with his own number, his
     first and last name, and his rating against the team's). delta moves the whole side (the difficulty). Until
     2026-11-17 the starters were made up for each game from the game's generator. */
  function mkRoster(ti, delta, ovr) {
    const o = (ovr ?? TEAMS[ti].ovr) + (delta || 0), r = {};
    for (const role of [...OFFR, ...DEFR]) {
      const g = role === 'S2' ? 'S' : role.replace(/\d/, ''), p = PG.roster.starter(ti, role), rt = Math.round(clamp(o + p.d, 58, 99));
      r[role] = { rt, spd: BASE[g] * (1 + (rt - 80) * 0.004), num: p.num, name: p.last, first: p.first };
      if (role === 'RB') backStyle(r[role]);
    }
    return r;
  }

  /* Running back styles (2.63, the owner: "make it work like madden for rushers"). Every back on a roster runs his
     own way, fixed by who he is (his name and number, not the game's dice): a power back breaks more tackles and falls
     further forward, an elusive back's jukes and spins leave more men grabbing air, a speed back has the extra gear in
     the open. jk and brk are the ratings those moves use; before this every roster back had a juke of 75 whatever his
     rating, so a star and a backup ran alike. */
  const STYLES = [['Power back', { brk: 7, jk: -5 }, 0.985], ['Elusive back', { brk: -3, jk: 8 }, 1], ['Speed back', { brk: -4, jk: 3 }, 1.03]];
  function backStyle(r) {
    let h = r.num | 0;
    for (const ch of String(r.name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
    const [sty, d, sp] = STYLES[h % 3];
    r.spd *= sp;
    r.x = { sty, brk: clamp(r.rt + d.brk, 50, 99), jk: clamp(r.rt + d.jk, 50, 99) };
  }

  const hash = x => clamp(x, FW / 2 - 3.1, FW / 2 + 3.1);

  /* The kicking game has its own men: the roster's kicker and punter. On the field they stand where the play's
     quarterback slot stands (and on a kickoff, where the middle man of the coverage does), wearing their own name and
     number, and the box score keeps their kicks on their own line. Drawing and bookkeeping only. */
  const specOf = (team, pos) => (PG.roster && G.tm && PG.roster.spec(G.tm[team], pos)) || null;
  function asSpec(p, pos) {
    const k = p && specOf(p.team, pos);
    if (!k) return p;
    p.name = k.last;
    p.first = k.first;
    p.num = k.num;
    p.bk = pos;
    return p;
  }
  const kname = team => (specOf(team, 'K') || {}).last || '';

  /* Overtime, the way the pro game plays it now: both sides get the ball. The side that received (first) has its
     possession; if it scores, the other side gets one to answer. The game is over as soon as the second side is
     ahead (a touchdown that beats a field goal, or a score by its defense), or the first side is ahead once the
     second has had its possession. Level after both: the next score wins. */
  function otCheck() {
    const o = G.otS;
    if (!G.ot || !o || G.final || G.score[0] === G.score[1]) return;
    const lead = G.score[0] > G.score[1] ? 0 : 1;
    if (lead !== o.first || o.b) G.final = true;
  }

  /* where a drill's reps start: the camp drills from the 30, free practice (2.37) from the spot picked, for the side
     with the ball */
  function resetDrillBall() {
    const t = G.drill.side === 'off' ? 0 : 1, pr = G.drill.prac;
    const spot = pr?.spot || 30;
    setBall(t, t === 0 ? spot : 100 - spot, pr?.hash ?? FW / 2);
    if (pr) {
      G.down = pr.down || 1;
      G.togo = Math.min(pr.togo || 10, 100 - spot);
      G.fd = G.los + (t === 0 ? 1 : -1) * G.togo;
    }
  }
  /* the fair catch kick (3.31): after a fair catch the side that made it may, on its next snap, kick for three from
     the spot of the catch with nobody rushing. G.fck: the side that may. */
  const fckNow = () => G.fck != null && G.fck === G.poss && G.patKick == null && G.try2 == null && !G.drill;

  function setBall(t, y, x) {
    y = clamp(y, 1, 99);
    if (t !== G.poss) G.possN = (G.possN || 0) + 1;  // a new possession
    if (G.otS) {
      // overtime: note when each side has had the ball (see otCheck)
      if (G.poss === G.otS.first && t !== G.otS.first) G.otS.a = true;
      else if (G.otS.a && G.poss !== G.otS.first && t === G.otS.first) G.otS.b = true;
    }
    G.poss = t;
    otCheck();
    G.los = y;
    G.bx = hash(x);
    G.down = 1;
    const d = t === 0 ? 100 - y : y;
    G.togo = Math.min(10, d);
    G.fd = y + (t === 0 ? 1 : -1) * G.togo;
  }

  /* a career returner's line: kick returns and punt returns, and any return he takes all the way */
  function retStat(yd, td) {
    const m = G.my, k = ps.punt ? 'pr' : 'kr';
    m[k] = (m[k] || 0) + 1;
    m[k + 'y'] = (m[k + 'y'] || 0) + yd;
    if (td) m.krtd = (m.krtd || 0) + 1;
  }

  const KTB = window.PG_KTB || 35;  // a kickoff touchback comes out to the 35, as the pro game has it now (PG_KTB: a test hook for measuring other spots)
  const kickoff = t => {
    setBall(t, t === 0 ? KTB : 100 - KTB, FW / 2);
    G.pendKO = t;
    G.freeK = false;
  };  // the ball is spotted for a touchback; a live return can move it
  const ab = t => TEAMS[G.tm[t]].ab, tname = t => TEAMS[G.tm[t]].name;
  const vk = i => (!TEAMS[i] || TEAMS[i].custom ? '-' : TEAMS[i].vo || TEAMS[i].ab);  // the key of a team's recorded calls; a renamed team has none, so the booth leaves its name out (nor a side gone from the list, as the All-Star teams are after their game)

  function spotTxt(y) {
    y = Math.round(y);
    return y === 50 ? 'the 50' : y < 50 ? ab(0) + ' ' + y : ab(1) + ' ' + (100 - y);
  }

  function downTxt() {
    if (G.try2 != null) return 'Two-point try';
    if (G.patKick != null) return 'Extra point';
    const goal = G.poss === 0 ? G.fd >= 99.9 : G.fd <= 0.1;
    return `${ORD[Math.min(3,G.down-1)]} & ${goal?'Goal':Math.max(1,Math.round(G.togo))} · ${spotTxt(G.los)}`;
  }

  /* Is this player under the user's hands right now? In career (lock) mode only the user's own player is. */
  /* nobody blocking or engaged any more: the play is over, or the ball has changed hands */
  const unblock = () => {
    for (const p of P) {
      p.eng = null;
      p.block = null;
    }
  };
  const userP = p => !AUTO && !!p && (p.team === 0 ? !G.coach && (!G.lock || p === G.me) : p.team === 1 && !!G.net2);  // team 1: the friend's, in head to head  // coach mode (2.32): you call the plays, the computer plays them

  /* opt: {a,b,ql,diff,mode,lock,hero,ovr,mustWin,onEnd,onQuit} */
  function startGame(o) {
    zoomable(false);  // no pinch zoom while playing (2.54)
    if (!QUIET && $('#banner')) $('#banner').classList.remove('on');  // a note from the menus does not ride over the matchup
    const lock = o.lock || null, first = o.mode && o.mode !== 'exh' && rnd() < 0.5 ? 1 : 0;  // exhibition always opens with the user receiving
    G = { state: 'dead', mode: o.mode || 'exh', tm: [o.a, o.b], ros: (r0 => [r0, mkRoster(o.b, [-6, -3, 0, 5, 9][o.diff ?? 2] ?? 0, o.ovr && o.ovr[1], namesOf(r0))])(o.ros0 || mkRoster(o.a, 0, o.ovr && o.ovr[0])),
      score: [0, 0], q: 1, ql: o.ql || 180, title: !!o.title, diff: o.diff ?? 2, clock: o.ql || 180, stats: [0, 1].map(() => ({ pass: 0, rush: 0, comp: 0, att: 0, to: 0 })), stam: 1, pad: null, deadT: 0, ot: false, final: false,
      sel: null, me: null, coach: !!o.coach && !lock, preT: 0, meter: 0, lock, lockSide: lock ? (OFFR.includes(lock) ? 'off' : 'def') : null, first, drill: o.drill ? { n: o.drill, left: o.drill, side: o.side || (lock && !OFFR.includes(lock) ? 'def' : 'off'), script: o.script || null, dcall: o.dcall || null, title: o.title || 'Practice', reps: [], prac: o.prac || null } : null, lineFn: o.line || null, goalsFn: o.goals || null, mustWin: !!o.mustWin, home: o.away ? 1 : 0, kr: !!o.kr && !!lock, liveP: null, prime: !!o.prime, around: o.around || null, highs: o.highs || null, recs: o.recs || null, onEnd: o.onEnd || null, onQuit: o.onQuit || null, paused: false, last: '', box: {}, scores: [], lastScore: null, drive: null, potd: null, hl: null, rpEnd: null, pat: null, try2: null, introT: 0, to: [3, 3], runoff: 0, share: o.share === undefined ? 1 : o.share, possN: 0, benchN: -1, sit: false, env: o.env || { time: SET.tod || 'night', weather: SET.wx || 'clear' },
      my: { att: 0, comp: 0, pyd: 0, ptd: 0, pint: 0, car: 0, ryd: 0, rtd: 0, rec: 0, recyd: 0, rectd: 0, tgt: 0, tkl: 0, sack: 0, int: 0, pbu: 0 } };
    /* a game that is saved as it goes (13w-resume): o.live names it; an exhibition keeps what it needs to start again */
    G.live = o.live && !o.drill && !o.tut ? { tag: o.live, o: o.live === 'exh' ? { a: o.a, b: o.b, ql: o.ql, diff: o.diff, coach: !!o.coach, env: o.env } : null } : null;
    if (o.fix1) {
      try {
        o.fix1(G.ros[1]);  // a franchise's former men on the other side (2.52)
      } catch (_) {}
    }
    if (lock && o.hero) {
      G.bench = { ...G.ros[0][lock] };  // the man the roster had there: he plays the drives the coach sits you out for
      if (G.bench.num === o.hero.num) G.bench.num = (o.hero.num % 98) + 1;
      G.ros[0][lock] = o.hero;
    }
    /* a career's own teammates (the men in its social feed) line up under their own names and numbers, and the one he
       has chemistry with is marked: his quarterback, or a quarterback's top receiver */
    for (const m of o.mates || []) {
      const r = G.ros[0][m.role];
      if (!r || m.role === lock) continue;
      const dup = Object.entries(G.ros[0]).find(([k, x]) => k !== m.role && x && x.num === m.num);
      if (dup) dup[1].num = r.num;  // whoever wore his number takes the old one
      r.name = m.name;
      r.first = m.first || '';  // his own first name, not the roster's man's
      r.num = m.num;
    }
    /* and nobody else on the field shares a surname with a career player or his named teammates: a generated man who
       does takes the next free one along the list (no draws from the game's generator) */
    if (lock || (o.mates && o.mates.length)) {
      const last = n => String(n || '').trim().split(/\s+/).pop(), fixed = new Set([lock, ...(o.mates || []).map(m => m.role)]);
      const used = new Set(Object.entries(G.ros[0]).filter(([k]) => fixed.has(k)).map(([, x]) => last(x && x.name)));
      for (const [ti, ros] of [[0, G.ros[0]], [1, G.ros[1]]]) for (const [k, x] of Object.entries(ros)) {
        if (!x || (ti === 0 && fixed.has(k))) continue;
        if (used.has(x.name)) x.name = freeName(used, () => Math.max(0, SUR.indexOf(x.name)));
        else used.add(x.name);
      }
    }
    G.mate = o.mate || null;
    G.mateLog = { att: 0, comp: 0, yds: 0, td: 0, int: 0, drop: 0 };
    G.pgr = { n: 0, sum: 0, best: null, worst: null };
    G.callout = o.callout || null;
    G.race = o.race || null;  // the playoff picture, for the halftime report (league.js race)
    bcHide();  // a career player's callout of this opponent ('trash' or 'guarantee'): the booth knows
    G.heroCeleb = o.hero && o.hero.celeb >= 0 ? o.hero.celeb : -1;  // a career player's own touchdown celebration
    /* fum: fumble chance multiplier, cat: catch chance multiplier, kick: how much harder a field goal is */
    G.wx = { rain: { fum: 1.8, cat: 0.94, kick: 0.05 }, snow: { fum: 1.5, cat: 0.96, kick: 0.07 } }[G.env.weather] || { fum: 1, cat: 1, kick: 0 };  // the same as WXFX (weatherTurn), kept here so a game starts as it always did
    G.wind = o.prac?.wind || rollWind(G.env);
    G.alt = !AUTO && PG.locker && PG.locker.worn(o.a) ? [PG.locker.worn(o.a), ''] : null;  // your side in the alternate jersey you chose for this team (js/locker.js)
    kickoff(first);
    P = [];
    ps = null;
    camUpd(0, true);
    hudKey = '';
    scr.innerHTML = '';
    FX.length = 0;
    CONF.length = 0;
    if (PG.audio) PG.audio.scene('game');
    if (PG.audio && !AUTO && PG.audio.voTeams) PG.audio.voTeams([vk(G.tm[0]), vk(G.tm[1])]);  // the two teams' recorded lines come down now
    $('#hud').hidden = false;
    $('#a0').textContent = ab(0);
    $('#a1').textContent = ab(1);
    $('#sd0').style.setProperty('--c', TEAMS[o.a].c1);
    $('#sd1').style.setProperty('--c', TEAMS[o.b].c1);
    bugLogos(o);
    try {
      navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => {});
    } catch (_) {}
    holdBack();
    if (o.resume && G.live) {
      liveRestore(o.resume);
      return;
    }
    if (o.tut) {
      /* the tutorial (2.53): straight to your first snap at your own 25, no coin toss or matchup card */
      G.tut = { seen: {}, card: null, over: false, offN: 0, defN: 0, ran: false, threw: false };
      setBall(0, 25, FW / 2);
      G.pendKO = null;
      banner('Tutorial', 'Your first game', 1500);
    } else if (G.drill) {
      resetDrillBall();
      G.pendKO = null;
      banner(G.drill.title, G.drill.prac?.play || (G.drill.prac ? 'Call any play' : G.drill.n + ' reps'), 1500);
    } else if (!AUTO) {
      const intro = () => startIntro(o, G.first);
      G.rivalry = o.rivalry || null;
      G.toss = newToss(false);  // the visiting captain calls it: you, when you are the visitors' captain
      const toss0 = () => playScene('toss', {}, () => tossDone(intro));  // every game: the captains and the coin at midfield
      /* the anthem first, for the big ones (a playoff, primetime, a rival) and about one other game in three */
      const big = !!(o.mustWin || o.title || G.prime || G.rivalry), toss = () => (big || Math.random() < 0.34 ? playScene('anthem', {}, toss0) : toss0());
      if (G.mode === 'career') playScene('walkout', {}, () => (G.rivalry ? playScene('faceoff', {}, toss) : toss()));  // a career game opens in the tunnel; a rival game then at midfield
      else toss();
      return;
    } else banner('Kickoff', tname(first) + ' ball', 1500);
    if (PG.audio && !AUTO) PG.audio.weather(G.env.weather);
    startCall();
  }

  function startIntro(o, first) {
    {
      /* a few seconds over the stadium with the matchup on screen; a tap skips it */
      const e = G.env, t0 = TEAMS[o.a], t1 = TEAMS[o.b], when = e.roof ? 'Indoors' : { day: 'Afternoon', dusk: 'Dusk', night: 'Night' }[e.time] || 'Night', sky = e.roof ? 'Under the roof' : { rain: 'Rain', snow: 'Snow' }[e.weather] || 'Clear';
      G.state = 'intro';
      const sty = i => (SCHEME[i] ? `<i>${SCHEME[i].n} offense</i>` : '');  // each team calls its own kind of game
      scr.innerHTML = `<button class="intro" id="intro"><div class="mu"><div style="--c:${t0.c1}"><b>${t0.ab}</b><span>${t0.name}</span>${sty(o.a)}</div><em>${G.home ? 'at' : 'vs'}</em><div style="--c:${t1.c1}"><b>${t1.ab}</b><span>${t1.name}</span>${sty(o.b)}</div></div>
  ${G.prime ? '<p class="prime">Primetime · the whole league is watching</p>' : ''}${e.holiday ? `<p class="hol ${e.holiday.k}">${esc(e.holiday.name)}</p>` : ''}<p>${when} · ${sky}${G.wind && G.wind.mph >= 5 ? ` · Wind ${G.wind.mph} mph` : ''} · ${G.ql / 60}-minute quarters</p><p class="toss">${G.toss ? `${TEAMS[G.tm[G.toss.win]].name} won the toss · ${G.toss.choice === 'defer' ? 'deferred' : 'will receive'}` : `${TEAMS[G.tm[G.first]].name} won the toss · will receive`}</p><small>Tap to skip</small></button>`;
      $('#intro').onclick = endIntro;
      /* the coin toss was won by the side that receives: the referee says so over the speakers, then the broadcast opens
         with a welcome, who is playing, and a word from the analyst if there is time before the ball is kicked */
      const toss = G.tossSaid ? 0 : G.toss ? tossSay(0.2) : PG.audio && PG.audio.pa ? PG.audio.pa(`The ${t1 === TEAMS[G.tm[G.first]] ? t1.name : t0.name} have won the toss, and will receive.`, { wait: 0.2, clips: ['ref.toss.' + vk(G.tm[G.first])] }) : 0;
      G.introT = -Math.min(2.5, toss);  // the matchup card stays up a little longer for it
      setTimeout(() => {
        vo('intro.' + (e.weather === 'rain' || e.weather === 'snow' ? e.weather : e.time === 'day' || e.time === 'dusk' ? e.time : 'night'), { ttl: 6 });
        vo('intro.away.' + vk(G.home ? o.a : o.b), { ttl: 14 });  // a road game: you are the visitors
        vo('intro.home.' + vk(G.home ? o.b : o.a), { ttl: 16 });
        if (G.home) vo('intro.road', { ttl: 20 });  // a road game: the booth says what kind of place it is
        if (G.callout) {
          vo(G.callout === 'guarantee' ? 'call.guar' : 'call.trash', { keep: true, ttl: 20 });
          vo('a.callout', { pri: 0, keep: true, ttl: 24 });
        } else vo('a.intro', { pri: 0, keep: true, ttl: 16 });
      }, toss ? toss * 1000 + 250 : 0);
      if (PG.audio) PG.audio.weather(e.weather);
    }
  }

