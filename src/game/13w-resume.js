/* src/game/13w-resume.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- a game saved as it goes (4.03) ----------
     The owner: "make it so u can save games mid game and continue from where u left off". An exhibition, a season
     game or a career game is written down each time a play is about to be called (startCall), so leaving the game,
     closing the app or the phone dying loses no more than the play in progress. Continuing puts the same score,
     clock, down, distance, timeouts, rosters and box score back and picks up at that play call; the players walk on
     from the huddle. One game is kept: starting another game of the kind that saves replaces it, and a game that
     ends is forgotten. Drills, the tutorial, practice and head to head are never saved. */
  const LIVE_KEY = 'pg.live';
  /* what is not kept: the game's callbacks (made again by whoever starts it), the players on the field, replays */
  const LIVE_SKIP = new Set(['hl', 'potd', 'rpEnd', 'liveP', 'sel', 'me', 'celeb', 'scene', 'pad', 'chg', 'paused', 'net', 'net2', 'netGuest', 'tut', 'drill']);

  function liveSave() {
    if (AUTO || QUIET || window.PG_TEST || !G.live || G.drill || G.tut || G.net || G.netGuest || G.state === 'over') return;
    try {
      const g = JSON.stringify(G, function (k, v) {
        if (typeof v === 'function') return undefined;
        if (this === G && LIVE_SKIP.has(k)) return undefined;
        if (v && typeof v === 'object' && P.includes(v)) return null;
        return v;
      });
      localStorage.setItem(LIVE_KEY, `{"v":1,"at":${Date.now()},"tag":${JSON.stringify(G.live.tag)},"o":${JSON.stringify(G.live.o || null)},"G":${g}}`);
    } catch (_) {}
  }
  function livePeek() {
    try {
      const s = JSON.parse(localStorage.getItem(LIVE_KEY) || 'null');
      return s && s.v === 1 && s.G && s.tag ? s : null;
    } catch (_) {
      return null;
    }
  }
  function liveClear() {
    try {
      localStorage.removeItem(LIVE_KEY);
    } catch (_) {}
  }

  /* startGame has made the game afresh (its callbacks, the HUD, the teams' logos); the saved one goes over it */
  function liveRestore(s) {
    const keep = {};
    for (const k in G) if (typeof G[k] === 'function') keep[k] = G[k];
    Object.assign(G, s.G, keep, { live: G.live, paused: false, pad: null, me: null, sel: null, celeb: null, scene: null, hl: null, potd: null, rpEnd: null, liveP: null });
    P = [];
    ps = null;
    hudKey = '';
    G.state = 'dead';
    if (PG.audio && !AUTO) PG.audio.weather(G.env.weather);
    banner('Welcome back', `Q${G.q > 4 ? 'OT' : G.q} · ${clockTxt(G.clock)}`, 1600);
    startCall();
  }

  /* the home screen's strip for a saved game: the two teams, the score, the quarter and the clock */
  function liveStrip() {
    const s = livePeek();
    if (!s || !s.G.tm || !TEAMS[s.G.tm[0]] || !TEAMS[s.G.tm[1]]) return '';
    const g = s.G, t = i => TEAMS[g.tm[i]], kind = s.tag === 'exh' ? 'Exhibition' : s.tag.startsWith('season') ? 'Season' : 'Career';
    return `<div class="lvg"><button id="mLv" aria-label="Continue your ${kind.toLowerCase()} game, ${esc(t(0).name)} ${g.score[0]}, ${esc(t(1).name)} ${g.score[1]}"><i style="--c:${t(0).c1}">${esc(t(0).ab)}</i><b>${g.score[0]}<em>–</em>${g.score[1]}</b><i style="--c:${t(1).c1}">${esc(t(1).ab)}</i><span><small>${kind} · ${g.q > 4 ? 'OT' : 'Q' + g.q} ${clockTxt(g.clock)}</small>Continue ›</span></button><button id="mLx" class="lvx" aria-label="Forget this game">✕</button></div>`;
  }
  function liveStripOn(redraw) {
    const b = $('#mLv'), x = $('#mLx'), s = livePeek();
    if (!b || !s) return;
    b.onclick = () => {
      snd('whistle');
      if (s.tag === 'exh') startGame({ ...(s.o || {}), live: 'exh', resume: s });
      else if (s.tag.startsWith('season')) PG.season && PG.season.resume ? PG.season.resume() : showExh();
      else PG.career && PG.career.resume ? PG.career.resume() : showExh();
    };
    x.onclick = () => {
      if (!x.classList.contains('sure')) {
        x.classList.add('sure');
        x.textContent = 'Forget?';
        return;
      }
      liveClear();
      redraw();
    };
  }

  /* for season.js and career.js: the saved game, if it is this week's game in this save */
  window.PG.live = {
    match: tag => {
      const s = livePeek();
      return s && s.tag === tag ? s : null;
    },
    get tag() {
      const s = livePeek();
      return s ? s.tag : null;
    },
    clear: liveClear,
  };
