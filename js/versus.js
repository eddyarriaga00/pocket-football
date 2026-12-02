/* PocketFootball: head to head with a friend (2.41). One phone hosts and shows a code; the other types it in. The
   link is PeerJS (pinned on cdnjs, loaded on first use through js/online.js), phone to phone, with PeerJS's free
   public server only putting the two in touch. Nothing is sent until a game is hosted or joined, and the link is
   closed when the game is over or the screen is left. The game itself runs on the host's phone (js/game.js, the
   head to head piece): each of you calls your own side every snap. On the test page (?test) the link can be a
   channel between two tabs of the same browser instead (PG.versus.test.local(true)), so it can be tried without
   the network. */
(() => {
  'use strict';
  const PG = window.PG, { scr, $, TEAMS, SET } = PG, esc = PG.esc;
  const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PREFIX = 'pocketfb-';
  const newCode = () => Array.from({ length: 6 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
  const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[IO01L]/g, '').slice(0, 6);
  const myName = () => (PG.online && PG.online.profile().name) || 'Player';
  let local = false, link = null, team = SET.me || 0, ql = 120, conf = null;

  /* ---------- the link: send(object), close(); calls back with each message and when it is gone ---------- */
  function channelLink(code, role, on) {
    /* the test page's stand-in: two tabs of this browser on one channel */
    const ch = new BroadcastChannel(PREFIX + code), me = role;
    let open = false, closed = false;
    const L = {
      send: m => !closed && ch.postMessage({ from: me, m }),
      close() {
        if (closed) return;
        closed = true;
        try {
          ch.postMessage({ from: me, bye: true });
          ch.close();
        } catch (_) {}
      }
    };
    ch.onmessage = e => {
      const d = e.data || {};
      if (d.from === me) return;
      if (d.bye) {
        closed = true;
        return on.gone();
      }
      if (!open) {
        open = true;
        on.open();
      }
      if (d.m) on.msg(d.m);
    };
    if (role === 'guest') setTimeout(() => ch.postMessage({ from: me, m: { t: 'knock' } }), 50);
    setTimeout(() => !closed && on.ready && on.ready(), 30);
    return L;
  }

  async function peerLink(code, role, on) {
    await PG.online.libs('peer');
    const Peer = window.Peer;
    let conn = null, closed = false;
    const peer = role === 'host' ? new Peer(PREFIX + code, { debug: 0 }) : new Peer({ debug: 0 });
    const L = {
      send: m => conn && conn.open && !closed && conn.send(m),
      close() {
        if (closed) return;
        closed = true;
        try {
          conn && conn.close();
          peer.destroy();
        } catch (_) {}
      }
    };
    const wire = c => {
      conn = c;
      c.on('open', () => on.open());
      c.on('data', d => on.msg(d));
      c.on('close', () => !closed && (closed = true, on.gone()));
      c.on('error', () => !closed && (closed = true, on.gone()));
    };
    peer.on('error', e => !closed && on.fail(e && e.type === 'peer-unavailable' ? 'No game with that code' : e && e.type === 'unavailable-id' ? 'Try again' : 'Could not connect'));
    peer.on('disconnected', () => !closed && !conn && on.fail('Could not connect'));
    if (role === 'host') {
      peer.on('open', () => on.ready && on.ready());
      peer.on('connection', c => {
        if (conn) return c.close();  // one friend a game
        wire(c);
      });
    } else peer.on('open', () => wire(peer.connect(PREFIX + code, { reliable: true })));
    return L;
  }

  const makeLink = (code, role, on) => (local ? Promise.resolve(channelLink(code, role, on)) : peerLink(code, role, on));

  function drop() {
    if (link) link.close();
    link = null;
  }

  /* ---------- screens ---------- */
  function open(note) {
    PG.toMenu();
    drop();
    if (conf == null) conf = TEAMS[team].conf;
    scr.innerHTML = `<div class="menu read vs"><button class="back" id="bk">‹ Back</button><h1 class="sm">Play a friend</h1>
  <p class="tag">Two phones. Each of you calls your own side every snap, offense or defense.</p>
  ${PG.kitsHtml ? PG.kitsHtml([[team, true, 'You']]) : ''}
  <div class="row2" style="margin-top:6px"><button class="go sm" id="vh">Host a game</button><button class="btn2" id="vj">Join with a code</button></div>
  <p class="note" id="vn">${esc(note || 'Nothing goes online until you host or join.')}</p>
  <h2>Quarters · the host's</h2><div class="seg" id="vql">${[60, 120, 180].map(q => `<button data-q="${q}" class="${q === ql ? 'on' : ''}">${q / 60} min</button>`).join('')}</div>
  <h2>Your team</h2>${PG.confSeg ? PG.confSeg('vcf', conf) : ''}<div class="teams" id="vtm">${PG.teamGrid ? PG.teamGrid(team, conf) : ''}</div></div>`;
    $('#bk').onclick = () => (PG.online ? PG.online.open() : PG.showMenu());
    scr.querySelectorAll('#vtm .tm').forEach(b => (b.onclick = () => {
      team = +b.dataset.i;
      PG.snd('tick');
      PG.keepScroll(() => open());
    }));
    scr.querySelectorAll('#vcf button').forEach(b => (b.onclick = () => {
      conf = +b.dataset.c;
      PG.snd('tick');
      PG.keepScroll(() => open());
    }));
    scr.querySelectorAll('#vql button').forEach(b => (b.onclick = () => {
      ql = +b.dataset.q;
      PG.snd('tick');
      PG.keepScroll(() => open());
    }));
    $('#vh').onclick = host;
    $('#vj').onclick = join;
  }

  const waitHtml = (h, s, code) => `<div class="menu read vs"><button class="back" id="bk">‹ Cancel</button><h1 class="sm">${h}</h1>${code ? `<div class="vcode" aria-label="Game code ${code.split('').join(' ')}">${code}</div>` : ''}<p class="tag" id="vw">${s}</p><i class="nspin"></i></div>`;

  async function host() {
    const code = newCode(), me = team;
    scr.innerHTML = waitHtml('Your code', 'Getting a code…', code);
    $('#bk').onclick = () => open();
    let friend = null;
    try {
      link = await makeLink(code, 'host', {
        ready: () => $('#vw') && ($('#vw').textContent = 'Tell your friend this code. Waiting for them to join…'),
        open: () => {},
        msg: m => {
          if (m && (m.t === 'hello' || m.t === 'knock')) {
            if (m.t === 'knock' || friend) return;
            friend = { name: PG.online ? PG.online.plain(m.name, 16) || 'Your friend' : 'Your friend', team: TEAMS[m.team] ? +m.team : (me + 1) % TEAMS.length };
            if (friend.team === me) friend.team = (me + 1) % TEAMS.length;  // two of the same side: they take the next one
            link.send({ t: 'hi', name: myName(), team: me, theirs: friend.team });
            start(friend);
            return;
          }
          PG.net.msg(m);
        },
        gone: () => {
          if (PG.net.role === 'host') PG.net.lost();
          else if (!friend) open('The link closed. Host again.');
          link = null;
        },
        fail: why => open(why)
      });
    } catch (e) {
      open('Could not reach the head to head service. Check the connection.');
    }
    function start(f) {
      PG.snd('whistle');
      const L = link;
      PG.net.host({ a: me, b: f.team, ql, name: f.name, env: { time: SET.tod || 'night', weather: SET.wx || 'clear' }, send: m => {
        L && L.send(m);
        if (m.t === 'over') setTimeout(() => L.close(), 1500);
      } });
    }
  }

  function join() {
    scr.innerHTML = `<div class="menu read vs"><button class="back" id="bk">‹ Back</button><h1 class="sm">Join a game</h1>
  <p class="tag">Type the code on your friend's phone.</p>
  <form id="vjf"><input id="vjc" class="vcin" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Game code" inputmode="text"><button class="go sm" id="vjg" style="margin-top:10px">Join</button></form><p class="note" id="vn" aria-live="polite"></p></div>`;
    $('#bk').onclick = () => open();
    const box = $('#vjc');
    box.oninput = () => {
      const code = cleanCode(box.value);
      if (box.value !== code) box.value = code;
      $('#vn').textContent = '';
    };
    $('#vjf').onsubmit = async e => {
      e.preventDefault();
      const code = cleanCode(box.value);
      if (code.length !== 6) return ($('#vn').textContent = 'Codes are six letters and numbers');
      scr.innerHTML = waitHtml('Joining', 'Finding the game…', code);
      $('#bk').onclick = () => open();
      let host = null;
      try {
        link = await makeLink(code, 'guest', {
          open: () => link && link.send({ t: 'hello', name: myName(), team }),
          msg: m => {
            if (!m) return;
            if (m.t === 'hi') {
              host = { name: PG.online ? PG.online.plain(m.name, 16) || 'Your friend' : 'Your friend' };
              if ($('#vw')) $('#vw').textContent = `${host.name} is setting up the game…`;
              return;
            }
            if (m.t === 'start') {
              PG.net.guest({ a: m.a, b: m.b, ql: m.ql, env: m.env, name: host ? host.name : 'Your friend', send: x => link && link.send(x), onEnd: r => over(r, host) });
              return;
            }
            if (m.t === 'knock') return;
            PG.net.msg(m);
          },
          gone: () => {
            link = null;
            if (PG.net.role === 'guest') PG.net.lost();
            else open('The game closed.');
          },
          fail: why => open(why)
        });
        if (local) setTimeout(() => link && link.send({ t: 'hello', name: myName(), team }), 80);
      } catch (err) {
        open('Could not reach the head to head service. Check the connection.');
      }
    };
  }

  /* the guest's last screen: the score as the host's phone had it */
  function over(r, host) {
    drop();
    const s = r && r.score, name = host ? host.name : 'Your friend';
    scr.innerHTML = `<div class="sheet"><div class="shd"><b>${r && r.lost ? 'Link lost' : r && r.left ? 'You left' : r && r.quit ? `${esc(name)} left the game` : 'Final'}</b><span>${s ? `${esc(name)} ${s[0]} · You ${s[1]}` : ''}</span></div>
  ${s && !(r && (r.lost || r.left)) ? `<p class="note">${s[1] > s[0] ? 'You won.' : s[1] < s[0] ? `${esc(name)} won.` : 'A tie.'}</p>` : ''}
  <button class="go" id="vag">Play again</button><button class="btn2" id="vmn" style="margin-top:8px">Menu</button></div>`;
    $('#vag').onclick = () => open();
    $('#vmn').onclick = () => {
      PG.toMenu();
      PG.showMenu();
    };
  }

  PG.versus = {
    open,
    test: { local: v => (local = !!v), get link() {
      return link;
    } }
  };
})();
