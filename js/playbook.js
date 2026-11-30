/* PocketFootball: your own plays (2.39). A play is a formation from the book and a route drawn for each receiver you
   want out on a pattern (the others stay in and block). They are kept on this device, shown under Mine on the
   play-call sheet, and run like any other pass: the routes go into the engine's route table (PG.data.ROUTES) under
   their own names, measured from where each man lines up, toward the middle of the field as positive, so a flipped
   call mirrors them like the book's own. Opened from Training camp, where Free practice can run them. */
(() => {
  'use strict';
  const PG = window.PG, { load, save, scr, $ } = PG, esc = PG.esc, D = PG.data, KEY = 'pg.myplays.v1', MAX = 24;
  const S = Object.assign({ plays: [] }, load(KEY, {}));
  const persist = () => save(KEY, S);
  const FORMS = Object.keys(D.FORM).filter(f => D.FNAME[f]);
  const NAME_OK = s => String(s || '').replace(/[^\p{L}\p{N} '\-.!&]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 22);

  /* the engine's view of a saved play: its routes registered, a call the sheet can hold */
  let calls = [];
  function register() {
    for (const k of Object.keys(D.ROUTES)) if (/^u_/.test(k)) delete D.ROUTES[k];
    calls = S.plays.filter(p => D.FORM[p.f] && p.r && Object.keys(p.r).length).map(p => {
      const r = {};
      let deep = 0;
      for (const role in p.r) {
        if (!D.FORM[p.f][role] || role === 'QB') continue;
        const nm = 'u_' + p.id + '_' + role;
        D.ROUTES[nm] = { p: p.r[role].map(([x, y]) => [x, y]) };
        D.RNAME[nm] = 'drawn';
        r[role] = nm;
        deep = Math.max(deep, ...p.r[role].map(q => q[1]));
      }
      return { n: p.n, cat: deep > 14 ? 'deep' : 'short', f: p.f, r, mine: p.id, d: 'Your play' };
    }).filter(c => Object.keys(c.r).length);
  }
  register();

  /* ---------- the library ---------- */
  function open(back) {
    PG.toMenu();
    const bk = back || (PG.camp ? PG.camp.open : PG.showMenu);
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ ${back ? 'Back' : PG.camp ? 'Training camp' : 'Menu'}</button><h1 class="sm">Your plays</h1>
  <p class="tag">${calls.length ? `${calls.length} of ${MAX}. Call them under Mine on the play sheet.` : 'Pick a formation, then draw a route for each receiver.'}</p>
  <div class="grid pbk">${S.plays.length < MAX ? '<button class="card pnew" id="pbn"><i>+</i><b>New play</b><small>Draw your own</small></button>' : ''}${calls.map(c => `<button class="card" data-p="${esc(c.mine)}"><canvas></canvas><b>${esc(c.n)}</b><small>${esc(D.FNAME[c.f] || '')}</small></button>`).join('')}</div>
  ${calls.length ? `<button class="btn2" id="pbt" style="margin-top:12px">Try them in Free practice</button>` : ''}</div>`;
    $('#bk').onclick = bk;
    if ($('#pbn')) $('#pbn').onclick = () => edit(null, () => open(back));
    scr.querySelectorAll('[data-p]').forEach(b => {
      const c = calls.find(x => x.mine === b.dataset.p);
      if (PG.drawArt && c) PG.drawArt(b.querySelector('canvas'), c, false);
      b.onclick = () => edit(S.plays.find(p => p.id === b.dataset.p), () => open(back));
    });
    if ($('#pbt')) $('#pbt').onclick = () => PG.camp && PG.camp.practice();
  }

  /* ---------- the editor ----------
     The field from 8 yards behind the ball to 34 beyond it. Tap a receiver to pick him, then drag: his route follows
     your finger from where he lines up. Tap him again (while he is picked) to take his route away. */
  const Y0 = -8, Y1 = 34, XW = 25;
  function edit(play, back) {
    const p = play ? JSON.parse(JSON.stringify(play)) : { id: Date.now().toString(36), n: '', f: 'gun', r: {} };
    let sel = null;
    const elig = () => Object.keys(D.FORM[p.f]).filter(r => r !== 'QB');
    const draw0 = () => {
      scr.innerHTML = `<div class="menu read pbe"><button class="back" id="bk">‹ Your plays</button><h1 class="sm">${play ? 'Edit play' : 'New play'}</h1>
  <input id="pbname" class="nk" maxlength="22" placeholder="Name it" value="${esc(p.n)}" aria-label="Play name" autocomplete="off">
  <div class="fms" id="pbf" role="group" aria-label="Formation">${FORMS.map(f => `<button data-f="${f}" class="${f === p.f ? 'on' : ''}" aria-pressed="${f === p.f}">${esc(D.FNAME[f].replace(/^Gun /, ''))}</button>`).join('')}</div>
  <div class="pbc"><canvas id="pbcv" aria-label="The field: tap a receiver, then drag his route"></canvas></div>
  <p class="note" id="pbh"></p>
  <div class="row2"><button class="go sm" id="pbs">Save</button><button class="btn2" id="pbx">Clear routes</button></div>
  ${play ? '<button class="btn2 warn" id="pbd" style="margin-top:8px">Delete play</button>' : ''}</div>`;
      $('#bk').onclick = back;
      $('#pbname').oninput = e => (p.n = e.target.value);
      scr.querySelectorAll('#pbf button').forEach(b => (b.onclick = () => {
        if (b.dataset.f === p.f) return;
        p.f = b.dataset.f;
        /* routes stay with the men who are still in the new formation */
        for (const r of Object.keys(p.r)) if (!D.FORM[p.f][r]) delete p.r[r];
        sel = null;
        PG.snd('tick');
        const x = scr.querySelector('#pbf').scrollLeft;
        draw0();
        scr.querySelector('#pbf').scrollLeft = x;
      }));
      $('#pbx').onclick = () => {
        p.r = {};
        sel = null;
        paint();
      };
      $('#pbs').onclick = () => {
        p.n = NAME_OK(p.n) || 'My play ' + (S.plays.length + (play ? 0 : 1));
        if (!Object.keys(p.r).length) return PG.toast('Draw at least one route first');
        const i = S.plays.findIndex(x => x.id === p.id);
        if (i >= 0) S.plays[i] = p;
        else S.plays.push(p);
        persist();
        register();
        PG.snd('chime');
        PG.toast(`Saved: ${p.n}`);
        back();
      };
      if ($('#pbd')) $('#pbd').onclick = () => {
        S.plays = S.plays.filter(x => x.id !== p.id);
        persist();
        register();
        PG.toast('Play deleted');
        back();
      };
      wire();
      paint();
    };

    /* the field's frame: yards to pixels */
    let cv, cx, W, H, k;
    const X = x => W / 2 + x * k, Y = y => H - (y - Y0) * k, toYd = (px, py) => [(px - W / 2) / k, Y0 + (H - py) / k];
    const at = r => D.FORM[p.f][r];
    const side = r => (at(r)[0] < -0.01 ? 1 : -1);  // as mkRoute: inside is + for a man on the left
    const abs = (r, [x, y]) => [at(r)[0] + x * side(r), at(r)[1] + y];  // a stored point, on the field
    const rel = (r, [x, y]) => [+((x - at(r)[0]) * side(r)).toFixed(1), +(y - at(r)[1]).toFixed(1)];

    function paint() {
      if (!cv) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      k = W / (XW * 2);
      H = (Y1 - Y0) * k;
      cv.style.height = H + 'px';
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx = cv.getContext('2d');
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.fillStyle = '#1f6e36';
      cx.fillRect(0, 0, W, H);
      cx.strokeStyle = 'rgba(255,255,255,.14)';
      cx.lineWidth = 1;
      for (let y = 0; y <= Y1; y += 5) {
        cx.beginPath();
        cx.moveTo(0, Y(y));
        cx.lineTo(W, Y(y));
        cx.stroke();
      }
      cx.fillStyle = 'rgba(255,255,255,.4)';
      cx.font = '600 10px system-ui,sans-serif';
      for (let y = 10; y <= 30; y += 10) cx.fillText('+' + y, 4, Y(y) - 3);
      cx.strokeStyle = 'rgba(120,180,255,.8)';  // the line of scrimmage
      cx.lineWidth = 2;
      cx.beginPath();
      cx.moveTo(0, Y(0));
      cx.lineTo(W, Y(0));
      cx.stroke();
      cx.fillStyle = '#fff';
      for (const o of D.OLR) cx.fillRect(X(D.OLX[o]) - 5, Y(-0.6) - 5, 10, 10);
      cx.lineCap = cx.lineJoin = 'round';
      for (const r of elig()) {
        const pts = p.r[r];
        if (!pts) continue;
        const path = [at(r), ...pts.map(q => abs(r, q))];
        cx.strokeStyle = cx.fillStyle = r === sel ? '#7fd0ff' : '#ffffff';
        cx.lineWidth = 3.5;
        cx.beginPath();
        path.forEach(([x, y], i) => (i ? cx.lineTo(X(x), Y(y)) : cx.moveTo(X(x), Y(y))));
        cx.stroke();
        const [a, b] = [path[path.length - 2], path[path.length - 1]], an = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        cx.beginPath();
        cx.moveTo(X(b[0]) + Math.cos(an) * 9, Y(b[1]) + Math.sin(an) * 9);
        cx.lineTo(X(b[0]) + Math.cos(an + 2.5) * 8, Y(b[1]) + Math.sin(an + 2.5) * 8);
        cx.lineTo(X(b[0]) + Math.cos(an - 2.5) * 8, Y(b[1]) + Math.sin(an - 2.5) * 8);
        cx.fill();
      }
      for (const r of Object.keys(D.FORM[p.f])) {
        const [x, y] = at(r), on = r === sel, rec = r !== 'QB';
        cx.beginPath();
        cx.arc(X(x), Y(y), on ? 11 : 9, 0, 7);
        cx.fillStyle = r === 'QB' ? '#9aa6bb' : on ? '#7fd0ff' : p.r[r] ? '#ffffff' : '#c9d3e3';
        cx.fill();
        if (rec) {
          cx.fillStyle = '#0b1424';
          cx.font = '800 9px system-ui,sans-serif';
          cx.textAlign = 'center';
          cx.textBaseline = 'middle';
          cx.fillText(r.replace(/2$/, ''), X(x), Y(y) + 0.5);
          cx.textAlign = 'start';
          cx.textBaseline = 'alphabetic';
        }
      }
      const n = Object.keys(p.r).length, h = $('#pbh');
      if (h) h.textContent = sel ? `${sel}: drag from anywhere to draw his route. Tap him again to clear it.` : n ? `${n} route${n === 1 ? '' : 's'}. The rest stay in and block.` : 'Tap a receiver, then drag his route.';
    }

    /* keep the corners of what was drawn: a point when the line turns, at most six */
    function simplify(pts, eps) {
      if (pts.length < 3) return pts;
      const [a, b] = [pts[0], pts[pts.length - 1]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      let im = 0, dm = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const d = Math.abs((pts[i][0] - a[0]) * dy - (pts[i][1] - a[1]) * dx) / L;
        if (d > dm) [dm, im] = [d, i];
      }
      return dm > eps ? simplify(pts.slice(0, im + 1), eps).slice(0, -1).concat(simplify(pts.slice(im), eps)) : [a, b];
    }

    function wire() {
      cv = $('#pbcv');
      let drawing = null;
      const pos = e => {
        const b = cv.getBoundingClientRect();
        return toYd(e.clientX - b.left, e.clientY - b.top);
      };
      const near = ([x, y]) => elig().map(r => [r, Math.hypot(at(r)[0] - x, at(r)[1] - y)]).sort((a, b) => a[1] - b[1]).find(([, d]) => d < 2.2);
      cv.onpointerdown = e => {
        const q = pos(e), hit = near(q);
        e.preventDefault();
        if (hit) {
          if (hit[0] === sel && p.r[sel]) {
            delete p.r[sel];
            PG.snd('tick');
          } else sel = hit[0];
          paint();
          drawing = { pts: [at(sel)], fresh: true };
          cv.setPointerCapture(e.pointerId);
          return;
        }
        if (!sel) return PG.toast('Tap a receiver first');
        drawing = { pts: [at(sel)], fresh: false };
        cv.setPointerCapture(e.pointerId);
      };
      cv.onpointermove = e => {
        if (!drawing || !sel) return;
        const [x, y] = pos(e), q = [Math.max(-XW + 1, Math.min(XW - 1, x)), Math.max(-6, Math.min(Y1 - 1, y))], last = drawing.pts[drawing.pts.length - 1];
        if (Math.hypot(q[0] - last[0], q[1] - last[1]) < 0.8) return;
        drawing.pts.push(q);
        if (drawing.pts.length > 2 || Math.hypot(q[0] - at(sel)[0], q[1] - at(sel)[1]) > 2.5) {
          p.r[sel] = drawing.pts.slice(1).map(z => rel(sel, z));
          paint();
        }
      };
      cv.onpointerup = cv.onpointercancel = () => {
        if (drawing && sel && drawing.pts.length > 2) {
          const s = simplify(drawing.pts, 0.9).slice(1);
          p.r[sel] = (s.length > 6 ? s.filter((_, i) => i % Math.ceil(s.length / 6) === 0 || i === s.length - 1) : s).map(z => rel(sel, z));
          PG.snd('tick');
          paint();
        }
        drawing = null;
      };
      addEventListener('resize', paint, { once: true });
    }
    draw0();
  }

  PG.playbook = {
    open,
    edit: id => edit(S.plays.find(p => p.id === id) || null, () => open()),
    /* the calls for the play sheet's Mine tab */
    calls: () => calls,
    /* test hooks */
    get data() {
      return S;
    },
    test: { register, add(play) {
      S.plays.push(Object.assign({ id: Date.now().toString(36) + S.plays.length, n: 'Test', f: 'gun', r: {} }, play));
      persist();
      register();
      return calls[calls.length - 1];
    }, reset() {
      S.plays = [];
      persist();
      register();
    } }
  };
})();
