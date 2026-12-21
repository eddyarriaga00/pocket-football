/* src/game/06-scoring-and-fouls.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- the scoring log ----------
     Every score, with the drive that made it: kept for the halftime and final screens, the drive summary and the
     booth. Bookkeeping only: it draws nothing from the game's generator. */
  const clockTxt = sec => `${Math.floor(sec / 60)}:${String(Math.round(sec) % 60).padStart(2, '0')}`;

  /* the drive that is on the field now, summed up: plays, yards from where it started to endY, game time used */
  function driveNow(team, endY) {
    const d = G.drive;
    if (!d || d.team !== team || !d.plays) return null;
    const yds = Math.round(team === 0 ? endY - d.y0 : d.y0 - endY), secs = Math.max(0, ((G.q - (d.q0 || G.q)) * G.ql) + (d.c0 === undefined ? G.clock : d.c0) - G.clock);
    return { plays: d.plays, yds, secs };
  }

  function logScore(team, kind, text, drive) {
    if (!G.scores) G.scores = [];
    const e = { q: Math.min(G.q, 5), c: G.clock, team, kind, text, drive, score: G.score.slice() };  // c: the clock when it was scored (a walk-off is a score with none left)
    G.scores.push(e);
    return e;
  }

  const tch = t => `<i class="tch" style="--c:${TEAMS[G.tm[t]].c1};color:${inkOn(TEAMS[G.tm[t]].c1)}">${ab(t)}</i>`;
  function scoringHtml(list) {
    if (!list || !list.length) return '';
    return `<h4 class="sumh">Scoring</h4><ul class="evs">${list.map(e => `<li>${tch(e.team)}<span><em>${e.q > 4 ? 'OT' : 'Q' + e.q} · ${e.kind === 'TD' ? 'Touchdown' : e.kind === 'FG' ? 'Field goal' : e.kind === 'D2' ? 'Defensive two' : 'Safety'}</em>${e.text}${e.drive ? `<small>${e.drive.plays} play${e.drive.plays === 1 ? '' : 's'}, ${e.drive.yds} yard${Math.abs(e.drive.yds) === 1 ? '' : 's'}, ${clockTxt(e.drive.secs)}</small>` : ''}</span><b>${e.score[0]} – ${e.score[1]}</b></li>`).join('')}</ul>`;
  }

  /* the best passer, runner and receiver on each side so far, from the box score of the snaps that were played */
  /* the pro game's passer rating: four parts, each held between 0 and 2.375, from completions, yards, touchdowns and
     interceptions per attempt; 158.3 is perfect */
  function prating(b) {
    const a = b.att || 0, cl = v => clamp(v, 0, 2.375);
    if (!a) return '0.0';
    return ((cl(((b.comp || 0) / a - 0.3) * 5) + cl(((b.pyd || 0) / a - 3) * 0.25) + cl((b.ptd || 0) / a * 20) + cl(2.375 - (b.pint || 0) / a * 25)) / 6 * 100).toFixed(1);
  }
  const dscore = b => (b.tkl || 0) + (b.sack || 0) * 2.5 + (b.int || 0) * 4 + (b.ff || 0) * 2 + (b.fr || 0) * 2;

  function leadersHtml() {
    const box = Object.values(G.box || {}), rows = [];
    const best = (t, k, min) => box.filter(b => b.team === t && (b[k] || 0) > min).sort((a, b) => (b[k] || 0) - (a[k] || 0))[0];
    for (const [label, k, f] of [['Passing', 'pyd', b => `${b.comp || 0}/${b.att || 0} · ${b.pyd} yds${b.ptd ? ` · ${b.ptd} TD` : ''}${b.pint ? ` · ${b.pint} INT` : ''} · ${prating(b)} rtg`], ['Rushing', 'ryd', b => `${b.car || 0} car · ${b.ryd} yds`], ['Receiving', 'recyd', b => `${b.rec || 0} rec · ${b.recyd} yds`]]) {
      for (const t of [0, 1]) {
        const b = best(t, k, 0);
        if (b) rows.push(`<li>${tch(t)}<span><em>${label}</em>${b.name}</span><b>${f(b)}</b></li>`);
      }
    }
    for (const t of [0, 1]) {
      const b = box.find(b => b.team === t && (b.fga || b.xpa));
      if (b) rows.push(`<li>${tch(t)}<span><em>Kicking</em>${b.name}</span><b>${[b.fga ? `${b.fgm || 0}/${b.fga} FG` : '', b.xpa ? `${b.xpm || 0}/${b.xpa} XP` : ''].filter(Boolean).join(' · ')}</b></li>`);
    }
    for (const t of [0, 1]) {
      const b = box.filter(b => b.team === t && (b.tkl || b.sack || b.int)).sort((a, b) => dscore(b) - dscore(a))[0];
      if (b) rows.push(`<li>${tch(t)}<span><em>Defense</em>${b.name}</span><b>${[b.tkl ? b.tkl + ' tkl' : '', b.sack ? b.sack + ' sack' + (b.sack > 1 ? 's' : '') : '', b.int ? b.int + ' INT' : '', b.ff ? b.ff + ' FF' : ''].filter(Boolean).join(' · ')}</b></li>`);
    }
    for (const t of [0, 1]) {
      const b = box.find(b => b.team === t && b.punts);
      if (b) rows.push(`<li>${tch(t)}<span><em>Punting</em>${b.name}</span><b>${b.punts} punt${b.punts > 1 ? 's' : ''} · ${(b.puntyd / b.punts).toFixed(1)} avg${b.in20 ? ` · ${b.in20} in 20` : ''}</b></li>`);
    }
    return rows.length ? `<h4 class="sumh">Leaders</h4><ul class="evs">${rows.join('')}</ul>` : '';
  }

  let goalLine = 0;  // test hook: plays ruled a touchdown because the man was brought down already in the end zone


  /* ---------- fouls after the snap (watched games only: simulations keep the old flags) ----------
     A late, hard hit on the quarterback as the ball leaves (roughing the passer) or on a runner already out of bounds
     (unnecessary roughness) costs the defense fifteen yards from where the play ended, and an automatic first down.
     A defender who jumps at the snap does not stop the play: it is a free play, and afterwards the offense chooses to
     take five yards and the down again, or to keep what the play gained. You choose when you call your own offense;
     the computer, or a career receiver's coach, takes the better one. */
  const watched = () => !AUTO && !QUIET && flagsOn();

  function lateFoul(p0, s0) {
    const f = p0.lateFlag, off = p0.offTeam, dir = off === 0 ? 1 : -1;
    if (G.poss !== off || G.score[0] !== s0[0] || G.score[1] !== s0[1] || G.pendKO != null || G.pat != null) return;  // after a score or a turnover it is let go
    const room = off === 0 ? 100 - G.los : G.los, yd = Math.min(15, Math.max(1, Math.floor(room / 2)));
    setBall(off, G.los + dir * yd, G.bx);  // from where the play ended, and a first down
    G.sig = 'fd';
    if (f !== 'Unnecessary roughness') G.untimed = true;  // a foul during the down: the period is not over (see advance)
    G.last = f;
    G.deadT = Math.max(G.deadT, 2.4);
    banner('Flag', `${f}, ${tname(1 - off)} · ${yd} yards, automatic first down`, 2100);
    snd('whistle');
    refCall(`${f}, defense. ${yd} yard penalty. Automatic first down.`, 1 - off, 0.75, [REF[f], yd === 15 ? 'ref.fifteen' : 'ref.yd.' + yd, 'ref.auto']);
    hudKey = '';
    updHud();
  }

  /* the state of the game at a free play's snap, to go back to if the flag is taken */
  function freeSnap() {
    return { los: G.los, bx: G.bx, down: G.down, togo: G.togo, fd: G.fd, poss: G.poss, score: G.score.slice(), stats: JSON.stringify(G.stats), my: JSON.stringify(G.my), box: JSON.stringify(G.box), nScores: (G.scores || []).length, pendKO: G.pendKO, pat: G.pat };
  }

  function freePlay(p0, s0) {
    const S = p0.free, off = p0.offTeam, dir = off === 0 ? 1 : -1;
    const kept = G.poss === off && G.score[1 - off] === s0[1 - off] && G.pendKO == null, td = G.score[off] > s0[off];
    const gain = kept ? Math.round((G.los - S.los) * dir) : -99, first = kept && !td && G.down === 1;
    const yd5 = Math.min(5, Math.max(1, Math.floor((off === 0 ? 100 - S.los : S.los) / 2))), left = S.togo - yd5;
    const acc = left <= 0 ? '5 yards, first down' : `5 yards, ${ORD[S.down - 1]} & ${left}`, g2 = Math.round((G.los - S.los) * dir), dec = first ? `keep +${gain}, first down` : `keep ${g2 >= 0 ? '+' : ''}${g2}, ${ORD[Math.min(3, G.down - 1)]} & ${Math.max(1, Math.round(G.togo))}`;  // short of the marker: the yards it really gained
    const accept = () => {
      // the play is wiped out: back to the snap, then five yards and the down again
      Object.assign(G, { los: S.los, bx: S.bx, down: S.down, togo: S.togo, fd: S.fd, poss: S.poss, score: S.score, stats: JSON.parse(S.stats), my: JSON.parse(S.my), box: JSON.parse(S.box), pendKO: S.pendKO, pat: S.pat, sig: null });
      if (G.scores) G.scores.length = S.nScores;
      flag('Offside', 1 - off);
      G.untimed = true;
      G.last = 'Offside · free play';
    };
    const decline = () => {
      G.state = 'dead';
      G.deadT = 1.8;
      banner('Flag declined', `Offside, ${tname(1 - off)} · the play stands`, 1700);
      if (!AUTO && !QUIET && PG.audio) PG.audio.pa('Offside, defense. The penalty is declined.', { wait: 0.6, clips: ['ref.offside', 'ref.decl'] });
    };
    /* only a real choice is asked: more yards on the next down, or five and the down again */
    if (td) return decline();  // keep the touchdown
    if (!kept || gain <= yd5) return accept();  // a turnover, an incompletion, a loss, a short gain: the flag is better
    if (first) return decline();  // a first down past the five yards: the play is better
    if (off === 0 && (!G.lock || G.me === p0.qb)) {
      // your offense: your call
      G.state = 'decide';
      scr.innerHTML = `<div class="sheet"><div class="shd"><b>Flag · offside, defense</b><span>Free play</span></div><div class="cols"><button class="go sm" id="fpA">Accept<br><small>${acc}</small></button><button class="go sm" id="fpD">Decline<br><small>${dec}</small></button></div></div>`;
      $('#fpA').onclick = () => {
        scr.innerHTML = '';
        accept();
      };
      $('#fpD').onclick = () => {
        scr.innerHTML = '';
        decline();
      };
      return;
    }
    if (gain >= 8) decline();
    else accept();
  }

  /* After the whistle somebody says it with his arms (drawn by render3d.js, never in simulations): a teammate points
     upfield for a first down, a defender waves off a pass he broke up, and a defender flexes after a sack. */
  function gesture(p0) {
    if (AUTO || QUIET || G.state !== 'dead' || !p0 || p0.gest) return;
    const off = p0.offTeam, c = p0.carrier, up = q => !q.down && !q.fell && !(q.flat > 0) && !q.ref;
    if (p0.mode === 'kick') {
      // a field goal or an extra point: the kicker's fist if it is good, his hands on his helmet if it is not
      if (p0.kick && p0.kick.type === 'fg' && p0.qb && P.includes(p0.qb)) p0.gest = { who: p0.qb, kind: p0.kick.arg ? 'pump' : 'aw' };
      return;
    }
    if (p0.mode !== 'pass' && p0.mode !== 'run') return;
    const nearest = (team, x, y, max, not) => {
      let best = null, bd = max;
      for (const q of P) if (q.team === team && q !== not && up(q)) {
        const d = hyp(q.x - x, q.y - y);
        if (d < bd) {
          bd = d;
          best = q;
        }
      }
      return best;
    };
    let who = null, kind = '';
    if (G.last === 'Sack!' && p0.qb) {
      who = nearest(1 - off, p0.qb.x, p0.qb.y, 9, p0.tackler);
      kind = 'flex';
    } else if (G.last === 'First down' && c && c.team === off) {
      who = up(c) ? c : nearest(off, c.x, c.y, 12, c);
      kind = 'point';
    } else if ((G.last === 'Pass broken up' || G.last === 'Batted down') && p0.tgt) {
      who = nearest(1 - off, p0.tgt.x, p0.tgt.y, 6, null);
      kind = 'wave';
    }
    else if (/^(Overthrown|Underthrown|Off target|Dropped|Incomplete)$/.test(G.last) && p0.tgt && up(p0.tgt) && (p0.down0 >= 3 || Math.random() < 0.15)) {
      who = p0.tgt;  // the one that got away, most of all on third or fourth down: the receiver's hands go to his helmet
      kind = 'aw';
    } else if (c && c.down && c.team === off && !p0.turnover && p0.tackler && Math.random() < 0.6) {
      who = nearest(off, c.x, c.y, 5, c);  // an ordinary tackle: a teammate comes over to help him up
      kind = 'help';
    }
    if (who) p0.gest = { who, kind, to: kind === 'help' ? c : null };
  }

  function finish(kind, arg) {
    if (G.state !== 'live' && G.state !== 'kicka') return;
    const p0 = ps, s0 = G.score.slice();
    if (kind === 'td' && ps.mode === 'ko' && ps.carrier && !ps.fum && watched() && Math.random() < 0.08) {
      /* a return for a touchdown is called back now and then: a block in the back behind the play. He is spotted
         where the foul was, and the ten yards come off below (see the return's flag in finish0). */
      const c = ps.carrier;
      c.y = c.team === 0 ? 28 + Math.random() * 20 : 72 - Math.random() * 20;
      ps.callBack = true;
      ps.tackler = null;
      kind = 'tackle';
    }
    finish0(kind, arg);
    gesture(p0);
    if (kind === 'tackle' && p0 && p0.carrier && !p0.slid && G.state === 'dead' && (p0.mode === 'pass' || p0.mode === 'run') && !AUTO && !QUIET && !G.drill && Math.random() < 0.008) shaken(p0.tackler && P.includes(p0.tackler) && Math.random() < 0.35 ? p0.tackler : p0.carrier);  // about one time in three it is the tackler who stays down
    if (p0 && p0.rk && !p0.flagged && G.state === 'dead') return roughKick(p0, s0);
    if (!p0 || p0.flagged || G.state !== 'dead' || (p0.mode !== 'pass' && p0.mode !== 'run')) return;  // a flag during the play already decided it (holding, interference)
    if (p0.free) freePlay(p0, s0);
    else if (p0.ground !== undefined) grounding(p0, s0);
    else if (p0.dhold) defHold(p0, s0);
    else if (p0.lateFlag) lateFoul(p0, s0);
  }

  /* Shaken up: now and then a ball carrier is slow to get up after the tackle. Play stops while the trainers look at
     him, he comes out, and a substitute (a little slower, six points lower) plays his spot for the next three to six
     snaps; then he is back. Never a career player's own man, and only in games someone is watching. */
  function shaken(c) {
    const H = G.hurt || (G.hurt = []);
    if ((G.lock && c.team === 0 && c.role === G.lock) || H.some(h => h.team === c.team && h.role === c.role) || H.length >= 2) return;
    const orig = G.ros[c.team][c.role];
    if (!orig) return;
    H.push({ team: c.team, role: c.role, orig, left: 3 + Math.floor(Math.random() * 4) });
    const bk = PG.roster && PG.roster.backup(G.tm[c.team], c.role, H.filter(h => h.team === c.team).map(h => G.ros[h.team][h.role].num));  // the next man on the depth chart at his position
    G.ros[c.team][c.role] = { ...orig, ...(bk ? { name: bk.last, first: bk.first, num: bk.num } : { name: freeName(new Set([...namesOf(G.ros[0]), ...namesOf(G.ros[1])]), a => Math.random() * a), num: (orig.num * 7 + 13) % 89 + 1 }), spd: orig.spd * 0.97, rt: orig.rt - 6 };
    c.flat = 4;  // he stays down
    G.deadT += 2.6;
    /* NFL (3.30): after the two-minute warning, an injury to the offense with the clock running and no timeouts left
       costs ten seconds, unless the defense is behind (then it declines the runoff) */
    const off = G.poss, ten = G.runoff > 0 && c.team === off && G.warned && G.warned[G.q] && G.to && !G.to[off] && G.score[1 - off] >= G.score[off];
    G.runoff = 0;  // an injury timeout: the clock waits
    if (ten) {
      G.clock = Math.max(0, G.clock - 10);
      later(() => toast(G.clock > 0 ? 'Injury with no timeouts · ten-second runoff' : 'Injury with no timeouts · ten-second runoff · time has run out'), 1900);
      if (!AUTO && !QUIET && PG.audio) {
        PG.audio.pa('Injury on the offense, with no timeouts. There will be a ten second runoff.', { wait: 4.2, clips: ['ref.injrun'] });
        analyst('a.runoff', 0.7, { big: true, ttl: 14 });
      }
    }
    const at = { x: c.x, y: c.y }, cart = Math.random() < 0.18;  // about one in six: the cart
    setTimeout(() => {
      if (!G.ros || G.state === 'menu' || G.state === 'over') return;
      const sub = G.ros[c.team][c.role].name;
      // the trainers out to him and the walk off (or the cart), as a short scene; without cutscenes a banner says it
      if (G.state === 'dead' && cutsOn()) return playScene('injury', { team: c.team, role: c.role, num: orig.num, name: orig.name, x: at.x, y: at.y, cart, sub, c1: TEAMS[G.tm[c.team]].c1 }, () => {});
      banner('Injury timeout', `#${orig.num} ${orig.name} is ${cart ? 'carted off' : 'shaken up'} · ${sub} comes in`, 2300);
      vo('inj.down', { pri: 1 });
      if (PG.audio) PG.audio.crowd.settle();
    }, 1500);
  }

  /* each snap brings a shaken-up player a play closer to coming back */
  function healStep() {
    const H = G.hurt;
    if (!H || !H.length) return;
    for (let i = H.length - 1; i >= 0; i--) {
      const h = H[i];
      if (--h.left > 0) continue;
      G.ros[h.team][h.role] = h.orig;
      H.splice(i, 1);
      toast(`#${h.orig.num} ${h.orig.name} is back in`);
      vo('inj.back', { pri: 0 });
      if (PG.audio) PG.audio.crowd.cheer(h.team === (G.home || 0) ? 0.5 : 0.2, 1.5);
    }
  }

  /* running into the kicker (3.29): 5 yards from the old spot and the down again. The kicking side takes it only when
     it is worth more than the kick: a first down, or another try at a field goal that missed. */
  function runInto(p0, s0) {
    const S = p0.rk, off = S.poss, dir = off === 0 ? 1 : -1, fg = p0.kick && p0.kick.type !== 'punt';
    const room = off === 0 ? 100 - S.los : S.los, yd = Math.min(5, Math.max(1, Math.floor(room / 2)));
    const made = G.score[off] > s0[off], first = S.togo <= yd;
    if (made || !(first || fg)) {
      banner('Flag declined', `Running into the kicker, ${tname(1 - off)} · the kick stands`, 1700);
      G.deadT = Math.max(G.deadT, 1.8);
      if (PG.audio && !AUTO && !QUIET) PG.audio.pa('Running into the kicker, defense. The penalty is declined.', { wait: 0.6, clips: ['ref.rik', 'ref.decl'] });
      return;
    }
    Object.assign(G, { los: S.los, bx: S.bx, down: S.down, togo: S.togo, fd: S.fd, poss: S.poss, score: S.score, stats: JSON.parse(S.stats), my: JSON.parse(S.my), box: JSON.parse(S.box), pendKO: S.pendKO, pat: S.pat });
    if (G.scores) G.scores.length = S.nScores;
    if (first) setBall(off, S.los + dir * yd, S.bx);
    else {
      G.los = clamp(S.los + dir * yd, 1, 99);
      G.togo = S.togo - yd;
    }
    ts(1 - off).pen++;
    ts(1 - off).peny += yd;
    G.sig = first ? 'fd' : null;
    G.last = 'Running into the kicker';
    G.rp = false;
    G.celeb = null;
    G.state = 'dead';
    G.deadT = 2.3;
    banner('Flag', `Running into the kicker, ${tname(1 - off)} · ${yd} yards, ${first ? 'first down' : 'replay the down'}`, 2000);
    snd('whistle');
    refCall(`Running into the kicker, defense. ${yd} yard penalty. ${first ? 'First down' : 'Replay the down'}.`, 1 - off, 0.5, ['ref.rik', 'ref.yd.' + yd, first ? 'ref.first' : 'ref.rep' + S.down]);
    hudKey = '';
    updHud();
  }

  /* roughing the kicker: fifteen yards from the old spot and a first down for the kicking team, the kick and any
     return wiped out; a field goal that was good stands */
  function roughKick(p0, s0) {
    const S = p0.rk, off = S.poss, dir = off === 0 ? 1 : -1;
    if (S.into) return runInto(p0, s0);
    if (G.score[off] > s0[off]) {
      banner('Flag declined', `Roughing the kicker, ${tname(1 - off)} · the kick is good`, 1700);
      G.deadT = Math.max(G.deadT, 1.8);
      if (PG.audio) PG.audio.pa('Roughing the kicker, defense. The penalty is declined.', { wait: 0.6, clips: ['ref.rk', 'ref.decl'] });
      return;
    }
    const room = off === 0 ? 100 - S.los : S.los, yd = Math.min(15, Math.max(1, Math.floor(room / 2)));
    Object.assign(G, { los: S.los, bx: S.bx, down: S.down, togo: S.togo, fd: S.fd, poss: S.poss, score: S.score, stats: JSON.parse(S.stats), my: JSON.parse(S.my), box: JSON.parse(S.box), pendKO: S.pendKO, pat: S.pat });
    if (G.scores) G.scores.length = S.nScores;
    setBall(off, S.los + dir * yd, S.bx);
    G.sig = 'fd';
    G.last = 'Roughing the kicker';
    G.rp = false;
    G.celeb = null;
    G.state = 'dead';
    G.deadT = 2.4;
    banner('Flag', `Roughing the kicker, ${tname(1 - off)} · ${yd} yards, automatic first down`, 2100);
    snd('whistle');
    refCall(`Roughing the kicker, defense. ${yd} yard penalty. Automatic first down.`, 1 - off, 0.75, ['ref.rk', yd === 15 ? 'ref.fifteen' : 'ref.yd.' + yd, 'ref.auto']);
    hudKey = '';
    updHud();
  }

  /* defensive holding: five yards from the old spot and a first down, unless the play did better (a touchdown, or a
     first down farther on): then the offense declines it */
  function defHold(p0, s0) {
    const S = p0.dhold, off = p0.offTeam, dir = off === 0 ? 1 : -1, nm = S.ic ? 'Illegal contact' : 'Holding', clip = S.ic ? 'ref.ic' : 'ref.dhold';
    const kept = G.poss === off && G.score[1 - off] === s0[1 - off] && G.pendKO == null, td = G.score[off] > s0[off];
    const room = off === 0 ? 100 - S.los : S.los, yd = Math.min(5, Math.max(1, Math.floor(room / 2)));
    if (td || (kept && G.down === 1 && (G.los - S.los) * dir >= yd)) {
      banner('Flag declined', `${nm}, ${tname(1 - off)} · the play stands`, 1700);
      G.deadT = Math.max(G.deadT, 1.8);
      if (PG.audio) PG.audio.pa(`${nm}, defense. The penalty is declined.`, { wait: 0.6, clips: [clip, 'ref.decl'].filter(Boolean) });
      return;
    }
    Object.assign(G, { los: S.los, bx: S.bx, down: S.down, togo: S.togo, fd: S.fd, poss: S.poss, score: S.score, stats: JSON.parse(S.stats), my: JSON.parse(S.my), box: JSON.parse(S.box), pendKO: S.pendKO, pat: S.pat });
    if (G.scores) G.scores.length = S.nScores;
    setBall(off, S.los + dir * yd, S.bx);
    G.sig = 'fd';
    G.untimed = true;
    G.last = S.ic ? nm : 'Holding, defense';
    G.rp = false;
    G.state = 'dead';
    G.deadT = 2.3;
    banner('Flag', `${nm}, ${tname(1 - off)} · ${yd} yards, automatic first down`, 2000);
    snd('whistle');
    refCall(`${nm}, defense. ${yd} yard penalty. Automatic first down.`, 1 - off, 0.6, [clip, 'ref.yd.' + yd, 'ref.auto'].filter(Boolean));
    hudKey = '';
    updHud();
  }

  /* intentional grounding: the down is lost, and the ball goes back to where he threw it, or ten yards, the farther */
  function grounding(p0, s0) {
    const off = p0.offTeam, dir = off === 0 ? 1 : -1;
    if (G.poss !== off || G.score[0] !== s0[0] || G.score[1] !== s0[1]) return;  // on fourth down the ball went over anyway
    if (off === 0 ? p0.ground <= 0 : p0.ground >= 100) {
      /* thrown away from his own end zone: a safety, as the NFL has it (3.22; the ball used to go to the 1) */
      G.score[1 - off] += 2;
      logScore(1 - off, 'SAF', 'Intentional grounding in the end zone', null);
      setBall(1 - off, off === 0 ? 65 : 35, FW / 2);
      G.pendKO = 1 - off;
      G.freeK = true;
      G.last = 'Safety!';
      G.deadT = Math.max(G.deadT, 2.4);
      banner('Flag', `Intentional grounding in the end zone · safety, ${tname(1 - off)} +2`, 2300);
      snd('whistle');
      refCall('Intentional grounding, offense. In the end zone. Safety.', off, 0.6, ['ref.ground', 'ref.saf']);
      hudKey = '';
      updHud();
      return;
    }
    const ten = tenSecond(off);
    /* the spot of the throw, or ten yards back if that is farther, and no more than half the way to the goal line */
    const room = off === 0 ? p0.los : 100 - p0.los, back = Math.min(10, room / 2);
    G.los = clamp(off === 0 ? Math.min(p0.los - back, p0.ground) : Math.max(p0.los + back, p0.ground), 1, 99);
    G.togo = Math.max(1, Math.round((G.fd - G.los) * dir));
    const yd = Math.round((p0.los - G.los) * dir);
    G.last = 'Intentional grounding';
    G.deadT = Math.max(G.deadT, 2.4);
    banner('Flag', `Intentional grounding, ${tname(off)} · loss of down, ${yd} yards`, 2100);
    snd('whistle');
    refCall('Intentional grounding, offense. Loss of down.', off, 0.6, ['ref.ground', 'ref.lod', ten].filter(Boolean));
    hudKey = '';
    updHud();
  }

  /* How a play ends, by the way it ended (1.40: these were branches of finish0). They share the play's working
     values through FIN: what finish0 worked out first (the carrier, the line, the side with the ball) is read out at
     the top of each, and what they decide for the rest of finish0 (the words for the card, whether the clock stops,
     whether it was a score) is written as FIN.name. */
  const FIN = {};

  /* NFL: no try after a touchdown that ends the game, in overtime (it wins it) or on the last play of regulation when
     one or two more points cannot change who wins (3.26) */
  function tdEnds(t) {
    if (G.drill || G.try2 != null) return false;
    const ld = G.score[t] - G.score[1 - t], o = G.otS;  // the six already counted
    if (G.ot) return !o || (ld > 0 && (t !== o.first || o.b));
    return G.q === 4 && G.clock <= 0 && !G.untimed && (ld > 0 || ld < -2);
  }

  function finishTouchdown(kind, arg) {
    const { c, los, dir, off, me } = FIN;
    const t = c.team;
    G.score[t] += 6;
    /* the try: when you run the whole team you choose after the celebration; everyone else decides right here */
    let tryTxt = '';
    if (tdEnds(t)) tryTxt = ' · no try';  // NFL: the game is decided, so the try is not played
    else if (t === 0 && !AUTO && !QUIET && !G.drill && (!G.lock || !wantsTwo(t))) G.pat = t;  // your extra point is kicked by you (a career's coach still decides when to go for two)
    else if (wantsTwo(t)) {
      const ok = rnd() < 0.48;  // the league converts a little under half
      if (ok) G.score[t] += 2;
      tryTxt = ok ? ' · two-point try is good' : ' · two-point try fails';
      FIN.tryRes = ok ? 'two.good' : 'two.miss';
    } else {
      const xp = rnd() < 0.96;
      if (xp) G.score[t]++;
      tryTxt = xp ? ' · extra point is good' : ' · extra point missed';
      FIN.tryRes = xp ? 'xp.good' : 'xp.miss';
    }
    FIN.big = 'Touchdown!';
    G.sig = 'td';
    FIN.sub = tname(t) + (ps.mode === 'ko' ? (ps.punt ? ' · punt return' : ' · kick return') : '') + tryTxt;
    {
      const gain = Math.round(((t === 0 ? 100 : 0) - los) * dir), nm = c.name || 'him';
      const how = ps.mode === 'ko' ? `${ps.punt ? 'Punt' : 'Kickoff'} return, ${nm}` : t !== off ? `${ps.fum ? (ps.fum.blk ? 'Blocked field goal' : 'Fumble') : 'Interception'} return, ${nm}`
        : ps.caught ? `${gain}-yd pass${ps.passer && ps.passer !== c ? ` from ${ps.passer.name}` : ''} to ${nm}` : `${gain}-yd run, ${nm}`;
      G.lastScore = logScore(t, 'TD', how + (FIN.tryRes ? ` (${{ 'xp.good': (kname(t) ? kname(t) + ' ' : '') + 'kick good', 'xp.miss': 'kick missed', 'two.good': 'two-point try good', 'two.miss': 'two-point try failed' }[FIN.tryRes]})` : ''), t === off && ps.mode !== 'ko' ? driveNow(off, t === 0 ? 100 : 0) : null);
    }
    FIN.score = true;
    if (ps.mode === 'ko') {
      /* a return: no yards from scrimmage, nobody's turnover */
      if (me && c === me) retStat(Math.round(((t === 0 ? 100 : 0) - ps.land) * dir), true);
    } else if (t === off) addYds(off, Math.round(((t === 0 ? 100 : 0) - los) * dir), true);
    else {
      if (!(ps.fum && ps.fum.blk)) G.stats[off].to++;
      if (!ps.fum) {
        credit(c, 'int', 1);
        credit(ps.passer, 'pint', 1);
      }
    }
    credit(c, 'td', 1);
    if (t === off && ps.mode !== 'ko' && !AUTO) driveCard('Touchdown drive', G.lastScore.drive);
    G.celeb = celebFor(t, c);
    G.hero = c ? { team: t, role: c.role, num: c.num, name: c.name, x: c.x, y: c.y } : null;  // the last man to score a touchdown, and where
    kickoff(1 - t);
    confetti(t);
    if (t === 0) {
      buzz([40, 60, 40, 60, 90]);
      snd('horn');
      snd('fanfare');
      snd('boom');  // the cannon behind the end zone
    }
    react(t, 1.4, 5.5);
  }

  function finishFumble(kind, arg) {
    const { c, me } = FIN;
    const t = arg.team, f = ps.fum.forced, ez = t === 0 ? c.y <= 0 : c.y >= 100;
    FIN.stop = true;
    FIN.big = ps.fum.blk ? 'Blocked kick!' : ps.fum.muff ? 'Muffed punt!' : 'Fumble!';
    if (ps.mode === 'ko' && G.kr && me && ps.fum.by === me && t !== 0) {
      G.kr = false;  // you put it on the ground: the coach sends somebody else back for the rest of the day
      G.my.krf = (G.my.krf || 0) + 1;
      later(() => toast('Coach: somebody else returns kicks today'), 2600);
    }
    FIN.sub = `${c.name} recovers for the ${tname(t)}` + (f ? ` · forced by ${f.name}` : '');
    if (!ps.fum.blk) G.stats[1 - t].to++;  // a blocked kick is not a turnover on the stat sheet
    react(t, 1.2, 3);
    snd('whoop', { x: c.x, delay: 0.4 });
    setBall(t, ez ? (t === 0 ? 20 : 80) : c.y, c.x);
  }

  /* a kick or punt return brought down (or out): where, how far, now and then a block in the back */
  function finishReturn(c, t, x, y, dir, me) {
    FIN.stop = true;
    const ez = t === 0 ? y <= 0 : y >= 100, ry = Math.max(0, Math.round((y - ps.land) * dir));
    FIN.big = ez ? 'Touchback' : ps.punt ? 'Punt return' : 'Kick return';
    G.adm = true;  // a change of possession: the play clock starts at 25
    FIN.sub = ez ? tname(t) + ' ball' : `${c.name} · ${ry} yard${ry===1?'':'s'}`;
    const tb = ps.punt || (ps.ko && (ps.ko.lz || ps.los === 50)) ? 20 : KTB;  // a punt, or a kickoff that landed in the field first (2.69), comes out to the 20
    /* the NFL's momentum rule (3.25): a returner who got the kick in the field and is downed in his own end zone gets
       it back where he got it if that was inside his 5, and gives up a safety from farther out; only a kick he
       got in the end zone is a touchback */
    const from = ps.gotY == null ? 0 : t === 0 ? ps.gotY : 100 - ps.gotY;
    if (ez && from > 5) {
      defSafety(t);
      FIN.sub = `${tname(1 - t)} +2 · ${c.name} down in his own end zone`;
      return;
    }
    if (ez && from > 0) {
      setBall(t, ps.gotY, x);
      FIN.big = ps.punt ? 'Punt return' : 'Kick return';
      FIN.sub = `${c.name} · carried into the end zone: the ball at the ${Math.round(from)}`;
      return;
    }
    setBall(t, ez ? (t === 0 ? tb : 100 - tb) : y, x);
    if (ry >= 30) react(t, 0.8, 2.5);
    if (me && c === me && !ez) retStat(ry, false);
    if (ps.callBack || (!ez && ry >= 8 && watched() && Math.random() < 0.07)) {
      /* a block in the back on the return: ten yards against the returning side from where he was brought down
         (half the distance near its own goal) */
      const room = t === 0 ? y : 100 - y, yd = Math.max(1, Math.min(10, Math.floor(room / 2)));
      setBall(t, y - (t === 0 ? 1 : -1) * yd, x);
      FIN.big = 'Flag';
      FIN.sub = ps.callBack ? `Touchdown called back · illegal block in the back, ${tname(t)}` : `Illegal block in the back, ${tname(t)} · ${yd} yards off the return`;
      ts(t).pen++;
      ts(t).peny += yd;
      G.adm = true;
      refCall(`Illegal block in the back, receiving team. ${yd} yard penalty.`, t, 0.6, ['ref.ibb', 'ref.yd.' + yd]);
    }
  }

  /* the offense's man down or out: the spot (a close one can be got wrong), the yards, a first down or the next down */
  function finishGain(kind, c, x, y, los, dir, off, me) {
    // Use the landing spot passed by finishTackleOrOut, including forward progress.
    // NFL 15-1-2: settle booth-only spots before changing drives, stats or OT possession.
    G.review = null;
    const near = (y - ps.fd) * dir;
    if (!AUTO && !QUIET && !G.drill && Math.abs(near) < 0.6 && ps.fd > 1 && ps.fd < 99) {
      const wrong = Math.random() < 0.3, made = near >= 0;
      const spot = wrong ? ps.fd - dir * (made ? 1 : -1) * (0.12 + Math.random() * 0.3) : y;
      const ruledMade = (spot - ps.fd) * dir >= 0;
      if (G.q >= 5 || G.warned?.[G.q] || (G.down === 4 && !ruledMade)) {
        if (wrong || G.down === 4) {
          FIN.booth = wrong ? 'Overturned' : 'Confirmed';
          G.adm = true;
        }
      } else {
        G.review = { trueY: y, x, wrong, made, off, down0: G.down, fd: ps.fd, hurt: ruledMade ? 1 - off : off };
        y = spot;
      }
    }
    const g = (y - los) * dir, gi = Math.round(g), sack = c === ps.qb && ps.mode === 'pass' && !ps.thrown && g < 0;
    addYds(off, gi, false, sack);
    FIN.stop = kind === 'oob' && lateClock();  // out of bounds stops it for good only late in a half (see lateClock)
    FIN.rpGain = gi;
    if (sack && me && ps.tackler === me) G.my.sack++;
    if (sack) credit(ps.tackler, 'sack', 1);
    if (sack) ts(1 - off).sk++;
    FIN.sub = `${c.name} #${c.num}${ps.caught?' · catch':''}${kind==='oob'?' · out of bounds':''}${ps.slid?' · slide':''}`;
    if (sack) {
      react(1 - off, 0.9, 2.2);
      snd('whoop', { x: c.x, delay: 0.5 });  // and so do the men who got there
    } else if (gi >= 15) react(off, 0.6 + Math.min(0.6, gi / 50), 2.6);
    else if (gi < 0) react(1 - off, 0.4, 1.5);
    const inches = !AUTO && !QUIET && Math.abs((y - ps.fd) * dir) < 0.35 && ps.fd > 1 && ps.fd < 99;  // too close to call by eye: the chains come out
    if ((y - ps.fd) * dir >= 0) {
      const dn = G.down;
      setBall(off, y, x);
      FIN.big = 'First down';
      G.sig = 'fd';
      FIN.sub = inches ? 'Measurement · the nose of the ball is past the stick' : `${gi}-yard ${ps.caught?'catch':'run'} · ${c.name}`;
      if (off === 0) {
        snd('chime');
        if (gi < 15) react(0, 0.45, 1.8);
        /* the ones that matter (a third or fourth down made, or a good gain) get the stadium announcer, and the crowd
           finishing his sentence; not on the road, where it is the other team's announcer */
        if (!AUTO && !QUIET && !G.drill && PG.audio && !G.home && (dn >= 3 || gi >= 8)) PG.audio.firstDown(TEAMS[G.tm[0]].name, vk(G.tm[0]));
      }
    } else {
      G.down++;
      G.los = clamp(y, 1, 99);
      G.bx = hash(x);
      G.togo = (ps.fd - G.los) * dir;
      FIN.big = sack ? 'Sack!' : gi > 0 ? `+${gi} yard${gi>1?'s':''}` : gi === 0 ? 'No gain' : `Loss of ${-gi}`;
      if (inches) FIN.sub = `Measurement · short by ${Math.max(1, Math.round((ps.fd - y) * dir * 36))} inches`;
    }
  }

  /* A defender who has taken the ball away is down in his own end zone (3.20). Taken in the end zone: a touchback.
     Taken in the field and carried in: the NFL's momentum rule puts the ball back where he got it if that was inside
     his 5; from farther out it is a safety. True when it is a safety (the caller scores it). */
  function defDowned(t, y, x) {
    const g = ps.gotY, from = g == null ? 0 : t === 0 ? g : 100 - g;
    if (!(t === 0 ? y <= 0 : y >= 100)) setBall(t, y, x);
    else if (from <= 0) setBall(t, t === 0 ? 20 : 80, x);
    else if (from <= 5) setBall(t, g, x);
    else return true;
    return false;
  }
  function defSafety(t) {
    G.score[1 - t] += 2;
    FIN.big = 'Safety!';
    FIN.sub = `${tname(1 - t)} +2 · downed in his own end zone`;
    FIN.score = true;
    logScore(1 - t, 'SAF', 'Return downed in the end zone', null);
    setBall(1 - t, t === 0 ? 65 : 35, FW / 2);
    G.pendKO = 1 - t;
    G.freeK = true;
  }

  function finishTackleOrOut(kind, arg) {
    const { c, los, dir, off, me } = FIN;
    const t = c.team, x = c.x;
    const y = c.y + (kind === 'tackle' && ps.fall ? ps.fall : 0);  // where the officials spot him (see the challenge below): where his fall forward ends (2.62)
    if (me && ps.tackler === me) G.my.tkl++;
    credit(ps.tackler, 'tkl', 1);
    if (kind === 'oob' && ps.fum && ps.fum.tb) {
      // fumbled out of the end zone it was attacking: a touchback, the defense's ball at its 20 (see recover)
      const d = 1 - off;
      FIN.stop = true;
      FIN.big = 'Touchback';
      FIN.sub = `Fumbled out of the end zone · ${tname(d)} ball`;
      G.stats[off].to++;
      react(d, 1.1, 3);
      setBall(d, d === 0 ? 20 : 80, FW / 2);
      return;
    }
    if (ps.mode === 'ko') {
      finishReturn(c, t, x, y, dir, me);
    } else if (t !== off && ps.fum && ps.fum.scoop) {
      FIN.stop = true;
      FIN.big = ps.fum.blk ? 'Blocked kick!' : 'Fumble!';
      FIN.sub = `${c.name} ${ps.fum.blk ? 'returns it' : 'scoops it up'} · ${tname(t)} ball`;
      if (!ps.fum.blk) G.stats[off].to++;
      react(t, 1.2, 3);
      snd('whoop', { x, delay: 0.4 });
      if (defDowned(t, y, x)) defSafety(t);
    } else if (t !== off) {
      FIN.stop = true;
      FIN.big = 'Interception!';
      FIN.sub = tname(t) + ' ball';
      G.stats[off].to++;
      G.stats[off].att++;
      credit(c, 'int', 1);
      credit(ps.passer, 'att', 1);
      credit(ps.passer, 'pint', 1);
      react(t, 1.2, 3);
      snd('whoop', { x, delay: 0.4 });
      if (defDowned(t, y, x)) defSafety(t);
    } else if (off === 0 ? y <= 0 : y >= 100) {
      G.score[1 - off] += 2;
      FIN.big = 'Safety!';
      FIN.sub = tname(1 - off) + ' +2';
      FIN.score = true;
      logScore(1 - off, 'SAF', `${c.name || 'Ball carrier'} downed in the end zone`, null);
      react(1 - off, 1.2, 3);
      setBall(1 - off, off === 0 ? 65 : 35, FW / 2);  // where a free kick from the 20 is brought back to, on the average
      G.pendKO = 1 - off;  // and in a watched game the side that gave up the safety kicks it from its own 20
      G.freeK = true;
    } else {
      finishGain(kind, c, x, y, los, dir, off, me);
    }
  }

  function finishFieldGoal(kind, arg) {
    const { los, off } = FIN;
    const d = ps.kick.dist | 0;
    if (arg) {
      G.score[off] += 3;
      FIN.big = 'It’s good!';
      G.sig = 'td';
      const what = ps.fck ? 'fair catch kick' : 'field goal';
      FIN.sub = `${d}-yard ${what}` + (ps.kick.post ? ' · in off the upright' : '');
      G.lastScore = logScore(off, 'FG', `${kname(off) ? kname(off) + ' ' : ''}${d}-yd ${what}${ps.kick.post ? ', off the upright' : ''}`, driveNow(off, los));
      if (!AUTO) driveCard('Field goal drive', G.lastScore.drive);
      FIN.score = true;
      kickoff(1 - off);
      if (off === 0) snd('chime');
      react(off, 0.9, 3);
    } else {
      FIN.big = ps.kick.blocked ? 'Blocked!' : 'No good';
      G.sig = 'inc';
      FIN.sub = `${d}-yard ${ps.fck ? 'fair catch kick' : 'attempt'}` + (ps.kick.blocked ? ' · a hand got up at the line' : ps.kick.post ? ' · off the upright' : '');
      FIN.stop = true;
      react(1 - off, 0.7, 2);
      if (ps.fck) setBall(1 - off, off === 0 ? 80 : 20, FW / 2);  // a missed fair catch kick is a free kick out of the end zone: a touchback
      else setBall(1 - off, off === 0 ? Math.min(los - 7, 80) : Math.max(los + 7, 20), FW / 2);  // a miss gives the other side the ball at the spot of the kick (seven yards behind the line), or at its own 20 if that is better
    }
  }

  /* holding: now and then a good gain comes back. Ten yards from the old spot and the down is replayed. True when
     it was called. */
  function holdingCall(kind) {
    if (flagsOn() && (kind === 'tackle' || kind === 'oob' || kind === 'td') && ps.mode !== 'ko' && ps.mode !== 'kick' && !ps.turnover && !ps.fum) {
      const who = ps.carrier, o = ps.offTeam, d = o === 0 ? 1 : -1;
      if (who && who.team === o && (who.y - ps.los) * d >= 4 && rnd() < 0.02) {
        const room = o === 0 ? ps.los : 100 - ps.los, yd = Math.min(10, Math.max(1, Math.floor(room / 2)));
        flagAfter('Holding', o, ps.los - d * yd, ps.bx, false, `${yd} yard${yd === 1 ? '' : 's'}, replay the down`);
        return true;
      }
    }
    return false;
  }

  /* a flag after the whistle on the man with the ball (watched games): a facemask on the tackle, a shove out of bounds */
  function lateFlags(kind, c, off) {
    if (kind === 'tackle' && c && c.team === off && !ps.turnover && !ps.lateFlag && ps.tackler && watched()) {
      /* a hand in the bars on the way down; and (3.28) the two banned tackles: grabbing the back of the collar to pull
         a runner down from behind, and dropping the hips and full weight onto his legs. 15 yards and a first down. */
      const r = Math.random(), behind = (ps.tackler.y - c.y) * (off === 0 ? 1 : -1) < -0.3;
      if (r < 0.012) ps.lateFlag = 'Facemask';
      else if (behind && r < 0.022) ps.lateFlag = 'Horse-collar tackle';
      else if (r > 0.9995) ps.lateFlag = 'Hip-drop tackle';
    }
    if (kind === 'oob' && c && c.team === off && !ps.turnover && !ps.lateFlag && watched() && P.some(o => o.team !== off && !o.down && hyp(o.x - c.x, o.y - c.y) < 1.4) && Math.random() < 0.1) ps.lateFlag = 'Unnecessary roughness';  // a shove after he is out
  }

  /* a kickoff that is nobody's return: a touchback (arg: 20 when it hit the landing zone before it went into the end
     zone, 2.69), or short of the landing zone (arg: out of bounds) */
  function finishKickoff(kind, arg) {
    const { off } = FIN;
    FIN.stop = true;
    if (kind === 'kotb') {
      FIN.big = 'Touchback';
      G.adm = true;
      FIN.sub = tname(off) + ' ball' + (arg ? ` at the ${arg}` : '');
      const sp = arg || (ps.los === 50 ? 20 : KTB);
      setBall(off, off === 0 ? sp : 100 - sp, FW / 2);
    } else {
      FIN.big = arg ? 'Kicked out of bounds' : 'Short of the landing zone';
      // NFL 6-2: elect the better spot, measured from the actual tee after any rekick.
      const k = ps.ko, dir = off === 0 ? 1 : -1;
      const y = ps.los - dir * Math.min((ps.los - k.y) * dir, k.free ? 30 : 25);
      setBall(off, y, k.x < FW / 2 ? 0 : FW);
      FIN.sub = `${tname(off)} ball at ${spotTxt(G.los)}`;
    }
  }

  /* a punt that is not returned live: fair caught, downed, a touchback, returned in the sim, or blocked */
  function finishPunt(kind, arg) {
    const { off } = FIN;
    FIN.big = arg.blocked ? 'Blocked!' : 'Punt';
    G.adm = true;  // a change of possession
    FIN.sub = arg.blocked ? `Punt blocked · ${tname(1 - off)} ball at ${spotTxt(arg.y)}` : arg.tb ? 'Touchback' : `${arg.fair ? 'Fair catch' : arg.down ? `${arg.d} yards, downed` : arg.d + ' yards'} · ${tname(1 - off)} ball at ${spotTxt(arg.y)}`;
    FIN.stop = true;
    if (!arg.blocked) credit(ps.qb, 'punts', 1);
    credit(ps.qb, 'puntyd', arg.d || 0);
    if (!arg.tb && (off === 0 ? arg.y >= 80 : arg.y <= 20)) credit(ps.qb, 'in20', 1);
    setBall(1 - off, arg.y, arg.x);
    if (arg.fair && !arg.blocked && !G.net && !G.drill) {
      /* the fair catch kick (3.31): the side that made the catch may kick from its spot on the next snap. With no
         time left in a half it gets one untimed down for it: you are asked; the computer takes it in range when
         three points are worth having (callPlan kicks). */
      const t = 1 - off, dk = (t === 0 ? 100 - arg.y : arg.y) + 10, ld = G.score[t] - G.score[1 - t];
      G.fck = t;
      if (G.clock <= 0 && (G.q === 2 || G.q >= 4) && dk <= 65) {
        if (t === 0 && !AUTO && !QUIET && !G.lock) G.fckAsk = true;
        else if (dk <= 60 && (G.q === 2 || ld >= -3)) G.untimed = 'fck';
      }
    }
  }

  /* after a play by the offense, in a watched game: the broadcast's tracking card for an unlikely catch or a fast
     long run, and a player card for a touchdown, a long gain or a hundred-yard game */
  function broadcastCards(kind, c, off, los, dir) {
    if (kind === 'td' || kind === 'tackle' || kind === 'oob') {
      /* the broadcast's tracking numbers: how unlikely a catch was, and how fast a long run got */
      const gain = kind === 'td' ? Math.round(((off === 0 ? 100 : 0) - los) * dir) : FIN.rpGain, caught = !!ps.caught, cp = caught ? ps.cp : null, mph = (c.top || 0) * 2.0455;  // read now: the play is gone when the card goes up
      if (cp != null && cp < 0.32 && gain >= 8) later(() => statCard(c, Math.round(cp * 100) + '%', 'Completion probability', `${gain}-yard catch`), kind === 'td' ? 6000 : 1000);
      else if (gain >= 25 && mph >= 15) later(() => statCard(c, mph.toFixed(1), 'Top speed · mph', `${gain}-yard ${caught ? 'catch' : 'run'}${kind === 'td' ? ' · touchdown' : ''}`), 6000);
    }
    {
      /* your man's line if he was in it (a career), otherwise the scorer's, or the runner's after 20 yards or more */
      const caught = !!ps.caught, mine = G.me && (c === G.me || (ps.passer === G.me && caught)) ? G.me : null, who = mine || c, gain = FIN.rpGain;  // read now: the play is gone by the time the card goes up
      if (kind === 'td') later(() => playerCard(who, mine && mine !== c ? 'Touchdown pass' : 'Touchdown'), 1600);
      else if ((kind === 'tackle' || kind === 'oob') && gain >= 20 && performance.now() - bcAt > 25000 && (mine || c.team === 0)) later(() => playerCard(who, `${gain}-yard ${mine && mine !== c ? 'completion' : caught ? 'catch' : 'run'}`), 900);
      else if (ps.hundred && ps.hundred === c && kind !== 'td') later(() => playerCard(c, '100 yards'), 900);  // 2.63: a hundred-yard game, as the broadcast marks it
    }
  }

  /* the play of the game so far, and what a practice rep came to */
  function playOfGame(kind, arg, c, off, los, dir) {
    /* is this the play of the game so far? Scores, takeaways, sacks and long gains count; yours count a little more. */
    if (!AUTO && !QUIET && c && !G.drill) {
      const gain = FIN.rpGain || (kind === 'td' && c.team === off && ps.mode !== 'ko' ? Math.round(((off === 0 ? 100 : 0) - los) * dir) : 0);
      const pick6 = FIN.big === 'Interception!', sack = FIN.big === 'Sack!';
      const sc = (kind === 'td' ? 60 + gain * 0.6 : pick6 ? 55 : kind === 'fumble' ? 50 : sack ? 22 : gain) * (c.team === 0 ? 1.2 : 1);
      if (sc >= 15 && (!G.potd || sc > G.potd.score)) {
        const how = ps.mode === 'ko' ? (ps.punt ? 'punt return' : 'kick return') : c.team !== off ? 'return' : ps.caught ? 'catch' : 'run';
        const text = kind === 'td' ? `${c.name}, ${gain > 0 ? gain + '-yard ' : ''}touchdown ${how}` : pick6 ? `${c.name}, interception` : kind === 'fumble' ? `${c.name}, fumble recovery`
          : sack ? `${ps.tackler ? ps.tackler.name : 'The defense'}, sack` : `${c.name}, ${gain}-yard ${how}`;
        G.hl = { score: sc, text };
      }
    }
    if (G.drill) {
      /* what this rep came to, for whoever scores the drill */
      const own = !!c && c.team === off, td = kind === 'td' && own;
      const kick = ps.kick?.type === 'fg' ? ps.kick : null;
      G.drill.reps.push({ kick: kick ? (kick.blocked ? 'Blocked' : kick.arg ? 'Good' : 'Wide ' + kick.side) : null, play: G.op.n, big: FIN.big, gain: td ? Math.round(((off === 0 ? 100 : 0) - los) * dir) : FIN.rpGain, caught: own && !!ps.caught, td,
        takeaway: FIN.big === 'Interception!' || (kind === 'td' && !own) || (kind === 'fumble' && arg.team !== off), tkl: ps.userTkl || 0 });
    }
  }

  function manOfMoment(kind, c, off) {
    /* The man of the moment (1.25): after a sack the sacker, after an interception or a fumble taken away the man who
       came up with it. Once he is back on his feet (1.7 s for a tackler, 1.9 s for the man tackled) the camera cuts
       to him for a short celebration, his side round him: the same shots as a touchdown, quicker. Watched games
       only, never in a hurry-up, and Settings' Cutscenes switch turns it off. */
    G.moment = null;
    if (!FIN.score && cutsOn() && !(hurry(0) || hurry(1))) {
      const who = FIN.big === 'Sack!' ? ps.tackler : FIN.big === 'Interception!' || (kind === 'fumble' && c && c.team !== off) ? c : null;
      if (who && P.indexOf(who) >= 0) G.moment = { team: who.team, who, kind: FIN.big === 'Sack!' ? 'sack' : 'takeaway', group: 0, at: who.down ? 1.9 : who.fell ? 1.7 : 0.5,
        style: FIN.big === 'Sack!' ? [4, 9, 13, 7, 16, 0, 8][Math.floor(Math.random() * 7)] : [14, 15, 11, 9, 4, 2, 17][Math.floor(Math.random() * 7)] };
    }
  }

  function finish0(kind, arg) {
    if (kind === 'fg' && G.patKick != null) return finishPat(!!arg);  // an extra point, not a field goal
    if (ps.fum && ps.fum.pat) return finishBlockedPat(kind);  // a blocked extra point, played out (2.70)
    /* Brought down, or out of bounds, already in the end zone he is attacking: that is a touchdown. The tackle check
       runs before the goal-line check in each step, so a catch in the end zone with a defender on the receiver, or a
       runner hit as he crossed, used to be spotted at the one-yard line and called a first down. */
    const cc = ps && ps.carrier;
    if ((kind === 'tackle' || kind === 'oob') && cc && P.includes(cc) && (cc.team === 0 ? cc.y >= 100 : cc.y <= 0)) {
      kind = 'td';
      goalLine++;
    }
    if (G.try2 != null) return finishTry(kind);
    if (holdingCall(kind)) return;
    const off = ps.offTeam;
    const dir = G.dir;
    const c = ps.carrier;
    const los = ps.los;
    const me = QUIET ? null : G.me;
    lateFlags(kind, c, off);
    G.chg = null;  // a throw still being wound up dies with the play
    FIN.booth = null;
    FIN.big = '';
    FIN.sub = '';
    FIN.stop = false;
    FIN.score = false;
    FIN.rpGain = 0;
    FIN.tryRes = '';
    const s0 = G.score.slice();  // the score before this play, for the booth
    Object.assign(FIN, { c, los, dir, off, me });
    if (kind === 'inc') {
      FIN.big = arg || 'Incomplete';
      G.sig = 'inc';
      FIN.stop = true;
      G.down++;
      G.stats[off].att++;
      credit(ps.passer, 'att', 1);
      react(1 - off, 0.35, 1.4);
    } else if (kind === 'td') {
      finishTouchdown(kind, arg);
    } else if (kind === 'fumble') {
      finishFumble(kind, arg);
    } else if (kind === 'tackle' || kind === 'oob') {
      finishTackleOrOut(kind, arg);
    } else if (kind === 'fg') {
      finishFieldGoal(kind, arg);
    } else if (kind === 'kotb' || kind === 'koshort') {
      finishKickoff(kind, arg);
    } else if (kind === 'punt') {
      finishPunt(kind, arg);
    }
    if (G.poss === off && G.down > 4 && !FIN.score) {
      setBall(1 - off, G.los, G.bx);
      FIN.sub = 'Turnover on downs';
      FIN.stop = true;
      react(1 - off, 0.9, 2.5);
    }
    if ((kind === 'tackle' || kind === 'oob') && ps.fum && ps.fum.blk && c && c.team === off) FIN.big = 'Blocked kick';  // the kicking side fell on it: on fourth down that is still the other side's ball (below)
    if ((kind === 'tackle' || kind === 'oob') && ps.fum && !ps.fum.scoop && !ps.fum.blk) FIN.sub += ps.fum.muff ? ' · muffed, recovered' : ps.fum.back ? ' · fumble, back to where it came out' : ' · fumble, recovered';
    if (G.review && youChallenge() && !AUTO && !QUIET) setTimeout(() => {
      if (G.review && G.state !== 'menu') toast('Close spot · challenge it on the next screen · a timeout if it stands');
    }, 1300);
    G.runoff = !FIN.stop && !FIN.score && !G.drill ? Math.min((hurry(off) && G.poss === off ? 8 : 13) * (kind === 'oob' ? 0.75 : 1), G.clock) : 0;  // the clock keeps running after an in-bounds tackle (there is no clock in practice); a hurry-up offense gets back to the line sooner
    G.clock -= G.runoff;
    twoMinute();
    cpuTimeout();
    if (G.ot && FIN.score) G.otS ? otCheck() : (G.final = true);  // a game already in overtime when this rule came in keeps the old one
    G.last = FIN.sub === 'Turnover on downs' ? FIN.sub : FIN.big;
    if (FIN.big === 'First down' || (FIN.big === 'Touchdown!' && c && c.team === off && ps.mode !== 'ko' && ps.try2 == null && G.try2 == null)) ts(off).fd++;
    if (ps.third != null && !ps.thirdDone) {
      ps.thirdDone = true;
      const t3 = G.third || (G.third = [[0, 0], [0, 0]]);
      t3[ps.third][0]++;
      if (FIN.big === 'First down' || (kind === 'td' && c && c.team === ps.third)) t3[ps.third][1]++;
    }
    callPlay(kind, kind === 'td' ? FIN.tryRes : arg, FIN.big, FIN.sub, FIN.rpGain, c, s0);
    if (!AUTO && !QUIET && !G.drill && G.highs) highCheck();
    if (!AUTO && !QUIET && !G.drill && c && c.team === off) broadcastCards(kind, c, off, los, dir);
    if (G.drive && (FIN.score || G.poss !== off)) G.drive.done = true;
    if (kind !== 'td') snd('whistle');
    unblock();
    ps.after = 0;
    G.rp = !QUIET && !AUTO && !G.net && SET.replay !== false && (kind === 'td' || kind === 'fumble' || FIN.big === 'Interception!' || FIN.rpGain >= 28);
    playOfGame(kind, arg, c, off, los, dir);
    G.state = 'dead';
    manOfMoment(kind, c, off);
    G.deadT = FIN.score ? (!AUTO && !QUIET && G.celeb ? 4.9 : 2.6) : G.moment ? G.moment.at + 2.7 : !AUTO && hurry(G.poss) && G.poss === off ? 1.1 : 1.7;
    if (FIN.booth) {
      G.deadT = Math.max(G.deadT, 2.2);
      banner('Booth review · ' + FIN.booth, G.last, 2050);
    } else banner(FIN.big, FIN.sub, Math.min(2400, G.deadT * 1000 - 150));
    updHud();
  }

  /* A timeout gives back the seconds that ran off after the last play. Three per half for each team. */
  /* NFL: inside the last minute of either half, a foul by the offense that stops the clock (a false start, delay of
     game, intentional grounding) lets the defense take ten seconds off; the offense may spend a timeout instead. A
     defense that is behind declines it. Too few seconds left and the half is over (3.24). */
  function tenSecond(off) {
    if (G.drill || !(G.q === 2 || G.q >= 4) || G.clock > 60 || G.clock <= 0) return '';
    const d = 1 - off;
    if (G.score[d] < G.score[off]) return '';
    if (G.to && G.to[off] > 0) {
      G.to[off]--;
      G.runoff = 0;
      if (!AUTO && !QUIET) toast(`Timeout, ${tname(off)} · instead of the ten-second runoff · ${G.to[off]} left`);
      return 'ref.torun';  // what the referee adds to his call (3.32)
    }
    G.clock = Math.max(0, G.clock - 10);
    if (!AUTO && !QUIET) toast(G.clock > 0 ? 'Ten-second runoff' : 'Ten-second runoff · time has run out');
    return 'ref.runoff';
  }

  // A local coach can regroup before a scrimmage snap. With the game
  // clock stopped, offer a reset only when delay of game is a risk.
  function regroupOK() {
    if (G.lock || G.net || G.netGuest || G.tut || G.drill || G.paused || G.timeoutTaken ||
        !G.to?.[0] || G.try2 != null || G.patKick != null || !pcShow()) return false;
    if (G.state === 'pre' && ps.mode === 'kick') return false;
    return G.runoff > 0 || (pcOn() && G.pc > 0 && G.pc <= 10);
  }

  function timeout(t) {
    if (!G.to || G.to[t] <= 0 || G.drill || (!(G.runoff > 0) && !(t === 0 && regroupOK()))) return false;
    const saved = Math.max(0, G.runoff || 0);
    G.timeoutTaken = true;
    G.to[t]--;
    G.clock = Math.round((G.clock + saved) * 1e6) / 1e6;
    G.runoff = 0;
    G.sig = 'to';  // the officials signal it
    G.adm = G.state !== 'call';
    if (G.state === 'call') G.pc = PC_ADM;  // called from the sheet: the play clock is reset to 25
    hudKey = '';
    if (!AUTO && !QUIET) {
      snd('whistle');
      toast(`Timeout · ${tname(t)} · ${clockTxt(Math.ceil(G.clock))} · ${G.to[t]} left`);
      vo(chance(0.7) ? 'timeout.team.' + tab(t) : 'timeout');
      if (PG.audio) PG.audio.pa(`Timeout, ${tname(t)}.`, { wait: 1.6, clips: ['ref.to.' + tab(t), 'ref.tox' + ((G.ot && !G.mustWin ? 2 : 3) - G.to[t])] });  // after the booth: "Timeout, Outlaws. That's their second timeout
      updHud();
    }
    return true;
  }

  /* The two-minute warning, as the professional game has it: the first time the clock reaches 2:00 in the second or
     the fourth quarter, it stops there. If it got there running between plays it stops at exactly 2:00 (the seconds
     past it are given back), and since the clock is stopped there is nothing for a timeout to save. It is called on
     the play-call sheet that follows. Quarters of two minutes or less have none: there would be nothing before it. */
  const WARN = 120;

  /* The two-minute drill: late in a half, an offense that needs points goes no-huddle. In the fourth quarter that is a
     side that is behind or level, in the last two minutes (or the last half of a short quarter); before halftime,
     anybody with the ball in the last minute (or quarter). Between plays only 8 seconds run instead of 13, and the
     user's play-call sheet comes up sooner, marked "No huddle". Measured: letting it run for two minutes before
     halftime as well, with more passing, put six more points a game on the board; this is the narrower rule. */
  const hurry = t => !G.drill && G.try2 == null && G.clock > 0 && (G.q === 2 ? G.clock <= Math.min(60, G.ql * 0.25) : G.q >= 4 && G.clock <= Math.min(WARN, G.ql * 0.5) && G.score[t] <= G.score[1 - t]);

  /* NFL timing on a runner out of bounds: the clock stops, and starts again on the referee's signal once the ball is
     set (a little less runoff than after a tackle in bounds), except in the last two minutes of the first half and of
     an overtime period and the last five of the game, when it stays stopped until the snap. (It used to stop for
     good every time, all game, which let a team save time it should not have had.) */
  const lateClock = () => (G.q === 2 && G.clock <= WARN) || (G.q === 4 && G.clock <= 300) || (G.q >= 5 && G.clock <= WARN);

  /* the periods with a two-minute warning: the end of each half, the regular season's one overtime period, and in the
     playoffs the second and fourth overtime periods (each pair of them is played as a half). Not when the period is
     no longer than the warning itself. */
  const warnHere = () => (G.q === 2 || G.q === 4 ? G.ql : G.ot && !G.mustWin ? Math.round(G.ql * 2 / 3) : G.ot && G.q % 2 === 0 ? G.ql : 0) > WARN;

  function twoMinute() {
    if (G.drill || !warnHere() || G.clock > WARN || G.clock <= 0 || (G.warned && G.warned[G.q])) return;
    G.warned = Object.assign({}, G.warned, { [G.q]: 1 });
    if (G.clock + G.runoff > WARN) G.clock = WARN;  // it ran down to 2:00 between plays: stopped right there
    G.runoff = 0;
    G.warnNow = true;
    G.adm = true;
    if (G.sig !== 'td') G.sig = 'to';  // the officials give the timeout signal
  }

  /* called on the next play-call sheet: the referee, the booth and a banner */
  function warnCall() {
    if (!G.warnNow) return;
    G.warnNow = false;
    if (AUTO || QUIET) return;
    banner('Two-minute warning', `${G.ot ? 'Overtime' : G.q === 2 ? '2nd quarter' : '4th quarter'} · clock stopped`, 1700);
    snd('whistle');
    if (PG.audio) PG.audio.pa('Two minute warning.', { clips: ['ref.twomin'], wait: 0.4 });
    vo('twomin', { pri: 1, ttl: 6 });
    analyst('a.twomin', 0.5, { big: true, ttl: 9 });
  }

  /* The computer's clock management: late in a half, the side that needs time stops the clock.
     It speaks for team 1 always, and for team 0 when the computer or the career coach runs that team. */
  function cpuTimeout() {
    if (G.runoff <= 0 || G.drill || !(G.q === 2 || G.q >= 4) || G.clock > Math.min(120, G.ql * 0.4)) return;
    for (const t of [0, 1]) {
      if (t === 0 && !AUTO && !G.lock) continue;  // the user decides for their own team
      if (t === 1 && G.net2) continue;  // and in head to head the friend for theirs (2.51)
      const lead = G.score[t] - G.score[1 - t], hasBall = G.poss === t, deep = hasBall && (t === 0 ? G.los > 45 : G.los < 55);
      const want = G.q === 2 ? deep : lead < 0 ? lead >= -16 : lead === 0 && deep;
      if (want && timeout(t)) return;
    }
  }

  /* flags can be switched off in Settings; there are none in practice or on a two-point try */
  const flagsOn = () => SET.pen !== false && !G.drill && G.try2 == null && !G.tut;  // none in the tutorial (2.53): nothing to lose while learning

  /* The referee gives his call to the stadium over the speakers, and the home crowd answers when it has heard which way
     it went: a boo when the flag is on its own team, a cheer when it is on the visitors. The words are spelled out
     ("ten yard penalty"), because the speakers' voice works from spelling. */
  const NUMS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

  const REF = { 'False start': 'ref.false', Offside: 'ref.offside', Holding: 'ref.hold', 'Pass interference': 'ref.pi', 'Offensive pass interference': 'ref.opi', 'Roughing the passer': 'ref.rough', 'Unnecessary roughness': 'ref.unr', 'Illegal formation': 'ref.illf', Facemask: 'ref.face',
    'Illegal contact': 'ref.ic', 'Too many men on the field': 'ref.tmm', 'Horse-collar tackle': 'ref.hc', 'Hip-drop tackle': 'ref.hd', 'Running into the kicker': 'ref.rik', Encroachment: 'ref.enc', 'Neutral zone infraction': 'ref.nzi' };
  /* the analyst on the fouls he has something particular to say about (3.32); the rest get his general remark */
  const AN = { 'ref.opi': 'a.opi', 'ref.ic': 'a.ic', 'ref.tmm': 'a.tmm', 'ref.hc': 'a.hc', 'ref.hd': 'a.hd', 'ref.rik': 'a.rik', 'ref.enc': 'a.enc', 'ref.nzi': 'a.nzi', 'ref.ibb': 'a.ibb' };

  function refCall(text, team, size, clips) {
    if (AUTO || QUIET || !PG.audio) return;
    const a = PG.audio, len = a.pa(text.replace(/\d+/g, n => NUMS[+n] || n), { wait: G.drill ? 0 : 0.9, clips });  // the booth sees the flag first, then the referee has the floor
    vo('flag');
    a.crowd.ooh(0.35);  // a flag is down, and nobody knows on whom yet
    setTimeout(() => {
      if (!G.ros || G.state === 'menu' || G.state === 'over') return;
      if (team === (G.home || 0)) a.crowd.boo(size);  // a flag on the home side is booed, one on the visitors cheered
      else {
        a.crowd.cheer(size, 2);
        if (R3) R3.cheer(size);
      }
      const an = clips && AN[clips[0]];
      analyst(an || 'a.flag', an ? 0.6 : 0.35);
    }, len ? Math.max(500, len * 1000 - 450) : 350);
  }

  /* A flag thrown during the play. The play does not count: the ball goes where the foul puts it, and the down is
     replayed, or it is a first down when the foul gives one. */
  function flagAfter(name, team, y, x, first, text) {
    const off = ps.offTeam, dir = off === 0 ? 1 : -1;
    ps.flagged = true;
    G.adm = true;
    /* Now and then both sides have fouled on the same play: the fouls offset, no yards are walked off and the down is
       played again from where it started (watched games only, off the game's generator). */
    const offs = watched() && Math.random() < 0.06;
    if (offs || team !== off) G.untimed = true;  // the defense's foul, or offsetting ones: the period is not over (see advance)
    ts(team).pen++;
    if (offs) ts(1 - team).pen++;
    else {
      ts(team).peny += parseInt(text, 10) || 0;
      if (first && team !== off) ts(off).fd++;
    }
    unblock();
    if (offs) {
      const other = team === off ? 'Unnecessary roughness' : 'Holding';
      G.los = clamp(ps.los, 1, 99);
      G.togo = Math.max(1, (ps.fd - G.los) * dir);
      G.last = 'Offsetting fouls';
      G.sig = null;
      G.rp = false;
      G.runoff = 0;
      ps.after = 0;
      G.state = 'dead';
      G.deadT = 2.1;
      banner('Flags', `Offsetting fouls · ${name}, ${tname(team)} · ${other}, ${tname(1 - team)} · replay the down`, 2200);
      snd('whistle');
      refCall('Offsetting fouls. Replay the down.', G.home === 0 ? 1 : 0, 0.3, ['ref.offset', 'ref.rep' + G.down]);
      hudKey = '';
      updHud();
      return;
    }
    if (first) setBall(off, y, x);
    else {
      G.los = clamp(y, 1, 99);
      G.togo = Math.max(1, (ps.fd - G.los) * dir);
    }
    G.last = name;
    G.sig = first ? 'fd' : null;
    G.rp = false;
    G.runoff = 0;
    ps.after = 0;
    G.state = 'dead';
    G.deadT = 2.1;
    banner('Flag', `${name}, ${tname(team)} · ${text}`, 1900);
    snd('whistle');
    const yd = parseInt(text, 10);
    refCall(`${name}, ${team === off ? 'offense' : 'defense'}. ${first ? 'Automatic first down' : text.replace(',', ' penalty.').replace('yards', 'yard')}.`, team, 0.7,
      [REF[name], first ? 'ref.auto' : 'ref.yd.' + yd, first ? null : 'ref.rep' + G.down].filter(Boolean));
    hudKey = '';
    updHud();
  }

  /* A flag before the snap: five yards, or half the distance to the goal, and the down is played again */
  function flag(name, team) {
    const off = ps.offTeam, dir = off === 0 ? 1 : -1, onOff = team === off;
    const room = onOff ? (off === 0 ? G.los : 100 - G.los) : (off === 0 ? 100 - G.los : G.los);
    const was = G.los;
    G.los = clamp(G.los + (onOff ? -dir : dir) * Math.min(5, Math.max(1, Math.floor(room / 2))), 1, 99);
    const mv = Math.abs(G.los - was), yd = Math.round(mv);  // what the ball really moved (none, against the offense at its own 1); said in whole yards (5.000000000000007 was read out as five point seven)
    G.togo += onOff ? mv : -mv;
    G.adm = true;
    ts(team).pen++;
    ts(team).peny += yd;
    if (G.togo <= 0) ts(off).fd++;
    if (G.togo <= 0) setBall(off, G.los, G.bx);  // enough for a first down
    G.last = name;
    G.rp = false;
    /* NFL: the offense's own foul before the snap does not stop a running clock (it starts again once the ball is
       set), so a false start cannot be used to save time (3.08). The defense's stops it until the snap. */
    const running = onOff && G.runoff > 0, ten = running ? tenSecond(off) : '';
    if (!running) G.runoff = 0;
    G.state = 'dead';
    G.deadT = 1.9;
    banner('Flag', `${name}, ${tname(team)} · ${yd ? `${yd} yard${yd === 1 ? '' : 's'}` : 'half the distance'}`, 1700);
    snd('whistle');
    const fresh = G.down === 1 && G.togo === 10;
    refCall(`${name}, ${onOff ? 'offense' : 'defense'}. ${yd ? `${yd} yard penalty` : 'Half the distance to the goal'}. ${fresh ? 'First down' : 'Replay the down'}.`, team, 0.55, [REF[name], yd ? 'ref.yd.' + yd : 'ref.half', fresh ? 'ref.first' : 'ref.rep' + G.down, ten].filter(Boolean));
    if (ten === 'ref.runoff') analyst('a.runoff', 0.7, { big: true, ttl: 12 });
    updHud();
  }

  /* your fair catch with no time left (3.31): one untimed down for a fair catch kick, or the half ends */
  function showFck() {
    G.state = 'call';
    P = [];
    ps = null;
    const d = Math.round(100 - G.los + 10);
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>Fair catch · no time left</b><span>${ab(0)} ${G.score[0]} · ${ab(1)} ${G.score[1]}</span></div>
  <div class="cols"><button class="go sm" id="fk1">Kick it<br><small>${d} yards · 3 points</small></button><button class="go sm" id="fk2">${G.q === 2 ? 'Go to halftime' : 'Let it end'}<br><small>No kick</small></button></div></div>`;
    $('#fk1').onclick = () => {
      scr.innerHTML = '';
      G.op = OFF.find(p => p.n === 'Field Goal');
      G.dp = DEF[0];
      hudKey = '';
      begin();
    };
    $('#fk2').onclick = () => {
      scr.innerHTML = '';
      G.fck = null;
      next();
    };
  }

  /* Quarter and game-end bookkeeping. Returns true when the game is over. */
  function advance() {
    if (G.final) return true;
    if (G.drill) return false;
    /* NFL: a period cannot end on a play with an accepted foul by the defense during the down (or offsetting fouls):
       the offense gets one more play with no time on the clock, an untimed down (3.07) */
    if (G.clock <= 0 && G.untimed) {
      const f = G.untimed === 'fck';
      G.untimed = false;
      banner('Untimed down', f ? 'A fair catch kick' : 'The period cannot end on a defensive foul', 1800);
      if (!f && !AUTO && !QUIET && PG.audio) {
        PG.audio.pa('A period cannot end on a defensive foul. There will be one untimed down.', { wait: 0.8, clips: ['ref.untimed'] });
        vo('untimed', { pri: 1, ttl: 8 });
      }
      return false;
    }
    if (G.clock <= 0) {
      const tie = G.score[0] === G.score[1];
      G.runoff = 0;  // too late for a timeout: the period is over
      if (G.q < 4) weatherTurn();  // a quarter break: the weather may turn
      if (G.q === 2) {
        G.q = 3;
        G.clock = G.ql;
        G.to = [3, 3];
        const r2 = G.recv2 != null ? G.recv2 : 1 - G.first;  // the side with the second-half option takes the ball (3.34)
        halfTurn(r2, 3);
        if (!QUIET && !AUTO) G.half = true;
        else banner('Halftime', tname(r2) + ' ball', 1600);
      } else if (G.q >= 4) {
        /* a playoff game goes on while it is level, and while the side that kicked off in overtime still has its
           possession to come or under way: the clock running out does not take it away */
        if (G.q === 4 ? tie : G.mustWin && G.q < 8 && (tie || (G.otS && !G.otS.b))) {
          G.q++;
          G.ot = true;
          /* NFL overtime: in the regular season one period of ten minutes (two thirds of a quarter) with two timeouts
             a side; in the playoffs fifteen-minute periods, three timeouts a side for each pair of them. (It was a
             full quarter every time, with whatever timeouts were left from the fourth.) */
          G.clock = G.mustWin ? G.ql : Math.round(G.ql * 2 / 3);
          if (G.q === 6 || G.q === 8) {
            /* the second and fourth periods follow on as the second quarter does: the same ball, down and distance,
               the ends changed. Only the third starts again, as a half does, with a toss and a kickoff. */
            banner(`End of the ${G.q === 6 ? 'first' : 'third'} overtime period`, 'The teams switch ends', 1800);
            return false;
          }
          if (G.q === 5 || (G.mustWin && G.q === 7)) G.to = G.mustWin ? [3, 3] : [2, 2];
          const otr = rnd() < .5 ? 0 : 1;
          if (G.otS) {
            /* the third period starts as a second half does: the side that lost the first toss has the choice, and
               takes the ball */
            const r = G.otS.lost != null ? G.otS.lost : 1 - G.otS.first;
            halfTurn(r, 7);
            banner('Third overtime period', `${tname(r)} ball`, 1600);
            return false;
          }
          if (!AUTO && !QUIET && G.toss) {
            /* NFL overtime (3.34): a toss of its own at midfield, the visiting captain calling it, no deferring. The
               stadium stays as it stood for the fourth quarter until a goal is chosen. */
            (G.endsP || (G.endsP = {}))[5] = ((G.endsP[3] | 0) ^ 1);
            G.toss = newToss(true);
            G.tossSaid = false;
            G.otToss = true;
            banner('Overtime', 'The captains meet at midfield', 1600);
            vo('ot', { pri: 2 });
            PG.audio && PG.audio.pa('Ladies and gentlemen, we are going to overtime!', { announcer: true, wait: 2, clips: ['pa.ot'] });
            return false;
          }
          kickoff(otr);
          G.otS = { first: otr, a: false, b: false };  // after the kickoff, so that is not counted as a change of possession
          banner('Overtime', `Both sides get the ball · ${tname(otr)} won the toss`, 1600);
          if (!AUTO && !QUIET && PG.audio) PG.audio.pa(`The ${tname(otr)} have won the toss, and will receive.`, { wait: 2.2, clips: ['ref.toss.' + tab(otr)] });
          vo('ot', { pri: 2 });
          if (!AUTO && !QUIET && PG.audio) PG.audio.pa('Ladies and gentlemen, we are going to overtime!', { announcer: true, wait: 5.5, clips: ['pa.ot'] });
        } else {
          G.final = true;
          return true;
        }
      } else {
        G.q++;
        G.clock = G.ql;
        banner(`End of the ${G.q === 2 ? '1st' : '3rd'} quarter`, 'The teams switch ends', 1800);  // render3d.js turns the stadium round
        if (!AUTO && !QUIET) later(() => teamStatsCard(`After ${G.q === 2 ? 'one' : 'three'}`), 1900);
        if (G.around) G.aroundDue = G.q - 1;  // the other games, as far as they have got: shown at your next snap (in a career the quarter often ends in a drive you only hear about)
        vo(G.q === 2 ? 'q.end1' : 'q.end3');
      }
    }
    return false;
  }

  /* The recording of the best play so far is kept whole: the frames, and copies of the 22 players and of the play's
     own state, so it can be shown again from a final screen after the field has been cleared. */
  function keepHighlight() {
    const h = G.hl;
    G.hl = null;
    if (!h || !ps || REC.length < 20) return;
    const at = p => (p ? P.indexOf(p) : -1);
    G.potd = { score: h.score, text: h.text, dir: G.dir, frames: REC.slice(), players: P.map(p => ({ ...p, eng: null, block: null, man: null, bt: null })),
      ps: { ...ps, qb: at(ps.qb), runner: at(ps.runner), tackler: at(ps.tackler), passer: at(ps.passer), carrier: null, air: null, loose: null, recs: [], fum: null, tgt: null } };
  }

  /* shows it; done() puts the final screen back */
  function watchPotd(done) {
    const h = G.potd;
    if (!h || G.state !== 'over') return;
    scr.innerHTML = '';
    P = h.players.map(p => ({ ...p }));
    const at = i => (i >= 0 ? P[i] : null);
    ps = { ...h.ps, qb: at(h.ps.qb), runner: at(h.ps.runner), tackler: at(h.ps.tackler), passer: at(h.ps.passer) };
    G.dir = h.dir;
    REC.length = 0;
    for (const f of h.frames) REC.push(f);
    G.rpEnd = () => {
      P = [];
      ps = null;
      G.state = 'over';
      $('#rp').lastChild.textContent = 'Replay · tap to skip';
      done();
    };
    cam.snap = true;
    G.state = 'replay';
    rpBegin(Math.max(0, REC.length - 270), 'Play of the game');
    stinger();
    G.celeb = null;
    $('#rp').hidden = false;
    $('#banner').classList.remove('on');
  }

  function next() {
    if (!AUTO && !QUIET) clearCards();  // the last play's banner does not hang over the next call
    keepHighlight();
    if (G.rp) {
      G.rp = false;
      if (REC.length > 50 && !(SET.wff && G.watch && !G.me)) return startReplay();  // fast forward goes past the replays too
    }
    if (G.drill) {
      if (--G.drill.left <= 0) return endGame();
      resetDrillBall();
      G.pendKO = null;
      G.score = [0, 0];
      return startCall();
    }  // practice: same spot every rep
    if (G.pat != null) return G.lock ? patKick(G.pat) : showPat();  // your touchdown: one point or two? (a career's coach has chosen the kick)
    if (G.fckAsk) {
      G.fckAsk = false;
      if (G.clock <= 0 && fckNow()) return showFck();  // your fair catch as the half ran out: kick for three, or let it end
    }
    if (advance()) return endGame();
    if (G.otToss) {
      G.otToss = false;
      return playScene('toss', {}, () => tossDone(startCall));  // overtime's coin toss, then its kickoff
    }
    if (G.half) {
      G.half = false;
      return playScene('half', {}, showHalf);  // the teams jog off first
    }
    startCall();
  }

  /* Instant replay: every live frame is recorded (positions, pose flags, the ball); big plays are shown again
     at half speed from a low sideline camera, and then once more from the reverse angle, the way a broadcast does
     it: a camera ahead of the play, looking back at the ball carrier coming toward it. */
  const REC = [];

  function record() {
    if (AUTO || QUIET || !ps) return;
    const n = P.length, d = new Float32Array(n * 8);
    for (let i = 0; i < n; i++) {
      const p = P[i], o = p.eng || p.block, k = i * 8;
      d[k] = p.x;
      d[k + 1] = p.y;
      d[k + 2] = p.vx;
      d[k + 3] = p.vy;
      d[k + 4] = p.anim;
      d[k + 5] = p.thrT;
      d[k + 6] = (p.down ? 1 : 0) | (p.fell ? 2 : 0) | (p.dive > 0 ? 4 : 0) | (p.stun > 0 ? 8 : 0) | (p.juke > 0 ? 16 : 0) | (p.spinT > 0 ? 32 : 0) | (p.eng ? 64 : 0) | (p.block ? 128 : 0) | (p.stiff > 0 ? 256 : 0) | (p.truck > 0 ? 512 : 0) | (p.hurdle > 0 ? 1024 : 0) | (p.hit > 0 ? 2048 : 0) | (p.flat > 0 ? 4096 : 0);
      d[k + 7] = o ? P.indexOf(o) : -1;
    }
    const a = ps.air;
    REC.push({ d, air: a ? { x0: a.x0, y0: a.y0, x1: a.x1, y1: a.y1, t: a.t, T: a.T, h: a.h, kick: a.kick, x: a.x, y: a.y, z: a.z, ti: a.target ? P.indexOf(a.target) : -1 } : null,
      c: ps.carrier ? P.indexOf(ps.carrier) : -1, thrown: ps.thrown, open: ps.open, t: ps.t, loose: ps.loose ? { ...ps.loose } : null });
    if (REC.length > 480) REC.shift();
  }

  /* where the play went: the way the ball carrier (or the ball) was moving from the start of the replay to the end,
     up the field (1) or down it (-1). The reverse angle stands on that side. */
  function rpFocusY(f) {
    return f.c >= 0 ? f.d[f.c * 8 + 1] : f.air ? f.air.y : f.loose ? f.loose.y : null;
  }

  function rpBegin(from, label) {
    G.rpI = G.rpFrom = from;
    G.rpAngle = 0;
    G.rpLabel = label;
    const y0 = REC[from] ? rpFocusY(REC[from]) : null, y1 = REC.length ? rpFocusY(REC[REC.length - 1]) : null;
    G.rpDir = y0 !== null && y1 !== null && Math.abs(y1 - y0) > 1 ? Math.sign(y1 - y0) : G.dir || 1;
    $('#rp').lastChild.textContent = label + ' · tap to skip';
  }

  /* 3.48: the broadcast's stinger. A replay cuts in, turns to the reverse angle and hands back to the game behind a
     band in the home team's colors with the league's mark, which sweeps off the screen and shows the new picture:
     the cut happens under it instead of in plain sight. Only the picture is touched (a class on #wipe). */
  function stinger() {
    if (AUTO || QUIET || window.PG_TEST) return;
    const w = $('#wipe'), t = TEAMS[G.tm[G.home || 0]] || TEAMS[0];
    if (!w || !t) return;
    w.style.setProperty('--w1', t.c1);
    w.style.setProperty('--w2', t.c2 || '#f1f1f1');
    w.classList.remove('sweep');
    void w.offsetWidth;  // restart the sweep
    w.classList.add('sweep');
  }

  function startReplay() {
    stinger();
    cam.snap = true;
    G.state = 'replay';
    rpBegin(Math.max(0, REC.length - 200), 'Replay');
    G.celeb = null;
    $('#rp').hidden = false;
    $('#banner').classList.remove('on');
    snd('throw');
  }

  function endReplay() {
    stinger();
    $('#rp').hidden = true;
    G.rpAngle = 0;
    REC.length = 0;
    if (G.rpEnd) {
      // it was the play of the game, shown from a final screen
      const f = G.rpEnd;
      G.rpEnd = null;
      return f();
    }
    next();
  }

  function replayStep(dt) {
    G.rpI += dt * 60 * (G.rpAngle ? 0.55 : 0.5);
    const i = Math.floor(G.rpI);
    if (i >= REC.length - 1) {
      if (G.rpAngle === 0 && REC.length - G.rpFrom > 60) {
        /* once more, from the reverse angle: the last two and a half seconds of the play, where it was decided */
        G.rpAngle = 1;
        G.rpI = Math.max(G.rpFrom, REC.length - 150);
        cam.snap = true;
        stinger();
        $('#rp').lastChild.textContent = G.rpLabel + ' · reverse angle';
        return;
      }
      return endReplay();
    }
    const f = REC[i], g = REC[i + 1], u = G.rpI - i, n = Math.min(P.length, f.d.length / 8);
    for (let j = 0; j < n; j++) {
      const p = P[j], k = j * 8, fl = f.d[k + 6], o = f.d[k + 7];
      p.x = lerp(f.d[k], g.d[k], u);
      p.y = lerp(f.d[k + 1], g.d[k + 1], u);
      p.vx = f.d[k + 2];
      p.vy = f.d[k + 3];
      p.anim = lerp(f.d[k + 4], g.d[k + 4], u);
      p.thrT = f.d[k + 5];
      p.down = !!(fl & 1);
      p.fell = fl & 2 ? 1 : 0;
      p.dive = fl & 4 ? 0.2 : 0;
      p.stun = fl & 8 ? 0.2 : 0;
      p.juke = fl & 16 ? 0.2 : 0;
      p.spinT = fl & 32 ? 0.2 : 0;
      p.eng = fl & 64 ? P[o] || null : null;
      p.block = fl & 128 ? P[o] || null : null;
      p.stiff = fl & 256 ? 0.2 : 0;
      p.truck = fl & 512 ? 0.2 : 0;
      p.hurdle = fl & 1024 ? 0.25 : 0;
      p.hit = fl & 2048 ? 0.2 : 0;
      p.flat = fl & 4096 ? 0.2 : 0;
      p.jog = 0;
    }
    const a = f.air, b = g.air || a;
    ps.air = a ? Object.assign({}, a, { target: a.ti >= 0 ? P[a.ti] : null, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), t: lerp(a.t, b.t, u) }) : null;
    ps.carrier = f.c >= 0 ? P[f.c] : null;
    ps.thrown = f.thrown;
    ps.open = f.open;
    ps.t = f.t;
    ps.loose = f.loose;
  }

  function endGame() {
    G.state = 'over';
    if (G.live && !AUTO) liveClear();  // a finished game is not continued
    P = [];
    ps = null;
    G.me = null;
    setBrief('');
    setPad('none');
    if (!AUTO && !G.drill) {
      const w = G.score[0] - G.score[1];
      snd('whistle', { long: true });
      if (w > 0) {
        snd('fanfare');
        react(0, 1.2, 5);
      } else if (w < 0) snd('lose');
      // the championship game: the booth names the champions
      if (G.title && w !== 0) vo(chance(0.6) ? 'champ.team.' + tab(w > 0 ? 0 : 1) : 'champ', { pri: 2 });
      else vo(w === 0 ? 'final.tie' : chance(0.5) ? 'win.team.' + tab(w > 0 ? 0 : 1) : w > 0 ? 'final.win' : 'final.loss', { pri: 2 });
      if (G.callout && w !== 0) analyst(w > 0 ? 'call.won' : 'call.lost', 1, { big: true, ttl: 12 });
      else analyst('a.final', 0.8, { big: true, ttl: 10 });
      if (!QUIET && PG.audio) PG.audio.pa('Thank you for coming out today. Please drive home safely.', { announcer: true, wait: 7, clips: ['pa.thanks'] });  // the stadium empties (3.32)
    }
    if (!AUTO && !G.drill && G.mode !== 'camp' && PG.locker) PG.locker.game({ team: G.tm[0], won: G.score[0] > G.score[1], title: !!G.title });
    if (!AUTO && !G.drill && G.mode !== 'camp' && PG.daily) PG.daily.game({ us: G.score[0], them: G.score[1], stats: G.stats, mode: G.mode, perf: G.perfN || 0 });
    if (!AUTO && !G.drill && PG.milestones) PG.milestones.game({ us: G.score[0], them: G.score[1], stats: G.stats, ot: G.ot, diff: G.diff, weather: G.env && G.env.weather, scores: G.scores || [] });
    /* the handshake at midfield first (a cutscene: skipped in simulations, practice, and when they are switched off) */
    const done = () => {
      if (G.onEnd) G.onEnd({ env: G.env, pgr: G.pgr, mateLog: G.mateLog, score: G.score.slice(), my: G.my, stats: G.stats, ot: G.ot, potg: playerOfGame(), wmvp: G.score[0] === G.score[1] ? null : playerOfGame(G.score[0] > G.score[1] ? 0 : 1), potgHtml: potgHtml(), box: G.box, potdHtml: potdHtml(), scoringHtml: scoringHtml(G.scores), drill: G.drill });
      else showFinal();
    };
    /* a game won on its last score, in overtime or with the fourth quarter all but gone, ends with the winners on the
       field (the walk-off) instead of the handshake */
    const last = (G.scores || [])[(G.scores || []).length - 1], wn = G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1;
    const took = last && wn >= 0 && last.team === wn && Math.abs(G.score[0] - G.score[1]) <= (last.kind === 'TD' ? 8 : 3), late = last && (G.ot || (last.q >= 4 && last.c <= 10));
    if (took && late) {
      const h = last.kind === 'TD' && G.hero && G.hero.team === wn ? G.hero : null;  // a touchdown: the man who scored it; a field goal: the kicker, at midfield
      return playScene('walkoff', { team: wn, role: h ? h.role : G.ros[wn].K ? 'K' : 'QB', num: h && h.num, name: h && h.name, x: h ? h.x : null, y: h ? h.y : null }, done);
    }
    playScene('final', {}, done);
  }

