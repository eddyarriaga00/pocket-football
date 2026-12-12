/* src/game/13-rendering.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- rendering ---------- */
  function camUpd(dt, snapNow) {
    const myT = G.netGuest ? 1 : 0;  // head to head: the friend's phone looks on from its own side
    let fx = G.bx, fy = G.los, up = G.poss === myT;
    if (ps) {
      up = ps.offTeam === myT;
      fx = ps.bx;
      fy = ps.los;
      if (G.state === 'live' || G.state === 'kicka' || G.state === 'dead' || G.state === 'replay') {
        if (ps.air) {
          fx = ps.air.x;
          fy = ps.air.y;
        } else if (ps.carrier) {
          fx = ps.carrier.x;
          fy = ps.carrier.y;
          up = ps.carrier.team === myT;
        } else if (ps.fum && ps.loose) {
          // stay on the loose ball
          fx = ps.loose.x;
          fy = ps.loose.y;
        } else {
          fx = cam.fx;
          fy = cam.fy;
        }
      }
    }
    if (G.state === 'menu') fy = 50;
    cam.fx = fx;
    cam.fy = fy;
    cam.up = up;
    if (snapNow) cam.snap = true;
    const tx = lerp(FW / 2, fx, 0.8), ty = fy - (up ? 10.5 : 18), k = snapNow ? 1 : Math.min(1, dt * 4.5);
    cam.x += (tx - cam.x) * k;
    cam.y += (ty - cam.y) * k;
  }

  function pj(x, y, z = 0) {
    if (R3) return R3.project(x, y, z);
    const dx = x - cam.x, dy = y - cam.y, dz = z - CAMH, d = dy * CS - dz * SN;
    if (d < 1) return null;
    const s = F * (SET.zoom || 1) / d;
    return { x: W / 2 + dx * s, y: CY - (dy * SN + dz * CS) * s, s };
  }

  function quad(x0, y0, x1, y1, fill) {
    const a = pj(x0, y0), b = pj(x1, y0), c = pj(x1, y1), d = pj(x0, y1);
    if (!a || !b || !c || !d) return;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.lineTo(d.x, d.y);
    ctx.fill();
  }

  function gline(x0, y0, x1, y1, w, col, z0 = 0, z1 = 0) {
    const a = pj(x0, y0, z0), b = pj(x1, y1, z1);
    if (!a || !b) return;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(1, (a.s + b.s) / 2 * w);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function gtext(t, x, y, size, col) {
    const p = pj(x, y), p2 = pj(x, y + 1);
    if (!p || !p2 || p.s < 2.5) return;
    const k = p.s * size / 40;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(k, k * (p.y - p2.y) / p.s);
    ctx.font = '800 40px Archivo,"Helvetica Neue",Arial,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = col;
    ctx.fillText(t, 0, 0);
    ctx.restore();
  }

  function gpoly(x, y, rx, ry, fill, stroke, lw) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = i / 24 * 6.2832, q = pj(x + Math.cos(a) * rx, y + Math.sin(a) * ry);
      if (!q) return;
      i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw || 2;
      ctx.stroke();
    }
  }

  const crowd = Array.from({ length: 520 }, () => ({ x: rnd(), y: rnd(), c: pick(['#39476b', '#56648c', '#8a94b3', '#b7455a', '#5f86c9', '#2f3a5c']) }));

  function post(y) {
    const cx = FW / 2, c = '#e9edf5';
    gline(cx, y, cx, y, 0.22, c, 0, 3.3);
    gline(cx - 3.1, y, cx + 3.1, y, 0.2, c, 3.3, 3.3);
    gline(cx - 3.1, y, cx - 3.1, y, 0.18, c, 3.3, 13);
    gline(cx + 3.1, y, cx + 3.1, y, 0.18, c, 3.3, 13);
  }

  // A repeating section of the bowl. Keep the existing crowd seed and camera pan.
  const stand = document.createElement('canvas');
  let standKey = '';
  function drawStand(hz, team) {
    const key = [team.ab, team.c1, team.c2].join('|');
    if (key !== standKey) {
      stand.width = 360;
      stand.height = 82;
      const c = stand.getContext('2d');
      c.fillStyle = '#101929';
      c.fillRect(0, 0, 360, 82);
      for (let row = 0; row < 14; row++) {
        const y = row * 5 + (row >= 7 ? 8 : 0);
        c.fillStyle = '#28354c';
        c.fillRect(0, y, 360, 4);
        for (let x = 0; x < 360; x += 5) {
          const d = crowd[(row * 73 + x / 5) % crowd.length];
          if (x % 90 < 6) continue;
          c.fillStyle = d.x < .35 ? team.c1 : d.x < .5 ? team.c2 : d.c;
          c.fillRect(x + d.y, y, 4, 4);
          c.fillStyle = d.y < .5 ? '#b58a70' : '#795546';
          c.fillRect(x + 1, y - 1, 2, 2);
        }
      }
      c.fillStyle = team.c1;
      c.fillRect(0, 35, 360, 8);
      c.fillStyle = team.c2;
      c.fillRect(0, 78, 360, 2);
      c.fillStyle = 'rgba(4,10,22,.36)';
      c.fillRect(0, 0, 360, 82);
      c.fillStyle = '#edf6ff';
      c.font = 'bold 7px sans-serif';
      c.textAlign = 'center';
      for (let x = 45; x < 360; x += 90) c.fillText(team.ab, x, 42, 55);
      standKey = key;
    }
    const off = Math.round((cam.x - FW / 2) * 3);
    for (let x = -8 - ((off % 360 + 360) % 360); x < W + 8; x += 360)
      ctx.drawImage(stand, x, Math.round(hz) - 82);
  }

  function drawField() {
    const hz = pj(FW / 2, 116)?.y ?? H;
    ctx.fillStyle = '#0c172b';
    ctx.fillRect(-8, -8, W + 16, hz + 12);
    drawStand(hz, TEAMS[G.tm[0]]);
    ctx.fillStyle = '#16482a';
    ctx.fillRect(-8, hz, W + 16, H - hz + 8);
    const yN = Math.max(-13, cam.y - 16), t0 = TEAMS[G.tm[0]], t1 = TEAMS[G.tm[1]];
    quad(-12, yN, FW + 12, 116, '#1b5a30');
    for (let y = -10; y < 110; y += 5) {
      const a = Math.max(y, yN), b = y + 5;
      if (b <= yN) continue;
      quad(0, a, FW, b, y < 0 ? t0.c1 : y >= 100 ? t1.c1 : (Math.floor(y / 5) & 1 ? '#30884d' : '#247642'));
    }
    for (const [y, t] of [[-5, t0], [105, t1]]) {
      if (y + 4 < yN) continue;
      for (const edge of [y - 4, y + 4]) gline(1, edge, FW - 1, edge, .36, t.c2);
    }
    ctx.globalAlpha = 0.8;
    gpoly(FW / 2, 50, 5.5, 5.5, t0.c1, t0.c2, 3);
    ctx.globalAlpha = 1;
    gtext(t0.ab, FW / 2, 50, 3.6, 'rgba(255,255,255,.9)');
    ctx.lineCap = 'butt';
    const wh = 'rgba(255,255,255,.92)';
    gline(0, Math.max(-10, yN), 0, 110, 0.25, wh);
    gline(FW, Math.max(-10, yN), FW, 110, 0.25, wh);
    for (let y = -10; y <= 110; y += 5) {
      if (y < yN) continue;
      gline(0, y, FW, y, y === 0 || y === 100 ? 0.3 : 0.14, wh);
    }
    const ya = Math.max(1, Math.ceil(cam.y - 12)), yb = Math.min(99, Math.floor(cam.y + 70));
    for (let y = ya; y <= yb; y++) {
      if (y % 5 === 0) continue;
      for (const hx of [FW / 2 - 3.1, FW / 2 + 3.1]) gline(hx - 0.3, y, hx + 0.3, y, 0.1, wh);
    }
    for (let y = 10; y <= 90; y += 10) {
      const n = String(y <= 50 ? y : 100 - y);
      gtext(n, 8, y, 3.2, 'rgba(255,255,255,.8)');
      gtext(n, FW - 8, y, 3.2, 'rgba(255,255,255,.8)');
    }
    gtext(t0.name.toUpperCase(), FW / 2, -5, 5, 'rgba(255,255,255,.85)');
    gtext(t1.name.toUpperCase(), FW / 2, 105, 5, 'rgba(255,255,255,.85)');
    if (G.state !== 'menu' && G.state !== 'over' && !(ps && ps.mode === 'ko')) {
      const L = ps ? ps.los - (ps.fck ? G.dir * 7 : 0) : G.los, FD = ps ? ps.fd : G.fd;  // a fair catch kick's line is the spot (3.31)
      gline(0, L, FW, L, 0.22, '#4dabf7');
      if (FD > 0.1 && FD < 99.9) gline(0, FD, FW, FD, 0.22, '#ff7a2f');
    }
    post(110);
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fill();
  }

  function isCtl(p) {
    if (AUTO || !ps) return false;
    if (G.netGuest) return (ps.carrier === p && p.team === 1 && (G.pad2 === 'pass' || G.pad2 === 'carry')) || (G.sel2 === p && (G.pad2 === 'def' || G.pad2 === 'defpreG' || G.pad2 === 'loose'));  // head to head, the friend's phone: its own man
    if (G.lock) return p === G.me;
    return (ps.carrier === p && p.team === 0 && G.state === 'live') || (G.sel === p && (ps.offTeam === 1 || !!ps.fum) && (G.state === 'pre' || G.state === 'live'));
  }

  function drawPlayer(p) {
    const q = pj(p.x, p.y);
    if (!q || q.y < -40 || q.y > H + 60) return;
    const k = q.s * PS, t = TEAMS[G.tm[p.team]], home = p.team === 0;
    const jer = home ? t.c1 : '#f1f1f1', hel = home ? t.c2 : t.c1, pants = home ? t.c2 : t.c1, x = q.x, y = q.y, ctl = isCtl(p);
    if (ctl) {
      ctx.strokeStyle = ACC;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(x, y, k * 0.8, k * 0.36, 0, 0, 7);
      ctx.stroke();
    }
    if (p.down) {
      ctx.fillStyle = jer;
      rr(x - k * 0.7, y - k * 0.45, k * 1.1, k * 0.5, k * 0.2);
      ctx.fillStyle = hel;
      ctx.beginPath();
      ctx.arc(x + k * 0.6, y - k * 0.22, k * 0.28, 0, 7);
      ctx.fill();
      return;
    }
    const mv = hyp(p.vx, p.vy) > 0.6 ? 1 : 0, sw = Math.sin(p.anim * 2.4) * 0.2 * k * mv, dv = p.dive > 0 ? k * 0.5 : 0;
    ctx.strokeStyle = pants;
    ctx.lineWidth = Math.max(1.5, k * 0.24);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - k * 0.16, y - k * 0.75 + dv);
    ctx.lineTo(x - k * 0.16 + sw, y - k * 0.06);
    ctx.moveTo(x + k * 0.16, y - k * 0.75 + dv);
    ctx.lineTo(x + k * 0.16 - sw, y - k * 0.06);
    ctx.stroke();
    ctx.fillStyle = jer;
    rr(x - k * 0.4, y - k * 1.55 + dv, k * 0.8, k * 0.88, k * 0.14);
    rr(x - k * 0.52, y - k * 1.62 + dv, k * 1.04, k * 0.36, k * 0.14);
    if (k > 13) {
      ctx.fillStyle = home ? t.c2 : t.c1;
      ctx.font = `700 ${k*0.42}px Archivo,Arial,sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.num, x, y - k * 1.08 + dv);
    }
    ctx.fillStyle = hel;
    ctx.beginPath();
    ctx.arc(x, y - k * 1.86 + dv, k * 0.31, 0, 7);
    ctx.fill();
    ctx.strokeStyle = home ? t.c1 : '#f1f1f1';
    ctx.lineWidth = Math.max(1, k * 0.09);
    ctx.beginPath();
    ctx.moveTo(x, y - k * 2.17 + dv);
    ctx.lineTo(x, y - k * 1.6 + dv);
    ctx.stroke();
    if (ps.carrier === p && !ps.air) {
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath();
      ctx.ellipse(x + k * 0.46, y - k * 1.05 + dv, k * 0.2, k * 0.3, 0.4, 0, 7);
      ctx.fill();
    }
    drawTags(p, x, y - k * 2.35, ctl);
  }

  /* what floats over a player's head: the YOU tag or control arrow, and the receiver letters. Letters placed this frame
     are kept in TAGS, so in a bunch (three receivers a yard and a half apart) a letter that would sit on another is
     lifted above it instead, and each stays its own target. */
  const TAGS = [];

  function drawTags(p, x, ty, ctl) {
    if (p.abT > 0) {
      // an ability that counted (2.28): its name in a small violet pill over him, fading out
      p.abT -= FDT;
      const t = p.abN.toUpperCase();
      ctx.font = '800 9px Archivo,Arial,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const w2 = ctx.measureText(t).width / 2 + 6;
      ctx.globalAlpha = Math.min(1, p.abT / 0.4);
      ctx.fillStyle = '#7c4dff';
      rr(x - w2, ty - 34, w2 * 2, 14, 7);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(t, x, ty - 26.5);
      ctx.globalAlpha = 1;
    }
    if (G.state === 'pre' && blitzRead() && p.team !== ps.offTeam && p.asg === 'rush' && !/^(DE|DT|NT|DL)/.test(p.role)) {
      // Blitz Reader (2.28): a red mark over each man who will rush and is not a lineman
      ctx.fillStyle = '#ff4d4d';
      ctx.strokeStyle = '#0b0f18';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, ty - 2);
      ctx.lineTo(x - 7, ty - 13);
      ctx.lineTo(x + 7, ty - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (ctl) {
      if (G.lock) {
        ctx.font = '800 9px Archivo,Arial,sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const w2 = ctx.measureText('YOU').width / 2 + 5;
        ctx.fillStyle = ACC;
        rr(x - w2, ty - 16, w2 * 2, 14, 4);
        ctx.fillStyle = '#06101f';
        ctx.fillText('YOU', x, ty - 8.5);
      } else {
        ctx.fillStyle = ACC;
        ctx.beginPath();
        ctx.moveTo(x, ty);
        ctx.lineTo(x - 5, ty - 9);
        ctx.lineTo(x + 5, ty - 9);
        ctx.fill();
      }
    }
    p.hx = undefined;
    if (p.let && (G.netGuest ? ps.offTeam === 1 && (G.pad2 === 'pass' || G.pad2 === 'snapG') : ps.offTeam === 0 && userP(ps.qb) && ps.qb.team === 0) && (ps.mode === 'pass' || (ps.rpo && !ps.handoff)) && !ps.thrown && (G.state === 'pre' || G.state === 'live')) {  // head to head: the friend's phone letters its own receivers
      let by = ty - 13;
      for (let n = 0; n < 4; n++) {
        const t = TAGS.find(t => Math.abs(t[0] - x) < 23 && Math.abs(t[1] - by) < 23);
        if (!t) break;
        by = t[1] - 25;
      }
      TAGS.push([x, by]);
      p.hx = x;
      p.hy = by;
      ctx.fillStyle = p.col;
      ctx.strokeStyle = '#0b0f18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, by, 11, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0b0f18';
      ctx.font = '800 12.5px Archivo,Arial,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.let, x, by + 0.5);
      if (p.hc) {
        // hot or cold: a small flame-orange or ice-blue badge on his letter
        ctx.fillStyle = p.hc > 0 ? '#ff6a2b' : '#7fb2ff';
        ctx.strokeStyle = '#0b0f18';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x + 8.5, by - 8.5, 4.2, 0, 7);
        ctx.fill();
        ctx.stroke();
      }
      if (SHOW_OPEN && G.state === 'live' && !G.chg) {
        // open: a green ring round his letter, held a moment so it does not flicker
        // one ring, bright for any open man (a faint one for check-downs was tried and taken out: the owner liked one better)
        p.opn = lerp(p.opn || 0, roomFor(p) >= 2.4 ? 1 : 0, Math.min(1, FDT * 10));
        if (p.opn > 0.05) {
          const br = SET.rm ? 0 : Math.sin(performance.now() / 170);  // it breathes, so an open man catches the eye
          ctx.strokeStyle = '#3ddc84';
          ctx.globalAlpha = p.opn * 0.24;
          ctx.lineWidth = 10 + br * 2;
          ctx.beginPath();
          ctx.arc(x, by, 17, 0, 7);
          ctx.stroke();
          ctx.globalAlpha = p.opn;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(x, by, 15.5 + br * 0.6, 0, 7);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      } else p.opn = 0;
    }
  }

  /* the blitz read is on: the career quarterback has Blitz Reader and his side has the ball */
  const blitzRead = () => !AUTO && G.me && G.me === ps.qb && ps.offTeam === G.me.team && !!G.me.perks && G.me.perks.includes('Blitz Reader')
    && P.filter(o => o.team !== ps.offTeam && o.asg !== 'rush').length >= 3;  // the defense's call is in (until it is, every man stands as a rusher)

  /* The throw ring (1.86): while a receiver is held, a ring round his letter. A white line runs round it as the power
     builds, a green band marks the right ball for this throw (short of the top for touch on a long one, near it for
     zip on a short one), and letting go with the line in the green is a perfect throw. The band is as wide as he is
     open (bandOf). A finger on the field would cover it, so there it stands above the finger with his letter inside.
     After the throw it stays a second with the word for the let-go, as the owner's basketball game does. */
  const SHOW_OPEN = false;  // 1.89: the open-man ring (field letters and pad buttons) is off while the owner tries the game without it; true brings it all back
  /* the wind by the scoreboard: an arrow the way it blows as the camera sees the field, and its speed */
  let windK = '';
  function windTag() {
    const el = $('#wind'), w = windOf(), on = !!G.wind && w.mph >= 5 && !!ps && G.state !== 'menu';
    let k = '';
    if (on) {
      const a = pj(ps.bx, ps.los), b = pj(ps.bx + Math.sin(w.a) * 6, ps.los + Math.cos(w.a) * 6);
      if (a && b) k = Math.round(Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI / 10) * 10 + '|' + w.mph;
    }
    if (k === windK) return;
    windK = k;
    el.hidden = !k;
    if (!k) return;
    const [deg, mph] = k.split('|');
    el.querySelector('i').style.transform = `rotate(${+deg + 90}deg)`;
    el.querySelector('b').textContent = mph;
    el.setAttribute('aria-label', `Wind ${mph} miles an hour`);
  }

  const RING = 33;  // 1.87: bigger and much thicker, on a dark disc, since green on turf could not be seen
  function ringArc(cx, cy, a0, a1, w, col) {
    const A = f => -Math.PI / 2 + Math.PI * 2 * clamp(f, 0, 1);
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx, cy, RING, A(a0), A(a1));
    ctx.stroke();
  }
  function drawThrowRing() {
    const c = G.state === 'live' ? G.chg : null, sh = G.state === 'live' && !c ? G.pwShow : null;
    if (!c && !sh) return;
    const r = c ? ps.recs[c.i] : sh.r;
    if (!r) return;
    if (c && r.hx !== undefined) {
      // where it stands: on his letter, or above the finger that is holding it
      const lift = c.pid !== null;
      c.cx = clamp(r.hx, RING + 8, W - RING - 8);
      c.cy = clamp(r.hy - (lift ? 78 : 0), RING + (lift ? 122 : 92), H - RING - 34);  // clear of the scoreboard, its word too
    } else if (sh && sh.cx === undefined) return;
    const o = c || sh, cx = o.cx, cy = o.cy;
    if (cx === undefined) return;
    const id = c ? idealPow(ps.qb, r) : sh.ideal, half = o.half, v = c ? pwOf(c.t) : sh.pw, lift = c ? c.pid !== null : sh.lift;
    const inG = Math.abs(v - id) <= half, fade = sh ? clamp(sh.t / 0.25, 0, 1) : clamp(c.t / 0.06, 0.4, 1), A = f => -Math.PI / 2 + Math.PI * 2 * clamp(f, 0, 1);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.lineCap = 'butt';
    if (lift && c && r.hy - cy > RING + 24) {
      // the stem down to his letter (the letter is drawn again inside the ring)
      ctx.strokeStyle = 'rgba(6,10,19,.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy + RING + 11);
      ctx.lineTo(r.hx, r.hy - 13);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(6,10,19,.86)';  // a dark disc under it all: the colors have to stand off the grass
    ctx.beginPath();
    ctx.arc(cx, cy, RING + 12, 0, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, RING + 12, 0, 7);
    ctx.stroke();
    {
      // his letter in the middle (the disc covers the one on the field)
      ctx.fillStyle = r.col;
      ctx.strokeStyle = '#0b0f18';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0b0f18';
      ctx.font = '800 12.5px Archivo,Arial,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.let, cx, cy + 0.5);
    }
    ringArc(cx, cy, 0, 1, 16, 'rgba(255,255,255,.2)');  // the track
    ringArc(cx, cy, id - half, id + half, 16, inG ? '#7dffb4' : '#2fd67c');  // the green: let go in here (brighter while the line is in it)
    ctx.strokeStyle = '#fff';  // and its two ends in white, so a sliver still reads
    ctx.lineWidth = 2.5;
    for (const f of [id - half, Math.min(1, id + half)]) {
      const a = A(f);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (RING - 10), cy + Math.sin(a) * (RING - 10));
      ctx.lineTo(cx + Math.cos(a) * (RING + 10), cy + Math.sin(a) * (RING + 10));
      ctx.stroke();
    }
    ringArc(cx, cy, 0, Math.max(0.012, v), 9, '#0b0f18');  // the power so far: a white line with a dark edge, so it shows on the track and on the green alike
    ringArc(cx, cy, 0, Math.max(0.012, v), 5.5, '#fff');
    const ha = A(v);  // and its head
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#0b0f18';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ha) * RING, cy + Math.sin(ha) * RING, inG ? 10 : 8.5, 0, 7);
    ctx.fill();
    ctx.stroke();
    // under it: the kind of ball while it is held, the let-go once it is thrown
    const word = sh ? (sh.rel[0] === 0 ? 'Perfect' : (sh.rel[0] === 1 ? 'Slightly ' : '') + sh.rel[1]) : v < 1 / 3 ? 'Lob' : v < 2 / 3 ? 'Touch' : 'Bullet';
    ctx.font = `800 ${sh ? 14 : 12}px Archivo,Arial,sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tw = ctx.measureText(word.toUpperCase()).width + 18, tyy = cy + RING + (lift ? -RING * 2 - 27 : 27);
    ctx.fillStyle = 'rgba(6,10,19,.92)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - tw / 2, tyy - 11, tw, 22, 11);
    else ctx.rect(cx - tw / 2, tyy - 11, tw, 22);
    ctx.fill();
    ctx.fillStyle = sh && !sh.rel[0] ? '#3ddc84' : inG && c ? '#3ddc84' : '#fff';
    ctx.fillText(word.toUpperCase(), cx, tyy + 0.5);
    if (sh && !sh.rel[0] && !SET.rm) {
      // a perfect one: the ring goes all green and a second ring opens out from it
      const k = 1 - sh.t / sh.T;
      ctx.globalAlpha = fade * clamp(1 - k * 1.6, 0, 1);
      ctx.strokeStyle = '#3ddc84';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, RING + 12 + k * 36, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* play art painted on the turf: the user's routes on offense, their assignment on defense */
  function drawArtField(alpha) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const poly = (pts, col, w, a = alpha, tip = true) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.globalAlpha = a;
      ctx.beginPath();
      let on = false, lastQ = null, prev = null;
      for (const [x, y] of pts) {
        const q = pj(x, y);
        if (!q) continue;
        if (on) ctx.lineTo(q.x, q.y);
        else ctx.moveTo(q.x, q.y);
        on = true;
        prev = lastQ;
        lastQ = q;
      }
      ctx.strokeStyle = 'rgba(4,10,20,.4)';
      ctx.lineWidth = w + 3;
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.stroke();
      if (tip && lastQ && prev) {
        const an = Math.atan2(lastQ.y - prev.y, lastQ.x - prev.x);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(lastQ.x + Math.cos(an) * 8, lastQ.y + Math.sin(an) * 8);
        ctx.lineTo(lastQ.x + Math.cos(an + 2.3) * 8, lastQ.y + Math.sin(an + 2.3) * 8);
        ctx.lineTo(lastQ.x + Math.cos(an - 2.3) * 8, lastQ.y + Math.sin(an - 2.3) * 8);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const solo = G.lock && G.me !== ps.qb;
    /* a career receiver's own route, painted bright from where he is now to where it ends, a dot on each cut still to
       come; the part already run stays as a faint trail. Past the last cut of a route that keeps going, an arrow on
       the way it goes. */
    const mine = p => {
      const r = p.route, k = Math.min(p.wp, r.pts.length), live = G.state === 'live', from = live ? [p.x, p.y] : [p.sx, p.sy];
      let ahead = [from, ...r.pts.slice(k)];
      if (ahead.length < 2 && !r.stop) ahead = [from, [p.x + r.lx * 4, p.y + r.ly * 4]];
      if (live) poly([[p.sx, p.sy], ...r.pts.slice(0, k), from], ACC, 3, 0.22, false);
      if (ahead.length > 1) poly(ahead, ACC, 5, live ? 0.92 : alpha);
      ctx.globalAlpha = live ? 0.92 : alpha;
      for (const [x, y] of r.pts.slice(k, -1)) {
        const q = pj(x, y);
        if (!q) continue;
        ctx.fillStyle = 'rgba(4,10,20,.5)';
        ctx.beginPath();
        ctx.arc(q.x, q.y, 6.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(q.x, q.y, 4, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    for (const p of P) {
      if (p.team !== 0 || (solo && p !== G.me)) continue;
      if (solo && p.route) {
        if (ps.mode === 'pass' || ps.rpo) mine(p);  // on a run he blocks: no route to show
        continue;
      }
      if (p.route && (ps.mode === 'pass' || ps.rpo || solo)) poly([[p.sx, p.sy], ...p.route.pts], solo ? ACC : p.col || '#fff', solo ? 4 : 3);
      if (p.path) poly([[p.sx, p.sy], ...p.path], '#ff9f43', 4);
    }
  }

  function drawAssign(me) {
    if (me.asg === 'zone') {
      ctx.globalAlpha = 0.32;
      gpoly(me.zx, me.zy, me.deep ? 8 : 6, me.deep ? 6 : 4.5, me.deep ? '#4dabf7' : '#ffffff');
      ctx.globalAlpha = 1;
    } else if (me.asg === 'man' && me.man) {
      const q = pj(me.man.x, me.man.y);
      gline(me.x, me.y, me.man.x, me.man.y, 0.1, 'rgba(213,155,255,.7)');
      if (q) {
        ctx.strokeStyle = '#d59bff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, q.s * PS * 0.85, q.s * PS * 0.38, 0, 0, 7);
        ctx.stroke();
      }
    } else if (me.asg === 'rush') gline(me.x, me.y, ps.qb.x, ps.qb.y, 0.12, 'rgba(255,107,107,.8)');
  }

  let menuOdd = false, menuDt = 0;
  function render() {
    const top = scr.firstElementChild;
    if (top && top.classList.contains('solid')) return;  // a full screen is covering the field
    if (G.paused && heldPic) return;  // paused: the picture drawn when it stopped is still up
    heldPic = !!G.paused;
    /* behind the menus the stadium drifts slowly under a dark veil: every other frame is enough (2.97). The time of
       the frame left out is handed on, so the camera keeps its pace. */
    if (R3 && G.state === 'menu') {
      menuDt += FDT;
      if ((menuOdd = !menuOdd)) return;
    }
    TAGS.length = 0;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (R3) {
      ctx.clearRect(0, 0, W, H);
      R3.render({ G, P, ps, cam, flipView: !!G.netGuest, scene: G.state === 'scene' ? G.scene : null, teams: TEAMS, acc: ACC, shake, isCtl, down: G.dnTxt || '', plain: SET.cin === false, env: G.env, fx: SET.fx !== false && !LOW.fx, alt: G.alt || null, zoom: SET.zoom, detail: SET.detail !== false && !LOW.detail, charge: G.chg && G.state === 'live' ? pwOf(G.chg.t) : -1 }, G.state === 'menu' ? menuDt : FDT);
      menuDt = 0;
      if (shake > 0) shake -= FDT;
    } else {
      if (shake > 0) {
        shake -= FDT;
        ctx.translate(rnd(-3, 3), rnd(-3, 3));
      }
      drawField();
    }
    if (ps && !AUTO) {
      const me = G.me, lk = G.lock;
      if (ps.offTeam === 0 && (G.state === 'pre' || (G.state === 'live' && lk && me && me !== ps.qb && !ps.thrown && !ps.open && !me.down))) drawArtField(G.state === 'pre' ? 0.85 : 0.45);
      if (lk && me && ps.offTeam === 1 && (G.state === 'pre' || (G.state === 'live' && !ps.open && !ps.air))) drawAssign(me);
    }
    if (ps && R3) {
      for (const p of P) {
        const q = pj(p.x, p.y, p.down ? 1.2 : 2.95);
        if (q) drawTags(p, q.x, q.y, isCtl(p));
      }
    } else if (ps) {
      const a = ps.air;
      if (a && !a.kick) {
        const q = pj(a.x1, a.y1), mine = G.lock && a.target && a.target === G.me;
        if (q) {
          ctx.strokeStyle = mine ? ACC : '#fff';
          ctx.lineWidth = mine ? 4 : 2;
          const pu = mine ? 1 + 0.15 * Math.sin(a.t * 18) : 1;
          ctx.beginPath();
          ctx.ellipse(q.x, q.y, q.s * 1.3 * pu, q.s * 0.6 * pu, 0, 0, 7);
          ctx.stroke();
        }
      }
      for (const p of [...P].sort((u, v) => v.y - u.y)) drawPlayer(p);
      const lb = ps.loose;
      if (!a && lb) {
        const b = pj(lb.x, lb.y, lb.z);
        if (b) {
          ctx.fillStyle = '#8a5326';
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, Math.max(3, b.s * 0.42), Math.max(4.5, b.s * 0.62), lb.x * 3, 0, 7);
          ctx.fill();
        }
      }
      if (a) {
        const b = pj(a.x, a.y, a.z);
        if (b) {
          ctx.fillStyle = '#8a5326';
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, Math.max(3, b.s * 0.42), Math.max(4.5, b.s * 0.62), a.t * 9, 0, 7);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
    if (ps && !AUTO) drawThrowRing();
    windTag();
    for (let i = FX.length - 1; i >= 0; i--) {
      const f = FX[i];
      f.t += FDT;
      if (f.t > 0.35) {
        FX.splice(i, 1);
        continue;
      }
      const q = pj(f.x, f.y);
      if (!q) continue;
      const r = 1 + f.t * 9;
      ctx.globalAlpha = 1 - f.t / 0.35;
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y - q.s, q.s * r, q.s * r * 0.45, 0, 0, 7);
      ctx.stroke();
      /* and what the hit kicks up: a few specks of turf (snow, when it is snowing) thrown out and falling back */
      ctx.fillStyle = G.env && G.env.weather === 'snow' ? '#eef4ff' : '#16210f';
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9 + f.x * 3.1, k = 0.5 + (j % 3) * 0.3, u = f.t / 0.35;
        ctx.fillRect(q.x + Math.cos(a) * q.s * (0.3 + u * 1.5 * k) - 1, q.y - q.s * (0.2 + u * 1.9 * k - u * u * 1.5) - 1, 2.5, 2.5);
      }
      ctx.globalAlpha = 1;
    }
    if (!R3) post(-10);
    for (let i = CONF.length - 1; i >= 0; i--) {
      const c = CONF[i];
      c.x += c.vx * FDT;
      c.y += c.vy * FDT;
      c.a += FDT * 7;
      if (c.y > H + 10) {
        CONF.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.a);
      ctx.fillStyle = c.c;
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
    if (stick.id !== null) {
      ctx.strokeStyle = 'rgba(255,255,255,.38)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(stick.ox, stick.oy, 36, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.42)';
      ctx.beginPath();
      ctx.arc(stick.ox + stick.x * 36, stick.oy - stick.y * 36, 15, 0, 7);
      ctx.fill();
    }
    playTag();
    // the open ring on the field's letters (p.opn), on the pad's throw buttons too
    {
      // the set count on the big button: red, with the seconds left
      const bb = pad.querySelector('.pb.big'), ll = bb ? lockLeft() : 0, lk = ll <= 0 ? '' : G.pad === 'snap' ? 'set' : String(Math.ceil(Math.min(SETT, ll)));  // a kick counts down; a play only waits for your men
      if (bb && (bb.dataset.lk || '') !== lk) {
        bb.dataset.lk = lk;
        bb.classList.toggle('lock', !!lk);
        bb.classList.toggle('wait', lk === 'set');
        // the count is the button's own text while it runs (its word comes back after), so it reads and is announced
        const tn = [...bb.childNodes].find(n => n.nodeType === 3);
        if (tn) {
          if (bb.dataset.lbl === undefined) bb.dataset.lbl = tn.nodeValue;
          tn.nodeValue = lk && lk !== 'set' ? lk : bb.dataset.lbl;
        }
        if (lk) bb.setAttribute('aria-disabled', 'true');
        else bb.removeAttribute('aria-disabled');
      }
      // and a word under it for new players: Wait while it is red, Ready when it can be pressed (1.94)
      const st = bb && (G.pad === 'snap' || G.pad === 'kick') && (G.state === 'pre' || G.state === 'kickm') ? (ll > 0 ? 'wait' : 'ready') : '';
      if (bb && (bb.dataset.st || '') !== st) {
        if (st) bb.dataset.st = st;
        else delete bb.dataset.st;
        bb.setAttribute('aria-label', (G.pad === 'kick' ? 'Kick' : 'Snap') + (st === 'wait' ? ', wait: pressing now is a penalty' : st === 'ready' ? ', ready' : ''));
      }
    }
    let any = false;
    if (G.pad === 'pass') for (const b of pad.querySelectorAll('.pb.rc')) {
      const r = ps.recs && ps.recs[+b.dataset.i], on = !!r && (r.opn || 0) > 0.5;
      if (b.classList.contains('open') !== on) b.classList.toggle('open', on);
      any = any || on;
    }
    if (pad.classList.contains('anyopen') !== any) pad.classList.toggle('anyopen', any);  // the men who are not open step back
    const ko = koMine(), m = $('#meter'), km = G.state === 'kickm' || ko;
    if (m.hidden === km) m.hidden = !km;
    if (km) {
      const punt = !ko && G.op?.n === 'Punt';
      const what = ko ? 'Kickoff' : punt ? 'Punt' : G.patKick != null ? 'Extra point' : Math.round(((G.poss === 0 ? 100 : 0) - (ps ? ps.los : G.los)) * G.dir + 17) + ' yards';
      kickHint(what, Math.ceil(lockLeft()));
      if (punt || meterKick()) $('#ndl').style.left = (50 + 50 * Math.sin(G.meter * 4.2)) + '%';
    }
  }

