/* PocketFootball: career mode. Create one player, play only their snaps, earn XP, upgrade, and move
   through seasons. The engine (game.js) handles the locked-player controls and simulates the drives
   the player's unit is not on the field for; this file owns the save, the league and the screens. */
(() => {
  'use strict';
  const { TEAMS, BASE, rnd, pick, clamp, load, save, scr, $ } = PG;
  const KEY = 'pg.career.v1';
  const esc = window.PG.esc;
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const longWord = s => Math.max(...String(s).split(/[\s-]/).map(w => w.length));  // the CSS sizes a long name to fit its card by this (3.06)

  /* role: the engine slot the player takes. attrs: [key,label]. w: overall weights. arch: starting builds. */
  const POS = {
    QB: { role: 'QB', base: 'QB', label: 'Quarterback', attrs: [['thr', 'Accuracy'], ['pow', 'Arm power'], ['spd', 'Speed'], ['elu', 'Elusiveness']], w: [.4, .3, .15, .15],
      arch: [['Field General', { thr: 76, pow: 70, spd: 64, elu: 62 }], ['Gunslinger', { thr: 68, pow: 80, spd: 64, elu: 60 }], ['Scrambler', { thr: 66, pow: 68, spd: 78, elu: 74 }]] },
    RB: { role: 'RB', base: 'RB', label: 'Running back', attrs: [['spd', 'Speed'], ['elu', 'Elusiveness'], ['pwr', 'Power'], ['hnd', 'Hands']], w: [.35, .3, .25, .1],
      arch: [['Speed Back', { spd: 80, elu: 72, pwr: 62, hnd: 64 }], ['Power Back', { spd: 70, elu: 64, pwr: 80, hnd: 60 }], ['Receiving Back', { spd: 74, elu: 72, pwr: 62, hnd: 76 }]] },
    WR: { role: 'X', base: 'X', label: 'Wide receiver', attrs: [['spd', 'Speed'], ['rte', 'Route running'], ['hnd', 'Hands'], ['elu', 'Elusiveness']], w: [.3, .3, .3, .1],
      arch: [['Deep Threat', { spd: 82, rte: 66, hnd: 68, elu: 66 }], ['Route Technician', { spd: 72, rte: 80, hnd: 72, elu: 64 }], ['Possession', { spd: 70, rte: 72, hnd: 80, elu: 62 }]] },
    LB: { role: 'MLB', base: 'MLB', label: 'Linebacker', attrs: [['spd', 'Speed'], ['tkl', 'Tackling'], ['shd', 'Block shedding'], ['cov', 'Coverage']], w: [.25, .35, .2, .2],
      arch: [['Thumper', { spd: 68, tkl: 80, shd: 74, cov: 60 }], ['Sideline to Sideline', { spd: 80, tkl: 70, shd: 64, cov: 68 }], ['Cover Backer', { spd: 74, tkl: 68, shd: 62, cov: 78 }]] },
    CB: { role: 'CB1', base: 'CB', label: 'Cornerback', attrs: [['spd', 'Speed'], ['cov', 'Coverage'], ['bsk', 'Ball skills'], ['tkl', 'Tackling']], w: [.3, .35, .25, .1],
      arch: [['Shutdown', { spd: 76, cov: 80, bsk: 66, tkl: 62 }], ['Ball Hawk', { spd: 74, cov: 70, bsk: 80, tkl: 60 }], ['Speedster', { spd: 84, cov: 68, bsk: 66, tkl: 60 }]] } };

  /* New careers are quarterbacks only (the owner, 2026-11-30: "remove wide receiver option from the game u can only be
     quarterback"; before that, quarterback or wide receiver from 2026-11-12). The other positions stay in the table so
     a career begun before then still loads and plays. */
  const PLAYABLE = ['QB'];
  const RANKS = [[0, 'Rookie'], [4000, 'Starter'], [10000, 'Playmaker'], [20000, 'All-Pro'], [35000, 'Franchise player'], [55000, 'Legend']];
  const ZERO = () => ({ g: 0, att: 0, comp: 0, pyd: 0, ptd: 0, pint: 0, car: 0, ryd: 0, rtd: 0, rec: 0, recyd: 0, rectd: 0, tgt: 0, tkl: 0, sack: 0, int: 0, pbu: 0 });
  const GOAL_XP = 250;

  /* Abilities: [name, what it does, rating boosts]. A slot opens at 74, 80 and 87 overall. */
  const PERKS = {
    QB: [['Quick Release', 'The ball comes out faster, with more zip.', { pow: 7, thr: 2 }], ['Pinpoint', 'Tighter throws at every depth.', { thr: 7 }], ['Escape Artist', 'Harder to bring down in the pocket and on the run.', { elu: 14 }], ['Wheels', 'A step faster when the play breaks down.', { spd: 8 }], ['Blitz Reader', 'Marks the blitzers before the snap.', { thr: 2 }]],
    RB: [['Bruiser', 'Runs through arm tackles.', { pwr: 12 }], ['Ankle Breaker', 'Jukes and spins fool tacklers for longer.', { elu: 14 }], ['Soft Hands', 'A reliable target out of the backfield.', { hnd: 14 }], ['Breakaway', 'Extra top speed in the open field.', { spd: 6 }]],
    WR: [['Sure Hands', 'Holds on through contact.', { hnd: 9 }], ['Route Artist', 'Sharper cuts create separation.', { rte: 12 }], ['Burner', 'Extra top speed.', { spd: 6 }], ['After the Catch', 'Slips the first tackler.', { elu: 14 }]],
    LB: [['Enforcer', 'Tackles that stick.', { tkl: 9 }], ['Block Shedder', 'Gets off blocks sooner.', { shd: 14 }], ['Lurker', 'Reads the quarterback in coverage.', { cov: 12 }], ['Closing Speed', 'Covers ground faster.', { spd: 6 }]],
    CB: [['Lockdown', 'Stays in the receiver\u2019s pocket.', { cov: 9 }], ['Pick Artist', 'Turns tipped balls into interceptions.', { bsk: 14 }], ['Closing Speed', 'Covers ground faster.', { spd: 6 }], ['Sure Tackler', 'Gets the ball carrier down.', { tkl: 14 }]] };
  const SLOT_AT = [74, 80, 87];

  let C = load(KEY, null);
  if (C && (C.v !== 1 || !POS[C.pos])) C = null;
  if (C && C.trust === undefined) C.trust = 70;  // careers from before coach trust existed stay starters
  if (C && PG.league) PG.league.fix(C);  // a career from the eight-team league: ratings for the new teams too
  if (C && !C.pre && !C.rival) setRival();  // and get a rival
  /* three-minute quarters are the default (the owner's word, 2026-11-17): a length saved before then goes back to it
     once, and one picked after that sticks */
  const qlReset = d => {
    if (d && d.qlV !== 1) {
      d.ql = 180;
      d.qlV = 1;
    }
  };
  qlReset(C);

  /* Coach trust (0 to 100) decides how much you play: [trust needed, role, share of your unit's drives] */
  const ROLES = [[60, 'Starter', 1], [35, 'Rotation', 0.6], [0, 'Backup', 0.36]];
  const roleOf = tr => ROLES.find(r => (tr === undefined ? C.trust : tr) >= r[0]);
  const share = () => roleOf()[2];
  const PICK_TRUST = [78, 70, 62, 56, 50, 44, 38, 32], PICK_XP = [1500, 1200, 1000, 800, 650, 500, 400, 300];
  const WORK_TARGET = { QB: 300, RB: 220, WR: 220, LB: 140, CB: 130 };
  const NEUTRAL = { QB: 4.6, RB: 4.9, WR: 4.9, LB: 4.0, CB: 3.7 };  // the game grade (in points) at which coach trust stays put
  const persist = () => save(KEY, C);

  /* ---------- more than one career ----------
     The career being played lives under KEY, as it always has. Others wait in slots: a list of summaries under SLOTS
     and each career whole under its own key. Switching puts the one being played away in its slot (stash) and brings
     the other out. Up to eight, on this device only. Erasing or retiring a career takes its slot with it. */
  const SLOTS = 'pg.career.slots', MAX_SAVES = 8, slotKey = id => 'pg.career.slot.' + id;
  const saves = () => (load(SLOTS, []) || []).filter(s => s && s.id);

  function stash() {
    if (!C) return;
    if (!C.sid) C.sid = Date.now().toString(36) + Math.floor(Math.random() * 46656).toString(36);
    save(slotKey(C.sid), C);
    const list = saves().filter(s => s.id !== C.sid);
    list.unshift({ id: C.sid, name: C.name, pos: C.pos, team: C.team, ovr: ovr(), season: C.season, pre: !!C.pre, stage: C.pre ? 'at the combine' : LG.stage(C), rings: C.rings || 0, at: Date.now() });
    save(SLOTS, list.slice(0, MAX_SAVES));
    persist();
  }

  function dropSave(id) {
    if (!id) return;
    try {
      localStorage.removeItem(slotKey(id));
    } catch (_) {}
    save(SLOTS, saves().filter(s => s.id !== id));
  }

  function switchTo(id) {
    stash();
    const d = load(slotKey(id), null);
    if (!d || d.v !== 1 || !POS[d.pos]) {
      dropSave(id);  // a slot that cannot be read is not kept
      return false;
    }
    C = d;
    qlReset(C);
    persist();
    return true;
  }

  /* the careers on this device: the one being played first, then the rest, newest first */
  function showSaves() {
    stash();
    let sure = null;
    const draw = () => {
      const list = saves(), cur = C && C.sid;
      scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ ${C ? 'Back' : 'Menu'}</button><h1 class="sm">Your <em>careers</em></h1>
  <p class="tag">${list.length} of ${MAX_SAVES} saved on this device.</p>
  ${list.map(s => {
    const t = team(s.team);
    return `<div class="sv${s.id === cur ? ' on' : ''}"><i class="tb" style="--c:${t.c1};color:${PG.inkOn(t.c1)}">${esc(t.ab)}</i><div><b>${esc(s.name)}${s.id === cur ? '<em>Playing</em>' : ''}</b><span>${POS[s.pos] ? POS[s.pos].label : s.pos} · ${s.ovr} OVR · ${esc(t.name)}</span><span>Season ${s.season}, ${esc(s.stage)}${s.rings ? ` · ${s.rings} title${s.rings > 1 ? 's' : ''}` : ''}</span></div>
  <div class="svb"><button class="go sm" data-sv="${s.id}">${s.id === cur ? 'Continue' : 'Play'}</button><button class="btn2 warn" data-sd="${s.id}">${sure === s.id ? 'Sure?' : 'Delete'}</button></div></div>`;
  }).join('') || '<p class="note">No careers yet.</p>'}
  ${list.length < MAX_SAVES ? '<button class="go" id="svNew">New career</button>' : '<p class="note">Eight careers is the most this device keeps. Delete one to start another.</p>'}
  <p class="note">A new career does not replace the others: each keeps its own player, team, season and look. Deleting one cannot be undone.</p></div>`;
      $('#bk').onclick = () => (C ? showHub('up') : PG.showMenu());
      scr.querySelectorAll('[data-sv]').forEach(b => b.onclick = () => {
        if (b.dataset.sv !== cur && !switchTo(b.dataset.sv)) return draw();
        PG.snd('whistle');
        C.pre ? showCombine() : showHub('up');
      });
      scr.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => {
        const id = b.dataset.sd;
        if (sure !== id) {
          sure = id;
          return keepScroll(draw);
        }
        dropSave(id);
        if (id === cur) {
          C = null;
          try {
            localStorage.removeItem(KEY);
          } catch (_) {}
        }
        sure = null;
        keepScroll(draw);
      });
      const nw = $('#svNew');
      if (nw) nw.onclick = () => {
        stash();  // the one being played is put away, not replaced
        C = null;
        try {
          localStorage.removeItem(KEY);
        } catch (_) {}
        showCreate();
      };
    };
    draw();
  }
  const ovrOf = (pos, a) => Math.round(POS[pos].attrs.reduce((s, [k], i) => s + a[k] * POS[pos].w[i], 0));
  const ovr = () => ovrOf(C.pos, C.attrs);
  const cost = v => Math.round((150 + Math.max(0, v - 60) * 22) / 10) * 10;
  const rank = () => {
    const pts = C.xpTotal + C.rings * 4000;
    let r = RANKS[0][1];
    for (const [n, l] of RANKS) if (pts >= n) r = l;
    return r;
  };
  const team = i => TEAMS[i], full = i => `${TEAMS[i].city} ${TEAMS[i].name}`;
  const slots = () => SLOT_AT.filter(v => ovr() >= v).length;

  /* ratings with equipped abilities applied: this is what the engine plays with */
  function effAttrs() {
    const a = { ...C.attrs };
    for (const n of (C.perks || []).slice(0, slots())) {
      const pk = PERKS[C.pos].find(x => x[0] === n);
      if (pk) for (const k in pk[2]) a[k] = Math.min(99, a[k] + pk[2][k]);
    }
    return a;
  }

  /* the player as the engine sees them: an overall, a top speed, and the specific ratings the engine reads */
  /* Injuries. Now and then you come out of a game nursing something: "questionable" for the next one, which you play
     with one rating a few points down. And most weeks somebody is on the other team's injury report: about one week
     in four it is a starter, and they are a little weaker for it (the same every time you look: it is drawn from
     the season, the week and the team). */
  const INJ = [['a sore ankle', 'spd', 4], ['a tight hamstring', 'spd', 5], ['a bruised shoulder', 'QB:pow WR:hnd', 4], ['a jammed finger', 'QB:thr WR:hnd', 4]];
  function injRoll() {
    C.inj = null;  // whatever it was, it has had its week
    if (Math.random() > 0.07) return '';
    const [what, k, n] = INJ[Math.floor(Math.random() * INJ.length)], key = k.includes(':') ? (k.split(' ').find(s => s.startsWith(C.pos + ':')) || 'x:spd').split(':')[1] : k;
    C.inj = { what, key, n };
    return ` You came out of it with ${what}: questionable for the next game.`;
  }
  function oppInj(o) {
    const r = rng(Math.imul(C.season * 7919 + LG.weekNo(C) * 131 + o * 17 + 5, 2654435761));  // scrambled: the generator's first numbers barely move from one seed to the next
    r();
    r();
    if (r() > 0.25) return null;
    const [pos, lab, pen] = [['QB', 'quarterback', 4], ['WR', 'top receiver', 2], ['RB', 'running back', 2], ['CB', 'top cornerback', 2], ['LB', 'middle linebacker', 2]][Math.floor(r() * 5)];
    return { txt: `Injury report: their ${lab}, ${PG.NAMES[Math.floor(r() * PG.NAMES.length)]}, is out`, pen, pos };
  }

  const attrName = k => (POS[C.pos].attrs.find(x => x[0] === k) || [k, k])[1];

  function hero() {
    const a = effAttrs(), x = {};
    if (C.inj && a[C.inj.key] !== undefined) a[C.inj.key] = Math.max(40, a[C.inj.key] - C.inj.n);  // playing through it
    if (C.pos === 'QB') {
      x.thr = a.thr;
      x.pow = a.pow;
      x.brk = a.elu;
      x.jk = a.elu;
    }
    if (C.pos === 'RB') {
      x.jk = a.elu;
      x.brk = Math.round(a.pwr * 0.7 + a.elu * 0.3);
      x.cat = a.hnd;
    }
    if (C.pos === 'WR') {
      x.cat = a.hnd;
      x.acc = 13 * (1 + (a.rte - 75) * 0.012);
      x.brk = a.elu;
      x.jk = a.elu;
    }
    if (C.pos === 'LB') {
      x.tkl = a.tkl;
      x.shd = a.shd;
      x.cov = a.cov;
      x.bsk = a.cov - 6;
    }
    if (C.pos === 'CB') {
      x.cov = a.cov;
      x.bsk = a.bsk;
      x.tkl = a.tkl;
    }
    x.look = C.look || null;  // his own gear and skin tone (see LOOKS): drawing only
    if (C.nick) x.nick = C.nick;  // the booth's cards and captions use it
    x.perks = (C.perks || []).slice(0, slots());  // the equipped abilities, for the marks that say when one counts (2.28)
    return { rt: ovr(), spd: BASE[POS[C.pos].base] * (1 + (a.spd - 80) * 0.004), num: C.num, name: C.name, celeb: C.celeb ?? -1, x };
  }

  /* ---------- league (the shared rules are in league.js) ---------- */
  const LG = PG.league;

  /* ---------- age ----------
     A player comes into the league at 22 and is a year older every season. Young players grow into the game, a
     player in his prime holds, and from 30 the body goes first: speed and elusiveness (and a quarterback's arm), then,
     later and more slowly, the skills. It happens once at the start of each new season and rolls no dice. */
  const PHYSICAL = ['spd', 'elu', 'pow', 'pwr'];
  const age = () => (C.age0 || 22) + C.season - 1;

  function ageOneYear() {
    if (C.season < 2 || C.agedFor === C.season) return;
    C.agedFor = C.season;
    const a = age(), changes = [];
    for (const [k, label] of POS[C.pos].attrs) {
      const body = PHYSICAL.includes(k);
      const d = a <= 25 ? 1 : a < 30 ? 0 : body ? (a <= 31 ? -1 : a <= 33 ? -2 : -3) : a >= 36 ? -2 : a >= 34 ? -1 : 0;
      if (!d) continue;
      const v = clamp(C.attrs[k] + d, 40, 99);
      if (v !== C.attrs[k]) changes.push(`${label} ${v > C.attrs[k] ? '+' : '\u2212'}${Math.abs(v - C.attrs[k])}`);
      C.attrs[k] = v;
    }
    C.ageNote = !changes.length ? `Age ${a}. In your prime: nothing lost, nothing gained over the summer.`
      : a <= 25 ? `Age ${a}. Still growing into the league: ${changes.join(', ')}.`
      : `Age ${a}. ${a >= 34 ? 'The years are catching up' : 'A step slower than last year'}: ${changes.join(', ')}.${a >= 35 ? ' Most players are retired by now.' : ''}`;
  }

  function initSeason() {
    ageOneYear();
    LG.start(C);
    C.stats = ZERO();
    C.reg = ZERO();  // the regular season alone: season records count it, the way the league's do
    C.log = [];
    delete C.midFocus;
    setRival();
    pickGoals();
  }

  /* Your rival plays your position for the best team that is not yours. He is always near the top of the leaders,
     beating his team is worth a bonus, and finishing a season ahead of him is a trophy. The name is cosmetic, so it
     comes from Math.random and leaves seeded test runs alone. */
  /* What the rival says before you play his team, and after: chosen from how the two of you stand (your games against
     him this season, and the leaders race), with the week picking the wording. No dice. */
  function rivalSays() {
    const r = C.rival, w = C.week + C.season * 3;
    if (!r) return '';
    const met = C.log.filter(g => g.opp === r.team), L = leaders(), mine = L.rows.findIndex(x => x.me), his = L.rows.findIndex(x => x.riv);
    const say = a => a[w % a.length];
    if (met.length && met[met.length - 1].res === 'W') return say(['Lucky bounce last time. It won\u2019t happen twice.', 'They gave him one. That was the last one.', 'I\u2019ve watched that tape. I know what he does now.']);
    if (met.length && met[met.length - 1].res === 'L') return say(['Same result as last time. Mark it down.', 'He knows how this ends. He was there.', 'I\u2019d be nervous too.']);
    if (C.stats.g && mine >= 0 && his >= 0 && mine < his) return say(['Stats are for people who don\u2019t win.', 'Numbers in garbage time. Come see me in the fourth quarter.']);
    if (C.stats.g && his >= 0 && mine > his) return say(['Check the leaderboard. Then come talk to me.', 'One of us is a starter in this league. The other one is hoping.']);
    return say(['I\u2019ve seen his film. I\u2019m not worried.', 'Nice story. Let\u2019s see it against a real defense.', 'He\u2019s fine. He\u2019s not me.']);
  }

  function setRival() {
    if (C.rival && C.rival.team !== C.team) return;
    const t = TEAMS[C.team], div = TEAMS.map((_, i) => i).filter(i => i !== C.team && TEAMS[i].conf === t.conf && TEAMS[i].div === t.div);
    const team = (div.length ? div : TEAMS.map((_, i) => i).filter(i => i !== C.team)).sort((a, b) => TEAMS[b].ovr - TEAMS[a].ovr)[0];  // the best of your division: you play him twice a season
    const mine = PG.media ? PG.media.lastOf(C.name) : '', names = PG.NAMES.filter(n => n !== mine);
    C.rival = { team, name: names[Math.floor(Math.random() * names.length)] };
  }

  const recTxt = i => LG.recTxt(C, i), nextOpp = () => LG.nextOpp(C);

  /* ---------- contracts ----------
     Money is the scoreboard here, not a currency: a deal says how long you are tied to a team and what a season pays,
     and signing one pays a bonus in XP. A rookie deal comes from the draft slot. When a deal runs out every team makes
     an offer: weak teams pay more and play you more, strong teams pay less and may sit you. Nothing here rolls dice,
     so seeded test careers are unaffected. */
  const PICK_PAY = [6.5, 5.2, 4.2, 3.4, 2.7, 2.1, 1.6, 1.2], PICK_YEARS = [3, 3, 2, 2, 2, 1, 1, 1];
  const money = v => '$' + v.toFixed(1) + 'M', worth = () => clamp((ovr() - 62) * 0.32, 0.8, 12);

  /* a career saved before contracts existed is treated as being in the last year of a deal */
  function deal() {
    if (!C.deal) C.deal = { years: 1, left: 1, pay: Math.round(worth() * 10) / 10 };
    return C.deal;
  }

  function offerFrom(i) {
    const h = C.hist && C.hist[C.hist.length - 1], g = h ? h.grade : '', form = /^A/.test(g) ? 1.15 : /^B/.test(g) ? 1 : g ? 0.88 : 1;
    const cy = h && h.chap === 'contract' ? 1 + 0.08 * (h.chapMet || 0) : 1;  // a contract year's goals met: 8% each on the next deal (2.25)
    const pay = Math.max(0.8, Math.round(worth() * form * cy * (1 + (85 - C.ovrs[i]) * 0.012) * (i === C.team ? 1.08 : 1) * 10) / 10);  // last season's form, how badly they need you, and a little loyalty
    const years = clamp((ovr() >= 85 ? 3 : ovr() >= 75 ? 2 : 1) + ((i + C.season) % 3 === 0 ? 1 : 0), 1, 3);
    const trust = i === C.team ? C.trust : clamp(Math.round(58 + (ovr() - C.ovrs[i]) * 1.5), 30, 85);  // a new coach: how you rate against his team decides where you start
    return { years, pay, xp: Math.round(pay * years * 6) * 10, trust, role: ROLES.find(r => trust >= r[0])[1] };
  }

  /* ---------- awards night ----------
     When the season is over the league hands out its awards. You can win them; when you do not, somebody from around
     the league does, and the nominees are named. Who the others are comes from a hash of the season and the award,
     not from the game's generator, so seeded test careers are not disturbed. Each award: [name, XP, your bar (the
     average game grade, in points, that wins it), who may win it]. */
  const AWARDS = [
    ['League MVP', 1200, (avg, fin) => avg >= 8.2 || (avg >= 7.5 && fin && fin !== 'Missed the playoffs'), 'any'],
    ['Offensive Player of the Year', 800, avg => avg >= 7, 'any'],
    ['Rookie of the Year', 700, avg => avg >= 5.6, 'rookie'],
    ['All-League', 600, avg => avg >= 6.5, 'pos']];
  const OTHER_POS = ['QB', 'RB', 'WR', 'TE', 'DE', 'LB', 'CB', 'S'];

  /* A season line in a few words, at any position (the award cards show the winner's numbers). */
  const lineAt = (m, pos) => pos === 'QB' ? `${fmt(m.pyd || 0)} yds · ${m.ptd || 0} TD · ${m.pint || 0} INT` : pos === 'RB' ? `${fmt(m.ryd || 0)} yds · ${m.rtd || 0} TD` : `${m.rec || 0} rec · ${fmt(m.recyd || 0)} yds · ${m.rectd || 0} TD`;
  /* how much a season produced, at each position, on one scale */
  const yield_ = (m, pos) => pos === 'QB' ? (m.pyd || 0) + (m.ptd || 0) * 20 - (m.pint || 0) * 25 + (m.ryd || 0) * 0.6 : pos === 'RB' ? (m.ryd || 0) + (m.rtd || 0) * 20 + (m.recyd || 0) * 0.8 : (m.recyd || 0) + (m.rectd || 0) * 20 + (m.rec || 0) * 3;

  /* The vote for MVP and Offensive Player of the Year. Every candidate (you, and every team's quarterback, back and
     receiver) is scored the same way: his season against a normal one at his position (the league's median starter
     there), plus his team's record, and for the MVP a lean toward quarterbacks, as the voters have. The best score
     wins; your game grades only break a near tie. (Until 2026-11-16 yours was a grade bar and theirs were numbers, so
     a far better season than the runner-up's could lose the MVP.) */
  function vote(name, avg) {
    const pct = i => {
      const t = C.tab && C.tab[i];
      return t && t.w + t.l + t.t ? (t.w + t.t / 2) / (t.w + t.l + t.t) : 0.5;
    };
    const cands = [];
    for (const pos of ['QB', 'RB', 'WR']) {
      const rows = TEAMS.map((_, i) => i === C.team && pos === C.pos ? { m: C.stats, me: true, i } : { m: starter(i, pos), me: false, i });
      const vals = rows.map(r => yield_(r.m, pos)).sort((a, b) => a - b), med = Math.max(1, vals[Math.floor(vals.length / 2)]);
      for (const r of rows) {
        const dom = yield_(r.m, pos) / med, w = name === 'League MVP' ? { QB: 1, RB: 0.92, WR: 0.9 }[pos] : 1;
        cands.push({ me: r.me, pos, i: r.i, m: r.m, sc: dom * w + pct(r.i) * (name === 'League MVP' ? 0.5 : 0.2) + (r.me ? (avg - 6) * 0.02 : 0) });
      }
    }
    return cands.sort((a, b) => b.sc - a.sc);
  }

  function awardsNight(finish, avg, L) {
    let h = (C.season * 7919 + C.team * 104729 + C.pos.charCodeAt(0) * 131) >>> 0;
    const r = () => {
      h = (h * 1664525 + 1013904223) >>> 0;
      return h / 4294967296;
    };
    const somebody = pos => {
      const t = Math.floor(r() * TEAMS.length);
      return { name: PG.NAMES[Math.floor(r() * PG.NAMES.length)], ab: TEAMS[t === C.team ? (t + 1) % TEAMS.length : t].ab, pos };
    };
    const me = { name: C.name, ab: TEAMS[C.team].ab, pos: C.pos, me: true }, night = [], won = [];
    let xp = 0;
    for (const [name, gain, bar, who] of AWARDS) {
      if (who === 'rookie' && C.season !== 1) continue;
      let wins = bar(avg, finish), close = wins || bar(avg + 1.2, finish), stat = '';
      const pos = () => who === 'pos' ? C.pos : OTHER_POS[Math.floor(r() * OTHER_POS.length)];
      let others = [somebody(pos()), somebody(pos()), somebody(pos())];
      if (who === 'any') {
        /* MVP and Offensive Player of the Year: the vote decides (see vote), and the card shows the winner's season */
        const v = vote(name, avg), mine = v.findIndex(c => c.me), as = c => ({ name: c.me ? C.name : c.m.name, ab: TEAMS[c.i].ab, pos: c.pos, me: c.me });
        wins = mine === 0;
        close = mine >= 0 && mine <= 2;
        others = v.filter(c => !c.me).slice(0, 3).map(as);
        stat = lineAt(v[0].m, v[0].pos);
      }
      /* All-League at your position goes to the men who led the league there (the leaders table), not to strangers:
         the passing champion is not left off the All-League team; and you make it by leading or finishing second there
         (receivers: the team takes two), whatever your grades */
      if (who === 'pos') {
        others = L.rows.filter(x => !x.me).slice(0, 3).map(x => ({ name: x.name, ab: x.ab, pos: C.pos, riv: x.riv })).concat(others).slice(0, 3);
        const rank = L.rows.findIndex(x => x.me);
        if (rank >= 0 && rank < (C.pos === 'WR' ? 2 : 1)) wins = close = true;
      }
      const winner = wins ? me : others[0], noms = (close ? [me, ...others.slice(0, 2)] : others).filter(n => n !== winner);
      night.push({ a: name + (who === 'pos' ? ' · ' + POS[C.pos].label : ''), w: winner, n: noms.slice(0, 2), xp: wins ? gain : 0, ...(stat ? { stat } : {}) });
      if (wins) {
        won.push(name);
        xp += gain;
      }
      /* the All-League second team: the next men at your position (the next one at quarterback, the next two receivers),
         read out only when you are on it */
      if (who === 'pos' && !wins) {
        const rank = L.rows.findIndex(x => x.me), first = C.pos === 'WR' ? 2 : 1;
        if (rank >= first && rank < first * 2) {
          night.push({ a: 'Second-team All-League · ' + POS[C.pos].label, w: me, n: [], xp: 300 });
          won.push('Second-team All-League');
          xp += 300;
        }
      }
      /* Comeback Player of the Year: read out when last season was a hard one (a C or worse) and this one is good */
      if (who === 'pos') {
        const prev = (C.hist || []).find(x => x.season === C.season - 1);
        if (prev && /^[CDF]/.test(prev.grade || '') && avg >= 5.5) {
          const cw = avg >= 6.5, o = [somebody(pos()), somebody(pos())];
          night.push({ a: 'Comeback Player of the Year', w: cw ? me : o[0], n: cw ? o : [me, o[1]], xp: cw ? 700 : 0, stat: `Last season ${prev.grade}, this season ${GRADES[Math.min(10, Math.round(avg))]}` });
          if (cw) {
            won.push('Comeback Player of the Year');
            xp += 700;
          }
        }
      }
    }
    /* Man of the Year: what you gave off the field (the hospital visits, the autographs, the rookie you helped: the
       week's events, C.comm) with a good season on it */
    {
      const gave = C.comm || 0, mw = gave >= 3 && avg >= 5, o = [somebody(OTHER_POS[Math.floor(r() * OTHER_POS.length)]), somebody(OTHER_POS[Math.floor(r() * OTHER_POS.length)])];
      night.push({ a: 'Man of the Year', w: mw ? me : o[0], n: mw ? o : gave ? [me, o[1]] : o.slice(1), xp: mw ? 400 : 0, stat: gave ? `${gave} community event${gave > 1 ? 's' : ''} this season` : '' });
      if (mw) {
        won.push('Man of the Year');
        xp += 400;
      }
    }
    /* the statistical title at your position goes to whoever led the league: the leaders table is the record */
    const top = L.rows[0];
    if (top) {
      const title = L.label.replace(/ yards$/, '') + ' title';
      night.push({ a: title, w: top.me ? me : { name: top.name, ab: top.ab, pos: C.pos, riv: top.riv }, n: L.rows.slice(1, 3).map(x => (x.me ? me : { name: x.name, ab: x.ab, pos: C.pos, riv: x.riv })), xp: top.me ? 500 : 0,
        stat: `${fmt(top.v)} ${L.label.toLowerCase()}` });
      if (top.me) {
        won.push(title);
        xp += 500;
      }
    }
    return { night, won, xp };
  }

  /* postseason bonus and honors, once the league says the season is over */
  function closeSeason(finish) {
    let bonus = { Champion: 1500, 'Runner-up': 800, Semifinalist: 400, 'Lost in the conference final': 400, 'Lost in the divisional round': 200, 'Lost in the wild card round': 100 }[finish] || 0;
    const reg = C.log.filter(g => g.pts !== undefined && /^Wk/.test(g.wk)), avg = reg.length ? reg.reduce((t, g) => t + g.pts, 0) / reg.length : 0;
    const L = leaders(), mine = L.rows.find(r => r.me), his = L.rows.find(r => r.riv);  // the season-long race with your rival
    C.ext = null;  // an extension not answered by the end of the season is off the table
    const night = awardsNight(finish, avg, L), aw = night.won;
    bonus += night.xp;
    /* the contract's incentive, if it has one and it was met this season */
    const dl = deal(), inc = dl.inc && INCENT[dl.inc];
    C.po = C.po || {};
    if (inc && (dl.inc !== 'pro' ? inc[2]() : aw.includes('All-League'))) {
      bonus += inc[1];
      C.po.incent = `${inc[0]}: +${fmt(inc[1])} XP`;
    }
    C.po.night = night.night;
    C.po.nightSeen = false;
    C.comm = 0;  // a new season's good works
    if (aw.includes('League MVP') && PG.milestones) PG.milestones.earn('mvp');
    /* the all-star game: an honor, or a season averaging better than a B, gets you the invitation (more men make the
       all-star game than the All-League team, as in the real game) */
    C.po.star = aw.length || avg >= 6 ? { conf: TEAMS[C.team].conf, done: false } : null;
    if (mine && his && mine.v > his.v) {
      C.beatRival = 1;
      bonus += 500;
      C.po.rival = `You finished ahead of ${his.name}.`;
    } else if (his) C.po.rival = `${his.name} finished ahead of you.`;
    /* a chapter met in full can be an honor of its own (2.25) */
    const cc = chapter(), cmet = cc.list.filter(g => g.v >= g.of).length;
    if (cc.stage === 'comeback' && cmet === 3) {
      aw.push('Comeback Player of the Year');
      bonus += 600;
    }
    if (cc.stage === 'franchise' && cmet === 3) {
      aw.push('Face of the franchise');
      bonus += 800;
    }
    C.po.awards = aw;
    C.awards = (C.awards || []).concat(aw.map(n => ({ season: C.season, name: n })));
    /* the season goes into the record book: where you played, how the team did, your line and your average grade */
    C.hist = (C.hist || []).filter(h => h.season !== C.season).concat([{ season: C.season, team: C.team, rec: recTxt(C.team), finish, line: line(C.stats), g: C.stats.g,
      grade: reg.length ? GRADES[Math.min(10, Math.round(avg))] : '', ovr: ovr(), awards: aw, chap: cc.stage, chapMet: cmet, previousChapter: C.chap.previous }]);
    C.po.bonus = bonus;
    C.xp += bonus;
    C.xpTotal += bonus;
    const d = deal();  // the season is paid, and the contract is a year shorter
    C.cash = Math.round(((C.cash || 0) + d.pay) * 10) / 10;
    d.left = Math.max(0, d.left - 1);
  }

  /* ---------- goals, XP, stat lines ---------- */
  function goalPool(pos, ql) {
    const k = ql / 120, r10 = v => Math.max(10, Math.round(v * k / 10) * 10), n = v => Math.max(1, Math.round(v * k));
    return {
      QB: [{ d: `Throw for ${r10(80)}+ yards`, t: m => m.pyd >= r10(80) }, { d: `Throw ${n(1.2)} touchdown pass${n(1.2)>1?'es':''}`, t: m => m.ptd >= n(1.2) }, { d: 'Throw no interceptions', t: m => m.att >= 4 && m.pint === 0 }, { d: 'Complete 60% of your passes', t: m => m.att >= 5 && m.comp / m.att >= 0.6 }],
      RB: [{ d: `Rush for ${r10(55)}+ yards`, t: m => m.ryd >= r10(55) }, { d: 'Score a rushing touchdown', t: m => m.rtd >= 1 }, { d: 'Average 4+ yards a carry', t: m => m.car >= 4 && m.ryd / m.car >= 4 }, { d: `Catch ${n(2)} passes`, t: m => m.rec >= n(2) }],
      WR: [{ d: `Catch ${n(2.6)} pass${n(2.6)>1?'es':''}`, t: m => m.rec >= n(2.6) }, { d: `Gain ${r10(55)}+ receiving yards`, t: m => m.recyd >= r10(55) }, { d: 'Score a receiving touchdown', t: m => m.rectd >= 1 }],
      LB: [{ d: `Make ${n(2)} tackle${n(2)>1?'s':''}`, t: m => m.tkl >= n(2) }, { d: 'Get a sack', t: m => m.sack >= 1 }, { d: 'Break up or intercept a pass', t: m => m.pbu + m.int >= 1 }],
      CB: [{ d: 'Break up or intercept a pass', t: m => m.pbu + m.int >= 1 }, { d: 'Grab an interception', t: m => m.int >= 1 }, { d: `Make ${n(1.4)} tackle${n(1.4)>1?'s':''}`, t: m => m.tkl >= n(1.4) }] }[pos];
  }

  function pickGoals() {
    const n = goalPool(C.pos, C.ql * share()).length, ix = [...Array(n).keys()];
    while (ix.length > 3) ix.splice(Math.floor(rnd(ix.length)), 1);
    C.goals = ix;
  }

  const goals = () => {
    const pool = goalPool(C.pos, C.ql * share());
    return C.goals.map(i => pool[i]).filter(Boolean);
  };

  function xpFor(m, won) {
    const it = [], add = (l, v) => {
      v = Math.round(v);
      if (v > 0) it.push([l, v]);
    };
    add('Game played', 200);
    if (won) add('Team win', 200);
    if (C.pos === 'QB') {
      add('Passing yards', m.pyd * 2);
      add('Completions', m.comp * 12);
      add('Touchdown passes', m.ptd * 150);
      add('Rushing', Math.max(0, m.ryd) * 2 + m.rtd * 120);
    }
    if (C.pos === 'RB') {
      add('Rushing yards', Math.max(0, m.ryd) * 4);
      add('Rushing touchdowns', m.rtd * 150);
      add('Receiving', m.rec * 25 + Math.max(0, m.recyd) * 3 + m.rectd * 150);
    }
    if (C.pos === 'WR') {
      add('Receptions', m.rec * 40);
      add('Receiving yards', Math.max(0, m.recyd) * 4);
      add('Receiving touchdowns', m.rectd * 160);
      add('Returns', (m.kry || 0) * 2 + (m.pry || 0) * 3 + (m.krtd || 0) * 160);
    }
    if (C.pos === 'LB') {
      add('Tackles', m.tkl * 45);
      add('Sacks', m.sack * 130);
      add('Interceptions', m.int * 220);
      add('Pass breakups', m.pbu * 70);
      add('Forced fumbles', (m.ff || 0) * 220);
      add('Fumble recoveries', (m.fr || 0) * 160);
    }
    if (C.pos === 'CB') {
      add('Pass breakups', m.pbu * 90);
      add('Forced fumbles', (m.ff || 0) * 220);
      add('Fumble recoveries', (m.fr || 0) * 160);
      add('Interceptions', m.int * 250);
      add('Tackles', m.tkl * 40);
    }
    return it;
  }

  /* The returner's job is its own: on by the hub switch, with its own trust. A return fumble they recover sits you
     down for two games, a run of poor returns (trust under 30) for one. */
  const retNow = () => C.pos === 'WR' && C.kr !== false && !(C.krOut > 0);
  function retAfter(m) {
    if (C.pos !== 'WR' || C.kr === false) return '';
    if (C.rt === undefined) C.rt = 60;
    if (C.krOut > 0) {
      C.krOut--;  // a game watched from the sideline on returns
      C.rt = Math.max(C.rt, C.krOut ? C.rt : 40);  // back deep next week with a clean-ish slate
      return '';
    }
    const n = (m.kr || 0) + (m.pr || 0);
    let d = n ? clamp(Math.round(((m.kry || 0) - 21 * (m.kr || 0)) / 5 + ((m.pry || 0) - 8 * (m.pr || 0)) / 2.5 + (m.krtd || 0) * 10), -12, 15) : 0;
    if (m.krf) d -= 20;
    C.rt = clamp(C.rt + d, 5, 100);
    if (m.krf) {
      C.krOut = 2;
      C.krWhy = 'fumble';
      return ' The coach has somebody else returning kicks for the next two games.';
    }
    if (C.rt < 30) {
      C.krOut = 1;
      C.krWhy = 'slump';
      return ' The coach tries somebody else on returns next week.';
    }
    return '';
  }
  function retHtml() {
    if (C.pos !== 'WR' || C.kr === false) return '';
    const rt = C.rt ?? 60, out = C.krOut > 0;
    return `<div class="trust"><span>Returner trust${out ? ' · sitting' : ''}</span><b>${rt}</b><div class="bar"><i style="width:${rt}%"></i></div></div>
  <p class="note">${out ? `Somebody else returns kicks for ${C.krOut === 1 ? 'the next game' : `the next ${C.krOut} games`}${C.krWhy === 'fumble' ? ', after the fumble' : ''}.` : 'You field their kickoffs and punts and run them back. Long returns raise this, short ones lower it. Fumble one and somebody else goes back for the rest of that game and the next two; under 30 the coach tries somebody else for a week.'}</p>`;
  }

  /* kick and punt returns, for a receiver who is the returner */
  const retLine = m => {
    const n = (m.kr || 0) + (m.pr || 0);
    return n ? ` · ${n} ret, ${(m.kry || 0) + (m.pry || 0)} yds${m.krtd ? `, ${m.krtd} TD` : ''}` : '';
  };

  function line(m) {
    if (C.pos === 'QB') return `${m.comp}/${m.att}, ${m.pyd} yds, ${m.ptd} TD, ${m.pint} INT` + (m.car ? ` · ${m.car} car, ${m.ryd} yds` : '');
    if (C.pos === 'RB') return `${m.car} car, ${m.ryd} yds, ${m.rtd} TD` + (m.rec ? ` · ${m.rec} rec, ${m.recyd} yds` : '');
    if (C.pos === 'WR') return `${m.rec} rec, ${m.recyd} yds, ${m.rectd} TD · ${m.tgt} targets` + (m.car ? ` · ${m.car} car, ${m.ryd} yds` : '') + retLine(m);  // an end around now and then
    if (C.pos === 'LB') return `${m.tkl} tkl, ${m.sack} sack, ${m.int} INT, ${m.pbu} PBU`;
    return `${m.tkl} tkl, ${m.int} INT, ${m.pbu} PBU`;
  }

  const GRADES = ['F', 'D', 'C', 'C+', 'B', 'B+', 'A-', 'A', 'A', 'A+', 'A+'];

  /* a game grade from goals met, the result and the stat line, scaled so every position can reach an A */
  function gradeOf(m, won, met) {
    const scale = { QB: 1, RB: 0.8, WR: 1, LB: 3.6, CB: 4.4 }[C.pos], k = C.ql / 120 * share();  // a part-time player is judged on part-time numbers
    const stat = xpFor(m, false).filter(([l]) => l !== 'Game played').reduce((t, [, v]) => t + v, 0) * scale / k;
    /* a quarterback's interceptions cost a step each (three at most): a three-pick day is not an A+ whatever the yards */
    const picks = C.pos === 'QB' ? Math.min(3, m.pint || 0) : 0;
    const pts = Math.max(0, met * 2 + (won ? 1 : 0) + (stat >= 650 ? 3 : stat >= 380 ? 2 : stat >= 170 ? 1 : 0) - picks);
    return [pts, GRADES[Math.min(10, pts)]];
  }

  function headline(m, won, us, them, opp) {
    const n = C.name, t = TEAMS[C.team].name, o = TEAMS[opp].name;
    let f = '';
    if (C.pos === 'QB') f = m.ptd >= 2 ? `throws ${m.ptd} touchdowns` : m.pyd >= 150 ? `passes for ${m.pyd} yards` : m.ptd === 1 ? 'throws a touchdown' : '';
    if (C.pos === 'RB') f = m.rtd >= 2 ? `scores ${m.rtd} times` : m.ryd >= 70 ? `runs for ${m.ryd} yards` : m.rtd === 1 ? 'finds the end zone' : '';
    if (C.pos === 'WR') f = m.rectd >= 2 ? `catches ${m.rectd} touchdowns` : m.recyd >= 70 ? `has ${m.recyd} receiving yards` : m.rectd === 1 ? 'catches a touchdown' : '';
    if (C.pos === 'LB') f = m.int >= 1 ? 'grabs an interception' : m.sack >= 1 ? `gets ${m.sack>1?m.sack+' sacks':'a sack'}` : m.tkl >= 5 ? `makes ${m.tkl} tackles` : '';
    if (C.pos === 'CB') f = m.int >= 1 ? `picks off ${m.int>1?m.int+' passes':'a pass'}` : m.pbu >= 2 ? `breaks up ${m.pbu} passes` : '';
    const sc = `${Math.max(us,them)}\u2013${Math.min(us,them)}`;
    /* ten ways to write each kind of result (1.26; there was one), picked by Math.random so seeded runs are untouched */
    const one = a => a[Math.floor(Math.random() * a.length)];
    if (won) return f ? one([`${n} ${f} as the ${t} beat the ${o} ${sc}`, `${n} ${f} in a ${sc} win over the ${o}`, `${n} ${f} and the ${t} top the ${o} ${sc}`, `${n} ${f} to lead the ${t} past the ${o}, ${sc}`, `Behind ${n}, who ${f}, the ${t} beat the ${o} ${sc}`,
      `${n} ${f}; ${t} win ${sc}`, `The ${o} have no answer for ${n}, who ${f} in a ${sc} ${t} win`, `${n} ${f} as the ${t} hold off the ${o}, ${sc}`, `${t} ride ${n} past the ${o}: he ${f} in a ${sc} win`, `${n} ${f} and the ${t} are winners, ${sc} over the ${o}`])
      : one([`${t} get past the ${o} ${sc}`, `${t} beat the ${o} ${sc}`, `${t} handle the ${o}, ${sc}`, `${t} take care of the ${o} ${sc}`, `${sc}: ${t} over the ${o}`, `${t} grind out a ${sc} win over the ${o}`, `${t} find a way against the ${o}, ${sc}`, `${o} fall to the ${t}, ${sc}`,
        `${t} win it ${sc} over the ${o}`, `A ${sc} win for the ${t} over the ${o}`]);
    if (us === them) return one([`${t} and ${o} finish level at ${us}`, `${t} and ${o} tie ${us}\u2013${us}`, `Nothing separates the ${t} and the ${o}: ${us}\u2013${us}`, `${t}, ${o} play to a ${us}\u2013${us} tie`, `A ${us}\u2013${us} draw for the ${t} and the ${o}`,
      `Overtime settles nothing: ${t} ${us}, ${o} ${us}`, `${t} and ${o} share it, ${us} apiece`, `Honors even: ${t} ${us}, ${o} ${us}`, `${t} and ${o} cannot be split at ${us}`, `All square at ${us} between the ${t} and the ${o}`]);
    return f ? one([`${n} ${f}, but the ${t} fall to the ${o} ${sc}`, `${n} ${f} in a ${sc} loss to the ${o}`, `${n} ${f}, and it is not enough: ${o} ${sc}`, `Despite ${n}, who ${f}, the ${t} lose ${sc} to the ${o}`, `${o} beat the ${t} ${sc}; ${n} ${f} in defeat`, `${n} ${f} but the ${o} take it, ${sc}`])
      : one([`${o} hand the ${t} a ${sc} loss`, `${t} fall ${sc} to the ${o}`, `${o} beat the ${t} ${sc}`, `${t} come up short against the ${o}, ${sc}`, `A ${sc} defeat for the ${t} against the ${o}`, `${o} too much for the ${t}: ${sc}`]);
  }

  /* the short line shown under the scorebug during a game */
  function chip(m) {
    if (C.pos === 'QB') return `${m.comp}/${m.att} · ${m.pyd} yds · ${m.ptd} TD`;
    if (C.pos === 'RB') return `${m.car} car · ${m.ryd} yds · ${m.rtd} TD`;
    if (C.pos === 'WR') return `${m.rec} rec · ${m.recyd} yds · ${m.rectd} TD`;
    if (C.pos === 'LB') return `${m.tkl} tkl · ${m.sack} sack · ${m.int} int`;
    return `${m.tkl} tkl · ${m.int} int · ${m.pbu} pbu`;
  }

  /* League leaders. Every other team's starter at a position is a line of numbers drawn from that team's strength
     and a seed for the season and the team, so the race is the same every time you look, and all of one man's numbers
     agree with each other (his passer rating comes from his own attempts, yards, touchdowns and interceptions). Per
     game at 3-minute quarters; your rival plays a little above his team. Your own row is your season. */
  const rng = seed => {
    let h = seed >>> 0;
    return () => {
      h = (h * 1664525 + 1013904223) >>> 0;
      return h / 4294967296;
    };
  };

  function starter(i, pos) {
    const g = C.stats.g, k = C.ql / 180, r = rng(C.season * 131 + i * 977 + pos.charCodeAt(0) * 31 + pos.charCodeAt(1) * 7), riv = !!C.rival && C.rival.team === i && pos === C.pos;
    const q = (1 + ((C.ovrs[i] || 83) - 83) * 0.02) * (riv ? 1.2 : 0.8 + r() * 0.45), name = riv ? C.rival.name : PG.NAMES[Math.floor(r() * PG.NAMES.length)];
    const n = x => Math.round(x * g * k * (0.92 + r() * 0.16));
    if (pos === 'QB') {
      const att = n(19 + q * 3), comp = Math.round(att * clamp(0.53 + q * 0.09 + r() * 0.04, 0.5, 0.74)), pyd = Math.round(att * (6 + q * 1.3 + r() * 0.6));
      return { name, att, comp, pyd, ptd: Math.round(att * (0.022 + q * 0.02 + r() * 0.008)), pint: Math.round(att * Math.max(0.008, 0.036 - q * 0.012 + r() * 0.008)), ryd: n(6 + r() * 16) };
    }
    if (pos === 'WR') {
      const tgt = n(5.4 + q * 1.2), rec = Math.round(tgt * clamp(0.55 + q * 0.06 + r() * 0.05, 0.5, 0.76));
      return { name, tgt, rec, recyd: Math.round(rec * (11 + q * 2 + r() * 2)), rectd: Math.round(rec * (0.055 + q * 0.03 + r() * 0.02)) };
    }
    if (pos === 'RB') {
      const car = n(13 + q * 3);
      return { name, car, ryd: Math.round(car * (3.6 + q * 0.7 + r() * 0.5)), rtd: Math.round(car * (0.03 + q * 0.012)) };
    }
    if (pos === 'KR') {
      const kr = n(2.8 + r() * 1.6), pr = n(1.4 + r() * 1.6);  // about as many chances as a career returner gets, and some are a lot better at it
      return { name, kr, kry: Math.round(kr * (17 + q * 3 + r() * 7)), pr, pry: Math.round(pr * (5 + q * 2 + r() * 6)) };
    }
    if (pos === 'DE') return { name, sack: Math.round((0.32 + q * 0.28) * g * k * (0.92 + r() * 0.16) * 2) / 2 };  // sacks are shared, so they come in halves
    if (pos === 'CB') return { name, int: n(0.1 + q * 0.12) };
    return { name, tkl: n(4.6 + q * 1.6) };  // LB
  }

  // passer rating: four per-attempt parts, each held between 0 and 2.375, averaged and put over 100 (top 158.3)
  const rating = m => {
    if (!m.att) return 0;
    const f = x => clamp(x, 0, 2.375), a = f((m.comp / m.att - 0.3) * 5), b = f((m.pyd / m.att - 3) * 0.25), c = f((m.ptd / m.att) * 20), d = f(2.375 - (m.pint / m.att) * 25);
    return ((a + b + c + d) / 6) * 100;
  };

  /* [label, value, shown as, qualifies (rate stats need volume: a backup's two throws do not lead the league)] */
  const CATS = {
    QB: [['Passing yards', m => m.pyd], ['Passing TD', m => m.ptd], ['Passer rating', rating, v => v.toFixed(1), (m, g) => m.att >= 8 * g * C.ql / 180],
      ['Completion %', m => (m.att ? (m.comp / m.att) * 100 : 0), v => v.toFixed(1) + '%', (m, g) => m.att >= 8 * g * C.ql / 180], ['QB rushing yards', m => m.ryd || 0]],
    WR: [['Receiving yards', m => m.recyd], ['Receptions', m => m.rec], ['Receiving TD', m => m.rectd], ['Yards per catch', m => (m.rec ? m.recyd / m.rec : 0), v => v.toFixed(1), (m, g) => m.rec >= 1.5 * g * C.ql / 180],
      ['Targets', m => m.tgt], ['Return yards', m => (m.kry || 0) + (m.pry || 0), null, null, 'KR']],
  };
  const AROUND = [['Rushing yards', 'RB', m => m.ryd], ['Sacks', 'DE', m => m.sack, v => (v % 1 ? v.toFixed(1) : String(v))], ['Interceptions', 'CB', m => m.int], ['Tackles', 'LB', m => m.tkl]];

  /* one board: every team's man, best first; you are in it when it is your position */
  function board(label, conf) {
    const mine = (CATS[C.pos] || []).find(c => c[0] === label), other = AROUND.find(c => c[0] === label), g = C.stats.g;
    const [, val, show, qual, as] = mine || [label, other[2], other[3]], pos = mine ? as || C.pos : other[1];  // 'as': a category from another job (each team's kick returner)
    const rows = TEAMS.map((t, i) => {
      const me = !!mine && i === C.team, m = me ? C.stats : starter(i, pos);
      return { name: me ? C.name : m.name, ab: t.ab, v: val(m), me, riv: !!mine && !me && !!C.rival && C.rival.team === i, ok: (!qual || qual(m, g)) && (conf == null || t.conf === conf) };
    });
    const ranked = rows.filter(r => r.ok).sort((a, b) => b.v - a.v);
    return { label, show: show || (v => String(Math.round(v))), rows: ranked, me: conf == null || TEAMS[C.team].conf === conf ? rows.find(r => r.me) : null, around: !mine };
  }

  /* the honors page's view of this career: the names the leader boards use, and the position that is yours */
  const honOpt = () => ({ mePos: C.pos, short: true, nameOf: (t, pos) => (['QB', 'RB', 'WR', 'DE', 'CB', 'LB', 'KR'].includes(pos) ? starter(t, pos).name : null), meRace });

  /* your line in the weekly MVP race (2.50), on the passers' scale (yards / 20 + TD x 4): a back or a receiver by
     yards from scrimmage and touchdowns, a defender by tackles, sacks and takeaways. A non-passer rarely tops it, as in
     the real vote. The recap weighs it by the team's record. */
  function meRace() {
    const s = C.stats || {}, n = k => +s[k] || 0, ab = TEAMS[C.team].ab, half = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (C.pos === 'QB') return { name: C.name, ab, team: C.team, s: n('pyd') / 20 + n('ptd') * 4 + n('ryd') / 20 + n('rtd') * 4, line: `${half(n('pyd'))} yds · ${n('ptd')} TD` };
    const off = n('ryd') + n('recyd'), otd = n('rtd') + n('rectd');
    if (off > 0 || otd > 0) return { name: C.name, ab, team: C.team, s: off / 15 + otd * 6, line: `${half(off)} yds · ${otd} TD` };
    const sc = n('tkl') * 0.8 + n('sack') * 5 + n('int') * 7 + n('ff') * 3;
    return sc > 0 ? { name: C.name, ab, team: C.team, s: sc, line: `${n('tkl')} tkl · ${n('sack')} sk · ${n('int')} INT` } : null;
  }

  /* the race the career cares about (awards, the rival, trophies): your position's first category */
  function leaders() {
    const b = board(CATS[C.pos][0][0]);
    return { label: b.label, rows: b.rows.map(r => ({ ...r, v: Math.round(r.v) })) };
  }

  /* Trophies: [id, name, how to earn it, test]. Checked after every game, upgrade and season. */
  const TROPHIES = [
    ['top', 'First overall', 'Go first in the draft', () => C.pick === 1],
    ['win', 'First win', 'Win a game', () => C.log.some(g => g.res === 'W') || C.career.g > 0 && C.rings > 0],
    ['td', 'Pay dirt', 'Score or throw your first touchdown', () => C.career.ptd + C.career.rtd + C.career.rectd > 0],
    ['big', 'Monster game', 'Earn an A+ game grade', () => C.log.some(g => g.grade === 'A+')],
    ['goals', 'Checklist', 'Meet all three goals in one game', () => C.log.some(g => g.met === 3)],
    ['ten', 'Regular', 'Play 10 career games', () => C.career.g >= 10],
    ['o80', 'Rising', 'Reach 80 overall', () => ovr() >= 80],
    ['o90', 'Elite', 'Reach 90 overall', () => ovr() >= 90],
    ['perks', 'Fully loaded', 'Equip three abilities', () => (C.perks || []).length >= 3 && slots() >= 3],
    ['po', 'Postseason', 'Make the playoffs', () => !!C.madePO],
    ['honor', 'All-League', 'Earn a season honor', () => (C.awards || []).length > 0],
    ['ring', 'Champion', 'Win the title', () => C.rings > 0],
    ['dyn', 'Dynasty', 'Win three titles', () => C.rings >= 3],
    ['fmvp', 'Biggest stage', 'Be the championship game MVP', () => (C.awards || []).some(a => a.name === 'Championship Game MVP')],
    ['riv', 'Settled', 'Finish a season ahead of your rival', () => !!C.beatRival],
    // added 2026-11-17
    ['mvp', 'Most valuable', 'Win League MVP', () => hasAward('League MVP')],
    ['opoy', 'Unstoppable', 'Win Offensive Player of the Year', () => hasAward('Offensive Player of the Year')],
    ['roy', 'First impression', 'Win Rookie of the Year', () => hasAward('Rookie of the Year')],
    ['cpoy', 'Back again', 'Win Comeback Player of the Year', () => hasAward('Comeback Player of the Year')],
    ['moty', 'Man of the people', 'Be named Man of the Year', () => hasAward('Man of the Year')],
    ['potw', 'Player of the Week', 'Be named Player of the Week', () => (C.potw || 0) >= 1],
    ['potw5', 'Weekly regular', 'Be Player of the Week five times', () => (C.potw || 0) >= 5],
    ['star', 'All-Star', 'Play in the All-Star Game', () => (C.allstars || 0) >= 1],
    ['yds', 'Big numbers', C => C.pos === 'QB' ? 'Throw for 4,000 yards in a season' : 'Catch for 1,000 yards in a season', () => (C.pos === 'QB' ? C.stats.pyd : C.stats.recyd) >= (C.pos === 'QB' ? 4000 : 1000)],
    ['tds', 'End zone regular', C => C.pos === 'QB' ? 'Throw 30 touchdowns in a season' : 'Catch 10 touchdowns in a season', () => (C.pos === 'QB' ? C.stats.ptd : C.stats.rectd) >= (C.pos === 'QB' ? 30 : 10)],
    ['rec', 'Record breaker', 'Set a league record', () => !!C.setRec],
    ['ext', 'Locked up', 'Sign a contract extension', () => !!C.extDone],
    ['move', 'New city', 'Sign with a new team in free agency', () => !!C.movedTeam],
    ['loyal', 'Franchise player', 'Play five seasons for one team', () => (C.hist || []).filter(h => h.team === C.team).length >= 5],
    ['g50', 'Iron man', 'Play 100 career games', () => C.career.g >= 100],
    ['fol', 'Household name', 'Reach a million followers', () => social().fol >= 1e6]];
  const hasAward = n => (C.awards || []).some(a => a.name === n);
  const howOf = how => typeof how === 'function' ? how(C) : how;  // a few trophies are worded for your position

  function checkTrophies() {
    C.troph = C.troph || {};
    const got = [];
    for (const [id, name,, test] of TROPHIES) if (!C.troph[id] && test()) {
      C.troph[id] = 1;
      got.push(name);
    }
    return got;
  }

  const COLS = {
    QB: [['G', 'g'], ['Comp', 'comp'], ['Att', 'att'], ['Yds', 'pyd'], ['TD', 'ptd'], ['INT', 'pint']],
    RB: [['G', 'g'], ['Car', 'car'], ['Yds', 'ryd'], ['TD', 'rtd'], ['Rec', 'rec']],
    WR: [['G', 'g'], ['Rec', 'rec'], ['Yds', 'recyd'], ['TD', 'rectd'], ['Tgt', 'tgt']],
    LB: [['G', 'g'], ['Tkl', 'tkl'], ['Sack', 'sack'], ['INT', 'int'], ['PBU', 'pbu']],
    CB: [['G', 'g'], ['Tkl', 'tkl'], ['INT', 'int'], ['PBU', 'pbu']] };

  /* ---------- create a player ---------- */
  function showCreate() {
    const st = { name: '', num: '', pos: 'QB', arch: 0, team: -1, conf: 0, start: 'combine' };
    const draw = () => {
      const P = POS[st.pos];
      scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Menu</button><h1 class="sm">New <em>career</em></h1>
   <p class="tag">You play one player. When your unit is off the field, you watch the drive, or skip it for the result.</p>
   ${saves().length ? `<button class="btn2" id="svList" style="margin:0 0 4px">Your saved careers · ${saves().length}</button>` : ''}
   <h2>Player</h2><div class="two"><div><label class="lbl" for="cn">Name</label><input id="cn" maxlength="16" autocomplete="off" placeholder="Last name" value="${esc(st.name)}"></div>
   <div><label class="lbl" for="cj">Number</label><input id="cj" inputmode="numeric" maxlength="2" placeholder="1–99" value="${esc(st.num)}"></div></div>
   ${PLAYABLE.length > 1 ? `<h2>Position</h2><div class="seg" id="cp">${PLAYABLE.map(k=>`<button data-p="${k}" class="${k===st.pos?'on':''}">${POS[k].label}</button>`).join('')}</div>` : ''}
   <h2>${P.label} build</h2><div class="arch" id="ca">${P.arch.map(([n,a],i)=>`<button data-a="${i}" class="${i===st.arch?'on':''}"><b>${n}<em>${ovrOf(st.pos,a)} OVR</em></b><span class="abs">${P.attrs.map(([k,l])=>`<i><u>${l}</u><b>${a[k]}</b><s><q style="width:${Math.max(0,Math.min(100,(a[k]-50)*2))}%"></q></s></i>`).join('')}</span></button>`).join('')}</div>
   <h2>Your start</h2><div class="seg wrap" id="cst">${STARTS.map(([k, l]) => `<button data-s="${k}" class="${k === st.start ? 'on' : ''}">${l}</button>`).join('')}</div><p class="note" style="margin:4px 0 0">${STARTS.find(x => x[0] === st.start)[2]}</p>
   <h2>Into the league</h2><button class="btn2" id="cedt" style="margin:0 0 8px">Edit team names and colors</button><div class="teams" id="ct"><button class="tm ${st.team<0?'on':''}" data-i="-1" style="--c:var(--acc);grid-column:1/3"><i></i><b>${st.start === 'combine' ? 'Enter the draft' : 'Any team'}</b><span>${st.start === 'combine' ? 'Work out at the combine first' : 'The league decides where you land'}</span><u>›</u></button>
   <p class="note" style="grid-column:1/3;margin:2px 0">${st.start === 'combine' ? 'Or walk on with a team: no draft, no signing bonus, and you start in the rotation.' : 'Or pick the team you start with.'}</p></div>
   ${PG.confSeg('ccf', st.conf)}<div class="teams" id="ct2">${PG.teamGrid(st.team, st.conf)}</div>
   <button class="go dock" id="cgo">Start career</button></div>`;
      const keep = () => {
        st.name = $('#cn').value;
        st.num = $('#cj').value.replace(/\D/g, '');
      };
      $('#cn').oninput = keep;
      if ($('#svList')) $('#svList').onclick = showSaves;
      $('#cj').oninput = keep;
      $('#bk').onclick = PG.showMenu;
      scr.querySelectorAll('#cp button').forEach(b => b.onclick = () => {
        keep();
        st.pos = b.dataset.p;
        st.arch = 0;
        keepScroll(draw);
      });
      scr.querySelectorAll('#cst button').forEach(b => b.onclick = () => {
        keep();
        st.start = b.dataset.s;
        PG.snd('tick');
        keepScroll(draw);
      });
      scr.querySelectorAll('#ca button').forEach(b => b.onclick = () => {
        keep();
        st.arch = +b.dataset.a;
        keepScroll(draw);
      });
      scr.querySelectorAll('#ct button, #ct2 button').forEach(b => b.onclick = () => {
        keep();
        st.team = +b.dataset.i;
        keepScroll(draw);
      });
      scr.querySelectorAll('#ccf button').forEach(b => b.onclick = () => {
        keep();
        st.conf = +b.dataset.c;
        PG.snd('tick');
        keepScroll(draw);
      });
      $('#cedt').onclick = () => {
        keep();
        PG.showTeams(Math.max(0, st.team), draw);  // rename teams first, then back here with what you had picked
      };
      $('#cgo').onclick = () => {
        keep();
        const [an, aa] = POS[st.pos].arch[st.arch], num = clamp(parseInt(st.num, 10) || Math.floor(rnd(1, 99)), 0, 99);
        C = { v: 1, name: st.name.trim() || 'Rookie', num, pos: st.pos, arch: an, attrs: { ...aa }, team: Math.max(0, st.team), xp: 0, xpTotal: 0, season: 1, rings: 0, ql: 180, career: ZERO(), trust: 50 };
        PG.snd('whistle');
        if (st.start !== 'combine') return startAs(st.start, st.team);
        if (st.team < 0) {
          C.pre = {};  // at the combine: nothing is saved until the draft
          return showCombine();
        }
        C.deal = { years: 1, left: 1, pay: 0.8 };  // a walk-on plays for the minimum, one year at a time
        initSeason();
        C.coach = 'Nobody drafted you, so nobody owes you anything. Show me something in practice.';
        persist();
        showHub('up');
        PG.banner('Signed', `${esc(C.name)} walks on with the ${full(C.team)}`, 2600);
      };
    };
    draw();
  }

  /* ---------- the combine and the draft ----------
     Two workouts set a draft grade. A high pick goes to a weak team with a big bonus and the coach's trust;
     a late pick lands on a strong team and has to earn his snaps. */
  /* big faint pictures behind the two workouts: a stopwatch, a football */
  const CMB_ICON = {
    dash: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 3h4M18.2 7.3l1.3-1.3"/></svg>',
    drill: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="9" ry="5.2" transform="rotate(-35 12 12)"/><path d="M9.2 14.8l5.6-5.6M10.8 10.6l1.4 1.4M12.6 9l1.4 1.4M9.2 12.4l1.4 1.4"/></svg>',
  };

  function showCombine() {
    const pre = C.pre, on = (id, f) => {
      const el = $('#' + id);
      if (el) el.onclick = f;
    };
    scr.innerHTML = `<div class="menu solid fill cmbm"><button class="back" id="bk">‹ Menu</button><h1 class="sm">The <em>combine</em></h1>
  <p class="tag">Two workouts in front of every team. The better you do, the earlier you are drafted: a bigger signing bonus, and a coach who trusts you from day one.</p>
  ${PG.hero ? PG.hero({ ab: 'CMB', c1: '#3a4456', c2: '#e6e9ef' }, true, C.num, C.look, `<b>${esc(C.name)}</b> #${C.num} · ${C.pos}`) : ''}
  <div class="nx cmb"><i class="cbi" aria-hidden="true">${CMB_ICON.dash}</i><small>Workout 1</small><h4>40-yard dash</h4><p>${pre.dash?`${pre.dash.time.toFixed(2)} seconds · grade ${pre.dash.grade}`:'Tap as fast as you can.'}</p>${pre.dash?'':'<button class="go sm" id="d1">Run the dash</button>'}</div>
  <div class="nx cmb"><i class="cbi" aria-hidden="true">${CMB_ICON.drill}</i><small>Workout 2</small><h4>${POS[C.pos].label} drills</h4><p>${pre.work?`${line(pre.work.m)} · grade ${pre.work.grade}`:'Five live reps at your position.'}</p>${pre.dash&&!pre.work?'<button class="go sm" id="d2">Start the drills</button>':''}</div>
  ${pre.dash&&pre.work?'<button class="go" id="d3">Go to the draft</button>':'<div class="stack"><button class="btn2" id="skip">Skip the combine</button></div>'}</div>`;
    $('#bk').onclick = PG.showMenu;
    on('d1', showDash);
    on('d2', workout);
    on('d3', () => draft(Math.round(pre.dash.grade * 0.4 + pre.work.grade * 0.6)));
    on('skip', () => draft(Math.round(rnd(58, 78))));
  }

  /* The dash is a tapping race: every tap is a stride, speed bleeds away between taps, and your Speed rating sets the ceiling. */
  function showDash() {
    const vmax = 9.6 + (C.attrs.spd - 60) * 0.06;
    let x = 0, v = 0, t0 = 0, last = 0, timer = 0, done = false;
    scr.innerHTML = `<div class="menu solid fill dashm"><h1 class="sm">40-yard <em>dash</em></h1><p class="tag">Tap the button as fast as you can. The clock starts on your first tap.</p>
  <div class="dash"><div class="lane"><i id="dr"></i></div><b id="dt">0.00</b><span id="dy">0 of 40 yards</span></div>
  <button class="go" id="tap" data-quiet>Tap!</button></div>`;
    const finish = time => {
      done = true;
      clearInterval(timer);
      removeEventListener('keydown', onKey);
      const best = 40 / vmax + 0.45, grade = clamp(Math.round(100 - (time - best) * 60), 35, 100);  // graded against the best this player could run
      C.pre.dash = { time, grade };
      if (grade >= 90) C.attrs.spd = Math.min(99, C.attrs.spd + 1);  // a great time is worth a point of speed
      PG.snd('whistle');
      showCombine();
      PG.banner(time.toFixed(2) + ' seconds', grade >= 90 ? 'The scouts are writing. Speed +1' : grade >= 70 ? 'A solid time' : 'A slow one', 2200);
    };
    const tick = () => {
      if (!$('#dr')) {  // the screen was left mid-race: stop the clock and the space bar with it
        done = true;
        clearInterval(timer);
        return removeEventListener('keydown', onKey);
      }
      const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000), t = (now - t0) / 1000;
      last = now;
      v *= Math.exp(-0.9 * dt);
      x += v * dt;
      $('#dr').style.width = Math.min(100, x / 40 * 100) + '%';
      $('#dt').textContent = t.toFixed(2);
      $('#dy').textContent = Math.min(40, Math.floor(x)) + ' of 40 yards';
      if (x >= 40 || t > 12) finish(Math.min(t, 12));
    };
    const tap = () => {
      if (done) return;
      if (!t0) {
        t0 = last = performance.now();
        timer = setInterval(tick, 16);
      }
      v = Math.min(vmax, v + 1.35);
      PG.snd('tick');
    };
    const onKey = e => {
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        tap();
      }
    };
    $('#tap').addEventListener('pointerdown', e => {
      e.preventDefault();
      tap();
    });
    addEventListener('keydown', onKey);
  }

  /* five live reps with a neutral squad; what you produce is the grade */
  function workout() {
    PG.snd('whistle');
    PG.startGame({ a: C.team, b: (C.team + 3) % TEAMS.length, ql: 180, mode: 'career', lock: POS[C.pos].role, hero: hero(), ovr: [80, 77], diff: 2, drill: 5, env: { time: 'day', weather: 'clear' }, line: chip,
      onEnd: r => {
        const m = r.my, stat = xpFor(m, false).filter(([l]) => l !== 'Game played').reduce((t, [, v]) => t + v, 0);
        C.pre.work = { m: { ...m }, grade: clamp(Math.round(40 + stat / WORK_TARGET[C.pos] * 45), 35, 100) };
        PG.toMenu();
        showCombine();
      },
      onQuit: () => showCombine() });
  }

  /* How a career starts (2.20, the owner: "choose whether u are a backup qb, undrafted, or high first round pick"):
     [id, label, what it means]. The combine is the old way: two workouts decide the pick. */
  const STARTS = [
    ['combine', 'Combine', 'Two workouts in front of every team decide where you are drafted.'],
    ['top', 'Top-five pick', 'Drafted in the top five by a team that needs you: a big bonus and the job from day one.'],
    ['first', 'Late first round', 'A late first-round pick on a good team: you have to win the job.'],
    ['day3', 'Day-three pick', 'A late-round pick on a strong team: a small contract and a long way up the depth chart.'],
    ['udfa', 'Undrafted', 'Nobody drafted you. You sign for the minimum and fight for a roster spot.'],
    ['backup', 'Veteran backup', 'Twenty-seven, a little better than a rookie, holding the clipboard behind a starter.']];

  function startAs(kind, team) {
    const order = TEAMS.map((_, i) => i).sort((a, b) => TEAMS[a].ovr - TEAMS[b].ovr), n = TEAMS.length;
    const any = l => l[Math.floor(rnd(l.length))];  // the game's own dice, as the combine's draft uses
    if (kind === 'top') return draft(100 - Math.floor(rnd(5)) * 72 / n, team);
    if (kind === 'first') return draft(100 - (Math.floor(rnd(n * 0.6, n * 0.97))) * 72 / n, team);
    const strong = order.slice(-Math.ceil(n / 3)), mid = order.slice(Math.floor(n / 4), Math.ceil(n * 3 / 4));
    const tm = team >= 0 ? team : any(kind === 'udfa' ? mid : strong);
    if (kind === 'backup') {
      C.age0 = 27;
      for (const k in C.attrs) C.attrs[k] = Math.min(99, C.attrs[k] + 4);  // five years in the league, most of them watching
    }
    Object.assign(C, { team: tm, trust: { day3: 34, udfa: 40, backup: 28 }[kind], deal: kind === 'day3' ? { years: 3, left: 3, pay: 0.9 } : kind === 'backup' ? { years: 2, left: 2, pay: 1.8 } : { years: 1, left: 1, pay: 0.8 } });
    if (kind === 'day3') {
      C.pick = n + Math.floor(rnd(60, 180));  // somewhere on the third day of the draft
      C.xp += 250;
      C.xpTotal += 250;
    }
    initSeason();
    C.coach = { day3: 'Nobody here expects much from a late pick. Good. Surprise them.', udfa: 'Nobody drafted you, so nobody owes you anything. Show me something in practice.', backup: 'You know how this works. Be ready every week; one hit and you are the guy.' }[kind];
    checkTrophies();
    persist();
    showHub('up');
    PG.banner(kind === 'day3' ? 'Drafted' : 'Signed', `${esc(C.name)} · ${STARTS.find(x => x[0] === kind)[1]} · ${full(C.team)}`, 2800);
  }

  function draft(grade, want) {
    const order = TEAMS.map((_, i) => i).sort((a, b) => TEAMS[a].ovr - TEAMS[b].ovr);  // the weakest team picks first
    // a full first round: the grade sets the pick (a top grade goes first, a poor one late), and the pick's eight tiers the contract
    const n = TEAMS.length, pick = clamp(1 + Math.floor((100 - grade) * n / 72), 1, n), tier = Math.min(7, Math.floor((pick - 1) * 8 / n)), bonus = PICK_XP[tier], pre = C.pre || {};
    if (want >= 0 && order.indexOf(want) !== pick - 1) order.splice(pick - 1, 0, order.splice(order.indexOf(want), 1)[0]);  // the team you named trades up (or down) to that pick
    const tm = order[pick - 1];
    delete C.pre;
    Object.assign(C, { team: tm, trust: PICK_TRUST[tier], pick, xp: C.xp + bonus, xpTotal: C.xpTotal + bonus, deal: { years: PICK_YEARS[tier], left: PICK_YEARS[tier], pay: PICK_PAY[tier] } });
    initSeason();
    C.coach = { Starter: 'Welcome. You start from day one, so do not make me regret the pick.', Rotation: 'Welcome. You will play, but the starting job is not yours yet. Earn it.', Backup: 'Welcome. You are behind some good players here. Practice hard and take your chances.' }[roleOf()[1]];
    checkTrophies();
    persist();
    const others = ['QB', 'RB', 'WR', 'LB', 'CB', 'OT', 'DE', 'S'], any = a => a[Math.floor(Math.random() * a.length)];
    // draft day on a stage first (the announcer reads the pick there), then the board
    if (PG.audio && PG.audio.voTeams) PG.audio.voTeams([PG.vk(tm)]);  // the announcer names the team: its recorded lines come down now
    if (PG.cinema) return PG.cinema('draft', { team: tm, pick, name: C.name, num: C.num, pos: C.pos }, played => draftBoard(grade, order, pick, tm, bonus, pre, others, any, played));
    draftBoard(grade, order, pick, tm, bonus, pre, others, any, false);
  }

  function draftBoard(grade, order, pick, tm, bonus, pre, others, any, played) {
    const opens = { Starter: 'you start from day one', Rotation: 'you open in the rotation', Backup: 'you open as a backup' }[roleOf()[1]];
    scr.innerHTML = `<div class="menu solid"><h1 class="sm">The <em>draft</em></h1>
  <p class="tag">${pre.dash?`Dash ${pre.dash.time.toFixed(2)} s, grade ${pre.dash.grade}${pre.work?` · drills grade ${pre.work.grade}`:''} · `:''}Draft grade ${grade}</p>
  <div class="nx"><small>Pick ${pick} of ${TEAMS.length}</small><h4>${full(tm)}</h4>
  <div class="sdn" style="margin:8px 0 6px"><span><b>${C.deal.years} yr</b>Deal</span><span><b>${money(C.deal.pay)}</b>A season</span><span><b>+${fmt(bonus)}</b>Bonus XP</span><span><b>${C.trust}</b>Trust</span></div>
  <p>Coach trust ${C.trust}: ${opens}.</p></div>
  <button class="go" id="camp">Report to camp</button>
  <h2>The first round</h2>
  <table class="lg dft">${order.map((ti,n)=>{const d=`<i style="--c:${team(ti).c1}"></i>`;return n===pick-1?`<tr class="me"><td>${d}${n+1}. ${full(ti)}</td><td>${esc(C.name)}, ${C.pos}</td></tr>`:`<tr><td>${d}${n+1}. ${full(ti)}</td><td>${any(PG.NAMES)}, ${any(others)}</td></tr>`}).join('')}</table></div>`;
    $('#camp').onclick = () => showHub('up');
    if (played) return;  // the stage had the fanfare and the announcer
    PG.snd('fanfare');
    if (PG.audio && PG.audio.pa) PG.audio.pa(`With pick number ${pick}, the ${full(tm)} select ${C.name}.`, { announcer: true, anywhere: true, wait: 0.6,
      clips: ['pa.draft.' + pick, 'pa.select.' + PG.vk(tm)].concat(C.pos === 'QB' ? ['pa.qb'] : C.pos === 'WR' ? ['pa.wr'] : []) });  // recorded: the stadium announcer
  }

  const TROPHY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5a5 5 0 01-4 4.9V16h3v3H8v-3h3v-3.1A5 5 0 017 8zM3 4.5h3V9a3.5 3.5 0 01-3-3.4zm18 0v1.1A3.5 3.5 0 0118 9V4.5z"/></svg>';

  /* ---------- the calendar ----------
     A season opens the first Sunday after Labor Day and plays a week apart, playoffs included: the date of the next
     game is on its card. Each career season is the next calendar year. */
  function gameDate(n) {
    const y = 2026 + (C.season || 1) - 1, sep1 = new Date(y, 8, 1), lab = 1 + ((8 - sep1.getDay()) % 7), hol = C.phase === 'reg' && PG.holiday ? PG.holiday(y, n) : null;
    const d = hol && hol.k !== 'halloween' ? hol.date : new Date(y, 8, lab + 6 + 7 * Math.max(0, n));  // a holiday game is played on the day
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  /* ---------- league news ----------
     After each of your games the league has its own stories: upsets, routs and shootouts from the week's other scores,
     the last unbeaten and the still winless, a coach fired, a stat leader (a different category each week), injuries
     and deadline deals around the league, your own headline, and when the season ends the champion and the big awards.
     Kept in C.lnews, newest first, the last 60; the News tab shows them by week. The flavor items (injuries, trades,
     who is fired) use Math.random, so seeded test runs are untouched. */
  const NEWS_KIND = { you: 'You', score: 'Final', upset: 'Upset', streak: 'Streak', lead: 'Leader', inj: 'Injury', coach: 'Coaching', trade: 'Trade', award: 'Award', po: 'Playoffs', deal: 'Contract', wire: 'League' };
  /* The wire (1.26): eighty small stories from round the league, one or two a week beside the ones the scores write.
     {A} a team, {B} another, {P} a player's name, {pos} a position, {body} what hurts, {n} a small number. None of
     them says anything about a result or a statistic, which the game keeps itself and they could contradict. */
  const WIRE = {
    deal: ['The {A} sign {pos} {P} to a {n}-year extension.', '{P}, the {A} {pos}, agrees to a new deal through next season.', 'The {A} and {pos} {P} are far apart in contract talks, sources say.', 'The {A} pick up the option on {pos} {P}.', 'The {A} restructure {P}’s contract to free up room.',
      'Free agent {pos} {P} visits the {A} this week.', 'The {A} bring back veteran {pos} {P} on a one-year deal.', 'The {A} release {pos} {P} after {n} seasons.', '{P} holds out of practice as talks with the {A} stall.', 'The {A} make {P} the highest-paid {pos} in club history.',
      'The {A} sign a kicker off the street and hold a tryout for another.', 'The {A} add {pos} {P} to the practice squad.'],
    trade: ['The {A} trade {pos} {P} to the {B} for a late-round pick.', 'The {A} and the {B} swap backups at {pos}.', 'The {B} call the {A} about {pos} {P}. No deal yet.', 'The {A} listen to offers for {pos} {P}.', 'The {A} deal a future pick to the {B} for help at {pos}.',
      '{P} asks the {A} for a trade. The club says no.', 'The {A} take {pos} {P} off the trade block.', 'The {A} and the {B} talk, but nothing gets done.'],
    inj: ['{P}, the {A} {pos}, is day to day with a sore {body}.', 'The {A} get {pos} {P} back at practice this week.', '{P} of the {A} clears the concussion protocol.', 'The {A} place {pos} {P} on injured reserve.', '{P} ({body}) is questionable for the {A} this week.',
      'The {A} rest {P} on Wednesday. No concern, the coach says.', 'The {A} {pos} {P} has surgery and is out for the season.', 'A {body} injury will keep the {A}’ {P} out for {n} weeks.', 'The {A} activate {pos} {P} from injured reserve.', '{P} practices in full for the {A} after a {body} scare.',
      'Three {A} starters sit out practice with the flu.', 'Nobody is on the {A} injury report this week.'],
    coach: ['The {A} coach: “We are closer than people think.”', 'The {A} hand play calling to their offensive coordinator.', 'The {A} coach will not name a starter at {pos} until Sunday.', 'The {A} owner gives the head coach a vote of confidence.', 'The {A} fire their defensive coordinator.',
      'The {A} coach is fined for comments about the officials.', 'The {A} coach on the {B}: “As well coached as anyone we play.”', 'The {A} hold a players-only meeting.', 'The {A} coach cancels the day off: “We have work to do.”', 'The {A} give their coach a two-year extension.',
      'The {A} bench their starting {pos}.', 'The {A} coach: “I have never been prouder of a group.”'],
    wire: ['The {A} announce another sellout for Sunday.', 'The {A} unveil an alternate uniform for their next home game.', 'The {A} will retire the number of a former {pos} at halftime.', 'Rain is in the forecast for the {A} on Sunday.', 'The league moves the {A} game into the night slot.',
      'The league fines {P} of the {A} for a late hit.', 'The {A} {pos} {P} will play his 100th game on Sunday.', 'The {A} name {P} a captain for the rest of the season.',
      'The {A} open a new training facility.', 'The {A} announce plans to renovate their stadium.', 'The {A} lay new turf after complaints from players.', 'The {A} travel a day early for their trip to play the {B}.', 'The {A} and the {B} hold a joint practice.',
      'The {A} host a youth camp with {P} and teammates.', '{P} of the {A} donates his game check to a local school.', 'The {A} honor their championship team from twenty years ago.', 'The {A} mascot wins the league’s mascot race. It was not close.', 'The {A} {pos} {P} says the {B} “talk too much”.',
      '{P} of the {A} guarantees a win over the {B}.', 'The {B} put a quote from the {A}’ {P} on their locker room wall.', 'The {A} wear throwback helmets this week.', 'The {A} add a former {pos} to their ring of honor.', 'The {A} crowd is the loudest in the league, a study says.',
      'The league reviews a disputed call from the {A} game.', 'The league admits an officiating error in the {A} game.', 'The {A} kicker hits from 60 yards in practice. Teammates mob him.', 'The {A} punter is the league’s unlikely jersey seller of the week.', '{P} of the {A} becomes a father on Tuesday and practices on Wednesday.',
      'The {A} {pos} {P} says he will retire after the season.', 'The {A} sign a rugby player and try him at {pos}.', 'The {A} long snapper has not had a bad snap in {n} years.', 'The {A} bus breaks down on the way to practice. They walk the last mile.', 'The {A} team plane is delayed by fog.',
      'A stray dog runs onto the {A} practice field and is adopted by the {pos} room.'],
  };
  function wireStory(nm, i, j) {
    const k = anyOf(['deal', 'trade', 'inj', 'coach', 'wire', 'wire', 'wire']), pos = anyOf(['quarterback', 'running back', 'receiver', 'tight end', 'tackle', 'guard', 'center', 'pass rusher', 'linebacker', 'cornerback', 'safety']);
    const w = { A: nm(i), B: nm(j), P: anyOf(PG.NAMES), pos, body: anyOf(['knee', 'ankle', 'hamstring', 'shoulder', 'back', 'calf', 'wrist']), n: 2 + Math.floor(Math.random() * 4) };
    return [k, anyOf(WIRE[k]).replace(/\{(\w+)\}/g, (_, q) => w[q])];
  }
  function addNews(items) {
    C.lnews = items.concat(C.lnews || []).slice(0, 60);
  }
  function newsAfter(wk, fin, reg) {
    const out = [], add = (k, t, x) => out.push({ s: C.season, w: wk, k, t, x }), nm = i => TEAMS[i].name, other = () => {
      let i = Math.floor(Math.random() * TEAMS.length);
      if (i === C.team) i = (i + 1) % TEAMS.length;
      return i;
    };
    if (C.news) add('you', C.team, C.news);
    const games = (reg ? (C.around || []).concat(C.bye ? C.bye.games : []) : []).map(([a, sa, b, sb]) => {  // the week's other scores (playoff weeks have none of their own)
      const w = sa > sb ? a : b, l = w === a ? b : a;
      return { w, l, ws: Math.max(sa, sb), ls: Math.min(sa, sb), gap: (C.ovrs[l] || 80) - (C.ovrs[w] || 80) };
    }).filter(g => g.ws !== g.ls);
    const ups = games.filter(g => g.gap >= 5).sort((a, b) => b.gap - a.gap)[0];
    if (ups) add('upset', ups.w, `The ${nm(ups.w)} (${recTxt(ups.w)}) stun the ${nm(ups.l)}, ${ups.ws}–${ups.ls}.`);
    const rout = games.filter(g => g !== ups && g.ws - g.ls >= 24).sort((a, b) => (b.ws - b.ls) - (a.ws - a.ls))[0];
    if (rout) add('score', rout.w, `The ${nm(rout.w)} roll past the ${nm(rout.l)}, ${rout.ws}–${rout.ls}.`);
    const shoot = games.find(g => g !== ups && g !== rout && g.ws + g.ls >= 66);
    if (shoot) add('score', shoot.w, `A shootout goes to the ${nm(shoot.w)}: ${shoot.ws}–${shoot.ls} over the ${nm(shoot.l)}.`);
    const T = (C.tab || []).map((r, i) => [r, i]);
    if (C.phase === 'reg' && !fin) {
      const unb = T.filter(([r]) => r.l === 0 && r.t === 0 && r.w >= 3);
      if (unb.length === 1) add('streak', unb[0][1], unb[0][1] === C.team ? `You are ${unb[0][0].w}–0: the league's last unbeaten team.` : `The ${nm(unb[0][1])} are ${unb[0][0].w}–0, the league's last unbeaten team.`);
      else if (unb.length > 1 && unb.length <= 4) add('streak', unb[0][1], `Still unbeaten: ${unb.map(([, i]) => nm(i)).join(', ')}.`);
      const win0 = T.filter(([r, i]) => r.w === 0 && r.t === 0 && r.l >= 4 && i !== C.team);
      if (win0.length) {
        const [r, i] = win0[Math.floor(Math.random() * win0.length)];
        C.fired = C.firedS === C.season ? C.fired || [] : [];
        C.firedS = C.season;
        if (r.l >= 5 && !C.fired.includes(i) && Math.random() < 0.5) {
          C.fired.push(i);
          add('coach', i, `The ${nm(i)} fire their head coach after an 0–${r.l} start.`);
        } else add('streak', i, `Still no win for the ${nm(i)} (0–${r.l}).`);
      }
      {
        // off the wire: one most weeks, sometimes two, never the same story twice in a week
        const told = new Set();
        for (let q = Math.random() < 0.85 ? (Math.random() < 0.4 ? 2 : 1) : 0; q > 0; q--) {
          const i = other();
          let j = other();
          if (j === i) j = (i + 3) % TEAMS.length;
          const [k, text] = wireStory(nm, i, j);
          if (!told.has(text)) add(k, i, text);
          told.add(text);
        }
      }
      if (Math.random() < 0.4) {
        const i = other(), pos = anyOf(['quarterback', 'running back', 'receiver', 'left tackle', 'linebacker', 'cornerback', 'safety', 'pass rusher']), wks = 2 + Math.floor(Math.random() * 4);
        add('inj', i, `The ${nm(i)} lose their starting ${pos}, ${anyOf(PG.NAMES)}, for ${wks} weeks (${anyOf(['knee', 'ankle', 'hamstring', 'shoulder', 'concussion protocol'])}).`);
      }
      if (C.week >= (LG.nfl(C) ? 9 : 5) && C.tdl !== C.season) {  // the trade deadline: after week 9 on the NFL calendar
        C.tdl = C.season;
        for (let k = 0; k < 2; k++) {
          const i = other(), j = (i + 7 + k * 5) % TEAMS.length;
          if (j !== C.team) add('trade', i, `Deadline deal: the ${nm(i)} send a ${anyOf(['third', 'fourth', 'fifth'])}-round pick to the ${nm(j)} for a veteran ${anyOf(['receiver', 'edge rusher', 'cornerback', 'running back', 'guard'])}.`);
        }
      }
      /* the week's honors: each conference's Offensive Player of the Week, and the Players of the Month when one ends */
      if (PG.honors) {
        const HN = PG.honors, hw = C.week - 1 - (C.bye ? 1 : 0), o = honOpt(), said = r => add('award', r.team, r.me ? `You are the ${PG.data.CONF[r.conf]} ${HN.KIND[r.kind]} Player of the ${r.mo ? 'Month' : 'Week'}.` : `${r.name} (${TEAMS[r.team].ab}) is the ${PG.data.CONF[r.conf]} ${HN.KIND[r.kind]} Player of the ${r.mo ? 'Month' : 'Week'}: ${r.line}.`);
        C.recapW = hw;  // the hub shows the week's round-up next time it opens
        for (const r of HN.weekRows(C, hw, o)) if (r && r.kind === 0 && !r.me) said(r);
        const mo = HN.monthEnd(C, hw);
        if (mo >= 0) for (const r of HN.monthRows(C, mo, o)) if (r && r.conf >= 0 && r.kind < 2 && !r.me) said({ ...r, mo: 1 });
      }
      // one stat leader a week, the category turning over
      const cats = [CATS[C.pos][0][0], ...AROUND.map(a => a[0])], label = cats[C.log.length % cats.length], b = board(label), top = b.rows[0];
      if (top) add('lead', top.me ? C.team : Math.max(0, TEAMS.findIndex(t => t.ab === top.ab)), top.me ? `You lead the league in ${label.toLowerCase()}: ${b.show(top.v)}.` : `${top.name} (${top.ab}) leads the league in ${label.toLowerCase()}: ${b.show(top.v)}.`);
    }
    if (fin && C.po) {
      if (C.po.champ != null && C.po.champ !== C.team) add('po', C.po.champ, `The ${nm(C.po.champ)} are league champions.`);
      for (const x of C.po.night || []) if (/^(League MVP|Offensive Player)/.test(x.a)) add('award', x.w.me ? C.team : Math.max(0, TEAMS.findIndex(t => t.ab === x.w.ab)), x.w.me ? `You are the ${x.a}.` : `${x.w.name} (${x.w.ab}) is the ${x.a}.`);
    }
    addNews(out);
  }
  let newsTab = 'all';
  function tabNews() {
    const all = (C.lnews || []).filter(n => n.s === C.season), list = newsTab === 'mine' ? all.filter(n => n.t === C.team) : newsTab === 'league' ? all.filter(n => n.t !== C.team) : all;
    const weeks = [];
    for (const n of list) {
      const w = String(n.w).replace(/^Week (\d+)$/, 'Wk $1');  // a save from before 3.09 filed chapter stories as "Week 1"
      if (!weeks.length || weeks[weeks.length - 1].w !== w) weeks.push({ w, items: [] });
      weeks[weeks.length - 1].items.push(n);
    }
    const row = n => {
      const tm = TEAMS[n.t] || TEAMS[C.team];
      return `<li class="nw k-${n.k}"><i class="tb" style="--c:${tm.c1};color:${PG.inkOn(tm.c1)}">${tm.ab}</i><div><small>${NEWS_KIND[n.k] || ''}</small><p>${esc(n.x)}</p></div></li>`;
    };
    const st = (k, l) => `<button data-nt="${k}" class="${newsTab === k ? 'on' : ''}">${l}</button>`;
    return `<div class="seg stab">${st('all', 'All')}${st('mine', team(C.team).name)}${st('league', 'Around the league')}</div>`
      + (weeks.length ? weeks.map((w, i) => i === 0 ? `<h2 class="fwk">${esc(w.w)}</h2><ul class="nws">${w.items.map(row).join('')}</ul>`
        : `<details class="fwkd"><summary><span>${esc(w.w)}</span><small>${w.items.length} stor${w.items.length === 1 ? 'y' : 'ies'}</small></summary><ul class="nws">${w.items.map(row).join('')}</ul></details>`).join('')
        : '<p class="note">The league’s stories start with your first game.</p>');
  }

  /* ---------- contracts: extensions, incentives, asking for more ----------
     In the last season of a deal, playing well (a B-plus average over the last three games, coach trust 60 or more)
     from week four on, the team offers an extension once: years, pay and a signing bonus in XP. Accept it, turn it
     down, or ask for more once: the better you are playing and the more the coach trusts you, the likelier they move
     (pay +10%, bonus +20%); if they will not, the offer stands as it was. Offers at free agency carry an incentive,
     paid in XP when the season ends if it is met. */
  const INCENT = {
    po: ['Make the playoffs', 1000, () => !!C.madePO],
    pro: ['Earn All-League', 1500, () => (C.po && C.po.awards || []).some(a => /^All-League/.test(a))],
    lead: ['Top three in your main stat', 1200, () => { const L = leaders(); return L.rows.findIndex(r => r.me) < 3 && L.rows.some(r => r.me); }],
  };
  const incOf = i => ['po', 'pro', 'lead'][(i + C.season) % 3];
  function extensionCheck() {
    const d = deal();
    if (C.phase !== 'reg' || d.left !== 1 || C.extS === C.season || C.week < 4 || C.trust < 60) return;
    const last = C.log.slice(-3);
    if (last.length < 3 || last.reduce((t, g) => t + (g.pts || 0), 0) / 3 < 6) return;
    C.extS = C.season;
    const years = clamp((ovr() >= 85 ? 3 : 2) + (C.season % 2), 2, 4), pay = Math.round(Math.max(worth() * 1.06, d.pay * 1.05) * 10) / 10;  // never less than you are paid now
    C.ext = { years, pay, xp: Math.round(pay * years * 70) * 10, asked: false };
  }
  function answerExt(how) {
    const x = C.ext;
    if (!x) return;
    if (how === 'ask' && !x.asked) {
      x.asked = true;
      const last = C.log.slice(-3), form = last.reduce((t, g) => t + (g.pts || 0), 0) / Math.max(1, last.length);
      if (Math.random() < clamp(0.25 + (C.trust - 60) * 0.012 + (form - 6) * 0.08, 0.1, 0.85)) {
        x.pay = Math.round(x.pay * 1.1 * 10) / 10;
        x.xp = Math.round(x.xp * 1.2 / 10) * 10;
        PG.toast('They moved: a better offer');
      } else PG.toast('They held firm');
    } else if (how === 'yes') {
      C.deal = { years: x.years + 1, left: x.years + 1, pay: x.pay, inc: incOf(C.team) };
      C.extDone = 1;
      C.xp += x.xp;
      C.xpTotal += x.xp;
      C.ext = null;
      addToFeed(PG.media.dealPosts({ ext: true, name: C.name, num: C.num, pos: C.pos, team: C.team, years: x.years, money: money(x.pay), fol: social().fol }));
      addNews([{ s: C.season, w: LG.short(C), k: 'deal', t: C.team, x: `${C.name} signs a ${x.years}-year extension with the ${team(C.team).name}: ${money(x.pay)} a season.` }]);
      PG.snd('buy');
      PG.banner('Extension signed', `${x.years} more season${x.years > 1 ? 's' : ''} · +${fmt(x.xp)} XP`, 2400);
    } else if (how === 'no') {
      C.ext = null;
      PG.toast('Extension turned down: you will test free agency');
    }
    persist();
  }

  /* ---------- the week's event ----------
     Most weeks (about two in three) bring one thing to decide before the game: a few quick choices, each with small
     effects on XP, coach trust, hype, followers or chemistry, shown before you pick. Once a week. */
  function weekEvent() {
    if (C.phase === 'done' || C.pre) return null;
    const key = pracKey();
    if (C.evKey === key) return C.ev || null;
    C.evKey = key;
    const so = social(), p = partner(), mate = anyOf(so.mates), last = C.log[C.log.length - 1], rivalNext = C.rival && C.rival.team === nextOpp();
    const pool = [
      p && { id: 'film', who: `${p.first} ${p.last}`, text: `Wants to stay late and watch film together before ${team(nextOpp()).name} week.`, ch: [['Stay for film', { chem: 4, xp: 80 }], ['Head home', {}]] },
      { id: 'hospital', who: 'Team community office', text: 'A children’s hospital visit downtown, the day after practice.', ch: [['Go', { hype: 5, fol: 0.02 }], ['Rest instead', { trust: 1 }]] },
      { id: 'radio', who: `${team(C.team).city} Sports Radio`, text: 'Wants you on the morning show this week.', ch: [['Do the interview', { hype: 4, fol: 0.01 }], ['Pass', {}]] },
      { id: 'party', who: `${mate.first} ${mate.last}`, text: 'Birthday party Saturday night. The whole offense is going.', ch: [['Go', { chem: 3, trust: -3 }], ['Early night', { trust: 1 }]] },
      { id: 'shoot', who: 'Your agent', text: 'A brand photo shoot on your day off pays well.', ch: [['Do the shoot', { xp: 250, trust: -1 }], ['Rest', { trust: 1 }]] },
      C.season > 1 && { id: 'mentor', who: 'A rookie on the team', text: 'Asks if you will help him learn the playbook.', ch: [['Mentor him', { trust: 2, xp: 60 }], ['Too busy', {}]] },
      rivalNext && { id: 'clip', who: C.rival.name, text: 'Posted a clip of your worst play from last season.', ch: [['Fire back', { hype: 6, trust: -2 }], ['Ignore it', { trust: 1 }]] },
      { who: 'Team trainer', text: C.inj ? `Thinks extra treatment could get your ${C.inj.what} right this week.` : 'Offers an extra conditioning session.', ch: [[C.inj ? 'Get treatment' : 'Train', C.inj ? { heal: 1 } : { xp: 150 }], ['Skip it', {}]] },
      { id: 'autographs', who: 'Fan club', text: 'Five hundred fans want autographs after Thursday practice.', ch: [['Sign them all', { fol: 0.03, hype: 2 }], ['Wave and go', {}]] },
      C.trust >= 50 && { who: social().coachName, text: 'Asks for your read on a new play for this week.', ch: [['Give your idea', { trust: 3 }], ['Trust the staff', { trust: 1 }]] },
      deal().left === 1 && { id: 'leak', who: 'Your agent', text: 'Wants to let it leak that other teams are interested.', ch: [['Leak it', { hype: 4, trust: -3 }], ['Keep it quiet', { trust: 1 }]] },
      last && last.us < last.them && { id: 'meeting', who: `${mate.first} ${mate.last}`, text: 'Calls a players-only meeting after the loss and wants you to speak.', ch: [['Speak up', { trust: 2, chem: 2 }], ['Let others talk', {}]] },
      /* twenty more (1.26) */
      { who: 'Position coach', text: 'Offers an extra hour on your footwork before practice.', ch: [['Put in the hour', { xp: 120 }], ['Sleep in', {}]] },
      { who: 'Team chef', text: 'Has a meal plan for you this week. No dessert.', ch: [['Follow it', { xp: 90 }], ['Order pizza', { chem: 1 }]] },
      { who: 'Equipment manager', text: 'New cleats from the sponsor have arrived. They are not broken in.', ch: [['Wear them', { hype: 2 }], ['Keep the old pair', { trust: 1 }]] },
      { who: `${mate.first} ${mate.last}`, text: 'Wants to run extra routes after Wednesday practice.', ch: [['Stay out', { chem: 3, xp: 60 }], ['Hit the showers', {}]] },
      { who: 'A local school', text: 'Asks if you will speak at an assembly on your day off.', ch: [['Speak', { fol: 0.02, hype: 3 }], ['Send a video', { fol: 0.01 }]] },
      { who: 'Your agent', text: 'A late-night talk show wants you on Thursday.', ch: [['Do the show', { hype: 6, fol: 0.02, trust: -2 }], ['Decline', { trust: 1 }]] },
      { who: so.coachName, text: 'Wants volunteers for the scout team this week.', ch: [['Volunteer', { trust: 3 }], ['Stay with your group', {}]] },
      { who: 'Team doctor', text: 'Recommends a day off your feet.', ch: [['Rest', { trust: 1 }], ['Practice anyway', { xp: 100, trust: -1 }]] },
      { who: `${mate.first} ${mate.last}`, text: 'Is having a hard week and asks to talk after practice.', ch: [['Listen', { chem: 4 }], ['Not tonight', {}]] },
      { who: 'A reporter', text: 'Asks for a sit-down feature about your season.', ch: [['Give the interview', { hype: 4, fol: 0.02 }], ['Keep it about the team', { trust: 2 }]] },
      { who: 'Strength coach', text: 'Has a new lifting plan. It is hard.', ch: [['Do the plan', { xp: 160 }], ['Do your usual', {}]] },
      { who: 'Your family', text: 'Is in town and wants dinner the night before the game.', ch: [['Go to dinner', { hype: 2 }], ['Stay at the hotel', { trust: 1 }]] },
      { who: `${mate.first} ${mate.last}`, text: 'Bet the linemen he could out-eat them. Wants you at the table.', ch: [['Join in', { chem: 3 }], ['Pass', {}]] },
      { who: 'Team captain', text: 'Is organizing a players’ film session, no coaches.', ch: [['Attend', { chem: 2, trust: 1 }], ['Skip it', { trust: -1 }]] },
      { who: 'A charity', text: 'Asks you to host its dinner on Friday night.', ch: [['Host', { fol: 0.02, hype: 3, trust: -1 }], ['Send a signed ball', { fol: 0.01 }]] },
      { who: 'Video crew', text: 'Wants to put a microphone on you for Sunday.', ch: [['Wear it', { hype: 5, fol: 0.01 }], ['No thanks', {}]] },
      { who: 'A veteran on the team', text: 'Offers to show you how he studies an opponent.', ch: [['Sit with him', { xp: 110, chem: 1 }], ['Do it your way', {}]] },
      { who: so.coachName, text: 'Asks you to stay after and help a young player with the calls.', ch: [['Help him', { trust: 2, chem: 1 }], ['Go home', {}]] },
      { who: 'Your agent', text: 'A sneaker company wants a quick commercial.', ch: [['Shoot it', { xp: 200, hype: 2, trust: -1 }], ['After the season', { trust: 1 }]] },
      { who: 'Team owner', text: 'Invites you to the suite to meet sponsors before Sunday.', ch: [['Go up', { hype: 3, fol: 0.01 }], ['Stay in your routine', { trust: 1 }]] },
    ].filter(Boolean);
    C.ev = Math.random() < 0.67 && pool.length ? anyOf(pool) : null;
    const ch = C.chap && C.chap.season === C.season ? C.chap : null;
    if (ch && ch.stage === 'mentor' && Math.random() < 0.6) C.ev = { id: 'rookie', who: `${ch.rookie}, rookie quarterback`, text: anyOf(['Wants to sit in on your film study this week.', 'Asks how you read a two-high safety look.',
      'Wants to stay after practice and work on his drop.', 'Asks how you handle a loud stadium.', 'Wants to know how you get ready the night before a game.', 'Asks you to walk him through the red-zone calls.']),
      ch: [['Help him', { xp: 60, trust: 1, men: 1 }], ['Not this week', {}]] };
    persist();
    return C.ev;
  }
  const effTxt = e => [e.xp && `+${fmt(e.xp)} XP`, e.trust && `${e.trust > 0 ? '+' : '−'}${Math.abs(e.trust)} trust`, e.hype && `+${e.hype} hype`, e.fol && `+${Math.round(e.fol * 100)}% followers`, e.chem && `+${e.chem} chemistry`, e.heal && 'heals the injury', e.men && 'a week of mentoring'].filter(Boolean).join(' · ') || 'nothing changes';
  /* an effect on you: XP, coach trust, hype, followers (a share), chemistry with your partner, a healed injury */
  function applyEff(e) {
    const so = social(), p = partner();
    if (e.xp) {
      C.xp += e.xp;
      C.xpTotal += e.xp;
    }
    if (e.trust) C.trust = clamp(C.trust + e.trust, 5, 100);
    if (e.hype) so.hype = clamp(so.hype + e.hype, 0, 100);
    if (e.fol) so.fol = Math.max(100, Math.round(so.fol * (1 + e.fol)));
    if (e.chem && p) p.chem = clamp(p.chem + e.chem, 0, 100);
    if (e.heal) C.inj = null;
    if (e.men && C.chap) C.chap.men = (C.chap.men || 0) + 1;  // a week of mentoring the rookie (the mentor chapter)
  }
  /* the same, in a few words, either way round */
  const effSay = e => [e.xp && `+${fmt(e.xp)} XP`, e.trust && `${e.trust > 0 ? '+' : '\u2212'}${Math.abs(e.trust)} trust`, e.hype && `${e.hype > 0 ? '+' : '\u2212'}${Math.abs(e.hype)} hype`,
    e.fol && `${e.fol > 0 ? '+' : '\u2212'}${short(Math.round(Math.abs(e.fol) * social().fol))} followers`, e.chem && partner() && `+${e.chem} chemistry`, e.men && 'A week of mentoring'].filter(Boolean).join(' \u00b7 ') || 'Nothing changes';

  function answerEvent(i) {
    const ev = C.ev;
    if (!ev || !ev.ch[i]) return;
    const e = ev.ch[i][1];
    applyEff(e);
    C.evPost = i === 0 && ev.id ? ev.id : null;
    if (i === 0 && ['hospital', 'autographs', 'mentor'].includes(ev.id)) C.comm = (C.comm || 0) + 1;  // for Man of the Year  // the first choice is the one the feed hears about (see media.js extras)
    C.ev = null;
    persist();
    PG.snd('tick');
    PG.toast(effTxt(e));
  }

  /* everything waiting on you, in one card at the top of the hub: the week's event, an extension offer, an
     endorsement offer, and the coach's last word (one line) */
  function inboxHtml() {
    const ev = weekEvent(), x = C.ext, o = C.social && C.social.offer, items = [];
    if (x) items.push(`<div class="ib deal"><small>Contract extension · ${team(C.team).name}</small><b>${x.years} more season${x.years > 1 ? 's' : ''} at ${money(x.pay)} · +${fmt(x.xp)} XP</b>
  <div class="ibb"><button class="btn2 on" data-ex="yes">Sign</button>${x.asked ? '' : '<button class="btn2" data-ex="ask">Ask for more</button>'}<button class="btn2" data-ex="no">Not now</button></div></div>`);
    if (ev) items.push(`<div class="ib ev"><small>${esc(ev.who)}</small><p>${esc(ev.text)}</p><div class="ibb">${ev.ch.map(([l, e], i) => `<button class="btn2" data-ev="${i}">${esc(l)}<span>${effTxt(e)}</span></button>`).join('')}</div></div>`);
    if (o) items.push(`<div class="ib"><small>Endorsement offer</small><b>${esc(o.name)} · +${fmt(o.bonus)} XP</b><div class="ibb"><button class="btn2" data-of="y">Sign</button><button class="btn2" data-of="n">Pass</button></div></div>`);
    if (C.coach) items.push(`<div class="ib coachl"><small>Coach</small><p>${esc(C.coach)}</p></div>`);
    return items.length ? `<div class="inbox">${items[0]}${items.length > 1 ? `<details><summary>More from your inbox (${items.length - 1})</summary>${items.slice(1).join('')}</details>` : ''}</div>` : '';
  }

  /* the numbers that matter, as four tiles: XP to spend, the contract, the coach's trust (and the role it buys), chemistry */
  function tilesHtml() {
    const [, role, sh] = roleOf(), d = deal(), p = partner();
    return `<div class="tiles"><div><small>XP</small><b class="xpv" data-cu="xp" data-v="${Math.round(C.xp)}">${fmt(C.xp)}</b><span>to spend</span></div>
  <div><small>Contract</small><b>${d.left > 0 ? money(d.pay) : 'Ending'}</b><span>${d.left > 0 ? `${d.left} yr${d.left > 1 ? 's' : ''} left` : 'expiring'}</span></div>
  <div><small>Trust</small><b data-cu="trust" data-v="${Math.round(C.trust)}">${C.trust}</b><span title="${Math.round(sh * 10)} of 10 snaps">${role}</span><div class="bar"><i data-cb="trust" data-v="${Math.round(C.trust)}" style="width:${C.trust}%"></i></div></div>
  ${p ? `<div><small>Chemistry</small><b data-cu="chem" data-v="${Math.round(p.chem)}">${Math.round(p.chem)}</b><span title="${chemTier(p.chem)}">with ${esc(p.last)}</span><div class="bar"><i data-cb="chem" data-v="${Math.round(p.chem)}" style="width:${Math.round(p.chem)}%"></i></div></div>` : `<div><small>Earned</small><b>${money(C.cash || 0)}</b><span>career</span></div>`}</div>`;
  }

  /* ---------- hub ---------- */
  /* Career chapters (2.18, more in 2.23). A season is lived as one chapter, set when it starts and kept for the year,
     each with its own three goals worth 500 XP apiece (said once, on the hub). In the order they are tried:
       camp       a rookie in his first camp, not the starter: win the job by week 6
       comeback   after a season graded under C (six games or more: a backup's two snaps are no season)
       mentor     from 31, every other year: the team drafts a quarterback, and he teaches him
       veteran    from 31, the other years
       contract   the last year of his deal, as the starter
       backup     not the starter
       franchise  a star in his third season or more with one team
       star       85 OVR or more
       starter    the rest
     The season opens on the chapter's card, and its summary sits under the season's result when it ends. */
  const CHAP_XP = 500, gi = g => GRADES.indexOf(g);
  function chapter() {
    if (!C.chap || C.chap.season !== C.season) {
      const prev = (C.hist || []).find(h => h.season === C.season - 1), G0 = (C.sched && C.sched.length) || 17, a = age(), starter = roleOf()[1] === 'Starter';
      const fell = !!prev && (prev.g || 0) >= 6 && !!prev.grade && gi(prev.grade) < gi('C');
      const stage = C.season === 1 && a < 26 && !starter ? 'camp' : fell ? 'comeback' : a >= 31 ? (a % 2 === 0 ? 'mentor' : 'veteran')
        : deal().left === 1 && starter ? 'contract' : !starter ? 'backup' : ovr() >= 85 && (C.hist || []).filter(h => h.team === C.team).length >= 2 ? 'franchise' : ovr() >= 85 ? 'star' : 'starter';
      C.chap = { season: C.season, stage, rings0: C.rings || 0, done: [], gameGoals: C.season % 2 === 0 };
      if (stage === 'comeback') C.chap.pw = +String(prev.rec || '0').split('-')[0] || 0;  // last year's wins, to beat
      if (stage === 'mentor') C.chap.rookie = `${anyOf(PG.media.FIRST)} ${anyOf(PG.NAMES)}`;
    }
    // k: a season's yards scale with its games and its quarters, as the per-game goals do
    const ch = C.chap, G0 = (C.sched && C.sched.length) || 17, k = G0 * (C.ql || 180) / 120, qb = C.pos === 'QB', st = C.stats, cr = C.career || {};
    const reg = C.log.filter(g => g.w !== undefined), wins = C.log.filter(g => g.res === 'W').length, title = (C.rings || 0) > ch.rings0;
    const td = st.ptd + st.rtd + st.rectd, yds = qb ? st.pyd : st.recyd, cyds = qb ? cr.pyd || 0 : cr.recyd || 0, r = v => Math.round(v / 50) * 50;
    const G = (id, d, v, of) => ({ id, d, v: Math.min(v, of), of });
    if (ch.stage === 'camp' && ch.jobWk == null && C.trust >= 60) ch.jobWk = C.log.length;  // the week the job was won
    const half = Math.ceil(G0 / 2), bGames = reg.filter(g => gi(g.grade) >= gi('B')).length, aGames = reg.filter(g => gi(g.grade) >= gi('A-')).length;
    const po = C.phase !== 'reg' && C.po && C.po.finish !== 'Missed the playoffs' ? 1 : 0, tdT = Math.max(5, Math.round(0.9 * k));
    if (ch.stage === 'firstStarts') {
      const starts = C.log.slice(ch.startAt).filter(g => g.started);
      const grades = Math.min(2, ch.gamesLeft);
      return { stage: ch.stage, list: [
        G('startWin', 'Win a game as the starter', starts.filter(g => g.res === 'W').length, 1),
        G('startGrade', grades === 1 ? 'Grade B or better in a start' : 'Grade B or better in two starts', starts.filter(g => gi(g.grade) >= gi('B')).length, grades),
        G('startGoals', 'Meet two game goals in one start', Math.max(0, ...starts.map(g => g.met || 0)), 2)
      ] };
    }
    const list = {
      camp: [G('job', 'Win the starting job by week 6', ch.jobWk != null && ch.jobWk <= 6 ? 60 : C.log.length > 6 ? 0 : C.trust, 60), G('grade', 'Grade B or better in two games', bGames, 2), G('td', qb ? 'Throw your first touchdown pass' : 'Score your first touchdown', qb ? st.ptd : td, 1)],
      comeback: [G('grade', `Grade B or better in ${half} games`, bGames, half), G('yds', `${qb ? 'Throw' : 'Catch'} for ${fmt(r((qb ? 95 : 40) * k))} yards`, yds, r((qb ? 95 : 40) * k)), G('wins', `Win ${Math.min(G0, (ch.pw || 0) + 1)} game${Math.min(G0, (ch.pw || 0) + 1) > 1 ? 's' : ''}, more than last year`, wins, Math.min(G0, (ch.pw || 0) + 1))],
      contract: [G('yds', `${qb ? 'Throw' : 'Catch'} for ${fmt(r((qb ? 110 : 48) * k))} yards`, yds, r((qb ? 110 : 48) * k)), G('agrade', 'Grade A- or better in four games', aGames, 4), G('po', 'Make the playoffs', po, 1)],
      franchise: [G('wins', `Win ${Math.ceil(G0 * 0.65)} games`, wins, Math.ceil(G0 * 0.65)), G('ptd', `${qb ? 'Throw' : 'Score'} ${tdT} touchdown${qb ? ' passes' : 's'}`, qb ? st.ptd : td, tdT), G('ring', 'Win the title', title ? 1 : 0, 1)],
      mentor: [G('men', `Mentor ${ch.rookie || 'the rookie'} in five weeks`, ch.men || 0, 5), G('lead', `Grade B or better in ${half} games`, bGames, half), G('po', 'Make the playoffs', po, 1)],
      backup: [G('job', 'Win the starting job', C.trust, 60), G('grade', 'Grade B or better in three games', reg.filter(g => gi(g.grade) >= gi('B')).length, 3), G('td', 'Score your first touchdown of the year', td, 1)],
      starter: [G('yds', `${qb ? 'Throw' : 'Catch'} for ${fmt(r((qb ? 95 : 40) * k))} yards`, yds, r((qb ? 95 : 40) * k)), G('wins', `Win ${Math.ceil(G0 * 0.55)} games`, wins, Math.ceil(G0 * 0.55)), G('po', 'Make the playoffs', po, 1)],
      star: [G('yds', `${qb ? 'Throw' : 'Catch'} for ${fmt(r((qb ? 125 : 55) * k))} yards`, yds, r((qb ? 125 : 55) * k)), G('agrade', 'Grade A- or better in five games', reg.filter(g => gi(g.grade) >= gi('A-')).length, 5), G('ring', 'Win the title', title ? 1 : 0, 1)],
      veteran: [G('mile', `Reach ${fmt((Math.floor((cyds - yds) / (qb ? 2000 : 1000)) + 1) * (qb ? 2000 : 1000))} career yards`, cyds, (Math.floor((cyds - yds) / (qb ? 2000 : 1000)) + 1) * (qb ? 2000 : 1000)), G('lead', `Grade B or better in ${Math.ceil(G0 / 2)} games`, reg.filter(g => gi(g.grade) >= gi('B')).length, Math.ceil(G0 / 2)), G('ring', 'One more title', title ? 1 : 0, 1)] }[ch.stage];
    if (ch.gameGoals && ['starter', 'star', 'veteran', 'comeback'].includes(ch.stage)) {
      const games = Math.min(4, Math.ceil(G0 / 4));
      if (ch.stage === 'star' || ch.stage === 'veteran') {
        list[1] = G('roadWins', 'Win two games on the road', reg.filter(g => g.away && g.res === 'W').length, 2);
      } else list[1] = G('weeklyGoals', `Meet two game goals in ${games} games`, reg.filter(g => g.met >= 2).length, games);
    }
    return { stage: ch.stage, list };
  }
  const CHAP_NAME = { firstStarts: 'First Starts', camp: 'Rookie camp battle', comeback: 'The comeback', contract: 'Contract year', franchise: 'The franchise quarterback', mentor: 'The mentor',
    backup: 'Fighting for the job', starter: 'The starter', star: 'A star in this league', veteran: 'The veteran' };
  /* what a chapter is worth past its XP (2.25), said on its card */
  const CHAP_STAKE = { camp: 'Win the job by week 6 and the coach names you the starter.', contract: 'Every goal you meet adds 8% to your next contract.',
    comeback: 'Meet all three for Comeback Player of the Year.', franchise: 'Meet all three and the city names you the face of the franchise.', mentor: 'Five weeks of mentoring and the rookie says so in public.' };
  /* a voice on the chapter through the season (2.25): early, at the turn and late, on track or not. [who, on track, behind] */
  const CHAP_VOICE = {
    camp: [['coach', 'Keep stacking days like that and the job is yours.', 'The job is still open. Show me something.'], ['coach', 'I am leaning your way. Do not give me a reason to change my mind.', 'You had your chance at the job. Keep working.'], ['A veteran on the team', 'You earned this room. Now keep it.', 'Rookie year is long. Stay ready.']],
    comeback: [['Local paper', 'Early signs say the old form is back.', 'Same questions as last year so far.'], ['coach', 'You look like yourself again.', 'I need more from you. You know what you can do.'], ['Local paper', 'One of the stories of the season.', 'Running out of season to change the story.']],
    contract: [['Your agent', 'Phones are already ringing. Keep it going.', 'Teams are watching. Give them a reason.'], ['Your agent', 'Every week like this adds to the number.', 'We need a strong finish before the offers.'], ['Your agent', 'You have set your price. Finish it.', 'The last weeks will decide what you are worth.']],
    franchise: [['Team owner', 'The city is behind you. So am I.', 'We built this around you. We need more.'], ['Local paper', 'Banners are going up downtown with your number on them.', 'Talk radio is asking hard questions about the franchise player.'], ['Team owner', 'Bring it home.', 'There is still time to make this the year.']],
    mentor: [['rookie', 'Thanks for the time this week. It is starting to click.', 'Any chance we could go over the playbook this week?'], ['coach', 'The kid is getting better because of you.', 'The rookie needs your time. So do I.'], ['rookie', 'Whatever happens, I learned it from you.', 'Still hoping we can work together before the year is out.']],
    backup: [['coach', 'Be ready. Your chance is coming.', 'Practice is where backups earn snaps. Earn them.'], ['coach', 'You are making it hard to keep you on the bench.', 'I need to see more in practice.'], ['A veteran on the team', 'Whatever happens, they noticed you this year.', 'Next year is a fresh start.']],
    starter: [['coach', 'Good start. Stay on it.', 'We have time. Clean it up.'], ['coach', 'Halfway, and you are right where I want you.', 'Halfway. We need a run.'], ['Team captain', 'We go as you go. Finish strong.', 'One good week can turn this around.']],
    star: [['Local paper', 'The league is starting to talk about you.', 'Big expectations, slow start.'], ['Local paper', 'MVP talk is getting louder.', 'The bar is high for a player like you.'], ['Team captain', 'Everybody is watching. Show them.', 'Big players have big finishes.']],
    veteran: [['coach', 'Nobody knows this offense better.', 'You have seen slow starts before. Steady.'], ['A young teammate', 'Watching you prepare taught me more than film.', 'We need the old you this week.'], ['Local paper', 'Age is just a number this season.', 'How many more of these does the veteran have?']] };
  function chapVoice(c) {
    if (c.stage === 'firstStarts') {
      const starts = C.log.slice(C.chap.startAt).filter(g => g.started);
      const last = starts[starts.length - 1];
      let line = C.chap.gamesLeft === 1 ? 'One game left. You get the first snap. Give us a game to remember.' : 'You get the first snap this week. The huddle is yours.';
      if (roleOf()[1] !== 'Starter') line = 'You’ll share drives again. Your starts still count. Earn the first snap back.';
      else if (last) line = last.res === 'W' ? 'That was your huddle at the end of a win. What do you want to run first next week?' : gi(last.grade) >= gi('B') ? 'I watched the loss again. You did your job. Keep that tape for next week.' : 'Bring me one snap you want back. We’ll start there at practice.';
      return [social().coachName || 'Your coach', line];
    }
    const n = C.log.filter(g => g.w !== undefined).length, G0 = (C.sched && C.sched.length) || 17;
    if (C.phase !== 'reg' || !n) return null;
    if (C.chap.gameGoals && c.list.some(g => g.id === 'weeklyGoals' || g.id === 'roadWins')) {
      const last = C.log[C.log.length - 1];
      if (last?.away && last.res === 'W' && c.list.some(g => g.id === 'roadWins')) return [social().coachName, 'Hear how quiet it got after the last drive? That’s how you finish a road game.'];
      if (last?.met >= 2 && c.list.some(g => g.id === 'weeklyGoals')) return [social().coachName, 'Remember the goals we circled before kickoff? You hit them. That’s the tape I want the room to see.'];
    }
    const p = n / G0, track = c.list.reduce((t, g) => t + Math.min(1, g.v / g.of), 0) / c.list.length >= Math.min(0.85, p * 0.9), row = CHAP_VOICE[c.stage][p < 0.34 ? 0 : p < 0.67 ? 1 : 2];
    const who = row[0] === 'coach' ? social().coachName || 'Your coach' : row[0] === 'rookie' ? C.chap.rookie || 'The rookie' : row[0];
    return [who, row[track ? 1 : 2]];
  }
  /* ---------- released, and the practice squad (2.27) ----------
     Cut: three teams offer a place on their practice squad (teams that play this week, the ones that need a
     quarterback most first). On it he practices and runs the scout team but does not dress: each week is played
     without him (practice +3 trust, the scout team +3 more). At 40 trust he is promoted to the active roster as the
     backup. The squad deal ends with the season; then it is free agency as for anyone. */
  function showReleased() {
    const from = C.cut.from, wk = C.week, playing = i => C.phase !== 'reg' || (C.sched && C.sched[wk] ? C.sched[wk].some(g => g.includes(i)) : true);
    if (!C.cut.offers) C.cut.offers = TEAMS.map((_, i) => i).filter(i => i !== from && playing(i)).sort((a, b) => C.ovrs[a] - C.ovrs[b]).slice(0, 10).sort(() => Math.random() - 0.5).slice(0, 3);
    persist();
    scr.innerHTML = `<div class="menu solid fill"><h1 class="sm">Released</h1><p class="tag">The ${esc(full(from))} have let you go. Three teams want you on their practice squad.</p>
  <div class="offers">${C.cut.offers.map(i => `<div class="ofr" style="--c:${TEAMS[i].c1}"><div><b>${esc(full(i))}</b><span>Practice squad \u00b7 ${money(0.2)} \u00b7 ${recTxt(i)}</span></div><u>${C.ovrs[i]}</u><div class="ofb"><button class="btn2 on" data-ps="${i}">Sign</button></div></div>`).join('')}</div>
  <p class="note">On a practice squad you practice and run the scout team, but you do not dress. Earn the coach's trust (40) to be promoted.</p></div>`;
    PG.snd('tick');
    scr.querySelectorAll('[data-ps]').forEach(b => b.onclick = () => {
      const i = +b.dataset.ps;
      Object.assign(C, { team: i, trust: 30, lowRun: 0, ps: { weeks: 0, since: C.season }, deal: { years: 1, left: 1, pay: 0.2 }, pend: null, coach: 'You are on our practice squad. Show me in practice and you will not be there long.' });
      C.cut.done = true;
      setRival();
      addNews([{ s: C.season, w: LG.short(C), k: 'you', t: i, x: `The ${TEAMS[i].name} sign ${C.name} to their practice squad.` }]);
      persist();
      showHub('home');
      PG.banner('Practice squad', `${esc(C.name)} joins the ${esc(full(i))}`, 2600);
    });
  }
  /* a week on the practice squad: the team's game is played without him */
  function psWeek() {
    const opp = nextOpp(), o = C.ovrs, pa = 1 / (1 + Math.pow(10, -(o[C.team] - o[opp]) / 10)), win = Math.random() < pa;
    const hi = anyOf([13, 17, 20, 21, 24, 27, 31]), lo = Math.max(0, hi - anyOf([3, 3, 4, 7, 7, 10, 14])), us = win ? hi : lo, them = win ? lo : hi;
    const wk = LG.short(C), away = !LG.home(C), playoff = C.phase !== 'reg', w0 = C.week;
    C.log.push({ wk, opp, us, them, res: us > them ? 'W' : 'L', line: 'Practice squad', grade: '', met: 0, away, w: playoff ? undefined : w0, ps: 1 });
    C.ps.weeks++;
    C.trust = clamp(C.trust + 3, 5, 100);  // a week on the scout team
    C.news = `${C.name} watches from the practice squad as the ${TEAMS[C.team].name} ${us > them ? 'beat' : 'fall to'} the ${TEAMS[opp].name}, ${Math.max(us, them)}\u2013${Math.min(us, them)}`;
    const fin = LG.advance(C, opp, us, them);
    let head = 'Practice squad', say = `${TEAMS[C.team].name} ${us}\u2013${them} ${TEAMS[opp].name}. Scout team all week: trust +3.`;
    if (fin) {
      if (fin === 'Champion') C.rings++;
      C.ps = null;  // the squad deal ends with the season
      closeSeason(fin);
    } else {
      pickGoals();
      if (C.trust >= 40) {
        C.ps = null;
        C.trust = 30;
        C.deal = { years: 1, left: 1, pay: 0.8 };
        head = 'Promoted';
        say = `The ${TEAMS[C.team].name} move you up to the active roster.`;
        addNews([{ s: C.season, w: wk, k: 'you', t: C.team, x: `The ${TEAMS[C.team].name} promote ${C.name} from the practice squad.` }]);
        C.coach = 'You earned it. You are on the roster. Now stay there.';
      }
    }
    newsAfter(wk, fin, !playoff);
    persist();
    showHub('home');
    PG.banner(head, say, 3000);
  }
  /* the line on the chapter's card when the season opens */
  const chapLine = c => ({
    firstStarts: 'You won the job. The first drive is yours.',
    camp: 'Your first camp, and the job belongs to somebody else. Take it from him.',
    comeback: 'Last season got away from you. Everybody is waiting to see what you have left.',
    contract: 'The last year of your deal. Every snap is a negotiation.',
    franchise: 'The city has built this team around you. Bring them a title.',
    mentor: `The team drafted ${C.chap.rookie || 'a quarterback'}. Teach him the job, and keep it while you do.`,
    backup: 'Behind the starter. Be ready when your name is called.',
    starter: 'The offense is yours. Win with it.',
    star: 'The whole league knows your name. Play like it every week.',
    veteran: 'Older than most of the room. Show them how it is done.' })[c.stage];
  /* goals met since the hub was last open: paid and said once */
  /* the week a chapter story belongs to: the last game's, as the game's own stories are filed (3.09: it was "Week 1" beside "Wk 1", two groups for one week) */
  const lastWk = () => (C.log[C.log.length - 1] || {}).wk || LG.short(C);
  function chapterPay() {
    const c = chapter(), got = c.list.filter(g => g.v >= g.of && !C.chap.done.includes(g.id));
    if (!got.length) return;
    for (const g of got) C.chap.done.push(g.id);
    /* what some goals do besides their XP (2.25) */
    const has = id => got.some(g => g.id === id);
    if (c.stage === 'camp' && has('job')) {
      C.trust = clamp(C.trust + 8, 5, 100);
      addNews([{ s: C.season, w: lastWk(), k: 'you', t: C.team, x: `${C.name} wins the camp battle and is named the starter.` }]);
    }
    if (c.stage === 'mentor' && has('men')) {
      const so = social();
      so.hype = clamp(so.hype + 5, 0, 100);
      addNews([{ s: C.season, w: lastWk(), k: 'you', t: C.team, x: `Rookie ${C.chap.rookie} credits ${C.name}: \u201cHe taught me how to be a pro.\u201d` }]);
    }
    C.xp += CHAP_XP * got.length;
    C.xpTotal += CHAP_XP * got.length;
    persist();
    PG.banner(c.stage === 'camp' && has('job') ? 'Named the starter' : 'Chapter goal met', got.map(g => g.d).join(' · ') + ` · +${fmt(CHAP_XP * got.length)} XP${c.stage === 'camp' && has('job') ? ' · +8 trust' : ''}`, 3200);
    PG.snd('fanfare');
  }
  function promoteChapter() {
    const ch = C.chap;
    if (!['camp', 'backup'].includes(ch.stage) || C.ps || roleOf()[1] !== 'Starter' || C.phase === 'done') return;
    const gamesLeft = C.phase === 'reg' ? C.sched.slice(C.week).filter(week => week.some(pair => pair.includes(C.team))).length : 1;
    if (!gamesLeft) return;
    const previous = { stage: ch.stage, goals: chapter().list.filter(g => ch.done.includes(g.id)).map(g => g.d) };
    Object.assign(ch, { previous, stage: 'firstStarts', done: [], startAt: C.log.length, gamesLeft });
    persist();
  }

  function earlierChapter(previous) {
    if (!previous) return '';
    const goals = previous.goals;
    return `<p class="note">Earlier · ${CHAP_NAME[previous.stage]} · ${goals.length}/3 goals · ${fmt(goals.length * CHAP_XP)} XP${goals.length ? `<br>${goals.map(esc).join(' · ')}` : ''}</p>`;
  }

  function recordChapterProgress(game, before) {
    const after = chapter(), advances = [];
    for (const goal of after.list) {
      const old = before.list.find(g => g.id === goal.id);
      if (!old || goal.v <= old.v || C.chap.done.includes(goal.id)) continue;
      advances.push({ label: goal.d, from: old.v, to: goal.v, target: goal.of });
    }
    if (advances.length) game.chapterProgress = { stage: after.stage, advances };
  }

  function chapterProgressHtml(game) {
    const progress = game.chapterProgress;
    if (!progress) return '';
    return `<section class="chap"><small>Chapter progress · ${esc(CHAP_NAME[progress.stage])}</small>
      ${progress.advances.map(g => `<div class="cg${g.to >= g.target ? ' on' : ''}"><span>${esc(g.label)}</span><em>${fmt(g.from)} → ${fmt(g.to)} / ${fmt(g.target)}${g.to >= g.target ? ' · Done' : ''}</em></div>`).join('')}</section>`;
  }

  // Each scene leaves a question open until the player's next game.
  // Replies carry the player's line, the result to look for, and the two possible endings.
  const CHAPTER_SCENES = {
    camp: ['The last folding chair', 'After the camp meeting, the coach pulls a chair beside the projector. “One clip from Sunday goes in your file. What am I looking for?”', [
      ['Grade my whole game.', 'grade', 'He writes your grade on the folder and moves your chair into the front row for film.', 'He leaves the chair by the projector. “Sit with me. Let’s find where that grade got away.”'],
      ['Watch the jobs you gave me.', 'goals', 'He checks two assignments off the sheet. “Now I can give you a longer list.”', 'He circles an unfinished assignment and slides the sheet back. “Start here tomorrow.”']]],
    backup: ['The spare headset', 'While the starters dress, the coordinator hands you the spare headset. “When you get in, what should I be listening for?”', [
      ['Give me two jobs to finish.', 'goals', 'After the game he lets you call out the two assignments yourself. Both get a check.', 'He rewinds the headset recording. “Listen to the call again. What was your job?”'],
      ['Judge the snaps I get.', 'grade', 'He puts your graded snaps first in the next meeting. The starter takes a seat beside you.', 'He keeps the room after you both finish grading. This time the lesson is just for you.']]],
    firstStarts: ['The first call sheet', 'Your first call sheet as a starter is still folded in your locker. The captain asks what would make it worth keeping.', [
      ['A win for this room.', 'win', 'The captain writes the winning score across the fold. “Now you can keep it.”', 'The captain hands it back unmarked. “Keep it anyway. You’ll want to remember this one.”'],
      ['Tape I can stand behind.', 'grade', 'The captain picks a clip from your B-or-better game. “This one. Remember what you saw.”', 'You put the sheet beside the film notes. The captain stays to watch the hard snaps with you.']]],
    starter: ['Monday film', 'The coordinator sets the remote on your desk. “Your meeting next Monday. What tape do you want to bring in?”', [
      ['A game we closed out.', 'win', 'You cue up the win. The room settles before the coordinator has to say a word.', 'You leave the final score up for a moment. “Show us where we could change it,” the coordinator says.'],
      ['Two assignments done right.', 'goals', 'Two checks on the game sheet give you the opening clips for Monday.', 'You open the meeting with an assignment you still owe the room.']]],
    comeback: ['The old cut-up', 'A trainer finds a reel from last season. “Keep it for comparison, or leave it in the drawer?”', [
      ['Compare the grades.', 'grade', 'The new grade earns a B or better. You sit with the trainer and watch the two reels back to back.', 'The trainer pauses both reels at the same spot. “There. That’s where we start working.”'],
      ['Make a new reel with a win.', 'win', 'The trainer labels a fresh reel with the winning score. The old one stays in the drawer.', 'The old reel stays put. You label the new one yourself, even with the win still missing.']]],
    contract: ['Before the phone rings', 'Your agent calls on the way to practice. “When the front office asks about this game, what do you want me to bring them?”', [
      ['Bring them my grade.', 'grade', 'Your agent texts a photo of the B-or-better grade sheet. “Made a copy for the meeting.”', 'Your agent leaves the grade sheet in the folder. “One week. We keep building the case.”'],
      ['Bring them a win.', 'win', 'Your agent sends back just the final score. You know what will open the meeting.', 'The call comes anyway. Your agent wants to hear how you’ll handle the next week.']]],
    franchise: ['The ball in the lobby', 'The equipment manager has an empty stand in the lobby. “What would make Sunday’s ball belong here?”', [
      ['The scoreboard at the end.', 'win', 'On Monday the ball is in the stand, with the winning score on a strip of tape.', 'The stand stays empty. The equipment manager saves a clean strip of tape for next week.'],
      ['Doing the little jobs.', 'goals', 'Your checked game sheet is tucked under the ball. That part was the equipment manager’s idea.', 'You find the ball back in the practice bag. There are still assignments to finish.']]],
    star: ['The interview request', 'A reporter asks for one thing to watch besides the highlights. You have time for a sentence before warmups.', [
      ['Watch the whole game grade.', 'grade', 'The follow-up story leads with your grade. Even the quiet snaps made the piece.', 'The reporter asks about the grade afterward. You pick a snap you would play differently.'],
      ['See who walks away with the win.', 'win', 'The reporter meets you by the winning locker room and lets the noise answer first.', 'The reporter waits by your locker. You answer the same question you set before kickoff.']]],
    veteran: ['The worn notebook', 'A young teammate spots the notebook you have carried for years. “What goes on a page after a game?”', [
      ['The work I promised to do.', 'goals', 'You show the kid two checked assignments. He starts his own page before the bus leaves.', 'You show him the unfinished work first. “That goes in the book too.”'],
      ['A grade I can learn from.', 'grade', 'You mark the grade and one snap worth copying. He asks to borrow the pencil.', 'He sees you write down the grade anyway. You make room for him at film the next day.']]],
    mentor: ['Two seats in the film room', 'The rookie shows up early with a blank notebook. “When we watch Sunday back, where do we start?”', [
      ['Start with the assignments.', 'goals', 'The rookie finds two completed jobs on tape before you point them out.', 'You start with a missed assignment. The rookie sketches the correction in the margin.'],
      ['Start with how the game ended.', 'win', 'You let the rookie run the remote through the win. This time you ask the questions.', 'The rookie reaches to skip the ending. You motion to let it run. “We learn this part too.”']]]
  };

  function storySceneHtml(stage) {
    const pending = C.storyChoice;
    if (C.ps || C.phase === 'done') return '';
    const waiting = pending && pending.season === C.season;
    const key = waiting ? pending.stage : stage, scene = CHAPTER_SCENES[key];
    if (!scene || (!waiting && C.log.some(g => g.story?.stage === key))) return '';
    const answer = waiting && scene[2][pending.reply];
    return `<section class="chap"><small>${esc(CHAP_NAME[key])}</small><b>${esc(scene[0])}</b><p>${esc(scene[1])}</p>
      ${answer ? `<p class="note">You said “${esc(answer[0])}”</p>` : `<div class="row2">${scene[2].map(([label], i) => `<button class="btn2" data-story="${i}">${esc(label)}</button>`).join('')}</div>`}</section>`;
  }

  function settleStory(game) {
    const choice = C.storyChoice;
    if (!choice || choice.season !== C.season) return;
    const reply = CHAPTER_SCENES[choice.stage]?.[2][choice.reply];
    if (reply) {
      const outcomes = { win: game.res === 'W', grade: gi(game.grade) >= gi('B'), goals: game.met >= 2 };
      game.story = { stage: choice.stage, reply: choice.reply, met: outcomes[reply[1]] };
    }
    delete C.storyChoice;
  }

  function storyResultHtml(game) {
    const beat = game.story, scene = beat && CHAPTER_SCENES[beat.stage], reply = scene?.[2][beat.reply];
    return reply ? `<section class="chap"><small>${esc(CHAP_NAME[beat.stage])}</small><b>${esc(scene[0])}</b><p class="note">You said “${esc(reply[0])}”</p><p>${esc(reply[beat.met ? 2 : 3])}</p></section>` : '';
  }

  const FOCUS_XP = 250;
  const midAssignments = { grade: 'Earn a B or better', goals: 'Meet two weekly game goals' };

  function remainingMatchups() {
    const remaining = [];
    C.sched.slice(C.week).forEach((round, offset) => {
      const pair = round.find(p => p.includes(C.team));
      if (pair) remaining.push({ week: C.week + offset + 1, home: pair[0] === C.team, opp: pair.find(t => t !== C.team) });
    });
    return remaining;
  }

  function midseasonHtml() {
    const regular = C.phase === 'reg', f = C.midFocus;
    if (regular && C.week < Math.ceil(C.sched.length / 2) || !regular && !f) return '';
    let briefing = '', choices = '';
    if (regular) {
      const remaining = remainingMatchups();
      const seeds = LG.nfl(C) ? LG.race(C).filter(row => row.seed).map(row => row.t)
        : LG.full(C) ? LG.confSeeds(C, team(C.team).conf) : LG.seeds(C).slice(0, 4);
      const seed = seeds.indexOf(C.team) + 1;
      const grades = C.log.filter(g => g.grade && !g.ps).slice(-3).map(g => esc(g.grade));
      const rivals = remaining.filter(g => LG.full(C) && LG.divOf(g.opp) === LG.divOf(C.team));
      briefing = `<p>${esc(team(C.team).ab)} · ${recTxt(C.team)} · ${seed ? 'Currently seeded #' + seed : 'Outside the playoff field'}</p>
        ${grades.length ? `<p>Recent grades, oldest first · ${grades.join(' → ')}</p>` : ''}
        ${rivals.length ? `<p>Division games ahead · ${rivals.map(g => 'W' + g.week + (g.home ? ' vs ' : ' at ') + esc(team(g.opp).ab)).join(' · ')}</p>` : ''}`;
      if (!f && !C.ps && remaining.length) {
        const span = Math.min(3, remaining.length), need = Math.min(2, span);
        choices = `<p class="cvo"><b>Position coach</b> “Pick one thing I can look for on film. Give me ${need === 1 ? 'one game' : 'two games'} like that before we meet again.”</p>
          <p class="note">Hit your target in ${need} of your next ${span} regular-season appearance${span === 1 ? '' : 's'} for ${FOCUS_XP} XP.</p>
          <div class="row2">${Object.entries(midAssignments).map(([key,label]) => `<button class="btn2" data-mid-focus="${key}">${label}</button>`).join('')}</div>`;
      }
    }
    const report = f ? `<p><b>${midAssignments[f.key]}</b> · ${f.hits}/${f.need} qualifying games</p><p class="note">${f.hits >= f.need ? 'Coach signed off · +' + FOCUS_XP + ' XP earned' : !regular || f.used >= f.span ? 'Assignment closed · target missed' : `${f.span - f.used} regular-season appearance${f.span - f.used === 1 ? '' : 's'} left`}</p>` : '';
    return `<div class="chap"><small>Midseason review</small><b>Second-half game plan</b>${briefing}${choices}${report}</div>`;
  }

  function chapterHtml() {
    const c = chapter();
    if (C.phase === 'done') {
      const met = c.list.filter(g => g.v >= g.of).length;
      return `<div class="chap end"><small>Season ${C.season} chapter \u00b7 how it went</small><b>${CHAP_NAME[c.stage]}</b>${earlierChapter(C.chap.previous)}${c.list.map(g => `<div class="cg${g.v >= g.of ? ' on' : ' miss'}"><span>${esc(g.d)}</span><em>${g.v >= g.of ? 'Done' : 'Missed'}</em></div>`).join('')}<p class="chv">${['A chapter to forget.', 'One of three. Something to build on.', 'Two of three. A good year.', 'All three. A chapter for the book.'][met]}${met ? ` <b>+${fmt(met * CHAP_XP)} XP</b>` : ''}${c.stage === 'contract' && met ? ` Your next offers: <b>+${met * 8}%</b>` : ''}${c.stage === 'comeback' && met === 3 ? ' <b>Comeback Player of the Year</b>' : ''}${c.stage === 'franchise' && met === 3 ? ' <b>Face of the franchise</b>' : ''}</p></div>`;
    }
    const met = c.list.filter(g => g.v >= g.of).length, vo = chapVoice(c);
    return `<div class="chap"><small>Season ${C.season} chapter</small><b>${CHAP_NAME[c.stage]}<span class="cdots" aria-label="${met} of 3 met">${c.list.map(g => `<i class="${g.v >= g.of ? 'on' : ''}"></i>`).join('')}</span></b>${vo ? `<p class="cvo"><b>${esc(vo[0])}</b> \u201c${esc(vo[1])}\u201d</p>` : ''}${c.list.map(g => `<div class="cg${g.v >= g.of ? ' on' : ''}"><span>${esc(g.d)}</span><em>${g.v >= g.of ? 'Done' : `${fmt(Math.round(g.v))} / ${fmt(g.of)}`}</em><i><u style="width:${Math.round(g.v / g.of * 100)}%"></u></i></div>`).join('')}<p class="note">${CHAP_XP} XP for each.${CHAP_STAKE[c.stage] ? ' ' + CHAP_STAKE[c.stage] : ''}</p>${earlierChapter(C.chap.previous)}</div>`;
  }

  function nextCareerTarget() {
    const next = ROLES[ROLES.indexOf(roleOf()) - 1];
    if (next) return `Coach trust ${C.trust}/${next[0]} · ${next[0] - C.trust} to ${next[1]} (${Math.round(next[2] * 100)}% of drives). Strong game grades earn trust.`;
    const { stage, list } = chapter();
    const goal = list.find(g => g.v < g.of && !(C.chap.done || []).includes(g.id) && !(stage === 'camp' && g.id === 'job' && C.log.length > 6));
    return goal ? `Next goal · ${esc(goal.d)} (${fmt(Math.round(goal.v))}/${fmt(goal.of)})` : '';
  }

  function nextCard() {
    const t = C.team;
    if (C.phase === 'done') {
      const po = C.po;
      const ch = po.finish === 'Champion';
      return `<div class="nx${ch?' champ':''}"${ch?` style="--c:${team(t).c1}"`:''}><small>Season ${C.season} complete</small><h4>${ch?`${TROPHY_ICON}League champions`:po.finish}</h4>
  ${ch?`<p class="chn">${C.rings>1?`Title number ${C.rings}`:'Your first title'}${po.fmvp?` · Championship Game MVP: ${po.fmvp.me?'you':`#${po.fmvp.num} ${esc(po.fmvp.name)}`}`:''}</p>`:po.fmvp?`<p class="chn">Championship Game MVP: #${po.fmvp.num} ${esc(po.fmvp.name)} (${esc(po.fmvp.ab)})</p>`:''}
  ${po.night ? '<button class="btn2" id="an" style="margin:0 0 8px">Awards night</button>' : ''}${po.star && !po.star.done ? '<button class="go" id="asg" style="margin:0 0 8px">All-Star Game \u00b7 you are invited</button>' : ''}<div class="sdn"><span><b>${recTxt(t)}</b>${team(t).ab} record</span><span><b>${team(po.champ).ab}</b>${po.champ===t?'Champions':'Champion'}</span>${po.bonus?`<span><b>+${fmt(po.bonus)}</b>Bonus XP</span>`:''}</div>
  ${po.awards&&po.awards.length?`<div class="pcc" style="margin:0 0 8px">${po.awards.map(a=>`<span>${esc(a)}</span>`).join('')}</div>`:''}${po.incent?`<p class="chn">Contract incentive met · ${esc(po.incent)}</p>`:''}<p>${po.rival?`${esc(po.rival)}<br>`:''}Your season: ${line(C.stats)}.</p>
  ${deal().left>0?`<button class="go sm" id="nxs">Start season ${C.season+1}</button><p class="note" style="margin:8px 0 0">Under contract for ${deal().left} more season${deal().left>1?'s':''} at ${money(deal().pay)}.</p>`
    :`<p class="note" style="margin:0 0 8px">Your contract is up.</p><button class="go sm" id="fa">See the offers</button>`}</div>`;
    }
    const o = nextOpp(), lab = LG.label(C), pt = LG.prime(C), target = C.ps ? '' : nextCareerTarget();
    return `<div class="nx${pt?' prime':''}"><small>${lab} · ${gameDate(LG.weekNo(C))}${gameEnv().holiday?` · ${gameEnv().holiday.name.replace(/ (Day|weekend)$/,'')}`:''}${pt?' · Primetime':''}${C.rival&&C.rival.team===o?' · rival game':''}</small>${matchupHtml(o)}<h4>${LG.home(C)?'vs':'at'} ${full(o)}</h4>
  ${target ? `<p class="note">${target}</p>` : ''}
  ${C.ps?`<p class="note" style="margin:0 0 8px">Practice squad \u00b7 trust ${C.trust} of 40 to be promoted. You do not dress on game day.</p>${C.prac!==pracKey()?'<div class="row2 pg2"><button class="btn2" id="prac">Practice \u00b7 +3 trust</button><button class="go sm" id="psim">Sim the week</button></div>':'<button class="go sm" id="psim">Sim the week</button>'}`
  :C.prac!==pracKey()?'<div class="row2 pg2"><button class="btn2" id="prac">Practice · +3 trust and XP</button><button class="go sm" id="play">'+(liveNow()?'Continue game':'Play game')+'</button></div>':'<button class="go sm" id="play">'+(liveNow()?'Continue game':'Play game')+'</button><p class="note" style="margin:8px 0 0">Practice is done for this week.</p>'}
  <p>${pt?'Under the lights, the whole league watching: XP +25%.<br>':''}${forecast()}${oppInj(o)?`<br>${esc(oppInj(o).txt)}.`:''}${C.inj?`<br>You are questionable with ${C.inj.what}: ${attrName(C.inj.key)} −${C.inj.n} this week.`:''}${C.rival&&C.rival.team===o?`<br>${esc(C.rival.name)} is their ${POS[C.pos].label.toLowerCase()}. Beat them for +300 XP.<br><span class="riv">\u201c${esc(rivalSays())}\u201d</span>`:''}</p>
  ${C.social&&C.social.callout&&C.social.callout.team===o?calloutHtml():''}
  ${C.rival&&C.rival.team===o&&C.phase!=='done'&&!(C.social&&C.social.mday===pracKey())?`<button class="btn2" id="mday" style="margin:0 0 8px">Media day \u00b7 one question about ${esc(C.rival.name)}</button>`:''}
  <ul>${goals().map(g=>`<li>${g.d} <b>+${GOAL_XP} XP</b></li>`).join('')}</ul>
</div>
`;
  }

  const pracKey = () => C.season + '-' + C.week + '-' + C.phase;

  /* the matchup at a glance: the two teams' badges in their colors with record and rating under each, home side on
     the right as on a scoreboard, and "vs" or "at" between them */
  function matchupHtml(o) {
    const home = LG.home(C), side = i => {
      const tm = team(i);
      const hu = PG.r3d && PG.r3d.helmetIcon ? PG.r3d.helmetIcon(tm) : '';  // 3.63: the helmet, its letters under it
      return `<div class="mt${i === C.team ? ' me' : ''}">${hu ? `<i class="hm"><img src="${hu}" alt=""></i><em class="hab">${esc(tm.ab)}</em>` : `<i style="--c:${tm.c1};color:${PG.inkOn(tm.c1)}">${esc(tm.ab)}</i>`}<b>${recTxt(i)}</b><small>${C.ovrs[i]} OVR</small></div>`;
    };
    return `<div class="mu">${side(home ? o : C.team)}<div class="mv">at</div>${side(home ? C.team : o)}</div>`;
  }

  /* the season so far as a strip of chips, one a game: won, lost or tied, and the game still to come outlined. Tap
     one for its score. */
  let schedPick = -1;
  function schedHtml() {
    const reg = C.sched || [];
    if (!C.log.length && !reg.length) return '';
    const cur = C.log.filter(g => g.season === undefined || g.season === C.season), list = cur.length || reg.length ? cur : C.log, pick = schedPick >= 0 && schedPick < list.length ? schedPick : list.length - 1, g = list[pick];
    const cls = x => x.us > x.them ? 'w' : x.us < x.them ? 'l' : 't';
    const done = (x, i) => `<button data-sg="${i}" class="${cls(x)}${i === pick ? ' on' : ''}" aria-label="${x.wk}: ${x.res} ${x.us} to ${x.them}"><b>${x.us > x.them ? 'W' : x.us < x.them ? 'L' : 'T'}</b><small>${team(x.opp).ab}</small></button>`;
    /* the whole regular season, a cell a week: the games played (tap one for its line), the bye, and the opponents
       still to come; playoff games follow */
    const cells = [], now = C.phase === 'reg' ? C.week : reg.length;
    let at = 0;
    reg.forEach((wk, w) => {
      const m = wk.find(p => p.includes(C.team));
      if (!m) cells.push(`<span class="bye"><b>Bye</b><small>Wk ${w + 1}</small></span>`);
      else if (w < now && at < list.length) cells.push(done(list[at], at++));
      else if (w >= now) cells.push(`<span class="${w === now ? 'nxt' : 'up'}"><b>${m[0] === C.team ? 'vs' : 'at'}</b><small>${team(m[0] === C.team ? m[1] : m[0]).ab}</small></span>`);
    });
    while (at < list.length) cells.push(done(list[at], at++));
    if (!reg.length && C.phase !== 'done') cells.push('<span class="nxt"><b>·</b><small>next</small></span>');
    return `<h2>Schedule</h2><div class="schd">${cells.join('')}</div>
  ${g ? `<div class="glog one"><div><i class="gb ${cls(g)}">${g.grade || '–'}</i><div><b>${g.wk} ${g.away ? 'at' : 'vs'} ${team(g.opp).name} · ${g.res} ${g.us}–${g.them}</b><small>${g.line || ''}</small></div></div></div>${chapterProgressHtml(g)}${storyResultHtml(g)}` : '<p class="note">Tap a game you have played for your line in it.</p>'}`;
  }

  /* this week's game: the home city's weather, the same every time it is asked (so the forecast on the hub is what you
     get), and a primetime game at night */
  function gameEnv() {
    const env = PG.envFor(C.season, LG.weekNo(C), LG.late(C), LG.home(C) ? C.team : nextOpp());  // the home city's weather
    if (LG.prime(C)) env.time = 'night';
    const hol = C.phase === 'reg' && PG.holiday ? PG.holiday(2026 + (C.season || 1) - 1, LG.weekNo(C)) : null;
    if (hol) {
      env.holiday = { k: hol.k, name: hol.name };
      if (hol.k === 'thanks' && !env.roof && !LG.prime(C)) env.time = 'day';  // the holiday's games are played in the afternoon (and one at night: primetime)
    }
    return env;
  }
  const forecast = () => {
    const e = gameEnv();
    return e.roof ? 'Indoors, under the roof' : `${{ day: 'Afternoon', dusk: 'Dusk', night: 'Night' }[e.time] || 'Night'} game · ${{ rain: 'rain in the forecast', snow: 'snow in the forecast' }[e.weather] || 'clear skies'}`;
  };

  /* ---------- the media (words in media.js) ----------
     C.social: followers, hype (0 to 100), the feed (newest first, the last 40 posts), your quotes, an open callout of
     the next opponent, and how many callouts you have backed up or eaten. Made on first use, so older careers get it. */
  const CALL_XP = { trash: 250, guarantee: 400 };

  function social() {
    if (!C.social) C.social = { fol: Math.round(1500 + Math.max(0, ovr() - 60) * 220), hype: 10, feed: [], quotes: [], callout: null, backed: 0, ate: 0,
      coachName: 'Coach ' + PG.NAMES[Math.floor(Math.random() * PG.NAMES.length)] };
    const so = C.social, mine = PG.media.lastOf(C.name);
    if (C.rival && C.rival.name === mine) {
      // a rival sharing your surname (careers begun before this check) takes another
      const names = PG.NAMES.filter(n => n !== mine && !(so.mates || []).some(m => m.last === n));
      C.rival.name = names[Math.floor(Math.random() * names.length)];
    }
    if (!so.mates || so.matesTeam !== C.team) {
      /* the teammates who post: the same men all career on one team (new ones after a trade), none sharing your
         surname or the coach's */
      const taken = new Set([mine, so.coachName.replace('Coach ', ''), C.rival ? C.rival.name : '']), pick = a => a[Math.floor(Math.random() * a.length)];
      const name = () => {
        let l = pick(PG.NAMES), k = 0;
        while (taken.has(l) && k++ < 50) l = pick(PG.NAMES);
        taken.add(l);
        return l;
      };
      const roles = C.pos === 'QB' ? ['WR', 'TE', 'RB', 'LT', 'C'] : ['QB', 'WR', 'RB', 'LT', 'C'];
      /* since the rosters (2026-11-17) they are the team's own starters at those spots (roster.js); a made-up man only
         where a starter would share a name you or your coach already have */
      so.mates = roles.map(role => {
        const r = PG.roster && PG.roster.starter(C.team, fieldRole(role));
        if (r && !taken.has(r.last)) {
          taken.add(r.last);
          return { role, first: r.first, last: r.last, num: r.num };
        }
        return { role, first: pick(PG.media.FIRST), last: name(), num: { QB: 7, WR: 81, TE: 88, RB: 23, LT: 71, C: 62 }[role] + Math.floor(Math.random() * 5) };
      });
      so.matesTeam = C.team;
    }
    return so;
  }

  /* ---------- chemistry ----------
     With the teammate you work with most: a quarterback and his top receiver, a receiver and his quarterback (the same
     man as in your feed). 0 to 100, 50 when you meet; it grows with completions, yards and touchdowns between you,
     and falls with interceptions and drops. In a game it tilts the quarterback's read toward a receiver he trusts and
     makes the ball between the two of you a little easier to catch (game.js chemOf). New teammates after a trade. */
  const CHEM_ROLE = { QB: 'WR', WR: 'QB' };
  const SNAP_PTS = [['A+', 4.3], ['A', 4], ['A-', 3.7], ['B+', 3.3], ['B', 3], ['B-', 2.7], ['C+', 2.3], ['C', 2], ['C-', 1.7], ['D', 1], ['F', 0]];
  const snapAvg = g => { const v = g.sum / g.n; return SNAP_PTS.reduce((b, e) => (Math.abs(e[1] - v) < Math.abs(b[1] - v) ? e : b))[0]; };
  const fieldRole = r => r === 'WR' ? (C.pos === 'QB' ? 'X' : 'Z') : r;  // where each feed teammate lines up
  function partner() {
    const so = social(), m = so.mates.find(x => x.role === CHEM_ROLE[C.pos]);
    if (m && m.chem === undefined) m.chem = 50;
    return m || null;
  }
  const chemTier = v => v >= 80 ? 'Elite' : v >= 62 ? 'In sync' : v >= 40 ? 'Building' : 'Off';
  function gameMates() {
    const so = social(), p = partner();
    return { mates: so.mates.map(m => ({ role: fieldRole(m.role), name: m.last, first: m.first, num: m.num })), mate: p ? { role: fieldRole(p.role), v: p.chem, name: p.last } : null };
  }
  const short = n => PG.media.short(n), signed = n => (n >= 0 ? '+' : '\u2212') + Math.abs(n);

  /* the week's posts go on top of the feed, under a heading for the week */
  function pushFeed(head, posts) {
    const so = social(), weeks = [];
    so.hist = (so.hist || []).concat(so.fol).slice(-12);  // followers week by week, for the line on the Social tab
    for (const p of so.feed) {
      if (p.kind === 'wk') weeks.push([p]);
      else if (weeks.length) weeks[weeks.length - 1].push(p);
    }
    so.feed = [{ kind: 'wk', text: head }, ...posts.slice(0, 18)].concat(...weeks.slice(0, 2));  // this week (its eighteen loudest) and the two before it
  }

  function feedHtml(list) {
    return `<div class="feedl">${list.map(p => p.kind === 'wk' ? `<h2 class="fwk">${esc(p.text)}</h2>` : PG.media.postHtml(p)).join('')}</div>`;
  }

  function socHead(dFol) {
    const so = social();
    return `<div class="soch"><div><small>Followers</small><h3 data-cu="fol" data-v="${Math.round(so.fol)}" data-fmt="short">${short(so.fol)}</h3>${dFol ? `<span class="${dFol > 0 ? 'up' : 'dn'}">${dFol > 0 ? '+' : '\u2212'}${short(Math.abs(dFol))} this week</span>` : ''}</div>
  <div class="hype"><span>Hype</span><b data-cu="hype" data-v="${so.hype}">${so.hype}</b><div class="bar"><i data-cb="hype" data-v="${so.hype}" style="width:${so.hype}%"></i></div></div></div>`;
  }

  function calloutHtml() {
    const so = social(), c = so.callout;
    if (!c) return '';
    return `<p class="callout"><small>${c.kind === 'guarantee' ? 'Your guarantee' : 'Your callout'} \u00b7 ${esc(TEAMS[c.team].name)}</small>\u201c${esc(c.quote)}\u201d<br>${c.kind === 'guarantee' ? 'Win that game' : 'Win and play well (a B or better)'}: +${CALL_XP[c.kind]} XP. Lose and it costs you coach trust and hype.</p>`;
  }

  /* The Social tab, laid out like a profile: who you are and your numbers at the top, anything waiting on you (a
     callout to back up, an offer to answer) under that, then three small tabs. Mentions shows this week open and the
     earlier weeks folded. */
  let socTab = 'feed', socAll = false;

  /* followers over the last weeks, as a line: drawn once there are two weeks to join */
  function folTrend(so) {
    const h = (so.hist || []).concat(so.fol);
    if (h.length < 3) return '';
    const lo = Math.min(...h), hi = Math.max(...h), W = 300, H = 40, pt = (v, i) => `${(i / (h.length - 1) * W).toFixed(1)},${(H - 4 - (hi > lo ? (v - lo) / (hi - lo) : 0.5) * (H - 8)).toFixed(1)}`;
    return `<div class="ftr"><small>${h.length - 1} weeks</small><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Followers from ${short(h[0])} to ${short(h[h.length - 1])}"><polyline points="${h.map(pt).join(' ')}"/></svg><span>${short(h[0])}</span><span>${short(h[h.length - 1])}</span></div>`;
  }

  /* small pictures for the hub's four tabs (drawn in the text color) */
  const TAB_ICON = {
    home: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2l6 5.2h-1.7V14H9.6v-4H6.400v4H3.700V7.200H2z"/></svg>',
    up: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5l4.5 5h-3v6h-3v-6h-3z"/></svg>',
    season: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h8v3.2a4 4 0 01-3.2 3.9V11H11v2H5v-2h2.2V9.6A4 4 0 014 5.7zM2 3.5h1.5v2.7A2.2 2.2 0 012 4.3zm12 0v.8a2.2 2.2 0 01-1.5 1.9V3.5z"/></svg>',
    stats: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5v-5h2.6v5zm4.2 0v-11h2.6v11zm4.2 0v-7.5h2.6v7.5z"/></svg>',
    social: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3h11v7.5H8.4L5 13.5v-3H2.5z"/></svg>',
    news: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3h9.5v9.5a1 1 0 001 1H3a1 1 0 01-1-1zm10.5 3H14v6.5a1 1 0 01-2 0zM3.6 4.8v2.6h3.3V4.8zm4.6 0v.9h2.1v-.9zm0 1.7v.9h2.1v-.9zM3.6 8.9v.9h6.7v-.9zm0 1.8v.9h6.7v-.9z"/></svg>',
  };

  /* ---------- your look ----------
     What the player wears over the team's kit, and his skin tone. Each row is one piece; 'kit' leaves it as the team
     wears it. Kept in C.look, drawn by render3d.js (lookColors) on the field and on the card at the top of the hub. */
  const SKINS = ['#f1d1b5', '#e0b48f', '#c68e63', '#a26a42', '#7a4a2a', '#4f2f1c'];  // the renderer's SKIN (3.36: Pocket Basketball's six)
  const LOOKS = [
    ['glove', 'Gloves', [['kit', 'Kit'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second'], ['red', 'Red'], ['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['pink', 'Pink'], ['purple', 'Purple'], ['bare', 'None']]],
    ['shoe', 'Cleats', [['kit', 'Kit'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second'], ['red', 'Red'], ['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['pink', 'Pink'], ['purple', 'Purple']]],
    ['sock', 'Socks', [['kit', 'Kit'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second']]],
    ['visor', 'Visor', [['kit', 'Dark'], ['clear', 'Clear'], ['silver', 'Mirror'], ['team', 'Team'], ['red', 'Red'], ['blue', 'Blue'], ['orange', 'Orange'], ['purple', 'Purple']]],
    ['mask', 'Facemask', [['kit', 'Grey'], ['black', 'Black'], ['white', 'White'], ['team', 'Team'], ['team2', 'Second']]],
    ['trim', 'Arm bands', [['kit', 'Kit'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['none', 'None']]],
    ['arm', 'Sleeves', [['kit', 'None'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second']]],
    ['towel', 'Towel', [['kit', 'None'], ['white', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second'], ['red', 'Red'], ['blue', 'Blue'], ['pink', 'Pink']]],
    ['eye', 'Eye black', [['kit', 'None'], ['stripe', 'Stripe'], ['wide', 'Bold']]],
    ['band', 'Play-call wristband', [['kit', 'White'], ['black', 'Black'], ['team', 'Team'], ['team2', 'Second'], ['red', 'Red'], ['blue', 'Blue'], ['green', 'Green'], ['orange', 'Orange'], ['purple', 'Purple']]],
  ];
  /* his frame and his motion (2.22): height and build are drawn on the field and on his card; the throwing motion is
     how his arm comes through (a quick release lets the ball go sooner in the motion, over the top winds up longer and
     higher). Drawing only: none of them changes a play. [key, label, options, the default] */
  const BODY = [
    ['ht', 'Height', [72, 73, 74, 75, 76, 77, 78].map(n => [n, `${Math.floor(n / 12)}\u2032${n % 12}\u2033`]), 75],
    ['bd', 'Build', [['lean', 'Lean'], ['std', 'Standard'], ['thick', 'Strong']], 'std'],
    ['thr', 'Throwing motion', [['std', 'Standard'], ['quick', 'Quick release'], ['over', 'Over the top']], 'std'],
  ];
  const bodyOf = k => {
    const d = BODY.find(b => b[0] === k);
    return C.look && C.look[k] != null ? C.look[k] : d[3];
  };
  /* height and weight as a roster lists them: 6'3" 215 */
  const htWt = () => {
    const h = +bodyOf('ht'), b = bodyOf('bd');
    return `${Math.floor(h / 12)}\u2032${h % 12}\u2033 ${215 + (h - 75) * 7 + (b === 'lean' ? -15 : b === 'thick' ? 18 : 0)}`;
  };
  /* height: a step shorter or taller, the roster line between */
  const htStep = () => {
    const h = +bodyOf('ht');
    return `<div class="seg stp" data-lk="ht"><button data-v="${Math.max(72, h - 1)}" aria-label="Shorter (6 foot 0 is the shortest)">\u2212</button><span>${htWt()} lb</span><button data-v="${Math.min(78, h + 1)}" aria-label="Taller (6 foot 6 is the tallest)">+</button></div>`;
  };
  const NICK_OK = /[^A-Za-z0-9 .'\-]/g;
  const lookOf = k => (C.look && C.look[k]) || 'kit';
  const lookSum = () => {
    const bits = (C.nick ? [`\u201c${C.nick}\u201d`] : []).concat(BODY.filter(([k, , , d]) => bodyOf(k) !== d).map(([k, , o]) => o.find(x => x[0] === bodyOf(k))[1].toLowerCase()), LOOKS.filter(([k]) => lookOf(k) !== 'kit').map(([k, l, o]) => `${l.toLowerCase()} ${(o.find(x => x[0] === lookOf(k)) || ['', ''])[1].toLowerCase()}`));
    return bits.length ? bits.slice(0, 3).join(' · ') + (bits.length > 3 ? ` · +${bits.length - 3}` : '') : 'Team kit';
  };
  const lookHtml = () => `<h2>Nickname</h2><div class="nkr"><input id="nick" maxlength="14" autocomplete="off" placeholder="None" value="${esc(C.nick || '')}" aria-label="Nickname"><button class="btn2" id="nkgo">Save</button></div>
  <p class="note">The booth\u2019s captions and the feed call you by it now and then.</p>`
    + BODY.map(([k, l, o]) => `<h2>${l}</h2>${k === 'ht' ? htStep() : `<div class="seg wrap" data-lk="${k}">${o.map(([v, n]) => `<button data-v="${v}" class="${bodyOf(k) === v ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>`}`).join('')
    + `<h2>Skin tone</h2><div class="seg wrap" data-lk="skin">${SKINS.map((c, i) => `<button data-v="${i}" class="${C.look && C.look.skin === i ? 'on' : ''}" aria-label="Skin tone ${i + 1}"><i class="dot" style="--c:${c}"></i>${i + 1}</button>`).join('')}</div>`
    + LOOKS.map(([k, l, o]) => `<h2>${l}</h2><div class="seg wrap" data-lk="${k}">${o.map(([v, n]) => `<button data-v="${v}" class="${lookOf(k) === v ? 'on' : ''}">${n}</button>`).join('')}</div>`).join('')
    + '<p class="note">Your own gear over the team\u2019s kit. It shows on the field and on your card.</p>';

  /* ---------- posting, and messages ----------
     Once a week you may post: thanks to the fans (followers), talking up the next game (hype), or a word for a
     teammate (a little coach trust). The post goes in your mentions with two replies under it. And each week brings
     three direct messages about your last game: from home, from your agent, from a teammate. Flavor, except the post. */
  const anyOf = a => a[Math.floor(Math.random() * a.length)];

  /* follower counts worth a post of your own */
  /* a season milestone crossed in this game: the biggest one, for the stat accounts (C.stats already has the game in it) */
  const STAT_MILES = { QB: [['pyd', 'passing yards', [1000, 2000, 3000, 4000, 5000]], ['ptd', 'touchdown passes', [10, 20, 30, 40, 50]]], WR: [['recyd', 'receiving yards', [500, 1000, 1500, 2000]], ['rectd', 'receiving touchdowns', [5, 10, 15, 20]]],
    RB: [['ryd', 'rushing yards', [500, 1000, 1500, 2000]], ['rtd', 'rushing touchdowns', [5, 10, 15, 20]]], LB: [['tkl', 'tackles', [50, 100, 150]], ['sack', 'sacks', [5, 10, 15]], ['int', 'interceptions', [3, 5, 8]]] };
  function mileOf(m) {
    for (const [k, label, at] of STAT_MILES[C.pos] || []) {
      const now = C.stats[k] || 0, was = now - (m[k] || 0), v = at.filter(n => was < n && now >= n).pop();
      if (v) return `${fmt(v)} ${label}`;
    }
    return null;
  }
  const MILES = [10e3, 25e3, 50e3, 100e3, 250e3, 500e3, 1e6, 2.5e6, 5e6, 10e6];
  /* a post from your own account, your helmet for a face; k scales the attention it gets */
  function myPost(text, k, card) {
    const so = social(), L = PG.media.lastOf(C.name);
    return { who: C.name, at: L.toLowerCase() + C.num, kind: 'me', col: TEAMS[C.team].c1, ver: so.fol >= 10000, pic: [C.team, C.num, 1, 'me'], text, card: card || null,
      likes: Math.round(so.fol * 0.07 * k) + 20, rt: Math.round(so.fol * 0.012 * k) + 3, rep: Math.round(so.fol * 0.006 * k) + 2, ago: 'now' };
  }

  function socialPost(kind) {
    const so = social(), L = PG.media.lastOf(C.name), t = TEAMS[C.team], last = C.log[C.log.length - 1], next = C.phase === 'done' ? null : TEAMS[nextOpp()];
    const mate = anyOf(so.mates), won = last && last.us > last.them;
    if (kind === 'poll') return socialPoll();
    const text = kind === 'pic' ? anyOf(['Locked in.', 'Office hours.', next ? `${next.name} week.` : 'Back to work.', `${t.city} 🖤`, 'Dressed for it.', won ? 'Good week at the office.' : 'Back to it.'])
      : kind === 'fans' ? anyOf([`${t.city}, I hear you every single snap. Thank you.`, 'Best fans in the league. Not close.', won ? 'That one was for everybody in the building. See you next week.' : 'We owe you a better one. You will get it.'])
      : kind === 'hype' ? anyOf([next ? `${next.name} week. Circle it.` : 'The work does not stop.', next ? `Cannot wait for ${next.city}. Bring the noise.` : 'Offseason? What offseason.', 'Locked in. That is the post.'])
      : anyOf([`Nobody works like #${mate.num}. ${mate.first} ${mate.last}, that is my guy.`, `Shout out ${mate.first} ${mate.last}. Makes my job easy.`, `${mate.first} ${mate.last} does the dirty work every week. Put some respect on it.`]);
    const up = Math.round(so.fol * (kind === 'fans' ? 0.02 : kind === 'pic' ? 0.015 : 0.01)) + (kind === 'fans' ? 40 : 25);
    so.fol += up;
    so.hype = clamp(so.hype + (kind === 'hype' ? 7 : kind === 'fans' || kind === 'pic' ? 3 : 1), 0, 100);
    if (kind === 'mate') C.trust = clamp(C.trust + 1, 5, 100);
    const fan = { who: anyOf(PG.media.FIRST) + ' ' + anyOf(PG.NAMES)[0] + '.', at: t.name.toLowerCase().replace(/[^a-z]/g, '') + 'fan' + (10 + Math.floor(Math.random() * 89)), kind: 'fan', col: t.c1, text: anyOf(kind === 'hype' ? ['LET’S GO', 'Inject this into my veins.', 'Sunday cannot come soon enough.'] : kind === 'fans' ? ['We ride with you.', 'This is why he is my favorite player.', 'Class act.'] : kind === 'pic' ? ['Hardest fit in the league.', 'Wallpaper. Done.', 'HIM.', 'Poster on my wall by Sunday.'] : ['Good teammate. Love to see it.', 'The locker room is right.', 'That is leadership.']), likes: Math.round(so.fol * 0.004) + 3, rt: 1, rep: 0, ago: 'now' };
    const reply = { pic: [C.team, mate.num, 1], who: `${mate.first} ${mate.last}`, at: mate.last.toLowerCase() + mate.num, kind: 'mate', col: t.c1, ver: true, text: kind === 'mate' ? anyOf(['Right back at you.', 'Appreciate you, brother.', 'Just doing my job.']) : anyOf(['Facts.', 'Say it louder.', 'Let’s work.']), likes: Math.round(so.fol * 0.006) + 5, rt: 2, rep: 1, ago: 'now' };
    const post = Object.assign(myPost(text, kind === 'pic' ? 1.4 : 1, kind === 'pic' ? { t: 'photo', pic: [C.team, C.num, 1, 'me'] } : null), { replies: [fan, reply] });
    if (!so.feed.length) so.feed = [{ kind: 'wk', text: LG.short(C) }];
    so.feed.splice(1, 0, post);
    so.posted = pracKey();
    persist();
    PG.snd('chime');
    PG.toast(`Posted · +${short(up)} followers`);
  }

  /* what you said, kept so the podium and the internet can bring it back (media.js recall and receipts) */
  function remember(t, tone, src, about, kind) {
    const k = kind || PG.media.tagMem(t, tone);
    if (!k) return;
    C.mem = (C.mem || []).concat({ k, q: t, tone, wk: LG.short(C), s: C.season, w: C.log.length, opp: C.log.length ? C.log[C.log.length - 1].opp : about, about, src }).slice(-40);
  }

  /* ---------- talking back ----------
     Replies: three a week to anyone in this week's mentions. Thanks always goes down well; a joke usually lands; a
     clap back is the big swing (a rival eats it up, a critic can turn it on you and the coach notices). Messages can
     be answered, once each. Go live: once a week, three fan questions on a stream. A poll: one of the weekly posts.
     Every roll here is a hash of the week and the post, never the game's dice. */
  const strHash = str => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const roll = (...k) => rng(strHash(k.join('|') + '|' + C.season + '|' + C.week + '|' + C.phase))();
  const pickBy = (a, ...k) => a[Math.floor(roll(...k, 'pick') * a.length)];
  const RE_MAX = 3;
  const reLeft = () => {
    const so = social();
    if (!so.re || so.re.k !== pracKey()) so.re = { k: pracKey(), n: 0 };
    return RE_MAX - so.re.n;
  };
  const RE_TONES = { rival: [['respect', 'Respect'], ['fire', 'Clap back']], mate: [['thank', 'Hype him up'], ['joke', 'Roast him']], brand: [['thank', 'Thank them']],
    any: [['thank', 'Thank them'], ['joke', 'Joke'], ['fire', 'Clap back']] };
  PG.media.canReply = p => !!C && !!p.canRe && !p.answered && p.kind !== 'me' && reLeft() > 0;
  PG.media.replyTones = p => RE_TONES[p.kind] || RE_TONES.any;
  PG.media.onReply = (p, k) => {
    if (!C || reLeft() <= 0 || p.answered) return;
    const so = social(), r = roll('re', p.id, k), riv = p.kind === 'rival', next = C.phase === 'done' ? null : team(nextOpp());
    let e, text, hot = false;
    if (k === 'thank' || k === 'respect') {
      e = { fol: 0.004, hype: 1 };
      text = k === 'respect' ? pickBy(['Respect. See you on the field.', 'Good player. Sunday will be fun.', 'Love the competition. Nothing but respect.'], p.id)
        : p.kind === 'mate' ? pickBy(['My guy!! 💯', 'Nobody better to go to war with.', 'That is family right there.'], p.id) : pickBy(['Appreciate you 🙏', 'Thank you. Means a lot.', 'Love this. Thank you for riding with us.', 'Big love 🙏'], p.id);
    } else if (k === 'joke') {
      const lands = r < 0.7;
      e = lands ? { fol: 0.008, hype: 2 } : { hype: -1 };
      hot = lands && r < 0.15;
      text = p.kind === 'mate' ? pickBy(['Says the guy who still cannot find the team bus.', 'Bro posted this from the cold tub. Respect.', 'Who let him have the phone again?'], p.id)
        : pickBy(['My mom liked this, so it is official.', 'Screenshotting this for the hard days.', 'Already printed it out. Going on the fridge.', 'The group chat is going to have a field day with this one.'], p.id);
      if (!lands) text += ' (it did not land)';
    } else {
      // the clap back: a rival is fair game; a critic can go either way, and the coach reads the internet
      const good = riv ? r < 0.8 : r < 0.5;
      hot = good && r < (riv ? 0.35 : 0.25);
      e = good ? { fol: riv ? 0.015 : 0.02, hype: riv ? 5 : 4 } : { fol: -0.006, hype: -3, trust: -2 };
      if (good && riv && r < 0.2) e.trust = -1;  // even a good one: the coach wants it kept on the field
      text = riv ? pickBy([`Talk is cheap. ${next ? 'Sunday' : 'The scoreboard'} is not.`, 'Keep my name out your mouth. See you there.', 'Funny. Save some energy for the game.', 'You will hear from me on the field.'], p.id)
        : pickBy(['Watch the film. Then we can talk.', 'Bookmark this one.', 'Noted. See you Sunday.', 'Respectfully: no.'], p.id);
    }
    applyEff(e);
    if (k === 'fire' && riv && C.rival) remember(text, 'trash', 'reply', C.rival.team, 'trash');
    so.re.n++;
    p.answered = k;
    p.canRe = false;
    p.reOpen = false;
    const mine = myPost(text, hot ? 2.4 : 0.6);
    if (hot) mine.hot = true;
    p.replies = [mine].concat(p.replies || []);
    p.rep = (p.rep || 0) + 1;
    persist();
    PG.snd(e.hype > 0 ? 'chime' : 'tick');
    PG.toast((hot ? 'Your reply went viral · ' : '') + effSay(e));
    if (redrawSoc) redrawSoc();
  };
  let redrawSoc = null;  // the hub's redraw while it is open (the reply counters at the top change)

  /* being active (3.87): the first like, repost or comment on a post counts once; eight posts in a week and the fans
     notice (a little hype, a few followers, once a week). The row of dots on the Social tab fills as you go. */
  const ENG_MAX = 8, ENG_FX = { hype: 2, fol: 0.01 };
  const eng = () => {
    const so = social();
    if (!so.eng || so.eng.k !== pracKey()) so.eng = { k: pracKey(), n: 0 };
    return so.eng;
  };
  const engHtml = () => {
    const n = eng().n;
    return `<div class="engr${n >= ENG_MAX ? ' done' : ''}" id="engr" role="img" aria-label="Active this week: ${n} of ${ENG_MAX} posts"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5S2.5 10.2 2.5 6.3A2.8 2.800 0 018 4.900a2.800 2.800 0 015.500 1.400c0 3.900-5.500 7.200-5.500 7.200z"/></svg>${Array.from({ length: ENG_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<b>+${ENG_FX.hype} hype</b></div>`;
  };
  PG.media.onTouch = () => {
    if (!C) return;
    const e = eng();
    if (e.n >= ENG_MAX) return;
    e.n++;
    if (e.n === ENG_MAX) {
      applyEff(ENG_FX);
      PG.toast('Fans love an active account \u00b7 ' + effSay(ENG_FX));
    }
    const el = $('#engr');
    if (el) el.outerHTML = engHtml();
  };

  /* Conversations (3.90). A choice is [label, effect, what you write, what they write back, next, arc]:
     `next` is the choices that open once they have answered, so a talk can go several turns and split; `arc` names a
     story that carries on next week (ARC), so what you chose comes back to you. What was said is kept on the message
     (m.log, m.path); effects past the first answer are small. */
  /* more mail (3.87): two of these a week besides the three regulars. key: [from, text, choices] */
  const MAIL = {
    cousin: ['Little cousin', 'Everybody at school says you are not really my cousin. Can you send a video?', [
      ['Send the video', { fol: 0.004 }, 'Tell them I said hi. Video coming.', 'THEY BELIEVE ME NOW', [
        ['Who doubted you?', {}, 'Who was the loudest one? I will say his name next time.', 'Brandon. He is crying. Best day ever.'],
        ['Do your homework', {}, 'Good. Now go do your homework.', 'You sound like Mom.']], 'cousin'],
      ['After practice', {}, 'After practice, promise.', 'ok but do not forget!!', [
        ['Send it now', { fol: 0.004 }, 'Fine. Sending it now.', 'YESSS. Showing everybody at lunch.', null, 'cousin'],
        ['Tomorrow', {}, 'Tomorrow. For real.', 'You said that last time.']]]]],
    hs: ['Your old coach', 'Saw the game. You still do that thing I told you to fix. Proud of you anyway.', [
      ['Thank him', { xp: 40 }, 'You taught me all of it, Coach.', 'Go get the next one, kid.', [
        ['Come to a game', { hype: 1 }, 'Come to a game. Tickets are on me.', 'I will wear the old whistle.'],
        ['Say hi to the team', {}, 'Tell the team I said hi.', 'They have your picture in the weight room.']]],
      ['Ask what to fix', { xp: 60, hype: -1 }, 'Tell me what you saw. I will work on it.', 'Calling you tonight. Bring a notebook.', [
        ['Take notes', { xp: 30 }, 'Notebook is open.', 'Feet first. Everything starts with your feet. Ladder drill, all week.', null, 'hs'],
        ['Later this week', {}, 'Can we do later this week?', 'Whenever you are ready. The film is not going anywhere.']]]]],
    feature: ['Team reporter', 'Got five minutes for a feature this week?', [
      ['Do the feature', { hype: 3, fol: 0.006 }, 'Five minutes. After practice.', 'Perfect. I will bring the mic.', [
        ['Make it about the team', { trust: 1 }, 'Keep it about the team, not me.', 'That is the story, then. Good one.', null, 'featT'],
        ['Tell my story', { hype: 1 }, 'Ask me anything. I will tell it straight.', 'This is going to travel.', null, 'featM']]],
      ['Game prep first', { trust: 1 }, 'Not this week. Game prep.', 'Fair enough. Next week?', [
        ['Next week', {}, 'Next week. Ask me again.', 'Putting it on the calendar.'],
        ['After the season', {}, 'After the season.', 'I will hold you to that.']]]]],
    youth: ['Youth league', 'Would you record a hello for our kids before Saturday’s games?', [
      ['Record it', { fol: 0.008, hype: 1 }, 'Recording it tonight. Tell them to have fun.', 'The kids are going to lose it. Thank you!', [
        ['Come by Saturday', { fol: 0.004 }, 'What time Saturday? I might stop by.', 'Nine o’clock, field two. Do not tell them. Let it be a surprise.', null, 'youth'],
        ['Wish them luck', {}, 'Tell them good luck from me.', 'Will do!']]],
      ['Send signed gear', { fol: 0.004 }, 'Sending a box of signed gear.', 'That means the world. Thank you!', [
        ['Add tickets', { fol: 0.003 }, 'Putting some tickets in the box too.', 'You are going to make a lot of kids happy.'],
        ['Happy to', {}, 'Happy to do it.', 'Go get a win this week.']]]]],
    roomie: ['College roommate', 'I have you in fantasy this week. No pressure. (Pressure.)', [
      ['Start me', { hype: 2 }, 'Start me. Trust me.', 'Starting you. Do not embarrass me.', [
        ['Bet dinner on it', {}, 'Dinner says I win you the week.', 'Deal. Loser pays. I am already hungry.', null, 'roomie'],
        ['No promises', {}, 'No promises. Football is football.', 'That is not what I wanted to hear.']]],
      ['Bench me', {}, 'Bench me. I dare you.', 'Now I HAVE to start you.', [
        ['Good. Watch.', { hype: 1 }, 'Good. Watch.', 'Watching.', null, 'roomie'],
        ['Your funeral', {}, 'Your funeral.', 'Why are you like this.']]]]],
    equip: ['Equipment manager', 'New cleats came in. Want to break them in at walkthrough?', [
      ['Break them in', { xp: 30 }, 'Leave them at my locker.', 'They will be waiting.', [
        ['Thank him', {}, 'Appreciate you. Nobody thanks you guys enough.', 'First thank you this month. Extra tape is on me.'],
        ['Half size up?', {}, 'Any chance of a half size up?', 'Already ordered both. I know your feet better than you do.']]],
      ['Keep the old pair', {}, 'I am keeping the old pair. Superstition.', 'Superstition respected.', [
        ['Hide the new ones', {}, 'Hide the new ones so I am not tempted.', 'They are in the vault.'],
        ['Practice only', { xp: 20 }, 'Fine. I will wear them at practice.', 'Baby steps.']]]]],
    dad: ['Dad', 'Your mother made me learn how to text. Good game.', [
      ['Call him', { xp: 40 }, 'Calling you now.', 'Phone is ringing. Is that you?', [
        ['Yes, pick up', {}, 'Yes. Pick up, Dad.', 'How do I pick up.'],
        ['Green button', {}, 'Press the green button.', 'Which green button.']]],
      ['Thumbs up', {}, '👍', '👍', [
        ['You found the emoji', {}, 'You found the emoji!', 'Your mother showed me. 👍👍👍'],
        ['Proud of you', {}, 'Proud of you, old man.', 'That is my line.']]]]],
    dog: ['A fan', 'Named my dog after you. He does not listen either.', [
      ['Ask for a picture', { fol: 0.004 }, 'I need to see this dog.', 'Sending it now. He is asleep on your jersey.', [
        ['Post the dog', { fol: 0.004, hype: 1 }, 'I am posting this dog.', 'He is going to be famous. He still will not sit.', null, 'dog'],
        ['Good boy', {}, 'Tell him he is a good boy.', 'He ignored me. Like I said.']]],
      ['Laugh', {}, '😂', 'He says woof.', [
        ['Woof', {}, 'Woof.', 'He liked that.'],
        ['Teach him to sit', {}, 'Teach him to sit by the playoffs.', 'No promises.']]]]],
    kid: ['A young fan', 'I wear your number in my league. Any advice for my first game?', [
      ['Write back', { fol: 0.006, hype: 1 }, 'Have fun and play fast. Tell me how it goes.', 'THANK YOU!! I will!!', [
        ['What position?', {}, 'What position do you play?', 'Same as you!! Coach says I talk too much in the huddle.', null, 'kid'],
        ['Listen to your coach', {}, 'And listen to your coach.', 'I will. Mostly.', null, 'kid']]],
      ['Send a heart', {}, '❤️', '❤️', [
        ['Good luck', {}, 'Good luck out there.', 'Thank you!!', null, 'kid']]]]],
    charity: ['Food bank', 'We are packing boxes on your day off. Could you stop by?', [
      ['Stop by', { fol: 0.008, trust: 1 }, 'I will be there. Save me an apron.', 'The apron has your number on it.', [
        ['Bring teammates', { fol: 0.004 }, 'Can I bring a few teammates?', 'Bring the whole line. We have heavy boxes.', null, 'charity'],
        ['Just me', {}, 'Just me this time.', 'Just you is plenty.', null, 'charity']]],
      ['Send a donation', { fol: 0.003 }, 'Cannot make it. Sending a donation.', 'Thank you. It feeds a lot of families.', [
        ['Next month', {}, 'Put me down for next month.', 'You are on the list.'],
        ['Glad to help', {}, 'Glad to help.', 'Good luck Sunday.']]]]],
  };
  /* the week after: a story you started comes back. key: [from, text, choices], or a function of how your last game went */
  const ARC = {
    cousin: ['Little cousin', 'The video went around the whole school. Now the principal wants you at career day.', [
      ['I will come', { fol: 0.006, hype: 1 }, 'Tell the principal I am in.', 'I AM GOING TO BE SO POPULAR', [
        ['Stay humble', {}, 'Stay humble, kid.', 'No.']]],
      ['Send a signed ball', { fol: 0.003 }, 'Cannot make it. Sending a signed ball for the school.', 'That works too. I am holding it first.']]],
    hs: ['Your old coach', 'Did you do the ladder drill, or did you tell me what I wanted to hear?', [
      ['Every day', { xp: 80 }, 'Every day. My calves hate you.', 'Good. I saw it in your feet this week.', [
        ['What is next?', { xp: 30 }, 'What is next?', 'Eyes. But that is a phone call.']]],
      ['I skipped it', {}, 'I skipped it. Honest.', 'Honest is a start. Tomorrow, then.', [
        ['Tomorrow', { xp: 30 }, 'Tomorrow. First thing.', 'I will know.']]]]],
    featT: ['Team reporter', 'The feature ran. Your teammates are passing it around the locker room.', [
      ['They earned it', { trust: 1 }, 'They earned every word.', 'The coach asked for a copy.'],
      ['Send me the link', {}, 'Send me the link.', 'Sent. Read the last paragraph.']]],
    featM: ['Team reporter', 'The feature ran, and one of your quotes is getting attention.', [
      ['Stand by it', { hype: 3 }, 'I said it. I stand by it.', 'Then I will run the follow-up.', [
        ['Run it', { fol: 0.004 }, 'Run it.', 'Tomorrow morning.'],
        ['Let it rest', { trust: 1 }, 'Let it rest. Back to football.', 'Understood.']]],
      ['Add context', { trust: 1 }, 'Can you add the full answer? The clip cut me off.', 'Fair. Updating the piece now.']]],
    youth: ['Youth league', 'You showed up. The kids have not stopped talking. One of them asks if you ever get nervous.', [
      ['Every game', { fol: 0.004 }, 'Every single game. That is how I know I care.', 'Reading that to the whole team.'],
      ['Never', { hype: 1 }, 'Never. (Sometimes.)', 'They saw the parentheses.']]],
    roomie: good => (good ? ['College roommate', 'You won me the week. Dinner is on me.', [
      ['Steak', {}, 'Steak. The big one.', 'I regret everything.'],
      ['Save it', {}, 'Save it for the playoffs.', 'Deal.']]]
      : ['College roommate', 'You lost me the week. Dinner is on you.', [
        ['I will pay', {}, 'Fair. Pick the place.', 'The expensive one.'],
        ['Double or nothing', { hype: 1 }, 'Double or nothing next week.', 'You never learn. Deal.', null, 'roomie']]]),
    dog: ['A fan', 'The dog has more followers than I do now. He sat once, for the camera.', [
      ['Send him a jersey', { fol: 0.004 }, 'Sending him a jersey. Small.', 'He is going to chew it. Thank you.'],
      ['A legend', {}, 'A legend.', 'He knows.']]],
    kid: ['A young fan', 'I played my first game! I did what you said. We lost but I had fun.', [
      ['Proud of you', { fol: 0.004 }, 'That is the whole point. Proud of you.', 'Coach says I am starting next week!!', [
        ['Go get it', {}, 'Go get it.', 'I WILL']]],
      ['What happened?', {}, 'What happened on the loss?', 'We forgot which way to run. Twice.']]],
    charity: ['Food bank', 'The picture of you packing boxes is on our wall. Could we name the Saturday shift after you?', [
      ['Name it for the team', { trust: 1, fol: 0.004 }, 'Name it after the whole team.', 'Even better. Done.'],
      ['I would be honored', { hype: 2 }, 'I would be honored.', 'The sign goes up Saturday.']]],
  };
  const lastGood = () => {
    const last = C.log[C.log.length - 1];
    return !!last && 'AB'.includes(String(last.grade)[0]);
  };
  const arcOf = k => (typeof ARC[k] === 'function' ? ARC[k](lastGood()) : ARC[k]);

  /* the first choices of a message, for each sender (see Conversations above) */
  function dmChoices(m) {
    const so = social(), mate = so.mates.find(x => `${x.first} ${x.last}` === m.from), p = partner(), last = C.log[C.log.length - 1];
    const won = last && last.us > last.them, good = lastGood();
    if (m.from === 'Mom') return [
      ['Call her tonight', { xp: 40 }, 'Calling you after film. Love you.', 'Good. I am making your favorite on Sunday.', [
        ['Save me a plate', {}, 'Save me a plate.', 'Two plates. You look thin on TV.'],
        ['Bring it to the game', {}, 'Bring it to the game!', 'They will not let me past security with a casserole. I asked.']]],
      ['Send a heart', {}, '❤️', '❤️❤️❤️', [
        ['How is Dad?', {}, 'How is Dad?', 'Yelling at the television. So, happy.'],
        ['Love you', {}, 'Love you, Mom.', 'Love you more. Wear your mouthguard.']]]];
    if (m.from === 'Your agent') return good ? [
      ['Find me a deal', { hype: 3 }, 'Let’s get a brand on board. I am ready.', 'On it. Keep playing like that.', [
        ['Something local', { fol: 0.003 }, 'Something local. This city has been good to me.', 'Smart. Fans remember that.'],
        ['Go big', { hype: 1 }, 'Go big. National.', 'Then give me two more games like that one.']]],
      ['Just football', { trust: 1 }, 'I just want to play. You handle the rest.', 'That is why teams like you.', [
        ['Any contract talk?', {}, 'Any word on the contract?', 'Quiet for now. Quiet is fine. Play.'],
        ['Thanks', {}, 'Thanks for handling it.', 'It is the job.']]]]
      : [['I will bounce back', { trust: 1, xp: 30 }, 'Watch next week.', 'I know you will.', [
        ['What are teams saying?', {}, 'What are teams saying?', 'Nothing yet. Keep it that way.'],
        ['Back to work', { xp: 20 }, 'Back to work.', 'That is my client.']]],
      ['Not now', {}, 'Not now.', 'Understood. I am here.']];
    if (m.k && m.k.startsWith('arc:')) return (arcOf(m.k.slice(4)) || [0, 0, []])[2];
    if (m.k && MAIL[m.k]) return MAIL[m.k][2];
    if (C.rival && m.from === C.rival.name) return [
      ['See you there', { hype: 3 }, 'See you there.', '👀', [
        ['Best man wins', {}, 'May the best man win.', 'He will.'],
        ['Bring a pen', { hype: 2, trust: -1 }, 'Bring a pen. You will want my autograph after.', 'Screenshotted.']]],
      ['Post the screenshot', { hype: 6, fol: 0.01, trust: -1 }, '(you post it for everyone to see)', 'Really? OK. Sunday.'], ['Leave on read', {}, '']];
    if (mate) return [
      [won ? 'I will be there' : 'I’m in', p && p === mate ? { chem: 3 } : { trust: 1, xp: 30 }, won ? 'Wouldn’t miss it.' : 'I’m in. Let’s fix it.', 'My guy. 💪', [
        ['Bring the playbook', { xp: 20 }, 'I will bring the playbook.', 'Bring coffee too.'],
        ['Who else is in?', {}, 'Who else is coming?', 'Everybody. I told them you said so.']]],
      ['Need a day', {}, 'Need a day off. Next time.', 'All good. Rest up.', [
        ['Tomorrow, then', { xp: 20 }, 'Tomorrow. I am in.', 'Bet.'],
        ['Thanks', {}, 'Thanks for understanding.', 'Always.']]]];
    return [];
  }
  /* what has been said so far, and the choices open now (none once the talk has run out, or the week has passed) */
  const dmLog = m => m.log || (m.ans != null ? [[m.re || '', m.fb || '']] : []);
  function dmOpen(m) {
    if (m.wk !== LG.short(C)) return [];
    let ch = dmChoices(m);
    for (const k of m.path || (m.ans != null ? [m.ans] : [])) ch = (ch[k] && ch[k][4]) || [];
    return ch;
  }
  function answerDm(i, k) {
    const so = social(), m = (so.dms || [])[i];
    if (!m) return;
    const ch = dmOpen(m)[k];
    if (!ch) return;
    applyEff(ch[1]);
    m.log = dmLog(m).concat([[ch[2] || '', ch[3] || '']]);
    m.path = (m.path || (m.ans != null ? [m.ans] : [])).concat(k);
    if (m.ans == null) m.ans = k;
    if (ch[5]) (so.arcs = so.arcs || {})[ch[5]] = pracKey();  // the story goes on next week
    clearTimeout(dmTimer);
    dmTyping = null;
    if (ch[3] && !noLive()) {
      /* they write back in real time: typing for a moment, then the line (3.89) */
      dmTyping = m;
      dmTimer = setTimeout(() => {
        dmTyping = null;
        if (redrawSoc && scr.querySelector('.chat')) {
          redrawSoc();
          PG.snd('tick');
        }
      }, 1500 + ch[3].length * 28);
    }
    persist();
    PG.snd('tick');
    if (Object.keys(ch[1]).length || m.path.length === 1) PG.toast(effSay(ch[1]));
  }
  let dmTyping = null, dmTimer = null;  // the message whose sender is typing an answer right now
  const noLive = () => !!(window.PG_TEST || PG.AUTO || PG.QUIET);
  const TYPING = '<i class="typ" role="img" aria-label="typing"><i></i><i></i><i></i></i>';

  /* ---------- going live ----------
     Three fan questions, three ways to answer each. The stream grows when an answer lands and thins out when it does
     not; how it went decides the followers, the hype and a little XP. */
  const LIVE_Q = [
    ['Who is the toughest player you have faced?', [['humble', 'Every week is tough. This league is no joke.'], ['bold', 'Honestly? Nobody has stopped me yet.'], ['funny', 'My little brother in the backyard. Still undefeated.']]],
    ['Pregame meal. Go.', [['humble', 'Chicken, rice, greens. Boring works.'], ['bold', 'Whatever I want. I burn it all by halftime.'], ['funny', 'Pancakes. Do not tell the team chef.']]],
    ['{NX} week. Prediction?', [['humble', 'One play at a time. We will be ready.'], ['bold', 'We win. Write it down.'], ['funny', 'We win and I get a new handshake out of it.']]],
    ['What would you be if you didn\u2019t play football?', [['humble', 'A coach. I love teaching the game.'], ['bold', 'Doesn\u2019t matter. I\u2019d be the best at it.'], ['funny', 'Professional nap taker.']]],
    ['Rate your last game out of 10.', [['humble', 'A {G}. Plenty to clean up.'], ['bold', 'A 10. Watch it again.'], ['funny', 'An 11 if you skip the bad plays.']]],
    ['What is on your playlist before a game?', [['humble', 'Something calm. I like to lock in quiet.'], ['bold', 'Loud. Very loud. Neighbors hate me.'], ['funny', 'My own highlight tape with sound effects.']]],
    ['Who is your favorite teammate?', [['humble', 'All of them. Next question.'], ['bold', '{MT}. And it is not close.'], ['funny', 'Whoever brings snacks to film.']]],
    ['{RV} says you are overrated. Thoughts?', [['humble', 'He is entitled to his opinion.'], ['bold', 'Tell him to check the leaderboard.'], ['funny', 'He spelled my name right at least.']]],
    ['Any message for the fans?', [['humble', 'Thank you. Every snap is for you.'], ['bold', 'Buy your playoff tickets now.'], ['funny', 'Stop booing the kicker. He has feelings.']]],
    ['Best celebration in the league?', [['humble', 'Handing the ball to the ref.'], ['bold', 'Mine. Obviously.'], ['funny', 'The one where I do not pull a hamstring.']]],
  ];
  let liveSt = null;
  function showLive() {
    const so = social(), last = C.log[C.log.length - 1], mate = so.mates[0], next = C.phase === 'done' ? null : team(nextOpp());
    if (!liveSt || liveSt.k !== pracKey()) {
      const pool = LIVE_Q.filter(q => (!/\{NX\}/.test(q[0]) || next) && (!/\{RV\}/.test(q[0]) || C.rival) && (!/\{G\}/.test(q[1][0][1]) || last));
      const order = pool.map((q, i) => [roll('lq', i), q]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]);
      liveSt = { k: pracKey(), qs: order, i: 0, view: Math.round(so.fol * 0.01) + 80, peak: 0, fol: 0, hype: 0, said: [] };
    }
    const L = liveSt, fill = t => t.replace('{NX}', next ? next.name : 'Next').replace('{RV}', C.rival ? C.rival.name : 'Your rival').replace('{MT}', mate ? `${mate.first} ${mate.last}` : 'My center').replace('{G}', last ? String(Math.max(4, Math.min(9, Math.round(last.pts || 6)))) : '7');
    L.peak = Math.max(L.peak, L.view);
    const done = L.i >= L.qs.length;
    const chat = L.said.slice(-4).map(x => `<div class="lvm ${x.ok ? 'ok' : 'no'}"><b>${esc(x.who)}</b>${esc(x.re)}</div>`).join('');
    scr.innerHTML = `<div class="menu solid live"><div class="lvh"><i class="lvdot"></i><b>Live</b><span>${short(L.view)} watching</span></div>
      <div class="lvf" style="--c:${team(C.team).c1}">${PG.r3d && PG.r3d.portrait ? `<img src="${PG.r3d.portrait(team(C.team), true, C.num, C.look || null)}" alt="">` : ''}<small>@${esc(PG.media.lastOf(C.name).toLowerCase() + C.num)}</small></div>
      <div class="lvc">${chat || '<div class="lvm"><b>chat</b>first!!</div>'}</div>
      ${done ? `<div class="nx"><small>Stream over</small><h4>${short(L.peak)} watching at the peak</h4><div class="sdn" style="margin:8px 0 0"><span><b>+${short(L.fol)}</b>Followers</span><span><b>${L.hype >= 0 ? '+' : '\u2212'}${Math.abs(L.hype)}</b>Hype</span><span><b>+60</b>XP</span></div></div>
        <button class="go" id="lvend">End stream</button>`
      : `<div class="lvq"><small>${esc(pickBy(PG.media.FIRST, 'lqn', L.i))} asks</small><p>${esc(fill(L.qs[L.i][0]))}</p></div>
        <div class="stack">${L.qs[L.i][1].map(([tone, a], k) => `<button class="btn2 lva" data-la="${k}">${esc(fill(a))}</button>`).join('')}</div>`}</div>`;
    if (done) {
      $('#lvend').onclick = () => {
        liveSt = null;
        showHub('social');
      };
      return;
    }
    scr.querySelectorAll('[data-la]').forEach(b => b.onclick = () => {
      const [tone, a] = L.qs[L.i][1][+b.dataset.la], r = roll('la', L.i, tone);
      // humble always goes down fine; bold plays when the hype is up; a joke is a coin with good odds
      const ok = tone === 'humble' ? r < 0.85 : tone === 'bold' ? r < 0.35 + so.hype / 160 : r < 0.65, big = tone !== 'humble';
      const dv = ok ? Math.round(L.view * (big ? 0.35 : 0.15)) : -Math.round(L.view * (big ? 0.2 : 0.05));
      L.view = Math.max(20, L.view + dv);
      const f = ok ? Math.round(so.fol * (big ? 0.006 : 0.003)) + 15 : 0, h = ok ? (big ? 3 : 1) : big ? -2 : 0;
      L.fol += f;
      L.hype += h;
      remember(fill(a), tone, 'live', /\{RV\}/.test(L.qs[L.i][0]) && C.rival ? C.rival.team : /\{NX\}/.test(L.qs[L.i][0]) && next ? nextOpp() : C.team, /\{RV\}/.test(L.qs[L.i][0]) && tone === 'bold' ? 'trash' : /Write it down/.test(a) && next ? 'trash' : null);
      L.said.push({ ok, who: pickBy(PG.media.FIRST, 'lcw', L.i, tone).toLowerCase() + (10 + Math.floor(r * 89)), re: ok ? pickBy(big ? ['😂😂😂', 'HIM', 'this is why he is my favorite', 'clip it', 'LMAOOO'] : ['respect', 'class act 🙏', 'love this guy', 'real one'], 'lr', L.i, tone) : pickBy(['…ok', 'cringe', 'L', 'ratio', 'bro what'], 'lr', L.i, tone) });
      L.i++;
      if (L.i >= L.qs.length) {
        applyEff({ xp: 60, hype: L.hype });
        so.fol += L.fol;
        so.live = pracKey();
        so.quotes = so.quotes || [];
        persist();
      }
      PG.snd(ok ? 'chime' : 'tick');
      showLive();
    });
  }

  /* the weekly post as a poll: the fans vote, the results are in by the time you look */
  function socialPoll() {
    const so = social(), t = team(C.team), next = C.phase === 'done' ? null : team(nextOpp()), last = C.log[C.log.length - 1];
    const q = pickBy([next && [`${next.name} week. How many touchdowns do I get?`, ['0', '1', '2', '3+'], [8, 27, 38, 27]], next && [`Calling it now: us or the ${next.name}?`, [t.name, next.name], [72, 28]],
      ['Which cleats Sunday?', ['White', 'Black', 'Team color'], [30, 32, 38]], last && ['Grade my last game. Be honest.', ['A', 'B', 'C', 'D\u2013F'], [34, 36, 20, 10]],
      ['Best road trip city?', ['New York', 'Miami', 'Las Vegas', 'Seattle'], [24, 30, 31, 15]]].filter(Boolean), 'poll');
    const w = q[2].map((v, i) => v * (0.75 + roll('pw', i) * 0.5)), sum = w.reduce((a, b) => a + b, 0);
    const post = myPost(q[0], 1.1, { t: 'poll', o: q[1].map((l, i) => [l, Math.round(w[i] / sum * 100)]), n: Math.round(so.fol * 0.03) + 60, v: null });
    post.card.v = -1;  // your own poll: you see the results, you do not vote in it
    const up = Math.round(so.fol * 0.012) + 30;
    so.fol += up;
    so.hype = clamp(so.hype + 2, 0, 100);
    if (!so.feed.length) so.feed = [{ kind: 'wk', text: LG.short(C) }];
    so.feed.splice(1, 0, post);
    so.posted = pracKey();
    persist();
    PG.snd('chime');
    PG.toast(`Poll posted · +${short(up)} followers`);
  }

  function dms() {
    const so = social();
    if (so.dmKey === pracKey()) return so.dms || [];
    const last = C.log[C.log.length - 1], next = C.phase === 'done' ? null : TEAMS[nextOpp()], mate = anyOf(so.mates), wk = LG.short(C), out = [];
    if (last) {
      const won = last.us > last.them, good = 'AB'.includes(String(last.grade)[0]);
      out.push({ from: 'Mom', text: won ? anyOf(['We watched the whole thing. Your father yelled at the TV the entire fourth quarter. So proud of you.', 'A win! Call me when you are home. And eat something.']) : anyOf(['Tough one, honey. You will get them next week. Call your mother.', 'Do not read the comments tonight. We love you.']), wk });
      out.push({ from: 'Your agent', text: good ? anyOf([`Grade ${last.grade} on the film. Games like that are how the next contract gets written.`, 'Phones are ringing after that one. Keep stacking them.']) : anyOf(['Flush it. One game does not change what teams think of you. Bounce back.', 'Quiet week on my end. Give me something to sell on Sunday.']), wk });
      out.push({ from: `${mate.first} ${mate.last}`, text: won ? anyOf(['Told you we had them. Film at 8, do not be late.', 'That is how it is supposed to look. Same thing next week.']) : anyOf(['We are better than that. Extra work tomorrow, you in?', 'On to the next. I got your back.']), wk });
    } else {
      out.push({ from: 'Mom', text: 'First game this week! We will be watching. Wear your mouthguard.', wk });
      out.push({ from: 'Your agent', text: 'Welcome to the league. Play well and the rest takes care of itself.', wk });
      out.push({ from: `${mate.first} ${mate.last}`, text: 'Rookie. Playbook. Tonight. See you at the facility.', wk });
    }
    if (next && C.rival && C.rival.team === nextOpp()) out.unshift({ from: C.rival.name, text: anyOf(['See you Sunday. Bring your best, you will need it.', 'Hope you are ready. I am.']), wk });
    if (last) {
      /* stories begun in an earlier week come back first (two at most), then new mail up to two in all */
      const due = Object.keys(so.arcs || {}).filter(k => so.arcs[k] !== pracKey() && ARC[k]).slice(0, 2);
      due.forEach(k => {
        const a = arcOf(k);
        delete so.arcs[k];
        out.push({ from: a[0], text: a[1], wk, k: 'arc:' + k });
      });
      const had = new Set((so.dms || []).map(m => m.k)), keys = Object.keys(MAIL).filter(k => !had.has(k) && !(so.arcs || {})[k]).sort(() => Math.random() - 0.5).slice(0, 2 - due.length);
      keys.forEach(k => out.push({ from: MAIL[k][0], text: MAIL[k][1], wk, k }));
    }
    /* they do not all land at once (3.89): the first is there, the rest arrive one by one while the hub is open
       (drip). d: 0 marks one still on its way; last week's stragglers are simply delivered. */
    (so.dms || []).forEach(m => delete m.d);
    if (!noLive()) out.forEach((m, n) => n && (m.d = 0));
    so.dms = out.concat(so.dms || []).slice(0, 14);
    so.dmKey = pracKey();
    persist();
    return so.dms;
  }

  function tabSocial() {
    const so = social(), t = TEAMS[C.team], L = PG.media.lastOf(C.name), deals = so.deals || [], ver = so.fol >= 10000, nts = notes();
    const weeks = [];
    for (const p of so.feed) {
      if (p.kind === 'wk') weeks.push({ head: p.text, posts: [] });
      else if (weeks.length) weeks[weeks.length - 1].posts.push(p);
    }
    weeks.forEach((w, n) => w.posts.forEach(p => {
      if (n === 0 && p.kind !== 'me' && p.kind !== 'trend') p.canRe = true;
      else delete p.canRe;
    }));
    const left = reLeft(), unread = (so.dms || []).filter(m => m.d !== 0 && m.ans == null && m.wk === LG.short(C) && dmChoices(m).length).length, liveOk = so.live !== pracKey() && C.log.length > 0;
    const st = (k, l) => `<button data-st="${k}" class="${socTab === k ? 'on' : ''}">${l}</button>`;
    let body = '';
    /* this week: the six posts that drew the most, then the rest behind one button; earlier weeks folded */
    const top = w => socAll || w.posts.length <= 7 ? w.posts : w.posts.slice().sort((a, b) => (b.kind === 'me') - (a.kind === 'me') || (b.likes || 0) - (a.likes || 0)).slice(0, 6);
    if (socTab === 'feed') body = weeks.length ? weeks.map((w, n) => n === 0 ? `<h2 class="fwk">${esc(w.head)}</h2>${feedHtml(top(w))}${!socAll && w.posts.length > 7 ? `<button class="btn2 more" id="socall">Show all ${w.posts.length} posts</button>` : ''}`
      : `<details class="fwkd"><summary><span>${esc(w.head)}</span><small>${w.posts.length} posts</small></summary>${feedHtml(w.posts)}</details>`).join('')
      : `<p class="note">${C.log.length ? 'Your mentions start with your next game.' : 'Play a game and the internet will have something to say.'}</p>`;
    else if (socTab === 'rec') body = so.quotes.length ? `<ul class="quotes">${so.quotes.map(q => `<li><span class="tone t-${q.tone}">${PG.media.TONE[q.tone] || q.tone}</span>“${esc(q.q)}”<small>${esc(q.wk)}</small></li>`).join('')}</ul>`
      : '<p class="note">Your answers at the podium and at media day are kept here.</p>';
    else if (socTab === 'dm') body = `<div class="chat">${dripFrom ? `<div class="msg ty"><span class="av" style="--c:#4d5d7a;color:#fff">${esc(dripFrom === 'Your agent' ? 'AG' : dripFrom.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><div><b>${esc(dripFrom)}</b><p>${TYPING}</p></div></div>` : ''}${dms().map((m, i) => {
      if (m.d === 0) return '';
      const col = m.from === 'Mom' ? '#e0569a' : m.from === 'Your agent' ? '#64748b' : m.k ? '#3f6f8f' : C.rival && m.from === C.rival.name ? TEAMS[C.rival.team].c1 : t.c1;
      const ch = dmOpen(m), log = dmLog(m), wait = m === dmTyping;
      const av = `<span class="av" style="--c:${col};color:${PG.inkOn(col)}">`, btns = ch.length && !wait ? `<div class="dmr">${ch.map(([l], k) => `<button data-dm="${i}:${k}">${esc(l)}</button>`).join('')}</div>` : '';
      return `<div class="msg"${m.k && m.k.startsWith('arc:') ? ' data-arc="1"' : ''}>${av}${esc(m.from === 'Your agent' ? 'AG' : m.from.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><div><b>${esc(m.from)}<small>${esc(m.wk)}</small></b><p>${esc(m.text)}</p>${log.length ? '' : btns}</div></div>`
        + log.map(([mine, theirs], n) => (mine ? `<div class="msg me"><div><p>${esc(mine)}</p></div></div>` : '<div class="msg me"><div><p class="seen">Read</p></div></div>')
          + (theirs ? `<div class="msg fb">${av}</span><div><p>${wait && n === log.length - 1 ? TYPING : esc(theirs)}</p></div></div>` : '')).join('')
        + (log.length && btns ? `<div class="msg nx">${btns}</div>` : '');
    }).join('')}</div>`;
    else body = (deals.length ? deals.map(x => `<div class="xp deal"><span><i class="dot" style="--c:${x.col}"></i>${esc(x.name)} · ${esc(x.kind)}</span><b>+${fmt(x.pay)} XP a game</b></div>`).join('') : '<p class="note">No partners yet.</p>')
      + '<p class="note">Two games in a row with hype at 55 or more bring an offer. A deal pays every game until your hype falls under 25. Two at most.</p>';
    const face = PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(t, true, C.num, C.look || null) : null;
    return `<div class="sprof" style="--c:${t.c1}">${face ? `<span class="av pic" style="--c:${t.c1}"><img src="${face}" alt=""></span>` : `<span class="av" style="--c:${t.c1};color:${PG.inkOn(t.c1)}">${esc(L.slice(0, 2).toUpperCase())}</span>`}<div><b>${esc(C.name)}${ver ? '<i class="ver" aria-label="verified"></i>' : ''}</b><span>@${esc(L.toLowerCase())}${C.num} · ${esc(t.name)} ${C.pos} #${C.num}</span></div><button class="bell${ntOpen ? ' on' : ''}" id="ntb" aria-expanded="${ntOpen}" aria-label="Notifications, ${nts.length}"><svg viewBox="0 0 24 24" aria-hidden="true">${NT_ICON.bell}</svg>${nts.length ? `<i>${nts.length}</i>` : ''}</button></div>
  ${ntOpen ? `<div class="ntl">${nts.length ? nts.map((n, i) => ntRow(n, i, 'button')).join('') : '<p class="note">Nothing new this week.</p>'}</div>` : ''}
  <div class="sstats"><div><b data-cu="fol" data-v="${Math.round(so.fol)}" data-fmt="short">${short(so.fol)}</b><span>Followers</span></div><div><b data-cu="hype" data-v="${so.hype}">${so.hype}</b><span>Hype</span></div><div><b>${so.backed}–${so.ate}</b><span>Callouts</span></div><div><b>${deals.length}</b><span>Partners</span></div></div>
  <div class="hypebar"><i style="width:${so.hype}%"></i></div>
  <div class="hypek"><span style="left:25%" aria-label="At 25 hype partners stay">25 · partners</span><span style="left:55%" aria-label="At 55 hype offers come">55 · offers</span></div>
  ${folTrend(so)}
  ${calloutHtml()}${offerHtml()}
  <div class="sact"><button class="sa${liveOk ? '' : ' off'}" id="golive"${liveOk ? '' : ' disabled'}><b><i class="lvdot"></i>Go live</b><small>${liveOk ? 'Fan Q&A' : so.live === pracKey() ? 'Done this week' : 'After your first game'}</small></button>
  <button class="sa" data-st="feed"><b>${left}</b><small>Replies left</small></button><button class="sa" data-st="dm"><b>${unread}</b><small>To answer</small></button></div>
  ${C.log.length ? engHtml() : ''}
  ${so.posted !== pracKey() ? `<div class="spost"><small>Post something \u00b7 once a week</small><div class="pst5"><button data-sp="fans" aria-label="Thank the fans"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0112 8a3.9 3.9 0 017 2.400C19 15.600 12 20 12 20z"/></svg><span>Thank fans</span></button><button data-sp="hype" aria-label="${C.phase === 'done' ? 'Stay hungry' : 'Hype the next game'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h3l6 4V6L7 10zM16.500 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/></svg><span>${C.phase === 'done' ? 'Hungry' : 'Hype'}</span></button><button data-sp="mate" aria-label="Shout out a teammate"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.500" cy="8.500" r="3"/><circle cx="16.500" cy="10" r="2.400"/><path d="M3 19c0-3 2.400-5 5.500-5s5.500 2 5.500 5M15 14.600c3 0 5.500 1.600 5.500 4.400"/></svg><span>Shout out</span></button><button data-sp="pic" aria-label="Post a photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3.500L9 6h6l1.500 2H20v11H4z"/><circle cx="12" cy="13" r="3.400"/></svg><span>Photo</span></button><button data-sp="poll" aria-label="Run a poll"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V5M19 20v-7"/></svg><span>Poll</span></button></div></div>` : ''}
  <div class="seg stab">${st('feed', 'Mentions')}${st('dm', `Messages${unread ? ' \u00b7 ' + unread : ''}`)}${st('rec', 'On the record')}${st('deals', 'Partners')}</div>${body}`;
  }


  /* ---------- notifications (3.88) ----------
     What is waiting for you this week, as a phone would say it: every message not yet answered (family, friends,
     your agent, fans), and the special things: a contract on the table, an endorsement offer, the week's event, the
     league's own post about you (a record, Player of the Week), a trend with your name in it, a follower milestone,
     your rival posting. Each is said once, as a banner that drops in at the top of the hub and leaves by itself; a
     tap goes to it. The Social tab carries the count, and its bell lists the week's notifications. Nothing here
     changes a number: it only points at what is already there. */
  const NT_ICON = { ext: '<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h5M14 3v5h5"/>', of: '<path d="M4 9l8-5 8 5v10H4zM9 19v-6h6v6"/>', ev: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    star: '<path d="M12 3l2.700 5.700 6.300.800-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z"/>', trend: '<path d="M4 17l5-5 4 3 7-8M15 7h5v5"/>', bell: '<path d="M6 17V11a6 6 0 0112 0v6l1.500 2h-15zM10 21h4"/>' };
  function notes() {
    if (!C || C.pre) return [];
    const so = social(), t = TEAMS[C.team], wk = LG.short(C), out = [], cut = (x, n) => (x.length > n ? x.slice(0, n - 1).trimEnd() + '…' : x);
    const add = (id, who, text, go, o) => out.push(Object.assign({ id: pracKey() + '|' + id, who, text: cut(String(text), 90), go }, o));
    if (C.ext) add('ext', 'Front office', `Contract extension: ${C.ext.years} more season${C.ext.years > 1 ? 's' : ''}`, 'home', { ic: 'ext', sp: 1 });
    if (so.offer) add('of', so.offer.name, 'Endorsement offer waiting for your answer', 'home', { ic: 'of', sp: 1, col: so.offer.col });
    const ev = weekEvent();
    if (ev) add('ev:' + (ev.id || ev.who), ev.who, ev.text, 'home', { ic: 'ev' });
    dms().forEach(m => {
      if (m.d === 0 || m.ans != null || m.wk !== wk || !dmChoices(m).length) return;
      const col = m.from === 'Mom' ? '#e0569a' : m.from === 'Your agent' ? '#64748b' : m.k ? '#3f6f8f' : C.rival && m.from === C.rival.name ? TEAMS[C.rival.team].c1 : t.c1;
      add('dm:' + m.from, m.from, m.text, 'dm', { col, ini: m.from === 'Your agent' ? 'AG' : m.from.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() });
    });
    let seenWk = false;
    for (const p of so.feed) {
      if (p.kind === 'wk') {
        if (seenWk) break;  // this week's posts only
        seenWk = true;
      } else if (p.at === 'theleague') add('lg:' + p.text.slice(0, 24), 'The League', p.text, 'feed', { ic: 'star', sp: 1 });
      else if (p.kind === 'trend') add('tr', 'Trending', p.text, 'feed', { ic: 'trend', sp: 1 });
      else if (p.kind === 'me' && p.card && p.card.t === 'mile') add('mile:' + p.card.v, 'Milestone', `${p.card.v} followers`, 'feed', { ic: 'star', sp: 1 });
      else if (p.kind === 'rival') add('rv', p.who, p.text, 'feed', { col: p.col, ini: p.who.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() });
    }
    return out;
  }
  const ntSeen = () => {
    const so = social();
    if (!so.nt || so.nt.k !== pracKey()) so.nt = { k: pracKey(), ids: [] };
    return so.nt.ids;
  };
  const ntAv = n => n.ic ? `<span class="av nic${n.sp ? ' sp' : ''}"${n.col ? ` style="--c:${esc(n.col)}"` : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${NT_ICON[n.ic]}</svg></span>` : `<span class="av" style="--c:${esc(n.col)};color:${PG.inkOn(n.col)}">${esc(n.ini)}</span>`;
  const ntRow = (n, i, tag) => `<${tag} class="ntf${n.sp ? ' sp' : ''}" data-nt="${i}">${ntAv(n)}<span><b>${esc(n.who)}</b><small>${esc(n.text)}</small></span></${tag}>`;
  let ntOpen = false, ntTimer = null;
  /* the banners: at most three at a time, one after another, each gone after a few seconds. go(n) opens what it is about */
  /* One banner at a time (3.89). ntBanner(html, onTap) shows it and takes it away; a new one replaces the old. */
  function ntBanner(html, onTap, ms) {
    const host = $('#app');
    let box = $('#ntfs');
    clearTimeout(ntTimer);
    if (box) box.remove();
    if (!host) return;
    box = document.createElement('div');
    box.id = 'ntfs';
    box.setAttribute('role', 'status');
    box.innerHTML = html;
    host.appendChild(box);
    PG.snd('chime');
    const close = () => {
      clearTimeout(ntTimer);
      box.classList.add('out');
      setTimeout(() => box.remove(), 260);
    };
    box.onclick = e => {
      const b = e.target.closest('[data-nt]');
      close();
      if (b && scr.querySelector('.itabs')) onTap(b.dataset.nt);
    };
    ntTimer = setTimeout(close, ms || 4200);
  }
  /* opening the hub: one or two new things are said as they are; more than that become a single banner with the
     faces and a count, and a tap opens the bell's list. Nothing piles up. */
  function ntShow(go) {
    const old = $('#ntfs');
    if (old) old.remove();
    if (noLive()) return;
    const seen = ntSeen(), list = notes(), fresh = list.filter(n => !seen.includes(n.id));
    if (fresh.length) {
      fresh.forEach(n => seen.push(n.id));
      persist();
      if (fresh.length <= 2) ntBanner(fresh.map((n, i) => ntRow(n, list.indexOf(n), 'button').replace('class="ntf', `style="--d:${i * 0.45}s" class="ntf`)).join(''), i => go(list[+i]), 4200 + fresh.length * 600);
      else {
        const sp = fresh.filter(n => n.sp).length, who = [...new Set(fresh.map(n => n.who))];
        ntBanner(`<button class="ntf sum${sp ? ' sp' : ''}" data-nt="all"><span class="avs">${fresh.slice(0, 4).map(ntAv).join('')}</span><span><b>${fresh.length} new</b><small>${esc(who.slice(0, 2).join(', '))}${who.length > 2 ? ` +${who.length - 2}` : ''}</small></span></button>`, () => go({ go: 'bell' }), 5200);
      }
    }
    drip(go);
  }
  /* the rest of the week's messages, in real time: every so often the next sender types for a moment and his
     message arrives, with one banner (none if you are already reading your messages). Stops when the hub is left;
     the next visit carries on. */
  let dripTimer = null, dripFrom = null;
  function drip(go) {
    clearTimeout(dripTimer);
    dripFrom = null;
    if (noLive() || !C || C.pre) return;
    const next = () => (social().dms || []).find(m => m.d === 0);  // in the list's order: the regulars before the extra mail
    if (!next()) return;
    const onHub = () => !!scr.querySelector('.itabs') && !!C, onDm = () => !!scr.querySelector('.chat');
    dripTimer = setTimeout(() => {
      const m = next();
      if (!m || !onHub()) return;
      dripFrom = m.from;
      if (onDm() && redrawSoc) redrawSoc();
      dripTimer = setTimeout(() => {
        dripFrom = null;
        if (!onHub()) return;
        delete m.d;
        const list = notes(), n = list.find(x => x.id.endsWith('|dm:' + m.from));
        if (n) ntSeen().push(n.id);
        persist();
        if (onDm() && redrawSoc) {
          redrawSoc();
          PG.snd('chime');
        } else {
          if (redrawSoc) redrawSoc();
          else ntBadge();
          if (n) ntBanner(ntRow(n, list.indexOf(n), 'button'), () => go(n));
        }
        drip(go);
      }, 2200);
    }, 9000 + Math.random() * 9000);
  }
  /* the count on the Social tab's button, brought up to date without drawing the page again */
  function ntBadge() {
    const b = scr.querySelector('.itabs [data-t="social"]');
    if (!b || b.classList.contains('on')) return;
    const n = notes().filter(x => x.go === 'dm' || x.go === 'feed').length;
    let i = b.querySelector('.dotn.num');
    if (!n) return i && i.remove();
    if (!i) {
      i = document.createElement('i');
      i.className = 'dotn num';
      b.appendChild(i);
    }
    i.textContent = n;
  }

  /* ---------- endorsements ----------
     Two games in a row ending with hype at 55 or more bring an offer from a brand: XP to sign and XP every game while
     the deal lasts, the pay set by your following. At most two deals. An offer left alone is gone after two games,
     and a brand walks away when your hype falls under 25. The brands are invented. */
  const BRANDS = [['Apex Cleats', 'cleats', '#2d6cdf', 'Built for the ones who finish.'], ['Gridline', 'sports drinks', '#16a37a', 'Fuel for four quarters.'],
    ['Northfield Motors', 'trucks', '#8a3b3b', 'Tough enough for the long haul.'], ['Crisp Co.', 'chips', '#c2410c', 'Game day tastes better.'],
    ['Volt Mobile', 'phones', '#7c3aed', 'Never miss a moment.'], ['Ironhouse Gym', 'gyms', '#475569', 'Earned, not given.'],
    ['Ridgeline Watches', 'watches', '#0f766e', 'Every second counts.'], ['Bluepeak Insurance', 'insurance', '#1d4ed8', 'Protection you can count on.']];
  const brandPost = (b, text, k) => {
    const so = social(), v = so.fol * 0.02 * (k || 1);
    return { who: b.name, at: b.name.replace(/[^A-Za-z]/g, ''), bio: `Official partner \u00b7 ${b.kind}`, kind: 'brand', col: b.col, ver: true, text, likes: Math.round(v + 30), rt: Math.round(v * 0.15 + 4), rep: Math.round(v * 0.08 + 2), ago: 'now' };
  };

  /* after each game, once hype has moved: offers come and go, deals end; returns the posts that go with it */
  function endorseWeek() {
    const so = social(), out = [];
    so.deals = so.deals || [];
    so.hot = so.hype >= 55 ? (so.hot || 0) + 1 : 0;
    if (so.offer && ++so.offer.age > 2) so.offer = null;
    if (so.hype < 25 && so.deals.length) {
      const d = so.deals.pop();
      out.push(brandPost(d, `${d.name} and ${C.name} have parted ways. We wish him well.`, 0.6));
    }
    if (!so.offer && so.hot >= 2 && so.deals.length < 2) {
      const have = new Set(so.deals.map(d => d.name)), pool = BRANDS.filter(([n]) => !have.has(n)), [name, kind, col, line] = pool[Math.floor(Math.random() * pool.length)];
      const pay = clamp(Math.round(so.fol / 500) * 10, 80, 500);
      so.offer = { name, kind, col, line, pay, bonus: pay * 4, age: 0 };
      so.hot = 0;  // the next offer takes another two big weeks
    }
    return out;
  }

  function offerHtml() {
    const o = social().offer;
    if (!o) return '';
    return `<div class="offer" style="--c:${o.col}"><small>Endorsement offer</small><b>${esc(o.name)}</b><span>${esc(o.kind)} \u00b7 +${fmt(o.bonus)} XP to sign \u00b7 +${fmt(o.pay)} XP every game</span>
  <div class="ofb"><button class="btn2" data-of="y">Sign</button><button class="btn2" data-of="n">Pass</button></div><p class="note">Keep your hype above 25 or the brand walks away. Two deals at most.</p></div>`;
  }

  /* the posts of the week go in under its heading (sign a deal after the reaction, and it is part of that week) */
  function addToFeed(posts) {
    const so = social();
    if (!so.feed.length) so.feed = [{ kind: 'wk', text: LG.short(C) }];
    so.feed.splice(1, 0, ...posts);
  }

  /* sign or pass; then draw again */
  function answerOffer(yes, redraw) {
    const so = social(), o = so.offer;
    if (!o) return;
    so.offer = null;
    if (yes) {
      so.deals = (so.deals || []).concat({ name: o.name, kind: o.kind, col: o.col, pay: o.pay });
      C.xp += o.bonus;
      C.xpTotal += o.bonus;
      const L = PG.media.lastOf(C.name);
      addToFeed(PG.media.stamp([brandPost(o, `Welcome to the ${o.name} family, ${C.name}. ${o.line}`, 1.4),
        { who: `${TEAMS[C.team].name} Faithful`, at: `${TEAMS[C.team].name}Faithful`, kind: 'fan', col: TEAMS[C.team].c1, text: `${L} with the ${o.name} deal \ud83d\udcb0 Get that bag.`, likes: Math.round(so.fol * 0.01 + 10), rt: Math.round(so.fol * 0.002), rep: Math.round(so.fol * 0.002) }]));
      PG.snd('buy');
      PG.banner('Deal signed', `${o.name} \u00b7 +${fmt(o.bonus)} XP`, 2200);
    }
    persist();
    redraw();
  }

  /* ---------- media day ----------
     The week of a rival game: one question about him, from the hub. What you say counts like an answer at the podium,
     and a callout made here is settled in that game. Once a week. */
  /* what a tone does, said on the answer itself (it used to be a legend under the first question) */
  const TONE_FX = { humble: 'Trust \u2191', team: 'Trust \u2191', confident: 'Hype \u2191 \u00b7 trust ?', trash: 'Hype \u2191 \u00b7 trust ?', guarantee: 'Follows you next game' };
  function showMediaDay() {
    const so = social(), o = nextOpp(), wk = LG.short(C);
    const ctx = { name: C.name, pos: C.pos, team: C.team, opp: o, next: o, m: ZERO(), us: 0, them: 0, won: false, pts: 7, star: false, rival: C.rival, rivalGame: true, fol: so.fol, mates: so.mates, coachName: so.coachName, week: C.log.length, wk };
    const q = PG.media.mediaDay(ctx), trust0 = C.trust, hype0 = so.hype, fol0 = so.fol, [f, l] = q.by.split(' ');
    scr.innerHTML = `<div class="menu solid press fill"><div class="prh"><small>Media day \u00b7 ${esc(wk)} \u00b7 rival week</small><h3>One question</h3></div>
  <div class="pq wall" style="${wallCss()}"><div class="rpt"><span class="av" style="--c:#2f6fb5">${esc(f[0] + l[0])}</span><div><b>${esc(q.by)}</b><span>${esc(q.outlet)}</span></div></div><p>\u201c${esc(q.q)}\u201d</p>${podium()}</div>
  <div class="pa">${q.answers.map((a, k) => `<button class="ans" data-k="${k}"><span class="th"><span class="tone t-${a.tone}">${PG.media.TONE[a.tone]}</span>${TONE_FX[a.tone] ? `<em class="tfx">${TONE_FX[a.tone]}</em>` : ''}</span>${esc(a.t)}</button>`).join('')}</div>
  <button class="btn2" id="mdback">Not today</button></div>`;
    $('#mdback').onclick = () => showHub('up');
    scr.querySelectorAll('.ans').forEach(b => b.onclick = () => {
      const a = q.answers[+b.dataset.k];
      C.trust = clamp(C.trust + a.trust, 5, 100);
      so.hype = clamp(so.hype + a.hype, 0, 100);
      if (a.hype > 0) so.fol += Math.round(so.fol * 0.004 * a.hype);
      if (a.call) so.callout = { team: o, quote: a.t, kind: a.call, wk };
      so.quotes.unshift({ wk: wk + ' media day', q: a.t, tone: a.tone });
      remember(a.t, a.tone, 'md', o);
      so.quotes = so.quotes.slice(0, 20);
      so.mday = pracKey();
      const said = PG.media.stamp(PG.media.quoteReaction(ctx, a, q.about, q.topic));
      pushFeed(`Media day \u00b7 ${wk} \u00b7 rival week vs ${TEAMS[o].name}`, said);
      persist();
      PG.snd('tick');
      scr.innerHTML = `<div class="menu solid press"><div class="prh"><small>Media day \u00b7 ${esc(wk)}</small><h3>On the record</h3></div>
  <ul class="quotes"><li><span class="tone t-${a.tone}">${PG.media.TONE[a.tone]}</span>\u201c${esc(a.t)}\u201d</li></ul>
  <div class="fxs"><span>Coach trust <b>${signed(C.trust - trust0)}</b> (now ${C.trust})</span><span>Hype <b>${signed(so.hype - hype0)}</b></span><span>Followers <b>+${short(so.fol - fol0)}</b></span></div>
  ${calloutHtml()}${feedHtml(said)}<button class="go" id="mddone">Back to the hub</button></div>`;
      $('#mddone').onclick = () => showHub('up');
    });
  }

  /* After the game: three questions at the podium (or walk out), a summary of what your answers did, then the
     reaction online. Each answer takes effect as you give it. */
  function showPress(ctx, posts, dFol0, done) {
    const so = social(), qs = PG.media.press(ctx), picks = [], fol0 = so.fol, trust0 = C.trust, hype0 = so.hype;
    if (ctx.callRes) for (const e of C.mem || []) if (e.q === ctx.callRes.quote) e.u = e.r = ctx.week;  // asked about already, as the callout
    if (ctx.asked) C.pressSeen = (C.pressSeen || []).concat(ctx.asked).slice(-7);  // the topics of the last two or three weeks are not asked again while others fit
    let i = 0, said = [];
    const give = (a, q) => {
      C.trust = clamp(C.trust + a.trust, 5, 100);
      const h = a.hype > 0 && ctx.pts < 5 ? Math.round(a.hype / 2) : a.hype;  // big talk after a poor game draws less of a crowd
      so.hype = clamp(so.hype + h, 0, 100);
      if (h > 0) so.fol += Math.round(so.fol * 0.004 * h);  // a quote people talk about brings people in
      if (a.call && ctx.next != null) so.callout = { team: ctx.next, quote: a.t, kind: a.call, wk: ctx.wk };
      so.quotes.unshift({ wk: ctx.wk, q: a.t, tone: a.tone });
      so.quotes = so.quotes.slice(0, 20);
      if (a.mem) C.mem = (C.mem || []).concat({ k: a.mem, q: a.t, tone: a.tone, wk: ctx.wk, s: C.season, w: ctx.week, opp: ctx.opp, about: q.about, src: 'press' }).slice(-40);
      picks.push(a);
      said = said.concat(PG.media.quoteReaction(ctx, a, q.about, q.topic));
      persist();
    };
    const summary = walked => {
      const net = C.trust - trust0, tones = picks.map(p => p.tone);
      C.coachPress = walked ? 'You walked past the podium. Next time you face them. That is part of the job.' : PG.media.coachOnPress(net, tones, ctx.pts >= 7);
      persist();
      const lead = posts.filter(p => p.kind === 'trend' || p === posts[0]), all = PG.media.stamp(lead.concat(said, posts.filter(p => !lead.includes(p)))), dFol = so.fol - fol0 + dFol0;  // the game first, then what you said, then everyone else
      scr.innerHTML = `<div class="menu solid press fill"><div class="prh wall" style="${wallCss()}"><small>Press conference \u00b7 ${esc(ctx.wk)}</small><h3>${walked ? 'No comment' : 'On the record'}</h3>${podium()}
  <div class="fxs fx3"><span><b>${signed(net)}</b>Coach trust<small>now ${C.trust}</small></span><span><b>${signed(so.hype - hype0)}</b>Hype<small>now ${so.hype}</small></span><span><b>${dFol >= 0 ? '+' : '\u2212'}${short(Math.abs(dFol))}</b>Followers<small>${short(so.fol)}</small></span></div></div>
  ${picks.length ? `<ul class="quotes">${picks.map(p => `<li><span class="tone t-${p.tone}">${PG.media.TONE[p.tone]}</span>\u201c${esc(p.t)}\u201d</li>`).join('')}</ul>` : '<p class="note">You walked out without answering a question. The reporters wrote about that instead.</p>'}
  <p class="coach"><small>${esc(so.coachName)}</small>${esc(C.coachPress)}</p>${calloutHtml()}
  <button class="go" id="prgo">See the reaction</button></div>`;
      $('#prgo').onclick = () => {
        pushFeed(ctx.head, all);
        persist();
        showFeed(all, dFol, ctx, done);
      };
    };
    const draw = () => {
      const q = qs[i], [f, l] = q.by.split(' ');
      scr.innerHTML = `<div class="menu solid press fill"><div class="prh"><small>Press conference \u00b7 ${esc(ctx.wk)}</small><h3>Question ${i + 1} of ${qs.length}</h3><div class="dots">${qs.map((_, k) => `<i class="${k < i ? 'd' : k === i ? 'on' : ''}"></i>`).join('')}</div></div>
  <div class="pq wall" style="${wallCss()}"><div class="rpt"><span class="av" style="--c:#2f6fb5">${esc(f[0] + l[0])}</span><div><b>${esc(q.by)}</b><span>${esc(q.outlet)}</span></div></div><p>\u201c${esc(q.q)}\u201d</p>${podium()}</div>
  <div class="pa">${q.answers.map((a, k) => `<button class="ans" data-k="${k}"><span class="th"><span class="tone t-${a.tone}">${PG.media.TONE[a.tone]}</span>${TONE_FX[a.tone] ? `<em class="tfx">${TONE_FX[a.tone]}</em>` : ''}</span>${esc(a.t)}</button>`).join('')}</div>
  ${i === 0 ? '<button class="btn2" id="nocom">No comment \u00b7 walk out</button><p class="note" style="margin:6px 0 0;text-align:center">Trust falls after big talk only if you do not play like it.</p>' : ''}</div>`;
      scr.querySelectorAll('.ans').forEach(b => b.onclick = () => {
        give(q.answers[+b.dataset.k], q);
        PG.snd('tick');
        if (++i < qs.length) draw();
        else summary(false);
      });
      const nc = $('#nocom');
      if (nc) nc.onclick = () => {
        C.trust = clamp(C.trust - 1, 5, 100);
        so.hype = clamp(so.hype - 2, 0, 100);
        said.push({ who: 'Pocket Sports Wire', at: 'PocketSportsWire', kind: 'press', col: '#2f6fb5', ver: true, text: `${C.name} declined to speak to reporters after the game.`, likes: Math.round(so.fol * 0.01), rt: Math.round(so.fol * 0.002), rep: Math.round(so.fol * 0.003), ago: 'now' });
        persist();
        summary(true);
      };
    };
    draw();
  }

  function showFeed(posts, dFol, ctx, done) {
    const fire = ctx.buzz >= 7;
    /* the feed in parts, picked by chips: the top five, then by who is talking, then all of it */
    const MEDIA = { press: 1, stat: 1, analyst: 1, legend: 1, trend: 1, best: 1 }, TEAM = { mate: 1, rival: 1, team: 1, coach: 1 };
    const grp = { top: posts.slice(0, 5), media: posts.filter(p => MEDIA[p.kind]), fans: posts.filter(p => !MEDIA[p.kind] && !TEAM[p.kind]), team: posts.filter(p => TEAM[p.kind]), all: posts };
    const chips = posts.length > 6 ? `<div class="seg stab subt five" id="fdc">${[['top', 'Top'], ['media', 'Media'], ['fans', 'Fans'], ['team', 'Players'], ['all', 'All']].filter(([k]) => grp[k].length).map(([k, l], i) => `<button data-ff="${k}" class="${i ? '' : 'on'}">${l}${k === 'top' ? '' : ' \u00b7 ' + grp[k].length}</button>`).join('')}</div>` : '';
    scr.innerHTML = `<div class="menu solid feed"><div class="fsc"><div class="prh"><small>The reaction \u00b7 ${esc(ctx.wk)}</small><h3>${fire ? 'Your mentions are on fire' : ctx.buzz >= 4 || ctx.star || ctx.callRes ? 'People are talking' : 'A quiet week online'}</h3></div>
  ${socHead(dFol)}${social().offer && social().offer.age === 0 ? offerHtml() : ''}${chips}<div id="fdl">${feedHtml(chips ? grp.top : posts)}</div></div><div class="fbar"><button class="go" id="fdgo">Continue</button></div></div>`;
    $('#fdgo').onclick = done;
    scr.querySelectorAll('[data-ff]').forEach(b => b.onclick = () => {
      scr.querySelectorAll('[data-ff]').forEach(x => x.classList.toggle('on', x === b));
      $('#fdl').innerHTML = feedHtml(grp[b.dataset.ff]);
      PG.snd('tick');
    });
    scr.querySelectorAll('[data-of]').forEach(b => b.onclick = () => answerOffer(b.dataset.of === 'y', () => {
      const f = scr.querySelector('.offer');
      if (f) f.outerHTML = `<p class="callout ok"><small>${b.dataset.of === 'y' ? 'Deal signed' : 'Offer passed'}</small>${b.dataset.of === 'y' ? 'It is in your Social tab, and it pays every game.' : 'There will be others if the hype holds.'}</p>`;
    }));
  }

  /* What the coach says after a game: one line on the performance, one on what comes next. Cosmetic, so Math.random. */
  function coachSays(m, grade, pts, won, met, role0, role1) {
    const any = a => a[Math.floor(Math.random() * a.length)], up = ROLES.findIndex(r => r[1] === role1) < ROLES.findIndex(r => r[1] === role0);
    let weak = '';
    if (C.pos === 'QB') weak = m.pint > 1 ? 'the interceptions' : m.pint === 1 ? 'the interception' : m.att >= 6 && m.comp / m.att < 0.5 ? 'the misses' : '';
    if (C.pos === 'RB') weak = m.car >= 5 && m.ryd / m.car < 3 ? 'your reads at the line' : '';
    if (C.pos === 'WR') weak = m.tgt >= 3 && m.rec / m.tgt < 0.5 ? 'the drops' : '';
    if (C.pos === 'LB') weak = m.tkl < 2 ? 'getting off blocks' : '';
    if (C.pos === 'CB') weak = m.pbu + m.int === 0 ? 'your eyes in coverage' : '';
    let a;
    if (role1 !== role0) a = up ? any(['You have earned it.', 'I have seen enough.', 'You made the decision easy.', 'Nobody handed you this.', 'The tape made the call for me.', 'You forced my hand, in the best way.']) + ` You are ${role1 === 'Starter' ? 'my starter' : 'in the rotation'} from now on.`
      : `I am moving you down to ${role1 === 'Backup' ? 'the bench' : 'the rotation'} until I see more.`;
    else if (pts >= 8) a = any(['That is the player we brought here.', 'Best game I have seen from you.', 'Keep stacking games like that one.', 'That is as good as it gets at your position.', 'I am going to show that tape to the whole room.', 'You played like the best player on the field. You were.',
      'Games like that are why we brought you in.', 'I did not have one correction for you today.', 'That was special. Do not let it be rare.', 'You took the game over. That is what the great ones do.', 'Write that one down and remember how it felt.']);
    else if (pts >= 6) a = won ? any(['Good work. That is winning football.', 'I will take that every week.', 'You were a big part of that win.', 'Clean, tough, smart. That is our kind of game.', 'That is the standard. Hold it.', 'You made the plays that were there. That wins games.', 'I liked what I saw. Keep building.',
      'A good day’s work and a win to go with it.', 'You gave us a chance on every series.'])
      : any(['You did your part. The rest of us owe you one.', 'You played well enough to win. We did not.', 'That loss is not on you.', 'I wish I had ten more who played like you today.', 'You held up your end. I have to get the rest right.', 'Keep playing like that and the wins will come.']);
    else if (pts >= 4) a = weak ? any([`Solid. Clean up ${weak} and you are a problem for this league.`, `Decent, but ${weak} cost us. That is this week’s work.`, `I can live with most of it. Not ${weak}.`, `Fix ${weak} and that is a good game.`])
      : any(['Solid day. There is more in you.', 'Fine. Now do it again.', 'Decent. I know there is another level.', 'A steady day. Steady is not the ceiling.', 'You were all right. All right does not win titles.', 'Good enough today. Aim higher next week.', 'Some good, some not. Watch the tape with me Monday.',
        'I have no complaints and no compliments.', 'You did your job. Now go past it.']);
    else a = weak ? any([`Not good enough. We are working on ${weak} this week.`, `We cannot win with ${weak}. You know that.`, `It came down to ${weak}. We fix it now.`, `Too many mistakes, starting with ${weak}.`])
      : any(['Not good enough. See me at practice.', 'I expect more from you than that.', 'That was not you out there. Find him by Wednesday.', 'We both know that was not good enough.', 'I am not angry. I am waiting to see how you answer.', 'Bad days happen. Bad weeks do not, not here.',
        'You let that game get away from you.', 'I need more. So does everyone in that room.', 'Flush it. Then come in early tomorrow.']);
    if (met === 3 && role1 === role0) a += any([' Three for three on your goals: that is how trust is built.', ' All three goals met: that is a professional.', ' You hit every goal I set. I notice that.', ' Three goals, three ticks. Keep doing exactly that.']);
    if (C.phase === 'done') return a + any([' Enjoy the break. We go again next season.', ' Rest up. Next season starts sooner than you think.', ' Get away from the game for a bit. Then come back hungry.', ' Good year. Go and be with your family.']);
    const o = nextOpp(), strong = C.ovrs[o] >= C.ovrs[C.team] + 3, soft = C.ovrs[o] <= C.ovrs[C.team] - 3;
    const T = TEAMS[o].name, R = C.rival ? C.rival.name : '';
    const b = C.rival && C.rival.team === o ? any([`${R} and the ${T} are next. You know what that game means.`, `${R} and the ${T} are next. I do not need to say anything else.`, `The ${T} and ${R} next. Keep your head and let your game talk.`])
      : C.phase !== 'reg' ? any([`It is win or go home against the ${T} now.`, `Lose to the ${T} and we go home. So we do not lose.`, `The ${T} stand between us and the next round.`])
      : strong ? any([`The ${T} are next, and they are better than us on paper. Prove the paper wrong.`, `The ${T} are next and nobody gives us a chance. Good.`, `Next is the ${T}. They are the better team until we show otherwise.`, `Big test next: the ${T}. I want your best week of practice.`])
      : soft ? any([`The ${T} are next. No letting up.`, `The ${T} are next. That is a game we should win, so prepare like we could lose.`, `Next is the ${T}. Take them lightly and I will sit you.`, `The ${T} next. Good teams beat the teams they should.`])
      : any([`The ${T} are next.`, `Next up, the ${T}.`, `On to the ${T}.`, `We turn the page to the ${T}.`]);
    return a + ' ' + b;
  }

  /* The auto XP spender (1.96). It buys rating points one at a time, each time the one that lifts the overall the
     most for its price (the position's weight for that rating over what the next point costs), until nothing more
     can be afforded. Returns what it bought as { rating key: points }, or null. */
  function autoSpend() {
    const P = POS[C.pos], got = {};
    let n = 0;
    for (let guard = 0; guard < 400; guard++) {
      let best = null, bv = 0;
      P.attrs.forEach(([k], i) => {
        const v = C.attrs[k], c = cost(v);
        if (v >= 99 || C.xp < c) return;
        const val = P.w[i] / c;
        if (val > bv) {
          bv = val;
          best = k;
        }
      });
      if (!best) break;
      C.xp -= cost(C.attrs[best]);
      C.attrs[best]++;
      got[best] = (got[best] || 0) + 1;
      n++;
    }
    return n ? got : null;
  }
  const autoTxt = got => Object.keys(got).map(k => `${attrName(k)} +${got[k]}`).join(' · ');

  function tabUp() {
    const P = POS[C.pos], can = P.attrs.some(([k]) => C.attrs[k] < 99 && C.xp >= cost(C.attrs[k]));
    return `<div class="sdn xpl"><span><b data-cu="xp" data-v="${Math.round(C.xp)}">${fmt(C.xp)}</b>XP to spend</span></div>
  <div class="axp"><button class="btn2" id="axGo" ${can ? '' : 'disabled'}>Auto spend</button><div class="opt"><span>Spend for me after games</span><button class="tog${C.autoXp ? ' on' : ''}" id="axT" role="switch" aria-checked="${!!C.autoXp}" aria-label="Spend XP automatically after games"><i></i></button></div></div>` + P.attrs.map(([k, l]) => {
      const v = C.attrs[k], c = cost(v), max = v >= 99;
      return `<div class="at"><b>${l}</b><u data-cu="at-${k}" data-v="${v}">${v}</u><div class="bar"><i data-cb="at-${k}" data-v="${Math.max(4,(v-50)/49*100).toFixed(1)}" style="width:${Math.max(4,(v-50)/49*100)}%"></i></div><button data-k="${k}" ${max||C.xp<c?'disabled':''}>${max?'Maxed':`+1 · ${fmt(c)} XP`}</button></div>`;
    }).join('')
      + `<p class="note">Play games to earn XP. Each point costs more as the rating climbs. Auto spend buys the points that raise your overall the most for their price.</p>` + tabPerks();
  }

  function tabPerks() {
    const n = slots(), on = (C.perks || []).slice(0, n), nextAt = SLOT_AT[n];
    /* the three slots drawn as slots (what is in each, which are open, and the rating that opens the next), then the
       abilities as cards two across, the equipped ones outlined */
    const slot = i => i < on.length ? `<div class="on"><small>Slot ${i + 1}</small><b>${on[i]}</b></div>` : i < n ? `<div class="open"><small>Slot ${i + 1}</small><b>Open</b></div>` : `<div class="lock"><small>Slot ${i + 1}</small><b>${SLOT_AT[i] ? SLOT_AT[i] + ' OVR' : 'Locked'}</b></div>`;
    return `<h2>Abilities · ${n ? `${on.length} of ${n} slot${n===1?'':'s'} used` : 'no slot open yet'}</h2><div class="slts">${[0, 1, 2].map(slot).join('')}</div><div class="pkg">`
      + PERKS[C.pos].map(([name, what]) => {
        const eq = on.includes(name), full2 = !eq && on.length >= n;
        return `<div class="pk${eq?' eq':''}"><b>${name}</b><span>${what}</span>${n ? `<button data-p="${name}" class="${eq?'on':''}" ${full2?'disabled':''}>${eq?'Equipped':'Equip'}</button>` : `<span class="pkl">Opens at ${SLOT_AT[0]} OVR</span>`}</div>`;
      }).join('')
      + `</div><p class="note">${nextAt?`Next slot opens at ${nextAt} overall.`:'All three slots are open.'}</p>`;
  }

  const incTxt = k => k === 'lead' ? `Top three in ${CATS[C.pos][0][0].toLowerCase()}` : INCENT[k][0];
  /* your deal at a glance: pay, years, its incentive, what you are worth on the market now, and what you have earned */
  function contractHtml() {
    const d = deal(), inc = d.inc && INCENT[d.inc];
    return `<h2>Contract</h2><div class="ctr"><div><small>Pay</small><b>${money(d.pay)}</b><span>a season</span></div><div><small>Left</small><b>${d.left}</b><span>of ${d.years} season${d.years > 1 ? 's' : ''}</span></div><div><small>Market</small><b>${money(Math.round(worth() * 10) / 10)}</b><span>your value</span></div><div><small>Earned</small><b>${money(C.cash || 0)}</b><span>career</span></div></div>
  ${inc ? `<p class="note">Incentive: ${incTxt(d.inc)}, +${fmt(inc[1])} XP at the end of the season.</p>` : ''}`;
  }

  function tabSeason() {
    const chip = (k, l) => `<button data-sy="${k}" class="${seaTab === k ? 'on' : ''}">${l}</button>`, [table, scores] = LG.standingsHtml(C).split('<h2>Around the league</h2>');
    return `<div class="seg stab subt">${chip('table', 'Standings')}${chip('scores', 'Scores')}${chip('mine', 'My season')}${chip('roster', 'Roster')}</div>`
      + (seaTab === 'scores' ? (scores ? '<h2>Last week around the league</h2>' + scores : '<p class="note">The other scores show here after each week.</p>')
        : seaTab === 'mine' ? contractHtml() + (schedHtml() || '<p class="note">Your games show here as you play them.</p>') : seaTab === 'roster' ? rosterHtml() : table);
  }

  /* the team's 53 (roster.js), with you in as the starter at your position and your feed's teammates in their spots */
  function rosterHtml() {
    if (!PG.roster) return '';
    const so = social(), names = {};
    for (const m of so.mates || []) names[fieldRole(m.role)] = { first: m.first, last: m.last, num: m.num };
    const me = { full: C.name, last: PG.media.lastOf(C.name), pos: C.pos, num: C.num, rt: ovr(), age: 21 + (C.season || 1) };
    return `<h2>Roster · ${esc(team(C.team).name)}</h2>${PG.roster.html(C.team, C.ovrs ? C.ovrs[C.team] : undefined, { me, names })}`;
  }

  const retTot = m => {
    const n = (m.kr || 0) + (m.pr || 0), y = (m.kry || 0) + (m.pry || 0);
    return n ? `${n} for ${y} yards${m.krtd ? `, ${m.krtd} TD` : ''}` : 'none';
  };

  /* ---------- the record book ----------
     The league's marks, kept on this device across careers (like the hall of fame). They start where the real game's
     stand: the single-game records as they are, the season records scaled from seventeen games to this league's ten.
     The men who hold them at the start are invented. Season records count the regular season only. */
  const RBK = 'pg.records.v1';
  const RECS = [
    ['g.pyd', 'game', 'pyd', 'Passing yards', 554], ['g.ptd', 'game', 'ptd', 'Touchdown passes', 7], ['g.comp', 'game', 'comp', 'Completions', 45],
    ['g.recyd', 'game', 'recyd', 'Receiving yards', 336], ['g.rec', 'game', 'rec', 'Catches', 21], ['g.rectd', 'game', 'rectd', 'Touchdown catches', 5],
    ['s.pyd', 'season', 'pyd', 'Passing yards', 5477], ['s.ptd', 'season', 'ptd', 'Touchdown passes', 55], ['s.comp', 'season', 'comp', 'Completions', 471],
    ['s.recyd', 'season', 'recyd', 'Receiving yards', 1964], ['s.rec', 'season', 'rec', 'Catches', 149], ['s.rectd', 'season', 'rectd', 'Touchdown catches', 23]];
  /* the season marks until 2026-11-17, made for a ten-week season: a book that still has them is brought up to the
     seventeen-game ones (a mark of yours under the new one goes back to the old holder's) */
  const OLD_SEASON = { 's.pyd': 3220, 's.ptd': 32, 's.comp': 275, 's.recyd': 1155, 's.rec': 88, 's.rectd': 14 };
  const REC_POS = { QB: ['pyd', 'ptd', 'comp'], WR: ['recyd', 'rec', 'rectd'] };
  function recordBook() {
    const book = load(RBK, {});
    if (!book.v17) {
      for (const id in OLD_SEASON) if (book[id] && book[id].v < RECS.find(r => r[0] === id)[4]) delete book[id];
      book.v17 = 1;
    }
    for (const [id, , , , v] of RECS) if (!book[id]) {
      const h = [...id].reduce((t, ch) => t * 31 + ch.charCodeAt(0), 7) >>> 0;  // the same invented man every time
      book[id] = { v, name: `${PG.media.FIRST[h % PG.media.FIRST.length]} ${PG.NAMES[(h >>> 5) % PG.NAMES.length]}`, team: (h >>> 9) % TEAMS.length, when: 'Before your time' };
    }
    return book;
  }
  /* after a game: the single-game marks against this game, the season marks against the regular season so far.
     Returns what fell, each once (a season record you already hold this season is moved up quietly). */
  function recordsAfter(m, playoff) {
    const book = recordBook(), fell = [], keys = REC_POS[C.pos] || [];
    C.rid = C.rid || Date.now().toString(36);
    for (const [id, kind, k, label] of RECS) {
      if (!keys.includes(k)) continue;
      const v = kind === 'game' ? m[k] || 0 : playoff ? 0 : (C.reg && C.reg[k]) || 0, r = book[id];
      if (v <= r.v) continue;
      const mine = r.rid === C.rid && (kind === 'game' || r.season === C.season);
      book[id] = { v, name: C.name, team: C.team, rid: C.rid, season: C.season, when: `Season ${C.season}` + (kind === 'game' ? ` \u00b7 ${LG.short(C)}` : ''), old: mine ? r.old : r };
      if (!mine) fell.push({ id, kind, label, v, was: r });
    }
    save(RBK, book);
    return fell;
  }
  /* the single-game marks a game watches for, live: { stat: [mark, holder] } */
  function recsLive() {
    const book = recordBook(), o = {};
    for (const [id, kind, k] of RECS) if (kind === 'game' && (REC_POS[C.pos] || []).includes(k)) o[k] = [book[id].v, book[id].name];
    return o;
  }

  /* the stats tab's page of it: your position's marks, a bar of your season so far against each season mark */
  function recordsHtml() {
    const book = recordBook(), keys = REC_POS[C.pos] || [], row = ([id, kind, k, label]) => {
      const r = book[id], you = r.rid && r.rid === C.rid, cur = kind === 'season' ? (C.reg && C.reg[k]) || 0 : 0;
      return `<div class="rbk${you ? ' you' : ''}"><div><b>${fmt(r.v)}</b><small>${label}</small></div><span>${esc(r.name)}${you ? ' (you)' : ''}<small>${esc(team(r.team).name)} \u00b7 ${esc(r.when)}</small></span>${kind === 'season' && !you ? `<i class="rbar" role="img" aria-label="Your season: ${cur} of ${r.v}"><u style="width:${Math.min(100, cur / r.v * 100).toFixed(1)}%"></u></i>` : ''}</div>`;
    };
    return `<h2>Record book</h2><h3 class="dvh">Single game</h3>${RECS.filter(r => r[1] === 'game' && keys.includes(r[2])).map(row).join('')}
  <h3 class="dvh">Season</h3>${RECS.filter(r => r[1] === 'season' && keys.includes(r[2])).map(row).join('')}<p class="note">The league's marks, kept across careers. Season marks count the regular season.</p>`;
  }

  function tabStats() {
    const cols = COLS[C.pos], row = (l, m) => `<tr><td>${l}</td>${cols.map(([,k])=>`<td>${m[k]}</td>`).join('')}</tr>`;
    /* laid out as a page, not a list: this season's numbers as tiles (the career figure under each), the games as a
       chart of grades with a row a game under it, the league leaders with a bar a man, then the trophies and the seasons */
    const HN = PG.honors, chip = (k, l) => `<button data-sx="${k}" class="${statTab === k ? 'on' : ''}">${l}</button>`;
    const mineHtml = () => `<div class="sdn hnc"><span><b>${C.potw || 0}</b>Player of the Week</span><span><b>${C.potm || 0}</b>Player of the Month</span>${C.rotm ? `<span><b>${C.rotm}</b>Rookie of the Month</span>` : ''}</div>`;
    return `<div class="seg stab subt five">${chip('season', 'Season')}${chip('lead', 'Leaders')}${chip('hon', 'Honors')}${chip('rec', 'Records')}${chip('tro', 'Trophies')}</div>`
      + (statTab === 'lead' ? leadersHtml() : statTab === 'hon' ? (HN ? mineHtml() + HN.html(C, honOpt(), honSt) : '') : statTab === 'rec' ? recordsHtml() : statTab === 'tro' ? trophiesHtml()
        : `${legacyHtml()}<h2>This season</h2><div class="stl">${cols.map(([h,k])=>`<div><small>${STAT_NAME[h]||h}</small><b>${C.stats[k]}</b><span>${C.career[k]} career</span></div>`).join('')}</div>
  ${C.pos==='WR'&&(C.career.kr||C.career.pr)?`<p class="note">Returns · this season ${retTot(C.stats)} · career ${retTot(C.career)}</p>`:''}
  ${gamesHtml()}${historyHtml()}`);
  }

  const STAT_NAME = { G: 'Games', Comp: 'Completed', Att: 'Attempts', Yds: 'Yards', TD: 'TDs', INT: 'INTs', Rec: 'Catches', Tgt: 'Targets', Car: 'Carries', Tkl: 'Tackles', Sack: 'Sacks', PBU: 'Break-ups' };
  const GRADE_STEP = ['F', 'D', 'C-', 'C', 'C+', 'B-', 'B', 'B+', 'A-', 'A', 'A+'];

  /* every game: a bar for its grade (taller is better, a win in the accent color), and under the chart a row a game
     with the grade as a badge, the score and your line */
  function gamesHtml() {
    if (!C.log.length) return '<p class="note">Your game log shows up here after your first game.</p>';
    const h = g => 22 + Math.max(0, GRADE_STEP.indexOf(String(g.grade || 'C'))) * 7.8;
    return `<h2>Game log</h2><div class="gch" role="img" aria-label="Your grade in each game">${C.log.map(g=>`<div class="${g.us>g.them?'w':g.us<g.them?'l':'t'}"><i style="height:${h(g)}%"></i><small>${g.grade||'–'}</small></div>`).join('')}</div>
  <div class="glog">${C.log.slice().reverse().map(g=>`<div><i class="gb ${g.us>g.them?'w':g.us<g.them?'l':'t'}">${g.grade||'–'}</i><div><b>${g.wk} ${g.away?'at':'vs'} ${team(g.opp).ab} · ${g.res} ${g.us}–${g.them}</b><small>${g.line}</small></div></div>`).join('')}</div>`;
  }

  /* season by season; a career begun before this table existed only lists the seasons finished since */
  function historyHtml() {
    const h = C.hist || [];
    if (!h.length) return '';
    return `<h2>Season by season</h2><table class="lg">${h.map(x=>`<tr><td>Season ${x.season} · ${team(x.team).name} ${x.rec} · ${x.finish||'Missed the playoffs'}<small>${x.line}${x.grade?' · average grade '+x.grade:''} · ${x.ovr} overall${x.chap?` · ${CHAP_NAME[x.chap]}${x.chapMet!=null?` ${x.chapMet} of 3`:''}`:''}${x.awards&&x.awards.length?' · '+x.awards.join(', '):''}</small>${earlierChapter(x.previousChapter)}</td></tr>`).join('')}</table>`;
  }

  let ldCat = null, ldConf = null;  // the leader board on show, and the conference it is cut to (kept while the hub is open)
  let statTab = 'season', seaTab = 'table';  // the part of the Stats and of the Season page on show
  const honSt = { view: 'wk', i: null };  // the honors on show: a week or a month
  /* a bar under each name on the leader board: his figure as a share of the leader's */
  const ldBar = (v, B) => {
    const top = B.rows.length ? Math.abs(+B.rows[0].v) : 0, w = top > 0 && isFinite(+v) ? clamp(Math.abs(+v) / top * 100, 3, 100) : 0;
    return w ? `<i class="lbar"><i style="width:${w.toFixed(0)}%"></i></i>` : '';
  };

  function leadersHtml() {
    if (!C.stats.g) return '<p class="note">The leaders fill in after your first game.</p>';
    const mine = CATS[C.pos].map(c => c[0]), all = mine.concat(AROUND.map(c => c[0]));
    if (!all.includes(ldCat)) ldCat = mine[0];
    const B = board(ldCat, ldConf), at = B.rows.findIndex(r => r.me), you = B.me;
    const chip = l => `<button data-ld="${esc(l)}" class="${l === ldCat ? 'on' : ''}">${esc(l)}</button>`;
    return `${PG.honors ? PG.honors.confSeg(ldConf) : ''}<div class="ldk"><small>${esc(POS[C.pos].label)}s</small><div class="seg wrap ld">${mine.map(chip).join('')}</div>
  <small>Around the league</small><div class="seg wrap ld">${AROUND.map(c => chip(c[0])).join('')}</div></div>
  <table class="lg ldt"><tr><th>${esc(B.label)}</th><th></th></tr>${B.rows.slice(0, 8).map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td><i class="rk">${i + 1}</i>${esc(r.name)} <span style="color:var(--mute)">${r.ab}${r.riv ? ' \u00b7 your rival' : ''}</span>${ldBar(r.v, B)}</td><td>${B.show(r.v)}</td></tr>`).join('')}
  ${!B.around && at > 7 ? `<tr class="me"><td><i class="rk">${at + 1}</i>${esc(C.name)}${ldBar(you.v, B)}</td><td>${B.show(you.v)}</td></tr>` : ''}
  ${!B.around && at < 0 && you ? `<tr class="me"><td><i class="rk">\u2013</i>${esc(C.name)} <span style="color:var(--mute)">not enough ${C.pos === 'QB' ? 'attempts' : 'catches'} yet</span></td><td>${B.show(you.v)}</td></tr>` : ''}</table>`;
  }

  function trophiesHtml() {
    const have = C.troph || {}, n = TROPHIES.filter(t => have[t[0]]).length;
    const list = TROPHIES.filter(t => have[t[0]]).concat(TROPHIES.filter(t => !have[t[0]]));  // the ones you have first
    return `<h2>Trophies · ${n} of ${TROPHIES.length}</h2><div class="trp"><i style="width:${n / TROPHIES.length * 100}%"></i></div><div class="tro">${list.map(([id,name,how])=>`<div class="${have[id]?'on':''}"><b>${name}</b><span>${PG.nb(howOf(how))}</span></div>`).join('')}</div>`;
  }

  /* the end of a career: one last look, then a clean slate */
  /* The hall-of-fame case: titles, honors, how much you did (career XP), how good you became and your trophies.
     About 100 is a first-ballot career. */
  function fameCase() {
    const have = Object.keys(C.troph || {}).length, honors = (C.awards || []).length;
    const parts = [['Titles', C.rings * 14], ['Honors', honors * 6], ['Career XP', C.xpTotal / 1500], ['Overall rating', Math.max(0, (ovr() - 75) * 1.2)], ['Trophies', have * 1.5]].map(([l, v]) => [l, Math.round(v)]);
    const score = parts.reduce((t, [, v]) => t + v, 0);
    const verdict = score >= 95 ? 'First-ballot hall of famer' : score >= 70 ? 'Hall of famer' : score >= 48 ? 'Team legend' : score >= 28 ? 'Respected veteran' : score >= 12 ? 'Solid pro' : 'A short stay in the league';
    return { score, verdict, parts };
  }

  /* ---------- the legacy score (2.26) ----------
     Skill, trophies and fame as one number out of 1,000, and where it stands among the league's all-time greats.
       skill (400)    the best overall rating he reached, and what he did: career yards and touchdowns
       trophies (350) titles, MVPs, the other honors, the trophies on the shelf
       fame (250)     followers, the league records he holds, Players of the Week
     The greats are invented (the same men every time, from a hash, as the record book's holders are), forty of them
     from 960 down to about 400, with every career retired on this device beside them. */
  const GREAT_N = 40;
  function greats() {
    const out = [];
    for (let i = 0; i < GREAT_N; i++) {
      const h = ((i + 11) * 2654435761) >>> 0;
      out.push({ name: `${PG.media.FIRST[h % PG.media.FIRST.length]} ${PG.NAMES[(h >>> 7) % PG.NAMES.length]}`, v: Math.round(960 - i * 13.5 - (i > 20 ? (i - 20) * 2 : 0)), team: (h >>> 13) % TEAMS.length, past: 1 });
    }
    for (const e of load(HOF, [])) out.push({ name: e.name, v: e.legacy != null ? e.legacy : Math.round((e.score || 0) * 8), team: e.ti != null ? e.ti : 0, hall: 1 });
    return out.sort((a, b) => b.v - a.v);
  }
  function legacy() {
    const m = C.career || {}, qb = C.pos === 'QB', aw = (C.awards || []).map(a => a.name), mvp = aw.filter(n => /MVP/.test(n)).length;
    const peak = Math.max(ovr(), ...(C.hist || []).map(h => h.ovr || 0));
    const book = recordBook(), held = RECS.filter(r => book[r[0]] && book[r[0]].rid && book[r[0]].rid === C.rid).length;
    const fol = (C.social && C.social.fol) || 1000;
    const skill = Math.min(400, Math.max(0, (peak - 60) * 5) + Math.min(150, (qb ? m.pyd || 0 : (m.recyd || 0) * 2) / 300) + Math.min(50, (qb ? m.ptd || 0 : (m.rectd || 0) * 2) * 0.8));
    const troph = Math.min(350, (C.rings || 0) * 60 + mvp * 45 + (aw.length - mvp) * 12 + Object.keys(C.troph || {}).length * 3);
    const fame = Math.min(250, Math.max(0, Math.log10(fol) * 30 - 60) + held * 15 + (C.potw || 0) * 2);
    const parts = [['Skill', Math.round(skill), 400], ['Trophies', Math.round(troph), 350], ['Fame', Math.round(fame), 250]];
    const score = parts.reduce((t, p) => t + p[1], 0), list = greats(), rank = 1 + list.filter(g => g.v > score).length;
    return { score, parts, rank, list };
  }
  function legacyHtml() {
    const L = legacy(), i = L.rank - 1, near = [...L.list.slice(Math.max(0, i - 2), i), { me: 1, name: C.name, v: L.score }, ...L.list.slice(i, i + 2)];
    const where = L.rank <= L.list.length ? `#${L.rank} all time` : `Outside the top ${L.list.length}`;
    return `<div class="lgc"><div class="lgt"><div><small>Legacy</small><b>${L.score}</b></div><span>${where}</span></div>
  <div class="lgb">${L.parts.map(([l, v, mx]) => `<div><small>${l}</small><i><u style="width:${Math.round(v / mx * 100)}%"></u></i><em>${v}</em></div>`).join('')}</div>
  <ol class="lgl" start="${Math.max(1, L.rank - Math.min(2, i))}">${near.map(g => `<li class="${g.me ? 'you' : ''}"><span>${esc(g.name)}${g.me ? ' (you)' : g.hall ? ' \u00b7 your hall' : ''}</span><b>${g.v}</b></li>`).join('')}</ol></div>`;
  }

  function showRetire() {
    const m = C.career, fame = fameCase();
    scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Back</button><h1 class="sm">Career <em>so far</em></h1>
  <div class="pc" style="--c:${team(C.team).c1};margin-top:14px"><div><h3 style="--n:${longWord(C.name)}">${esc(C.name)}</h3><p>#${C.num} · ${POS[C.pos].label} · age&nbsp;${age()}<br>${C.season} season${C.season>1?'s':''} · ${m.g} games · ${rank()}</p></div><div class="ovr">${ovr()}<small>OVR</small></div></div>
  <div class="nx"><small>Career totals</small><h4>${line(m)}</h4><div class="sdn" style="margin:8px 0 0"><span><b>${C.rings}</b>Title${C.rings===1?'':'s'}</span><span><b>${(C.awards||[]).length}</b>Honor${(C.awards||[]).length===1?'':'s'}</span><span><b>${short(C.xpTotal)}</b>XP</span><span><b>${money(C.cash || 0)}</b>Salary</span></div></div>
  <div class="nx"><small>Hall of fame case</small><h4>${fame.verdict}</h4>
  <div class="trust" style="margin:8px 0 6px"><span>Score · 100 is a first-ballot career</span><b>${fame.score}</b><div class="bar"><i style="width:${Math.min(100,fame.score)}%"></i></div></div>
  <div class="fmp">${fame.parts.map(([l,v])=>`<span><b>${v}</b>${l}</span>`).join('')}</div></div>
  ${historyHtml()}${trophiesHtml()}
  ${legacyHtml()}<button class="go" id="keep">Keep playing</button><div class="stack"><button class="btn2" id="rt">Retire · put it to the hall of fame vote</button><button class="btn2 warn" id="nc">Erase and start a new career</button></div>
  <p class="note">Either way this career ends, and it cannot be undone. Retiring keeps it in the hall of fame; erasing does not. Your other saved careers are not touched.</p></div>`;
    let erase = false;  // erasing loses the career for good: the first tap asks, the second erases
    $('#nc').onclick = () => {
      if (!erase) {
        erase = true;
        $('#nc').textContent = 'Sure? Tap again to erase it';
        return;
      }
      dropSave(C.sid);
      C = null;
      try {
        localStorage.removeItem(KEY);
      } catch (_) {}
      showCreate();
    };
    $('#keep').onclick = $('#bk').onclick = () => showHub('up');
    $('#rt').onclick = () => {
      const tm = C.team, e = retireToHall();
      if (e.inducted && PG.milestones) PG.milestones.earn('hof');
      dropSave(C.sid);
      C = null;
      try {
        localStorage.removeItem(KEY);
      } catch (_) {}
      // voted in: the induction on a stage first (your bust unveiled), then the hall
      if (e.inducted && PG.cinema) PG.cinema('hof', { team: tm, name: e.name, num: e.num, pos: e.pos, seasons: e.seasons, rings: e.rings, verdict: e.verdict, cls: e.cls }, () => showHall(e));
      else showHall(e);
    };
  }

  /* the ceremony: every award, who won it and who else was up for it */
  /* Awards night as a ceremony: the honors are read out from the smallest to the biggest (the statistical title
     first, the MVP last). Each card starts sealed with its nominees on it; the stadium announcer introduces the award,
     a drum roll, then the winner's name comes up to applause, louder and with a fanfare when it is you. "Reveal all"
     opens every card at once, and Continue works at any point. With the sound off the cards open on a timer. */
  const AW_CLIP = a => (/^League MVP/.test(a) ? 'mvp' : /^Championship/.test(a) ? 'fmvp' : /^Offensive/.test(a) ? 'opoy' : /^Rookie/.test(a) ? 'roy' : /^All-League/.test(a) ? 'all' : /^Second-team/.test(a) ? 'all2' : /^Comeback/.test(a) ? 'cpoy' : /^Man of the Year/.test(a) ? 'moty' : 'title');
  const AW_SAY = { mvp: 'And now, the league’s Most Valuable Player. The winner is...', opoy: 'The Offensive Player of the Year award goes to...', roy: 'This year’s Rookie of the Year is...',
    all: 'Named to this year’s All-League team...', all2: 'And on the All-League second team...', cpoy: 'The Comeback Player of the Year is...', moty: 'For his work in the community, this year’s Man of the Year is...', fmvp: 'The Championship Game MVP is...', title: 'This season’s statistical champion at the position is...' };

  function showAwards(then) {
    const po = C.po, list = (po.night || []).slice().reverse(), mine = list.filter(x => x.w.me);
    if (mine.length && PG.cinema && !po.awScene) {
      // an award of your own: you on the stage with it first, once, then the night's list
      po.awScene = 1;
      persist();
      return PG.cinema('award', { team: C.team, name: C.name, num: C.num, pos: C.pos, award: mine[0].a, season: C.season }, () => showAwards(then));
    }
    po.nightSeen = true;
    persist();
    const who = x => `${esc(x.name)} <span class="aw-t">${x.ab}${x.me ? ' · you' : x.riv ? ' · your rival' : ''}</span>`;
    const noms = x => [x.w, ...x.n].map(n => esc(n.name) + (n.me ? ' (you)' : '')).sort().join(', ');
    scr.innerHTML = `<div class="menu solid fill awm" id="awn"><h1 class="sm">Awards <em>night</em></h1>
  <p class="tag">Season ${C.season} is in the books. The league hands out its awards.</p>
  ${PG.hero ? PG.hero(TEAMS[C.team], true, C.num, C.look, `<b>${esc(C.name)}</b> season ${C.season}`) : ''}
  ${list.map((x, k) => `<div class="nx aw sealed" data-k="${k}"><small>${esc(x.a)}</small><h4 class="aw-w">${who(x.w)}</h4><p class="aw-s">Nominees: ${noms(x)}</p>
  <p class="aw-r">${x.stat ? esc(x.stat) + ' · ' : ''}${x.n.length ? 'Also nominated: ' + x.n.map(who).join(', ') : ''}${x.xp ? `<br><b>+${fmt(x.xp)} XP</b>` : ''}</p></div>`).join('')}
  ${po.rival ? `<p class="note">${esc(po.rival)}</p>` : ''}
  <div class="stack"><button class="btn2" id="awall">Reveal all</button><button class="go" id="awgo" style="margin-top:0">Continue</button></div></div>`;
    const root = $('#awn'), cards = [...scr.querySelectorAll('.nx.aw')], A = PG.audio;
    let i = 0, live = true;
    const here = () => live && document.body.contains(root);
    const open = (k, loud) => {
      const card = cards[k], x = list[k];
      if (!card || !card.classList.contains('sealed')) return;
      card.classList.remove('sealed', 'calling');
      if (x.w.me) card.classList.add('won');
      if (loud) {
        PG.snd('applause', { level: x.w.me ? 0.85 : 0.5, dur: x.w.me ? 3.4 : 2.2 });
        if (x.w.me) PG.snd('fanfare');
      }
    };
    const step = () => {
      if (!here()) return;
      if (i >= list.length) {
        if (A && A.pa) A.pa('Congratulations to all of this year’s winners.', { announcer: true, anywhere: true, wait: 0.6, clips: ['pa.aw.close'] });
        $('#awall').hidden = true;
        return;
      }
      const k = i, key = AW_CLIP(list[k].a), len = A && A.pa ? A.pa(AW_SAY[key], { announcer: true, anywhere: true, wait: 0.1, clips: ['pa.aw.' + key] }) : 0;
      cards[k].classList.add('calling');
      cards[k].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const roll = len ? len * 1000 + 150 : 900;
      setTimeout(() => {
        if (!here()) return;
        PG.snd('roll', { dur: 0.9 });
        setTimeout(() => {
          if (!here()) return;
          open(k, true);
          i++;
          setTimeout(step, 1500);
        }, 950);
      }, roll);
    };
    const first = A && A.pa ? A.pa('Ladies and gentlemen, welcome to the league’s awards night.', { announcer: true, anywhere: true, wait: 0.3, clips: ['pa.aw.open'] }) : 0;
    setTimeout(step, first ? first * 1000 + 600 : 500);
    $('#awall').onclick = () => {
      live = false;  // the ceremony stops; every card opens, with one round of applause
      cards.forEach((_, k) => open(k, false));
      PG.snd('applause', { level: mine.length ? 0.8 : 0.5, dur: 2.4 });
      if (mine.length) PG.snd('fanfare');
      $('#awall').hidden = true;
    };
    $('#awgo').onclick = () => {
      live = false;
      (then || (() => C.po.star && !C.po.star.done ? showStarInvite() : showHub('home')))();
    };
  }

  /* ---------- the all-star game ----------
     The conferences' best, one side against the other, after the season, in all-star colors: no standings, no stats
     on the season line, pride and XP. The two all-star sides join the league only while the game is played (added to
     the team list as it starts, taken off as it ends), so tables, pickers and the schedule never see them. They are
     marked custom, so the booth leaves their names out (it has no recordings of them). */
  const STAR_SIDES = [
    { city: 'Union', name: 'All-Stars', ab: 'UNI', c1: '#2a4fb0', c2: '#f2f5fa', ovr: 93, conf: 0, div: 0, style: 0, vo: null, clim: null, custom: true, star: true },
    { city: 'Frontier', name: 'All-Stars', ab: 'FRO', c1: '#a8322a', c2: '#f2f5fa', ovr: 93, conf: 1, div: 0, style: 1, vo: null, clim: null, custom: true, star: true }];
  const starOff = () => {
    for (let i = TEAMS.length - 1; i >= 0; i--) if (TEAMS[i] && TEAMS[i].star) TEAMS.splice(i, 1);
  };

  function showStarInvite() {
    starOff();
    const st = C.po.star, conf = PG.data.CONF[st.conf], other = PG.data.CONF[1 - st.conf], won = (C.po.night || []).filter(x => x.w && x.w.me).map(x => x.a);
    scr.innerHTML = `<div class="menu solid fill"><h1 class="sm">All-Star <em>Game</em></h1>
  <p class="tag">Season ${C.season}: the ${esc(conf)}'s best against the ${esc(other)}'s, and you are one of them.</p>
  <div class="mcard star"><div class="ssd" style="--c:${STAR_SIDES[st.conf].c1}"><b>${STAR_SIDES[st.conf].ab}</b><small>${esc(conf)}</small></div><i>vs</i><div class="ssd" style="--c:${STAR_SIDES[1 - st.conf].c1}"><b>${STAR_SIDES[1 - st.conf].ab}</b><small>${esc(other)}</small></div></div>
  ${PG.hero ? PG.hero(STAR_SIDES[st.conf], true, C.num, C.look, `<b>${esc(C.name)}</b> #${C.num} · ${C.pos}`) : ''}
  <div class="sdn"><span><b>${won.length || '\u2013'}</b>${won.length === 1 ? 'Honor' : 'Honors'}</span><span><b>${C.allstars || 0}</b>Times before</span><span><b>+${fmt(400)}</b>To play</span></div>
  ${won.length ? `<p class="note">${won.map(esc).join(', ')}</p>` : ''}
  <button class="go" id="sgo">Play the All-Star Game</button><button class="btn2" id="sno" style="margin-top:8px">Not this year</button></div>`;
    $('#sgo').onclick = playStar;
    $('#sno').onclick = () => {
      st.done = 'skipped';
      persist();
      showHub('home');
    };
  }

  function playStar() {
    const st = C.po.star, n = (starOff(), TEAMS.length);
    TEAMS.push(STAR_SIDES[0], STAR_SIDES[1]);
    const a = n + st.conf, b = n + 1 - st.conf;
    PG.snd('whistle');
    PG.startGame({ a, b, ql: C.ql, mode: 'career', lock: POS[C.pos].role, hero: hero(), ovr: [93, 93], diff: PG.lvlOf(C), share: share(), env: { time: 'night', weather: 'clear', roof: true }, line: chip,
      onEnd: r => starEnd(r),  // the field stays behind the result, as after any game; the two sides leave with it (Continue)
      onQuit: () => {
        PG.toMenu();
        starOff();
        showHub('home');
      } });
  }

  function starEnd(r) {
    const st = C.po.star, m = r.my, [us, them] = r.score, won = us > them, [pts, grade] = gradeOf(m, won, 0);
    const items = xpFor(m, won).filter(([l]) => l !== 'Game played').map(([l, v]) => [l, Math.round(v * 0.5)]);
    items.unshift(['All-Star Game', 400]);
    if (won) items.push([`The ${PG.data.CONF[st.conf]} won`, 250]);
    const mvp = won && pts >= 6;  // the game's most valuable player: a winning side's best day
    if (mvp) {
      items.push(['All-Star Game MVP', 600]);
      (C.awards || (C.awards = [])).push({ name: 'All-Star Game MVP', season: C.season });
    }
    const xp = items.reduce((t, [, v]) => t + v, 0);
    C.xp += xp;
    C.xpTotal += xp;
    C.allstars = (C.allstars || 0) + 1;
    st.done = true;
    st.score = [us, them];
    persist();
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>${won ? 'All-Star win' : us === them ? 'All-Star tie' : 'All-Star Game'}</b><span>${STAR_SIDES[st.conf].ab} ${us} \u00b7 ${STAR_SIDES[1 - st.conf].ab} ${them}</span></div>
  <div class="rs"><i class="${won ? 'w' : us === them ? 't' : 'l'}"><small>Grade</small>${grade}</i><div><b>${us}\u2013${them} <em>${won ? 'Win' : us === them ? 'Tie' : 'Loss'}</em></b><span>${line(m)}</span></div></div>
  ${mvp ? '<p class="note hi rec">All-Star Game MVP.</p>' : ''}
  <ul class="gl">${items.map(([l, v]) => `<li><span>${esc(l)}</span><b>+${fmt(v)}</b></li>`).join('')}<li class="tot"><span>XP earned</span><b>+${fmt(xp)}</b></li></ul>
  <p class="note">All-Star selections: ${C.allstars}. The game counts for no standings and no season line.</p>
  <button class="go dock" id="rc">Continue</button></div>`;
    $('#rc').onclick = () => {
      PG.toMenu();  // off the field first: it is drawn from the team list the two sides are about to leave
      starOff();
      showHub('home');
    };
  }

  /* ---------- the hall of fame ----------
     Every career that is retired (not erased) is put to the vote and kept here for good, on this device. The case is
     fameCase(); 70 gets you in. */
  const HOF = 'pg.hof';

  function retireToHall() {
    const fame = fameCase(), hall = load(HOF, []), t = team(C.team);
    const e = { name: C.name, num: C.num, pos: POS[C.pos].label, team: `${t.city} ${t.name}`, ti: C.team, look: C.look || null, c1: t.c1, seasons: C.season, age: age(), games: C.career.g, line: line(C.career), rings: C.rings,
      honors: (C.awards || []).map(a => a.name), score: fame.score, verdict: fame.verdict, inducted: fame.score >= 70, cls: hall.length + 1, legacy: legacy().score };
    hall.push(e);
    save(HOF, hall);
    return e;
  }

  function showHall(fresh) {
    const hall = load(HOF, []).slice().sort((a, b) => (b.inducted - a.inducted) || b.score - a.score), ins = hall.filter(e => e.inducted).length;
    const honors = e => {
      const n = {};
      for (const h of e.honors || []) n[h] = (n[h] || 0) + 1;
      return Object.entries(n).map(([k, v]) => v > 1 ? `${v}x ${k}` : k).join(', ');
    };
    const star = hall.find(e => hofTeam(e) >= 0);  // the best career whose team is still in the league stands at the top
    scr.innerHTML = `<div class="menu solid fill hallp"><button class="back" id="bk">‹ Back</button><h1 class="sm">Hall of <em>fame</em></h1>
  <p class="tag">Retire a career to put it to the vote: a case of 70 gets in.</p>
  ${hall.length ? `<div class="sdn hst"><span><b>${ins}</b>Enshrined</span><span><b>${hall.length - ins}</b>Retired</span><span><b>${hall[0].score}</b>Best case</span><span><b>70</b>To get in</span></div>` : ''}
  ${star && PG.hero ? PG.hero(TEAMS[hofTeam(star)], true, star.num, star.look, `<b>${esc(star.name)}</b> ${star.inducted ? 'Hall of famer' : 'case ' + star.score}`) : ''}
  ${fresh ? `<div class="nx aw${fresh.inducted ? ' won' : ''}"><small>The vote · class of ${fresh.cls}</small><h4>${fresh.inducted ? `${esc(fresh.name)} is a hall of famer` : `${esc(fresh.name)} falls short`}</h4>
  <p>${esc(fresh.verdict)} · case ${fresh.score}${fresh.inducted ? '' : ' of the 70 it takes'}</p></div>` : ''}
  ${hall.length ? hall.map(e => `<div class="pc hof${hofKit(e) ? ' k' : ''}" style="--c:${e.c1}">${hofKit(e)}<div><h3>${esc(e.name)}</h3><p>#${e.num} · ${esc(e.pos)} · ${esc(e.team)}<br>${esc(e.line)}${e.honors && e.honors.length ? `<br>${esc(honors(e))}` : ''}</p><div class="pcc"><span>${e.seasons} season${e.seasons === 1 ? '' : 's'}</span><span>${e.games} game${e.games === 1 ? '' : 's'}</span><span>${e.rings} title${e.rings === 1 ? '' : 's'}</span>${e.age ? `<span>retired at ${e.age}</span>` : ''}</div></div><div class="ovr">${e.score}<small>${e.inducted ? 'HOF' : 'CASE'}</small></div></div>`).join('')
    : '<p class="note">Nobody yet.</p>'}
  ${'<div class="pc hof ghost" aria-hidden="true"><i></i></div>'.repeat(Math.max(0, 3 - hall.length))}
  ${fresh ? '<button class="go" id="hnew">Start a new career</button>' : ''}</div>`;
    $('#bk').onclick = fresh ? () => showCreate() : () => PG.showMenu();
    if ($('#hnew')) $('#hnew').onclick = showCreate;
    if (fresh && fresh.inducted) PG.snd('fanfare');
  }

  /* free agency: when your contract has run out, every team makes an offer and you choose one */
  /* the offers stay put while you look at them (asking for more changes one, a team that walks is gone) */
  let faOffers = null;
  function showFreeAgency() {
    if (!faOffers || faOffers.season !== C.season) {
      const offers = TEAMS.map((_, i) => Object.assign(offerFrom(i), { inc: incOf(i), asked: false, gone: false }));
      faOffers = { season: C.season, offers, show: [C.team, ...TEAMS.map((_, i) => i).filter(i => i !== C.team).sort((a, b) => offers[b].pay - offers[a].pay).slice(0, 7)] };  // your team and the seven that want you most
    }
    const { offers, show } = faOffers;
    scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Back</button><h1 class="sm">Contract <em>offers</em></h1>
  <p class="tag">Your team and the seven that want you most. Ask each for more once: they may raise it, or walk away.</p>
  <div class="offers">${show.map(i=>{const t=TEAMS[i],o=offers[i],inc=INCENT[o.inc];return o.gone?`<div class="ofr gone" style="--c:${t.c1}"><b>${t.city} ${t.name}</b><span>Walked away</span></div>`:`<div class="ofr${i===C.team?' on':''}" style="--c:${t.c1}"><b>${t.city} ${t.name}${i===C.team?' · re-sign':''}</b><u aria-label="Team rating ${C.ovrs[i]}">${C.ovrs[i]}</u><span>${o.years} season${o.years>1?'s':''} · ${money(o.pay)} · +${fmt(o.xp)} XP · <em class="rl">${o.role}</em></span><span class="inc">Bonus: ${incTxt(o.inc)}, +${fmt(inc[1])} XP</span><div class="ofb"><button class="btn2 on" data-sign="${i}">Sign</button>${o.asked?'':`<button class="btn2" data-ask="${i}">Ask more</button>`}</div></div>`}).join('')}</div>
  <p class="note">The number is the team's rating; the role is where their coach would put you on day one.</p></div>`;
    $('#bk').onclick = () => showHub('home');
    scr.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => {
      const i = +b.dataset.ask, o = offers[i], rank = show.indexOf(i);
      o.asked = true;
      // the teams that want you most (and your own, which knows you) are the likeliest to move
      if (Math.random() < (i === C.team ? 0.55 + (C.trust - 60) * 0.01 : 0.65 - rank * 0.05)) {
        o.pay = Math.round(o.pay * 1.1 * 10) / 10;
        o.xp = Math.round(o.xp * 1.1 / 10) * 10;
        PG.toast(`The ${TEAMS[i].name} raise their offer`);
      } else if (Math.random() < 0.5) {
        o.gone = true;
        PG.toast(`The ${TEAMS[i].name} walk away`);
      } else PG.toast(`The ${TEAMS[i].name} hold firm`);
      PG.snd('tick');
      showFreeAgency();
    });
    scr.querySelectorAll('[data-sign]').forEach(b => b.onclick = () => {
      const i = +b.dataset.sign, o = offers[i], moved = i !== C.team, old = C.team;
      faOffers = null;
      if (moved) {
        C.trust = o.trust;
        C.movedTeam = 1;
      }
      C.team = i;
      C.deal = { years: o.years, left: o.years, pay: o.pay, inc: o.inc };
      C.xp += o.xp;
      C.xpTotal += o.xp;
      C.season++;
      initSeason();
      C.coach = moved ? `Welcome to ${TEAMS[i].city}. ${{ Starter: 'You are my starter. Play like it.', Rotation: 'You will play, and the starting job is there to be won.', Backup: 'You are behind good players here. Practice hard and take your chances.' }[o.role]}`
        : 'Glad you are staying. Same deal as ever: the job is earned every week.';
      addToFeed(PG.media.dealPosts({ moved, old, name: C.name, num: C.num, pos: C.pos, team: i, years: o.years, money: money(o.pay), fol: social().fol }));
      addNews([{ s: C.season, w: 'Free agency', k: 'deal', t: i, x: moved ? `${C.name} signs with the ${team(i).name}: ${o.years} season${o.years > 1 ? 's' : ''}, ${money(o.pay)} a year.` : `${C.name} re-signs with the ${team(i).name}: ${o.years} season${o.years > 1 ? 's' : ''}, ${money(o.pay)} a year.` }]);
      persist();
      showHub('up');
      PG.banner(moved ? 'Signed' : 'Re-signed', `${esc(C.name)}, ${o.years} season${o.years>1?'s':''} with the ${full(i)}`, 2600);
    });
  }

  /* your player in his team's home uniform, when the 3D renderer is running */
  /* a hall-of-famer in the kit he retired in (found by the team's name, so an entry from before the team was renamed
     keeps its plain card) */
  /* the team's step-and-repeat wall behind the podium (the press cutscene has one): its short name and its name in
     the second color, faint, over a dark wash of the first */
  function wallCss() {
    const t = TEAMS[C.team], x = s => String(s).replace(/[&<>"']/g, ''), nm = x(t.name).toUpperCase(), ab = x(t.ab);
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='230' height='80'><g font-family='Arial,Helvetica,sans-serif' font-weight='800' fill='${t.c2}' fill-opacity='.08'><text x='10' y='30' font-size='20'>${ab}</text><text x='66' y='30' font-size='13'>${nm}</text><text x='10' y='70' font-size='13'>${nm}</text><text x='150' y='70' font-size='20'>${ab}</text></g></svg>`;
    const dark = k => !/^#[0-9a-f]{6}$/i.test(t.c1) ? '#151f33' : '#' + [1, 3, 5].map(i => Math.round(parseInt(t.c1.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');  // the first color toward black
    return `--wall:url(&quot;data:image/svg+xml,${encodeURIComponent(svg)}&quot;);--w1:${dark(0.42)};--w2:${dark(0.18)}`;
  }

  /* you at the podium in front of the wall: your picture behind a lectern with the team's short name and four
     microphones; it takes the room a tall phone has and is left out on a short one (css) */
  function podium() {
    const t = TEAMS[C.team], ab = String(t.ab).replace(/[&<>"']/g, '');
    const mic = (x1, x2, y) => `<path d="M${x1} 58L${x2} ${y + 8}" stroke="#4b5363" stroke-width="2.4"/><rect x="${x2 - 5}" y="${y - 6}" width="10" height="15" rx="5" fill="#1d2129" stroke="#59606e" stroke-width="1.2"/>`;
    const me = PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(t, true, C.num, C.look || null, 600) : null;  // you, behind it
    return `<div class="podsc" aria-hidden="true">${me ? `<img src="${me}" alt="">` : ''}<i class="pod"><svg viewBox="0 0 160 112">${mic(64, 50, 20)}${mic(74, 68, 12)}${mic(86, 92, 12)}${mic(96, 110, 20)}
      <path d="M46 62h68l-9 50H55z" fill="${t.c1}"/><path d="M46 62h68l-9 50H55z" fill="#000" fill-opacity=".35"/><rect x="40" y="55" width="80" height="9" rx="2" fill="#2a303c"/>
      <text x="80" y="92" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="15" fill="${t.c2}">${ab}</text></svg></i></div>`;
  }

  const hofTeam = e => e.ti != null && TEAMS[e.ti] && `${TEAMS[e.ti].city} ${TEAMS[e.ti].name}` === e.team ? e.ti : TEAMS.findIndex(t => `${t.city} ${t.name}` === e.team);
  function hofKit(e) {
    const ti = hofTeam(e);
    const url = ti >= 0 && PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(TEAMS[ti], true, e.num, e.look || null) : null;
    return url ? `<img class="kit" src="${url}" alt="">` : '';
  }

  function kit() {
    const url = PG.r3d && PG.r3d.portrait ? PG.r3d.portrait(TEAMS[C.team], true, C.num, C.look || null) : null;
    return url ? `<img class="kit" src="${url}" alt="">` : '';
  }

  /* A player who is not starting may ask out once a season: the weakest other team always has room for a starter. */
  const canTrade = () => roleOf()[1] !== 'Starter' && C.phase === 'reg' && C.tradeSeason !== C.season;
  const tradeTo = () => TEAMS.map((_, i) => i).filter(i => i !== C.team).sort((a, b) => C.ovrs[a] - C.ovrs[b])[0];

  /* The re-count. Careers that finished a season under the old voting (your grades against their numbers) have that
     season's MVP and Offensive Player of the Year voted again under the new rules, once, when the hub opens: exactly
     when the season is still on its closing screen, or from the record book's line and record when the next one has
     begun. An award you win is added with its XP, to your honors, the record book and the awards night card. */
  function recount() {
    if (!C || C.pre || !C.hist) return;
    const exact = C.phase === 'done' && !!C.po, h = C.hist.find(x => x.season === (exact ? C.season : C.season - 1));
    if (!h || (C.recounted || []).includes(h.season)) return;
    C.recounted = (C.recounted || []).concat(h.season);
    const have = n => (C.awards || []).some(a => a.season === h.season && a.name === n), keep = { stats: C.stats, season: C.season, tab: C.tab }, won = [];
    try {
      if (!exact) {
        // the season as the record book has it: the line, the games, the team's record (the others' records are not kept)
        const n = (re, k = 1) => {
          const x = h.line.match(re);
          return x ? +x[k] : 0;
        };
        const m = C.pos === 'QB' ? { comp: n(/(\d+)\/(\d+)/), att: n(/(\d+)\/(\d+)/, 2), pyd: n(/, (\d+) yds/), ptd: n(/(\d+) TD/), pint: n(/(\d+) INT/), car: n(/(\d+) car/), ryd: n(/car, (-?\d+) yds/) }
          : { rec: n(/(\d+) rec/), recyd: n(/rec, (\d+) yds/), rectd: n(/(\d+) TD/), tgt: n(/(\d+) targets/), car: n(/(\d+) car/), ryd: n(/car, (-?\d+) yds/) };
        const [w, l, t] = String(h.rec || '').split('-').map(Number);
        C.stats = { ...ZERO(), ...m, g: h.g || 10 };
        C.season = h.season;
        C.tab = TEAMS.map((_, i) => i === C.team ? { w: w || 0, l: l || 0, t: t || 0 } : { w: 5, l: 5, t: 0 });
      }
      const avg = Math.max(0, GRADES.indexOf(h.grade));
      for (const [name, xp] of [['League MVP', 1200], ['Offensive Player of the Year', 800]]) if (!have(name) && vote(name, avg)[0].me) won.push([name, xp, lineAt(C.stats, C.pos)]);
    } finally {
      Object.assign(C, keep);
    }
    if (!won.length) return persist();
    let xp = 0;
    for (const [name, gain, stat] of won) {
      xp += gain;
      C.awards = (C.awards || []).concat({ season: h.season, name });
      h.awards = (h.awards || []).concat(name);
      if (exact) {
        C.po.awards = (C.po.awards || []).concat(name);
        const card = (C.po.night || []).find(x => x.a === name);
        if (card) Object.assign(card, { w: { name: C.name, ab: TEAMS[C.team].ab, pos: C.pos, me: true }, xp: gain, stat, n: card.n.filter(x => !x.me).slice(0, 2) });
      }
    }
    C.xp += xp;
    C.xpTotal += xp;
    C.recountNote = `The league re-counted the votes for season ${h.season}: ${won.map(w => w[0]).join(' and ')} ${won.length > 1 ? 'are' : 'is'} yours. +${fmt(xp)} XP.`;
    checkTrophies();
    persist();
  }

  function showHub(tab) {
    PG.rosterYear = Math.max(0, (C.season || 1) - 1);  // the league's rosters are the ones of this season
    /* the week's round-up first, once a week (2.9): Players of the Week, the MVP race, the leaders */
    if (C.recapW != null && C.recapW !== C.recapSeen && PG.honors && PG.honors.recapHtml) {
      const w = C.recapW, body = PG.honors.recapHtml(C, w, honOpt());
      C.recapSeen = w;
      persist();
      if (body) {
        scr.innerHTML = `<div class="menu solid fill"><h1 class="sm">Week ${w + 1} <em>recap</em></h1>${body}<button class="go" id="rcn">Continue</button></div>`;
        $('#rcn').onclick = () => showHub(tab);
        return;
      }
    }
    if (C.cut && !C.cut.done && C.phase === 'reg') return showReleased();
    /* a new season opens on its chapter's card (2.23), once */
    if (!C.pre && C.phase === 'reg' && !C.log.length) {
      const c = chapter();
      if (C.chap.shown !== C.season) {
        C.chap.shown = C.season;
        persist();
        scr.innerHTML = `<div class="menu solid fill cho"><small>Season ${C.season} \u00b7 your chapter</small><h1 class="sm">${CHAP_NAME[c.stage]}</h1>
  ${PG.hero ? PG.hero(TEAMS[C.team], true, C.num, C.look, `<b>${esc(C.name)}</b> ${esc(full(C.team))}`) : ''}<p class="chl">${esc(chapLine(c))}</p>
  <div class="chap">${c.list.map(g => `<div class="cg"><span>${esc(g.d)}</span><em>+${CHAP_XP} XP</em></div>`).join('')}${CHAP_STAKE[c.stage] ? `<p class="chs">${esc(CHAP_STAKE[c.stage])}</p>` : ''}</div>
  <button class="go" id="chgo">Start the season</button></div>`;
        PG.snd('fanfare');
        $('#chgo').onclick = () => showHub(tab);
        return;
      }
    }
    recount();
    const note = C.recountNote;  // said once: on this visit to the hub, with a fanfare
    if (note) {
      delete C.recountNote;
      persist();
      PG.banner(note.match(/: (.*?) (is|are) yours/)[1], `Season ${note.match(/season (\d+)/)[1]} · re-counted`, 3600);
      PG.snd('fanfare');
    }
    if (C.autoXp) {
      // the auto XP spender is on: whatever was earned since the last visit is spent, and said once
      const s0 = slots(), got = autoSpend();
      if (got) {
        checkTrophies();
        persist();
        PG.banner(slots() > s0 ? 'New ability slot' : 'XP spent for you', slots() > s0 ? 'Pick one on the Upgrade tab' : autoTxt(got), 3000);
      }
    }
    if (!C.pre) {
      chapterPay();
      promoteChapter();
    }
    if (PG.media && PG.media.nick) PG.media.nick(C.nick);  // the feed's name for him
    if (!tab || tab === 'up') tab = 'home';  // the hub opens on Home: what is next, and what needs an answer
    const t = team(C.team);
    let sure = false;  // the trade button has been tapped once
    let setOpen = false;  // the game settings are folded away until asked for
    let lookOpen = false;  // and so is the player's look
    const ntGo = n => {
      if (!n) return;
      ntOpen = n.go === 'bell';
      tab = n.go === 'home' ? 'home' : 'social';
      if (n.go === 'dm' || n.go === 'feed') socTab = n.go;
      draw();
    };
    const draw = () => {
      const ntN = C.pre ? 0 : notes().filter(n => n.go === 'dm' || n.go === 'feed').length;  // what waits on the Social tab
      scr.innerHTML = `<div class="menu solid"><button class="back" id="bk">‹ Menu</button>
  <div class="pc${kit()?' k':''}" style="--c:${t.c1}">${kit()}<div><h3 style="--n:${longWord(C.name)}">${esc(C.name)}</h3><p>#${C.num} · ${C.pos} · ${htWt()} · age&nbsp;${age()}<br>${full(C.team)} · Season&nbsp;${C.season}</p><div class="pcc"><span>${esc(C.arch)}</span><span>${rank()}</span>${C.rings?`<span>${C.rings} title${C.rings>1?'s':''}</span>`:''}${C.awards&&C.awards.length?`<span>${C.awards.length} honor${C.awards.length>1?'s':''}</span>`:''}</div></div><div class="ovr"><span data-cu="ovr" data-v="${ovr()}">${ovr()}</span><small>OVR</small></div></div>
  <div class="tabs itabs six stick">${[['home','Home'],['up','Upgrade'],['season','Season'],['news','News'],['social','Social'],['stats','Stats']].map(([k,l])=>`<button data-t="${k}" class="${k===tab?'on':''}">${TAB_ICON[k]}<span>${l}</span>${k==='home'&&tab!=='home'&&(C.ext||weekEvent()||(C.social&&C.social.offer))?'<i class="dotn"></i>':''}${k==='social'&&tab!=='social'&&ntN?`<i class="dotn num">${ntN}</i>`:''}</button>`).join('')}</div>
  ${note ? `<p class="note hi">${esc(note)}</p>` : ''}
  ${tab==='home'?`${nextCard()}
  ${inboxHtml()}
  ${C.ageNote && C.week === 0 && C.phase === 'reg' ? `<p class="note">${esc(C.ageNote)}</p>` : ''}
  ${tilesHtml()}${C.pre?'':midseasonHtml() + chapterHtml() + storySceneHtml(C.chap.stage)}`:tab==='up'?tabUp():tab==='season'?tabSeason():tab==='news'?tabNews():tab==='social'?tabSocial():tabStats()}
  ${tab==='home'?`  <div class="hset${setOpen?' open':''}"><button class="hsum" id="hset" aria-expanded="${setOpen}"><b>Game settings</b><span>${PG.LEVELS[PG.lvlOf(C)]} · ${C.ql/60}-min quarters${C.pos==='WR'?` · ${C.kr===false?'offense only':'returns kicks'}`:''}</span></button>
  ${setOpen?`  <h2>Difficulty</h2>${PG.diffSlider('hd', PG.lvlOf(C))}
  <p class="note">All-Pro pays 20% more XP, Legend 30%.</p>
  ${C.pos==='WR'?`<h2>Special teams</h2><div class="seg" id="hk">${[[1,'Return kicks'],[0,'Offense only']].map(([v,l])=>`<button data-k="${v}" class="${v===(C.kr===false?0:1)?'on':''}">${l}</button>`).join('')}</div>
  ${retHtml()}`:''}
  <h2>Quarter length</h2><div class="seg" id="hq">${[60,120,180].map(q=>`<button data-q="${q}" class="${q===C.ql?'on':''}">${q/60} min</button>`).join('')}</div>
  <h2>Touchdown celebration</h2><div class="seg wrap" id="hc">${['Mix it up',...PG.CELEBS].map((n,i)=>`<button data-c="${i-1}" class="${i-1===(C.celeb??-1)?'on':''}">${n}</button>`).join('')}</div>`:''}</div>
  <div class="hset${lookOpen?' open':''}"><button class="hsum" id="hlook" aria-expanded="${lookOpen}"><b>Your look</b><span>${lookSum()}</span></button>
  ${lookOpen?lookHtml():''}</div>
  <h2>Career</h2><div class="row3${canTrade()?' four':''}"><button class="btn2" id="saves">Careers</button><button class="btn2" id="edt">Edit teams</button>${canTrade()?`<button class="btn2${sure?' on':''}" id="trade">${sure?'Confirm trade':'Ask for a trade'}</button>`:''}<button class="btn2 warn" id="ret">Retire</button></div>
  ${canTrade()?`<p class="note">${sure?`Tap Confirm trade to join the ${full(tradeTo())} as their starter.`:'A trade sends you to the weakest other team as its starter, once a season.'}</p>`:''}`:''}</div>`;
      $('#bk').onclick = PG.showMenu;
      scr.querySelectorAll('[data-mid-focus]').forEach(b => b.onclick = () => {
        if (C.midFocus) return;
        const span = Math.min(3, remainingMatchups().length);
        C.midFocus = { key: b.dataset.midFocus, span, need: Math.min(2, span), used: 0, hits: 0 };
        persist();
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-story]').forEach(b => b.onclick = () => {
        C.storyChoice = { season: C.season, stage: C.chap.stage, reply: +b.dataset.story };
        persist();
        keepScroll(draw);
      });
      if ($('#hset')) $('#hset').onclick = () => {
        setOpen = !setOpen;  // stays as you left it while the hub is open
        keepScroll(draw);
      };
      scr.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
        tab = b.dataset.t;
        sure = false;
        keepScroll(draw);
        // a new page starts at its top: the tabs stay put, the header above them scrolls away as before
        const pg = scr.querySelector('.menu'), bar = scr.querySelector('.tabs.stick');
        if (pg && bar) pg.scrollTop = Math.min(pg.scrollTop, bar.offsetTop);
      });
      const auto = () => {
        const s0 = slots(), got = autoSpend();
        if (!got) return false;
        const tr = checkTrophies();
        persist();
        PG.snd('buy');
        PG.banner(slots() > s0 ? 'New ability slot' : tr.length ? 'Trophy' : 'XP spent', slots() > s0 ? 'Pick one on the Upgrade tab' : tr.length ? tr[0] : autoTxt(got), 2600);
        return true;
      };
      if ($('#axGo')) $('#axGo').onclick = () => {
        if (auto()) keepScroll(draw);
      };
      if ($('#axT')) $('#axT').onclick = () => {
        C.autoXp = !C.autoXp;
        persist();
        if (C.autoXp) auto();
        keepScroll(draw);
      };
      scr.querySelectorAll('.at button').forEach(b => b.onclick = () => {
        const k = b.dataset.k, c = cost(C.attrs[k]), s0 = slots();
        if (C.xp < c || C.attrs[k] >= 99) return;
        C.xp -= c;
        C.attrs[k]++;
        persist();
        PG.snd('buy');
        const tr = checkTrophies();
        if (tr.length) persist();
        keepScroll(draw);
        if (slots() > s0) PG.banner('New ability slot', 'Pick one below', 2200);
        else if (tr.length) PG.banner('Trophy', tr[0], 2200);
      });
      scr.querySelectorAll('.pk button').forEach(b => b.onclick = () => {
        const n = b.dataset.p, cur = (C.perks || []).slice(0, slots()), i = cur.indexOf(n);
        if (i >= 0) cur.splice(i, 1);
        else if (cur.length < slots()) cur.push(n);
        else return;
        C.perks = cur;
        const tr = checkTrophies();
        persist();
        keepScroll(draw);
        if (tr.length) PG.banner('Trophy', tr[0], 2200);
      });
      const pr = $('#prac');
      if (pr) pr.onclick = practice;
      PG.bindDiff($('#hd'), v => {
        C.dl = v;
        persist();
        keepScroll(draw);
      });
      scr.querySelectorAll('#hk button').forEach(b => b.onclick = () => {
        C.kr = b.dataset.k === '1';
        persist();
        keepScroll(draw);
      });
      scr.querySelectorAll('#hq button').forEach(b => b.onclick = () => {
        C.ql = +b.dataset.q;
        pickGoals();
        persist();
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-of]').forEach(b => b.onclick = () => answerOffer(b.dataset.of === 'y', () => keepScroll(draw)));
      scr.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
        answerExt(b.dataset.ex);
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => {
        answerEvent(+b.dataset.ev);
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => {
        newsTab = b.dataset.nt;
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-ld]').forEach(b => b.onclick = () => {
        ldCat = b.dataset.ld;
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => {
        ldConf = b.dataset.lf === '' ? null : +b.dataset.lf;
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-sx]').forEach(b => b.onclick = () => {
        statTab = b.dataset.sx;
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-sy]').forEach(b => b.onclick = () => {
        seaTab = b.dataset.sy;
        keepScroll(draw);
      });
      if (PG.honors) PG.honors.bind(scr, honSt, () => keepScroll(draw));
      if ($('#ntb')) $('#ntb').onclick = () => {
        ntOpen = !ntOpen;
        PG.snd('tick');
        keepScroll(draw);
      };
      scr.querySelectorAll('.ntl [data-nt]').forEach(b => b.onclick = () => ntGo(notes()[+b.dataset.nt]));
      scr.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
        socialPost(b.dataset.sp);
        keepScroll(draw);
      });
      scr.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => {
        const [i, k] = b.dataset.dm.split(':').map(Number);
        answerDm(i, k);
        keepScroll(draw);
      });
      if ($('#golive')) $('#golive').onclick = showLive;
      redrawSoc = tab === 'social' ? () => keepScroll(draw) : null;
      scr.querySelectorAll('[data-sg]').forEach(b => b.onclick = () => {
        schedPick = +b.dataset.sg;
        PG.snd('tick');
        keepScroll(draw);
      });
      const hl = $('#hlook');
      if (hl) hl.onclick = () => {
        lookOpen = !lookOpen;
        keepScroll(draw);
      };
      scr.querySelectorAll('[data-lk] button').forEach(b => b.onclick = () => {
        const k = b.parentNode.dataset.lk;
        C.look = Object.assign({}, C.look, { [k]: k === 'skin' || k === 'ht' ? +b.dataset.v : b.dataset.v });
        persist();
        PG.snd('tick');
        keepScroll(draw);
      });
      const nk = $('#nkgo');
      if (nk) nk.onclick = () => {
        const v = $('#nick').value.replace(NICK_OK, '').replace(/\s+/g, ' ').trim().slice(0, 14);
        if (v) C.nick = v;
        else delete C.nick;
        persist();
        if (PG.media && PG.media.nick) PG.media.nick(C.nick);
        PG.snd('tick');
        keepScroll(draw);
      };
      scr.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
        socTab = b.dataset.st;
        socAll = false;
        keepScroll(draw);
      });
      const sa = $('#socall');
      if (sa) sa.onclick = () => {
        socAll = true;
        keepScroll(draw);
      };
      scr.querySelectorAll('.fwkd summary').forEach(b => b.onclick = () => setTimeout(() => PG.snd('tick'), 0));
      const md = $('#mday');
      if (md) md.onclick = showMediaDay;
      scr.querySelectorAll('#hc button').forEach(b => b.onclick = () => {
        C.celeb = +b.dataset.c;
        persist();
        keepScroll(draw);
      });
      const pl = $('#play');
      if (pl) pl.onclick = play;
      if ($('#psim')) $('#psim').onclick = psWeek;
      const ns = $('#nxs');
      if (ns) ns.onclick = () => {
        C.season++;
        initSeason();
        persist();
        showHub('up');
      };
      const an = $('#an');
      if (an) an.onclick = () => showAwards();
      const asg = $('#asg');
      if (asg) asg.onclick = showStarInvite;
      const fa = $('#fa');
      if (fa) fa.onclick = showFreeAgency;
      const tr = $('#trade');
      if (tr) tr.onclick = () => {
        if (!sure) {
          sure = true;
          return keepScroll(draw);
        }
        const to = tradeTo();
        Object.assign(C, { team: to, trust: 66, tradeSeason: C.season, coach: 'New team, clean slate. You are starting for us: show me why we made the call.' });
        setRival();
        pickGoals();
        persist();
        showHub('up');
        PG.banner('Traded', `${esc(C.name)} goes to the ${full(to)}`, 2600);
      };
      if ($('#ret')) $('#ret').onclick = showRetire;
      if ($('#saves')) $('#saves').onclick = showSaves;
      if ($('#edt')) $('#edt').onclick = () => PG.showTeams(C.team, () => showHub(tab));
    };
    draw();
    ntShow(ntGo);
  }

  const keepScroll = draw => PG.keepScroll(draw);  // redraw without losing the place on the page

  /* ---------- playing a game ---------- */
  /* the name a saved game goes by: this career, season, week, team and opponent */
  const liveTag = opp => `career|${C.sid || C.name}|${C.season}|${C.phase}|${LG.weekNo(C)}|${C.team}|${opp}`;
  const liveNow = () => !!(C && !C.pre && PG.live && PG.live.match(liveTag(nextOpp())));
  function play() {
    const opp = nextOpp();
    PG.snd('whistle');
    const call = C.social && C.social.callout && C.social.callout.team === opp ? C.social.callout.kind : null;
    /* a rival game opens with the two of you face to face at midfield: his words, and yours if you called him out */
    const rivalry = C.rival && C.rival.team === opp ? { name: C.rival.name, quote: rivalSays(), mine: C.social && C.social.callout && C.social.callout.team === opp ? C.social.callout.quote : '' } : null;
    const pt = LG.prime(C), env = gameEnv();
    const tag = liveTag(opp), sv = PG.live && PG.live.match(tag);  // this week's game, left part way: it picks up again (4.03)
    PG.startGame({ ...gameMates(), live: tag, resume: sv || null, a: C.team, b: opp, ql: C.ql, mode: 'career', lock: POS[C.pos].role, hero: hero(), ovr: [C.ovrs[C.team], C.ovrs[opp] - (oppInj(opp) ? oppInj(opp).pen : 0)], diff: PG.lvlOf(C), share: share(), callout: call, rivalry, title: C.phase === 'final',
      away: !LG.home(C), kr: retNow(), prime: pt, around: LG.preWeek && LG.full(C) ? LG.preWeek(C) : null, race: LG.race ? LG.race(C) : null, highs: Object.assign({}, C.highs || {}), recs: recsLive(),
      mustWin: C.phase !== 'reg', env, line: chip, goals: m => goals().map(g => ({ d: g.d, ok: !!g.t(m) })), onEnd: r => gameEnd(r, opp), onQuit: () => showHub('up') });
  }

  /* weekly practice: six reps with the first team, no clock, XP for what you do with them */
  function practice() {
    const opp = nextOpp();
    PG.snd('whistle');
    PG.startGame({ ...gameMates(), a: C.team, b: opp, ql: C.ql, mode: 'career', lock: POS[C.pos].role, hero: hero(), ovr: [C.ovrs[C.team], C.ovrs[C.team] - 4], diff: 2, drill: 6, env: { time: 'day', weather: 'clear' }, line: chip,
      onEnd: r => {
        const m = r.my, items = xpFor(m, false).filter(([l]) => l !== 'Game played').map(([l, v]) => [l, Math.round(v * 0.5)]);
        items.unshift(['Practice reps', 80]);
        const xp = items.reduce((t, [, v]) => t + v, 0);
        C.xp += xp;
        C.xpTotal += xp;
        C.trust = clamp(C.trust + 3, 5, 100);  // the coach notices who shows up
        C.prac = pracKey();
        persist();
        scr.innerHTML = `<div class="sheet"><div class="shd"><b>Practice done</b><span>${line(m)}</span></div>
    <ul class="gl">${items.map(([l,v])=>`<li><span>${l}</span><b>+${fmt(v)}</b></li>`).join('')}<li class="tot"><span>XP earned</span><b>+${fmt(xp)}</b></li></ul>
    <p class="note">Coach trust +3 (now ${C.trust}).</p><button class="go dock" id="rc">Continue</button></div>`;
        $('#rc').onclick = () => {
          PG.toMenu();
          showHub('up');
        }
      },
      onQuit: () => showHub('up') });
  }

  function gameEnd(r, opp) {
    const chapterBefore = chapter();
    let us = r.score[0], them = r.score[1];
    const m = r.my;
    if (C.phase !== 'reg' && us === them) {
      if (rnd() < 0.5) us += 3;
      else them += 3;
    }  // a playoff game cannot end level
    const won = us > them, res = won ? 'W' : us === them ? 'T' : 'L', gl = goals().map(g => ({ d: g.d, ok: !!g.t(m) }));
    const star = r.potg && r.potg.team === 0 && r.potg.role === POS[C.pos].role;  // you were the player of the game
    const beatRival = won && !!C.rival && C.rival.team === opp;
    const base = xpFor(m, won), lv = PG.lvlOf(C), hard = lv >= 3 ? [[`${PG.LEVELS[lv]} bonus`, Math.round(base.reduce((t, [, v]) => t + v, 0) * (lv > 3 ? 0.3 : 0.2))]] : [];
    const items = base.concat(hard, star ? [['Player of the game', 300]] : [], beatRival ? [['Beat your rival', 300]] : []), met = gl.filter(g => g.ok).length, [pts, grade] = gradeOf(m, won, met);
    const prime = LG.prime(C), playoff0 = C.phase !== 'reg', away = !LG.home(C);
    /* The championship game's MVP: the winning side's best man that day (the game names him). Yours: an award, XP,
       and a place in the record book and the Hall of Fame. */
    const titleGame = C.phase === 'final';
    let fmvp = null;
    if (titleGame && us !== them) {
      const side = won ? 0 : 1, w = r.wmvp && r.wmvp.team === side ? r.wmvp : r.potg && r.potg.team === side ? r.potg : null;
      if (w) fmvp = { name: w.name, num: w.num, line: w.line, ab: team(won ? C.team : opp).ab, me: won && w.role === POS[C.pos].role };
    }
    if (fmvp && fmvp.me) items.push(['Championship Game MVP', 1000]);
    /* chemistry after this game: every ball between you and your partner counts */
    const pt = partner(), L = r.mateLog || {}, chem0 = pt ? pt.chem : 0;
    if (pt) {
      // it builds over seasons, not weeks: the gains shrink as it climbs (about 70 after a first season together)
      const up = (0.5 + (L.comp || 0) * 0.4 + (L.yds || 0) / 120 + (L.td || 0) * 1.5) * clamp((100 - pt.chem) / 50, 0.15, 1.2), down = (L.int || 0) * 2 + (L.drop || 0) * 1.2;
      pt.chem = clamp(pt.chem + up - down, 5, 100);
    }
    const dChem = pt ? Math.round(pt.chem) - Math.round(chem0) : 0, snapG = r.pgr && r.pgr.n ? r.pgr : null;
    const inj0 = C.inj;  // what you played through, for the room to ask about
    const streak = k => {
      let n = 0;
      for (let i = C.log.length - 1; i >= 0 && C.log[i].res === k; i--) n++;
      return n;
    };
    if (away && won) items.push(['Won on the road', 100]);  // a win in their building is worth a little more
    if (prime) items.push(['Primetime game', Math.round(base.reduce((t, [, v]) => t + v, 0) * 0.25)]);
    /* Player of the Week in your conference: a win, and an A+ or (one time in three, other men had big weeks too) an A */
    const potw = !playoff0 && won && (grade === 'A+' || (grade === 'A' && rnd() < 0.35)), confName = PG.data.CONF[TEAMS[C.team].conf];
    if (potw) {
      items.push([`${confName} ${C.pos === 'QB' || C.pos === 'WR' ? 'Offensive' : 'Defensive'} Player of the Week`, 400]);
      C.potw = (C.potw || 0) + 1;
    }
    /* Player of the Month: named Player of the Week twice in it. In your first season, Rookie of the Month (the whole
       league's, as the NFL names it) for an A average over the month. Both are decided when your last game of the
       month is over; no dice. */
    const HN = PG.honors, hk = C.pos === 'QB' || C.pos === 'WR' ? 0 : 1, w0 = C.week, mo = HN && !playoff0 ? HN.monthEnd(C, w0) : -1;
    const potm = mo >= 0 && HN.mineIn(C, mo, hk) + (potw ? 1 : 0) >= 2;
    let rotm = null;
    if (mo >= 0 && C.season === 1) {
      const [a, b] = HN.months(C)[mo], gs = C.log.filter(g => (g.season === undefined || g.season === C.season) && g.w >= a && g.w < b).map(g => g.pts).concat(pts), avg = gs.reduce((t, v) => t + v, 0) / gs.length;
      if (gs.length >= 2 && avg >= 7) rotm = `${gs.length} games, an ${GRADES[Math.min(10, Math.round(avg))]} average`;
    }
    if (potm) {
      items.push([`${confName} ${HN.KIND[hk]} Player of the Month`, 600]);
      C.potm = (C.potm || 0) + 1;
    }
    if (rotm) {
      items.push([`${HN.KIND[hk]} Rookie of the Month`, 300]);
      C.rotm = (C.rotm || 0) + 1;
    }
    /* career highs: a single game's best, stat by stat */
    const hi = C.highs || (C.highs = {}), HL = { pyd: 'passing yards', ptd: 'touchdown passes', comp: 'completions', recyd: 'receiving yards', rec: 'catches', rectd: 'touchdown catches', ryd: 'rushing yards', kry: 'kick return yards' }, newHighs = [];
    for (const k in HL) if ((m[k] || 0) > (hi[k] || 0)) {
      if ((hi[k] || 0) > 0) newHighs.push(`${m[k]} ${HL[k]}`);
      hi[k] = m[k];
    }
    /* last week's callout: settled now if this was the team you called out (and dropped if it was not) */
    const so = social(), call = so.callout, callRes = call && call.team === opp ? { ...call, backed: call.kind === 'guarantee' ? won : won && pts >= 5 } : null;
    so.callout = null;
    if (callRes && callRes.backed) items.push([callRes.kind === 'guarantee' ? 'Backed up your guarantee' : 'Backed up your words', CALL_XP[callRes.kind]]);
    const deals = so.deals || [];
    if (deals.length) items.push([deals.length > 1 ? 'Endorsements' : `Endorsement \u00b7 ${deals[0].name}`, deals.reduce((t, d) => t + d.pay, 0)]);
    if (!C.reg) C.reg = { ...C.stats };  // a career begun before the record book: its season so far
    if (!playoff0) for (const k in m) C.reg[k] = (C.reg[k] || 0) + m[k];
    const fell = recordsAfter(m, playoff0);  // league records
    if (fell.length) C.setRec = 1;
    for (const f of fell) items.push([`League record \u00b7 ${f.kind === 'game' ? 'single game' : 'season'} ${f.label.toLowerCase()}`, 500]);
    const focus = C.midFocus;
    if (!playoff0 && focus && focus.used < focus.span && focus.hits < focus.need) {
      focus.used++;
      if (focus.key === 'grade' ? pts >= GRADES.indexOf('B') : met >= 2) focus.hits++;
      if (focus.hits === focus.need) items.push(['Midseason assignment', FOCUS_XP]);
    }
    const xp = items.reduce((t, [, v]) => t + v, 0) + met * GOAL_XP;
    for (const k in m) {
      C.stats[k] = (C.stats[k] || 0) + m[k];
      C.career[k] = (C.career[k] || 0) + m[k];
    }
    C.stats.g++;
    C.career.g++;
    C.xp += xp;
    C.xpTotal += xp;
    /* the coach's view of that game: a B is neutral, better earns trust, worse costs it */
    const role0 = roleOf()[1], t0 = C.trust;
    /* NEUTRAL is what a computer-level player at each position averages (measured with scripted seasons), plus a little:
       play like the computer and trust holds or slips slowly, play better and it climbs. */
    C.trust = clamp(Math.round(C.trust + (pts - NEUTRAL[C.pos]) * 3 + (won ? 1 : 0)), 5, 100);
    if (callRes) {
      // the coach likes a player who backs up his mouth, and hates one who hands the other side a speech
      C.trust = clamp(C.trust + (callRes.backed ? 2 : callRes.kind === 'guarantee' ? -5 : -3), 5, 100);
      if (callRes.backed) so.backed++;
      else so.ate++;
    }
    const retNote = retAfter(m) + injRoll();
    const role1 = roleOf()[1], dTrust = C.trust - t0;
    /* Getting cut (2.27): three regular-season games running as a backup with the coach's trust under 25, and he is
       released (not a first-round pick in his first two seasons: a team does not give up on that money so soon) */
    if (!playoff0) {
      C.lowRun = role1 === 'Backup' && C.trust < 25 ? (C.lowRun || 0) + 1 : 0;
      if (C.lowRun >= 3 && C.log.length >= 2 && !(C.pick && C.pick <= 32 && C.season <= 2) && !C.ps) C.cut = { from: C.team, season: C.season };
    }
    const moved = role1 === role0 ? '' : ROLES.findIndex(r => r[1] === role1) < ROLES.findIndex(r => r[1] === role0) ? ` The coach moves you up: ${role1.toLowerCase()}.` : ` The coach moves you down: ${role1.toLowerCase()}.`;
    const wk = LG.short(C), playoff = C.phase !== 'reg';
    const game = { wk, opp, us, them, res, line: line(m), grade, pts, met, started: role0 === 'Starter', away, w: playoff ? undefined : w0 };
    C.log.push(game);
    C.news = headline(m, won, us, them, opp);
    if (potw) C.news += `. Named the ${confName} Player of the Week`;
    if (potm) C.news += `. ${confName} Player of the Month for ${HN.months(C)[mo][2]}`;
    else if (rotm) C.news += `. Rookie of the Month for ${HN.months(C)[mo][2]}`;
    if (C.rival && C.rival.team === opp && us !== them) C.news += won ? `. ${C.rival.name} left without talking to reporters.` : `. ${C.rival.name}, afterward: \u201cTold you.\u201d`;
    const fin = LG.advance(C, opp, us, them);
    if (HN && !playoff) {
      // your own honors go in the league's book with the real numbers
      const row = l => ({ name: C.name, pos: C.pos, line: l });
      if (potw) HN.mine(C, w0, hk, row(line(m)));
      if (potm) HN.mineMonth(C, mo, hk, row(`${HN.mineIn(C, mo, hk)} times Player of the Week`));
      if (rotm) HN.mineRookie(C, mo, hk, row(rotm));
    }
    let byeNote = '';
    if (C.bye) {
      // your bye week went by without you: a week of rest heals what this game left
      byeNote = ` Week ${C.bye.week + 1} is your bye week.${C.inj ? ' The week off heals ' + C.inj.what.replace(/^a /, 'the ') + '.' : ''}`;
      C.inj = null;
    }
    if (C.phase === 'wc' || C.phase === 'qf' || C.phase === 'semi' || C.phase === 'final' || (fin && fin !== 'Missed the playoffs')) C.madePO = 1;
    if (fin) {
      if (fin === 'Champion') {
        C.rings++;
        if (PG.milestones) PG.milestones.earn('title');
      }
      closeSeason(fin);
      C.po.fmvp = fmvp;  // shown on the season card and at awards night
      if (fmvp && C.po.night) C.po.night.splice(1, 0, { a: 'Championship Game MVP', w: fmvp.me ? { name: C.name, ab: TEAMS[C.team].ab, pos: C.pos, me: true } : { name: fmvp.name, ab: fmvp.ab, pos: '' }, n: [], xp: fmvp.me ? 1000 : 0, stat: fmvp.line || '' });  // read out just before the MVP
      if (fmvp && fmvp.me) {
        C.awards.push({ season: C.season, name: 'Championship Game MVP' });
        C.po.awards = (C.po.awards || []).concat('Championship Game MVP');
        const h = C.hist[C.hist.length - 1];
        if (h && h.season === C.season) h.awards = (h.awards || []).concat('Championship Game MVP');
      }
    } else pickGoals();
    settleStory(game);
    recordChapterProgress(game, chapterBefore);
    newsAfter(wk, fin, !playoff0);
    extensionCheck();
    C.coach = coachSays(m, grade, pts, won, met, role0, role1);
    if (C.cut && !C.cut.done) C.coach = 'This is the hard part of the job. We are letting you go. Keep your phone on.';
    else if (C.lowRun === 2) C.coach += ' One more week like that and we have a decision to make.';
    /* the media: how loud the reaction is, what it does to your following, and what the reporters will ask */
    let weak = '';
    if (C.pos === 'QB') weak = m.pint > 1 ? `${m.pint} interceptions` : m.pint === 1 ? 'an interception' : m.att >= 6 && m.comp / m.att < 0.5 ? `${m.comp} of ${m.att} passing` : '';
    if (C.pos === 'WR') weak = m.tgt >= 3 && m.rec / m.tgt < 0.5 ? `${m.rec} catches on ${m.tgt} targets` : m.tgt === 0 ? 'not one target all day' : m.tgt === 1 ? 'one target all day' : '';
    // coachLine: his first sentence, or the first two when the first is only a word or two ("Solid.")
    const ctx = { name: C.name, num: C.num, pos: C.pos, team: C.team, opp, won, us, them, ot: !!r.ot, title: titleGame, champ: titleGame && won, fmvp, rings: C.rings, m, pts, star, rival: C.rival, rivalGame: !!C.rival && C.rival.team === opp, playoff, callRes, coachName: so.coachName, away, prime, inj: inj0, season: C.season, left: deal().left, seen: C.pressSeen || [], mem: C.mem || (C.mem = []), hype: so.hype, potw: C.potw || 0,
      streakW: won ? streak('W') : 0, streakL: !won && us !== them ? streak('L') : 0,
      coachLine: (C.coach.match(/^[^.!?]{12,}[.!?]|^[^.!?]+[.!?][^.!?]+[.!?]/) || [C.coach])[0].trim(), next: C.phase === 'done' ? null : nextOpp(), week: C.log.length, wk, head: `${wk} \u00b7 ${res} ${us}\u2013${them} vs ${TEAMS[opp].name}`, weak, role0, role1, mates: so.mates,
      roleUp: ROLES.findIndex(r => r[1] === role1) < ROLES.findIndex(r => r[1] === role0),
      wx: r.env && r.env.weather, snap: snapG ? { g: snapAvg(snapG), v: snapG.sum / snapG.n, n: snapG.n, best: snapG.best ? snapG.best[1].toLowerCase() : '' } : null,
      chem: pt ? { first: pt.first, last: pt.last, num: pt.num, role: pt.role, v: pt.chem, L } : null, evt: C.evPost || null, mile: mileOf(m) };
    C.evPost = null;
    const bz = PG.media.buzzOf(ctx), fol0 = so.fol;
    so.hype = clamp(Math.round(so.hype * 0.8 + bz.b * 3 + (callRes ? (callRes.backed ? 12 : -20) : 0)), 0, 100);
    /* followers: a big day brings thousands (more when you are already hyped), a quiet one loses a few, and eating
       your words costs one in twenty-five */
    so.fol = Math.max(300, Math.round(callRes && !callRes.backed ? so.fol * 0.96 : so.fol + (bz.b >= 3 ? so.fol * (0.002 + bz.b * bz.b * 0.0012) * (1 + so.hype / 100) + bz.b * 40 : -so.fol * 0.003)));
    ctx.fol = so.fol;
    ctx.buzz = bz.b;
    ctx.trending = bz.b >= 7.5 || (!!callRes && callRes.backed);
    if (prime) so.hype = clamp(so.hype + 6, 0, 100);  // the nation saw it
    const posts = PG.media.reaction(ctx).concat(endorseWeek()), dFol = so.fol - fol0, mile = MILES.filter(v => fol0 < v && so.fol >= v).pop();
    /* the week's biggest story from around the league, as the league wire tells it */
    const wire = (C.lnews || []).find(n => n.s === C.season && n.w === wk && n.k !== 'you');
    if (wire) posts.splice(Math.min(3, posts.length), 0, { who: 'League Wire', at: 'leaguewire', bio: 'Around the league', kind: 'press', col: '#334155', ver: true, text: wire.x, likes: 400 + Math.round(so.fol / 30), rt: 60 + Math.round(so.fol / 300), rep: 30 + Math.round(so.fol / 500) });
    if (mile) posts.splice(1, 0, myPost(anyOf(['Thank you. Every one of you.', 'Never thought I’d see this. Love y’all.', `${PG.media.short(mile)}. Let’s keep going.`]), 1.5, { t: 'mile', v: PG.media.short(mile) }));
    for (const f of fell) posts.unshift({ who: 'The League', at: 'theleague', bio: 'Official account', kind: 'press', col: '#334155', ver: true,
      text: `A new league record. ${C.name}: ${fmt(f.v)} ${f.label.toLowerCase()} in a ${f.kind}, past ${f.was.name}'s ${fmt(f.was.v)}.`,
      card: { t: 'stat', cells: [[fmt(f.v), f.label], [fmt(f.was.v), 'Old mark']] }, rep: 300 + Math.round(so.fol / 200), rt: 900 + Math.round(so.fol / 60), likes: 6000 + Math.round(so.fol / 8) });
    if (potw) posts.unshift({ who: 'The League', at: 'theleague', bio: 'Official account', kind: 'press', col: '#334155', ver: true, text: `${C.name} is the ${confName} Player of the Week. ${line(m)} against the ${TEAMS[opp].name}.`, rep: 120 + Math.round(so.fol / 400), rt: 300 + Math.round(so.fol / 150), likes: 1800 + Math.round(so.fol / 20) });
    const trophies = checkTrophies();
    persist();
    const NOTE_ICON = {
      rec: '<path d="M8 3h8l-2 6h-4zM12 9a6 6 0 100 12 6 6 0 000-12zM12 13v4"/>',
      hi: '<path d="M4 17l5-5 4 3 7-8M15 7h5v5"/>',
      inf: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.600v.400"/>',
      tro: '<path d="M8 4h8v4a4 4 0 01-8 0zM5 5h3v3a3 3 0 01-3-3zM19 5h-3v3a3 3 0 003-3zM12 12v5M8.500 20h7"/>'
    };
    /* three parts, picked by chips: your game, where the XP came from, and the game itself. `fresh`: the first
       showing opens on the first part; drawn again after watching the play of the game, it stays where it was. */
    const show = fresh => {
      const champ = titleGame && won, notes = [], extra = (moved + retNote + byeNote).trim();
      if (fell.length) notes.push(['rec', `League record${fell.length > 1 ? 's' : ''}: ${fell.map(f => `${fmt(f.v)} ${f.label.toLowerCase()} in a ${f.kind}, past ${esc(f.was.name)}'s ${fmt(f.was.v)}`).join('; ')}.`]);
      if (newHighs.length) notes.push(['hi', `New career high${newHighs.length > 1 ? 's' : ''}: ${newHighs.join(', ')}.`]);
      if (extra) notes.push(['inf', extra]);
      if (trophies.length) notes.push(['tro', `Trophy earned: ${trophies.join(', ')}.`]);
      const gcl = g => (/^[AB]/.test(g) ? 'w' : /^[DF]/.test(g) ? 'l' : '');
      scr.innerHTML = `<div class="sheet" style="max-height:80%"><div class="shd"><b>${champ?'Champions':won?'Victory':res==='T'?'Tie game':'Final'}</b><span>${wk} · ${us}–${them} vs ${team(opp).ab}</span></div>
  ${champ?`<div class="chc" style="--c:${team(C.team).c1};color:${PG.inkOn(team(C.team).c1)}">${TROPHY_ICON}<div><small>Season ${C.season} · league champions</small><b>${esc(full(C.team))}</b><span>${C.rings>1?`Title number ${C.rings}`:'Your first title'}</span></div></div>`:''}
  ${titleGame&&fmvp?`<div class="fmv${fmvp.me?' me':''}"><small>Championship Game MVP</small><b>${fmvp.me?esc(C.name):`#${fmvp.num} ${esc(fmvp.name)}`} <em>${esc(fmvp.ab)}</em></b><span>${esc(fmvp.line||'')}</span>${fmvp.me?'<i>+1,000 XP</i>':''}</div>`:''}
  <div class="rs"><i class="${won?'w':res==='T'?'t':'l'}"><small>Grade</small>${grade}</i><div><b>${us}–${them} <em>${won?'Win':res==='T'?'Tie':'Loss'}</em></b><span>${line(m)}</span></div></div>
  <div class="seg pts" style="margin-top:8px"><button data-j="r0">Your game</button><button data-j="r1">XP · +${fmt(xp)}</button><button data-j="r2">The game</button></div>
  <div data-pt="r0"><div class="trk" style="margin-top:0"><span><b data-cu="res${C.log.length}" data-v="${Math.round(xp)}" data-from="0" data-pre="+">+${fmt(xp)}</b> XP earned</span><span><b>${C.trust}</b> coach trust (${dTrust>=0?'+':''}${dTrust})</span></div>
  ${snapG||pt?`<div class="trk" style="margin-top:6px">${snapG?`<span><b>${snapAvg(snapG)}</b> snap grade · ${snapG.n} snaps</span>`:''}${pt?`<span><b>${Math.round(pt.chem)}</b> chemistry with ${esc(pt.last)} (${dChem>=0?'+':''}${dChem})</span>`:''}</div>`:''}
  ${snapG&&snapG.best?`<div class="bw"><div><i class="${gcl(snapG.best[0])}">${snapG.best[0]}</i><span><small>Best snap</small>${esc(snapG.best[1])}</span></div>${snapG.worst&&snapG.worst!==snapG.best?`<div><i class="${gcl(snapG.worst[0])}">${snapG.worst[0]}</i><span><small>Worst snap</small>${esc(snapG.worst[1])}</span></div>`:''}</div>`:''}
  ${chapterProgressHtml(game)}
  ${storyResultHtml(game)}
  <p class="rsn">${esc(C.news)}</p>
  ${callRes?`<p class="callout ${callRes.backed?'ok':'no'}"><small>${callRes.backed?'You backed it up':'You ate your words'}</small>\u201c${esc(callRes.quote)}\u201d</p>`:''}
  ${notes.length?`<ul class="fct">${notes.map(([k,t])=>`<li class="n-${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${NOTE_ICON[k]}</svg><span>${t}</span></li>`).join('')}</ul>`:''}</div>
  <div data-pt="r1"><ul class="gl" style="margin-top:0">${gl.map(g=>`<li class="${g.ok?'ok':'no'}"><span>${g.d}</span><b>${g.ok?'+'+GOAL_XP:'0'}</b></li>`).join('')}
  ${items.map(([l,v])=>`<li><span>${l}</span><b>+${fmt(v)}</b></li>`).join('')}
  <li class="tot"><span>XP earned</span><b>+${fmt(xp)}</b></li></ul></div>
  <div data-pt="r2">${(r.potgHtml || '') + (r.potdHtml || '') + (r.scoringHtml || '') || '<p class="note">Nobody scored.</p>'}</div>
  <button class="go dock" id="rc">To the podium</button></div>`;
      PG.parts('res', fresh);
      $('#rc').onclick = () => {
        PG.toMenu();
        const press = () => showPress(ctx, posts, dFol, () => {
          if (C.phase === 'done' && C.po.night && !C.po.nightSeen) showAwards();
          else showHub(C.phase === 'done' ? 'season' : 'up');
        });
        // first the podium itself, then the questions
        if (PG.cinema) PG.cinema('podium', { team: C.team, name: C.name, num: C.num, head: ctx.head }, press);
        else press();
      };
      if ($('#potd')) $('#potd').onclick = () => PG.watchPotd(() => show());
    };
    if (C.phase === 'done' && C.po.finish === 'Champion') {
      // the title is won on the field first: the trophy at midfield, then the results
      if (PG.playScene) PG.playScene('trophy', { season: C.season, name: C.name }, () => {
        show(true);
        PG.banner('Champions!', full(C.team), 3000);
      });
      else show(true);
    } else show(true);
  }

  // a heart or a poll vote in a feed changes a saved post
  PG.media.onChange = () => C && C.social && persist();

  PG.career = {
    /* the home screen's Continue on a saved game: straight back in, when it is this career's game this week */
    resume() {
      if (liveNow()) {
        PG.toMenu();
        play();
      } else this.open();
    },
    /* test hook: the MVP or Offensive Player of the Year vote as it stands, best first */
    vote: (name = 'League MVP', avg = 6) => vote(name, avg).slice(0, 5).map(c => ({ me: c.me, pos: c.pos, ab: TEAMS[c.i].ab, name: c.me ? C.name : c.m.name, sc: +c.sc.toFixed(2), line: lineAt(c.m, c.pos) })),
    hall() {
      PG.toMenu();
      showHall(null);
    },
    get hallSize() {
      return load(HOF, []).length;
    },
    open() {
      PG.toMenu();
      C ? (C.pre ? showCombine() : showHub('up')) : saves().length ? showSaves() : showCreate();
    },
    summary() {
      if (!C) {
        const n = saves().length;  // nothing being played, but careers saved: say so
        return n ? `${n} saved career${n > 1 ? 's' : ''} · pick one, or start another` : null;
      }
      if (C.pre) return null;
      const ph = LG.stage(C);
      return `Continue: ${esc(C.name)} · ${C.pos} · ${ovr()} OVR · ${TEAMS[C.team].name}, season ${C.season}, ${ph}`;
    },
    /* test hook */
    get data() {
      return C;
    }
  };
})();
