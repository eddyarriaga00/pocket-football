# Security

What protects a player's account and save, and what to keep true when the game changes. Written 2026-11-28, when
sign-in had been live for a few days.

## What is at stake

- An account (email and password, or Google or GitHub) on the shared Firebase project, and the copy of the save it keeps.
- The global chat, which is the one place where text typed by one player is shown to another.

Nothing secret is in the code. The Firebase web configuration and the Google client id in `js/online.js` and
`js/account.js` are public by design; what guards the data is `docs/firebase-rules.json`. Never put an admin key, a
service account or a client secret in this repository.

## The layers

1. **The database's rules** (`docs/firebase-rules.json`, published by hand in the Firebase console). A save can be
   read and written only by its owner, and only when signed in with a password, Google or GitHub (not the chat's
   anonymous sign-in). Chat lines are capped in length, stamped by the server, tied to the sender's id, held to one
   every two and a half seconds, and refused from a banned id.
2. **Text is never markup.** Anything a person typed, and anything from the network, goes through `PG.esc` (one
   function, in `js/data.js`) before it is written into the page; chat names and lines also go through `plain()`,
   which removes angle brackets, control characters and links. A save that comes down from an account is checked the
   way an imported file is (`PG.saves.check`): it is data, never code.
3. **The page's content security policy** (the `Content-Security-Policy` line at the top of `index.html`). If a
   mistake in layer 2 ever let markup through, it still could not run: no script written into the page runs, no
   inline handler runs, and scripts load only from the game itself, cdnjs (pinned, with an integrity hash),
   Google's sign-in loader and the Firebase database. The page may talk only to Firebase, Google sign-in, cdnjs and
   the font service. `object-src` is off and forms post only to the game.
4. **Pinned libraries with integrity hashes.** three.js (in `index.html`) and the Firebase libraries (`LIBS` in
   `js/online.js`) use exact versions and SHA-512 integrity hashes. The game serves its own copy of three.js. Firebase loads from cdnjs.
5. **The Google sign-in on phones** (the same-tab trip in `js/account.js`). The request carries a one-time `state`
   and a one-time `nonce`. Coming back, the answer is taken out of the address at once and is accepted only if the
   state matches, it is under fifteen minutes old, and the token itself was made by Google, for this game's client
   id, with this phone's nonce, and has not expired (`mine()`). Firebase then checks its signature.

## Search engines

The game is not meant to be found by search. Both pages (index.html, dev.html) carry robots, googlebot and bingbot
meta tags: noindex, nofollow, noarchive, nosnippet, noimageindex. A robots.txt would not help: crawlers only read
one at the root of the domain (eddyarriaga00.github.io/robots.txt), not inside the project's folder, and a page
they are told not to fetch can still be listed bare from a link elsewhere, while a page they fetch and find noindex
on is dropped. What still points at the site from outside the code: the public repository's homepage field,
description, topics and the link in README.md, all on github.com, which search engines do list. Anything already
in Google's index is removed fastest through Search Console's removal tool (the owner's account).

## Rules to keep

- No `<script>` with code in `index.html`, no `onclick="..."` in markup, no `eval` or `new Function` in the game:
  the policy refuses them. Start-up code lives in `js/boot.js`.
- A new outside service means a new entry in the policy (`connect-src`, and `script-src` only if it must load
  code). Head to head (2.41) added PeerJS's matchmaking host, `https://0.peerjs.com` and `wss://0.peerjs.com`;
  the game itself then goes phone to phone over WebRTC, which the policy does not cover.
- Everything that comes over the head-to-head link is data: a call is looked up by name in the playbook (anything
  else is dropped), names go through `PG.online.plain` and `PG.esc`, and the field is numbers and short strings.
- A new library: pin the version, take the hash from cdnjs, load it with `integrity` and `crossorigin="anonymous"`.
- New text from a player or the network: `PG.esc` when writing markup, or `textContent`.
- The test tools load as script files now (`s.src = 'tools/harness.js'`), not by `fetch` and `eval`.

## Checked on 2026-11-28

Script-shaped text as a chat name, a chat line, a message key and an account name, through stand-in services: none
of it became an element, and the policy reported no violation. The token check accepts a good token and refuses a
wrong nonce, no nonce, another site's client id, another issuer, an expired token and junk. Full games, careers,
drills, the interface audit and the controller, keyboard and mouse tests ran with the policy on, with no violation.

## Not done, and why

- The policy allows inline styles (`style-src 'unsafe-inline'`): the interface sets colors and sizes that way
  throughout. Styles cannot run code.
- Reports in the chat are not rate limited by the rules, and a chat name is not tied to an account name. Both
  would be changes to the published rules, which the owner makes.
- A page cannot forbid being framed from a `<meta>` policy; that needs a server header, which GitHub Pages does not set.
