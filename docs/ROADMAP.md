# PocketFootball (called Pocket Gridiron until 2026-11-16)

# Pocket Gridiron roadmap

Working plan for the overnight build session that started 2026-11-12 around 02:45 EST. The owner asked for
continuous work while asleep: much better player models, really good sound, animation, optimization, cleaner
formatting, and a full, interactive game experience. This file is the source of truth for what is done and
what is next. Update it after every item.

## Ground rules

- **Branch:** commit on `main` and push `main`. The owner wrote "always push to main" on 2026-11-12 at about
  07:10 (until then the work sat on `ui-refresh`, which is now merged and no longer used). Every push redeploys
  the live GitHub Pages site, so run the regression in "How to test" before pushing.
  On 2026-11-16 the owner, working from a phone, wrote "always merge to main, allow easy rollback". So before
  every push to `main`, add a line to "Rollback points" below with the commit `main` is on and what the push brings.
  (Tags were the first idea, but the cloud sessions may not push tags.) To go back to a point, keeping the history:
  `git revert --no-edit <commit>..main` then push `main`; the site redeploys in a minute or two. Or tell the
  session "roll back to before <what>".
- **Rollback points** (newest first; the commit is the last good `main` before that change):
  - `18aa001`, before 4.03 (games saved as you play, five more menu songs) (2026-12-20)
  - `e658769`, before 4.02 (the Duo's outer screen found by shape, not exact size) (2026-12-20)
  - `9ddcb50`, before 4.01 (iPhone Duo: full screen, the camera pill on the outer screen, fold redraws) (2026-12-20)
  - `7099211`, before 4.00 (the field wearing under the players, footing in rain and snow) (2026-12-12)
  - `a9cf3a9`, before 3.90 (branching conversations and next-week stories in career messages) (2026-12-07)
  - `2929b20`, before 3.89 (career messages arriving in real time, replies that come back, one banner at a time) (2026-12-07)
  - `a1f0e79`, before 3.88 (career notifications: banners over the hub, the count on the Social tab, the bell and its list) (2026-12-07)
  - `c8dd342`, before 3.87 (comment threads, reposts, quick comments, activity row, more messages in the Career Social tab) (2026-12-07)
  - `cfe1fe5`, before 3.86 (open-end stadiums) (2026-12-07)
  - `0a9f894`, before 3.85 (suites and canopies) (2026-12-07)
  - `d96c8b0`, before 3.84 (helmets in Around the league) (2026-12-07)
  - `caf75c3`, before 3.83 (wind ribbons) (2026-12-07)
  - `df010be`, before 3.82 (sideline heaters) (2026-12-07)
  - `b09f441`, before 3.81 (beams follow the glow) (2026-12-07)
  - `8ee381b`, before 3.80 (helmets in the standings) (2026-12-07)
  - `bd9f6c9`, before 3.79 (blimp off the menus) (2026-12-07)
  - `6dfd39f`, before 3.78 (home badges, moon off the title) (2026-12-07)
  - `2622884`, before 3.77 (end zone play clocks) (2026-12-07)
  - `d40b388`, before 3.76 (mud in the rain) (2026-12-07)
  - `dc66d07`, before 3.75 (snow banks) (2026-12-07)
  - `874291a`, before 3.74 (possession football) (2026-12-07)
  - `a12d3ec`, before 3.73 (helmet on the broadcast cards) (2026-12-07)
  - `d98cae2`, before 3.72 (pants stripe) (2026-12-07)
  - `097e11d`, before 3.71 (helmet stripe styles) (2026-12-07)
  - `768a900`, before 3.70 (touchdown banner) (2026-12-07)
  - `da4c223`, before 3.69 (stale broadcast cards) (2026-12-07)
  - `8ebcfa9`, before 3.68 (midfield mark) (2026-12-07)
  - `c97a66f`, before 3.67 (helmets on the video boards) (2026-12-07)
  - `c1f373f`, before 3.66 (locs fix) (2026-12-07)
  - `7ee7924`, before 3.65 (kicker facemask) (2026-12-07)
  - `a449d99`, before 3.64 (the moon) (2026-12-07)
  - `eb5c154`, before 3.63 (helmets on the next-game cards) (2026-12-07)
  - `2f24dfd`, before 3.62 (helmets on the pause sheet) (2026-12-07)
  - `b3f813e`, before 3.61 (helmets on the result sheets) (2026-12-07)
  - `cf32588`, before 3.60 (helmets on the scoreboard) (2026-12-07)
  - `837870a`, before 3.59 (helmets in the team pickers) (2026-12-07)
  - `52dee36`, before 3.58 (cleat colors) (2026-12-07)
  - `4e7637a`, before 3.57 (blimp) (2026-12-07)
  - `e068df0`, before 3.56 (helmet mark detail level) (2026-12-07)
  - `2d2f172`, before 3.55 (bench sitters) (2026-12-07)
  - `0307eba`, before 3.54 (officials' caps) (2026-12-07)
  - `a720914`, before 3.53 (sideline coaches) (2026-12-07)
  - `2a44221`, before 3.52 (board replay line) (2026-12-07)
  - `8948d92`, before 3.51 (soaked uniforms) (2026-12-07)
  - `fb6a816`, before 3.50 (winter crowd) (2026-12-07)
  - `9d47d88`, before 3.49 (flag tag contrast) (2026-12-07)
  - `0d75a94`, before 3.48 (replay stinger) (2026-12-07)
  - `94588eb`, before 3.47 (touchdown fire) (2026-12-07)
  - `66fae9c`, before 3.46 (number edges) (2026-12-07)
  - `6745b7d`, before 3.45 (light beams) (2026-12-07)
  - `e8984de`, before 3.44 (rain splashes) (2026-12-07)
  - `9e0f0f7`, before 3.43 (snow footprints) (2026-12-07)
  - `9c2189a`, before 3.42 (breath in the cold) (2026-12-07)
  - `98974c8`, before 3.41 (turf spray) (2026-12-07)
  - `a319640`, before 3.40 (ball shadow) (2026-12-07)
  - `245d808`, before 3.39 (player shadows) (2026-12-07)
  - `32d92be`, before 3.38 (helmet marks) (2026-12-07)
  - `4d5614a`, before 3.37 `4d5614a`, before 3.37 smaller helmets and each player's own look (2026-12-06) (2026-12-06)
  - `8dc7c22`, before 3.36 `8dc7c22`, before 3.36 the Pocket Basketball look for the players (2026-12-06) (2026-12-06)
  - `a80bf9c`, before 3.35 `a80bf9c`, before 3.35 brighter colors and the search-engine tags (2026-12-06) (2026-12-06)
  - `9a3ed1d`, before 3.34 `9a3ed1d`, before 3.34 the NFL coin toss and ends (2026-12-06) (2026-12-06)
  - `f8a6800`, before 3.33 `f8a6800`, before 3.33 381 new voice clips (2026-12-06) (2026-12-06)
  - `00fbab6`, before 3.32 190 new voice clips (2026-12-06)
  - `f8a06d8`, before 3.31 (fair catch kick, kick clock) (2026-12-06)
  - `41716fa`, before 3.30 (injury ten-second runoff) (2026-12-06)
  - `7d0f045`, before 3.29 (four more flags) (2026-12-06)
  - `098a0b8`, before 3.28 (horse-collar and hip-drop fouls) (2026-12-06)
  - `0744e52`, before 3.27 (fumble rules) (2026-12-06)
  - `3e7d85d`, before 3.26 (no try after a game-ending touchdown) (2026-12-06)
  - `581d97d`, before 3.25 the momentum rule on kick and punt returns (2026-12-06)
  - `0f41e77`, before 3.24 the ten-second runoff (2026-12-06)
  - `504e5d4`, before 3.23 the kneel card's warning (2026-12-06)
  - `8710da6`, before 3.22 grounding's safety and half the distance (2026-12-06)
  - `a64a2d9`, before 3.21 the computer's kneel at its own 1 (2026-12-06)
  - `a559e89`, before 3.20 the momentum rule on returns (2026-12-06)
  - `22601a7`, before 3.19 the Hall of Fame's empty note (2026-12-06)
  - `6a21480`, before 3.18 the fumble out of the end zone (2026-12-06)
  - `51c6f09`, before 3.17 numbers kept with their units (2026-12-06)
  - `cac961e`, before 3.16 the home lines' numbers (2026-12-06)
  - `907dbde`, before 3.15 the Social section buttons' spacing (2026-12-06)
  - `a8ae11c`, before 3.14 even spacing for five-tab rows (2026-12-06)
  - `ea9cfe3`, before 3.13 the controller page of How to play (2026-12-06)
  - `92184cd`, before 3.12 the free play's yards (2026-12-06)
  - `2368ad7`, before 3.11 the Upgrade tab's switch (2026-12-06)
  - `a0bde70`, before 3.10 the Online screen's two fixes (2026-12-06)
  - `c3ce571`, before 3.09 the career News week groups (2026-12-06)
  - `210f797`, before 3.08 the running clock after offensive pre-snap fouls (2026-12-06)
  - `2106e1e`, before 3.07 the untimed down (2026-12-06)
  - `89e765d`, before 3.06 fitting long names (2026-12-06)
  - `77e117d`, before 3.05 the field goal distance on its card (2026-12-06)
  - `3e19a63`, before 3.04 the kneel-down safety (2026-12-06)
  - `1a6720f`, before 3.03 the loading screen (2026-12-06)
  - `d218165`, before 3.02 toMenu closing the overlay and the coach card (2026-12-06)
  - `ad09cd9`, before 3.01 the tutorial's kick hint for keyboards and controllers (2026-12-06)
  - `3b35656`, before 3.00 the landscape call-sheet spacing (2026-12-06)
  - `daf66b2`, before 2.99 the evenly spaced career tabs (2026-12-06)
  - `384f702`, before 2.98 the Back button and the erase check on Career so far (2026-12-06)
  - `b589a4e`, before 2.97 drawing the menu stadium every other frame (2026-12-06)
  - `5468dbd`, before 2.96 career season end leading to Home (2026-12-06)
  - `37c85bd`, before 2.95 the pinned exits on the results sheets (2026-12-06)
  - `a586b53`, before 2.94 the pinned start buttons on practice, season and career setup (2026-12-06)
  - `67e31f4`, before 2.93 holding the picture while paused (2026-12-06)
  - `ef41bb4`, before 2.92 the pinned Exhibition Kick off button (2026-12-06)
  - `92ca68a`, before 2.91 fixes from a full bug test: keyboard and controller kicks, yards to go at the 1, camp (2026-12-06)
  - `bd35fe0`, before 2.72 speed-ups: pose and draw work trimmed, player spacing check (2026-12-01)
  - `44c003d`, before 2.71 mobile fixes: back pauses a game, tutorial taps, shorter tips, menu tiles (2026-12-01)
  - `78729cc`, before the 2.70 refactor (setupPlay, finish0, doKick, tickTackles, resolvePass, finishTackleOrOut in parts) (2026-12-01)
  - `ee01eb5`, before 2.70 the handoff ball and the blocked extra point (2026-12-01)
  - `f906faa`, before 2.69 bouncing kickoffs, the played onside kick and live blocked field goals (2026-12-01)
  - `0867c6c`, before 2.68 field goals and kickoffs to the current rules (2026-12-01)
  - `74f60b3`, before 2.67 the defensive lineup and the quarterback following the play (2026-12-01)
  - `8794b3d`, before 2.66 (pass-rush moves) (2026-11-30)
  - `c2ac917`, before 2.65 (the adapting coach) (2026-11-30)
  - `8c60d89`, before 2.64 (tap a defender) (2026-11-30)
  - `16d6336`, before 2.63 (back styles) (2026-11-30)
  - `67db62a`, before 2.62 (the run game) (2026-11-30)
  - `9af15ce`, before 2.61 (the green half as wide) (2026-11-30)
  - `9af4eb1`, before 2.60 (the green a third as wide) (2026-11-30)
  - `f2872a3`, before 2.59 (a shorter What's new) (2026-11-30)
  - `db4802d`, before 2.58 (league injuries in the recap) (2026-11-30)
  - `72558ff`, before 2.57 (the hit) (2026-11-30)
  - `2875147`, before 2.56 (the give) (2026-11-30)
  - `89b6061`, before 2.55 (stance hands, the catch frame) (2026-11-30)
  - `4f47668`, before 2.54 (pinch zoom on menus, the holder's hands) (2026-11-30)
  - `efa5d7b`, before 2.53 (the tutorial game) (2026-11-30)
  - `f494562`, before 2.52 (franchise: the league signs your cuts) (2026-11-30)
  - `52cc1fb`, before 2.51 (Play a friend: sound, toss, halftime, audibles, time outs) (2026-11-30)
  - `593833b`, before 2.50 (coach in Season, your MVP line, snow piling up) (2026-11-30)
  - `fcbc5fa`, before 2.49 (kicks go on their own after the count) (2026-11-30)
  - `c7d6765`, before 2.48 (hands in the pregame scenes) (2026-11-30)
  - `8a2cd2d`, before 2.47 (one skin over the elbows, knees and hips) (2026-11-30)
  - `8f489cc`, before 2.46 (hold longer, throw farther) (2026-11-30)
  - `244eb88`, before 2.45 (final pass) (2026-11-30)
  - `3f91b9a`, before 2.44 (player build) (2026-11-30)
  - `2cee336`, before 2.43 (franchise) (2026-11-30)
  - `95a6764`, before 2.42 (head to head, live) (2026-11-30)
  - `55b2e05`, before 2.41 (head to head, coaches) (2026-11-30)
  - `1ecd751`, before 2.40 (tackle ground fixes) (2026-11-30)
  - `78e100d`, before 2.39 (your plays) (2026-11-30)
  - `b70246a`, before 2.38 (pile clearance) (2026-11-30)
  - `e233156`, before 2.37 (free practice) (2026-11-30)
  - `3e7612d`, before 2.36 (controls) (2026-11-30)
  - `e1751b2`, before 2.35 (sliders) (2026-11-30)
  - `aca2d82`, before 2.34 (screens: Milestones, offers, Daily) (2026-11-30)
  - `b6f7fea`, before the sub-tab class and the audit's top-bar rule (2.33) (2026-11-30)
  - `cceb26c`, before coach mode (2.32) (2026-11-30)
  - `6e143f1`, before holiday games (2.31) (2026-11-30)
  - `6affef9`, before wrap and cut tackles (2.30) (2026-11-30)
  - `bb47512`, before press, off and double-team calls (2.29) (2026-11-30)
  - `1d3d5ee`, before visible abilities and Blitz Reader (2.28) (2026-11-30)
  - `d53877c`, before getting cut and the practice squad (2.27) (2026-11-30)
  - `0a0b0a3`, before the career legacy score (2.26) (2026-11-30)
  - `8562900`, before chapter stakes, voices, dots and history (2.25) (2026-11-30)
  - `fd0ef6f`, before the ball-in-hand fixes (2.24) (2026-11-30)
  - `e12dad3`, before the five new career chapters, the chapter card and the season's chapter summary (2.23) (2026-11-30)
  - `5bcac50`, before the player's height, build, eye black, wristband, throwing motion and nickname (2.22) (2026-11-30)
  - `73971a8`, before before the new What's new and Settings layout (2026-11-30 night) (2026-11-30)
  - `061efcf`, before before choosing how a career starts (2026-11-30 night) (2026-11-30)
  - `b8ce8ae`, before before quarterback-only careers (2026-11-30 night) (2026-11-30)
  - `c096533`, before before career chapters (2026-11-30 night) (2026-11-30)
  - `4083969`, before before special-teams fakes (2026-11-30 night) (2026-11-30)
  - `79ead22`, before before the split commentary download (2026-11-30) (2026-11-30)
  - `53b7409`, before before the split engine and the compressed build (2026-11-30) (2026-11-30)
  - `c649483`, before before only perfect throws being caught (2026-11-30 night) (2026-11-28)
  - `824fde9`, before before the full play clock (2026-11-30 night) (2026-11-28)
  - `a83d89a`, before before hot and cold players (2026-11-30 night) (2026-11-28)
  - `1be2d2d`, before before the last batch of the 200 new commentary lines (2026-11-30 night) (2026-11-28)
  - `08469c8`, before before the halftime report (2026-11-30 night) (2026-11-28)
  - `c6e1114`, before before the weekly recap (2026-11-30 night) (2026-11-28)
  - `2c8456f`, before before calling the defense in a career (2026-11-30 night) (2026-11-28)
  - `711cde8`, before before the 300 new plays (2026-11-30 night) (2026-11-28)
  - `fa3e59c`, before before weather that changes during a game (2026-11-30 night) (2026-11-28)
  - `48b37d1`, before before wind (2026-11-30 night) (2026-11-28)
  - `ae69dd3`, before before FLAG in the scoreboard (2026-11-30 night) (2026-11-28)
  - `368f50e`, before before the seventh batch of 25 new commentary lines (2026-11-29 night) (2026-11-28)
  - `38a96ce`, before before the sixth batch of 25 new commentary lines (2026-11-29 night) (2026-11-28)
  - `316e9df`, before before the fifth batch of 25 new commentary lines (2026-11-29 night) (2026-11-28)
  - `8dcbdd7`, before before the fourth batch of 25 new commentary lines (2026-11-29 evening) (2026-11-28)
  - `b307c95`, before before the third batch of 25 new commentary lines (2026-11-29 evening) (2026-11-28)
  - `bfb7960`, before before the second batch of 25 new commentary lines (2026-11-29 evening) (2026-11-28)
  - `608fa59`, before before captions were on by default (2026-11-29 evening) (2026-11-28)
  - `5f7a285`, before before the first 25 of 200 new commentary lines, 200 more social comments, the auto XP spender and the commentary catch-up (2026-11-29 evening) (2026-11-28)
  - `07fb7cf`, before before daily challenge XP had to be claimed (2026-11-29 evening) (2026-11-28)
  - `d31e1e1`, before before the Wait and Ready tags on Snap and Kick (2026-11-29 evening) (2026-11-28)
  - `e26dda5`, before before the throw ring fill went to 1.3 seconds (2026-11-29 evening) (2026-11-28)
  - `2814c1a`, before before the throw ring took two seconds to fill (2026-11-29 evening) (2026-11-28)
  - `8d97b6e`, before before the count came off scrimmage plays (2026-11-29 evening) (2026-11-28)
  - `673b4de`, before before the set count on Snap and Kick and the early-tap penalties (2026-11-29 evening) (2026-11-28)
  - `f63aeb9`, before before the open-man markers were switched off (2026-11-29 evening) (2026-11-28)
  - `09108f1`, before before the slower throw ring and sure catches on perfect throws (2026-11-29 evening) (2026-11-28)
  - `59c42ce`, before before the thicker throw ring and the brighter open buttons (2026-11-29 afternoon) (2026-11-28)
  - `dcffc14`, before before the throw ring, the openness band and the removal of timed catching (2026-11-29 afternoon) (2026-11-28)
  - `ab6cdb2`, before 1.85: timed catching off by default (SET.tcatch in catchAir, js/game.js), no cost for a tap off the mark, the daily 'catch on time' challenge only when it is on (js/daily.js) (2026-11-28)
  - `2cf3033`, before 1.84: the intro camera starts under the roof in a domed stadium (render3d.js, the 'intro' camera) (2026-11-28)
  - `28ac8e0`, before 1.83 loop round: end-of-morning audit, the new-milestone card's fade removed (2026-11-28)
  - `e5b810a`, before 1.82 loop round: live regions on #banner, #toast and #dn, canvas labels, larger type on the start menu under html.big (2026-11-28)
  - `19b9dec`, before 1.81: the feet-on-turf lift eased (f.liftY at the end of poseFor, render3d.js) (2026-11-28)
  - `6fc049d`, before 1.80: punt drop aimed at the toe's place at the frame the ball leaves (render3d.js) (2026-11-28)
  - `3db2cdd`, before 1.79: kicks (render3d.js: the kicker's wantX set before it is used, kickAt offsets, holder bendToReach, punt ball between the hands then dropped to the foot, punt leg at contact, no lift for kneeling men) (2026-11-28)
  - `2daeb37`, before 1.78: feet lifted to the turf (end of poseFor), bendToReach for stance hands and the center's ball hand, PG.r3d.limbsOf test hook (js/render3d.js) (2026-11-28)
  - `4bc34af`, before 1.77: handoff reach (moveHandoff), betweenHands() for two-hand holds, PG.r3d.holdOf test hook (js/render3d.js) (2026-11-28)
  - `2c52c77`, before 1.76: a held ball is placed from the wrists as drawn (render3d.js, the ball block in render: pocket mid-point of the two hands, carry against the carrying hand; gripBall takes a hand) (2026-11-28)
  - `6474908`, before 1.75: the carrying wrist back at the ball's front point (CARRY in js/render3d.js) (2026-11-28)
  - `d30b253`, before 1.74: the ball in the fingers (POCKET and the wrist offsets, gripBall's contact point, CARRY in js/render3d.js; pocket finger curl in poseHands) (2026-11-28)
  - `fe569ef`, before 1.73: hands on the ball (POCKET, CARRY, CARRYB and handTo in js/render3d.js moveBallCarriage; the carried ball placed from the chest, not the elbow) (2026-11-28)
  - `f278aec`, before 1.72 loop round 23: team touchdown celebration setting (SET.celeb, celebFor) (2026-11-28)
  - `acdd089`, before 1.71 loop round 22: new-milestone marker (S.fresh, .tro.ms div.new) (2026-11-28)
  - `276b313`, before 1.70 loop round 21: one-line followers trend (.ftr), captions cleared on the menus (2026-11-28)
  - `5c430e5`, before 1.69 loop round 20: captions with no sound (booth.silent, paSilent in js/audio.js) (2026-11-28)
  - `4bdabbd`, before 1.68 loop round 19: ten milestones, three titles, side-by-side milestone cards (2026-11-28)
  - `e1cc876`, before 1.67 loop round 18: counting attribute rows and OVR on the career hub (2026-11-28)
  - `f255a82`, before 1.66 loop round 17: TONE_FX hints on press answers, the legend cut to one line (2026-11-28)
  - `52a7b23`, before 1.65 loop round 16: color-blind friendly receiver colors (SET.cb, LCOL_CB) (2026-11-28)
  - `d1203d1`, before 1.64 loop round 15: menu stadium choice (SET.menv, MENV, menuEnv) (2026-11-28)
  - `3e6de3c`, before 1.63 loop round 14: countUps() short format and bars (data-cb), note pop on the result sheet (2026-11-28)
  - `368db81`, before 1.62 loop round 13: reaction feed in chip parts (showFeed) (2026-11-28)
  - `6afc198`, before 1.61 loop round 12: #app.bigb larger game buttons (SET.bigb) (2026-11-28)
  - `c7e8885`, before 1.60 loop round 11: awards row on Milestones (.awt), PG.locker.counts(), PG.showSettings exported (2026-11-28)
  - `d62a253`, before 1.59 loop round 10: countUps() (data-cu numbers), the title pill as a button (2026-11-28)
  - `ef7a6d4`, before 1.58 loop round 9: commentary captions (js/captions.js, tools/captions.py, capSay in js/audio.js, caption() and #cap in js/game.js) (2026-11-28)
  - `4a41e31`, before 1.57 loop round 8: titles (js/milestones.js TITLES, S.title, PG.milestones.title()), the pill on the start menu (2026-11-28)
  - `701041f`, before 1.56 loop round 7: Comfort settings (html.big / .hc / .rm), accent colors earned by milestone count (ACC_EARN), reward track on Milestones (2026-11-28)
  - `0e3a00b`, before 1.55 UI loop round 6: result, halftime and final sheets in chip parts (PG.parts, PG.partsHtml), picture notes on the career result (2026-11-28)
  - `b0ae931`, before 1.54 UI loop round 5: season hub schedule two across (.glog.two), Standings/Scores chips (tabTable), Start over on Team only (2026-11-28)
  - `46b2c29`, before 1.53 UI loop round 4: Jerseys screen by team badge (js/locker.js open(), .lkt) (2026-11-28)
  - `971c160`, before 1.52 UI loop round 3: schedHtml() draws the whole schedule from C.sched, .pst5 post row, like/reply touch areas (2026-11-28)
  - `1de75f6`, before 1.51 UI loop round 2: team pickers with conference chips (teamGrid(sel, conf), confSeg), Exhibition side chips, Settings parts, roster parts (js/roster.js document click listener) (2026-11-28)
  - `d982d30`, before 1.50 UI loop round 1: reading pages in chip parts, milestone chips, menu fixes (js/game.js parts(), js/milestones.js, css) (2026-11-28)
  - `81ee3f4`, before more press questions and reporters who remember (1.49) (2026-11-28)
  - `1b778d4`, before replies, message answers, Go live and polls on social (1.48) (2026-11-28)
  - `2fbe1d8`, before weekly and monthly honors, leaders by conference and the hub reorganization (1.47) (2026-11-28)
  - `59fe106`, before timed catching, scramble coverage and daily challenges (1.46) (2026-11-28)
  - `e7ca265`, before the jersey locker (1.45) (2026-11-28)
  - `f41ba03`, before the waist joint and the rest of the model list (1.44) (2026-11-28)
  - `f109041`, before the toes, the neck and the shoulders (1.43) (2026-11-28)
  - `300d08b`, before the jointed hands (1.42) (2026-11-28)
  - `79a36ef`, before the reaction page's Continue bar (1.41) (2026-11-28)
  - `b98335e`, before the impatient-player test tool (2026-11-28)
  - `b4333f3`, before the ball held in the throwing hand (1.40) (2026-11-28)
  - `92a7d67`, before the staged test scenes moved out of the renderer (2026-11-28)
  - `6506eb3`, before the refactor of the long functions (2026-11-28; no change in behaviour intended, no version raised)
  - `ae53caf`, before the page security policy, the stricter token check and the shared escaping helper (1.39; index.html, js/boot.js, account.js, data.js) (2026-11-28)
  - `2a9f02e`, before the player model and the football were reshaped (1.38; render3d.js only) (2026-11-28)
  - `9390321`, before the defense's motions were rebuilt (1.37; render3d.js only) (2026-11-28)
  - `bcd9e8c`, before before 1.36: an open man could still drop an on-target ball (2026-11-27)
  - `c07ed4c`, before before 1.35: pages could be pulled past their ends (2026-11-27)
  - `e8a63f8`, before before 1.34: a throw could not travel more than about 45 yards (2026-11-27)
  - `448d759`, before before 1.33: Create account with an existing email only showed an error (2026-11-27)
  - `7a88fb9`, before before 1.32: an empty account copy restarted the game on sign-in (2026-11-27)
  - `3526745`, before before 1.31: Google sign-in on a phone used a second window (2026-11-27)
  - `cd1c44e`, before before 1.30: an empty account copy still asked which save to keep (2026-11-27)
  - `5997d2e`, before accounts (sign-in and the copy of the save) (2026-11-27)
  - `022a6e5`, before the four new cutscenes (anthem, huddle, walk-off, award) (2026-11-27)
  - `a3d8098`, before the title screen and the new start menu (2026-11-27)
  - `e841c76`, before the 400 new lines of text (social feed, league news, coach, headlines, weekly events) (2026-11-27)
  - `2a3dcf9`, before the sack and takeaway moments and the cutscene framing fixes (2026-11-27)
  - `cd4d64a`, before the interface pass (banner band, press feedback, landscape and small-phone fixes) (2026-11-27)
  - `cc231aa`, before the cinematic layer on cutscenes (2026-11-27)
  - `a60faad`, before the new touchdown celebrations and camera (2026-11-27)
  - `698054d`, before the three new menu songs (2026-11-27)
  - `ec0d009`, before the center's snap (2026-11-27)
  - `1390f6c`, before the holder, the kicking snaps (the fingerprint was pinned again here) (2026-11-27)
  - `0289e0c`, before the kicking motions (2026-11-27)
  - `5ea42fa`, before the four line-play stances (2026-11-27)
  - `cf5ec21`, before the hands-to-the-ball catch (2026-11-27)
  - `eeccdbe`, before the pop fixes and the pop detector (2026-11-27)
  - `6a722b0`, before the hand-off, the carried-across ball and the quality step-down change (2026-11-27)
  - `2f097d2`, before the rebuilt throw (2026-11-27)
  - `b077b95`, before the controller's first-press fix and the input tests (2026-11-22).
  - `e65774b`, before the returner and deep-safety hop fixes (2026-11-21).
  - `58b4546`, before the fix to the kick's aiming line (2026-11-21).
  - `601eab4`, before the generated pictures and icon were taken out (2026-11-21).
  - `9a00504`, before the walk between plays was always fast forward (2026-11-21).
  - `950edae`, before rosters that change between seasons and a picture on every sheet (2026-11-21).
  - `5b97c8b`, before the pictures on the play-call, halftime and final sheets (2026-11-21).
  - `218e878`, before the pictures in the main menu's five boxes (2026-11-21).
  - `05dc9ac`, before the new icon and the title picture on the main menu (2026-11-21).
  - `b029fa0`, before the rule book, What's new, blocked punts, called-back return touchdowns and the onside kick at any time (2026-11-21).
  - `ec200f7`, before players walking between plays (no emptied field, no line-ups dropped in place) and blocked kicks, return fouls, offsetting fouls (2026-11-21).
  - `3d5f88d`, before the closer-to-the-pro-game pass (current kickoff line-up, free kick after a safety, 40/25 play clock, booth review, full stat sheet, standings columns) (2026-11-21).
  - `ab8d814`, before the rounding-out pass (real kickers and punters, roster substitutes for injuries, Settings › Saves, About and Rosters) (2026-11-21).
  - `91e87af`, before gang tackles (joining defenders hit high and beside, a beat apart; the runner feels each) (2026-11-21).
  - `c4547e5`, before the rag doll on the falls (hit size and direction, limp limbs, landing bounce) (2026-11-21).
  - `b7a0514`, before the quicker stride (CADENCE 1.22: shorter steps, faster legs and arms) (2026-11-21).
  - `2beab3b`, before everyone got 7% quicker (QUICK in data.js; the ball and pass protection moved with it) (2026-11-21).
  - `d2df5b0`, before the reworked walk and run (two gaits, hip roll, heel strike, new arms and lean) (2026-11-21).
  - `9cca8a7`, before the 53-man rosters with full names (2026-11-17).
  - `53cc466`, before the motion-capture catch and two-hand secure (2026-11-17).
  - `14525cf`, before the motion-capture throw and the tuned juke and running arms (2026-11-17).
  - `56c0c15`, before the new juke, spin and broken-tackle animations (2026-11-17).
  - `5813a2d`, before more field detail (end zone bands, worn lanes, post pads, sideline yardage markers) (2026-11-17).
  - `81c16db`, before three-minute quarters by default (2026-11-17).
  - `ff5d7d8`, before the NFL calendar (17 games, byes, seven-team playoffs) (2026-11-17).
  - `3d54435`, before more awards, trophies and milestones, and the comment-free one-file build (2026-11-17).
  - `e14de31`, before landscape and computer layouts and the controller and keyboard upgrades (2026-11-17).
  - `4c07eca`, before more commentary takes, new conversion and long-touchdown calls, and social posts about your events, milestones and deals (2026-11-16 late).
  - `8ce466d`, before the career hub reorganization, league news, contract extensions and incentives, weekly events (2026-11-16 night).
  - `d29ee21`, before white became the default accent (2026-11-16 night).
  - `60ed5d7`, before Stylized became the default look (2026-11-16 night).
  - `bcca249`, before the Stylized look option (2026-11-16 night).
  - `8e282ac`, before grounded player lighting, sideline turf and team areas, and the leather ball (2026-11-16 night).
  - `c6a445d`, before the move to the pocket-football address and the PocketFB home-screen name (2026-11-16 night).
  - `a523399`, before the rename to PocketFootball (2026-11-16 night).
  - `9f56170`, before the new crowd and stands, the uniform finishes and turf wear (2026-11-16 night).
  - `d41c07d`, before the service worker always asking for fresh game files (2026-11-16 night).
  - `8ec7bd0`, before the one-time re-count of last season's MVP vote (2026-11-16 night).
  - `f74c71a`, before the MVP vote, the Championship Game MVP and the championship experience (2026-11-16 night).
  - `83eb868`, before the single ring again, the reshaped power bar and fewer off-target misses on your throws (2026-11-16 night).
  - `d6ec7b5`, before receivers winning at the break, shifting zones and the two ring strengths (2026-11-16 night).
  - `0e2e039`, before the throwing rebalance from the human-player tests (2026-11-16 night).
  - `7d4de40`, before the harder kickoff power (2026-11-16 night).
  - `8c2c671`, before the perfect throw and its band on the power bar (2026-11-16 night).
  - `fcc0158`, before the catch model, the open ring and incompletion reasons (2026-11-16 night).
  - `c3a5b21`, before the new commentary lines and social posts (2026-11-16 late).
  - `dbf6e55`, before the difficulty slider and receivers timing their run to the ball (2026-11-16 evening).
  - `c432a89`, before safe save reading and the playoff overtime and two-minute warning fixes (2026-11-16 afternoon).
  - `e68b326`, before the chat was connected to the owner's Firebase project (2026-11-16).
  - `477b88b`, before the Online screen and global chat (2026-11-16).
  - `4ec74d0`, before the dash-timer and booth-key guards (2026-11-16 morning).
  - `000449a`, before NFL overtime length and timeouts (2026-11-16 night).
  - `4be9e17`, before 180 surnames and no two men in a game sharing one (2026-11-16 night).
  - `a2e755a`, before the modern two-point chart (2026-11-16 night).
  - `6d70c24`, before the kicking game by the numbers (punt outcomes, the coffin corner, field goal rates) (2026-11-16 night).
  - `a51cc01`, before the computer's modern fourth-down calls (2026-11-16 night).
  - `64ee905`, before the kickoff landing zone (a short kick gives the ball at the 40) (2026-11-16 night).
  - `09e544d`, before the NFL clock rule for a runner out of bounds (2026-11-16 night).
  - `28bee05`, before the All-Star Game for invited career players (2026-11-16 night).
  - `aa77596`, before the roof over the roofed stadiums (2026-11-16 night).
  - `1e549e8`, before the injury scene (trainers out, helped off, the cart for the worst) (2026-11-16 night).
  - `634d2d2`, before the tackle drive (tackler and runner carried on through the hit together) (2026-11-16 night).
  - `5ddc9bc`, before the record book (league single-game and season marks, a card when one falls) (2026-11-16 night).
  - `5e105a8`, before surer open-field tackles after a catch and pursuit angles on the throw (2026-11-16 night).
  - `17446bf`, before the downfield reads, defenders rallying on the throw and the juke rework (2026-11-16 night).
  - `14895e9`, before both feet in: catches out of bounds incomplete, toe taps at the line (2026-11-16 night).
  - `808b4a6`, before player heroes and the podium scene replaced the stretched cards on short screens (2026-11-16, from the Mac).
  - `3eb0ab4`, before short screens filled tall phones (menu, camp, milestones, hall, press, combine, dash, awards) (2026-11-16, from the Mac).
  - `7f53b89`, before the interface pass: grade chip on one line, tile marks, ability locks, hall pictures, standings labels (2026-11-16, from the Mac).
  - `199ae80`, before a career receiver's route was painted bright on the field as he runs it (2026-11-16, from the Mac).
  - `3b38a41`, before the social feed's pictures: faces, score and stat cards, polls, likes, photos (2026-11-16, from the Mac).
  - `f3f4ee8`, before the live play grade, teammate chemistry and the wider social feed (2026-11-16, from the Mac).
  - `381dfb4`, before uniforms picked up grass stains through the game (2026-11-16, from the Mac).
  - `68745cb`, before the jersey was tucked into the pants (2026-11-16, from the Mac).
  - `a782106`, before the 2026-11-16 player and stadium detail pass (chin strap, collar, tape; gooseneck posts,
    padded wall, sideline gear, field marks, the ball's shape).
- **Technology:** the owner also wrote "use more complex languages and change code and anything if needed".
  Shaders (GLSL), modules and rewrites are welcome where they buy visible quality. The site is still static
  hosting, so everything must end up as files a browser loads directly.
- **After each item:** test, commit, `git push origin main`, then tick the item below and add a line to the log.
  Since 2026-11-21 the game ships from GitHub only (the owner: "i don't want the [single-file] copy anymore just the
  github push to main"): no single-file build, no artifact publish, and its 16 MiB limit no longer applies.
- **No questions during automatic runs.** Decide, note the decision in the log, keep going.
- **What the automatic loop is for** (the owner, 14:10 on 2026-11-12: "yes automatic improvement loop yes but make
  major improvements or if not just work on improving ui more and more"): each run takes the biggest improvement it
  can finish and verify from "Next ideas" at the bottom of this file; when none fits, it refines the interface and
  runs the interface audit. Sound should keep moving toward "sounds like football" (the owner's words).
- **Taste (stated by the owner):** no yellow or gold anywhere; no condensed italic display type (Archivo,
  upright, is the display face); small controls (54px actions, 70px snap, 50px receiver buttons).
- **Original game.** No real league, team, player or video game names, logos or likenesses.
- **Assets:** procedural only, with one exception the owner chose on 2026-11-12 at about 17:58 ("of course option
  1", the free speech model on his Mac): the two commentators' lines are recorded by `tools/voice.py` with Kokoro-82M
  (open weights, Apache 2.0) and committed as `audio/vo.pack`. The model, its Python environment and the single clips
  live in `.voice/`, which git ignores. Nothing else is to be downloaded (audio, models, textures, fonts, tools, or a
  different speech model) without his say-so, and no credits are to be spent on the voice service connected to the
  session. Libraries only from cdnjs, pinned to an exact version (three.js 0.159.0 is confirmed available at
  `https://cdnjs.cloudflare.com/ajax/libs/three.js/0.159.0/three.min.js`).
- **The booth is original.** Every line is written for this game. Never a real commentator's voice, name or
  catchphrase, and no league or team marks.
- **Always shippable.** Keep the 2D renderer working as a fallback. New systems go in behind a setting until
  they are verified, then become the default.

## How to test

1. Preview server: the local preview config has an entry named `game` that runs `python3 tools/serve.py 48231`
   (a no-cache server: plain `http.server` let the browser serve stale scripts after edits). The file is
   gitignored; recreate it if missing. Start it with the preview tool, open
   `http://localhost:48231/index.html`, set the mobile viewport (375x812).
2. Load the harness in the page (the query string defeats the cache):
   `await fetch('tools/harness.js?'+Date.now()).then(r=>r.text()).then(t=>(0,eval)(t))`
3. Run:
   - `H.sim(12,180)` computer vs computer. Healthy ranges: 4 to 5 yards per carry, completions 53-62%,
     interceptions 1-3%, about 35-44 points per game combined (measured 2026-11-14 evening, after the run share
     went up to about 38%; batches of five games swing by ten points, so use thirty or more), `errs` empty.
   - `node tools/playcheck.js` must say the playbook is legal after any change to formations or plays.
   - `H.exh(2,120)` scripted user in exhibition (exercises play calling, kicks, kickoffs). `errs` empty.
   - The rougher test player, `tools/chaos.js` (load it after the harness, the same way): `X.exh(6,120)`,
     `X.exh(6,120,'snow')`, `X.career('WR',6)`, `X.season(1,'potie')`. It goes for it on fourth down, tries for two,
     kicks onside, challenges, picks random plays and ties games late; `X.bad` must stay empty. Run each in its own
     call and reload between long runs (a season takes about ten seconds, three seasons of `H.careerSeasons` more
     than forty-five).
   - `H.fingerprint()` must equal `localStorage['pg.fingerprint']`. It was pinned again on 2026-11-14 when a sack's
     yards moved from team rushing to net passing (the earlier one is kept as `pg.fingerprint.before-sacks`, and again that evening when overtime, the touchback spot and the computer's run rate changed (`pg.fingerprint.before-rules`)); a
     change to the stat sheet that moves the totals needs the same treatment, after checking that score, steps and
     trace are unchanged.
   - Stepped tests leave things behind that a player never sees (a toast or card caught mid-fade, confetti, hit
     rings): audit on a freshly loaded page, and put the test browser's settings back (sound, weather, graphics,
     button side) and clear `pg.career*` and `pg.season*` when done.
   - `H.career('QB',2)` and `H.career('WR',2)` (a new career is a quarterback or a receiver). `errs` empty, stats non-zero.
   - `H.fingerprint()` must equal `localStorage['pg.fingerprint']` after any change that should not alter play. It pins
     the weather and the penalty switch itself, so what is saved in Settings cannot disturb it.
   - `H.camp('pass',4)`, and 'run', 'tackle': a training-camp drill played by a simple test player. `errs` empty.
   - After a change to the playbook: `PG.dbg.lab(name, 40)` per play, with `PG.dbg.seed(s)` before each so every play
     meets the same rosters (rosters are rolled per game, and a weak arm decides a batch). Compare each new play with the
     old ones of its kind (runs about 4-5 yards a snap, short passes about 8, deep about 10), then `H.sim(12,180)` on a
     few seeds against the numbers above.
   - `await H.fps(3)` with the pane visible, during a live play. Target 55+ in the pane.
4. Screenshot the menu, a pre-snap view, a live play, the career hub. Synchronous stepping does not repaint,
   so wait a second before a screenshot.
5. Console: no errors.
6. Interface audit, after any change to the stylesheet or to a screen. Load `tools/audit.js` the same way as the
   harness, then at 320x568 and 390x844 at least (the first is the tightest phone):
   `await A.menus(); A.play('exh'); A.play('season'); A.play('career'); A.play('camp'); A.report()`.
   The report must be empty. It lists touch areas under 44 pixels, overlapping or covered controls, clipped or cut
   text, type under 10 pixels, contrast under 4.5 to 1 (measured against the picture really behind the text, read back
   from the canvases) and blocks of the in-game display that overlap. `A.menus()` replaces the test season and career.
7. Motion, after any change to the poses: `PG.r3d.gait(8)` (and 2, 5, `{ how: 'back' }`, `{ how: 'side' }` at 3,
   `{ how: 'diag' }`, `{ who: 'ref' }` and `{ who: 'crew' }`) should report a slide of about 2 cm or less and a sink
   of under half a centimetre; `PG.r3d.tackle(0)` (and 1.57, 3.14) should report hands within 10 cm of the runner,
   nothing inside him and nothing under the turf, and `PG.r3d.tackleStrip(0)` draws that tackle as a row of frames;
   `PG.r3d.catchTest('leap')` (and `'stretch'`) measures a staged catch at the moment of the ball (the leap: hips up
   about half a hip height, feet off the turf, arms near straight up; the stretch: arms forward, a lean of about 30
   degrees) and `PG.r3d.catchStrip('leap')` draws it from the side;
   `PG.r3d.poseOf(i)` gives the pose player i is drawn in, for checking that a state reaches the figure; `PG.r3d.strip(8)` returns an image of one stride from the side
   (put it in an `<img>` and look at it). `PG.r3d.eyes()` should report the helmet within about 5 degrees of the ball
   carrier out to 90 degrees off his line, short of him beyond that, and not turned at all when he is behind;
   `PG.r3d.block(0.8)` hands within about 10 cm of the other man's chest, elbows bent, chests and helmets apart (no
   negative numbers); `PG.r3d.besideSweep()` a man beside a tackle no more than a few centimetres inside the men on
   the ground in most stagings and moved less than a yard (`eyesStrip()` and `blockStrip()` draw the first two).
   These hooks pose staged figures and never draw a real play, and the harness does not draw at all. So after any
   change to `js/render3d.js` also play a whole game drawn: `H.bot(); PG.dbg.step(0.02); PG.dbg.render()` in a loop
   until the game is over, inside a try, checking `PG.r3d.poseOf(i)` for numbers that are not finite. Run 5 deleted
   the pre-snap stance helper by accident and every staged hook still passed; only the drawn game caught it.
8. Commentary, after any change to the script, the voices or the booth. `tools/voice.py` prints, for every clip it
   records, its length and pitch, and flags any whose sound has far fewer syllables than its words (a swallowed
   line). In the page: `PG.audio.deaf(true)` first (the mix runs but the speakers get nothing; the test pane plays
   through the owner's speakers otherwise), then a real click so the sound engine starts and `PG.audio.booth.state`
   becomes `'ready'`. `PG.audio.booth.log` after `H.exh(3, 120)` and `H.career('QB', 2)` lists every line the game
   asked for: every one must exist in `PG.VO.clips`, and the drills must ask for none. Levels:
   `await PG.audio.measure('vo:td')`, `'vo:a.first'` and so on against `measure('crowd', { level: 0.6, cheer: 1 })`:
   a line should peak near -3 dB and sit about -16 dB RMS, a few dB above a full roar once the roar is dipped under
   it. Timing needs real time, which the synchronous harness does not give: step the game from a timer
   (`setInterval(() => { H.bot(); PG.dbg.step(0.02); }, 20)`) and watch `PG.audio.booth.now` and `.waiting`. The
   hidden pane only runs while a tool call is waiting on it, so wait inside the call.

## Architecture

- `index.html` page shell. `pocket-gridiron.html` is the same game inlined by `tools/bundle.py` (gitignored).
- `css/game.css` all styles. Tokens on `:root`; `--acc` is set from settings.
- `js/data.js` teams, formations, routes, playbooks (`PG.data`). Loaded first.
- `js/game.js` engine (plays, AI, rules), 2D renderer, HUD, menus, exhibition, player-lock controls,
  drive simulation. Exposes `window.PG`. `PG.dbg` has `auto(v)`, `seed(n)`, `step(dt)`, `render()`, `G`, `ps`, `P`.
- `js/league.js` schedule, standings, playoffs. `js/season.js` Season mode.
- `js/career.js` career mode: save (`localStorage` key `pg.career.v1`), league, XP, hub screens.
- `js/media.js` the words of the career's media: the reaction feed, the press questions and what answers do (state in `C.social`).
- `js/camp.js` training camp: drill scripts, star marks, screens (`pg.camp.v1` keeps the best result of each drill).
- Coordinates are yards. x 0..53.33 across, y 0..100 between goal lines, end zones to -10 and 110.
  Team 0 is the user and attacks +y. `G` is game state, `ps` the current play, `P` the 22 players.
- `js/audio.js` sound engine (`PG.audio`). `js/render3d.js` three.js renderer (`PG.r3d`); the 2D canvas stays on top as a
  transparent overlay for markers, letters and the joystick.
- Formatting: `node tools/fmt.js <files>` then `node --expose-internals tools/astcheck.js before.js after.js`.
  After any change that should not alter behaviour, `H.fingerprint()` must return the same string as before.

## Stages

### 1. Foundations
- [x] Auto-resume job (cron, every 10 minutes when idle, self-cancels after noon)
- [x] This roadmap
- [x] `tools/harness.js`

### 2. Sound
- [x] `js/audio.js`: master, sfx, crowd and music buses with a reverb send; unlock on first tap; Sound and Music settings
- [x] Crowd bed that follows the game: level from situation, roar on big plays, groan on turnovers, clap build on third down
- [x] Effects: whistle, pads collision (power from closing speed), kick, catch, snap bark, throw, UI ticks, horn, fanfare
- [x] Menu music: procedural 8-bar drumline with bass and brass (100 BPM)
- [x] Round 2 (see below): announcer, chant, organ riff, rain and wind. Not done: quarterback cadence, footsteps

### 3. 3D renderer
- [x] three.js scene (`js/render3d.js`) behind a Graphics setting, automatic fallback to 2D when WebGL or the library is unavailable
- [x] Field texture (stripes, lines, hashes, numbers, end zones, midfield logo), goal posts, pylons, first-down marker
- [x] Stadium: two decks of crowd, ribbon boards with team names, light towers with glow, benches, sideline figures
- [x] Camera matched to the portrait framing (fov 76, 24 yd high, 40 back); overlay canvas projects through the 3D camera
- [x] Polish: the crowd is a shader now (no moire), video boards show the score. The menu camera path is unchanged

### 4. Player models and animation
- [x] Procedural low-poly rig: helmet with stripe, visor and facemask, pads, jersey numbers front and back, arms, legs, shoes.
      Every body part is an InstancedMesh (13 draw calls for all figures). Ball model with stripes and laces.
- [x] Poses: line, under-center, two-point and wide stances; run cycle; backpedal with eyes on the quarterback; pocket carry;
      tucked carry; throw; catch reach; block; dive; stumble; fall; celebration and heads-down
- [x] Blob shadows, user ring, pass target ring in 3D
- [x] Looked at up close: the fall after a tackle. The kicker's leg swing has still not been viewed

### 5. Game feel
- [x] Break-the-huddle jog to formation; the ball travels from the turf to the quarterback on the snap
- [x] Incomplete passes bounce and roll (`ps.loose`)
- [x] Instant replay of touchdowns, interceptions and 28+ yard plays: half speed, low camera, tap to skip, setting to turn off
- [x] Stadium video boards with score, clock, down and distance, "TOUCHDOWN" on scores
- [x] Cinematic cameras: push-out before the snap, orbit around the scorer
- [x] Referee signals, handoff motion, celebration variety

### 6. Gameplay
- [x] Live kickoffs and returns in exhibition (touchbacks when the kick reaches the end zone); career and simulations use the 25
- [x] Computer tuning after the 3D pass: `H.sim(14,180)` gives 4.1 ypc, 62% completions, 2% sacks, 0.9% INT, 28 pts/game
- [x] Lob and bullet passes (hold vs tap)
- [x] Timeouts (three a half, the computer manages its own late in a half) and two pre-snap flags (false start, offside)

### 7. Career depth
- [x] Abilities: slots open at 74, 80 and 87 overall; four per position; they boost the ratings the engine plays with
- [x] Weekly practice: six reps, no clock, XP at half rate plus 80 (`startGame({drill:6})`)
- [x] Game grades (F to A+), a headline after each game, season honors (All-League, League MVP) with XP bonuses
- [x] Live stat chip under the scorebug; goals with check marks in the pause menu
- [x] The computer quarterback tests the receiver a user cornerback is covering more often
- [x] Combine (a tapping 40-yard dash and five position reps), a draft whose pick sets team, bonus and coach trust; roles
      (starter, rotation, backup) that decide how many drives you play; trust moves with game grades and practice; trade requests.
      Contracts are not modelled

### 8. UX
- [x] First-time tips for each control context (shown twice each, reset in Settings)
- [x] Settings screen: accent, graphics, sharpness, pre-snap camera, replays, sound, music, tips. How-to-play screen.
- [x] Auto-pause when the app is hidden (the test pane triggers this; the harness bot resumes)
- [x] Halftime report with team stats and the career stat line
- [x] Final presentation: player of the game, drive summary after touchdowns

### 9. Optimization
- [x] Measured: simulation 0.013 ms per step, render 0.5 ms of CPU per frame, 68 draw calls, 151k triangles, about 1 KB of garbage per frame. Pixel ratio is capped (Sharpness setting). Body parts are instanced.
- [x] The one per-frame coin flip (computer juke) is now a rate, so the game plays the same at 30, 60 and 120 Hz. A fixed timestep was judged unnecessary after that.
- [x] Lazy work: the field is not rendered while a full-screen menu covers it

### 10. Code quality
- [x] `game.js`, `career.js` and the harness reformatted with `tools/fmt.js` (one statement per line); data tables moved to `js/data.js`.
      The engine itself is still one file with section headers: its parts share too much state to split cheaply.
- [x] README update (controls, modes, layout, libraries)

### Round 2 (added during the night)
- [x] Model detail: tapered chest and limbs, short sleeves, joints, helmet decal; fill light
- [x] Follow camera in the open field; camera flashes in the stands
- [x] Bullet (tap) and lob (hold) passes; pre-snap hot routes by tapping a receiver's letter; QB Kneel and Spike
- [x] Season mode (`js/season.js`): one team, seven weeks, playoffs, standings, schedule, team stats
- [x] `js/league.js`: schedule, standings, simulated scores and playoffs shared by Career and Season
- [x] Career extras: league leaders at your position, 12 trophies, free agency between seasons, a retirement screen
- [x] Seedable RNG (`PG.dbg.seed(n)`), reformat with a syntax-tree check (`tools/astcheck.js`) and a same-seed check (`H.fingerprint()`)
- [x] README refresh

### Stretch
- [x] Offline play: `sw.js` is network first with the cache as a fallback, so a new push is never hidden by an old copy.
      Registered only on https. Not tested offline on a phone.
- [x] The game watches its own frame rate and drops the glow pass, then sharpness, then shadows if a device cannot keep up

## Overhaul plan (2026-11-27)

The owner asked for the animations to be overhauled, starting with the throw, and for a plan of what else needs
work. This is the list, in the order proposed; he decides the order. Each item is checked with a filmed strip
(`film()` in the log entry of 2026-11-27, or the strips in `PG.r3d`) before it ships.

Animation
1. [x] The throw (1.13): full body, ball in the hand, run throw, pump fake.
2. [~] The quarterback around the throw. Done in 1.14: the hand-off (hands on the ball, the ball carried across),
   the snap on every play. Left: the drop's footwork looked at on film, the pitch, a throw-away, taking a sack.
3. [~] (1.16: hands to the ball, the defender's hand to the ball; left: the turn up the field, jump and toe tap on film) The catch: hands to the ball at every height, the jump, over the shoulder, the toe tap, the turn up the field
   afterwards; the defender's swat and the interception.
4. [ ] (filmed 2026-11-27, nothing changed: no defect found at film size) The ball carrier: cuts, stiff arm, spin and juke looked at again on the new stride; a dive at the goal line.
5. [~] (1.17: four stances, the punch, the arm over; 1.37: four rush moves, the rip off a block, a run defender reaching off his block, a rusher's own stance; left: a pancake, double teams) The line: pass sets, rush moves, run blocks. Today two men lean on each other.
6. [~] (1.37: five kinds of tackle, the hit stick as a motion, the missed tackle, the strip, the break-down before contact; pops left: a fallen man's arms after the whistle, about 1.0 a frame, there before 1.37) Tackles and getting up: wraps, the fall, the rise.
7. [~] (1.18: the swing, the kickoff run-up, the ball waits for the foot, the punt's drop; 1.19: the snap, a holder on field goals, the punter's steps; left: the returner's catch on film) Kicking: the kicker's approach, the holder, the punter's drop and swing, the returner's catch.
8. [ ] (filmed once 2026-11-27, nothing changed; the scene is dimmed under the play sheet, so film it before the sheet opens) Between-play life: huddle, walk, signals, celebrations, officials.
9. [x] (1.15, `PG.r3d.pops`) A pop detector: a test that lists any joint that jumps in one frame, run over full games, so transitions
   between all of the above are found by a tool and not by eye.

Beyond animation (proposed, not asked for yet)
- The look of the players in play. The owner said on 2026-11-22 that the models "feel severely downgraded". The
  model code has not changed since 2026-11-16; the suspect is watchSpeed() in game.js, which turns off close-up
  models, the color pass, sharpness and shadows for good when the frame rate dips (a phone in Low Power Mode is held
  to 30). Not confirmed on his phone. Changed in 1.14 all the same: a step-down lasts for the visit (LOW), a step
  that does not help is undone, and saved settings get the full look back once (SET.q14).
- The ball: its size next to the players, the spiral, the arc.
- The camera: framing by situation.
- Still offered and not built: head-to-head online, cloud saves, team logos, a draft screen and trades.

Character model (added 2026-11-28; the owner: "add those all to the plan and work on each now starting from easiest
to hardest"). Style and sizes stay as they are. Done before this list: jointed hands (1.42); toes, a neck, shoulders
that lift (1.43).
M1. [x] (1.44) Hands in celebrations and cutscenes: fists, open hands and a grip on a ball held up, instead of hanging loose.
M2. [x] (1.44) Fingers on the turf in a three-point stance.
M3. [x] (1.44) The forearm turns with the wrist.
M4. [~] (1.44: done for set poses, the throw and the plant; not for the running stride, where it over-straightened the
   pushing leg and the knee snapped, so there the toe still rides about 0.03 above the turf. Needs the stride's hip height
   worked out again for the lower ankle.) A lifted heel pivots on the ball of the foot.
M5. [x] (1.44) A waist joint: the trunk bends in two places.
Not model work, waiting on the owner's say: a launch that starts from the saved copy after one version check; a
frame-time readout for his phone.

## Log

- 02:45 Session start. State: `ui-refresh` has the UI refresh (fdf47ef), `main` is the live site with the
  older look. Auto-resume job created. Roadmap and harness written.

- 02:54 Sound engine done. Levels checked offline with `PG.audio.measure(name)` (peak / RMS dBFS): whistle -13/-26,
  hit -8/-30, horn -8/-22, fanfare -9/-24, music -4/-22, crowd bed -35 (quiet) to -29 (loud), big cheer -19.
  Nobody has listened to it yet: levels are verified, taste is not.

- 03:07 3D renderer and player models in. 95 draw calls, 131k triangles, 0.9 ms CPU per frame on the dev machine.
  `PG.r3d.debugCam = {pos:[x,h,-y], look:[x,h,-y]}` pins the camera for close-up screenshots; `PG.dbg.render()` forces a frame.
  `H.sim(6,120)`: 4.7 ypc, 59% completions, 2.1% INT, 24 pts/game, no errors.

- 03:16 Kickoffs, replays, video boards, jog-in, loose ball. Regression clean. Note: the pane's `zoom` action can return a
  stale capture; use `screenshot` after `PG.dbg.render()`.

- 03:19 Career depth pass. All five positions: practice, game, grade, headline, ability equip verified by script.

- 03:22 UX pass done: settings and help screens, tips, auto-pause, halftime report.

- 03:32 Round 2 so far: model detail, follow camera, flashes, bullet/lob, hot routes, kneel/spike, Season mode.
  Found and fixed a testing pitfall: `python -m http.server` let the browser reuse stale scripts; use `tools/serve.py`.

- 03:37 Career extras in. `H.careerSeasons(pos,n)` plays whole seasons: all five positions finish a season with no errors,
  a three-season WR run earned six trophies, free agency moves the player and starts the next season.
  League-leader baselines per game at 3-minute quarters: QB 150 yds, RB 60, WR 58, LB 3.4 tackles, CB 0.8 passes defended
  (a scripted bot gets about 143, 67, 60, 2.6 and 0.25, so a real player should be in the race).

- 03:49 Code clean-up. Wrote a small formatter (no formatter was installed and installing one needs the owner's say-so).
  Proof of no behaviour change: identical syntax trees, and `H.fingerprint()` (seeded simulations plus a traced game)
  returns the same string before and after. Data tables moved to `js/data.js`.

### Round 3 (planned at 03:49; the owner's top request is better models and animation, so that goes first)
- [x] Models: body types by position, pant stripes, wristbands, glossy helmets; real body-shaped shadows on the turf
- [x] Reviewed by eye: day, dusk, rain and snow all look right
- [x] Looked at up close: handoff, truck, hit stick, a celebration, the hurdle, an official's touchdown signal.
      Not viewed: the stiff arm and the strip swipe
- [x] Shader pass (GLSL, `js/shaders.js`): turf with blade detail, view-dependent mowing stripes and wet reflections; sky dome with
      sun, stars and clouds; a crowd drawn seat by seat that hops when it cheers; rim light on players; a finishing pass with glow,
      vignette and color (Settings can turn it off)
- [x] Animation: handoff exchange, three touchdown celebrations, officials who jog and signal, reserves that react,
      truck, stiff arm, hurdle, hit stick and strip poses (the run cycle itself is unchanged)
- [x] Weather and time of day: day, dusk, night, rain, snow
- [x] Moves: Power (truck a tackler in front, stiff-arm one beside), Hurdle, Hit (hit stick), Strip; fumbles (lost or recovered);
      rain and snow make catches, fumbles and field goals harder
- [x] Sound round 2: announcer calls through the device's speech synthesizer (Settings and the pause menu can turn it off),
      a stomp-stomp-clap chant, an organ riff the crowd answers, rain and wind beds, a muffled mix while paused
- [x] Presentation: a flyover with a matchup card before kickoff (tap to skip), a drive summary after touchdowns, a box score
      that names a player of the game on every final screen (worth 300 XP when it is your career player)
- [x] README refresh, final regression, morning summary

- 04:01 Round 3, first part, committed in a working but only partly checked state (the usage limit arrived here).
  In: body types by position, pant stripes, wristbands, glossy helmets, body-shaped shadows (four from the light towers at
  night, one from the sun by day; `SHADOW_GEO` keeps them cheap; Settings has a switch), time of day (day, dusk, night) and
  weather (rain, snow) chosen in Exhibition and picked per week in Career and Season, three officials who signal
  touchdowns, first downs and incompletions, reserves that jump when their team scores, more celebrations, a handoff
  pose, the ball on the turf before the snap. 228k triangles, 133 to 157 draw calls.
  Checked: night view by screenshot; day, dusk-rain and night-snow run with no errors; exhibition and career bot games
  finish; `H.fingerprint()` unchanged. NOT yet looked at: screenshots of day, dusk, rain and snow; the celebrations, the
  handoff pose and the officials' signals up close; weather has no effect on play yet. Do that first on resuming.

- 07:19 The owner checked in: "always push to main" and "use more complex languages and change code and anything if needed".
  Merged to `main` and pushed (live). Shader pass added in GLSL (`js/shaders.js`): turf, sky dome, crowd, rim light and a
  finishing pass that renders the scene off screen with 4x anti-aliasing, blooms the brightest pixels and adds a vignette.
  134 draw calls and 229k triangles with everything on. Checked by screenshot in day, night, rain; regression clean
  (`H.fingerprint()` unchanged, `H.sim(6,120)` 4.6 ypc, 63% completions, no errors). Not measured on a phone: if it is slow
  there, Settings has switches for shadows and for the finishing pass, and Sharpness lowers the pixel ratio.

- 07:24 Moves and fumbles. Carry pad: Sprint, Juke, Spin, Power, Hurdle. Defense pad: Sprint, Dive, Switch, Hit, Strip (keys L, H, F, R).
  A tackle knocks the ball loose 1.6% of the time, 10% on a hit stick, 15% on a strip; who recovers depends on who is nearby.
  `H.sim(12,180)`: 4.5 ypc, 57% completions, 1.6% INT, 31 pts/game, no errors. `H.fingerprint()` re-baselined (the fumble roll
  changes the random sequence on purpose). Hurdle pose checked by screenshot; truck, stiff arm, hit and strip checked by
  script only (timers and odds), not yet by eye.

- 07:27 Sound round 2. `PG.audio.spoken` keeps the announcer's last lines, so a scripted game can show what he would say:
  kickoff welcome with the weather, third and fourth downs, touchdowns with the scorer's name, turnovers, sacks, field goals,
  the half and the final score. The test pane has no speech voices, so the calls were checked as text only; nobody has heard
  them. Levels (peak / RMS dBFS): organ -11/-22, stomp -19/-40. The announcer's word choice uses `Math.random`, never the game's
  seeded generator, so `H.fingerprint()` is unchanged.

- 07:30 Presentation. New game state `intro` (3.8 s, tap or Space to skip; skipped in simulations). `G.box` is the box score,
  `playerOfGame()` picks from it; simulated career drives have no players, so only played snaps count. Regression clean:
  `H.fingerprint()` unchanged, exhibition, a season game and all five career positions finish without errors.

- 07:37 Timeouts and flags. `G.runoff` is the time that ran off after the last play; a timeout hands it back. The user gets a
  Time out button for the moment after the whistle and another on the play-call sheet (key T). Scoreboard shows three pips a team.
  Seeded computer games: 3.4 timeouts used a game, a flag on 2% of snaps. `H.sim(16,180)`: 4.5 ypc, 57% completions, 33 pts,
  no errors. `H.fingerprint()` re-baselined (the flag roll changes the random sequence on purpose).

- 07:43 Career opening and coach trust. New career flow: create, combine, draft, hub (or walk on with a team and skip the draft).
  `C.trust` 0 to 100: 60 starts, 35 rotates (about 6 drives in 10), below that backup (about 4 in 10). The engine takes
  `share` and sits the player for whole drives (`simDrives(true)`). Goals and grades scale with the share so a part-timer is
  judged fairly. Checked: a scripted rookie went dash, drills, draft (pick 4, trust 56, rotation) and into the hub; two-game
  bot careers at all five positions and a two-season run finish with no errors; `H.fingerprint()` unchanged.
  Not checked by a person: how the dash feels to tap, and whether trust rises at a fair pace for a real player.

- 07:50 Fumble scramble. Forcing a fumble on 292 computer plays: 53% lost, 46% kept, one returned for a touchdown, none stuck,
  1.4 seconds on average. Natural rate in seeded computer games: 0.36 fumbles a game, 0.14 lost. `H.fingerprint()` re-baselined.
  Noticed while testing: the scripted exhibition user (who only ever calls the first play and kicks on every fourth down) now
  loses by about 27 points a game; with fumbles switched off it is the same, so it is not the scramble. Computer against
  computer is steady at about 32 points a game combined. A smarter test bot is needed before reading anything into that.

- 07:52 Audibles. `setupPlay(true)` re-aligns for the same snap; `G.flip` mirrors formation, run path and the two sided routes.
  Checked by script (a toss sweep's path flips from left to right, two audibles in a row, the drive still counts one play,
  the snap works afterwards, the defense steps from Cover 2 to Cover 3) and by a screenshot of the three-button pad.
  `H.fingerprint()` unchanged.

- 07:56 Two-point tries and onside kicks. `G.pat` holds a pending choice, `G.try2` marks the try play (no clock, no flags, no kicks
  on the call sheet), `finishTry` scores it. Scripted: touchdown, choice sheet, try from the 2, "Two points!", 8-0, kickoff;
  and an onside kick when down 12 with 25 seconds left. Three 16-game simulations: 32 to 34 points a game (one sample of 40),
  no errors. The computer tries an onside kick in about two games out of three: its trailing teams score late often, and
  after such a score an onside kick is the right call. The window is the last 27% of the fourth quarter.
  `H.fingerprint()` unchanged.

- 07:59 Run cycle and tackles. The renderer now keeps its own stride phase per figure (`f.ph`), advanced by ground covered over
  a step length of 0.8 to 2.5 yards. Checked by two close-up screenshots (a back at full stride, a tackler lying across the
  carrier). Motion itself cannot be judged from stills. In `H.fingerprint()` only the position trace changed (downed players
  now slide a little after the whistle); scores, stats and step counts are identical. Re-baselined.

- 08:01 Coach and rival. `coachSays()` builds the note; `C.rival` is the man to beat. A scripted RB season ended ahead of the
  rival (657 yards to 604) and earned the trophy; the hub shows the coach's card. Word choices use `Math.random`, so
  `H.fingerprint()` is unchanged.

- 08:03 Season roster. `startGame({ros0})` plays with a saved roster; `onEnd` now carries the box score. Two bot games: the
  Roster tab shows leaders (rushing 334 yards, 8 tackles) and lines per player. `mkRoster` re-rolls duplicate numbers, which
  changes the seeded sequence, so `H.fingerprint()` was re-baselined. `H.sim(12,180)`: 32 points a game, no errors.

- 08:07 More flags. 20 seeded computer games: 11 holding, 7 false starts, 8 offsides, 1.3 flags a game; none with the switch off.
  Pass interference never came up by itself in computer games: their quarterbacks only throw to open receivers, so a catchable
  ball almost never falls incomplete with a defender close (measured: 0 of 52 incompletions). It needs a defender within
  2.2 yards, so it will mostly follow a user's throw into coverage. Its code path was exercised by forcing it for six games
  (2.8 a game, every one a first down at the spot, no errors), then the real numbers were restored.
  Also learned from that measurement: most computer incompletions are inaccurate throws to wide-open backs behind the line.
  `H.fingerprint()` re-baselined.

- 08:10 Menu shots and portraits. `PG.r3d.portrait(team, home, number)` renders one figure in its own small scene to an off-screen
  target and returns a PNG data URL (cached per team, kit and number). Checked by screenshot on the Exhibition screen (home and
  away kits) and the Career card. With 3D switched off the portraits are simply absent. The four menu shots were not
  watched in motion. `H.fingerprint()` unchanged.

- 08:14 Career difficulty, measured with the bot (which plays your player the way the computer would; a scripted QB also throws
  worse than a person). 21 games per position on teams rated 85, 82 and 80.
  Before: average game grade in points was QB 4.9, RB 6.3, WR 6.2, LB 3.1, CB 3.1 against a neutral point of 4.5 for coach
  trust, so backs and receivers became starters just by showing up and defenders sank to the bench (trust 5) while winning.
  A running back's team won 5 of 21 because the coach called runs 60% of the time.
  Changes: harder goals and a lower stat scale for RB and WR, a higher stat scale for LB and CB, a neutral point per position
  (`NEUTRAL`), run calls for a back cut to 50%, and a difficulty choice in the Career hub (All-Pro pays 20% more XP).
  After: grades RB 5.4, WR 5.1, LB 2.8 to 3.6, CB 3.2 to 4.1; trust ends both above and below its start at every position;
  wins RB 8/21, WR 13/21, LB 10/21, CB 6/21. Samples are small and noisy. `H.fingerprint()` unchanged.

- 08:16 Name plates (a quad above the number, text squeezed to fit) checked by a close-up of the quarterback. Vibration uses
  `navigator.vibrate`, which iPhones do not offer to web pages and which no test here can feel; it waits for the first tap.

- 08:18 Play of the game. `G.potd` holds the frames plus copies of the 22 players and the play state; `watchPotd(done)` replays
  it and hands the final screen back. Scripted: a forced 51-yard run became the play of the game, the button showed it from the
  low camera, and both the natural end and a tap to skip returned to the final sheet. `H.fingerprint()` unchanged.

- 08:23 Playbook and run game. Measuring yards per play by play name (16 seeded computer games) showed what the overall 4.5 yards
  a carry had been hiding: Toss Sweep 12.1, Inside Zone 2.4, Off Tackle 1.6, QB Draw 1.6, and the new Counter at -1.6.
  Changes: the toss is pitched at once so the defense reacts sooner; each run play has a `push` (how hard the line drives its
  men back); Off Tackle and Counter aim at the B gap; a sneak is hard to stop for its first step. After, on three seeds:
  overall 3.9 to 4.5; Inside Zone 3.8 to 4.5, Off Tackle 3.2 to 5.3, Counter 3.0 to 4.3, QB Draw 2.4 to 2.9, HB Draw 2.2 to 6.9,
  Toss Sweep 5.4 to 7.0, QB Sneak 0.5 to 1.6 on short yardage. Points 29 to 36 a game. A longer hold on run blocks was tried
  and rejected (it sent HB Draw to 16.8). All four new plays ran in a scripted user game. `H.fingerprint()` re-baselined.
  The same measurement for passes: Smash 12.6 and Stick 11.5 yards a play are the strongest; not changed.

- 08:26 Punt returns. A punt with a returner (`ps.ret`) becomes a 'ko' play at the catch (`ps.punt`). 24 scripted punts each way:
  the computer returning averages 9.7 yards, the user's returner (run by the computer in the test) 13.4; no touchdowns in the
  sample, though one turned up in an earlier single try. Career games, practice and simulations keep the simulated return.
  `H.fingerprint()` unchanged.

- 08:27 Camera choice (`SET.camv` scales the gameplay camera's height and distance by 0.8 or 1.25), left-handed layout (a `lefty`
  class on the app) and the hall-of-fame card. One screenshot with both settings on shows the button bottom left and the
  closer view; a two-season bot career scores 8, "A short stay in the league". `H.fingerprint()` unchanged.

- 08:44 Training camp (`js/camp.js`). The engine side is small: a drill can now be scripted (`PG.startGame({ drill, side,
  script, dcall })`), each rep is logged in `G.drill.reps`, and `ps.userTkl` records whether the player you steer made the
  tackle (2) or was within 2.6 yards of it (1). Control tips always show in a guided drill and do not use up the two showings
  a real game gets. The star marks came from test players (`H.camp(id, n)`, a bot that throws to the most open man, runs
  upfield around the nearest defender and jukes, or chases the ball and dives):
  passing, completions out of 5: the computer's own quarterback 3.1 (1 to 5, 16 drills), marks 2 / 3 / 4;
  running, yards on 5 carries: nobody touching the screen (the computer runs for you) median 31 to 35, the bot median 90,
  marks 20 / 45 / 75; tackling, tackles you are in on out of 5: the bot 3.0 (2 to 4), nobody steering 0.8, marks 2 / 3 / 4.
  The first version of the running drill used Cover 3 every rep and gave up 10.5 yards a carry, so it now faces the computer's
  normal mix of calls. No person has played the drills yet, so the marks may be off for real hands.
  Also fixed on the way: the rep counter read 6/5 on a drill's final screen, the stadium clock ran during practice, and the
  tip box ran under the receiver buttons. Regression: `H.fingerprint()` unchanged; sims, exhibition, career (QB, LB, WR, with
  practice) and a season game finish with no errors.

- 09:00 Models. `PG.r3d.info` now reports `nearModel` and `camDist`. The inside-out bug: three.js faces a lathe outward only
  when its profile climbs, and the limb profiles ran top-down, so the signed volume of the upper arm, sleeve, forearm,
  thigh, pants stripe and shin came out negative (measured in the page). You were looking at the far wall of each limb.
  `lathe()` now turns such a profile round. Before and after close-ups: the pants stripes, never visible before, appear.
  Near model: 45 figures at about 10,500 triangles each against 3,900 (478k triangles in a close-up, 194k in play; the
  swap happens under 20 yards from camera to subject and back above 24). Measured over a scripted game: play, pre-snap and
  dead-ball views sit at 25 to 55 yards (far model in every sample), replays at 14 (near model in every sample),
  celebrations 8 to 38. Frame rate with the near model was not measured: the test pane was hidden, which throttles it.
  Seams fixed after looking at close-ups: the name plate sank into the pads (a flat chord across a curved surface; it now
  has three rows), ankles poked through the shoes of thick-legged players (shoes now scale with the leg), and the pants
  grazed the jersey hem and the socks (the hem flares, the sock steps in under the knee).
  Also: leaving a game in the middle of a replay left the replay badge on the menu. `H.fingerprint()` unchanged.

- 09:02 Career history. `closeSeason` adds one row to `C.hist`. Two scripted quarterback seasons and one running-back season
  produced the right rows on both screens; `H.fingerprint()` unchanged.

- 09:07 Punt returns, second pass. A returnable punt now hangs one second longer (`HANG`; simulated punts are untouched, so
  `H.fingerprint()` is unchanged), every third coverage man holds up five yards short as a second wave, and the punter trails
  as the last man. Before, the nearest coverage man was 14 to 19 yards away at the catch and nobody had a reason to fair
  catch. After (scripted, 50 punts by the user's team and 40 by the computer): the computer fair-catches 34%, returns
  average 5.1 and 5.4 yards, 3 touchdowns in 90 (5 in 66 before the second wave). Muff chance is 1.5%, 5% with a tackler
  within 2.5 yards, 1% on a fair catch, times the weather; forced in a test, both a recovery by the receiving team
  ("muffed, recovered") and by the kicking team ("Muffed punt!", a turnover) score correctly. The fair-catch wave was
  checked in a close-up. Not tried by hand: whether the button is easy to find in the second or so you have.

- 09:09 Milestones. `endGame` reports every finished game that is not a drill or a computer-only run. A rigged All-Pro win in
  the rain (38-7 with the stat totals set by hand) earned seven at once and the banner listed them; the seeded
  `H.fingerprint()` run counts no games and is unchanged. Title and camp milestones are reported by their own screens and
  were not triggered in a test.

- 09:14 Catch and get-up poses (render only; `H.fingerprint()` unchanged). The session's usage limit was reached here: the
  next three Round 7 items are untouched.

- 12:16 Chain crew. Three more figures (`CREW`), so 48 instances per body part; a night frame is 255k triangles. Checked from
  a sideline camera: on 2nd and 9 the back stick and the "2" box stand at the line of scrimmage and the front stick at the
  line to gain. The standard gameplay camera rarely shows that sideline, so this is mostly for replays and wide plays.
  `H.fingerprint()` unchanged; exhibition, career and camp bots clean. The scheduled autopilot ended at noon (job cancelled
  at 12:12); work after that was at the owner's request.

- 12:18 Bracket and awards. `league.js` records `po.games` ({s1, s2, f} as [team, team, winner]) with the same simulated
  games in the same order as before, so seeded results should not move (`H.fingerprint()` unchanged; scripted careers are
  not a check of this, because the test player's throw timing is not seeded). Checked two scripted seasons: one with the score rigged to win it all (the
  bracket filled in after each round, the title milestone fired) and one played straight that missed the playoffs (the
  whole bracket appears at once). A season saved before today has no bracket until its next playoffs.

- 12:21 Contracts. `C.deal = { years, left, pay }`, `C.cash` for the total. Offers are a pure function of your overall, last
  season's average grade and each team's rating (no dice, so `H.fingerprint()` is unchanged). Scripted: a drafted receiver
  (pick 3: two seasons at $4.2M), a walk-on quarterback through three seasons (re-signed after the first, total $5.8M, then
  signed with another team from the offers screen), and a save with the contract fields deleted (treated as one year left).
  Free agency used to be open every offseason; now it opens only when the deal is up. Round 7 is complete.

- 13:24 Positions and throw power. `throwTo(r, pt, power)` takes 0 to 1 (the computer's quarterbacks throw at a half, as
  before, so `H.fingerprint()` is unchanged). The bar fills in 0.55 s of game time; a hold a second past full throws anyway.
  Scripted checks: a two-step tap on the pad gave "Lob 7" (0.97 s in the air over 19 yards), a full bar from an on-field
  letter gave a bullet (0.77 s), moving to another letter mid-hold moved the charge, and a sack mid-hold cancels it. The
  test player now holds its key for 0.3 s; the first version of that deadlocked a quarterback career (a stale charge
  after a sack stopped it snapping), which is why `finish()` clears the charge.

- 13:42 Audio, second version. Nobody at this end can hear, so it was checked by measurement: `PG.audio.report()` renders
  every sound through the whole mix off line and gives peak, loudness, the loudness and peak with everything under
  250 Hz removed (about what a phone speaker plays) and the share of energy in six bands; `PG.audio.meter` reads the live
  output. Before: crowd bed -35 dB RMS, tick -26 dB peak, catch -17, throw -20, whistle -13. After (dB, peak / RMS):
  crowd quiet -8 / -22, tense -4 / -17, cheering -3 / -14; music -3 / -17; whistle -8, hit -8 (phone peak -9, it was
  nearly all under 200 Hz at first), kick -8 (phone -12), catch -11, horn -5, fanfare -4, tick -20. Nothing reaches
  full scale: the limiter holds sustained sound near -4.5 dB. The loops have no click at the seam (the jump there is no
  bigger than between any two samples) and hold their level round the loop to within about 2 dB after the roar's
  voices were spread over its first two seconds. A live run in the pane with a real click (music, crowd at three
  moods, cheer, ooh, groan, chant, claps, whistle, hit, roll, touchdown, rain and thunder, pause muffle) matched
  the off-line levels and raised no errors. What measurement cannot say: whether the voices sound like people or
  like a choir of synthesizers, and whether the theme is any good. `H.fingerprint()` unchanged.

- 13:47 Camera zoom. `SET.zoom` (1 is standard, bigger is closer) scales the gameplay camera's height and distance and the
  2D view's focal length; the old `camv` choice is carried over. Looked at 60%, 100% and 180%. At 60% with the ball
  on your own 2 the camera had backed out behind the end-zone video board, whose black back filled half the screen: the
  camera now stops 44 yards behind the goal line and climbs instead, the near board is hidden while the camera is behind
  it, and the near goal post is hidden during play when the camera is behind it (its uprights used to stand in front
  of your quarterback on your own goal line at any zoom). `H.fingerprint()` unchanged.

- 13:50 Suggested plays. `suggestOff()` and `suggestDef()` are plain rules with no dice. Seen in a scripted game: 1st and 10
  Off Tackle, 2nd and 9 Stick, 3rd and 5 Slants, 3rd and 15 Dagger, 3rd and 2 Inside Zone, 4th and 1 QB Sneak; on defense
  Cover 2, Cover 3 on 2nd and long, Cover 4 on 3rd and 7. The test player now takes the suggestion, and its exhibition
  scores went from losing by about twenty to 7-0, 7-14, 6-7 and 3-14. `H.fingerprint()` unchanged.

- 14:04 Play tag and run-pass options. `playKind(op)` names the play; `ps.rpo` marks an option. Balance, by scripted
  players over three games each (yards a play): Inside Zone 3.6; RPO handed off every time 2.2 (it was -0.1 with a
  one-second mesh four yards deep, so the mesh is 0.7 s and nearer the line); RPO thrown every time 16.0 with 71%
  complete and 7% turned over (it was 21.3 and 90% before the lane rule); ordinary Slants thrown by the same player
  13.7, 74% and 6%. So an option thrown blind is about an ordinary pass, and the hand-off is the safe floor. The test
  player's own "read" did not match the engine's lane check, so a well-read option is not measured.
  `H.fingerprint()` unchanged: the computer never calls an option, and the only dice are rolled when one is called.

- 14:09 Football sounds. Measured the same way (dB peak, and the peak a phone speaker would reach): cadence -6, "Hut!"
  about -8, line crash -4 (it plays on every snap, so it was pulled down from six hits to five quieter ones), audible -8,
  cannon -4 (phone -14), band pieces -3 to -4 with the snares brought up and the bass drums down after the first
  render came out 91% below 200 Hz. A live run played every one of them without an error; with the horn, the fanfare,
  the cannon and a full cheer at once the output peaked at -3 dB. The band rests at least 16 seconds between pieces.

- 14:42 Bug test and interface pass. Looked up the numbers first: Apple's guidelines ask for 44 by 44 point touch
  areas, Material for 48 dp, WCAG 2.2 sets a 24 pixel floor (AA) and 44 as the enhanced level; text contrast 4.5 to 1
  (3 to 1 for large type); safe-area insets need `viewport-fit=cover` (already set). `tools/audit.js` measures all of
  that on the live page. Found by it, on a 320x568 phone: the play tag and the coaching card ran under the thumb
  buttons; "Punt return" was cut off; the kick caption was white on snow (1.1 to 1); the tagline and the how-to-play
  text sat over the moon at 1.6 to 2.9 to 1; locked trophies were at 2.1 to 1; nine kinds of control were under 44
  pixels (the trade link was 17 high); eleven labels were under 10 pixels. Found by hand while testing: Settings and the
  Career and Season hubs jumped back to the top on every tap (measured: scroll 465 to 0; now 190 to 190), and How to
  play still said "tap a letter for a bullet pass", which the power bar replaced. `H.fingerprint()` unchanged;
  exhibition, quarterback and receiver careers, a full receiver season and all three drills ran clean; no console
  errors. One trap for later runs: the seeded run used to read the weather from Settings, so a test that leaves snow
  switched on made it look like a regression. It pins the weather itself now.

- 15:12 Stadium sound (automatic run 1). `paVoice()` speaks any text down the speakers' route: the spelling becomes
  vowels and consonants through one formant mouth, with the echo and reverb the horn already had. A referee's call
  measures -6.6 dB peak and -23.5 RMS, 61% of it between 500 Hz and 1 kHz, so it sits under the commentator; his
  microphone click is -11.6. New crowd stems: `boo` (-3.4 peak, -15.5 RMS, 81% between 200 and 500 Hz, which is where
  a "booo" lives) and `firstdown` (-3.3, -16.5). `crowd.rise()` holds about -14.6 dB RMS against -17 for a tense crowd
  and -13.8 for a full cheer, and `settle()` drops it at the snap. `crowd.swell()` is the kickoff "ohhh" played at the
  speed that makes it top out as a long pass comes down. The halftime piece is 16.5 seconds, -2.8 peak, -18.8 RMS; its
  first render had 38% of its energy under 200 Hz, so the tubas went up an octave and the bass drum down (28%).
  In ten scripted games the game asked for the halftime show 10 times, the third-down noise 22, the deep-ball swell 5,
  and referee's calls for a false start, an offside and a hold. A 15-second live run at low volume played every one
  with no error. `H.fingerprint()` unchanged (every hook is outside simulations and rolls no dice); exhibition, both
  careers and the three drills clean; the interface audit empty at 320x568 and 390x844.
  Not built: the crowd counting down the play clock. The computer snaps about two seconds after it lines up, so there
  is nothing to count; the third-down noise does that job. Hits already grew with closing speed (`pw` in the tackle).
  `PG.audio.asked` lists what the game has asked the stadium for, so a test can check the hooks without sound.

- 15:46 Motion (automatic run 2). Measured the old run first, with the formulas copied into a script: the foot was within
  2 cm of its lowest point for 5 to 11% of the stride, was moving backward over the turf at 1.5 to 7 yards a second
  while it was there, and sank 2.6 to 6.7 cm into the field. The rig now has ankle joints (two more pose values) and
  the legs of anyone on the move are solved, two bones in the plane the leg swings in, to put each foot where the
  stride says: planted for 66% of the cycle at a walk down to 30% flat out, then swung through on an arc.
  `PG.r3d.gait(speed)` runs the real figure code and measures it. From 1 to 9.5 yards a second the planted toe now
  slides 0.9 to 1.5 cm at most (0.2 cm backpedalling), sinks 0 to 0.2 cm, lifts 21 to 63 cm, and the knee over the
  planted foot bends 33 to 51 degrees. `PG.r3d.strip(speed)` draws one stride as a row of side views; looked at for
  2.2, 5 and 9.5 yards a second and a backpedal. Set stances are stood on the turf by `plant()`: soles flat, hips
  moved until the lower foot rests on the ground (the shoe used to be one piece with the shin, so a crouch buried the
  toes 10 to 16 cm). The quarterback winds up as the power bar fills, faces the man he is throwing to, skips the
  cocking part of the throw if he is wound up already, and finishes low and across for a bullet, high for a lob.
  Drawing only: `H.fingerprint()` unchanged; exhibition, both careers and the drills clean; audit empty at both
  phone sizes; no console errors. Not solved: a sideways shuffle. The legs only swing forward and back, so a defender
  sliding across still steps in place while he moves (measured: 120 cm of slide a step).

- 17:20 Motion, the sideways half (automatic run 3; the 16:02 run stopped at the owner's usage limit before any change).
  The hips now open sideways and the ankle turns on all three axes, so the leg solve reaches a foot placed anywhere
  on the turf and the shoe still lies flat pointing where he faces. The stride takes the direction of travel in the
  figure's own frame: forward, backward, sideways or between. A shuffle takes short quick steps (0.5 yard plus 0.06
  per yard a second), keeps the feet 0.22 of a leg wider than the hips so they never cross, and rides 7% lower.
  `PG.r3d.gait(3, { how: 'side' })` went from 120 cm of slide a step to 1.7 at most (0.9 on average); a diagonal is
  0.9, a backward diagonal 2.2; forward and backward are unchanged (1 to 1.5, 0.2). The first version left 3.3 cm,
  because the ankle only undid the leg's pitch and roll and the shoe swung a little about the ankle: the exact
  inverse of hip, hip and knee fixed that. A covering defender no longer shuffles at a sprint: above 4.6 yards a
  second across the field (6.4 straight back) he turns and runs, chest and helmet turned back to the quarterback
  (looked at in a close-up: a safety at 8.6 yards a second). The officials and the chain crew are on the same stride
  (1.0 and 1.4 cm) through `stridePhase()`, `strideLegs()` and `easePose()`, which all three kinds of figure share.
  Drawing only: `H.fingerprint()` unchanged; exhibition, both careers and the drills clean; audit empty at both phone
  sizes; no console errors.

- 17:44 Two-player tackles (automatic run 4). Measured first, with a staged tackle (`PG.r3d.tackle(angle)`: a runner
  at six yards a second met from the front, the side or behind, then moved exactly as the engine moves the pair).
  As it was: the tackler's hands ended 23 to 28 cm from the runner, his trunk 19 to 35 cm inside the runner's body,
  and parts of both men up to 46 cm under the turf; the two fell side by side like dominoes. Now the tackler bends to
  the hit inside a tenth of a second with his shoulder at the runner's hip, his arms are solved (`armIK()`, the leg
  solve turned round for an elbow) to a hand on each side of the runner's hips, he is drawn at 0.96 yard from the
  runner so the shoulder really is there, and he rides him down to lie across his legs with his head turned aside
  (the head has its own turn now). `settle()` tries each fallen pose on the figure before it is used: hips up until
  nothing is under the grass and the tackler's trunk is on the runner and not in him, hands pushed out to the
  runner's surface, feet let down to the turf. Measured at six approach angles once they are down: hands 8 to 9 cm
  from the runner's surface (the hand's own radius, so touching), trunk inside the runner 0, under the turf 0 for
  both. The runner keeps the ball tucked on his back or side and holds it out in front when he lands on his face.
  `PG.r3d.tackleStrip(angle)` draws the fall as a row of frames; looked at for the three directions, and one real
  tackle in a game from above.
  A correction to the 15:46 entry: the quarterback's wind-up was not reaching the game. The power-bar value was
  passed to the renderer but not on to the pose code, and the still I took showed his ordinary pocket pose, which I
  misread. It is passed through now and checked by reading the pose the game draws (`PG.r3d.poseOf(i)`): right
  shoulder 0.80 in the pocket, 3.05 with the bar at 87%, 3.33 at the release, 1.25 late in the follow-through.
  Drawing only: `H.fingerprint()` unchanged; exhibition, both careers and the drills clean; audit empty at both phone
  sizes; no console errors.

- 17:51 The owner's first verdict by ear: the spoken commentary sounds "too ai" and should be "like the nfl
  commentators". Nothing changed in the game for it yet. Looked at what could record real-sounding lines: the voice
  service connected to this session (Eleven v4 and others; a two-voice sample of 230 characters priced at 1.15
  credits, one short line at 0.5; the account holds 5 credits), and this Mac (M1, Python 3.14, no speech model, no
  ffmpeg; only compact system voices installed). Asked the owner which way to go; see "Next ideas".

- 18:32 The booth (Round 10). The owner chose the free model on his Mac. Downloaded, with that say-so and nothing
  else: `kokoro-v1.0.onnx` (326 MB) and `voices-v1.0.bin` (28 MB) from the kokoro-onnx project's GitHub release
  "model-files-v1.0", and the `kokoro-onnx` 0.6.1 package with its dependencies from PyPI into a Python 3.12
  environment (155 MB); all of it in `.voice/`, outside the repository. Auditioned twelve of the model's male voices
  on one line and measured pitch and range: play-by-play is `am_fenrir` (the second-widest range of the twelve, at a middle pitch:
  4.8 semitones between the 10th and 90th percentile) at 1.05 speed; the analyst is a deeper blend, 65% `am_michael`
  and 35% `am_onyx`, at 0.98, so the two cannot be mistaken for each other (median pitch 155 Hz against 110).
  `tools/voice.py`: records each line, trims it, lifts the worked-up calls (up to 7% faster and higher, 3.5 dB more
  top, 3 dB louder), cuts rumble, compresses, sets loudness (calm lines -20 dB RMS while speaking, the biggest calls
  -17.8), holds peaks under -2 dB, and encodes 40 kbit/s AAC. One- and two-word shouts are spoken at 0.78 speed
  first: "Touchdown!" came out at 0.59 s, a real call holds the word. Each clip is checked by counting the syllable
  peaks in its sound against the syllables in its words: none came out short (the worst is 4 heard of 6, two vowels
  running together). The .m4a files carried 3.4 kB of padding and tags each, a third of a short clip, so the tool
  strips them and moves the sound pointers: the pack went from 3.2 MB to 2.4 MB. 273 clips, 6.5 minutes of speech.
  In the game (`js/audio.js`): the pack is fetched after the first tap, kept compressed, and a clip is decoded when
  wanted (the last 36 stay decoded; all of them decoded at once would be about 120 MB). The booth has its own route:
  dry, a little presence, its own compressor. Priorities: colour is dropped when anyone is talking, a call waits its
  turn and is dropped when its moment has passed, a big call cuts in with a 25 ms fade. Measured through the whole
  mix: a play-by-play line peaks at -3 dB and sits at -16 to -17.8 dB RMS, the analyst (trimmed to 0.84, his rumble
  cut at 115 Hz and his top lifted 3 dB after he measured 50% of his energy under 200 Hz) at -14 to -15; a full roar
  is -13.7 and is dipped 7.5 dB under them, so they sit 5 dB over a roar and 8 over an ordinary crowd. Raising the
  booth further only pushed it into the limiter, so the dip does the work.
  In the game (`js/game.js`): the editorial side, on the game's own clock so tests can count it. Three scripted
  exhibition games asked for 171 lines (57 a game, 29 of them the analyst's), every one of which exists; the drills
  asked for none. In real time with the speakers muted (`PG.audio.deaf`), a game's opening ran: welcome (the matchup
  card now stays up until he has finished it), "The Aviators are in town.", "And the Outlaws are ready to defend
  their home field.", the analyst, then the return; a touchdown ran call, analyst, missed extra point, "And they take
  the lead.", analyst, in that order over nine seconds; an interception cut in over the analyst; a line asked for
  behind a five-second line with 1.5 s to live was not said. Peaks stayed at -2.8 dB over a minute of play.
  The referee now waits 0.9 s before his call so the booth's "Flag down." is not under it. The one-file build
  carries the pack as base64 (3.8 MB in all) and plays it. Commentary only, and none of it touches the game's
  generator: `H.fingerprint()` unchanged; exhibition, both careers and the drills clean; audit empty at 320x568 and
  390x844 (the switch is now labelled "Commentary"); no console errors. Nobody has heard any of it in the game.

- 19:00 Eyes, hands and standing room (automatic run 5). The first two ideas wait on the owner (his verdict on the
  booth; my question about the referee's voice), and the stadium-sound idea is mostly that same voice, so this run
  took the motion idea.
  Eyes: `watching()` gives each man a spot to look at and the pose code turns the helmet to it, eased over about a
  tenth of a second, up to 69 degrees at the neck with the shoulders coming round up to 23 more, and tips it up to
  31 degrees at a ball in the air. Measured on a defender running at five yards a second (`PG.r3d.eyes()`): the helmet
  is 0 to 4 degrees off the ball carrier out to 90 degrees from his line, 34 short at 120 (as far as he can turn),
  and not turned for a man behind him. In two drawn games the helmet was turned more than 11 degrees in 38% of
  player-frames during live play. The bench turns its helmets to the ball.
  Blocks: the engine holds a locked-up pair 0.79 yards apart (median over 2,063 samples), and at the size the
  figures are drawn that is chest inside chest. Each man is now drawn back from the other, about a quarter of a yard
  for linemen, both hands are solved onto the other man's trunk on the side facing him, and both lean the same way
  so the helmets pass. `PG.r3d.block(0.8)`: blocker's hands 5 and 7 cm from the chest surface, the defender's 5 and
  9 from the pads, elbows bent 72 to 113 degrees, chests 11 cm apart, helmets 12 cm apart (before: chests
  overlapping, arms through the other man). Looked at as a strip from four sides and in a real pass play from
  beside and behind the line.
  Standing room: a man still on his feet beside a tackle is moved clear of the lines of the two men on the ground
  (pelvis to helmet, pelvis to feet), by at most 0.8 yards, and the move is fed to his stride so he steps there.
  `PG.r3d.besideSweep()`, 156 stagings (a tackler from four sides, another man from thirteen angles at three
  distances), 0.9 s after the hit: at worst 14 cm inside the runner and 26 inside the tackler where the limit binds,
  0 to 7 cm in the stagings looked at one by one; before, up to 43 cm inside the tackler's trunk alone, his helmet
  not counted. A man standing still now stands on the turf (he was a centimetre in it).
  Tried and taken out: a second defender bending in to put his hands on the runner. Every angle put him in the first
  tackler; "Next ideas" says what a pile needs instead.
  A mistake caught late: cutting that code out also cut the pre-snap stance helper, and every staged hook still
  passed, because none of them reaches a stance. A whole game played with drawing on threw at once. Restored it,
  checked that every name the three edited files declared before is still declared, and added the drawn game to
  "How to test". Then: two drawn games, 9,319 frames, no errors and no number that is not finite; the gait and
  tackle hooks unchanged (slide 1.0 cm at eight yards a second, tackle hands 9 cm, nothing under the turf).
  Drawing only: `H.fingerprint()` unchanged; `H.sim` in range; exhibition, both careers and the drills clean; audit
  empty at 320x568 and 390x844. The console showed "The AudioContext encountered an error from the audio device"
  three times during long test loops in the hidden pane, which freezes the page between tool calls; no game code
  was in the trace, and it did not happen in the timed runs. Worth a look if a player ever reports sound stopping.

- 19:13 Field sound (automatic run 6). A field goal whose accuracy lands within 0.03 of the line between good and no
  good (about one kick in fifteen near it) is flown at the upright and leaves it inward or back out. Whether it is
  good was already decided and the flight time is unchanged, so play is untouched. Forced four kicks in a game (good
  and missed, at each post): each met its post exactly (23.57 and 29.77 across the field, the posts' own positions)
  above the crossbar, scored or not as decided, put "off the upright" in the banner, and asked for the clang. Levels
  through the whole mix (peak / RMS / the part a phone plays): clang -4.1 / -22.4 / -22.4 (first version -30 on a
  phone, 88% of it under 200 Hz; raised to a 340 Hz tube); the defense's calls peak -11.7 and the whoop -11, level
  with the quarterback's cadence at -10.1 (first version 6 dB under it); a hard bounce -13.3. 59 of these were asked
  for over the scripted games. Drawing and sound only: `H.fingerprint()` unchanged, `H.sim` in range, exhibition,
  both careers, the drills and a drawn game (3,412 frames) clean, audit empty at 320x568 and 390x844, no console
  errors.

- 19:35 Round 11, from the owner's message at 19:15.
  The bug: he threw for what should have been a touchdown and got a first down. In each step the game checks the
  tacklers before it checks the goal line, so a receiver who caught the ball in the end zone with a defender on him,
  or a runner hit as he crossed, was ruled down at his spot, which `setBall` clamps to the one-yard line, and the
  chains moved: "First down" on the one. `finish()` now rules a carrier down in the end zone he attacks a
  touchdown. Staged six times (a receiver half a yard into the end zone, a defender on him): six touchdowns, five
  of which were tackles before. In simulated play it happens about once every seven games (3 in 20). It changes
  play, but the seeded fingerprint game never reaches it, so `H.fingerprint()` is unchanged; `H.sim` in range.
  Voices: measured the pitch movement of twelve candidates on excited and on analyst lines. Play-by-play is now 70%
  `am_fenrir` and 30% `am_eric` (12.4 semitones of movement, was 10.2); the analyst 70% `am_echo` and 30% `am_onyx`
  (10.5, was 7.8, still the deep voice at about 100 Hz). New: the referee (`am_adam`, the most even delivery, 0.94
  speed) and the stadium announcer (`am_puck`, the most theatrical, 0.86). 346 clips (was 273), 3.0 MB, none
  flagged by the syllable check. The referee's call is three recorded sentences, chosen by the game ("False start,
  offense." / "Five yard penalty." / "Repeat third down."); the announcer's "And that is another... Outlaws..." for
  each team, with the crowd's "FIRST DOWN!" after it. Both go down the stadium-speaker route after the microphone
  click, at -19 to -20 dB RMS (the synthesized voice was -23.5). The pack now loads whenever sound is on, not only
  with the commentary, since the referee and the announcer are part of the stadium.
  Drives: each drive keeps its quarter and clock at its first snap; every score goes into a log with the drive
  (plays, yards to the goal line or the kick's spot, game time). The booth follows a scoring drive with its length,
  "a long, patient march" (ten plays or four minutes) or "quick strike" (three plays or fewer), and the analyst
  on why. A toast shows the drive a moment after the score. Halftime and every final screen (exhibition, season,
  career) list the scores with their drives, and each team's passing, rushing and receiving leaders from the box
  score. Looked at on a 390x844 screen.
  Checked: every one of 450 lines asked for in three exhibitions and two careers exists; `H.fingerprint()`
  unchanged; exhibition, both careers, a career season, the drills and a drawn game clean; audit empty at 320x568
  and 390x844. The console again showed "The AudioContext encountered an error from the audio device" during long
  frozen loops in the hidden pane; the context was still running afterwards.

- 19:39 The booth knows who has the ball (automatic run 7). 19 new clips (365 in all, 3.1 MB), recorded with the
  same voices, none flagged: three quarterback-run calls, three tight-end catches, three to a running back, two
  analyst lines, and the stadium announcer's welcome for each team (-18.2 dB RMS through the speakers' route, like
  the referee). Three exhibitions and five career games asked for 495 lines, every one recorded; quarterback runs
  and catches by the backs were called, a tight-end catch never came up (the test player rarely throws to him).
  The welcome plays as the intro hands over to the opening kick, and the intro card waits for the booth's welcome
  as before (7 s in all). Commentary only: `H.fingerprint()` unchanged; exhibition, both careers, the drills and a
  drawn game clean; audit empty at 320x568 and 390x844.

- 19:48 Round 12, from the owner's message at 19:42.
  Two-minute warning (`twoMinute()` and `warnCall()` in `js/game.js`). It changes play, so it was checked: in two
  scripted exhibitions with three-minute quarters the clock stopped at 2:00.00 in the second and fourth quarters
  three times and at 1:59.96 once (the clock crossed 2:00 during a live play, which is how the rule works), with
  no time left to give back for a timeout. The seeded fingerprint game uses two-minute quarters, so
  `H.fingerprint()` is unchanged; `H.sim(10, 180)` with three-minute quarters stayed in range (3.8 yards a carry,
  58% completions, 32 points a game).
  Awards night (`awardsNight()` and `showAwards()` in `js/career.js`): MVP, Offensive Player of the Year, Rookie of
  the Year (first season only), All-League at your position, and your position's statistical title from the
  leaders table. You win on your average game grade (MVP 8.2, or 7.5 with a playoff team; OPOY 7.0; All-League 6.5,
  as before; Rookie 5.6); otherwise a player from around the league wins, and the nominees are named. Their names
  come from a hash of the season, not the game's generator. The ceremony opens after the season's last game and can
  be seen again from the hub. Won awards count as honors in the hall-of-fame case, as All-League and MVP did.
  Hall of fame (`retireToHall()` and `showHall()`): a "Retire" button beside the erase puts the career to a vote
  (`fameCase()`, 70 to get in) and keeps it in `localStorage['pg.hof']`; the Hall of fame opens from the main menu.
  The test harness erases careers with the erase button, so test careers never reach the hall.
  24 new clips (389 in all, 3.4 MB): the two-minute warning for the booth and the referee, the coin toss for each
  team, "Timeout, (team)." and "That's their first / second / third and final timeout." In a game with the sound
  running (output muted) the toss, the welcome, the first-down call and the two-minute warning all played from
  their clips. The audit now walks a playoff season, the awards night, the retire screen and the hall: at 320 wide
  the bracket's names ran 2 px off the screen and the page scrolled sideways (older; never reached before). The
  bracket's columns may now shrink and its names wrap. Audit empty at 320x568 and 390x844; exhibition, both
  careers, two career seasons, the drills and a drawn game (7,850 frames) clean.

- 20:03 The reverse angle (automatic run 8). The idea list's first two items wait on the owner, so this took the
  presentation idea. `rpBegin()` works out which way the play went (the ball carrier's, or the ball's, position at
  the start of the replay and at the end) and `replayStep()`, at the end of the sideline pass, plays the last 150
  recorded frames again at 0.55 speed with `G.rpAngle = 1`; the renderer then puts the camera 16 yards ahead of the
  play that way, 7 high, a quarter of the way to the middle of the field, looking back at the carrier (first tried
  at 4.2 high and 15 ahead: a defender in front filled the picture). The badge says "Replay · reverse angle". In a
  drawn game all three replays switched over (the first after 6.6 s); looked at on an interception return coming
  down the sideline at the camera. Drawing only: `H.fingerprint()` unchanged; exhibition, both careers, the drills
  and a drawn game (8,976 frames) clean; audit empty at 320x568 and 390x844.

- 20:34 Age and the rival (automatic run 9). `ageOneYear()` runs once at the start of each new season from
  `initSeason()` (re-signing and free agency both go through it); no dice. Checked: a quarterback went from
  76/70/64/62 to 77/71/65/63 in his second season (age 23, "still growing"); the same player set to 31 and moved
  into his third season (age 33) lost 2 arm power, 2 speed and 2 elusiveness and kept his accuracy. Careers saved
  before this have no age stored: they are treated as having started at 22. The rival's line showed before his
  game ("I've seen his film. I'm not worried." early; "Check the leaderboard. Then come talk to me." once he led the
  race) and his reaction went into the headline. Career only, from the second season: `H.fingerprint()` unchanged;
  exhibition, both careers, two career seasons and the drills clean; audit empty at 320x568 and 390x844 including a
  35-year-old's hub, the rival game card and the retire screen.

- 21:06 The two-minute drill (automatic run 10). This changes play, so it was measured against the version before
  it, four seeds of 20 simulated games with three-minute quarters each: before, 31.4 points a game and 71.9 plays; the
  first version (hurry for two minutes before halftime too, 6 seconds between plays, the computer throwing more)
  38.0 points on 76.7 plays, outside the healthy 25 to 35; the narrower rule shipped (fourth quarter only when not
  ahead, the last minute before halftime, 8 seconds, no change to play calling) 32.9 points on 74.8 plays, with
  completions 59 to 60%, 3.9 to 4.7 yards a carry and interceptions 1.0 to 1.7%. Two-minute quarters: 25.8 points.
  The seeded fingerprint changed (it runs in two-minute quarters, where the window is open); checked repeatable and
  stored as the new `localStorage['pg.fingerprint']`. 5 new clips (394). In a game: "No huddle · 4th & 12 · ATX 32"
  on the sheet, "Outlaws in the hurry-up · no huddle" as a toast, once a drive. Exhibition, both careers, a career
  season, the drills and a drawn game clean; audit empty at 320x568 (with the no-huddle sheet) and 390x844.

- 21:45 Round 13, from the owner's message at 21:25.
  Robotic voices. Listed every voice made in code and replaced or removed each: the quarterback's "Ready... set" and
  "Hut!", his audible, the defense's calls, whoops and "Ball!" are now 26 recorded clips in three new voices
  (`am_liam` for the quarterback; `am_michael`, and a blend of `am_onyx` and `am_fenrir`, for defenders), played out
  on the field, panned, dulled above 4.8 kHz, with the stadium's echo, under the booth. The draft is the stadium
  announcer joining three recorded sentences (pick, team, position; the player's own name cannot be recorded, so it
  is left out). Removed outright: the device's speech voice (the draft used it, and the booth fell back on it), the
  synthesized stadium voice (`paVoice`, the stand-in before the clips load), the synthesized shouts and grunts
  (`bark`), and the crowd's lone synthesized shouts. 438 clips, 3.8 MB. In a minute of muted play the field clips
  decoded and played with no errors.
  The pile (`pileOf()` and the pile branch of `poseFor()` in `js/render3d.js`). When the runner is first seen down, the
  two nearest defenders within two yards (not the tackler) dive on. `settle()` now keeps a man out of a list of
  bodies (up to four; helmets and his legs count for a man on top) instead of one, with up to six passes. The top
  man lies flat with his legs trailing, gets off first (from 0.45 s: he slides back two yards away from the middle of
  the pile, then stands); the tackler gets up from 0.85 s and the runner from 1.05 s. Measured over 104 piles staged
  from every angle: while lying on it, 3.3 cm inside the men below at the median and 7 cm at worst; from 0.95 s, at
  most 9 cm. Short of perfect in two places, noted in "Next ideas". The first versions failed in ways worth knowing:
  the fall timer was reset every frame for anyone not on the ground (so he never fell), the step-clear offset was
  applied after solving, his feet were pulled to the turf through the men under him, and three passes were not
  enough. In two drawn games a pile formed on 11 of 24 tackles; looked at in one.
  Officials: a timeout signal (arms straight up, crossing at the wrists) for timeouts and the two-minute warning.
  Drawing and sound only: `H.fingerprint()` unchanged; exhibition, both careers, a career season, the drills and a
  drawn game clean; gait and tackle hooks unchanged; audit empty at 320x568 and 390x844.

- 21:48 The propped runner (automatic run 11). The staging test now names a downed runner's lowest joints: rolled onto
  his left side (hit from his right) his lowest points were his left hand and elbow at 8 and 10 cm, the arm he holds
  out "to break the fall" folded under him, and the ground solver lifted his hips to 0.57 to keep it above the turf
  (0.35 on the other side, where the tucked ball arm lies along his body). On that side the arm now goes out past his
  head. Both sides now lie at the same height (chest 57 cm), the tackler on him at 106 against 101, and the tackle
  hooks are unchanged. Piles came down with it: the highest a pile man lies went from about 2 m to 1.72 m, and while
  he slides off, 4 of 104 staged piles have a leg in someone (was 6 to 9). The solver's pass-by-pass record is now
  kept only while the staging test runs. Drawing only: `H.fingerprint()` unchanged; exhibition, both careers, the
  drills and a drawn game clean; audit empty at 320x568 and 390x844.

- 22:04 Celebrations (automatic run 12). The scorer's celebration now comes from six (it was three), picked by his
  figure's seed as before: jump, spike, strut, and new, a knee with the head bowed that turns into both arms to the
  sky after 1.3 s, a flexed roar with the head thrown back, and a bow repeated every 2.2 s with the hips folding back
  so he does not tip. Teammates: jump, fist pump, and a clap. The side that was scored on: heads down, or for about
  four in ten, hands on their helmets. `PG.r3d.celebStrip()` draws all eleven; looked at at 0.9 s and 1.8 s. The first
  roar (fists at the belly) read as standing still and was redone with the arms out wide. Drawing only:
  `H.fingerprint()` unchanged; exhibition, both careers, the drills and a drawn game clean; audit empty at 320x568
  and 390x844.

- 22:16 The scoop-and-score (automatic run 13; the owner said "keep improving"). The scramble was already there (the
  ball bounces, everyone near chases it, a man who gets there falls on it half the time or knocks it loose again);
  what it lacked was the pickup. Now about four in ten defenders who close on a loose ball stay on their feet instead
  of diving, and one who gets there upright scoops it (55%, 70% off a bounce) and the play goes on as a return. The men
  round the ball cannot tackle him for 0.45 s (they have just dived or been knocked off it). A scooped fumble is
  scored and called as a fumble, not an interception; the booth has three new lines for it. A bug found on the way:
  the tackle code took "a fumble exists" to mean "this tackle knocked the ball out", which after a scoop would have
  turned every tackle of the scooper into a new fumble with no ball; it now asks about this tackle only, with the dice
  rolled in the same order. Measured over 80 simulated games: 59 fumbles, 8 scoops, returns of 52 (a touchdown), 11,
  9, 4, 2, 1, 1 and 0 yards. Balance: 33.6 points a game with three-minute quarters (32.9 before; the seeds vary by
  more than that), 23.8 with two-minute; completions, yards a carry and interceptions in range. The seeded
  fingerprint did not change (its games have no loose ball a defender reaches). Exhibition, both careers, the drills
  and a drawn game clean; audit empty at 320x568 and 390x844.

- 22:24 The kick swipe (Round 14, part 1). On your field goal or punt (the timing bar's screen) and on your kickoff, a
  finger swiped up the field kicks. Its angle is the aim and its power comes from length (55%) and speed (45%). A field
  goal needs a straight swipe (accuracy falls to nothing at 23 degrees) and enough leg for its distance; that becomes
  the same 0-to-1 strike the bar gives, so the make-or-miss rule is unchanged, and the swipe's side decides which way
  a miss goes. A punt's power is its distance and its angle where it lands. Your kickoff waits for the swipe (or the
  Kick button, or 8 s) and comes down by power: a full swipe deep in the end zone, a soft one around the 15. The bar,
  Space and the button still work; computer kicks and simulations are untouched, and the generator is drawn the same
  way either way. Checked with synthetic swipes on a 45-yarder: straight and strong good, 4 degrees left good, 12
  right wide right, a weak one short; kickoffs: full to the back of the end zone, soft and left to the 17 near the
  left sideline, none after 8 s to the goal line. A test swipe also grabbed the movement stick; the stick is off
  during your kickoff now. `H.fingerprint()` unchanged; exhibition, both careers and the drills clean; audit empty at
  320x568 (with the kickoff screen) and 390x844.
- 22:42 The rest of Round 14. Play clock: 35 seconds from the play-call screen while you have the ball (not in
  simulations, drills or your own kicks), shown beside the down and red from :05; at zero a five-yard delay of game
  with the referee's call (new clips ref.delay, a.delay). Coach's challenge: a spot within 0.6 yd of the line to gain
  is given the wrong side about three times in ten (Math.random, so seeded runs are untouched); the side it hurt may
  challenge, two a game, a failed one costing a timeout. Overturned restores the true spot (first down, or the right
  down and distance, or a turnover on downs on fourth). The computer challenges a wrong call three times in four, and
  so does your coach in a career; you get a button on the next sheet. New clips ref.chal.{team}, ref.over,
  ref.stands, booth "challenge". Celebrations: five more for the scorer (shuffle, salute, to the sky, flex, leap) and
  two for teammates (wave, shuffle), picked in game.js by Math.random; group celebrations (whole side jumping or
  shuffling on one beat) about one in three; a career player can choose his own in the hub. Switching ends: the
  engine still has team 0 going up the field, so render3d.js turns the stadium instead in the 2nd and 4th quarters
  (the end zones repainted the other way round, the sun mirrored), under a 2.6 s crane shot over midfield; rotating
  the turf mesh was tried first and turned every yard number upside down. Checked: challenge overturned (first down
  and short), stands (timeout lost), computer rate 0.8 of 40, a bot game with one natural close spot; celebrations as
  a picture strip and staged in an end zone; ends turning in a bot game at Q2, Q3, Q4. `H.fingerprint()` unchanged;
  exhibition, both careers and the drills clean; audit empty at 320x568 and 390x844 (the celebration picker first
  overlapped its own touch areas; rows are now 14 px apart), and the sheet with the challenge button checked at both.
- 22:45 Teammates run to the scorer (automatic run 14, from "Motion, the rest"). After a touchdown, coast() in game.js
  steers every teammate within 40 yards of the scorer to his own place in a loose ring round him (golden-angle
  spacing, 1.6 to 3 yards out) at up to 6.2 yd/s, and keeps them about an arm's length (1.1 yd) apart; render3d.js
  draws a man still running with his running stride and starts his celebration when he gets there, facing the
  scorer. Cosmetic only: never in simulations, so `H.fingerprint()` is unchanged. Measured over 11 bot touchdowns:
  from 0 or 1 teammates within 4 yards at the whistle to 2 to 9 two seconds later; the closest pairs (0.3 to 0.8 yd)
  are men still running past, standing men keep their spacing. A screenshot shows the group round the scorer in the
  end zone. Exhibition, both careers and the drills clean; audit empty at 320x568 and 390x844; no console errors.
- 23:04 The ball carrier's eyes and the bench (automatic run 15, the last of "Motion, the rest"). watching() in
  render3d.js now gives a ball carrier (not a quarterback in the pocket) the defender closing on him soonest, inside
  4 yards and under 0.9 s to contact; the neck limit means he sees only one coming from in front or the side. Over
  2,053 drawn live frames, in 331 of the 400 with such a defender off to one side the carrier's helmet was turned his
  way (the rest are the turn catching up). The bench: about three in ten reserves (by figure seed) walk a yard or two
  from their place at up to 1.05 yd/s with a walking stride, turn to face the way they go, stop five to thirteen
  seconds, and stop for a celebration; over 60 s, 7 of 20 walked, none more than 1.5 yd from his place, no two
  closer than 1.85 yd. New test hook `PG.r3d.bench()`. `H.fingerprint()` unchanged (drawing only); exhibition, both
  careers and the drills clean; audit empty at 320x568 and 390x844; no console errors. At phone size the far bench
  is a few pixels tall, so the walk is judged by numbers, not by eye.
- 23:18 The career's media (Round 15). New `js/media.js` writes the words; `career.js` keeps `C.social` (followers,
  hype 0 to 100, the last 40 posts, your quotes, an open callout, backed/eaten counts, the coach's name) and draws three
  screens after every career game: the press conference (three questions chosen from the game: performance or last
  week's callout; rival, role change, loss or win; next opponent or the season), its summary (your quotes, net trust,
  hype and followers, the coach's verdict, any new callout), and the reaction feed. Answers have fixed effects (trust
  -3 to +3, hype -3 to +9; big talk after a poor game earns half the hype). Buzz 0 to 10 from the grade, player of the
  game, the result, a rival win, the playoffs and a settled callout sets how many posts (about 4 to 25), how far they
  reach (likes scale with the square of buzz) and whether one goes viral and the game trends. Follower growth goes with
  the square of buzz and with hype; eating your words costs 4% of followers, 20 hype and 3 (5 for a guarantee) trust;
  backing them up pays 250 (400) XP and 2 trust. Measured: a staged monster game drew 37 posts with 7 replies on the
  final, trending and a viral post, followers +31%; a bot season of 7 games kept the feed at 40 and no errors. A clash
  with the play buttons' `.pb` class first drew the posts in capitals with rings; renamed. Cosmetic choices use
  Math.random, so `H.fingerprint()` is unchanged; the harness and the audit now answer the podium; exhibition, careers
  (QB and WR, three games each, one QB season), drills clean; audit empty at 320x568 and 390x844; no console errors.
- 23:30 The feed audited after test games (the owner: "audit the feed after a test game and bug fix / improve"). Two
  careers (WR and QB, six games each) dumped post by post. Fixed: lines repeated up to five times a week (lines and
  fan accounts are now dealt like cards: an exhausted pool means one post fewer); reply authors and lines were drawn
  apart, so opposing fans posted home fans' lines; neutral accounts spoke as partisans (they have their own lines);
  a new random teammate per post (three different starting QBs in a week, one with your surname; teammates are now
  five fixed men per team in `C.social.mates`, never sharing a surname with you, the coach or the rival, and a rival
  who shares yours is renamed); opposing fans ignored the result (separate lines for their win and their loss);
  win-flavoured analyst and teammate lines after losses; "wasted day" lines for an ordinary loss (now only a great
  game in a loss; a good game in a loss and a bad game in a win have their own lines); a blowout loss of 17+ takes
  a notch off how the media sees the game; the final listed the loser first; quotes had no context ("No regrets"
  about what?): every question now carries a topic ("on last week's guarantee"); the coach quoted as "Solid." (now
  his first two sentences when the first is a word); times were random (now the final is oldest, the feed newest
  first, replies in order); the feed's 40-post cap cut weeks in half (now the last three weeks, whole, each headed
  with its result); "one target all day" for none; a player-of-the-game day headed "A quiet week online"; a long
  hyphenated name pushed posts 17 px off a 320 px screen (the feed's grid columns are now pinned to the screen). A
  comment swallowing half a line during the work broke the podium for one test run and was caught by the harness.
  After: 0 repeated lines in 11 weeks, no broken text, no name clashes; fingerprint unchanged; careers, a WR season,
  drills clean; audit empty at 320x568 and 390x844.
- 23:38 The media, more (automatic run 16, the first of "Next ideas"). Media day: the hub's next-game card offers one
  question about your rival the week you play him (`PG.media.mediaDay`), once a week; its answer counts like the
  podium's and can set the callout. The booth: `G.callout` comes from the career (`startGame({callout})`); new calls
  call.guar / call.trash at the open (instead of a.intro), a.callout, call.td the first time your side scores to lead
  (three in four), call.shaky from the play-call screen when behind in the last 2:30 of the fourth (it first sat in
  voPre, which only runs when a drive opens, and never fired), call.won / call.lost at the final whistle in place of
  a.final: 7 calls, 14 clips, recorded with the local model (471 clips, 4.3 MB). Endorsements: two games in a row at
  hype 55+ bring an offer (pay a game = followers / 50, 80 to 500 XP; four times that to sign), shown on the reaction
  screen and the Social tab, signable from either; an unanswered offer expires after two games; two deals at most;
  a deal ends when hype drops under 25, with the brand's post. Also: a rival answers a guarantee aimed at him; a
  loss has its own thread lines under the final; avatar initials turn near-black on a light team color (the Comets'
  orange failed contrast at 3.0:1). Checked: an offer after two hot games, signing (+1,040 XP, +260 a game in the next
  result), a brand leaving at hype 5, media day setting a guarantee that the next game settled (+400), every booth
  line logged in place across five games. Fingerprint unchanged; careers, a QB season, drills clean; audit empty at
  320x568 (with a Comets career) and 390x844, including the hub, Social tab with an offer, and media day. (This entry
  went up in a second commit: the first one's log script failed on a brace.)
- 23:44 Sizing on the phone (the owner, with a screenshot of the career hub's Social tab from his iPhone: "sizing is a
  little off on mobile"). The app frame stopped at the bottom safe area (`#app{bottom:env(safe-area-inset-bottom)}`),
  so on a phone with a home indicator every scrolling page ended above a dead band and the last button (Retire) was
  cut off there. Now the frame runs to the bottom of the screen and what sits at the bottom keeps clear of the strip
  with `--sb` (the inset): the controls (`#deck`), the play-call and result sheets, the end of every menu, the
  feed's sticky Continue; `html` is painted the app's dark so nothing shows black. The sheets count their padding
  inside their height limit now (`box-sizing:border-box`; with the inset, the career result sheet otherwise covered
  the pause and zoom buttons at 320x568). The celebration picker was words floating in a tall box (its buttons had
  no fill and 14 px gaps); now 36 px buttons with a fill, 8 px apart, the same 44 px touch pitch. Long fan names
  and handles wrap instead of being cut. A career begun before the media existed said "Play a game..." after games;
  now "Your mentions start with your next game." The pane cannot show a real safe area, so every audit was run twice
  more with `--sb` set to 34 px (an iPhone's strip): empty at 320x568 and 390x844 both ways, as were exhibition,
  season, career and camp; fingerprint unchanged. On the phone itself it is still to be seen.
- 00:05 Round 17 (the owner: "organize social better, add more visuals to the game, add more league leaders stats, make
  it more realistic models wise keep improving things, research too and work smarter not harder"). Researched first
  (four web searches): the parts of a football helmet (shell, jaw pads below the ears, ear holes, facemask on the
  shell), the official passer rating formula, broadcast lower-third practice (legible, team colors, simple fades,
  sparing), and social profile layouts (identity and stats header over a small tab bar). Built:
  Social tab as a profile: avatar, handle, a four-stat row (followers, hype, callouts, partners), hype bar, waiting
  items, then Mentions (this week open, earlier weeks in <details>), On the record, Partners.
  League leaders: one generator per team and position (`starter()`, seeded by season and team) so every number one
  man has agrees with the rest (his rating from his own attempts, yards, touchdowns and interceptions); five
  categories for your position, four around the league; rate stats qualify on volume; `leaders()` (awards, rival,
  trophies) now reads the same generator. Measured: other quarterbacks rate 90 to 102 after three games.
  Broadcast cards (`#bcast`): `playerCard` after a touchdown (always) or a 20+ yard play (at most one per 25 s), your
  man in a career; `teamStatsCard` at the change of ends; the career stat line fades while a card is up; role letters
  shown as a broadcast names them (X, Z, S as WR); a card on a timer checks the game still exists (a fast test found
  one firing into the menu).
  Models: the helmet is now a shell (`helmetShell`): longer than wide, sides and back down past the ears into jaw pads,
  the face open below the brow behind the mask, a slight brow ridge; ear holes; a skin-colored face under the mask
  with a thin dark eye band in place of the dark ball that filled the front; the far model's shoulder pads get the
  caps the near model had. New test hook `PG.r3d.headStrip(team)` draws the helmet from four sides. About +20k
  triangles a frame in a game (+10%).
  Checked: fingerprint unchanged; exhibition, careers (QB and WR, three games each), a WR season, drills clean; a drawn
  game with every pose finite; cards seen in real career games; audit empty at 320x568 and 390x844, with and
  without a simulated 34 px bottom strip, including every Social sub-tab, an opened week and four leader boards.
- 00:12 Awards night as a ceremony (automatic run 18, the last of the career items in "Next ideas"; the voices and the
  read-out scores wait on the owner, the pile was measured and left, see its item). The cards start sealed with their
  nominees and are read from the stat title up to the MVP: the stadium announcer introduces each (new clips
  pa.aw.open/title/all/roy/opoy/mvp/close, 7 clips, recorded locally: 478 in the pack), the drum roll (`roll`, 0.9 s),
  then the winner comes up to applause, with the fanfare when it is you; Reveal all opens every card at once and
  Continue works throughout; with the sound off the cards open on a timer (about 5 s an award, 24 s in all). New
  synthesized `applause`: single claps, about one every hundredth of a second at first and thinning, each a band of
  noise between 1 and 3.4 kHz at its own pan, over a quiet murmur. Measured: the first version put its energy in the
  murmur (bands 9/36/30/15/7/3) and sat 13 dB under the voice; now 1/5/7/20/41/27, the big round -28 dB RMS on a phone
  (the voice -20, the fanfare -20 over it), the polite round -32. Checked: the ceremony stepped through five awards in
  order in a real end of season; fingerprint unchanged; exhibition, careers, a WR and a QB season, drills clean;
  audit empty at 320x568 (sealed, mid-ceremony and opened, and with the 34 px strip) and 390x844; no console errors.
- 00:33 Cutscenes, 1 of 7: the walkout (Round 19). A cutscene system in game.js: `playScene(kind, o, then)` puts the game
  in state 'scene', stages actors as P (ordinary player objects, from the roster), a stub play state so render3d can
  pose them, a caption with Tap to skip; SCENES[kind] has dur, setup, update and timed cues; actors run to `go` by
  way of `via` points and take an `act` when they arrive. render3d.js: SCENECAM[kind] for the camera, `actPose` for
  staged poses (in front of every other branch of poseFor, only in a scene), props built once (`buildProps`) and
  shown per scene, officials and the chain crew left out, an actor with `ref` in stripes. Settings: Cutscenes on/off.
  The walkout: the tunnel 10 yd left of the posts (centered, it stood on the goal post's base); the first try had the
  team start wider than the tunnel and run diagonally through its wall (now two abreast inside, straight out of the
  mouth, then fanning out), and a tunnel washed out by the team's light second color (now its first). 7 s: into the
  tunnel, the team pouring out of the mouth, then up in front of them. The caption first failed contrast over the
  smoke (1.2:1; now on a dark panel). Checked: skipping goes to the matchup card, the whole scene hands over to it on
  its own, careers play through it with no errors (the harness steps through it), fingerprint unchanged (never in
  simulations); audit empty at 320x568 and 390x844, at three moments of the scene, with and without the 34 px strip.
  (The roadmap went up in a second commit; the first one's log script missed its anchor.)
- 00:38 Cutscenes, 2 of 7: the rival face-off. Before a rival game, after the walkout: you and the rival at midfield,
  fists drawn up to the chest, face to face; the caption carries his line from the week (`rivalSays`) and your
  callout if you made one (the career passes `rivalry` to startGame). Shots: side on and pushing in, over your
  shoulder as he points at you, over his as you answer with a fist to the chest, then up and away; an "ooh" from the
  crowd at the point, a cheer at the answer. Fixed on the way: "arms folded" first read as hands to the face, then as
  reaching for each other (now upper arms down, elbows tight, fists at the chest); the kickoff ball was left lying at
  midfield (no ball in any cutscene now); the over-the-shoulder shots hid him behind your helmet (now wider); "Tap to
  skip" failed contrast over a white jersey (now on a dark pill). Checked: a QB season with its rival game, careers,
  exhibition, drills clean; fingerprint unchanged; audit empty at 320x568 and 390x844 at the walkout and three moments
  of the face-off, with and without the 34 px strip.
- 00:43 Cutscenes, 3 of 7: the championship. After the final, when the career wins it (`gameEnd` plays it from the
  game's 'over' state and the scene now hands back whatever state it found, then the results and awards night): a
  stage at midfield (a dark deck on a skirt in team colors), a silver cup with handles and a football on the lid held
  over your head (it follows your helmet each frame), eight teammates round the back and ends of the stage cheering,
  confetti in four bursts, six fireworks over the stands in team colors (points flying out and falling), the fanfare,
  booms and the crowd; 8.5 s: circling close, in on the cup, then up over the field. Silver, not gold (the owner's
  rule). Fixed on the way: teammates first stood between the camera and you (now behind the stage); the fireworks were
  out of frame and took the flame texture's orange (now lower, behind the stage, on a white spark). Checked: a whole
  season won game by game to the title, the trophy scene seen in it and the results and awards after it; a scene
  from the 'over' state returns to it with the scorebug hidden; seasons, careers, drills clean; fingerprint unchanged;
  audit empty at 320x568 and 390x844 at three moments, with and without the 34 px strip.
- 00:46 Cutscenes, 4 of 7: the coin toss, in every game that is not a simulation (after the walkout and face-off in a
  career): three captains a side facing each other, the referee between them facing the camera; he shows the coin,
  flips it (a silver coin flies up about 3 yd spinning and lands flat in front of him), the microphone clicks, his
  arm goes out to the side that won (G.first, who receive), the announcer reads the toss (`ref.toss.{team}`, and the
  intro then does not say it again), the winners pump their fists and the caption turns to the result. In a career
  you are a captain once you are the starter (`G.share` 1). Fixed on the way: a duplicate else left by the edit
  broke the page until removed (caught by the parse check, before anything shipped); the staged referee first wore a
  helmet and a number (now dressed as the officials: `REF_HIDE`, the striped shirt, a cap; ear holes added to the
  list); the captains were cut off at the edges (now closer in, the camera further back); the camera looked up at the
  coin into empty sky (now less). Checked: exhibition, careers, drills clean; fingerprint unchanged; audit empty at
  320x568 and 390x844 at three moments of the toss, with and without the 34 px strip.
- 00:51 Cutscenes, 5 of 7: draft day. `cinema(kind, o, then)` plays a cutscene away from a game: a quiet stadium in the
  home side's colors (a menu state given the teams and a night sky), then back to the menus; the draft calls it
  before the board, and the board skips its fanfare and announcement when the scene had them. The scene: the stage
  at midfield with a draft board behind it (canvas: "THE DRAFT · ROUND 1 · PICK n", the team's name and city in its
  colors), you walking up the step onto it, the commissioner (a figure in a dark suit, no pads, no number) shaking
  your hand, then you turning to the cameras with your jersey held up (canvas: your name across the shoulders and
  your number in the team's colors), confetti, the fanfare, the announcer reading the pick. Fixed on the way: the
  jersey first covered your face (now at chest height). A page load in the pane once lost render3d.js to the test
  server's connection resets (no renderer, so no cutscenes): not the code; later runs check that the renderer
  loaded. The audit's menu walk now passes through the scene (it skips it, after scanning it). Checked: careers,
  exhibition, drills clean; fingerprint unchanged; audit empty at 320x568 and 390x844 at three moments of the scene
  and through the whole create-combine-draft path, with and without the 34 px strip.
- 00:55 Cutscenes, 6 of 7: the podium. "To the podium" now opens on you behind a podium (a dark lectern with a team
  plate, four microphones on stalks), the team's backdrop behind (its name and abbreviation in rows over its color),
  camera flashes from the room, shutter ticks; 4.2 s pushing in, then the questions. You are dressed for it: a team
  hoodie and cap, no pads. The first try showed the helmet shell for the cap, shiny, like a helmet with the mask off;
  now there are three optional head parts, hidden on every figure unless it asks for them (`f.extra`): a skull, hair
  or a cap's crown, and a brim. The commissioner gets the skull and hair too (no more cap). The harness and the audit
  skip the scene after scanning it. Checked: careers (the podium after every game), a QB season, exhibition, drills
  clean; fingerprint unchanged; audit empty at 320x568 and 390x844, with and without the 34 px strip.
- 01:00 Cutscenes, 7 of 7: the hall of fame. Retiring with enough to be voted in now plays the induction before the
  hall screen (`PG.cinema('hof', ...)` from the retire button, only when `e.inducted`): the draft's stage at midfield
  with its skirt in your team's color, the draft board redrawn as "HALL OF FAME" with the class and your name, your bust
  on a dark pedestal (a stone head and shoulders) under a cloth cone in team colors, you beside it in a dark jacket.
  A drum roll at 1.3 s, the cloth lifted off and shrinking away at 2.6-3.4 s, applause, the fanfare and confetti, the
  caption turning to "... is inducted" with the hall's verdict, and you waving (a new `wave` act: right arm high, the
  hand going side to side). The plaque on the pedestal (canvas) carries your name, position and number, team and
  class. Three shots in 7.4 s: the stage and the covered bust, close on the bust as the cloth comes off, then the two
  of you with the hall behind. The board is shared with the draft, so the draft redraws its own next time. Checked:
  the real retire path (a 6-ring career: induction, then the hall, back at the menu with the HUD hidden), careers, a
  QB season, exhibition, drills clean; fingerprint unchanged; audit empty at 320x568 and 390x844 at three moments of
  the scene, with and without the 34 px strip. That finishes the seven cutscenes; each can be skipped with a tap and
  all of them turned off with the Cutscenes chip in settings.
- 01:30 The playbook, after the owner wrote "it feels like i play the same plays over and over a lot". Measured
  first: in two QB career games the coach called 18 different plays in 42 snaps from a book of 19 (Stick, Four
  Verticals 5 times each), half of them from the Shotgun; a WR career saw 17 in 66, one play 8 times, three repeated
  back to back. The book now has 49 plays (15 runs, 4 options, 17 short, 13 deep) in nine formations (new: Gun Trips,
  Gun Empty, Pistol, Gun Bunch, Jumbo, Gun Slot, the last with X in the slot), 15 new routes (wheel, seam, skinny post,
  fade, comeback, sail, slant and go, out and up, stop and go, angle, bubble, arrow, snag, swings) and trick plays (a
  jet sweep, an end around that gives a WR career the ball). Defense: five new calls (Tampa 2, Cover 6, Cover 2 Man,
  Fire Zone, Overload) and pre-snap looks (`al` in data.js). Play calling (`callOff`/`pickOff` in game.js): the old
  situation rules, then a play weighted by the team's offense (`SCHEME`: each of the eight teams has one, shown on the
  matchup card), the red zone (`rz`), and what that side has called this game (the last call x0.03, the last four
  x0.15, the last ten x0.5, and /(1 + 0.5 per use)); the computer mirrors half its calls. The Suggested card uses the
  same caller with Math.random and is put first on its tab; the QB's "Coach sends in" offers two other kinds of play
  from other formations; Audible steps through the same formation's plays. After: 29 different plays in 33 QB snaps
  (most-used twice), 30 in 40 WR snaps, nothing back to back, all nine formations used.
  Balance, with a new play lab (`PG.dbg.lab`): the first version scored 46 points a game against 38. Causes found:
  a seam route bending into the gap between deep zones averaged 38 yards a throw and a fade 40 (now both a go with a
  release), routes that turn back sharply (whip, stop and go) were overthrown because a throw leads the receiver along
  his route at full speed (whip gone, the double moves smoothed), a deep crosser was intercepted one throw in eight
  (Yankee became PA Corner), and blitzers walked right up got home three times as often (now a step). The lab also
  showed rosters, not plays, deciding a batch (one draw's quarterback could not reach the deep routes), so plays are
  compared on the same three rosters. After: 36 seeded games average 4.1 yards a carry, 57.7% completions, 15.4 per
  completion, 1.4% interceptions, 38.5 points (before: 3.9, 58%, 15.0, 1.5%, 38.3); sacks 3.6% (2.2%). Training camp
  keeps the old five calls and plain spots, so its stars are unchanged (the test player: run drill 3,3,1,3,2,3). In a
  bunch the receiver letters sat on each other: a letter that would cover another is now lifted above it, and a tap
  takes the nearest letter. `H.fingerprint()` changes on purpose (the play calling is new); the new one is saved and
  repeats. Checked: careers QB and WR, a QB season, exhibition (the scripted user scored 36 points in 8 games against
  17 before), the drills, a drawn game, the WR end around (his carry, his line), audit empty at 320x568 and 390x844
  with and without the 34 px strip, no console errors.
- 01:57 Round 20. The play-call sheet shows three plays at a time in a row that swipes, takes a mouse wheel (a page a
  notch: a nudge on a snapping row only springs back) and pages with small arrows that say where you are ("4-6 of 46").
  The Coach tab opens it: `rankOff` ranks every play by the play caller's own chances (`callPlan`, split out of
  `callOff` with the dice in the same order, so the fingerprint did not change), shaken with Math.random, and shares the
  top three between the kinds of play by how likely each is, the way seats go by votes (first and ten: a shot, a short
  pass and a run; third and one: two runs and a pass). A career quarterback gets the same sheet with the coach's call
  first. Two traps on the way: grid percentage tracks collapsed to 2 px cards in a scrolling row (now flex), and the
  browser's smooth scroll never moved a snapping row (now a 220 ms slide of our own, landing by timer where frames are
  not running). The audit now skips text scrolled away in a sideways row and still checks what shows.
  Controllers (`pollPad` in game.js, the standard Gamepad layout): on the field the stick and d-pad move, RT sprints,
  the face buttons do the pad's buttons (receivers wear A, B, X, Y and RB); on screens a ring moves with the d-pad
  (nearest button in that direction), A presses, B goes back, LB and RB change tabs, LT and RT page the play row; the
  first press only shows the ring. Tested with a fake controller (`PG.dbg.pad`): menus to kickoff, the sheet, hard
  count, snap, a held-and-released throw, pause and resume.
  Research (Madden's team books run about 550 to 630 offensive plays in some 40 formations; the league's penalty tables:
  under one defensive offside or neutral zone infraction a game, about 2.5 false starts; Next Gen Stats: top speed and
  completion probability) turned into: the hard count (Y, G or a button; works about one time in eight, backfires one
  in twenty-five), a top speed card after a run or catch of 25 yards or more (yards a second times 2.0455), a completion
  probability card after a catch the game gave under 32 percent, a third-down line ("2 of 5 today") before third downs,
  and a measurement when the spot is within a third of a yard of the line to gain. The icon is new (a night game: light
  banks, the field in perspective, a spiral with its trail; rendered with the system's qlmanage, no download). Checked:
  fingerprint unchanged, careers, a QB season, exhibition, drills, audit empty at 320x568 and 390x844 with and without
  the 34 px strip, no console errors.
- 02:06 Automatic run, animations (Round 21, item 3, in part): the catch. Taken ahead of the old "Next ideas" because
  those three wait on the owner (the voice model download, the score lines) or were judged too big for a run (the pile
  solver), and the owner named animations and models as what he wants next. In `poseFor` (render3d.js only, so play
  and the fingerprint are untouched): a receiver whose ball comes down with a defender within 1.8 yards of the spot
  goes up for it in its last 0.42 s, both arms high and knees drawn up, takes it at the top and lands over 0.3 s
  (`f.leap`); the defender beside the spot goes up with him; a ball coming down 0.9 to 2.6 yards off his line with
  nobody near gets a stretch, the chest turned and out over the front foot, arms long, the hips a little lower. The
  first try never left the ground: on a deep ball the pass comes from behind, the old catch code calls that over the
  shoulder, and the leap had been kept to the other kind; a contested ball is fought for either way, so now it leaps.
  New test hooks `PG.r3d.catchTest(kind)` and `catchStrip(kind)` stage it: at the catch the leap has the hips up 0.5 of
  a hip height, the lower foot 89 cm off the turf (field scale) and the arms at 172 degrees; the stretch has the arms
  at 98 degrees and a 30 degree lean; both land back at standing height. In two drawn computer games, 4 of 109 passes
  came down as a leap and 4 as a stretch (before widening the contest from 1.6 to 1.8 yards). Checked: fingerprint
  unchanged, gait slide 1 cm at 5 and 8 yd/s with no sinking, a whole drawn game with every pose finite, careers,
  exhibition, drills, audit empty at 320x568 and 390x844, no console errors.
- 02:30 Round 23, the owner at 02:10 on 2026-11-13: "i want 30 nfl teams in this game, and bruh if u really can't have
  the normal teams from the nfl due to copyright, can u have similar names to represent them or nah / why are field
  goals still automatic".
  Kicks: a career's own team kicked nothing (field goals and punts went in by themselves when `G.lock`), and the extra
  point was a roll of the dice in every mode (96 in 100, no kick at all). Now your team's field goals, punts and
  kickoffs are yours in a career too, and the extra point is a real kick from the 15 (`patKick`, `finishPat`: a
  32-yard field goal worth one, with the swipe or the meter; a career's coach still decides when to go for two).
  The league: 32 teams, one in every city of American pro football, two conferences (Union, Frontier) of four
  divisions aligned by city the way the real league is. Real names are trademarks, and names made to sound like them
  were left out on purpose (the answer to "similar names"); the nicknames and colors are original, and a new team
  editor (Settings, Edit teams; `pg.teams` in this browser) renames any team on the owner's own device. The first
  eight keep their nicknames, colors, offenses and index (so saves keep their team) and moved city: Austin to Dallas,
  Portland to Green Bay, Omaha to Tennessee, Salt Lake to Seattle, Orlando to Jacksonville, St. Louis to New Jersey,
  Honolulu to Miami, Brooklyn to New York; their recorded calls stay valid (`vo` keys: the booth only ever said the
  nickname). League (league.js rewritten): ten weeks, the division twice (weeks 1-3 and 8-10) and four games against
  another division of the conference, rotating each season (`schedule(lg)`, checked: every week all 32 play, every
  team 10 games, 6 in the division, all in the conference); the four division winners of each conference make an
  eight-team playoff (divisional round, conference finals, championship; phases 'qf', 'semi', 'final'); standings by
  division, yours first, leaders marked; the bracket by conference. A save from the eight-team league (no `L.fmt`)
  finishes its season the old way and starts the next in the full league (`LG.fix` extends its ratings; tested with
  a staged old save: loaded at week 4, finished, free agency, then 32 teams and 10 weeks). Career: the rival is the
  best team in your division (you play him twice), free agency shows your team and the seven best offers, the draft
  is a full first round of 32 (eight contract tiers). Team pickers grouped by conference and division. The booth: 24
  new nicknames and draft picks to 32, recorded on the local Kokoro model (790 clips, 7.4 MB; Krewe is spoken
  "Crew", Voyageurs "Voyagers"); the checker flags "The Iron Sides select..." (4 syllables heard of 7, 1.33 s, the
  same line passes for the other 31; kept). New clips measure as the old ones (Touchdown, Blizzard! -3.2 dB peak,
  -17.2 RMS; Touchdown, Outlaws! -3.4, -17.5). Checked: play unchanged (the fingerprint's games, stats and trace are
  identical; only the career schedule in it went from 7 weeks to 10, new baseline stored), careers, a full WR season
  through the playoffs, exhibition, drills, the booth asks for nothing missing, the editor (rename, reload, reset),
  audit empty at 320x568 and 390x844 with and without the 34 px strip, no console errors.
- 02:40 Round 24, before the owner went to sleep. For a career (and season mode): three primetime games a season
  (`L.prime`, never the opener; the conference final and the championship always), at night, XP +25% and a hype bump,
  marked on the next-game card and the matchup card; Player of the Week in your conference (a win with an A+, or an A
  one time in three: +400 XP, a post from the league, in the headline; the first try gave it on two of three games,
  losses included); career highs per stat (`C.highs`), listed on the results when beaten and announced on the
  broadcast during the game once the old one was worth beating (`highCheck`); scores around the league at the end of
  the first and third quarters, your division first: the week's other games are now played out at kickoff (`preWeek`,
  `L.pend`) and the standings use those same results, and the card waits for your next snap because in a career the
  quarter often ends in a drive you only hear about; the team editor from the career hub and the new-career screen.
  Top speed is now held over a third of a second: unsmoothed, a juke read 27 mph; four computer games now top out at
  21.2 (median 16.5). New team colors broke two contrasts (the social avatar on Tampa Bay's sky blue, the matchup
  card's small text over a day game): the avatar takes its ink from the color, the card is a little darker. Checked:
  fingerprint unchanged, careers, a full QB season (3 primetime games at night, one Player of the Week), exhibition,
  drills, audit empty at 320x568 and 390x844 with and without the 34 px strip, no console errors. The NFL and Madden
  list for the loop is in "Next ideas", career first.
- 02:49 Automatic run: weather by city. Every team has a climate (data.js CLIM): dome for the eleven roofed stadiums
  (never rain or snow, always the lights), snow for the thirteen cold-weather cities, wet for five, warm for Miami,
  Tampa Bay and Jacksonville. `envFor(season, week, late, home)` reads it (a career or season game is at the
  player's home city, the only kind there is until home and away lands); the matchup card says "Indoors" and "Under the
  roof". Over 40 seasons of 13 weeks: domes 0% rain and snow; snow cities 15% rain early, 37% snow late; wet 26% rain
  early, 33% rain and 6% snow late; warm 19% then 12% rain, never snow. The career hub's next-game card gives the
  forecast ("Night game · snow in the forecast", "Indoors, under the roof"), from the same function the game uses
  (`gameEnv`), so it is what you get. Left: a roof drawn over those stadiums (in "Next ideas"). Checked: fingerprint
  unchanged, careers, exhibition, drills, audit empty at 320x568 and 390x844 with and without the 34 px strip.
- 03:23 Automatic run: home and away. `G.home` says which side is at home (team 0, yours, unless `startGame({away})`); the
  league decides (`LG.home`: each schedule pair is [home, visitor], five home games each, the middle round of each
  division leg turned round so nobody opens with three at home; in the playoffs the better seed hosts, the
  championship the better record; the old eight-team league plays at home). On the road: midfield and the crowd's
  colors are the home team's, the visitors wear white (render3d `setTeams(t0, t1, hs)`, the uniforms' kit from
  `p.team === G.home`), the crowd cheers the home side and groans at yours (`react`), roars on your third downs,
  boos your walkout (no welcome from their announcer), cheers a flag on you; a false start comes a little easier for
  you there (+0.8 in 100 a snap) and the hard count rarely works (3 in 100 instead of 12); "at" on the cards and the
  matchup card; the weather is the home city's; a road win +100 XP. Computer-only games are all at home, so play is
  unchanged (the fingerprint's games, stats and trace identical; only its schedule changed, new baseline stored).
  Measured: in a home game the third-down roar came on the other side's third downs only (5, none on yours), on the
  road on yours (3 of 3); a road walkout drew a boo and no cheer. Checked: careers, a full QB season (five at home,
  five away), exhibition, drills, a drawn road game with every pose finite, gait slide 1 cm and no sinking, audit
  empty at 320x568 and 390x844 with and without the 34 px strip, no console errors.
- 03:49 Automatic run: home and away, the rest. In a career or season game both end zones carry the home team's name
  and color (render3d `paintField(..., both)`; exhibition keeps one each); new booth lines recorded on the local
  Kokoro model: `intro.road` (three takes, said at the start of a road game) and `a.loud` (the analyst, about one
  road third down in three: "They'll need a silent count"). Six clips; the voice tool flagged none of them (the one it
  still flags is "The Iron Sides select...", see 02:30). Measured: intro.road peaks -3.3 dB at -14.7 RMS, a.loud -3.6
  at -13.4, a.hurry beside them -3.1 at -15.6; a road game asked for 85 lines, a.loud among them, none missing.
  Checked: fingerprint unchanged, careers, exhibition, drills, a drawn road game with every pose finite, gait slide
  1 cm, audit empty at 320x568 and 390x844 with and without the 34 px strip.
- 04:27 Automatic run: kick and punt returns for a receiver's career. A receiver is the returner (hub switch "Special
  teams": Return kicks / Offense only, on by default; `C.kr`, passed as `kr` to `startGame`). Their kickoffs are now
  played live in a career when you return (`startCall`), with you as the deep man (`beginKickoff` swaps you and the
  other receiver, so you keep your number, ratings and look) and the "YOU" marker on you. Their punts: the simulated
  drive stops when the computer calls a punt (`simDrives` keeps it as `G.liveP`), the banner says "JAX punt · get
  back deep", and the punt is played live with you fielding it (`asHero` dresses the free safety as you; your hands
  lower the muff chance; Fair catch works as in exhibition; the brief says "Punt return"). Returns are counted
  (`retStat`: kr, kry, pr, pry, krtd), shown on the game line ("6 ret, 97 yds") and in the stats tab, and pay XP
  (2 a kick return yard, 3 a punt return yard, 160 a return touchdown). A fumble on a return that they recover takes
  you off returns for the rest of that game. The play tag reads "Kick return" while one is live. Measured, test bot
  (no steering): 4-6 returns a game, kickoffs about 16 yards a return, punts about 7. Checked: fingerprint
  unchanged, careers (QB and WR), exhibition, drills, a drawn career game with every pose finite, the switch on the
  hub, audit empty at 320x568 and 390x844, no console errors after a reload.
- 05:52 Automatic run: the returner, the rest. Returner trust on the hub under Special teams (`C.rt`, starts at 60;
  after a game `retAfter` adds (kick return yards - 21 a return) / 5 + (punt return yards - 8 a return) / 2.5 + 10 a
  return touchdown, held to -12..+15). A return fumble they recover (`G.my.krf`) costs 20 and sits you down for two
  games (`C.krOut`), trust under 30 for one; back at 40 at least. The results card says so, the hub shows "sitting" and
  how long. League leaders: "Return yards" for a receiver (`CATS.WR` takes a fifth field, the job whose numbers it
  shows; `starter(i, 'KR')` gives every team a returner with about the chances a career returner gets: 2.8-4.4 kick
  returns and 1.4-3 punt returns a game at 3-minute quarters). Career high: kick return yards (`HIGHS.kry`, called
  from 40). Booth: `punt.big` (play-by-play, two takes, for a punt return of 15 or more) and `a.ret.me` (the analyst,
  two takes, after a long return by the career player), recorded on the local Kokoro model; the voice tool flagged
  none. Measured: punt.big peaks -2.6 dB at -14.5 RMS, a.ret.me -3.5 at -15.2, kick.big beside them -3.2 at -16.1; two
  receiver games asked for 131 lines, a.ret.me twice, none missing. Forced test: a return fumble in game 1 took trust
  60 to 36 and sat the receiver for games 2 and 3 (no returns), back in game 4 at 40 and up to 54. Checked:
  fingerprint unchanged, careers (QB and WR), exhibition, drills, audit empty at 320x568 and 390x844, no console errors.
- 06:23 Automatic run: pre-snap motion, the first part. `planMotion(kind)` picks a receiver (X, Z or a slot, six yards or
  more outside the ball, never the ball carrier) and a kind: 'zip' (in toward the formation, sets 1.6 yd off the
  line), 'across' (behind the line to the other side, at the spot with the most room) or 'jet' (85% of his speed, at
  most 8.5 yd/s). He steps back off the line first and passes behind a quarterback under center (3.2 yd deep) or in
  front of one in the shotgun (2.2). `motionStep` moves him in the 'pre' state like `jogIn` does (speed, stride),
  rebuilds his route every frame from where he is (`mkRoute` picks the side from his x, so a man who crossed runs it
  to his new side) and moves the defender who has him in man coverage along with him at his own depth; in a zone
  nobody follows, and a quarterback the user controls gets the read as a toast ("Man coverage · #24 went with him" /
  "Zone · nobody went with him"). At the snap his route is built once more, he keeps his speed, and his alignment
  and his defender's become where they are. The computer's offense and a career receiver's coach use it on 33% of
  snaps (`Math.random`, only when !AUTO, so the fingerprint is identical); the automatic snap waits for him (set, or
  a jet 1.5 yd past the ball; 7 s at most). The user's quarterback has a Motion button (M, controller X), across on a
  pass and a jet on a run, once a play; a career receiver sent in motion reads "You go in motion first" in the brief.
  Measured: in an exhibition the computer moved a man on 5 of 16 snaps (3 zip, 1 across, 1 jet), the man defender
  ended 0.0 yd from him, the jet was snapped 1.5 yd past the ball, snaps came 2.2-4.6 s after the break; a receiver
  career's coach used it on 4 of 10 snaps, twice on the user; every route point finite; a drawn game posed the moving
  man in a stride with every pose finite. Checked: fingerprint unchanged, careers (QB and WR), exhibition, drills,
  audit empty at 320x568 and 390x844 (the snap pad holds five buttons in two rows), no console errors.
- 06:51 Automatic run: pre-snap motion, the second part. Motion is now a path of points (`pts`, `i`), so 'orbit' fits:
  a slot in a shotgun formation with nobody straight behind the quarterback runs in front of him, round behind him at
  about eight yards and back toward his own side; the snap comes as he comes round (point 4 of 6). A zone now slides
  instead of standing still: with no man defender on him, the deep zone players move 2.6 yd toward where he is going,
  the safeties 1.8, the linebackers 1.3, the corners hold (less for a zip or an orbit), zone centres included, in step
  with how far he has gone; the quarterback's read says "Zone · the safeties slid over". The Jet Sweep is run from jet
  motion in every watched game, the user's included: the runner is in motion when the play starts, the snap comes 3.2
  yd before he reaches the quarterback (automatic, whoever is the quarterback), the sweep path drops the points he has
  run past, and the handoff comes as he flies by (within 1.8 yd, or 0.5 s). Measured: 24 user jet sweeps by the test
  bot (no steering) gained 9.9 a carry, the same play simulated without motion about the same (`lab`); in a 10-minute
  exhibition the computer moved a man on 39 of 134 snaps (16 across, 9 zip, 11 jet, 3 orbit), every orbit snapped at
  7.8 yd deep behind the quarterback, the zone slid on every motion without a man defender, the man defender followed
  on 6, every position finite. Checked: fingerprint unchanged, careers (QB and WR), exhibition, drills, audit empty at
  320x568 and 390x844, no console errors.
- 07:20 Automatic run: the formation shift, which finishes pre-snap motion. `planShift` lines the offense up in another
  formation with the same men (single, pistol and slot share theirs; gun, empty and bunch theirs), either way round,
  or in the mirror of the called one, keeping only the men who move 1 to 12 yards (two at least; it tries every
  option and picks one at random). `shiftStep`: once the quarterback has called it and everybody has stopped, they all
  move at once (jog speed held to 3 yd/s and 70% of each man's speed), then set for a full second ('from', 'move',
  'set', 'done'); the corners walk out over whoever is outermost the whole time, at up to 6 yd/s. The computer's
  offense and a career receiver's coach shift on 12% of snaps (a formation that cannot shift sends a man in motion
  instead), and the automatic snap waits for the second set. A career receiver who moves reads "The offense shifts
  first" in the brief. The End Around stays a true end around (the receiver starts after the snap): it is not a
  motion play. Measured, a 10-minute exhibition: 11 shifts on 120 computer snaps (slot to single 3, slot to pistol 3,
  mirrored heavy and trips, bunch or empty to gun, bunch to empty), 2 to 4 men each, set for 1.0 s every time, the
  corners 0.0 yd from the outside men at the snap, every man at his spot; motion on 40 more. Checked: fingerprint
  unchanged, careers (QB and WR), exhibition, drills, audit empty at 320x568 and 390x844, no console errors.
- 07:54 Automatic run: the coin toss call. `G.toss` (`mine`: you are a captain, so every exhibition and season game and a
  career once you start; `coin`, `call`, `win`, `choice`). The toss scene now waits at midfield (`sc.hold`, which stops
  the scene clock) for "Heads / Tails" before the referee flips it, and again after the coin lands if you won it, for
  "Receive / Defer"; the question hides the scene's tap-to-skip layer under it (the audit flagged the two overlapping).
  A scene skipped early, or cutscenes turned off, ask the same questions in a 'toss' state (`tossDone`). The computer,
  and your own captain when you are not one, defer 70% of the time. `tossApply` sets `G.first` (who receives now; the
  second half already kicks to the other side) and respots the kickoff; the matchup card says "won the toss ·
  deferred" or "will receive". The referee's line has a new form, `ref.defer` ("The {team} have won the toss, and have
  deferred to the second half."), recorded for all 32 teams on the local Kokoro model (3.2-3.7 s each, none flagged;
  the pack is 8.2 MB, 832 clips). Measured: ref.defer.ATX peaks -2.8 dB at -18.3 RMS, ref.toss.ATX beside it -3.3 at
  -17.9. Exhibition no longer always opens with you receiving. The test bot calls heads and receives (`H.bot` clicks
  `#tsH` and `#tsR`). Checked: the three outcomes (lost the call: they chose; won and deferred: they receive first;
  won and received), a skip before the call, fingerprint unchanged (simulations keep the old coin), careers (QB and
  WR), exhibition, drills, audit empty at 320x568 and 390x844 including both questions; the console showed only the
  test pane's "AudioContext encountered an error from the audio device" after long runs, as two earlier runs in this
  log noted.
- 08:34 Automatic run: more penalties, the first part. Watched games only (`watched()`: not in simulations, so seeded runs
  are unchanged; `Math.random`, never the game's generator). `finish` is now a wrapper round the old one (`finish0`):
  after the play is settled it enforces a foul the play carried, unless a flag during the play already decided it
  (`ps.flagged`, set by `flagAfter`). Roughing the passer: a rusher within a yard of the quarterback in the half second
  after the release (`ps.rel`, checked in `tick`), 6% of those. Unnecessary roughness: a defender within 1.4 yd of a
  runner who went out of bounds, 10%. Both: fifteen yards (or half the distance) from where the play ended and an
  automatic first down, let go after a score or a turnover (`lateFoul`). Intentional grounding: the computer's
  throw-away from inside the tackle box, 35% (the officials do not always see it): loss of down, back to where he
  threw it or ten yards, the farther (`grounding`). Illegal formation at the snap: 0.4%, five yards on the offense.
  The free play: 1.2% of snaps a defender jumps and the play goes on ("Flag at the snap · free play!"); the state at
  the snap is kept (`freeSnap`: spot, down, score, team stats, your line, the box score, the score log) and afterwards
  the offense chooses: keep a touchdown, take the flag after a turnover or a short gain, keep a first down past the
  five yards; only the real trade-off (more yards and the next down, or five and the down again) is asked, of you
  when you call your offense (a 'decide' state with Accept and Decline, each saying what it gives), and the computer
  keeps a gain of eight or more. Accepting wipes the play from every stat. Seven new referee lines recorded on the
  local Kokoro model (roughing, unnecessary roughness, illegal formation, intentional grounding, "Fifteen yard
  penalty.", "The penalty is declined.", "Loss of down."), none flagged; the pack is 8.3 MB. Measured: ref.rough peaks
  -2.9 dB at -20.0 RMS, ref.fifteen -3.3/-20.3, ref.decl -3.7/-20.1, ref.ground -2.7/-19.6, ref.hold beside them
  -3.0/-21.6. In a game of 15-minute quarters (336 snaps) at the first settings: 4 roughing calls (too many, so 15% became
  6%), 2 free plays, 1 illegal formation; each roughing call moved the ball fifteen past where the play ended with a
  first down. The first version of the roughing check (a defender within 1.3 yd at the release) never fired in 162
  throws, so it moved to the half second after. A staged free play: a 10-yard completion on second down, accepted,
  left first and five, five yards up, with the completion gone from the team stats. Checked: fingerprint unchanged,
  careers (QB and WR), exhibition, drills, audit empty at 320x568 and 390x844 and on the staged question, no console
  errors. A test that forced Math.random to a constant hung the page (a booth take picker loops until it draws a
  different take): never stub Math.random to a constant in this game.
- 08:38 By hand (the owner, awake: "keep working hard"): the rest of the penalties. Facemask: 1.2% of tackles on an
  offensive ball carrier, enforced like roughing (`lateFoul`). Defensive holding: 1.5% of throws to a receiver
  (`ps.dhold`, the state kept at the throw): five yards from the old spot and an automatic first down with the play
  wiped from the stats, or declined when the play was a touchdown or a first down farther on (`defHold`). A
  throw-away for the user's quarterback: an Away button on the pass pad (Z, controller LB) throws it out of bounds;
  from inside the tackle box it can be flagged for grounding like the computer's. Two referee lines recorded
  ("Facemask, defense.", "Holding, defense."), none flagged. Measured in three quarters of 15 minutes: facemask 2,
  defensive holding 1, roughing 2, grounding 1 (the test's own throw-away from the pocket), illegal formation 1, a
  free play 1. Checked: fingerprint unchanged, careers (QB and WR), exhibition, drills, audit empty at 320x568 and
  390x844 with the pane in front (run in a background tab its timers stall and a fading banner is reported on every
  screen), a drawn game with every pose finite; the console showed one three.js "getUniforms" error during the
  audit's viewport switch (a lost graphics context in the test pane; none in a drawn game after a reload).
- 08:50 Automatic run: roughing the kicker, and injuries for a career. Roughing the kicker: 1.2% of punts and field goals
  in watched games (`ps.rk`, the state kept at the kick); the kick and any return are wiped, the kicking team gets
  fifteen yards from the old spot and a first down (`roughKick`); a field goal that was good stands (declined). One
  referee line recorded. Staged: a punt from the 58 became first and ten at the 73 for the punting team. Injuries
  (career.js): after a game 7% of the time you are questionable for the next one (`C.inj`: a sore ankle or tight
  hamstring takes 4 or 5 off speed, a bruised shoulder or jammed finger 4 off arm power, accuracy or hands; `hero()`
  applies it, the next-game card says so, and it clears after that game). The opponent's injury report (`oppInj`,
  drawn from the season, week and team so it reads the same every time): one week in four a starter is out
  (quarterback 4 overall, anyone else 2), shown on the card and taken off their rating for that game. The first seed
  never produced one: this generator's first numbers barely move between neighbouring seeds, so the seed is now
  multiplied through and three numbers are thrown away. Checked: fingerprint unchanged, careers (QB and WR, one game
  played questionable), exhibition, drills, audit empty at 320x568 and 390x844 and on a hub showing both lines.
- 09:19 Automatic run: shaken-up players. After a tackle in a watched game (0.8%, never a career player's own man, two at
  most at once) the ball carrier stays down (`shaken`): the dead ball lasts 2.6 s longer, the clock waits, the banner
  reads "Injury timeout · #29 Nakamura is shaken up · Petrov comes in", and the roster slot is played by a
  substitute (another name and number, 97% of his speed, six points lower) for the next three to six scrimmage snaps
  (`G.hurt`, counted down by `healStep` in `setupPlay`); then the starter is back with a toast and a cheer. Four booth
  lines recorded (`inj.down`, `inj.back`, two takes each), none flagged. Measured: at the first rate (1.2%) a game of
  15-minute quarters had four (a running back twice, a quarterback, another back), each replaced on the field by the
  named substitute and each back within the quarter or two; the rate came down to 0.8%. inj.down peaks -3.3 dB at
  -14.4 RMS, inj.back -3.0 at -16.0. Checked: fingerprint unchanged, careers (QB and WR), exhibition, drills, audit
  empty at 320x568 and 390x844.
- 09:47 Automatic run, the last of the night (a short one): the tackler can be the man shaken up (35% of the time,
  `p0.tackler`), so defenders are replaced too. A game of 15-minute quarters had three: a quarterback and both outside
  linebackers. No screen changed, so the interface audit was not rerun (it was empty at 09:19). Checked: fingerprint
  unchanged, careers (QB and WR), exhibition, drills.
- 17:10 By hand (the owner: "no more additions but focus on improving ui with no regressions"): an interface pass. The
  career hub repeated its settings (difficulty, special teams, quarter length, celebration) under every tab; they are
  now one "Game settings" card that says the current choices and opens on a tap (rendered only when open: a folded
  `<details>` still gave the audit buttons under the ones below it). The hub is about 600 px shorter. The Away button
  on the pass pad is smaller, dashed and set apart from the receiver letters. Checked: fingerprint unchanged, careers
  (QB and WR), exhibition, drills, audit empty at 320x568 and 390x844 including the open settings card, no console
  errors. Until the owner says otherwise: interface work only, no new features.
- 17:23 By hand (the owner: stale cards, "especially if u skip make it work", and the kickoff "more like the normal 3
  point kicks"). Cards: every snap and kickoff has a number (`G.pn`); a card scheduled after a play (`later`: top
  speed, completion probability, a career high, the quarter's team stats, the scores around the league) is dropped if
  the next play has been snapped or the ball is live when its time comes (the league scores wait for the next huddle
  instead). `clearCards` takes the last play's banner and note down when the game moves on (`next`, so also after a
  skipped replay) and everything, the broadcast card too, at the snap. Kickoff: the same timing bar as a field goal
  ("swipe up, or stop in the green"); the green's middle is a deep straight kick, the edges short and wide. The Kick
  button had never worked on a kickoff (the 'pre' check returned before its branch), only the swipe or the 8 second
  timeout did. Measured: stopped in the green the ball came down 8 yards deep in the end zone (touchback), at the
  edge on the 14 and 10 yards off centre; a banner up at the whistle was down by the next snap, with a card forced on
  too. Checked: fingerprint unchanged, careers, exhibition, drills, audit empty at 320x568 and 390x844 and on the
  kickoff bar, no console errors.
- 17:39 By hand (the owner: the press conference "is the same 3 questions and answers every time", and "improve
  character models and field"). Press conference (media.js `press`): each of the three slots now draws from the
  topics that fit the game, each with two or three wordings and one or two answer sets: your day (great, player of
  the game, bad, a grade, two touchdown catches, drops, return yards, interceptions, three touchdown passes, your
  running, accuracy), the game (a loss, a skid, a close one, a blowout, a win, a streak, a road win, primetime, the
  playoffs, playing hurt, a tie; the rival and a role change still come first), and what is next (the next opponent
  six times in ten, where the callouts live, else the fans, the coach, what you are working on, being a rookie, the
  contract, the race). The career passes the facts (`away`, `prime`, `inj`, `streakW`/`streakL`, `season`, `left`)
  and remembers the last seven topics (`C.pressSeen`) so they are passed over while others fit. Five test games
  asked fifteen different questions. Field (render3d `paintField`): the texture is 1792 wide (was 1280), bands mown
  both ways with a light across each, mower lines and more grain, arrows beside the yard numbers, end zones with a
  diagonal weave and edged lettering, the midfield disc inside a second-color ring with edged letters. Figures: the
  number texture is twice the size with a stitched edge, and the shoulder pads carry small numbers (`f.tv`, which
  wear whatever the big number wears). Measured: 60.7 frames a second in the pane, a drawn game with every pose
  finite, gait slide 1 cm and sink 0.2 cm as before. Checked: fingerprint unchanged, careers, exhibition, drills,
  audit empty at 320x568 and 390x844, no console errors. Not done: the body shapes themselves (the skinned body is
  still its own project).
- 18:14 By hand (the owner: "keep going on the body shapes"). The limbs are one recipe each at two finenesses (`mkThigh`,
  `mkShin`, `mkUpperArm`, `mkForeArm`, `mkHips`, `mkNeck`, `cleat(seg)`), so the gameplay model has the close model's
  muscle instead of plain tubes: quadriceps and hamstring on a thicker thigh (0.116 to 0.124 at the top, was 0.108),
  a calf that swells 2.4 cm behind the shin, biceps and triceps, a seat on the hips, real cleats with a toe and heel.
  Both models: the torso tapers harder (waist 0.176, chest 0.247, more chest and back), the neck is thicker, the
  sleeves a little wider for the arm. Joints did not move, so every pose is as it was. Measured: gait slide 1 cm and
  sink 0.2 cm at 8 yd/s (1.5 and 0 at 2), tackle hands 9 cm from the runner with nothing inside him or under the
  turf, block hands 3.5 to 10.5 cm with chests 11 cm apart, the leap as before, a drawn game with every pose finite,
  60.3 frames a second three times (one reading of 44 came straight after a long synchronous test). Checked:
  fingerprint unchanged, careers, exhibition, drills, audit empty at 320x568 and 390x844, no console errors. Still a
  jointed body, not a skinned one: elbows and knees are balls between rigid parts.

- 2026-11-13 20:20. The owner: "allow u to go for it on 4th down instead of field goal, also don't skip over
  opponents plays, show it and allow u to fast forward or skip it". Both are career changes (an exhibition already
  lets you call anything on fourth down, and you play its defense). game.js: `startCall` no longer hands the other
  unit's drives (or a drive you sit out) to `simDrives`; `watchPlay` plays each snap live with nobody under your
  control (`G.watch`, `G.wd` keeps the drive's start for the result line), the snap comes after 1.7 seconds, and their
  kickoffs to a team whose returner is not you are played too. The pad shows Skip drive and Fast fwd (`watching()`,
  pad kinds watch/watchF/watchK/watchKF; keys F and K; controller A and B). Fast forward is three steps a frame and
  no replays, saved as `SET.wff`. `skipDrive` finishes the play in flight unseen and hands the rest to
  `simDrives(own, res)`, which sums the whole drive up as before; on a kickoff it takes the touchback spot. Fourth
  down: when the coach's call is a kick, `ask4th` offers Kick it / Go for it (`G.go4` makes `callPlan` leave the
  kicks out; a quarterback then gets the usual sheet, a receiver gets the coach's play). The test player skips
  watched drives unless `window.H_WATCH` is set, and kicks on fourth down. Checked: fingerprint unchanged; careers
  with every drive watched and with every drive skipped, exhibition, drills, no errors; audit empty at 320x568 and
  390x844 including the new pad and sheet. Ten-game samples put the opponents' scoring in the same range watched or
  skipped (13 to 25 a game). Not judged by eye at real speed: the test pane was hidden and drew a frame now and then.

- 2026-11-13 21:10. Bug test asked for by the owner ("bug test with different careers and such"); no game bug found,
  nothing in the game changed. A random test player ran 4 games for every one of the 32 teams (quarterbacks on the
  odd ones, receivers on the even), watching drives, tapping Skip drive at random moments (before the snap, in flight,
  between plays, on kickoffs), toggling fast forward, and going for it on fourth down between 20% and 100% of the
  time, with every fifth career skipping everything as before. Each step checked the ball spot, down, clock, score
  and every player's position for a bad number, and for a state that stops moving: none. Also clean: games drawn
  every 25 steps (no render errors), one whole season each for a quarterback and a receiver with every drive watched
  (one reached the conference final), two seasons with drives skipped, the play clock running out on the fourth-down
  question (delay of game, then it asks again), and the fingerprint. One thing about the tests themselves: with sound
  on, a page that plays more than about 80 stepped games in a row freezes or crashes, because thousands of sounds are
  started within seconds of real time and never get to finish. It did not happen with `PG.SET.snd = false` and
  `PG.SET.ann = false` (48 games), or in short runs with sound on. Long stepped runs should turn sound off first.

- 2026-11-14 00:30. The owner: "keep improving". Three things on the watched drives, nothing new elsewhere.
  (1) On a drive the coach sat you out for, the man on the field still carried your name and number, in the booth's
  calls and the box score too: `startGame` now keeps the roster's own player at your position as `G.bench`, and
  `setupPlay` puts him in for those drives. (2) The card beside the watch buttons counts the drive (`watchLine`):
  whose it is, the play number and the yards so far; on the sideline it names the backup. (3) The watch pad has its
  two first-time tips (the drive buttons, and the kickoff's Skip), shown with fast forward on as well. Checked:
  fingerprint unchanged; six watched career games with no error and never your name on the field while sitting;
  careers, exhibition, drills; audit empty at 320x568, 375x812 and 390x844.

- 2026-11-14 01:00. The owner: "yes tidy up things now layout and ui". Interface only. (1) Before the snap, Snap is
  now the corner button under the thumb with Audible beside it (it used to sit left of Audible); Flip, Hard count and
  Motion stay in the row above. (2) Career hub: XP to spend and the contract share one row (`.xp2`), the coach's note
  and his word on your press conference are one card, and Practice and Play game sit side by side (`.pg2`), so Play
  game is about 90 pixels higher on the page. Checked: fingerprint unchanged, careers and exhibition clean, audit
  empty at 320x568 and 390x844 (the contract text does not clip at 320).

- 2026-11-14 02:10. The owner: "focus on speed and loading with no regressions". Measured first, then three changes.
  (1) Voices: half of the 8.5 MB pack was the 32 teams' own lines, and a game uses two teams. `tools/voice.py` now
  writes `audio/vo.pack` (the lines every game uses, 4.2 MB) and `audio/vo/TEAM.pack` (about 140 kB each; a clip's
  fifth index entry names its pack). `audio.js`: `booth.loadPack`, `has`, `teams`; `startGame` and draft day ask for
  the teams they need (`PG.audio.voTeams`); a line whose pack has not arrived is left unsaid and the pack asked for;
  a pack that cannot be fetched is retried after twenty seconds and never switches the booth off. A game now
  downloads about 4.5 MB of voices instead of 8.5. The packs were split from the existing recordings byte for byte
  (nothing re-recorded); the one-file build carries all 33 inside it as before. The clips' words left `js/vo.js`
  (nothing read them): 87 kB to 44 kB. (2) Drawing: about 280 of a frame's 400 draws were jersey lettering, one draw
  for each number, name and shoulder number on 48 figures, and the two-sided numbers were drawn twice. Numbers now
  draw in one pass (`forceSinglePass`), and lettering under a pixel and a half tall on screen is left out
  (`writeFigure`, only while the game's own camera draws; `PG.r3d.lodTest(false)` turns it off to compare). From the
  quarterback's view: 400 draws to about 140, and the frame's drawing time on this Mac from about 3.0 ms to 1.0 ms.
  The players' chest numbers stay; what goes is under two pixels. Cutscenes keep every letter (44 of 44 shown).
  (3) `index.html` opens its connections to the font and library hosts early. Checked: fingerprint unchanged;
  careers, exhibition, drills; a watched game drawn every 20 steps with no error; audit empty at 320x568 and 390x844;
  a common line, a team line and a referee line measured at their old levels from both builds; every pack's size and
  three clips from each decoded (99 of 99); a missing pack leaves the booth ready. Not measured: a real phone, where
  the saving in draws should matter more than it does here.

- 2026-11-14 03:20. The owner: "work on proper animations". Two from the Round 21 list, drawing only (`render3d.js`,
  `poseFor`). (1) The quarterback's drop and set. Going back he is turned about sixty degrees to his throwing side
  with the ball up at his back shoulder and his eyes downfield, in crossover steps (`gait.base` cut so the feet
  cross); the steps are counted: the distance to his spot is shared out as three steps from the shotgun, five from
  under center, seven on play action (`f.dropStep`, passed to `stridePhase`; this playbook's quarterbacks all line up
  four to eight yards deep, so in practice it is the three-step drop). When he stops he sets: a throwing base by
  `legIK` (front foot at the target, back foot behind, knees bent, a little bounce), body a quarter open, the ball
  nearer the throwing shoulder. Scrambling forward and the wind-up are as they were. (2) The stiff arm goes to the
  man: the nearest defender on his feet within 2.4 yards who is not behind him. The chest turns part of the way and
  the hand is solved onto his shoulder pad with `armIK`; a man on the right gets the right hand and the ball goes
  under the left arm; with nobody there, or the man behind, it is the old locked-out arm. Measured with everything
  frozen and a defender placed round the runner (`PG.r3d.handOf`): the hand ends 0.4 to 0.6 yards from his chest
  centre at the side and in front (the figures are drawn 1.6 times life size, so that is on his pads), where the
  old arm pointed the same way whoever was there. Something learned: a positive chest turn (`CHRY`) is to his LEFT.
  Checked: fingerprint unchanged (drawing only); gait 1 cm slide and 0.2 cm sink, tackle hands 9 cm, block and
  leaping catch as before; two watched career games drawn every 15 steps (5,743 frames) with no bad pose and no
  error; careers, exhibition, drills. Seen as frame strips from the side and from above, not in motion. Next on the
  list: the toe tap at the sideline, the form tackle as a paired animation, then the skinned body.

- 2026-11-14 04:00. The owner: "keep improving things add more small details". Four, all drawn only and never in
  simulations. After the whistle somebody says it with his arms (`gesture()` in game.js picks the man and stores
  `ps.gest`; `poseFor` draws it from 0.25 to 1.65 seconds after the whistle): a first down, and the nearest teammate
  on his feet (or the runner, if he stayed up) points upfield; a pass broken up, and the nearest defender waves it
  off with both arms; a sack, and a defender beside it flexes. And the quarterback, set in the pocket, pats the ball
  about once a second. In three watched games: 18 points, 5 flexes, 1 wave. Checked: fingerprint unchanged; gait,
  tackle, block and leaping catch as before; two watched career games drawn every 12 steps (6,130 frames) with no bad
  pose and no error; careers, exhibition, drills; audit empty on the career and exhibition games at 390x844. Seen as
  three small stills, not in motion.

- 2026-11-14 05:00. The owner: "research what madden has and add more things from it". Read up on the current
  game's feature list and controls (its career mode's short-term goals, relationships and trade requests; on the
  field: pump fake, quarterback slide, pass protection slides and max protect, hot routes, fake snap). Already here
  under our own names: hot routes, the hard count, motion, the throw-away, trade requests, coach trust, game goals.
  Built now, as plain football and with no names or marks taken: (1) the pump fake (`pumpFake`, Pump on the pass
  pad, B on the keyboard, LT on a controller): 0.42 seconds in which he cannot throw; it is sold to the shortest
  route, and zone defenders near that receiver may drive on him for about half a second (`d.fakeT`, `ps.fake`,
  `zoneAI`), good coverage men less often; once every second and a half; the computer never pumps. (2) the
  quarterback's slide (`qbSlide`, pad kind `carryq` with Slide where Hurdle was, N, controller Y): past the line he
  gives himself up, the ball is dead there, with no fumble and no chance of being shaken up. Drawn in `poseFor` (the
  arm cocks and comes back; he goes down on his back). In a staged test eight pumps drew six bites, a throw was
  refused during the pump and allowed after, and a slide four yards past the line ended the play there. Checked:
  fingerprint unchanged; careers, exhibition, drills; audit empty at 320x568 and 390x844 with the new buttons.
  Not built from the list: pass protection calls (slide left or right, max protect), which need the line's blocking
  assignments reworked; relationships with teammates and fans.

- 2026-11-14 06:30. The owner: "Yes keep working" (pass protection calls). Two things, and the second CHANGES PLAY.
  (1) Pass protection, before the snap on a pass (`protect`, `setProt`, Protect on the pad, O, controller LT): Base,
  Slide left, Slide right, Max protect. A slide re-makes the line calls with every lineman counted 1.6 yards over
  (`lineCalls`, now its own function) and biases free blockers that way; Max protect takes the routes off the backs
  and the tight end so they block, and re-letters the receivers. `PG.dbg.lab(play, n, { prot })` measures a call.
  Seeded, 300 snaps each: a slide changes who comes free (Curl Flat against Man Blitz, sacks 144 base, 133 left,
  125 right; Skinny Post against Man Blitz, 0 base but 121 and 152 with a slide: the wrong slide costs you), and Max
  protect lifts completions against zone (67% to 85% against Cover 3) but can backfire against a man blitz, because
  the men covering the backs come too. The computer and simulations stay on Base.
  (2) Found while measuring: receivers ran two or three yards past every hard break, so a ball thrown to the break
  was "overthrown" every time. In 160 seeded snaps of eight plays the computer completed 1 of 116 hitches, 0 of 42
  in-routes and half its outs; the same throws from a person missed the same way. Fixed in three places:
  `followRoute` throttles down into a sharp turn (and records it as `p.cut`), `lead` charges a break for the ground
  it costs, during it and for 0.7 seconds after. Now hitches 76 of 82, ins 23 of 38, outs 100 of 138. That lifted
  completions in `H.sim` from 57% to 67%, so the base catch chance in `resolvePass` came down from 0.96 to 0.9:
  24 games now give 59% completions, 2.1% interceptions, 16.0 yards a completion, 41.9 points a game (before: 57%,
  1.8%, 15.8, 45.4). An attempt to also pace the receiver to arrive with the ball was dropped: it took completions to
  87%. The fingerprint changed, as it must, was checked to repeat, and was re-pinned (the old one is kept as
  `pg.fingerprint.before-routes` in the test browser). Checked: careers (4 games each), exhibition, drills with the
  usual star counts, audit empty at 320x568 and 390x844 with the sixth pre-snap button.

- 2026-11-14 07:30. The owner: "improve". Max protect did not protect, so it was made to. Timed properly this time:
  `PG.dbg.lab(play, n, { prot, hold: true })` has the quarterback keep the ball and reports how long the protection
  lasted (`t`), who got him (`by`) and whether the extra blockers ever blocked (`extra`). Before: the back kept in
  stood idle on 40 snaps of 40 (every rusher was already "claimed" by a lineman, so he had no man, and when he had
  one he chased him and was run past), and the defenders who had the backs in man coverage followed them into the
  backfield. Now a man kept in (`p.stayIn`) helps on a rusher who is still coming free and meets him two yards in
  front of the quarterback (`blockAI`); of the defenders left with nobody to cover, one in five rushes and the rest
  sit in a short zone (`ps.dogs`, undone when the call changes). Over three plays and six defenses, 80 seeded snaps
  each, protection lasted 2.95 seconds on Base and 3.26 on Max protect; against the Overload blitz 1.8 became 3.2 to
  3.3. The extra blockers blocked on about 95% of snaps. Base protection, the computer and the simulations are
  untouched: fingerprint unchanged. Slides still mostly decide WHICH rusher comes free, not how soon. Also looked
  into white rings seen on the field in test stills: they are the tackle effect, which only expires on drawn frames,
  piling up when a test steps the game without drawing. Not a game bug. Checked: a career game calling Max protect
  and slides on every pass (4 and 9 snaps) with no error; careers, exhibition, drills; audit empty at 390x844.

- 2026-11-14 09:00. The owner: "add more customization of character colors and such, add more to social".
  (1) Your look, a folded card on the career hub (`LOOKS`, `lookHtml`, `C.look`): skin tone (five), gloves (twelve,
  or none), cleats (eleven), socks, visor (dark, clear, mirror, team and four colors), facemask, arm bands (or none).
  No yellow in the lists. `hero()` carries it as `x.look`; render3d.js `lookColors` lays it over the team's kit on
  the field and on the card's portrait (`portrait(team, home, num, look)`); the backup who plays your sat-out drives
  wears the team's kit. Drawing only. (2) Social: a weekly post (`socialPost`: thank the fans for followers, hype
  the next game for hype, shout out a teammate for a point of coach trust; your post lands in Mentions with two
  replies), and a Messages tab (`dms`): each week three direct messages about your last game from home, your agent
  and a teammate, and one from your rival in the week you play him. Messages are flavor; the post is the only part
  that changes numbers. Checked: fingerprint unchanged; a look chosen in the hub seen on the field in a close still;
  a whole receiver season with every drive watched; careers, exhibition, drills; audit empty at 320x568 and 390x844
  with the look card open, the composer, and the four Social tabs.

- 2026-11-14 10:00. The owner: "improve more things add more details". Two, drawn only. (1) A towel: a new optional
  body part (`towel` in `PART_DEFS` and `GEO`, on the pelvis, shown through `f.extra` like the caps and hair) and a
  Towel row in Your look (none, white, black, the team's colors, red, blue, pink). The first version sat inside the
  hips and showed as a sliver; it was moved out. Seen on the hub card and on the field. (2) The toe tap: a pass
  coming down within 2.2 yards of a sideline has the receiver get both feet down together on the field side, up on
  his toes with the heels lifted, leaning out over the line (`f.tap`, set in the catch and blended over his stride
  for a third of a second; `PG.r3d.tapOf(i)` reads it). One in a watched game, seen in a still. Also confirmed, with
  nothing to change: the look already follows the player into the walkout scene, since the actor is made from the
  same roster entry. Checked: fingerprint unchanged; gait, tackle, block and both staged catches as before; careers,
  exhibition, drills; audit empty at 320x568 and 390x844 with the longer look card.

- 2026-11-14 11:00. The owner: "add more small details". Five, drawn only. After the whistle (`gesture`, `ps.gest`):
  a made field goal or extra point and the kicker pumps his fist, a miss and his hands go to his helmet ('pump',
  'aw'); an incompletion that was not broken up and the receiver's hands go to his helmet, always on third or fourth
  down and otherwise about one time in seven (`ps.down0`); an ordinary tackle and, six times in ten, the nearest
  teammate turns to the runner, bends and holds a hand down to him ('help', `ge.to`). Before the snap (`poseFor`, the
  stance block): a shotgun quarterback points out a defender as his cadence starts, to a different spot each play,
  and on two snaps in three the middle linebacker spreads his arms to set his front. In four watched games before
  the receiver's share was cut: 45 helping hands, 36 hands on helmets, 7 fist pumps. Checked: fingerprint unchanged;
  gait, tackle, block and the leaping catch as before; a watched game drawn every 10 steps (3,812 frames) with no
  bad pose and no error; careers, exhibition, drills; audit empty at 390x844. Seen as four small stills.

- 2026-11-14 12:00. The owner: "add more small details". Three on the field, drawn only (`render3d.js`). (1) A
  kicking net: two poles and a net 3.6 yards behind each set of uprights (`g.userData.net`), run up only while a
  field goal or extra point is being tried at that end and gone again for the next play. (2) A kickoff tee: an orange
  tee at the kickoff spot with the ball stood up on it, leaning back toward the kicker, instead of lying on the turf.
  (3) A stiff arm with the right hand now has the ball under the left arm (`f.ballL`): it used to be drawn in the
  hand that was fending the man off. The pass already spiralled and a kick already tumbled, so those were left.
  Checked: the net is up for a staged field goal at the right end only and down after it; fingerprint unchanged;
  gait and tackle as before; a watched career game drawn every 10 steps with no error; careers, exhibition, drills;
  audit empty at 390x844 (a first run reported every button "blocked": that was the test's own overlay canvas).

- 2026-11-14 13:00. The owner: "small details add more in places, add cool cut scenes if possible". Two cutscenes
  in every watched game (`SCENES.half`, `SCENES.final` in game.js; cameras in render3d.js `SCENECAM`), skipped like
  the others in simulations, practice and with cutscenes off. Halftime: both teams jog off toward their own ends,
  seen from high in a corner pulling back, the score and who leads on the caption; then the halftime sheet as
  before (`next()` plays it before `showHalf`). The final whistle: the two leaders (you, in a career, and their man
  at your position) walk to midfield and shake hands while the camera comes in from wide; the winners celebrate
  behind their man, the losers turn and walk off, a tie gets applause from both sides; the home crowd cheers a home
  win, and there is confetti when the win at home is yours; then the final screen (`endGame` plays it before
  `G.onEnd` or `showFinal`). Halftime only shows when the half ends on a play you watch: a half that ends inside a
  skipped drive goes straight to the sheet, as before. Checked: both seen in stills (the first handshake still had
  the teammates out of frame, so they were moved in behind their man); fingerprint unchanged; careers, a whole
  quarterback season, exhibition, season mode, drills; audit empty at 390x844 through all four game types. The test
  tab crashed once after that whole batch had finished and reported; a reload ran clean.

- 2026-11-14 14:00. The owner: "apart from cut scenes, what other small details can u add, and apply them". Five,
  drawn only. (1) Long sleeves in the snow: the arms have their own color key now (`arm`, bare skin unless set), and
  in a snow game about three players in five wear white or black sleeves under the jersey. (2) A Sleeves row in Your
  look (none, white, black, the team's colors). (3) Every quarterback wears a play-call wristband on his left forearm
  (`playband`, an optional part like the towel; `gearOf(p)` picks a player's optional gear). (4) The stadium board's
  bottom line now names the big ones while the play is dead (first down, sack, interception, a kick good or no good,
  fumble, safety, turnover on downs, touchback, pass broken up), not only touchdowns. (5) A hit kicks up a few specks
  of turf with the white ring (snow, when it is snowing). Considered and left: eye black (too small behind the
  facemask to place blind), an official's flag on the turf (the owner's no-yellow rule), breath in the cold.
  Checked: sleeves, the wristband and the linebacker's signal seen in a snow-game still; seven kinds of board message
  came up in one watched game; fingerprint unchanged; gait, tackle and block as before; careers, exhibition, drills;
  audit empty at 320x568 with the longer look card.

- 2026-11-14 15:30. The owner: "add a captains patch ... things do feel a bit cluttered and very text like, though i
  don't want it removed i want more interactive ui with more visuals". Read up on hub design first; the advice that
  kept coming back is progressive disclosure: show what matters now, put the rest one tap away, a card a topic.
  Nothing was removed. (1) Captain's patch: a "C" over a star on the right chest (`f.patch`, `patchMaterial`, hidden
  with the shoulder numbers when too small), worn by each side's quarterback and middle linebacker and by you once
  you start (`p.capt` in `setupPlay`). (2) Career hub, next game: the two teams as badges in their colors with record
  and rating under each (`matchupHtml`), replacing the line of text that carried the same numbers; goals have a
  bullet each. (3) The four tabs have a small picture each (`TAB_ICON`, `.itabs`). (4) Standings (league.js
  `standingsHtml`, so Season mode too): your division is open, the rest of your conference and the other conference
  are folded cards, and last week's other scores are a folded grid of score chips with the winner marked. The Season
  tab went from about 3,300 pixels tall to under 900. (5) Your games is a strip of W/L chips; tap one for its score,
  grade and stat line (`schedHtml`). (6) The trust explanation is a folded line with an (i) (`details.inf`), and
  Edit teams, Ask for a trade and Retire are in a folded Career options card (`#hmore`), like Game settings and
  Your look. The test tools open that card before looking for Retire. Checked with every card opened: the three
  career options, four settings groups, nine look rows, eight division tables, fifteen scores and the game chips are
  all still there. Audit: the first run found the chips 40 wide (now 44), 9 and 9.5 pixel labels (now 10), and the
  longer Snap tip touching the play card in camp at 320 (the sentence added for Protect was taken back out); empty
  at 320x568 and 390x844 after. Fingerprint unchanged; careers, a quarterback season, exhibition, season mode, drills.

- 2026-11-14 17:00. The owner, on doing Stats and Social next: "Yes but improve organization don't automatically
  just hide it with a section thing". So this pass lays things out instead of folding them, and three of the folds
  from 15:30 were taken back out. Stats (`tabStats`): this season's numbers are tiles with the career figure under
  each (`.stl`); the games are a chart of grades, wins in the accent color, over a row a game with the grade as a
  badge (`gamesHtml`); every name on the leader board has a bar as a share of the leader (`ldBar`); the trophies have
  a progress bar and the earned ones come first. Social: messages are a conversation with a round avatar a sender
  (`.chat`), the hype bar has its two thresholds marked under it (25 partners stay, 55 offers come), and followers
  are a line over the last weeks (`folTrend`, from `so.hist`, kept from now on, so it appears after two more games).
  Un-folded: the other seven divisions are small cards two across with record and points for and against (`.dvg`),
  last week's scores are an open grid, the trust explanation is two fact chips and a line, and Edit teams, Ask for a
  trade and Retire are a row of three buttons under a Career heading (the trade still asks twice). Still folded,
  as before today: Game settings and Your look. Checked with counts: 8 divisions, 15 scores, 14 trophies, 10 leader
  categories, every game in the log, and the buttons #edt #ret #trade #hset #hlook #play #prac. Audit: one label
  cut at 320 ("Touchdowns" in a tile; the tiles now say TDs, INTs, Completed), empty after at 320x568 and 390x844
  through every tab and Social sub-tab for both positions. Fingerprint unchanged; careers, a receiver season,
  exhibition, season mode, drills.

### Daytime loop, 2026-11-14 (cron job 735d3840, every 30 minutes until 17:30; the owner is at work 9:30 to 5)
The owner at 02:20: "now work on the game non stop ... every like 5 changes check where u are and what needs to be
worked on, dont add new features or such be faithful to madden and nfl and football, just make it better and more
visually better and such, bug test too and make sure good for mobile". No new features or modes. Each change is
numbered below; after every fifth, a stock-take line says what looks weakest and what the next five are.
Queue (first five): 1 a bug-test sweep after the day's hub work (random players, all four game types, both sizes);
2 the main menu, more visual and better organized; 3 the Upgrade tab's abilities as cards with their state shown;
4 Season mode's hub to match the career's (badges, chips, tiles); 5 a mobile check of load size and draw cost.

- Change 1 (02:40), bug sweep: a random test player played 18 career games on six teams (quarterback and receiver),
  choosing looks at random, tapping every hub tab and Social sub-tab, posting, picking schedule chips, pumping,
  sliding, going for it on fourth down and skipping drives at random, drawn every 40 steps, with the ball spot,
  clock, score and every position checked each step. No error, bad number or stuck state. Nothing to fix.
- Change 2 (02:50), the main menu: each mode has a round picture on the left, and a saved career or season shows the
  badge of the team it is with instead; the four small buttons have an icon each (`MENU_ICON`, `menuBadge`). Nothing
  moved or removed. Audit empty at 320x568 and 390x844; fingerprint unchanged.

- Change 3 (03:05), the Upgrade tab's abilities: the three slots are drawn as slots (what is in each, which are open,
  and the overall rating that opens a locked one), and the abilities are cards two across with the equipped ones
  outlined (`tabPerks`, `.slts`, `.pkg`). Equip and unequip work as before. Audit: a slot's name was cut at 320 (it
  wraps now); empty after at 320x568 with all three slots filled for both positions. Fingerprint unchanged.
  Next: 4 Season mode's hub to match the career's; 5 a mobile check of load size and draw cost; then the stock-take.

- 02:45, asked for by the owner, outside the loop's no-new-features rule: "allow multiple careers / saves and
  eventually we will add multiplayer and a global chat". Careers: up to eight on a device (`career.js`: `SLOTS`,
  `stash`, `switchTo`, `dropSave`, `showSaves`). The career being played stays under `pg.career.v1` as before; the
  others wait whole under `pg.career.slot.<id>` with a list of summaries in `pg.career.slots`, so nothing that reads
  or writes the career had to change. The hub's Career row has a Careers button; the screen lists each one (team
  badge, player, rating, where the season stands) with Play or Continue and a two-tap Delete, and New career, which
  puts the current one away instead of replacing it. The new-career screen links back to the list, and the menu's
  Career opens the list when nothing is being played but careers are saved. Erasing or retiring removes that
  career's slot only. Checked: two and three careers made, switched (the first came back with its XP and game log
  intact), one deleted, one erased; the test tools start a new career through the list; fingerprint unchanged;
  careers and exhibition clean; audit empty at 320x568 and 390x844.
  NOT started, for the owner to decide: multiplayer and a global chat. Both need a server that every player's phone
  talks to (the site is static files on GitHub Pages and cannot hold a connection or a message), so they mean
  choosing and paying for a hosted service, accounts or at least names, and for chat, moderation of what strangers
  type. Head to head could instead be two phones linked directly with no server beyond a free relay for the
  handshake. These are his calls; nothing is to be signed up for or connected without him.

- 03:00, the owner on multiplayer and chat: "i'll do that tmr just set it up for that". Set up, not switched on:
  `js/online.js` (loaded last; `PG.online`) holds what does not depend on the service: an online name and id kept on
  the device, the rules for a chat line (plain text, 140 characters, links removed, one every 2.5 seconds), and the
  adapter a service plugs into (`use`, `connect`, `chat.send/on`, `match.host/join/send/on`). It makes no network
  call and has no screen; with no adapter `ready()` is false and sends are refused. Tested with a fake adapter.
  `docs/ONLINE.md` is the decision sheet for him: phone-to-phone head to head (PeerJS 1.5.5 is on cdnjs) against a
  hosted service, the chat services whose libraries are on cdnjs (firebase 13.3.0, ably 2.30.0, pusher 8.6.0; their
  limits and prices were NOT checked), names against sign-in, and moderation. Nothing was signed up for.

- Change 4 (03:20), Season mode's hub, to match the career's: the next game as two team badges with record and
  rating; pictures on the four tabs; the schedule as a row a game (a W or L badge and the score for the ones played,
  the week's number, opponent's rating and record for the ones to come); the team's totals as six tiles with the
  per-game figure under each. Roster and Start over as before. Audit: "Points against" was cut in a tile (the tiles
  say Points, Allowed, Pass yards, Rush yards); empty after at 320x568 and 390x844. Fingerprint unchanged.
  Next: 5 a mobile check of load size and draw cost; then the first stock-take.

- Change 5 (03:30), a mobile check, measured, nothing changed. Load: the page's own files are 1,004 kB, 318 kB
  compressed (game.js 103, render3d.js 69, career.js 42, audio.js 27), plus the library from cdnjs and, after the
  page is up, the 4.2 MB common voice pack. Drawing at 390x844 on this Mac: 117 to 151 draws and about 339,000
  triangles in play (0.7 to 2.2 ms a frame); cutscenes and the kickoff swap in the close-up model and reach 537,000
  triangles at 105 to 178 draws. Triangles at that level are within what current phones draw; the draws were the
  cost and they came down on 2026-11-14. No change made. Not measurable here: a real phone.
- STOCK-TAKE after five (03:35). Done: a clean bug sweep; the main menu, the abilities, and Season mode's hub made
  visual; load and draw cost measured. Also today outside the loop: multiple careers, the online groundwork.
  Weakest now, by eye: (a) the halftime and final sheets are tables of numbers; (b) the play-call sheet and the
  pause and settings screens have not had the visual pass; (c) Exhibition and Season have had no random bug sweep
  since the new cutscenes and the watched kickoffs; (d) the field and stadium have not been looked at in day, dusk,
  rain and snow since the repaint; (e) the close-up model draws all 48 figures in full detail in a cutscene that
  shows six.
  Next five: 6 the halftime and final sheets as side-by-side team bars; 7 a random bug sweep of Exhibition and
  Season (kicks, onside, two-point tries, overtime, cutscenes on and off); 8 Settings and the pause sheet organized
  visually; 9 a look at the field and stadium in each time of day and weather, fixing what looks off; 10 in a
  cutscene, the bench figures drawn with the plain model or not at all.

- Change 6 (03:50), the halftime and final sheets: the table of team numbers is now the two teams side by side, a
  line a stat (total, pass and rush yards, completions, turnovers) with a bar under it split by their shares in the
  teams' colors (`statTable`, `.stb`); Season and Career result screens use the same function. Total yards is new
  on the sheet (the sum of the two it already showed). Audit empty at 320x568 and 390x844 through Exhibition,
  Season and Career games; fingerprint unchanged. Next: 7 a random bug sweep of Exhibition and Season.

- Change 7 (04:05), a bug sweep of Exhibition and Season: a random player played 11 exhibition games across 22
  teams (one- to three-minute quarters, all three difficulties, day, dusk and night, clear, rain and snow,
  cutscenes on in half), picking random tabs and cards, going for two, pressing every pre-snap and in-play key at
  random and mistiming kicks, drawn every 50 steps with the ball spot, clock, score and positions checked each
  step; two went to overtime. Then three Season games through the audit. No error, bad number, stuck state or
  audit finding. Nothing to fix. The onside-kick sheet never came up (the random player was rarely close late).
  Next: 8 Settings and the pause sheet organized visually.

- Change 8 (02:55 by the clock; the times on changes 1 to 7 above ran about an hour fast), Settings: each group of
  rows (Look, Sound, Rules, League, Help) is one card, and every On / Off setting is a switch with its word beside
  it (`chip` in `showSettings`, `.grp`, `.tog`); the settings with more than two values stay chips. All twenty
  controls are still there under the same ids. The pause sheet was left as it is (four buttons). Audit empty at
  320x568 and 390x844. Next: 9 the field and stadium in each time of day and weather.

- Change 9 (03:05), the field and stadium in each light and weather: day, dusk and night in clear, rain and snow
  were drawn side by side. One thing was off: in the rain the light towers' reflection on the turf was a patch of
  blocks, because the wet surface's ripples came from the lattice noise and its cells showed through the tight
  highlight. The ripples are sums of sines now and the highlight a little wider and softer (`shaders.js`, the turf's
  `uWet` branch): a soft sheen. The rest read correctly (snow dusting, dusk sky, rain streaks, the board) and was
  left alone. A rain game drawn every 30 steps gave no shader warning or error; fingerprint unchanged; audit empty.
  Next: 10 in a cutscene, lighter bench figures; then the stock-take.

- Change 10 (03:15), lighter cutscenes: a cutscene sent all 22 player slots to the graphics card in the close-up
  model even when it had seven actors (the empty slots were shrunk to nothing, but their vertices were still
  worked out). It now sends only its actors and the benches (`active` in `render`). Triangles in a frame: coin toss
  535,932 to 345,782; walkout 397,688 with 11 actors; halftime 254,372; final whistle 435,248. All four seen in
  stills, the referee and both lines of captains present. Fingerprint unchanged; audit empty.
- STOCK-TAKE after ten (03:20). Since the last one: team bars on the halftime and final sheets, a clean bug sweep of
  Exhibition and Season, Settings as cards and switches, the rain reflection fixed, lighter cutscenes. Outside the
  loop: nothing new. Weakest now, by eye: (a) the career's post-game screens (result, grade, goals, XP) are lists
  of text; (b) the play-call sheet and the in-game pause sheet have had no visual pass; (c) the seasons after the
  first (awards night, offseason, contract offers, a trade, retirement and the hall) have had no random bug sweep
  since the hub was rebuilt and careers got slots; (d) training camp's result screens; (e) How to play is a wall of
  text.
  Next five: 11 the career's post-game result as a visual summary (grade badge, goals ticked, XP bar); 12 a random
  bug sweep through whole careers with slots: seasons, awards, offers, trades, retirement, switching careers
  mid-way; 13 the pause sheet (score, switches for sound and commentary); 14 How to play laid out as cards with a
  small picture each; 15 training camp's results (stars and the rep list) made visual.

- Change 11 (03:25), the career's post-game result: it opens with the grade as a badge (in the accent color for a
  win), the score with Win, Loss or Tie, and your line, then two chips (XP earned, coach trust and its change), then
  the news line; the goal ticks and the XP list follow as before (`.rs`, `.rsn`). The trust sentence that was at the
  foot is the chip now. Audit empty at 320x568 and 390x844; fingerprint unchanged; careers clean. Confetti seen over
  a loss in the test still is the test's own leftover (confetti only falls on drawn frames), not the game.
  Next: 12 a random bug sweep through whole careers with slots.

- Change 12 (03:40), a bug sweep through whole careers with slots: a quarterback played five games; a second career
  (a receiver) was started beside him and played two whole seasons, with awards night and a contract offer taken at
  random; the quarterback was brought back (week, game log and XP as he was left), finished his season, asked for
  and got a trade, played a game for the new team, and retired to the hall of fame vote; the receiver's career was
  then opened from the list and deleted. No error at any step, and the slots list was right throughout. One thing
  polished: with nothing being played but careers saved, the menu's Career card now says how many are saved instead
  of inviting a first career (`summary()`). Audit empty at 320x568; fingerprint unchanged.
  Next: 13 the pause sheet; 14 How to play as cards; 15 training camp's results; then the stock-take.

- Change 13 (03:40), the pause sheet: it opens with where the game stands, drawn as a scoreboard (both badges, the
  score, each side's time outs as dots, the quarter and clock between them, down and distance under), or the drill's
  name and reps left in a drill; Sound and Commentary are switches in one card instead of two "Sound: on" buttons
  (`pauseTop`, `sw`, `.pzs`, `.tod`). Resume, the goals list and Leave as before. Switches and the leave dialog
  exercised; audit empty at 320x568 and 390x844; fingerprint unchanged.
  Next: 14 How to play as cards with a small picture each; 15 training camp's results; then the third stock-take.

- Change 14 (03:55), How to play: every tip is a card with a small drawn picture and a two-word name (25 cards in
  Every play, Offense, Defense, Career, each sentence kept as it was); the keyboard and the controller are key caps
  two across instead of one long sentence, and the caps now also list pump fake (B), slide (N) and protection (O),
  which were bound but not written down; six chips at the top jump to a section, nothing is folded (`HOW`,
  `HOW_ICON`, `HOW_KEYS`, `HOW_PAD`, `.hw`, `.kc`, `.hwj`). Audit empty at 320x568 and 390x844; fingerprint unchanged.
  Next: 15 training camp's results; then the third stock-take.

- Change 15 (04:10), training camp: the camp screen has a nine-dot star meter and each drill is a card with a
  picture and its best result; a drill's card numbers the steps and shows the three star marks as tiles; the result
  screen has large stars over a bar that fills to the score with a tick at each mark, and the reps are numbered rows
  with a green or gray disc (`marksBar`, `dIcon`, `.mkb`, `.rps`, `.cmt`, `.mk3`, `.stp`). Audit empty at 320x568 and
  390x844; fingerprint unchanged. The result screen was checked by the audit only, not looked at in a still.
  NOT done: the third stock-take (the session's usage limit was reached). Do it first on the next run.

- Third stock-take (04:25), after fifteen changes. Changes 11 to 15: the career post-game badge, a whole-career bug
  sweep (clean), the pause sheet as a scoreboard with switches, How to play as tip cards and key caps, and training
  camp's three screens (the result screen has since been looked at in a still at 320x568: stars, the marks bar and
  the numbered reps read correctly). Every screen reached from the menu has now had a pass except the ones a game
  ends on. Weakest now: (a) the final-score sheet in exhibition and season still uses the old three-column text
  table and a bare "21 – 14", while halftime has the split bars: the two should match and both should open like a
  scoreboard, with the points by quarter; (b) the exhibition set-up screen is five rows of text buttons; (c) the
  scoring summary and game leaders under those sheets are plain lines; (d) no bug sweep has been aimed at the rare
  endings (overtime, onside kick, two-point tries, challenges, fourth-down tries) since the watched drives went in;
  (e) load and draw cost have not been measured since change 5.
  Next five: 16 the halftime and final sheets (scoreboard header, points by quarter, split bars on both); 17 the
  scoring summary and leaders as badge rows; 18 exhibition set-up with pictures for time and weather; 19 a bug sweep
  of rare endings across random teams, QB and WR; 20 a second mobile measurement; then the fourth stock-take.

- Change 16 (04:40), the halftime and final sheets: both open like a scoreboard (the two badges with the score under
  each, the winner's ringed at the final) over the points by quarter (`finTop`, `.ftp`, `.lsc`; an overtime column
  appears when there was one). The final sheet in exhibition and season now uses the same split bars as halftime
  instead of the old three-column table. The line score was checked against the totals in a played game.
- Change 17 (04:45), scoring plays and game leaders: each is a row with the team's badge in its color, a small label
  (quarter and kind, or Passing / Rushing / Receiving), the play or the player, and the figure on the right (`tch`,
  `.evs`). Same information as before; it also shows on the career and season result screens. Audit empty at 320x568
  and 390x844 over menus, exhibition, season, career and camp; fingerprint unchanged.
  Next: 18 exhibition set-up with pictures for time and weather; 19 a bug sweep of rare endings; 20 a second mobile
  measurement; then the fourth stock-take.

- Change 18 (04:55), exhibition set-up: the kickoff time and weather choices carry a small picture each (sun, sun on
  the horizon, moon; clear sky, rain cloud, snowflake) and difficulty has one, two or three bars (`ENV_ICON`,
  `.seg.pic`, `.lvl`). Same choices, same words. Audit empty at 320x568 and 390x844; fingerprint unchanged.
  Next: 19 a bug sweep of rare endings across random teams, QB and WR; 20 a second mobile measurement; then the
  fourth stock-take.

- Change 19 (05:10), a bug sweep of rare endings, nothing in the game changed. A rougher test player was written
  for it, `tools/chaos.js` (`X.exh(n, ql)`, `X.career(pos, n)`): it goes for it on fourth down, tries for two, kicks
  onside, challenges, calls time out, declines free plays, picks random cards from every tab, ties the score late in
  the fourth quarter so overtime is played, and after every step checks that the line of scrimmage, clock, distance,
  score and every player's position are still numbers. Run: 25 exhibition games on random teams, times and weather
  (1, 2 and 3 minute quarters, three of them with every opponent drive watched) and 28 career games as QB and WR on
  random teams. Seen: 21 overtimes, 22 two-point tries, 30 fourth-down tries, 4 challenges, 127 time outs, about 470
  random cards. No errors, no game that failed to end, no bad numbers. Not reached: an onside kick and a declined
  free play (both need a rare situation the test did not meet). One false alarm: careers that ended tied with no
  overtime were the test tying a game that was already over; the test now leaves a finished game alone.
- Change 20 (05:15), a second mobile measurement, nothing changed. Load: the page's own files are 1,025 kB, 324 kB
  compressed (up 21 kB and 6 kB since change 5, from the interface work), plus the 4.2 MB common voice pack after the
  page is up. Drawing at 390x844 on this Mac, one exhibition half: before the snap and in play 108 to 208 draws and
  about 340,000 triangles (2.2 to 2.7 ms a frame); cutscenes 108 to 126 draws and 253,000 to 346,000 triangles (down
  from 537,000 before change 10); the instant replay 97 to 179 draws but 612,000 triangles, the heaviest moment left.
- Fourth stock-take (05:15), after twenty changes. Changes 16 to 20: the halftime and final sheets, scoring and
  leader rows, exhibition set-up pictures, the rare-endings sweep (clean) and the measurement. The interface pass is
  complete: every screen has been redrawn or checked today. Weakest now: (a) the instant replay sends the close-up
  model for all 22 players (612,000 triangles) when the camera is on two or three of them; (b) the on-field picture
  has had one check today (change 9) and the players, sidelines and crowd none; (c) the play-call sheet and the
  in-game HUD chips have not been looked at for clutter; (d) season mode's playoff bracket and the league screens
  were only audited, not looked at.
  Next five: 21 the replay's close-up models only for players near the ball; 22 a look at the players and sideline
  in stills, day and night, fixing what is off; 23 the play-call sheet at 320 wide; 24 the playoff bracket and
  league screens in stills; 25 a bug sweep of season mode through the playoffs; then the fifth stock-take.

- Change 21 (05:40), a lighter instant replay: the close-up model used to be swapped in for every figure at once,
  the twenty on the benches included. The players, officials and chain crew now have their own close-up meshes that
  read the same matrices and colors (a view on the same arrays from the slot after the last bench figure, `p.hi` in
  `render3d.js`), so the benches stay on the light model when the camera comes in. Replay: 612,000 triangles down to
  499,000 at most; cutscenes 346,000 down to 231,000. Looked at in a replay still (close-up players, numbers, names,
  shadows and the bench behind them all drawn). Audit empty at 320x568 and 390x844; careers, exhibition, season and
  camp clean; fingerprint unchanged.
  Next: 22 the players and sideline in stills, day and night; 23 the play-call sheet at 320 wide; 24 the playoff
  bracket and league screens in stills; 25 a season-mode bug sweep through the playoffs; then the fifth stock-take.

- Change 22 (06:00), the players and sideline in stills, nothing changed. Looked at from a low camera: the bench in
  day and at night, the quarterback and his line from behind, a linebacker from in front and from above (his shadow
  in daylight), the huddle side at night under the towers. Numbers, names, helmets, stripes, skin tones, shadows and
  the board all drew correctly. One thing that looked wrong was not: a team in pink helmets and pants has pink as
  its second color. Left as is: the bench figures stand in one row in the same pose.
- Change 23 (06:05), the play-call sheet at 320 wide, nothing changed: six tabs, three cards with their drawings,
  the pick tags and the page bar all fit and read.
- Change 24 (06:15), the playoff bracket: each slot has the team's color dot and its seed set apart from the name,
  the winner in bold and the loser's dot dimmed; the narrow later rounds show the abbreviation, so no name breaks in
  the middle of a word at 320 wide, and an undecided slot says TBD (`bracketHtml`, `.gm`). The first column is wider
  for full names. Looked at with a made-up finished bracket of the longest team names; audit empty at 320x568 and
  390x844 over menus, season, career and exhibition; fingerprint unchanged. The standings and league screens were
  redone in changes 2 and 4 and were not touched.
  Next: 25 a season-mode bug sweep through the playoffs; then the fifth stock-take.

- Change 25 (06:45), a season-mode bug sweep through the playoffs. `tools/chaos.js` gained `X.season(n, rig)`: whole
  seasons on a random team with the rough test player; rig 'win' gives your side three touchdowns late, 'potie' wins
  the regular season and ties every playoff game late. After every game the league table must add up (wins equal
  losses, points for equal points against) and at the end the bracket must be settled and its winner the champion.
  Run: eight seasons, about 100 games, one title, exits in the divisional round and the conference final, six playoff
  overtimes. One fault found, and it was mine from change 16: a playoff game still level after four overtimes is
  settled off the field by a field goal to one side (as before), but the new scoreboard header on the final sheet
  read the scoreboard and showed the level score while the header said who won. `finTop` now takes the recorded
  score and puts the difference in the last period. Checked directly, and the sweep now compares the sheet with the
  recorded score after every game. Audit empty at 320x568 and 390x844; fingerprint unchanged.
- Fifth stock-take (06:45), after twenty-five changes. Changes 21 to 25: the lighter replay, stills of the players,
  sideline and play-call sheet (nothing to fix), the playoff bracket, and the season sweep (one fault of today's
  own, fixed). Bug sweeps today: careers with save slots, rare endings, and whole seasons; all clean apart from that
  one. Weakest now: (a) the bench figures stand in one row in one pose; (b) the career hub and its tabs have not
  been looked at in stills since the pause, result and camp screens changed around them; (c) the in-play messages
  (toasts, banners, the broadcast cards) have not been checked for overlap at 320 wide; (d) a declined free play
  has now been seen, an onside kick still has not; (e) whole careers as a receiver have had fewer games than
  quarterbacks today.
  Next five: 26 the bench: a few poses and uneven spacing; 27 the career hub's five tabs in stills at 320 and 390;
  28 toasts, banners and broadcast cards at 320 wide; 29 an onside kick forced and watched through; 30 whole receiver
  careers with the rough test player; then the sixth stock-take.

- Change 26 (07:05), the benches: the reserves stood evenly spaced, square to the field. Now each stands up to a
  yard off his mark along the sideline and a foot or so nearer or farther, turned a little his own way, and one or
  two of those who do not pace take a knee to watch (the kneeling pose the game already had; heads still follow the
  ball, and everyone still gets up to celebrate a score). `window.PG_KNEEL = 1` before a game makes every one of
  them kneel, for looking at the pose. Looked at in day stills of the home bench, standing and kneeling. Audit empty
  at 320x568 and 390x844; exhibition, career and camp clean; fingerprint unchanged.
  Next: 27 the career hub's five tabs in stills; 28 toasts, banners and broadcast cards at 320 wide; 29 an onside
  kick forced and watched through; 30 whole receiver careers with the rough test player; then the sixth stock-take.

- Change 27 (07:30), the career hub's tabs in stills at 320 wide, after a three-game test career. Four small faults
  fixed: (1) the header's one long line ran to four lines; it is now "#9 · QB · age 22", the team and season, and
  chips for the archetype, depth-chart place, titles and honors (`.pcc`); (2) on the Social tab the two notes under
  the hype bar ran into each other ("partners stay|55"): they read "25 · partners" and "55 · offers"; (3) the label
  "Followers" was 4 pixels wider than its tile: the four tiles have a little more room; (4) dark team colors
  (navy, black) were invisible as dots on the standings cards and score chips: the dots have a faint ring. Upgrade,
  Season and Stats read correctly and were left alone. Audit empty at 320x568 and 390x844 over menus, career,
  season and exhibition; fingerprint unchanged.
  Next: 28 toasts, banners and broadcast cards at 320 wide; 29 an onside kick forced and watched through; 30 whole
  receiver careers with the rough test player; then the sixth stock-take.

- Change 28 (07:35), in-play messages at 320 wide: on a 568-tall screen a toast (18.5% down, 105 px) sat on top of
  a broadcast card (80 to 150 px). Toasts now sit at least 157 px down and banners at least 190, so the three stack:
  card, toast, banner (measured with all three shown: 80-150, 157-182, 196-257). No change on taller screens. Seven
  different toasts in a half fitted without clipping. Audit empty at 320x568 and 390x844; fingerprint unchanged.
- Change 29 (07:40), an onside kick forced and watched through, nothing changed: three games in which the test's
  side was put on the goal line trailing by ten late, scored, and chose the onside kick from the kickoff sheet. Two
  were lost, one recovered; the ball, the possession, the banner and the rest of each game were right, and the
  kickoff sheet passed the audit.
- Change 30 (07:45), receiver careers with the rough test player, nothing changed: four careers of six games on
  random teams (29 fourth-down tries, 7 overtimes) and one whole receiver season with every opponent drive watched
  (9-1, lost in the divisional round, eight trophies, kick and punt returns included). No errors, no bad numbers.
- Sixth stock-take (07:45), after thirty changes. Changes 26 to 30: the benches, the career hub at 320 wide, the
  in-play messages, the onside kick and the receiver careers. Every rare ending listed in the fourth stock-take has
  now been seen. Weakest now: (a) the crowd and stands are flat color flecks close up, and have not been looked at
  from the play camera at dusk; (b) the menu's first screen and the new-career screen have not been looked at in
  stills today; (c) the kick meter and the swipe hint; (d) the result of the press conference and awards night
  screens (text-heavy); (e) the README has not been checked against today's changes.
  Next five: 31 the menu and new-career screens in stills; 32 the press conference and awards night screens laid
  out with less text; 33 the kicking screens (meter, swipe hint, kickoff sheet) in stills; 34 the stadium at dusk
  from the play camera; 35 the README against today's changes; then the seventh stock-take.

- Change 31 (08:05), the menu and new-career screens in stills at 320 wide. Menu: the Season card with no season
  saved still said "seven games" (a season has been ten since the league grew): corrected; "Milestones · 12 of 12"
  ran to two lines in its button and reads "Milestones 12/12"; the training camp card ran to three lines and reads
  "Three short drills · 9 of 9 stars" once any star is earned. New career: each build's four ratings were a line of
  text; they are four small bars with the number beside each (scaled 50 to 100, the chosen build's in the accent
  color), and the build's overall sits at the right of its name (`.abs`). Audit empty at 320x568 and 390x844;
  careers at both positions, camp and exhibition clean; fingerprint unchanged.
  Next: 32 the press conference and awards night screens; 33 the kicking screens in stills; 34 the stadium at dusk
  from the play camera; 35 the README against today's changes; then the seventh stock-take.

- Change 32 (08:25), the press conference at 320 wide. The question screen already read well (reporter card, an
  answer a card with its tone chip); the paragraph under it explaining what the tones do is now a legend of the tone
  chips themselves with an arrow each: Humble and Team first, trust up; Confident and Trash talk, hype up and trust
  down unless you play like it; a callout follows you into the next game (`.tlg`). On the summary screen the line
  "Coach trust +6 (now 54) Hype +1 Followers +4" is three tiles, each with the change large and the new total
  under it (`.fx3`). Looked at in stills for a humble and a trash-talking set of answers. Audit empty at 320x568
  and 390x844; careers clean; fingerprint unchanged. NOT looked at: awards night (it needs a finished season; the
  audit walks it, and it was left as it is).
  Next: 33 the kicking screens in stills; 34 the stadium at dusk from the play camera; 35 the README against
  today's changes, and awards night in a still; then the seventh stock-take.

- Change 33 (08:40), the kicking screens at 320 wide. The hint over the meter ("45 yards · swipe up, or stop in the
  green") wrapped with one word left on a second line, on every kind of kick. It is two short lines by design: what
  is being kicked in bold, and under it "Swipe up, or stop in the green" (`kickHint`). Seen on a field goal and a
  punt; the kickoff and the extra point use the same code and were not seen in a still. The meter, the Kick button
  and the play tag were right. The kickoff sheet was audited in change 29.
- Change 34 (08:45), the stadium at dusk from the play camera, nothing changed: stands, ribbon boards, the video
  board, routes and letters all read at 390x844.
- Change 35 (08:50), the README: a paragraph for today's screen work and the benches, and the rough test player in
  the testing section. Awards night was NOT looked at in a still (it needs a finished career season).
- Seventh stock-take (08:50), after thirty-five changes. Changes 31 to 35: menu and new-career, the press
  conference, the kick hint, a dusk check and the README. The day so far: every screen redrawn or checked, the
  replay and cutscenes made lighter, four bug sweeps (one fault, today's own, fixed). What is left is small:
  (a) awards night and the offseason screens (contract, trade, retirement) in stills; (b) the extra point and
  kickoff hints in a still; (c) the 2D classic view has had no look today; (d) the settings switches on a
  controller (focus ring) have not been tried; (e) the bundle and the live site should be compared once at the end.
  Next five: 36 the offseason screens in stills after a whole career season; 37 the classic 2D view, one game and
  its screens; 38 controller focus on the new switches, cards and tiles; 39 extra point and kickoff hints in a
  still; 40 a last full regression (all modes, both sizes, the three sweeps) and a check of the bundle; then the
  eighth stock-take.

- Change 36 (09:10), the offseason screens at 320 wide, after a whole test season as a quarterback. Awards night
  (a card an award, nominees, then the winner with team and line, yours ringed with its XP) and the contract offers
  (a card a team with its color, terms and rating) read well and were left alone. The hub's "Season complete" card
  had its facts in one paragraph: they are three tiles (your team's record, the champion, the bonus XP), the honors
  as chips, and the rival line and your season line under them (`.sdn`). The button "Your contract is up · see the
  offers" ran to two lines: it is a short note and "See the offers". The contract flow was then run through twice
  more by the test player (two receiver seasons, one quarterback season with a re-signing). Audit empty at 320x568
  and 390x844; fingerprint unchanged. Not looked at in stills: the trade and retirement screens (audited only).
  Next: 37 the classic 2D view; 38 controller focus on the new switches, cards and tiles; 39 extra point and kickoff
  hints in a still; 40 a last full regression and a check of the bundle; then the eighth stock-take.

- Change 37 (09:30), the classic 2D view, nothing changed: switched on in Settings, an exhibition and a career game
  played through with it and audited at 320x568 (clean), the field looked at in a still with a broadcast card and a
  toast up together (they stack as in 3D). Switched back to 3D afterwards.
- Change 38 (09:35), controller focus on today's controls, nothing changed: the controller's ring moves between
  buttons, inputs and selects, so every screen was scanned for anything tappable that is not one of those (Settings,
  How to play, camp, the career tabs and saves, the season tabs, exhibition set-up, the play-call sheet, the pause
  sheet): none. The switches are buttons. Not tried with a real controller.
- Change 39 (09:40), the extra point and kickoff hints, nothing changed: both seen at 320 wide on two lines (217 by
  43 px, the same as the field goal's), the kickoff in a still.
- Change 40 (09:55), a last full regression. Menus and all four modes audited at 320x568 and 390x844: empty.
  Fingerprint unchanged; six simulated games in range (5.0 yards a carry, 56% complete, 40.2 points). The rough test
  player: exhibition, quarterback and receiver careers, a rigged season through a playoff overtime: clean. The
  single-file bundle loaded on its own, gave the same fingerprint and played an exhibition and a career game. One
  fault in the test tool, not the game: the rough player counted a game as over at the final whistle and moved on
  while the closing cutscene was still playing, so the next test's screen was replaced by the result sheet; it now
  waits for the result screen.
- Eighth stock-take (09:55), after forty changes. Changes 36 to 40: the finished-season card, and four checks that
  found nothing in the game to fix. The queue of known weak spots is empty. What remains is taste and depth, which
  are the owner's to steer, and three things only a person with the device can judge: a real controller on the new
  switches, sound on a phone speaker, and the frame rate on an actual phone. From here the loop does lower-yield
  work: 41 the trade and retirement screens in stills; 42 the hall of fame and milestones screens in stills;
  43 team editor (names and colors) at 320 wide; 44 rain and snow games through the rough test player; 45 a second
  look at the play-call sheet's Special tab and the two-point sheet; then the ninth stock-take.

- Change 41 (10:05), the trade and retirement screens at 320 wide. A trade is two taps on the hub's Career row
  (the button turns to "Confirm trade" with a line saying which team and what place): read well, left alone. The
  retirement screen ("Career so far") had two lines of facts as text: the career's titles, honors, XP and salary are
  four tiles, and the five parts of the hall of fame score are chips with the points each gives (`.fmp`).
- Change 42 (10:10), milestones and the hall of fame at 320 wide. Milestones (twelve cards two across) read well,
  left alone. The hall of fame's plaques sat flush against each other and against the line above: they have room
  between them, and each one's seasons, games, titles and retiring age are chips under its line. Audit empty at
  320x568 and 390x844; careers clean; fingerprint unchanged.
  Next: 43 the team editor at 320 wide; 44 rain and snow games through the rough test player; 45 the Special tab and
  the two-point sheet; then the ninth stock-take.

- Change 43 (10:30), the team editor at 320 wide: laid out well (team card, four fields, two color wells, the list
  of teams). One wrong label: opened from a career it said "‹ Settings" on a button that goes back to the career;
  it says "‹ Back" there and "‹ Settings" only when opened from Settings.
- Change 44 (10:40), rain and snow through the rough test player, nothing changed: `X.exh(n, ql, wx)` can now force
  the weather; six games each in rain, snow and clear weather on random teams, two-minute quarters: no errors, no
  bad numbers, an onside kick among them.
- Change 45 (10:50), the Special tab and the after-touchdown sheet at 320 wide. Special (field goal, punt, kneel,
  spike) reads well, left alone. After a touchdown the two choices were stacked and the second ran to two lines:
  they are two buttons side by side, as on the fourth-down sheet ("Kick it · extra point, 1" and "Go for two · one
  play from the 2"); a two-point try was then played through. The drive summary said "1 yards" for a one-yard
  drive: singular now, in the toast and on the scoring list. A toast still showing when you leave a game is cleared
  with the rest. Audit empty at 320x568 and 390x844 (a first run in a page where a game had just been played by hand
  showed a card and a toast caught mid-fade: leftovers of the test, gone on a fresh page); fingerprint unchanged.
- Ninth stock-take (10:50), after forty-five changes. Changes 41 to 45: retirement and hall of fame laid out, a
  wrong back label, a clumsy sheet and a plural. The finds are getting smaller, which is the point of this stage.
  Next five: 46 the draft and combine screens in stills; 47 the saves list with eight careers at 320 wide; 48 the
  practice mini-games from the career hub; 49 the coin toss, intro and quarter-break cards in stills; 50 a full
  regression and the day's summary notes in the roadmap; then the tenth stock-take.

- Change 46 (11:10), the combine and draft at 320 wide. The combine screen (two workout cards, skip) reads well.
  Two faults in the draft cutscene: (1) its caption said "pick 18 of 8", a leftover from the eight-team league: it
  counts the league's teams now ("pick 11 of 32"); (2) the stage board is 13 yards wide and a phone held upright saw
  only its middle in the close shots, so a long team name ran off both edges ("HIGHLANDER"). The board is drawn
  narrower on an upright screen (down to half, by the camera's aspect) and its lines are written pre-stretched and
  sized to fit, so the letters keep their shape (`boardFit`, `boardLines` in `render3d.js`); landscape is unchanged.
  The hall of fame ceremony uses the same board and gets the same fit (seen with a long name; its angled shot still
  trims the first letter of "HALL OF FAME" a little). The draft order list after it reads well. Audit empty at
  320x568 and 390x844; fingerprint unchanged.
  Next: 47 the saves list with eight careers; 48 the practice mini-games; 49 the coin toss, intro and quarter-break
  cards in stills; 50 a full regression and the day's summary notes; then the tenth stock-take.

- Change 47 (11:25), the saves list with eight careers at 320 wide, nothing changed: eight cards (badge, name,
  position, rating, team, where the season stands, Play or Continue, Delete), long double-barrelled names fit, the
  one being played is marked, and at eight the New career button gives way to a line saying eight is the most.
- Change 48 (11:30), practice from the career hub, nothing changed: six reps start at once on the play-call sheet,
  the result sheet is four lines and the coach's trust. Played through by the test player.
- Change 49 (11:35), the coin toss at 320 wide, nothing changed: the captains and the referee at midfield over a
  sheet with Heads and Tails side by side. The quarter-break card was seen in change 22.
- Change 50 (11:45), a full regression, nothing changed: menus and all four modes audited at 320x568 and 390x844,
  empty; fingerprint unchanged; the rough test player through three exhibitions and six career games, clean.
- Tenth stock-take (11:45), after fifty changes. Changes 46 to 50: the draft cutscene's two faults, and four checks
  that found nothing. Every screen and sheet in the game has now been looked at in a still at 320 wide today.
  The loop goes on in the same way, with what is left to look at: 51 the stadium and field in snow and rain from
  the play camera; 52 a receiver's game from his own camera (routes, the Call button, the job card); 53 the
  quarterback's pad on a pass (letters, power bar, Pump) at 320 wide; 54 the defense pad and the tackling prompts;
  55 a whole-career run of three seasons at each position; then the eleventh stock-take.

- Changes 51 to 55 (11:55 to 12:20), five checks, nothing in the game changed. 51: the field from the play camera
  in day snow and night rain at 390x844 (dusted turf, streaks, routes and letters all readable). 52: a receiver's
  game at 320 wide: the sat-out drive (the sideline card, Skip drive and Fast fwd), the job card and Ready button
  before the snap, and himself tagged "You" inside the frame once the camera settles. 53: the quarterback's passing
  pad at 320 wide with the power bar up (five letters, Pump, Away, "Touch 62"): fits. 54: the defense pad (Sprint,
  Dive, Switch, Hit, Strip): audited, not seen in a still (the pane returned an old frame). 55: whole careers:
  a quarterback through three seasons (30 games, 5,530 yards, 29 touchdowns, 14 interceptions, seven trophies, two
  honors, a contract renewal each year), the hub's four tabs audited afterwards; a receiver through two seasons
  (22 games, 99 catches, 1,654 yards, 21 touchdowns). No errors.
- Eleventh stock-take (12:20), after fifty-five changes. Five checks, no finds: the game is in a settled state.
  The loop continues with whatever is still unlooked-at or worth a second pass: 56 Season mode's roster and team
  tabs with a season half played; 57 a long game (five-minute quarters) through the rough test player; 58 the
  settings each switched and a play run (shadows, glow, close-up models, replays, cutscenes off); 59 left-handed
  buttons at 320 wide; 60 a full regression; then the twelfth stock-take.

- Change 56 (12:40), Season mode's Team and Roster tabs with five games played. The layout read well. The numbers
  showed a fault of football, not of layout: the team had minus 91 rushing yards. A sack's lost yards were being
  added to the team's rushing total (the college way); a player's own carries already left sacks out. Team totals
  now take a sack off net passing, as the pro game does (`addYds`). Nothing about how a play runs changed: the
  seeded run gives the same score, the same number of steps and the same trace of player positions as before, and
  only the split of one team's 160 yards moved (166 passing and minus 6 rushing became 152 and 8). Because the
  fingerprint string includes those totals it was pinned again; the old one is kept in the test browser as
  `pg.fingerprint.before-sacks`. Shows on the halftime and final sheets, the quarter-break card, Season's team tab
  and the Ground and pound milestone (80 rushing yards is no longer pulled down by sacks).
- Change 57 (12:45), long games, nothing changed: three exhibitions with five-minute quarters through the rough
  test player (20-22 in overtime, 42-31, 34-26 in overtime): no errors.
- Change 58 (12:50), the graphics settings off, nothing changed: shadows, glow, close-up models, replays,
  cutscenes and the cinematic camera all off and sharpness on Balanced, an exhibition audited at 390x844: clean
  (about 115,000 triangles a frame with everything off).
- Change 59 (12:55), buttons on the left at 320 wide, nothing changed: switched in Settings, an exhibition
  audited, the pad looked at in a still: every button mirrored to the left edge, none under the play tag.
  Audit empty at 320x568 and 390x844 after change 56; careers, season, exhibition and camp clean.
  Next: 60 a full regression; then the twelfth stock-take.

- Change 60 (13:00), a full regression, nothing changed: menus and all four modes audited at 320x568 and 390x844,
  empty; fingerprint as pinned in change 56; the rough test player through three exhibitions and six career games,
  clean; six simulated games at 4.7 yards a carry, 62% complete, 3.1% intercepted, 46.8 points (the last two at
  the top of their ranges on six games: worth a longer run before reading anything into them).
- Twelfth stock-take (13:00), after sixty changes. Changes 56 to 60 turned up the first fault of football rather
  than of layout in some time (sack yards counted as rushing), found by reading a stat screen as a fan would. So
  the next five read the numbers: 61 the box score's conventions (who is credited after a fumble, kneel-downs,
  spikes); 62 the simulation over forty games against its ranges; 63 the drive summary and scoring list wording
  against how a broadcast says it; 64 the standings' order and tie-breaks; 65 awards and leaders: do the right
  players win them; then the thirteenth stock-take.
- Change 61 (13:15), the box score after a fumble. A lineman had "1 car, -8 yds" on Season's roster tab: when the
  offense got its own fumble back, the man who fell on it was credited with the carry (or the catch) and the whole
  play's yards. The play now belongs to the man who fumbled; a quarterback stripped before he threw is a sack, with
  its yards off net passing; a recovery run in for a touchdown stays the scorer's (`addYds`). Checked in sixteen
  rainy exhibitions with 25 fumbles: no lineman with a carry or a catch. The seeded run is unchanged in every part,
  totals included. Audit empty at 320x568 and 390x844; careers, season, exhibition and camp clean.
  Next: 62 the simulation over forty games; 63 drive summary and scoring wording; 64 standings order and
  tie-breaks; 65 awards and leaders; then the thirteenth stock-take.

- Change 62 (13:30), forty simulated games (three-minute quarters), nothing changed. Against the ranges: 4.86 yards
  a carry, 61.3% complete, 1.8% intercepted, 3.9% sacked, 42.2 points a game combined: all inside. Two things the
  ranges do not cover, measured and left for the owner because changing them changes how the game plays: computer
  teams run on 28% of their snaps (the pro game is nearer 42%), and a completion averages 16.5 yards (nearer 11
  there). Both follow from short quarters and a pass-first set of playbooks; more running would mean fewer points.
- Change 63 (13:35), the wording of the drive summary and the scoring list, nothing changed: "Touchdown drive ·
  5 plays · 76 yards · 0:59" and "Q2 · Touchdown · 12-yd pass from Carter to Rhodes (kick good)" read as a box
  score does.
- Change 64 (13:40), the standings' order, nothing changed: teams rank by wins (a tie counts half), then point
  difference, and the note under the table says so. The pro game breaks a tie on head-to-head and division record
  first; that would change who makes the playoffs, so it is left for the owner.
- Change 65 (13:50), awards and leaders. The statistical title at your position goes to the league's leader, but
  All-League at your position, when you did not win it, went to a made-up name: the passing champion could be left
  off the All-League team. It now goes to the leader at your position, and the nominees are the next two (the
  leaders table is the record for both). Seen after a receiver's season (Vega: receiving title and All-League)
  and a quarterback's (the test player won both). MVP and Offensive Player of the Year, when not yours, are still
  made-up names from around the league. Audit empty at 320x568 and 390x844; careers clean; fingerprint unchanged.
- Thirteenth stock-take (13:50), after sixty-five changes. Changes 61 to 65: two stat-sheet faults fixed (a
  fumble's credit, All-League), three checks, and two questions of balance written down for the owner (run share,
  tie-breaks). Next five: 66 the career leaders board: are the other names' numbers plausible for ten games;
  67 the game grade: what earns an A+ and whether a bad loss can; 68 quarterback rating or the stat line's order
  against a pro box score; 69 the play-by-play toasts' wording (first down, loss, no gain); 70 a full regression;
  then the fourteenth stock-take.

- Change 66 (14:00), the career leaders boards after a ten-game season, nothing changed: the leaders' numbers are
  what ten games of three-minute quarters would give (passing 1,941 yards and 13 touchdowns, rushing 856, 7.5
  sacks, 3 interceptions, 70 tackles), the test player sat where his own line put him, and the rate boards (passer
  rating, completion percentage) keep their minimum attempts.
- Change 67 (14:10), the game grade. It is goals met (two each), a win (one) and the stat line (up to three), out
  of ten; nothing in it counted against a quarterback's interceptions, so a three-interception day with the yards
  and the goals was an A+. Each interception now takes a step off, three at most (`gradeOf`). Eight test games
  graded A-, A+, A+, A+, C+, A-, F, A; the three with an interception were the A-, the C+ and the F. The grade
  feeds the season average the awards use and the coach's trust, so a careless quarterback earns both more slowly.
  It does not touch how a play runs: fingerprint unchanged.
- Change 68 (14:15), the stat line's order, nothing changed: completions/attempts, yards, touchdowns,
  interceptions, then carries; catches, yards, touchdowns, targets: the order a pro box score uses.
- Change 69 (14:15), the play-result wording, nothing changed: "+7 yards", "+1 yard", "No gain", "Loss of 3",
  "Sack!", "First down" read as they should.
- Change 70 (14:25), a full regression: menus and all four modes audited at 320x568 and 390x844, empty; careers at
  both positions, the rough test player through two exhibitions and three career games: clean; fingerprint
  unchanged.
- Fourteenth stock-take (14:25), after seventy changes. Changes 66 to 70: one more fault of football fixed (the
  grade ignored interceptions), four checks. Three hours remain. Next five: 71 the coach's messages and the
  headline after a game: do they match what happened (a loss with a great line, a win with a poor one); 72 the
  commentary index: any line whose trigger cannot fire; 73 the README's controls table against the keys the game
  binds; 74 the roadmap's How to test section brought up to date with the day's tools; 75 a full regression and
  the bundle on its own; then the fifteenth stock-take and the day's summary.

- Change 71 (14:30), the coach's message and the headline after a game, read against the rules that pick them. They
  follow the grade, the result and the weakest part of the stat line, and fit what happened. One slip of grammar:
  after a single interception the coach spoke of "the interceptions"; he says "the interception" for one.
- Change 72 (14:40), the commentary index against the code, nothing changed: all 678 recorded lines belong to a
  call the game can make (the numbered down-and-distance calls and the quarter-end lines are built from parts), and
  every line the game asks for by name was recorded.
- Change 73 (14:45), the README's controls table against the keys the game binds: three rows were missing (pump
  fake and slide, B and N, LT and Y; pass protection, O, LT; fast forward and skip while watching a drive, F and K,
  A and B). Added.
- Change 74 (14:50), the roadmap's "How to test" now covers the rough test player, the fingerprint pinned on
  2026-11-14 and why, and what a stepped test leaves behind. Audit empty at 320x568; careers clean; fingerprint
  unchanged.
  Next: 75 a full regression and the bundle on its own; then the fifteenth stock-take and the day's summary.

- Change 75 (15:00), a full regression and the bundle on its own, nothing changed: menus and all four modes
  audited at 320x568 and 390x844, empty; the rough test player through exhibitions, careers at both positions and a
  rigged season; the single-file bundle loaded alone, gave the pinned fingerprint and played an exhibition and a
  career game.
- Fifteenth stock-take (15:00), after seventy-five changes. Changes 71 to 75 were one word of the coach's, the
  README's controls and the test notes. With two and a half hours left the loop reads the rules of the game itself
  against the pro game: 76 where a missed field goal is spotted; 77 the clock: what stops it and what does not;
  78 penalties: yardage and whether the down is replayed; 79 the kickoff and punt touchback spots; 80 a full
  regression; then the sixteenth stock-take and the day's summary at 17:30.
- Change 76 (15:15), a missed field goal. The other side took over at the line of scrimmage (or its 20). The pro
  rule gives it the ball at the spot of the kick, seven yards behind the line, or at its own 20 if that is better:
  done. A miss from the 21 (a 38-yard try) now hands over the ball at the 28, not the 21, so a long miss costs
  what it should. Seen in play: a miss with the line at the 79 gave the ball at the 72; one going the other way at
  the 34 gave it at the 41. The seeded run has no missed field goal in it and is unchanged in every part; thirty
  simulated games came out at 4.64 yards a carry, 59.9% complete, 2.1% intercepted and 44.1 points, inside the
  ranges (a first batch of eight had read 49.9 points: batches of five range from 35 to 55, so short runs prove
  little). Audit empty at 320x568 and 390x844.
- Changes 77 to 79 (15:15), the rules read in the code, nothing changed. 77: the clock stops for an incompletion,
  a ball carrier out of bounds, a score, a change of possession, a penalty and a time out, and runs after a tackle
  in bounds (thirteen seconds come off, eight in the hurry-up, scaled to the short quarters). 78: holding is ten
  yards from the old spot (half the distance near the goal line) and the down is replayed; defensive fouls that
  carry one give an automatic first down; roughing is fifteen. 79: a punt into the end zone comes out to the 20;
  a kickoff touchback is spotted at the 25. The pro game moved that to the 30 and then the 35 with its new kickoff
  formation, which this game does not have: left at 25, for the owner to say.
  Next: 80 a full regression; then the sixteenth stock-take.

- Change 80 (15:30), a full regression, nothing changed: menus and all four modes audited at 320x568 and 390x844,
  empty; fingerprint unchanged; the rough test player through four exhibitions and six career games, clean.
- Sixteenth stock-take (15:30), after eighty changes. Changes 76 to 80: one rule put right (the missed field
  goal's spot), three sets of rules read and found sound. Questions for the owner, collected from the day; each
  would change how the game plays, so none was touched:
  1. Overtime is one period of sudden death ("next score wins"). The pro game now gives both sides a possession.
     Changing it also means the overtime banner and, probably, new booth lines.
  2. A kickoff touchback is spotted at the 25. The pro game uses the 30 or 35 with its new kickoff formation.
  3. Standings break a tie on point difference. The pro game uses head-to-head and division record first.
  4. Computer teams run on 28% of snaps and a completion averages 16.5 yards (the pro game: about 42% and 11).
     More running means fewer points with three-minute quarters.
  5. MVP and Offensive Player of the Year, when you do not win them, go to made-up names rather than to the
     league's leaders.
  6. A quarterback's interceptions now lower his game grade (change 67): say if that is too harsh.
  Things only a person with the device can judge: a real controller on the new switches, sound on a phone
  speaker, the frame rate on an actual phone.
  Next five: 81 the extra point, the two-point try, the safety and the end-zone interception read against the pro
  rules; 82 the two-minute warning and the hurry-up; 83 the challenge: what can be challenged and what it costs;
  84 fair catch and muffed punt; 85 a last regression; then the day's summary.
- Change 81 (15:35), four more rules read in the code, nothing changed: the extra point is kicked from the 15 (a
  33-yard kick); the two-point try is one play from the 2; an interception downed in the end zone comes out to the
  20; after a safety the side that scored takes over near its own 35, standing in for the free kick.

- Changes 82 to 84 (15:45), more rules read in the code, nothing changed. 82: the two-minute warning stops the
  clock at 2:00 of the second and fourth quarters (not in overtime, and not when a quarter is two minutes or less);
  the hurry-up takes eight seconds between plays instead of thirteen, for a side level or behind late in the game
  and for anybody in the last minute of the half. 83: a challenge is of the spot on a close first down; each side
  has two, a wrong one costs a time out, and an overturned spot can take a first down away or turn the ball over on
  downs. 84: a fair catch gives the ball where it lands with no return; a muffed punt is a live ball either side
  can recover.
  Next: 85 a last regression; then the day's summary.

- Change 85 (16:00), dark team colors on tiles and cards. The color bar on a team tile and down the edge of a
  player card was the team's color on a dark panel: for the three darkest teams (near-black, deep navy, charcoal)
  it could not be seen. Both have a faint light edge now, as the standings dots got in change 27. Looked at on the
  exhibition team grid; audit empty at 320x568 and 390x844; fingerprint unchanged. (The regression planned as 85
  was run as change 80, forty minutes earlier, with nothing changed since but this.)
  Next: 86 onwards, small visual passes until 17:30; then the day's summary.

- Change 86 (16:30), the draft order screen. What the screen is for (which team took you, the contract, the bonus,
  where you open) was a paragraph under a 32-row table, a long scroll down. It is first now: the pick and team,
  four tiles (the deal's length, pay a season, the signing bonus, the coach's trust), where you open, and Report to
  camp; the first round follows under its own heading with each team's color beside its pick. Played on from it
  into a first game as a receiver. Audit empty at 320x568 and 390x844; fingerprint unchanged.

- Change 87 (17:00), the last regression of the day, nothing changed: menus and all four modes audited at
  320x568 and 390x844, empty; fingerprint as pinned; the rough test player through four exhibitions, six career
  games and a rigged season to the championship game (runner-up); the single-file bundle loaded alone, gave the
  pinned fingerprint and played an exhibition and a career game. The test browser's settings were put back and its
  test careers and season cleared.
- The day, 2026-11-14, in short (87 changes, artifact versions 110 to 135, 47 commits on main):
  Screens redrawn with pictures, tiles, chips and switches in place of lines of text, nothing removed: Settings,
  the pause sheet, How to play, training camp, the halftime and final sheets, scoring plays and leaders,
  exhibition set-up, the playoff bracket, the career hub's header and finished-season card, the new-career builds,
  the press conference, the retirement screen, the hall of fame, the draft screen, the after-touchdown sheet.
  On the field: the rain's reflection, the benches (uneven, turned, one or two on a knee), the stage board in the
  draft and hall of fame cutscenes fitted to an upright phone, dark team colors given an edge.
  Lighter to draw: cutscenes and the instant replay no longer swap in the close-up model for the benches (replay
  612,000 triangles to 499,000; cutscenes 537,000 to 231,000).
  Football put right: sack yards come off net passing, not rushing; a recovered fumble's play belongs to the man
  who fumbled; a missed field goal is spotted where it was kicked from; a quarterback's interceptions lower his
  grade; All-League goes to the league's leader at the position; the draft is "of 32"; a season is "ten games".
  Asked for during the day: up to eight saved careers; `js/online.js` and `docs/ONLINE.md` set up for multiplayer
  and chat, nothing connected.
  Tested: `tools/chaos.js`, a rougher test player (fourth downs, two-point tries, onside kicks, challenges, ties
  into overtime, whole seasons); every rare ending seen; one fault of the day's own found and fixed (the final
  sheet's score after a playoff settled past four overtimes).
  For the owner: the six questions in the sixteenth stock-take (overtime, the kickoff touchback spot, tie-breaks,
  how much the computer runs, made-up award winners, the interception penalty on the grade), the decisions in
  `docs/ONLINE.md`, and three things only the device can show (a real controller on the switches, sound on a phone
  speaker, frame rate on a phone).


### After the loop, 2026-11-14 evening: the owner's go-ahead on the six questions

The owner, shown the six questions of the sixteenth stock-take: "U can proceed tho i give u full permission". All
six were done as the pro game has them; the choices where there was one are mine and are marked.

- Overtime: both sides get the ball (`otCheck`, `G.otS` in `game.js`). The side that wins the toss has its
  possession; if it scores, the other side gets one to answer. The game is over as soon as the second side is ahead
  (a touchdown that beats a field goal, or a score by its defense), or the first side is ahead once the second has
  had the ball. Level after both, the next score wins. A regular-season period that runs out level is still a tie;
  a playoff game still plays on. The banner reads "Both sides get the ball"; the booth's overtime line said nothing
  about sudden death and was kept. The milestone "Sudden death" is named "Overtime". Checked over 58 overtimes
  (one- and three-minute periods): a field goal answered by a touchdown ended it at once, a touchdown and its kick
  answered by a failed possession ended it, a field goal each went on to the next score or the end of the period;
  in none did the first side win before the other had the ball.
- Kickoff touchback: the 35 (my choice between the 30 of 2024 and the 35 of 2025: the current rule). A punt into
  the end zone still comes out to the 20.
- Computer play calling: about even run and pass on first down, a little under on second and long, mostly runs on
  short yardage, seldom on third and long (it was 30% runs on first and ten). Teams now run on 37% of snaps, up
  from 28% (the pro game is about 42%; the two-minute drill and playing from behind hold it under). A career
  quarterback's coach still calls passes at about the old rate (55 attempts in four test games).
- Together, measured over 35 simulated games: 4.63 yards a carry, 58.1% complete, 1.9% intercepted, 41.7 points a
  game, inside the ranges. With the touchback moved and the old play calling it was 49.9 points; the two changes
  balance each other.
- Standings: level on record, the side that won more of their meetings ranks first, then the better record inside
  the division, then point difference (`better`, `L.h2h`, `dw` / `dl` in `league.js`). Seen in a test season:
  two sides level on record, the one that had beaten the other placed first with the worse point difference. A
  season saved before this has no meetings on record and falls back to point difference until the next one starts.
- Awards: MVP, when it is not yours, goes to the league's best passer and Offensive Player of the Year to its best
  runner or receiver (the same seeded lines the leaders boards show), with the next two as nominees.
- The interception penalty on the grade stays as it went in (change 67).
- The fingerprint was pinned again, since play was meant to change (the old one is `pg.fingerprint.before-rules`
  in the test browser). Audit empty at 320x568 and 390x844; careers at both positions, a rigged season through the
  playoffs, exhibition and camp clean.
- Not done: multiplayer and chat still need the owner's account and choices (docs/ONLINE.md); nothing was signed
  up for.

- Later the same evening, the owner: "a dive is not a dive, also when ur already running as a qb still allow me to
  throw to people".
  The dive (my reading: the Dive button did not look like one). It was a body bent forward at half height for a
  third of a second, and then the "lost his footing" stumble, standing. It is a dive now (`render3d.js`, the
  `p.dive` branch and a new one after it): he leaves his feet, is laid out level with both arms stretched at the man
  or the ball and his head up, and comes down on his chest; after a miss he lies face down where he landed and
  gets up through a knee over the last third of a second the game already holds him out for. Every dive uses it
  (yours, the computer's, a dive on a loose ball). How far and how fast a dive goes, and how long a miss costs, are
  unchanged. Looked at in three stills taken off the 3D canvas itself (flight, landed, rising); the pane's own
  screenshots ran a frame or more behind and could not be trusted for this.
  The quarterback on the run (my reading: the letters went away as he reached the line). A pass was allowed until
  he was a foot past the line of scrimmage; it is allowed until he is clearly past it (1.2 yards), which is where
  the pad changes to the runner's buttons. Behind the line he could already throw on the move, with a second finger
  on a letter or its button while the first steers. Designed quarterback runs (the draw, the zone read keeper) still
  have no one running a route to throw to. Checked: the pad stays on the letters at 0.2 and 0.9 yards past the line
  and changes at 1.5.
  Audit empty at 320x568 and 390x844; exhibition, season, careers, camp (the tackling drill twice) clean;
  fingerprint unchanged.

- The owner, after that: "you stick to the real game of football, make sure my requests and the game are faithful
  the nfl rules and plays". So where a request and the rules disagree, the rules win, and I say so. The one thing
  shipped that evening that broke a rule was mine: letting a quarterback throw from 1.2 yards past the line of
  scrimmage. Put right, and tightened to the whole rule: a forward pass is legal only from behind the line (a foot
  of allowance for a body straddling it), and a quarterback who has been past the line may not come back behind it
  and throw (`canPass`, `ps.past`). Checked: letters at 3 yards behind and 0.2 past; runner's buttons at 0.9 past;
  no letters after coming back to a yard behind. He can still throw on the move anywhere behind the line. The dive
  stays: it changed how a dive looks, not what it does. Audit empty at 320x568; exhibition, careers, camp clean;
  fingerprint unchanged.

- The playbook against the rules and against real play design (the owner: "yes", to the offer of that audit).
  A check was written for it, `node tools/playcheck.js`: seven men on the line in every formation, only the two
  ends of the line and the men behind it eligible, every route and role a play names in its formation.
  Found: six of the nine formations had eight men on the line (Singleback, I-Form, Pistol, Gun Trips, Gun Slot,
  Jumbo). The flanker stood on the line outside the tight end, which covers the tight end and makes him
  ineligible; fifteen plays threw to him (and Jumbo PA to the second tight end, covered by the split end). The
  flanker (in Jumbo, the split end) is a step off the line now, so each formation has seven on the line and the
  tight end is its end. Counted at the snap over a played game: seven on the line on all 68 snaps, eight
  formations.
  Three passing concepts did not match their names: Snag had the outside man on the corner and the slot on the
  snag (it is the outside man who sits inside, the slot who runs the corner over him); Drive had its shallow cross
  and its dig coming from opposite sides (they come from the same side, the dig behind the cross); Mills had the
  slot on the post and the outside man on the dig (the post is the outside man's). RPO Bubble's slot ran a flat
  route, not a bubble. All four corrected. The other plays were read and left: the runs, the quick game, the
  screens, the bootleg and flood off play action, smash, dagger, levels, post-wheel, four verticals, the double
  moves; and the thirteen defensive calls (their coverages are what their names say: two, three and four deep,
  man with one or two deep, the five- and six-man pressures).
  Motion: the man sent in motion could be an end, which leaves six on the line at the snap. Only a man already off
  the line goes in motion now.
  Play was meant to change, so the fingerprint was pinned again (`pg.fingerprint.before-formations`). Measured over
  70 simulated games: 4.3 yards a carry, 56.7% complete, 1.8% intercepted, run share 39.5%, 37.5 points a game
  combined. That is under the 40 to 46 written down in the morning, which was measured on the pass-first game;
  with the running game nearer the pro share, scores are about a tenth lower. The range in "How to test" now reads
  35 to 44. Audit empty at 320x568 and 390x844; exhibition, season, careers and all three camp drills clean.

- The owner, with the last of the week's usage: "work hard and use it for major bug fixes, major ui improvements or
  more ... i expect character improvements model wise as well visually". The player model, looked at close from
  eight angles first (stills taken off the 3D canvas):
  the hips were a near-sphere the thighs hung under, which read as a ball from behind and worst on a lineman in
  his stance. They are a yoke now, wider than it is deep, that wraps over the tops of both thighs, flat in front
  with a seat behind, cut up between the legs (`mkHips`); the thigh is a little fuller at the top to meet it.
  The boots were a size too small under those legs: longer and wider (`cleat`).
  The leg was one color from hip to ankle half the time (white socks at home, the pants' own color away): socks
  now contrast with the pants, team color under light pants and white under dark (`sockFor`), with two bands round
  the top of the sock baked into its shading. A career player's own sock color still wins.
  Same parts, same joints, same number of draws; both the gameplay model and the close-up one, since they share
  the recipes. Audit empty at 320x568 and 390x844; exhibition, careers and camp clean; fingerprint unchanged.

### From the owner's phone, 2026-11-16

- The owner, away from the Mac: "it feels good on my iphone 16 pro max, i just want to make the characters model
  better and better, more realistic, and the field, add more small details throughout ... no regressions".
  Stills of the model from four sides (`PG.r3d.modelStrip()`, new: the whole figure, large; `{ far: true }` for the
  gameplay model) and of the stadium from seven pinned cameras first. What changed:
  The helmet is held on: a chin cup with a strap up each cheek into the shell, and a bumper at the back of the
  neck (`chinStrap`, white on every helmet, the part `chin`). The jersey has a collar in the trim color on both
  models (`collar`; the near model's was in the shoulder pads' geometry and so in the jersey color). Tape over the
  sock from the shoe up, the way most players spat their ankles (`ankleTape`, the part `tape`, white). The
  gameplay model's hand is a mitt with a thumb instead of a ball (`mitt`), and it has the knee pad the close one had.
  The elbow is a shade wider than the forearm that turns in it (the two surfaces cut each other in a ragged line).
  The shading where the leg leaves the hips is lighter: a hard band there drew a pair of briefs on him.
  Officials and bare heads hide the strap and the tape (`REF_HIDE`).
  The field: scuffed, duller turf between the numbers, thickest at midfield and in front of each goal; the league's
  shield on both 25s; a cross at each kickoff spot and the short line at each 2. The ground between the turf and
  the wall was the bare dark ground the benches stood in: it is an apron of turf now. The wall at field level has
  padding in the home side's colors with boards on it (`padsCanvas`, painted in `paintCrowd`, dimmer at night).
  The light towers carry banks of round lamps instead of a white slab. The goal posts are goosenecks: a padded
  post behind the end line curving forward to the crossbar, with a ribbon on each upright that streams in the wind.
  The sidelines (all one mesh, `mergeC`): benches with a back and a foot rail, tables with two coolers and cups,
  equipment trunks, a kicker's practice net, pylons with a white band. The ball is a football's shape (it was a
  squashed sphere), with its two stripes and laces with stitches. The crowd shader draws concrete stairs up each
  aisle and a portal in each section. The top of the upper deck has a fascia with a strip of lights.
  Cost: three new body parts (three draws each model), about twenty draws of scenery; 106 draws and 158k
  triangles in the close sideline view against 95 and 141k before. Fingerprint unchanged against the code before
  the change, run side by side; `H.sim`, `H.exh`, both careers, the three camp drills and the chaos player clean;
  gait, tackles, the catch and the helmet's aim identical to before (the block test varies run to run on the old
  code too); whole games drawn at night in the clear, by day in the rain and at dusk in the snow, every pose finite.
  The audit at 320x568 and 390x844 found no contrast problem against the new stadium, but five team buttons at
  43.4 pixels to touch: the same on the code before the change, so a matter of how this machine (Linux, headless
  Chromium) measures the type, not of this change. `.tm` and the arrows beside it have a 44-pixel floor now, so
  the buttons cannot come out short on any machine.
  Audit run again after that: empty at 320x568 and 390x844.


### From the Mac, 2026-11-16

- The owner, back at the Mac after the phone session: "continue that and just make the game better, research".
  Pulled the cloud session's four commits first; checked here: fingerprint unchanged, audit empty, no errors.
  The model, looked at large (`modelStrip`) and in play: the jersey ended in a low curve between the legs and the
  pants started under it as two tubes, so he looked to be in a bodysuit. The uniform rule is the other way round
  (jerseys tucked into the pants; sources: the NFL uniform code as summarised by Dummies, and ESPN's piece on
  uniform inspectors). Now the jersey narrows into the waist (`TORSO`, no flare) and the pants come up to it and
  round over it, narrower at the waist than at the hips, with a belt shaded in at the top (`mkHips`, `SHADE.hips`;
  no extra draw). Home and away, near and far models, looked at from four sides and in play from eight cameras. A
  lineman in his stance is still big from behind: that was so before this change and is left.
  Socks checked against the same rule (white from the shoe to mid-calf, team color above, meeting the pants below
  the knee): they already were. Fingerprint unchanged; audit empty at 320x568 and 390x844; exhibition, season,
  careers, camp and the rough test player clean.

- Grass stains, after Madden's own notes on its 2025 models (uniforms that get dirtier with the conditions; EA's
  Madden 26 presentation deep dive). Each player (by team and number) picks up turf every play he goes to the
  ground: most on the thighs and knees, then the socks, a little on the seat and the jersey. Green-brown on a dry
  field, mud in the rain, wet grey in the snow; a wet field soils faster. It is drawn by tinting his parts when the
  next play is set (`DIRT`, `dirtied`, a per-part color in `colorFigure`), so it costs nothing per frame and is
  render-only: simulations and the fingerprint never see it. Officials, the cutscene cast and the benches stay
  clean. Seen after a half in the rain: the back who had been tackled had muddy thighs under a cleaner seat, a
  receiver who had not was clean. Fingerprint unchanged; audit empty at 320x568 and 390x844; exhibition, season,
  careers, camp and the rough test player clean.

- The owner, after research on Madden's Superstar mode (the 2023 return and the 2025 rework: live player grading,
  Sphere of Influence relationships, Game Day Beats stories): "add proper teammate chemistry, and live play grade
  proper, also add more social media comments that are different and make social even better". Built:
  Live play grade (`gradeSnap`, `GRP` in game.js): after every career snap the player is part of, a letter and the
  reason under the stat line for three seconds (`#pgr`), and a running grade on the stat line itself. A quarterback
  is graded on what he did with the ball: a touchdown A+, a completion by yards, whether it moved the chains and
  on which down, a throw-away C+, a miss to an open man D, a ball into coverage C-, a sack he held into D, an
  interception or fumble F, a scramble by what it got. A receiver: the catch by yards and the sticks, a drop (a
  catchable ball, `ps.cpT`, not caught) D, a contested ball broken up C, and on a pass not thrown to him, whether
  he got open (his separation as the ball left, `ps.meOpen`). Handoffs he is not in, a receiver's run plays and
  snaps he sat out are not graded. The result screen shows the game's snap grade, how many snaps, the best and
  the worst. It is shown beside the old game grade, which is unchanged.
  Teammate chemistry (`partner`, `chemHtml`, `gameMates` in career.js; `chemOf` in game.js): with the teammate the
  feed already had, a receiver's quarterback or a quarterback's top receiver. Those feed teammates now line up on
  the field under their own names and numbers (they were random each game). 0 to 100, 50 when you meet; it grows
  with completions, yards and touchdowns between the two and falls with interceptions and drops, more slowly the
  higher it is (a receiver reached 77 after two test seasons). In a game it tilts the computer quarterback's read
  toward his receiver (the old bonus at 50, up to half again at 100) and moves the catch chance on a ball between
  them by up to five points either way. New teammates, and new chemistry, after a trade. A card on the hub, a line
  on the result screen.
  Social (`extras` in media.js): new voices (stat accounts, local radio, former players, an opposing player) and
  posts for what the week was, which until now only the press conference used: a win or losing streak, a road win,
  primetime, the playoffs, rain or snow, playing hurt, a rookie's first weeks, a promotion to starter, chemistry
  (a connection that clicked, or misfired), the snap grade on tape. Stat accounts' posts carry fan replies. Each
  account posts once a week, and every line is dealt from the week's deck like the rest.
  Play outside careers is untouched: fingerprint unchanged. Audit empty at 320x568 and 390x844 (the grade chip and
  the hub card included); exhibition, season, careers (whole seasons at both positions), camp and the rough test
  player clean.

- The owner: "improve socials even more". Done in the feed's drawing, kept to his taste (more pictures, less text):
  players post with a face, the helmet and shoulders from the uniform portrait, cropped to the avatar (teammates,
  the rival, opposing players, your own account and the profile at the top of the Social tab). Counts under a post
  are small icons, and the heart can be tapped to like a post (saved with the career). Posts carry cards: the
  reporter's final is a scoreboard (two team badges, the winner's score bright), the stat accounts' line is big
  figures, the team account posts a player-of-the-game card with your picture in the kit you wore, a fan poll each
  week (grade the day, or call the next game) answers with bars once you vote, a follower milestone (10K, 25K, 50K,
  100K, 250K, 500K, 1M and on) gets a post of your own, and "Post a photo" joins the weekly posts (your picture on
  the team's colors with your number behind).
  The audit no longer counts what is inside a folded week (it is not on screen), nor a control that has scrolled
  under a bar pinned to the bottom while the list can still scroll it out. A portrait is no longer drawn from a lost
  WebGL context (it read back noise, or an old picture, and was kept): no picture instead. Fingerprint unchanged;
  audit empty at 320x568 and 390x844, a page with every card type included; whole seasons at both positions,
  exhibition, season and the rough test player clean.

- The owner: "make it so if u are a wide receiver, when ur running or doing whatever, that u can see the lines of the
  route on the field". The route was painted already, but at 45% and thin, from where the route began, so in play it
  hardly showed. Now a career receiver's route is drawn bright and thick from where he is to where it ends, with a
  white dot on each cut still to come and an arrow at the end (past the last cut of a route that keeps going, an arrow
  the way it goes); the part already run is a faint trail. It shows before the snap and through the route until the
  ball is thrown, the catch, or he goes down; on a run play (he blocks) no route is shown, on an option it is.
  Steering through a cut with the stick now counts it as run (within a yard and a half of it, or past it along the
  stem): before, letting go of the stick sent him back to a cut he had already gone by. Fingerprint unchanged
  (careers only); audit empty at 320x568 and 390x844; a receiver season, careers and the rough test player clean.

- The owner: "make the ui better overall everywhere". Toured every screen at 390x844 (menu, settings, how to play,
  exhibition, season hub, camp, milestones, hall of fame, career hub and tabs, play calling, the field, the result
  sheet). Most read well already; fixed what did not. The live snap-grade chip stacked its letter over its words: a
  global `.mid` rule (the score bug's middle) caught the chip's "mid" grade class, so the chip's classes are now
  g-hi, g-ok, g-mid, g-lo and it is one line. Milestone and career trophy tiles carry a round mark, a check when
  earned and a lock when not, and the milestones page has the progress bar the trophies had. Career abilities with no
  slot open show a small lock and "Opens at 74 OVR" in place of a dead "Locked" button, and the heading says "no slot
  open yet" instead of "0 of 0 slots used". Hall of fame cards show the player in the kit he retired in (found by
  the team's name; new entries also keep the team and the look), and "1 games" is "1 game". The small division
  cards in the standings name their two figures (W-L, PF-PA), which both read "0-0" before a game. A long toast
  wraps inside the screen instead of running off its side at 320 wide. Fingerprint unchanged; audit empty at
  320x568 and 390x844 (the hall, the milestones and a long toast included); whole seasons at both positions, a
  receiver career and a season with the rough test player clean.

- The owner: "don't leave a lot of empty space though". Measured every screen at 440x956 (his iPhone 16 Pro Max): the
  menu, training camp, milestones, the hall of fame, the press conference (question and summary), the combine, the
  40-yard dash and awards night left 300 to 550 pixels empty under their content. Those screens are now a column
  (`.menu.fill`) whose main cards grow into the room (they never shrink: a short phone scrolls as before), with
  bigger badges, icons and type above 760 and 880 pixels of height. The press conference asks its question on the
  team's step-and-repeat wall (its short name and name, faint, tiled over a dark wash of its color, the colors
  worked out in code so the audit can read them), answers below near the thumb; the summary's wall carries the
  three results in large figures. The combine's two workouts have a faint stopwatch and football; the dash's tap
  pad fills the screen with faint yard lines; the hall shows dashed open spots up to three. The rest of each of
  those screens is now under 80 pixels (the bottom margin). Audit empty at 320x568, 390x844 and 440x956;
  fingerprint unchanged; a receiver season, careers and a season with the rough test player clean.

- The owner, on the stretched cards: "i mean fill the space but don't just yk make it look bad by expanding it,
  properly do it so it looks good expanded". The cards are back to their own size, and the room a tall phone has is
  given to real things. A hero (`PG.hero` in game.js): a large picture of a player (render3d `portrait` takes a
  width now; 600 pixels wide for a sharp picture) standing in a pool of his team's color with a caption, between a
  screen's title and its cards, sized by the room left and gone under 720 pixels of height. The menu shows your
  career player (or your season's team, or your team in the settings); the camp a player in the practice whites;
  the combine you in a plain gray workout shirt; awards night you, giving way as the winners are revealed; the hall
  the best career whose team is still in the league, under a strip of its figures (enshrined, retired, best case,
  70 to get in). The camp's drills each carry their star bar (the best score against the three marks); milestones
  carry a drawing each and the day they were earned. The press conference shows you behind a lectern with the
  team's short name and four microphones, in front of the team's wall, the question above you and the answers
  below; the summary's wall has you at the podium over the three results. Audit empty at 320x568, 390x844 and
  440x956; fingerprint unchanged; whole seasons at both positions, a receiver career and a season with the rough
  test player clean.

- Tonight, round 1 (01:50): both feet in. A pass caught with the receiver already over the sideline or the end line
  used to count, and he was then ruled out of bounds with the ball. Now a ball caught out of bounds is incomplete
  ("Caught out of bounds"), and a catch whose next steps carry him over the line (his position 0.3 s on) needs a toe
  tap: made more often by sure hands (0.5 + 0.3 a yard inside + 0.012 a point of catching over 70, held to 25-95%),
  "Toe tap · both feet in" when he does, an incomplete "Only one foot in" when he does not. No force-outs (the NFL
  dropped them in 2008). The career play grade knows both: "Toe tap at the line" (A-) and "One foot in" or "Stepped out
  before the catch", and neither counts as a drop against chemistry. The toe-tap pose in render3d was already there.
  Measured over 16 simulated games: 12 of 429 catches came down to the line, 10 toe taps, 1 one foot in, 1 out.
  A test-only tally `window.PG_FEET` (only under the harness's PG_TEST). Play changed, so the fingerprint was
  re-pinned; the old value is kept in pg.fingerprint.before-feet. Audit empty at 320x568, 390x844 and 440x956; whole
  seasons at both positions, a receiver career, exhibitions and a season with the rough test player clean.

- Tonight, round 2 (02:23): the league's numbers against the NFL's. Measured over 16 to 40 simulated games (3-minute
  quarters, so per play, not per game): 63% of completions were thrown behind the line (NFL about 20%) at 0.6 air
  yards a catch (NFL about 6) with 15 yards after the catch (NFL about 5.3), and a quarter of them gained 15+ after
  the catch. Three causes, three fixes in game.js:
  1. The quarterback's read (qbAI) went to whoever was most open, depth counting for almost nothing, so the back in
     the flat won. Now openness counts to 5 yards of room (was 7), depth 0.16 a yard (was 0.05), a man past the sticks
     gets a bonus (1.6 on third or fourth down, 0.6 earlier), a dump-off behind the line a penalty.
  2. Defenders more than nine yards from where a throw comes down stood still until the catch, then waited up to
     0.85 s more. Now everybody breaks on the throw (defAI: the far ones rally toward a spot five yards past the
     landing point, the tackling angle) and a catch costs them no extra beat (openField's new `rallied` flag).
  3. A computer runner's juke cut the tackle chance to 0.22 and he juked on most catches. Now a juke you make keeps
     0.22; the computer's works as well as he is elusive (0.45 for a 75, held to 0.3-0.65) at 1.8 a second (was 2.5).
  The contested-ball interception chance came down from 0.38 to 0.30 (deeper reads meant more contested balls and
  picks at 4%). Front-seven speeds closer to the combine's ratios were tried and taken out again: they cut the run
  game to 3.3 a carry and barely moved yards after the catch.
  After, over 40 games: 4.46 a carry (NFL 4.4), 64% completions (65), 4.9 air yards a catch, 28% behind the line,
  5.0% sacks (about 6.5), 3.0% interceptions (2.2), 0.51 points a play (0.53 before; NFL about 0.37). Still off:
  10.6 yards after the catch, from loose coverage (the nearest defender is 4.8 yards away at the catch against
  about 3); it is the next item. Play changed: fingerprint re-pinned, the old value in pg.fingerprint.before-reads.
  Also the like button's touch area was 43 px wide with a short count: 44 now. Audit empty at 320x568, 390x844 and
  440x956; whole seasons at both positions, careers at both, exhibitions and a season with the rough player clean.

- Tonight, round 3 (02:52): yards after the catch, part 2. Measured first: by coverage and role (backs out of the
  backfield are 8 yards clear in zone and 6 in man; slot receivers in man are 2.5 yards off yet still ran 11 more),
  and with a test tally of tackles after a catch (`window.PG_TKL` under PG_TEST): 70% of tries made against the
  NFL's 85 to 90%, 15% of completions went for touchdowns (about twice the league's), and the receiver ran 8.2
  yards before anybody reached him (NFL about 3 to 4).
  Two changes in game.js: an open-field tackle after a catch is surer (+0.14 on the chance; measured 79 to 84% made
  across runs; the run game, at 4.1 to 4.5 a carry, was left alone), and on the throw only the man on the receiver
  and anybody within four yards play the ball, the rest take the angle to where he will be half a second after the
  catch (he keeps running) instead of to where it lands. `ps.cy` keeps the catch spot.
  After, over 30 games: 65% completions, 9.3 yards after the catch (10.6 before, NFL about 5.3), 1.6% interceptions,
  4.1 a carry, 12% of completions for touchdowns. What is left is how plays develop, not one number: at the catch the
  three nearest defenders are mostly linemen (490 of 921), the coverage men are farther; the receiver still runs about
  8 yards before the first hand. Moved to the end of tonight's list as its own item. Play changed: fingerprint
  re-pinned, the old value in pg.fingerprint.before-tackles. Audit empty at 320x568, 390x844 and 440x956; whole
  seasons at both positions, careers at both, exhibitions and a season with the rough test player clean.

- Tonight, round 4 (03:23): a record book. The league's single-game and season marks for a quarterback (passing
  yards, touchdown passes, completions) and a receiver (receiving yards, catches, touchdown catches), kept on the
  device across careers like the hall of fame (pg.records.v1). They start where the real game's stand: the
  single-game records as they are (554, 7, 45; 336, 21, 5), the season records scaled from seventeen games to this
  league's ten (3,220, 32, 275; 1,155, 88, 14), held by invented men on the league's teams, "before your time".
  Season marks count the regular season only (a new `C.reg` tally, started from the season so far for a career
  begun before it). When a career player passes one: a live broadcast card the moment it falls in the game, with
  the crowd ("League record", past the holder's figure: game.js highCheck, the marks handed over as `recs`), a
  line in the XP sheet (+500), a note on the result sheet, and a post from the league's account with the figures
  as a stat card. The stats tab has the book: the figure, who holds it (you in the accent color), and for each
  season mark a bar of your season so far against it. Checked by lowering marks in a test (each moment fired); at
  the real marks no record fell in a whole season at either position, as it should be. Play outside careers is
  untouched: fingerprint unchanged. Audit empty at 320x568, 390x844 and 440x956; whole seasons at both positions,
  careers at both, an exhibition and a season with the rough test player clean.

- Tonight, round 5 (03:52): the form tackle as a paired motion. Most of it was there (the tackler bends to the hit,
  hands round the runner's hips, rides him down and lies across his legs; the runner falls away from the hit). What
  was missing was the drive: both men dropped straight down where they met. Now a tackle carries the pair on through
  the hit together before they are down, half a yard to 0.8 (longer the faster the tackler came in), along the line
  from the tackler to the runner, drawn on both figures over the first 0.6 of the fall so the wrap holds (render3d,
  the fall in pose; the vector kept per play in a WeakMap, off the game's state). Measured in games with the
  poseOf hook: both figures move by the same amount and the gap between them holds at the wrap distance (about a
  yard, as before); the men diving onto the pile follow the runner's drawn body. Drawing only: fingerprint
  unchanged. Audit empty at 320x568, 390x844 and 440x956; whole seasons at both positions, careers at both,
  exhibitions and a season with the rough test player clean.

- Tonight, round 6 (04:22): injuries, the rest. A shaken-up player (shaken() in game.js, about 0.8% of tackles,
  unchanged) used to stay down for a moment under a banner. Now, with cutscenes on, it is a short scene
  (SCENES.injury, 7 to 8 s, tap to skip): two trainers in team gear jog out (from about ten yards, already on their
  way) and kneel over him; then he is helped up and walks off to his sideline with an arm over each of their
  shoulders, three of his unit clapping him off, the crowd applauding. About one in six is the cart: a white cart
  with a stripe in his team's color drives out with a driver at the wheel, he is lifted onto its padded bed (the
  camera cuts as he is) and is driven off lying lengthways. The caption names him and who comes in; the booth line
  is the old one. render3d: new actor poses 'aid' (a trainer kneeling over him, reusing the bench kneel) and 'sit'
  (the driver), arms for a walk ('over' his shoulders, 'L'/'R' round his back) laid over an ordinary walk, a lying
  actor that starts down (p.lying), the cart prop, the scene camera (low on him, then wider following him off), and
  team gear (HOOD) now in the actor's own team's colors (the one existing use is team 0, so unchanged). Without
  cutscenes the banner says it as before ("carted off" for the cart). Also found by the audit and fixed: the watch
  pad's fast-forward and skip buttons, stacked, had touch areas overlapping by 5 px; now 45 px each and they meet.
  Play unchanged: fingerprint the same. Audit empty at 320x568, 390x844 and 440x956 (the scene itself looked at, both
  endings run to the end); whole seasons at both positions, careers at both, exhibitions and a season with the rough
  test player clean.

- Tonight, round 7 (04:52): a roof over the roofed stadiums. The eleven cities with one (data.js CLIM 'dome') already
  played indoors (no rain or snow, the lights on: env.roof) under an open night sky with stars and the four corner
  light towers. Now render3d's buildRoof() puts a shallow vault over the bowl, from its rim (55.6 yards up) to a crown
  44 higher over midfield, its underside dark steel ruled into panels by lighter trusses (a canvas texture), and a
  ring of lights hung under it round the field (a catwalk with 30 lamp banks and soft glows). applyEnv shows it when
  the env says roof and then hides the corner towers, the stars and the clouds and darkens the fog to the roof's;
  outdoors everything is as it was. The env key now includes the roof, so a change between games redraws. Seen in
  play from the game camera (the roof overhead, the lamps along it) and from a wide shot; switched back to an open
  stadium the stars and towers return. Exhibitions take their weather from the settings and stay outdoors; seasons
  and careers get the home city's. Drawing only: fingerprint unchanged. Audit empty at 320x568, 390x844 and 440x956;
  whole seasons at both positions, careers at both, exhibitions and a season with the rough test player clean.

- Tonight, round 8 (05:23): an all-star game. The real league's is a mark, so this one is plainly the All-Star
  Game: the Union All-Stars (UNI, blue) against the Frontier All-Stars (FRO, red), the two conferences. A career player
  who won an honor on awards night, or averaged better than a B over the season (6 points a game: more men make the
  all-star game than the All-League team, as in the real one), is invited (C.po.star, decided in closeSeason). After
  awards night the invitation comes up (and waits on the hub as a button if put off): the two sides as badges, you
  in your conference's all-star kit as the hero, your honors, and Play or Not this year. The game is a career game
  with the two all-star sides at 93, under a roof, your usual quarter length; it counts for no standings and no
  season line. After it: a result sheet over the field (the grade, the line, half the usual stat XP, 400 for
  playing, 250 if your side won, and 600 and an award for the game's MVP, a winning day of 6 points or more), and
  C.allstars counts your selections. The two sides are added to the team list as the game starts and taken off
  when you leave the result sheet (or quit), so tables, pickers and the schedule never see them; they are marked
  custom, so the booth leaves their names out. Test players: H.playCareerGame and X.career now play the all-star
  game when invited. Checked: invited from awards night and from the hub, played through by the test player with
  every number finite, 34 teams while the result shows and 32 after, back to the hub; a whole season by the rough
  player with no problem. Play outside careers untouched: fingerprint unchanged. Audit empty at 320x568, 390x844
  and 440x956 (the invitation, the result and the hub button included); whole seasons at both positions clean.

- Tonight, round 9 (05:52). First the yards-after-catch item, part 3: measured the first second after a catch over
  ten games (the nearest coverage man, not a lineman, at 0, 0.3, 0.6 and 1 s): 6.5 yards off at the catch, closing at
  only 2.6 yards a second (5.3 by a second in), moving at 5.7. Tried a wider pickup for the underneath zones (11.5
  yards from the spot instead of 8.5): separation at the catch 6.5 to 6.3, yards after the catch unchanged, so it was
  taken out again, not shipped. What is left is the quarterback's read: he throws only to a man with 1.3 to 2.7
  yards of room (qbAI's `need`) and the most open man scores best, so catches are made in open grass by design; the
  league throws into windows of about 3. Changing that moves the whole passing game and wants a session of its own
  (left open on the list, with these numbers).
  Then the next realism item, added to the list and done: the clock on a runner out of bounds. It stopped for good
  every time, all game. NFL timing: it stops and starts again on the referee's signal once the ball is set, except
  in the last two minutes of the first half (and of an overtime period) and the last five of the game, when it stays
  stopped until the snap. lateClock() in game.js; outside those windows the runoff is three quarters of an in-bounds
  tackle's (the ball is set a moment later). Measured over twelve games: early in a half the clock ran after 8 of 9
  plays out of bounds (the other stopped for another reason), late it stayed stopped on all 13. Play changed:
  fingerprint re-pinned, the old value in pg.fingerprint.before-oobclock. Audit empty at 320x568, 390x844 and 440x956;
  whole seasons at both positions, careers at both, exhibitions and a season with the rough test player clean.

- Tonight, round 10 (06:22): the kickoff landing zone. Under the current kickoff rules a kick has to come down in
  the landing zone (from the receiving team's 20 to its goal line); one that lands short of it is not returned, and the
  receiving team takes the ball at its own 40. The touchback at the 35 was already in, and the computer's kickoffs
  always come down in the zone, but your own swiped kickoff could land as far out as their 36 and be returned like any
  other. Now (kickoffBy: k.short) a kick landing more than 20 yards out is "Short of the landing zone", their ball at
  their 40, no return. Checked with a weak synthetic swipe: it came down at their 26 and the ball went to their 40.
  Computer kickoffs untouched: fingerprint unchanged. Audit empty at 320x568, 390x844 and 440x956; whole seasons at
  both positions, careers at both, exhibitions and a season with the rough test player clean.

- Tonight, round 11 (06:52): the pocket, measured and not shipped. Sacks in simulated games run at 4.3 to 5.4% of
  dropbacks against the league's 6.5 to 7%, and penalties at 3.5% of plays (the league's is about 8%, but several of
  the game's flags are only called in watched games, so the simulator undercounts them and that number is not a
  fair comparison). The quarterback (qbAI) throws as soon as he may: 99% of balls inside 2.2 s of the snap, an
  average of 1.45 s against the league's 2.8, almost never a scramble (0.1% of dropbacks) or a throwaway (1 in 687).
  Tried, in turn, over 20 to 24 games each: a progression (3.6 yards of room wanted at the top of the drop, coming
  down to 1.3 late): time to throw 1.53, because men are already 3.6 clear at 1.4 s; his first read moved to 1.9 s
  (feet set): sacks 21.8%, nearly all (74 of 75) by blitzing linebackers nobody blocked, arriving at 1.7 s; pass
  blocks held longer (2.2 to 4.6 s): no change, the blitzers are free; a hot throw when a blitzer comes free inside
  7 yards: sacks 3.6%, but interceptions 4.6%, 10.3 yards an attempt and 0.59 points a play, all further from the
  league. So it was all taken out again; nothing in play changed this round.
  What it shows: the quarterback's timing, the protection (backs and tight ends picking up blitzers, a slide), the
  hot read and the coverage tightness (round 9) are one system; tuning one knob a night moves the others the wrong
  way. Added to the list as one item for a session of its own, with these numbers.

- Tonight, round 12 (07:22): the computer's fourth-down calls. It went for it only when desperate late, or on 4th
  and a yard or less outside field goal range; everything else was a punt or a kick, so 4th and a yard inside the
  other side's 35 was always a field goal (4 of 4 in the sims). Now callPlan follows the modern chart: go on 4th and 1 from its own 35 on
  (field goal range included), on 4th and 2 or 3 between its own 45 and the edge of range, on 4th and goal from the
  2, and, two scores down in the second half, on 4th and 4 or less past its own 40; ahead in the last five minutes,
  or with a half about to end, it kicks. Measured over 24 sim games: fourth downs went 13% go / 62% punt / 25% kick
  before, 18% / 53% / 29% after (the league goes for it on about 17 to 18% of fourth downs). Seen on screen: a 4th
  and 1 at the offense's own 44, converted. Play changed: fingerprint re-pinned, the old value in
  pg.fingerprint.before-4th. Audit empty at 320x568, 390x844 and 440x956; whole seasons at both positions, careers
  at both, exhibitions and a season with the rough test player clean; the playbook check passes.

- Tonight, round 13 (07:53): the kicking game by the numbers. Measured over 16 sim games first: punts went 44.5
  yards gross and 37.8 net (the league: about 47 and 42), 13% touchbacks (about 8%), and not one fair catch, because
  a punt nobody returns live was always run back 0 to 9 yards; field goals from 50 and beyond were coin flips, since
  the computer's strike was drawn evenly from 0.55 to 1 against a bar that rises with distance.
  Now, in doKick: from his own 38 on, the computer's punter hangs it 3 to 15 yards short of the goal line instead of
  kicking it as far as he can (the coffin corner), and a punt nobody returns live ends the league's way: a fair catch
  about a third of the time, downed or out of bounds about one in seven (most of those short of the goal line), the
  rest returned about nine yards and now and then many more; one coming down inside the 10 is mostly downed or fair
  caught, and the nearer the goal line, the likelier it bounces in for a touchback. The result line says "Fair catch"
  or "47 yards, downed". The computer's leg is a little stronger (0.7 to 1). Field goals: cpuFg() draws make or miss
  from the league's rates by distance (about 97% at 30, 90% at 40, 78% at 50, 68% at 55, 50% at 60; rain and snow
  take some off) and hands doKick a strike to match, so the flight, the upright and the miss side are unchanged.
  Your own kicks, on the meter or by swipe, are untouched. After, over 32 games: punts 43.8 gross (more of them from
  short fields, which this league's offenses reach more often than the real one's), 41.0 net and 43.8 net from a
  team's own 35 or deeper, 4% touchbacks, 42% fair catches, 18% downed; field goals 8 of 11 from the 40s in clear
  weather. Seen on screen: "Punt · Fair catch" at the 20. Play changed: fingerprint re-pinned, the old value in
  pg.fingerprint.before-kicking. (Round 12 had stored its pin JSON-encoded twice; both values are plain strings now.)
  Audit empty at 320x568, 390x844 and 440x956; whole seasons at both positions, careers at both, exhibitions and a
  season with the rough test player clean; the playbook check passes.

- Tonight, round 14 (08:23): the list was done, so the next realism item was added and done: the two-point chart.
  The computer (and a career's coach) went for two only in the last 60% of the fourth quarter, at a lead after the
  touchdown of -2, -5, -10, -13, +1, +5 or +12: over 30 sim games, 2 tries in 134 touchdowns (0.07 a game; the league
  is about one in two games). Now wantsTwo() follows the modern chart: in the third quarter at -2, -5 and +1; from
  the fourth on, all of it, at -2, -5, -8 (the "down 14" play: make it and the next touchdown and kick wins, miss it
  and two still ties), -10, +1, +4, +5 and +12 (-13 is a kick now, as the newer charts have it). The quick try's
  success went from 45% to 48%, the league's rate. Over 120 games after: 32 tries in 494 touchdowns (0.27 a game),
  13 made. Seen on screen: a game summary with "15-yd pass ... (two-point try good)", a try down 5 in the third
  quarter. Play changed: fingerprint re-pinned, the old value in pg.fingerprint.before-two. Audit empty at 320x568,
  390x844 and 440x956; whole seasons at both positions, careers at both, exhibitions and a season with the rough
  test player clean; the playbook check passes. Noticed on the way: two teams can carry a player of the same
  surname (both leading rushers were "Moreau" in one game), which reads oddly in the leaders; a polish item, not
  touched.

- Tonight, round 15 (08:53): surnames. There were 30 for the 48 men in a game, so at least 18 repeated in every
  game, on the same team too ("2-yd pass from Dalton to Dalton"). Now data.js has 180 (the original 30 kept first,
  ordinary surnames, none recorded by the booth, which says no player names), and mkRoster() hands them out so no two
  men on the field share one: the second side's roster is drawn with the first side's names taken. freeName() makes
  one draw, as pick() did, then walks along the list to the next free name, so the game's generator runs exactly as
  before. A career's own name and its named teammates go in after the rosters, so a pass after them moves any
  generated man sharing a surname with them to the next free one, with no draws; an injured man's replacement also
  takes a free one. Measured: 0 repeats in 40 sim games, and 0 across a QB season (10 games) and a WR season (12
  games, the playoffs included). A season saved before this keeps its roster as it was. Seen on screen: the leaders on
  a game summary, six different names. Play untouched: fingerprint unchanged. Audit empty at 320x568, 390x844 and
  440x956; whole seasons at both positions, careers at both, exhibitions and a season with the rough test player
  clean; the playbook check passes.

- Tonight, round 16 (09:22): overtime's length and timeouts. An overtime period was a full quarter every time, and
  each side went into it with whatever timeouts it had left from the fourth. NFL rule: a regular-season overtime is
  one ten-minute period with two timeouts a side; a playoff overtime is fifteen-minute periods, with three timeouts a
  side for each pair of them. Now advance() sets the period to two thirds of a quarter in the regular season (2:00 at
  3-minute quarters) and a full quarter in the playoffs (mustWin), and gives fresh timeouts at the start of overtime
  (and of a playoff game's third period). Checked over 8 games forced to overtime: 2:00 and 2 each in the regular
  season, 3:00 and 3 each in the playoffs, every game ending properly. Seen on screen: "OT 2:00" with two timeout dots
  a side. Fingerprint unchanged (its sim has no overtime). Audit empty at 320x568, 390x844 and 440x956; whole seasons
  at both positions, careers at both, exhibitions and a season with the rough test player clean; the playbook check
  passes.

- Morning, 2026-11-16 (11:35), the owner's go-ahead after the status check: two console errors fixed, both found
  only by test runs. The 40-yard dash's clock kept ticking when another screen replaced it mid-race (the audit does
  this), throwing about sixty errors a second, and its space-bar listener stayed behind; now the tick stops the
  clock and drops the listener once the dash is gone. The booth's opening lines asked for a team's voice key about
  two seconds into the intro; when the game was already over by then (only instant test games), the All-Star sides
  had been taken off the team list and the lookup failed; vk() now treats a missing side as a renamed one (no
  name said). Each was reproduced on the old code first (31 errors in half a second for the dash; one for the
  booth, the All-Star sides removed while the intro was up) and gone with the fix; a full dash still finishes and
  scores (4.11 s, grade 100). Fingerprint unchanged; audit empty at 320x568 and 440x956 with no console errors;
  sims, exhibitions, careers at both positions, a QB season, the three drills and the rough test player clean.

- 2026-11-16 (12:10), the owner: "i want online play and global chat with free options". He chose Firebase's free
  Spark plan for the chat, phone to phone (PeerJS) for head to head, a name only, and the word filter with slow mode,
  mute and report, and deleting and banning from the console (docs/ONLINE.md). Built: an Online entry on the main menu
  and its screen (js/online.js): the name with its own colored badge, the global chat (the last fifty lines, the
  number online), a composer, mute and report on other players' lines, and unmute. The chat connects only while the
  screen is open and lets go in the background (the free plan's limit is 100 phones at once). Libraries load on
  first use from cdnjs with their integrity hashes. docs/firebase-rules.json is the database's rules: signed-in
  devices only, a line's own id, 1-16 character names, 1-140 character lines, the server's own one line per 2.5
  seconds, bans, write-once reports. Tested end to end against Firebase's local emulator (a demo project, no
  account): live with "1 online", sending, no name refused, a bad name refused, slow mode in the screen and in the
  database, a forged id, a 141-character line and reading the ban list all refused, another player's slur drawn as
  dots, a report stored with the line and both ids, a mute hiding a player, a line deleted as the owner vanishing at
  once, a ban blocking this device, the presence cleared on leaving. The filter: 16 disguises caught ("f u c k",
  "sh1t", "kill yourself") and 17 ordinary lines passed ("assistant", "Dickens", "music until"). Until the owner
  pastes the project's public config the screen says "Not set up" and has no composer. The audit now cuts a control
  in a list that scrolls inside the screen (the chat log) to the list's box, as a finger can only reach it there;
  page-level scrolling is judged as before. The service worker now caches only the game's own files, cdnjs and the
  fonts, so the chat and the matchmaking server are never answered from an old copy. Fingerprint unchanged; audit
  empty at 320x568 and 440x956 (the Online screen live, not set up, with a line's actions open and scrolled); sims,
  exhibitions, careers at both positions and the three drills clean, no console errors.

- 2026-11-16 (afternoon): the owner made the Firebase project from his phone (anonymous sign-in on, a Realtime
  Database in locked mode, docs/firebase-rules.json published) and pasted its public web config, now in js/online.js.
  Checked against the real project from the test page: signed in anonymously, live with "1 online"; a forged line,
  a line without its slow-mode stamp, reading or writing the ban list and reading the whole database all refused, so
  the published rules are the right ones; one line posted through the screen ("Setup check: Chat is open. Say hi!",
  his to delete); leaving the screen closed the connection. No console errors.

- 2026-11-16 (afternoon, "keep improving things bug fix and test more"): a test sweep (fingerprint, 30-game sims,
  the rough player in exhibitions, snow, careers at both positions and playoff-tie seasons, the three drills, the audit
  at 320x568 and 440x956, leaving a game from the pause sheet at random moments in all four modes, a hand-played
  drive at 440x956) and three fixes. 1: a damaged save (cut off, a number, null, or a list where a table belongs)
  crashed the Hall of Fame screen and would have crashed the record book; `load` now reads any save of the wrong
  kind as none (checked with six kinds of damage on every key: every screen opens, no errors). 2: playoff overtime
  re-kicked with a new toss at the start of every period; now the second and fourth periods carry on with the same
  ball, down and distance (ends changed), the third starts with a kickoff to the side that lost the first toss, and a
  period running out no longer ends the game while the second side's guaranteed possession is still to come or under
  way. 3: the two-minute warning now comes in the regular season's overtime period and in the second and fourth
  playoff periods (when the period is longer than two minutes). Fingerprint unchanged; X.bad empty; no console errors.

- 2026-11-16 (evening, "i need there to be a difficulty slider, and for the passing and throwing to be improved if
  possible, i don't want the controls changed though for throwing"). Difficulty: the three-button choice became one
  slider with five steps, Rookie, Starter, Pro, All-Pro, Legend (Exhibition, New season, Career settings; shared code
  `diffSlider`/`bindDiff`/`lvlOf` in game.js). It sets the opponent's ratings (-6, -3, 0, +5, +9) and, new, how the
  computer plays against you (`hard()`): how fast its defenders react to your throw (30% slower at Rookie, 30%
  faster at Legend), how often they hold on to a ball they reach (35% either way), and its quarterback's accuracy
  (25%). Training camp keeps its own scale. Old saves keep their level (old Pro is Pro, old All-Pro is All-Pro);
  the slider saves `dl`. The career XP bonus: All-Pro 20%, Legend 30%; "Giant killer" counts All-Pro or Legend.
  Passing: a bug. On a thrown ball the receiver ran flat out at the landing spot, arrived early on anything long,
  could not stop, and was a yard or two past it when it came down (deep balls landed 1.0 to 1.4 yards from him on
  average). He now times his run to arrive with the ball and catches it in stride (0.1 to 0.3 yards); defenders
  playing the ball do the same. The catch odds were retuned for it (base 0.83, a defender at the ball counts 0.6,
  picks 0.2) so the league stays NFL-like: 30 games, 67% completions, 2.4% interceptions, 4.3 a carry, 36.5 points.
  The throwing controls are unchanged. New tool `tools/passcheck.js`. Fingerprint re-pinned (old value in
  pg.fingerprint.before-passing); X.bad empty in exhibitions and careers at both positions; drills, season start,
  career settings and old-save levels checked; a hand-thrown 40-yard ball at 440x956 caught for a touchdown.

- 2026-11-16 (late, "improve the commentary lines and social media comments"). Booth: 15 lines rewritten and 119
  takes added (361 to 480), recorded with the same local Kokoro voices (135 new clips; the syllable check flagged
  none; every common clip decodes at its length). The most heard calls (short and good passes, runs, incompletions,
  touchdowns, sacks, picks, field goals) have more takes, and the analyst explains plays (the safety biting, a
  hat on a hat, the cutback lane, eyes on the receiver). A wording bug fixed with it: the final whistle and halftime
  calls said "the home side" wins or leads whenever your team did, home or away; they no longer say who is home.
  Pack 4.2 to 5.6 MB. Social: the thinner pools roughly doubled; fans on both sides react to how the game went
  (`shapeOf` in media.js: a nail-biter, a rout, overtime, a tie, with the score, each side's own score first) and to
  a big stat day (300 passing yards, three touchdown passes, 100 receiving yards, two touchdown catches); podium
  answers in the confident, respect and deflect tones now draw posts too (only own, team, humble, trash and
  guarantee did). Career passes `ot` to the reaction. 400 generated games: 22,787 posts, 1,432 different, none
  with a hole in it. Also: the menu figure, squeezed to about 22px when a career and a season are both saved, cut
  its name tag (audit at 440x956); it now hides under 90px (a container query). Fingerprint unchanged; audit empty
  at 320x568 and 440x956; exhibitions with the booth on and careers clean.

- 2026-11-16 (night, "it feels like i can't hit throws that should be made and feel good, i don't understand how it
  works accuracy wise improve it"). Measured with tools/passcheck.js: a wide-open receiver (3+ yards of room at the
  catch) with the ball on him (0.1 yards off) still failed to catch it about one time in five, shown only as
  "Incomplete"; the league's 66% leaned on those random misses, because nearly half of all throws arrived with no
  defender within five yards. Now: (1) the catch (resolvePass) runs from 92% with 3.2 yards of room (less 0.8 a yard
  past twenty in the air, plus or minus his hands) down to 15% with a defender on him, with no cliff; interceptions
  0.16. (2) Defenders break on the ball whenever they can get there in time (defAI), so a bullet beats the men
  closing and a floater lets them arrive. (3) A green ring on a receiver's letter, on the field and on the pad's
  button, when a throw to him now would arrive with room (`roomFor`, the same flight and reach as the play, and the
  difficulty's reaction speed). Checked: thrown at random, ringed throws were caught 20 of 20, others 34%; at Pro and
  Legend ringed throws 91 to 100%. (4) An incompletion says why: Pass broken up, Dropped, Overthrown, Underthrown or
  Off target; two new booth calls (pass.drop, pass.under, recorded). The tips explain the ring and the power. League:
  30 games, 71 to 74% completions, 1.4 to 2% picks (raised to 0.16 after), 4.2 to 4.4 a carry, 33 points. Controls
  unchanged. Fingerprint re-pinned (old in pg.fingerprint.before-catch); drills, careers, the rough player and the
  audit at 320x568 and 440x956 clean.

- 2026-11-16 (night, "i want it to be like, u could be covered super well, but if the throw is perfect and the person
  catches it then it's a catchable ball"). The perfect throw, with the same controls: every throw has a right power
  (`idealPow`: zip short, touch long, from 0.9 of the bar at six yards to 0.3 at forty-five), drawn as a white band on
  the power bar and a white arc on the letter's ring while you hold. Let go within a tenth of it and the throw's
  quality is 1, fading to 0 a quarter of the bar away (`throwQ`). Quality makes the ball tighter (error down to 40%),
  lifts the catch with a man on him from 15% to 60% (good hands count double there), and cuts picks (by up to 75%).
  After the throw the bar says Perfect, Good, Too soft or Too hard; the analyst has three new lines for a perfect
  ball caught in tight coverage (a.perfect, recorded). The computer's quarterbacks keep throwing at a half (their
  ball speed unchanged) and roll their quality by accuracy. Measured: perfect throws to random receivers 86% caught,
  75% in tight coverage; floated ones into tight coverage 23% with picks; league 75 to 78% completions (75% before,
  same sample size), 1.8% picks, 4.4 a carry, 38 points. Fingerprint re-pinned (old in pg.fingerprint.before-perfect);
  drills, careers, the rough player and the audit at both sizes clean.

- 2026-11-16 (night, "improve kickoff strength because it's so easy to have a touchback always"). Your kickoff: the
  timing bar's green was a touchback every time (and under the current rule a touchback is their ball at the 35, the
  worst deep result for the kicking side), and an ordinary swipe reached full power. Now the middle of the green
  lands about two yards short of the goal line (12% carry in for a touchback), the edge of the green about five,
  further off shorter, and a miss short of the landing zone (their ball at the 40); a kickoff swipe takes a bigger
  swing (0.55 of the screen for the length part, 3.2 px/ms for the speed part): an ordinary swipe lands at their 11
  to 19, a strong one near the goal line (15% touchbacks), only a long, quick flick goes deep into the end zone; and
  every kick varies 2.5 yards either side (`kickoffTo`). Measured on 30 kicks each: their drive starts at the 20 on
  average after a kick in the middle of the green, the 24 at the edge, 26 to 28 weaker, against the 35 on a
  touchback. Field goals, punts and the computer's kickoffs unchanged; fingerprint unchanged; the rough player, an
  exhibition with the harness player, a career and the audit clean. Test hooks: dbg.beginKickoff, dbg.kickBySwipe.

- 2026-11-16 (night, "i just can't throw good like the start, keep improving throwing and such, play the game like a
  normal player multiple tests"). New `tools/human.js`: a quarterback that throws like a person (a human beat, a
  misjudged look, uneven holds on the bar), run against this morning's version (dbf6e55, served from a scratch copy)
  and the current one, 3-minute quarters. At All-Pro the evening's changes had made it worse to play: throws arriving
  in tight coverage 22% to 38%, caught there 52% to 35%, deep 59% to 42%, points 7.5 to 4.8 a game, with "Pass broken
  up" most of the misses; the overall rate hid it. Causes: defenders broke on any ball they could nearly reach (2.5
  yards of slack), All-Pro made them react faster on top, and an ordinary throw into coverage was caught 15% of the
  time. Now: they break only on a ball they can reach (1 yard), the difficulty's reaction speed-up is 20% at the
  ends (was 30%), an ordinary contested ball 33% (perfect 70%), the white band is wider (perfect within 0.12, some
  credit out to 0.35), the bar no longer says Too soft or Too hard, open on-target balls 94%. And quarterbacks miss
  now and then (off target: behind him, at his feet, over him; 5% plus distance, pressure and a weaker arm, never on
  a perfect throw), which keeps the league near this morning's: 30 games 75 to 77%, picks 0.22. Human player, 10
  games each: Pro 77% (this morning 67), tight coverage 50% (38), deep 60% (52), points 13.3 (13.1); All-Pro 71%
  (66 to 68), tight 51%, deep 66%, picks 2.5% (5 to 9). Fingerprint re-pinned (old in pg.fingerprint.before-feel);
  drills, careers, the rough player and the audit at both sizes clean.

- 2026-11-16 (night, "i really like ... being able to see open players on the buttons ... i feel like it's the same
  players being open"). Measured over 113 pass plays with random play calls: the ring was on the running back on
  every play (fullback too), on flat, swing and drag routes 75 to 90% of the time, and on deep routes almost never
  (go 1%, seam 3%, post 6%, curl 4%); outside receivers 13 to 31%. Causes: man coverage mirrored every cut without
  losing a step, and zone defenders stood on the same landmarks every snap. Now: at a receiver's break his man keeps
  going for a beat (0 to 0.55 s: the sharper the cut, receiver against defender, and some luck; defAI), zone
  landmarks move up to 2.5 yards across and 1.5 deep each snap (not in camp), and the ring has two strengths: bright
  for a man open 4 yards or more past the line, faint for a check-down (the field ring and the pad's button). After:
  a bright ring on 63% of pass plays, spread over the tight end 41%, slot 32%, outside men 21 to 31%; the back only
  ever faint; on the same play call the first bright man is the same one 68% of the time. League 76% completions,
  1.6% picks, 35 points; the human player at Pro 77%, deep 79%. Fingerprint re-pinned (old in
  pg.fingerprint.before-breaks); careers, the rough player, drills and the audit clean.

- 2026-11-16 (night, "keep improving the throwing and catching and improving the green things on the buttons make it
  like before it was better than now"). The ring is one bright green ring again for any open man (the faint
  check-down ring is out; receivers still win at the break and zones still shift). Throwing, from 231 throws by the
  human test player at Pro and All-Pro: a third of the misses were throws off target (a miss the player did nothing
  to cause), floated balls were caught 54% against 92% for firm ones, and All-Pro picks ran to 8%. Now: your own
  throws miss their man less, by the difficulty (0.3 of the computer's rate at Rookie, 0.55 at Pro, 0.85 at Legend;
  the computer's quarterbacks unchanged); the power bar fills fast at first and slower near the top (power = hold
  fraction to the 0.6, `pwOf`), so a natural quick tap is a touch pass, not an extreme lob; the floater's slowest
  speed and highest arc are milder (0.9 and 1.35, were 0.84 and 1.45); and the harder settings add 20% to the
  computer's hands on your throws at the top (was 35%). After, 256 throws: Pro 87% with no picks, All-Pro 82%, picks
  3.6%, floated balls 72%. Fingerprint unchanged (all of it is your throws only); the passing drill 4 to 5 (3 stars);
  careers, the rough player and the audit clean. Test hooks: dbg.CHARGE, dbg.holdFor.

- 2026-11-16 (night, "i just finished a season and won the championship, not a lot of things recognize that i did win
  it, and i lost the mvp even though i considerably had a lot more of everything than second place, add a finals mvp
  as well and make that whole experience better"). The MVP bug: your MVP and Offensive Player of the Year came from
  your average game grade (8.2, or 7.5 with a playoff trip) while the other candidates were judged by numbers, so a
  far better season could lose. Now a vote (`vote` in career.js): every team's quarterback, back and receiver and you,
  scored the same way: season production against the median starter at that position, plus the team's record, and
  for the MVP a lean toward quarterbacks; your grades only break a near tie. The award cards show the winner's line.
  All-League: leading your position (receivers: the top two) puts you on it whatever the grades. New: the
  Championship Game MVP, the winning side's best man in the title game (`playerOfGame(only)` in game.js, `wmvp` on
  the result); yours is +1,000 XP, an honor in the record book and the Hall of Fame, a trophy ("Biggest stage"), and
  a card at awards night read out just before the MVP (the announcer's line recorded). The title itself: the results
  sheet says Champions with a card in the team's colors (title number, never gold) and the MVP card; the hub's season
  card is marked League champions with the MVP; the booth calls "The {team} are your champions!" (recorded for every
  team) in career and season title games (`title` on startGame); the feed leads with the league, the team, a
  trending tag, the MVP announcement, fans, the rival and an old player, and a lost final draws its own lines; the
  first podium question is about the title. Tested: a forced title season (Championship Game MVP to the
  quarterback), a forced one where you are the MVP (award, XP, trophy, record, awards night), 90 title feeds with no
  holes; fingerprint unchanged; careers, a season and the audit clean. Test hook: PG.career.vote().

- 2026-11-16 (night, "idc how u have to give me mvp on my game copy on my phone, idc how u do it"). His save is on
  his phone, which nothing here can reach, so the fix goes in the game: a one-time re-count (`recount` in career.js,
  run when the hub opens). The last finished season's MVP and Offensive Player of the Year are voted again under the
  new rules: exactly when the season is still on its closing screen, otherwise from the record book's line, games and
  team record (the other teams' records are not kept, so they count as .500). An award won is added with its XP
  (1,200 and 800), to the honors, the record book and the awards night card, with a banner, a fanfare and a note on
  the hub, once; `C.recounted` keeps it from running twice. Tested on a dominant season with the awards stripped as
  an old save would have them (both paths grant both awards, +2,000 XP, nothing on a second visit) and on an
  ordinary season (nothing granted). Fingerprint unchanged; careers and the audit clean.

- 2026-11-16 (night, the owner's screenshots at 19:23: awards night still giving the MVP to Bowen, the season card
  already the new "League champions" one). His phone was running career.js from the 19:14 push, two minutes after
  the 19:21 re-count went live: the service worker fetched with the browser's ordinary cache, and the site lets a
  copy be reused for ten minutes. The re-count had not run (it marks a season only when it does), so it will on the
  next open. Fix for every push from now: the service worker asks for the game's own files fresh each time
  (`cache: 'no-cache'`: the server answers "not changed" in a few bytes); libraries and fonts, versioned in their
  addresses, may still come from the cache, and with no connection the saved copy still plays.

- 2026-11-16 (night, "work on the crowds and stands, but also work on the textures and such"). Stands: each deck's
  four slopes now carry a seat grid measured in the world (`aSeat`, built by crowdRing in render3d.js): a seat 0.55
  yards wide everywhere (the end stands' seats had been half again as wide as the sides') and a row about a yard deep
  (rows had been twice that, so fans were tall and thin). The crowd shader: twenty-seat sections between concrete
  stairways with a handrail, tunnels into the lower bowl, a rail along the front, each row lit on its step and dark on
  its riser; fans dressed mostly in home colors with plain clothes among them and a pocket of visitors in one corner,
  shoulders, a head with hair or a cap, a little sway, and on a big play most stand, hop and raise their arms. Every
  edge is softened by the size of a pixel in seat units (hard edges sparkled as static; flat per-seat blocks, tried,
  looked like a mosaic), far off it settles to the crowd's average with a slow mottle, and a stand seen edge-on keeps
  its rows. Players: a finish per part (`partMat`, SH.rim(material, kind)): jersey cloth (an athletic mesh that fades
  where it would be under a pixel, and folds) on the torso, pads and sleeve caps; a helmet clear coat reflecting the
  ring of lights and the sky, darker below, stronger at the edges; Phong metal facemasks; satin pants. The menu and
  test models use the same. Turf: wear down the middle between the hashes. Fingerprint unchanged; the rough player,
  careers and the audit clean. Not measured: the frame rate on a phone (the test pane was hidden).

- 2026-11-16 (night, "we need to change the game name entirely to PocketFootball"). Renamed wherever a player sees it:
  the title screen (POCKET / FOOTBALL, one word that may break in two on a narrow phone), the turn-your-phone
  message, the page and home-screen titles, the manifest, the stadium video board and the sideline pads
  (POCKETFOOTBALL), the shield painted on the field (PF), the one-file build's title, the README and every file's
  header. Kept: the saved-data keys (pg.*, so every career, season and setting carries over), the internal PG
  namespace, the service worker's cache name, and the repository and web address (pocket-gridiron), until the owner
  says whether to move them. The fictional outlets in the feed ("The Gridiron Ledger") are left as they are.
  Audit empty at 320x568; the title fits.

- 2026-11-16 (night, "PocketFB for the home screen, change everything to the new name move to new address and such as
  well"). Home-screen name PocketFB (manifest short_name, apple-mobile-web-app-title). The repository renamed to
  pocket-football, so the game is at https://eddyarriaga00.github.io/pocket-football/; the old address keeps working
  through a one-page repository named pocket-gridiron that forwards to the new one (keeping any ?query and #hash).
  Saves carry over: they belong to the site (eddyarriaga00.github.io), not the path. The one-file build is now
  pocketfootball.html (the same single-file copy), the service worker's cache pocketfootball-v1. Kept on purpose:
  the saved-data keys (pg.*) and the code's PG namespace, which no player sees.

- 2026-11-16 (night, "i dont care about the old links honestly u can remove them etc, anyways lets keep improving the
  textures and visuals of the game"). The forwarding repository at the old address was deleted (it was today's,
  one commit); /pocket-gridiron/ now 404s, by the owner's choice. Visuals: every player part is darker near the turf
  and a touch brighter at the head (world height in the rim patch, vGroundY), so men stand on the grass instead of
  floating evenly lit; the apron beyond the field's pad is turf (a canvas with long mown bands and grain) instead of
  one flat dark green; each sideline's team area (between the 30s, outside the border) is outlined in white with
  the turf inside worn darker; the football is pebbled leather, darker at the tips, with a soft sheen. Also: the
  test server (tools/serve.py) queues 128 connections; the default five dropped scripts when the page asked for
  fifteen at once, which showed as the 3D view not starting in the test pane. Fingerprint unchanged; the rough
  player, careers and the audit clean.

- 2026-11-16 (night, "i obviously don't want a realism look ... i want visuals and texture and more to be better
  looking but i don't want it to look more realistic ... u can research and use anything u need"). Research (three.js
  forum and NPR tutorials, stylized art-direction write-ups): cel shading in two to five bands is cheap on phones,
  shadows read better tinted than only darkened, inverted-hull outlines are the cheap outline, and a limited bold
  palette with less fine detail keeps play readable. Built as a second style, Settings → Look → Style (Classic /
  Stylized; the page reloads, saves kept; `SET.look === 'toon'`, `SH.toonOn()`): players in MeshToonMaterial with three
  bands and cool tinted shadows, a hard-edged painted highlight on helmets, no cloth noise; an ink outline round the
  big parts (the same instances again, back faces pushed out 0.018); the turf clean (grain and wear off, bolder
  mowing stripes); the crowd and the whole picture more saturated (the finishing pass 1.28 instead of 1.1). Classic
  stays the default until the owner picks. Fingerprint unchanged; the rough player, careers and the audit clean in
  the stylized look; no shader errors.

- 2026-11-16 (night, "default to new style so i can test"). Stylized is now the default: everyone who has not chosen
  gets it (`look !== 'classic'`); Settings → Style still switches to Classic.

- 2026-11-16 (night, "make default accent color white"). White is the default accent; settings saved with the old
  default (blue) switch to white once (`accV: 2`), and an accent picked after that sticks. Audit empty at 440x956.

- 2026-11-16 (night, "improve the contracts and more things improve time and events, add news to the league and more
  for socials, organize it better to not clutter with many messages to scroll up and down"). The career hub: the coach
  paragraph, the trust block and the chemistry card (each with its own note) became four tiles (XP, contract, trust
  with the role and drive share, chemistry) and one Inbox card holding whatever waits on you: the week's event, a
  contract extension, an endorsement offer, the coach's last word. Tabs: Upgrade, Season, News (new), Social, Stats.
  The next game's card carries its date (seasons open the Sunday after Labor Day, a year per season). News
  (C.lnews, newsAfter): your headline, an upset, a rout and a shootout from the week's other scores (regular season),
  the last unbeaten and the winless, a coach fired after 0-5, a stat leader (a different category each week), an
  injury around the league, two deals at the deadline (week 6), the champion and the big awards; filters All, your
  team, Around the league; a week's biggest story also goes into your feed from the League Wire. Contracts: a Season
  tab card (pay, years left, market value, career earnings, the incentive); an extension offered once in the last
  year of a deal when you are playing well (a B-plus over three games, trust 60), never below current pay, gone at
  season's end, with Ask for more once (likelier with trust and form); free-agency offers carry an incentive (make
  the playoffs +1,000, All-League +1,500, top three in your main stat +1,200, paid at season's end) and you can ask
  each team for 10% more once (it may raise, hold or walk away). Weekly events (about two weeks in three), one choice
  each with its effects shown: film with your partner, a hospital visit, radio, a party, a photo shoot, mentoring a
  rookie, the rival's clip, the trainer, autographs, the coach asking your idea, an agent leak, a players-only
  meeting. Social: eighteen posts a week (was 32), this week's top six first with Show all, one reply under each post
  and the rest folded. Tested: two full careers with free agency, forced extension and events, the news and offers
  screens at 440x956; fingerprint unchanged; the rough player and the audit clean.

- **2026-11-16 late: more commentary, more social variety, posts about what you did.** Asked for: "keep improving the
  comments on socials and commentary lines". Commentary: the calls that repeated most in four test games got more
  takes (third and short, second down calls, first and goal, team time-outs, team touchdowns, back catches, first
  downs, flags, kickoffs and returns, quarter ends, the two-minute warning, deep shots and more; 553 takes in all),
  and three new calls: a third-down conversion, a fourth-down conversion, a touchdown from forty yards or more.
  Social: the repeating pools grew (stat captions and their replies, the radio show, the former player, the rookie
  posts, the other team's player, the losing threads). New posts that follow your choices: the weekly event you
  accepted shows up the next game (your partner on the film session, the team account on the hospital visit, the
  radio on the interview, a fan who saw you out at the party, the photographer, the rookie you mentored, the rival
  answering, the autograph line, the reporter on the leak, the teammate after the meeting); season milestones
  (passing, receiving and rushing yards and touchdowns, tackles, sacks, interceptions) from the stat accounts; and a
  signing or extension from a reporter and fans (and your old team's fans when you leave). Hub labels at 10px, and the
  hub's tiles go two by two below 360px wide. Tested: every event post and both deal kinds generated, two full QB
  seasons and a WR season with milestones, the rough player, the audit clean at 320x568 and 440 wide; fingerprint
  unchanged (the new calls do not touch play).

- **2026-11-17: landscape on phones, the whole screen on a computer, a better controller.** Asked for: "make it work
  fully on landscape on mobile, and fully on pc, optimize controller to be better since a lot of changes have
  happened". Landscape: the "turn your phone upright" screen is gone; a phone on its side, a tablet or a computer
  gets the field across the whole screen with a narrower lens (no stretched stands at the edges) and the camera a
  little closer, the scoreboard and meters in a centered column, the menus in a centered 640px column, the play call
  five cards a page (pager and controller paging follow it), shorter sheets that stop under the scoreboard, a
  compact intro card, dialogs that scroll with their buttons whole, and the notch edge kept clear. Turning the phone
  mid-game redraws at the new size (no pause). The installed app may now rotate (manifest orientation any).
  Computer: the scoreboard and buttons a size up on big screens; keyboard badges on the buttons beside the field
  (Space, J, K, Shift...), receivers numbered 1-5 to match the throw keys; the menus and play call work from the
  keyboard (arrows move a ring, Enter picks, Esc back, Q and E tabs). Controller: the buttons beside the field show
  which button does what, with shapes on a PlayStation controller (receivers too); it takes over from the keyboard or
  the screen on any press; the d-pad moves the difficulty slider, opens the folded news weeks and replies, and the
  right stick scrolls long screens; it rumbles where a phone would buzz. Touch screens look as before. Also: two hub
  labels shortened (cut at 390 wide), and the audit now treats a card past the edge of a sideways-scrolling row as
  off screen. Tested: the audit clean at 740x360, 667x375, 1280x800 and 390x844 (menus, exhibition, career, season,
  camp); the rough player and a career sideways; rotation both ways mid-play; keyboard and a simulated Xbox and
  PlayStation controller through the play call, a snap, a run and a pass; fingerprint unchanged.

- **2026-11-17: more awards and achievements.** Asked for: "add more awards and achievements". Awards night (Career):
  Comeback Player of the Year (read out when last season graded C or worse and this one is good; wins at a B+
  average), the All-League second team (read out when you are on it: the next quarterback, the next two receivers),
  and Man of the Year every season (two or more community events accepted that season, the hospital visit, the
  autographs, mentoring the rookie, with a decent season), each with its own announcer line. Career trophies, 15 to
  31: Most valuable, Unstoppable (Offensive Player of the Year), First impression (Rookie of the Year), Back again
  (Comeback), Man of the people, Player of the Week, Weekly regular (five times), All-Star, Big numbers (2,000 passing
  or 1,000 receiving yards in a season), End zone regular (20 TD passes or 10 TD catches), Record breaker, Locked up
  (an extension), New city (a free-agency move), Franchise player (five seasons with one team), Iron man (50 games),
  Household name (a million followers). Milestones (every mode), 12 to 25: Gunslinger (300 passing yards), Half a
  hundred (50 points), Statement (win by 28), Nail-biter (win by 3 or fewer), Brick wall (win holding them under 150
  yards), Comeback (win from 14 down), Clutch (take the lead for good in the 4th or overtime), Legendary (win on
  Legend), Lifer (50 games), Full slate (finish a regular season), Perfect season (unbeaten regular season), Most
  valuable (League MVP in Career), Hall of Famer (voted in). Also: the one-file build leaves out code comments
  (tools/strip.js, checked by the parser to be the same program), which frees about 230 KB under its 16 MB limit;
  two more hub tile labels shortened. Tested: careers with the new awards forced and won, trophies and milestones
  earned, the audit clean at 390x844, the rough player, fingerprint unchanged in the game and in the one-file build.

- **2026-11-17: the NFL calendar.** Asked for: "make sure now that the schedule is similar to that of the nfl i want
  same amounts of games played and more all that to be the same, rules and more". Season and Career now play the NFL
  season (league.js, L.fmt 3): 17 games in 18 weeks with one bye (weeks 6 to 11), opponents by the NFL formula (the
  division twice, a same-conference division on a three-season rotation, an other-conference division on a four-season
  one, two same-place games in the conference from last season's standings, one same-place game across, the 17th
  hosted by each conference in turn), eight or nine home games, week 18 all division games, four primetime games.
  Playoffs: seven a conference (four division winners seeded by record, three wild cards), the first seed's bye, wild
  card 2 v 7, 3 v 6, 4 v 5, the first seed against the lowest seed left, conference championships, the final two weeks
  later on the calendar. A new bracket (four columns, seeds, the bye), a "Lost in the wild card round" finish (+100
  XP), the trade deadline after week 9, winter weather from week 12, a bye week note (and it heals a knock in Career),
  bye rows in Season's schedule. Scaled to 17 games: the league's season records (now the real game's marks; a
  ten-week mark under them goes back to the old holder), the season milestone posts, two trophies (4,000 yards / 30
  TD passes for a quarterback, 100 games for Iron man), Man of the Year at three community events. Saves mid-season on
  the ten-week calendar finish it, then move over. Rules checked: overtime (both sides get the ball, ten minutes in
  the regular season, fifteen in the playoffs), the kickoff touchback at the 35 and the two-point chart were already
  current. Quarter length stays a choice (the clock between plays is accelerated, as in console football). Tested:
  12 seasons of schedules checked game by game, 600 seasons through every playoff path, careers and a Season through
  the audit at 390, 320 wide, the rough player; play unchanged (the fingerprint differs only in the schedule, re-pinned
  as pg.fingerprint, the old one kept as pg.fingerprint.before-nfl).

- **2026-11-17: three-minute quarters by default.** Asked for: "by default quarter length should be 3 minutes like
  before". The code's default was already three minutes, but a pick was remembered: an exhibition opened at the last
  length chosen, and a career or season kept its own. Now an exhibition opens at 3 minutes every time, and each saved
  career and season goes back to 3 minutes once (C.qlV / S.qlV); a length picked after that sticks. Tested: saved 5-minute
  settings and career come back at 3; fingerprint unchanged.

- **2026-11-17: more field detail.** Asked for: "keep improving the field, add more details". Painted: a band of the
  team's second color a yard inside each end zone, the end zone names edged in that color over a dark edge; a thin
  dark edge under the yard numbers so they stay crisp far off; the lanes the ball lives in (down the middle and along
  each hash) trodden paler and flatter, most between the 20s. Built: goal post pads in the home team's color with a
  white band; yardage markers every ten yards just off the far sideline (white boxes with the number facing the field,
  orange G boxes at the goal lines; one mesh of faces on a six-number atlas, the bodies in the merged sideline mesh).
  Checked up close with the debug camera and at play distance upright and sideways; no new errors.

- **2026-11-17: ball carrier animations.** Asked for: "improve the animations". The survey found the juke was only a
  tilt of the hips, the spin only a turn, and a broken tackle not shown on the runner at all. Now the juke is two beats:
  the plant (low on the outside foot, shoulders and helmet selling the other way) and the cut (a hard lean into the new
  direction, the free arm thrown out for balance), its side read from the burst sideways; the spin goes low with the
  ball locked in both arms against the chest; and a runner who breaks a tackle stumbles through it (chest pitched
  forward, free arm flung out, a wobble at the hips) for under half a second (game.js counts it on p.shrugN, which play
  never reads). Checked frame by frame with the debug camera; fingerprint unchanged, the rough player clean.

- **2026-11-17: real motion capture for the throw.** Asked for: "research to help u here ... search for free things
  online, github repos may help, libraries and anything to help u", then "you have the okay for any file, check
  everthing and choose the best ones for my game". Researched: the CMU Graphics Lab motion capture database (free to
  use in a product, not to resell; football throws and catches, runs, cuts), Quaternius' Universal Animation
  Libraries (CC0, on a different rig and mostly not football), Bandai Namco's and Ubisoft's sets (non-commercial, or
  little sport), the three.js IK solvers (the figures already have their own). Downloaded ten CMU clips (BVH, the
  sfd158/cmu-mocap mirror) into a scratch folder, surveyed them (throws found by the speed of a hand over the head),
  drew them as stick figures, and chose 79_91: a clean overhand throw. Converted it to the figure's joints
  (tools/mocap: the arms fitted so the elbow and hand land where the thrower's did, since the figure's arm has no
  twist; the chest's turn and lean measured against the line of the throw), as the THROW table in render3d.js: the
  wind-up now eases into the real cock (shoulders closed, ball behind the ear, elbow high) as the power bar fills, and
  the throw plays the real whip, release and follow-through across the body (0.35 s in the capture, 0.32 in the game),
  the head turned back so the eyes stay on the receiver; lob and bullet still finish differently. Also from the
  captures: the juke's plant goes lower (a real hard cut takes the hips to about four fifths of standing, 78_28) and
  the running arms swing as far back as forward with the elbows bent past a right angle (09_01). A test strip,
  PG.r3d.throwStrip, draws the quarterback through the table. Checked in strips from the side and from behind and the
  stride measured; fingerprint unchanged, the rough player clean. Credit: the data used in this project was obtained
  from mocap.cs.cmu.edu; the database was created with funding from NSF EIA-0196217.

- **2026-11-17: the catch from real motion capture.** Asked for: "keep going" (after the motion-capture throw). In CMU
  34_01 (two players throwing a football to each other) the receiver takes a chest-high ball with the hands out in
  front of the chest and the elbows bent (about 70 to 80 degrees), then in a quarter of a second pulls it into the belly
  with both hands, the left hand crossing to the right, before it goes under one arm. Now a ball at chest height is
  taken that way (high balls still straighten the arms, over-the-shoulder and contested catches unchanged), and after
  every catch the receiver secures it with both hands for 0.26 s (the SECURE table in render3d.js) before the carry.
  Tried and left: the Cabbage Patch and the Twist in CMU 15_04 for touchdown celebrations; the clip is a three-minute
  mix and the dances could not be cut out reliably. Checked in the catch strips and catchTest; fingerprint unchanged,
  the rough player through a receiver's career clean.

- **2026-11-17: full 53-man rosters.** Asked for: "have full rosters with full character names and such, like normal
  nfl teams the same amount of players and such". New js/roster.js: every team carries 53 (3 QB, 3 RB, a FB, 6 WR, 3
  TE, 4 OT, 3 OG, 2 C, 4 DE, 5 DT, 4 OLB, 2 MLB, 6 CB, 2 FS, 2 SS, K, P, LS), each with a first and last name (all
  1,696 full names different, no surname twice on a team), a number inside the NFL's ranges for his position (none
  twice on a team), an age, a depth-chart place and his own rating against the team's. Made from each team's own
  seed (never the game's generator, nothing saved), the same men every game and season. Games take their starters
  from it (mkRoster: until now the starters were made up each game, surnames only), the sideline reserves are the
  team's backups in their own numbers, names and builds, and the player of the game is named in full. Season's
  Roster tab shows all 53 (starters in bold with their stat lines and the ratings they have grown), and its saved
  starters take the roster's names; Career's Season tab ends with the team's 53, you in as the starter at your
  position (the man you replace becomes the first backup, the last backup makes room) and the feed's teammates in
  their spots; a new career (or a move) takes its feed teammates from the roster. Balance over 16 computer games
  is where it was (75% completions, 2.1% interceptions, 3.9 a carry); the fingerprint re-pinned (now a team's starters
  are its own, so a matchup decides more), the old one kept as pg.fingerprint.before-rosters. The audit clean at 390,
  the rough player clean.

- **2026-11-21: movement reworked: a walk and a run are now different gaits.** Asked for: "improve running
  animations, improve walking animations, improve movement entirely". Measured real walks, jogs and runs (CMU
  captures 07_01, 08_04, 16_35, 35_17, 09_01, 09_03 with the new tools/mocap/gait.py) against the game's stride and
  rebuilt it on the numbers. Walking (under about 1.7 hip heights a second): a foot is down for more than half the
  cycle, lands on the heel with the toe up and rolls flat, the hips are highest over the planted foot, the arms hang
  nearly straight and swing about 0.45 either way, the body is upright (it leaned nearly as far as a jog). Running:
  the hips sink further under the weight and rise higher between steps (0.03 to 0.07 of their height, from 0.016 to
  0.05), the heel snaps up sooner and higher behind him, the elbows stay bent past a right angle at every speed (they
  opened out at a jog), the hands go further back than forward, the lean grows with speed. Both: the hips roll with
  each step and the shoulders tip the other way (a new chest-roll channel, CHRZ; each leg is solved from where its hip
  joint really is, so the feet still stay where they land, also under a lean into a cut), the shoulders turn against
  the hips at a walk too, the helmet stays on where he is going, the feet land nearer his line than straight under
  the hips, and he leans into a start and back against a stop, the hips sinking as he brakes. A backpedal keeps the
  chest over the toes and the hips low (it leaned back). Officials, the chain crew and the reserves who pace the
  sideline walk on the same stride (the pacers' legs were two sine waves and their feet slid). Measured (gaitTest,
  which now follows the heel and the toe separately): a planted foot moves at most 1.1 cm at a walk and 2.2 cm flat
  out, and never sinks more than 0.2 cm; strips checked from the side and the front at a walk, a jog, a sprint and a
  backpedal; fingerprint unchanged, the rough player through two games and a career clean.

- **2026-11-21: everyone a little quicker.** Asked for: "make everyone move a little quicker". One number, QUICK =
  1.07 in data.js: every position's top speed and every man's acceleration are 7% up (a career player's and a saved
  season's starters too: Season now works a starter's speed out from his rating each time instead of keeping it).
  Two things were moved with it so the game plays as it did. The thrown ball is 7% quicker, so a pass meets the
  coverage as before. Pass protection holds 21% longer, because a free rusher now closes on the quarterback sooner
  (without it sacks went from 4.3% of dropbacks to 5.6%). Over 48 computer games on the same seeds, old speeds
  against new: completions 75.6% and 75.0%, interceptions 2.7% and 2.5%, sacks 4.3% and 4.8%, 4.17 and 4.04 yards a
  carry; about 7% more plays fit in a game, so scores are a few points higher. The human-like test quarterback
  completes 92% (88% on the old speeds). The stride at the new top speed still keeps a planted foot within 2.2 cm.
  Fingerprint re-pinned (the old one kept as pg.fingerprint.before-quick); the rough player through two games and a
  career clean.

- **2026-11-21: quicker legs.** The owner on the 7% speed-up: "i meant like how quick they move movement wise increase
  that cuz it feels like they walk/run too slow": the turnover of the legs and arms, not the speed over the ground.
  The figures are drawn half as big again as life, so a stride sized for the body turned over slowly. Every step is
  now 22% shorter (CADENCE in render3d.js; a shuffle's 12%), so at the same speed the legs and arms go 22% quicker:
  about 1.9 steps a second at a walk (1.6 before), 3.6 at a jog (2.9), 4.3 to 4.7 flat out (3.5 to 3.8), close to what
  people do. The hips travel a little less far over a planted foot, so a runner is still in the air between steps.
  Officials, the chain crew and the sideline walkers follow. Drawing only: fingerprint unchanged; a planted foot moves
  at most 1.9 cm, sinks at most 0.3 cm at the very top speed; strips checked; the rough player clean. The 7% speed over
  the ground from earlier today is still in; the owner is asked whether to keep it.

- **2026-11-21: a rag doll on the falls.** Asked for: "what i need now is better rag doll physics and such". A fall
  was one pose eased to another in 0.3 s, the same for every tackle. Now (render3d.js: hitOf, ragHit, flop) a hit has
  a size (how fast the two men were closing, from their speeds a frame before the hit) and a direction (which way it
  shoves him, in his own frame). A hard hit puts him down in 0.21 s and a drag-down from behind in 0.36; a hard one
  head on lifts him off his feet first. Fifteen joints (shoulders, elbows, hips, knees, chest, helmet) are weights on
  springs: knocked backward his arms and legs are left out in front and his chin goes to his chest, knocked sideways
  everything is left on the side the hit came from and he turns as he goes down; limp while he falls, stiffening as
  he gets up. Where he lands the body bounces (higher the harder the hit, then a second small one) and the limbs are
  jolted outward and settle. The arm with the ball keeps most of its hold; the tackler and the men who pile on feel a
  share of it; a man run over is knocked the way the runner was going; a quarterback's slide and the staged falls in
  cutscenes are left alone. The poses he ends in and the solver that keeps everyone on top of the turf and out of each
  other are as they were (staged tackles from six angles: nothing under the turf, the two bodies clear of each other
  from 0.3 s). Drawing only: fingerprint unchanged; the rough player through three games and a career clean.

- **2026-11-21: gang tackles.** Asked for: "improve more, especially with multiple people tackling the same person".
  One defender tackled; up to two more near the play lay flat across the runner's chest afterwards, arms out, and
  with the tackler that made a stack three men high that the runner did not feel. Now the first man in goes high
  (chest onto the runner's, arms round him) and the second comes in beside him a beat later (0.12 s), short of the
  others, on the turf at the runner's shoulder with both hands on him. Each hits as he arrives, sized by how fast he
  was coming: the runner's rag doll takes a second and a third shove from where each man came (ragKick: added to
  what his limbs are already doing, and if he has landed he is bounced again), the tackler under them feels a share,
  and each of them has his own landing. Also on every fall: the whole body rocks away from a hit in the side and once
  more where it lands. A test for it: tackleStrip(angle, { gang: [angle, angle] }) stages one or two more defenders.
  Two-man tackles from four angles still have nothing under the turf and the bodies clear of each other; fingerprint
  unchanged (drawing only); the rough player through three games and a career clean.

- **2026-11-21: the rounding-out pass.** Asked for: "what is missing to make this a fully rounded and ready to play
  game, add those details and more". An audit of what a finished game has that this one did not, and what was built:
  - **Kickers and punters.** Field goals, extra points, punts and kickoffs were performed by the quarterback's (or
    the middle linebacker's) figure, name and number. Now the roster's K and P do them (`asSpec` in game.js;
    `PG.roster.spec`): their number on the field, their name in the scoring log ("Thorne 42-yd field goal",
    "(Thorne kick good)"), and a Kicking line in the leaders (FG and XP made/tried, box key `K`). Drawing and
    bookkeeping only: the fingerprint is unchanged.
  - **Injury substitutes.** The man who came on for a shaken-up player was a made-up name and number. Now he is the
    next man at that position on the 53 (`PG.roster.backup(ti, slot, skip)`: a second injury at the position takes
    the man after him; the one fullback is covered by a running back). Same slower, six-points-lower sub as before.
  - **Saves** (Settings › Saves, `showData`): what is saved and its size, Save file (share sheet on phones, a
    download elsewhere), Copy as text, restore from a file or pasted text (checked: this game's keys only, each one
    readable; asks before replacing), and Erase everything behind a second tap. Backup format:
    `{ app: 'PocketFootball', v: 1, version, at, data: { 'pg.*': string } }`. Nothing leaves the device.
    Inside another page (the embedded single-file copy, which may not hand over a file) only Copy as text is
    offered (`framed`).
  - **About** (Settings › About, `showAbout`): the version (`VERSION` in data.js, now 1.0: raise it when a release
    changes what players see), how to install to the home screen, that the league is fictional, and the credits
    (three.js, Kokoro-82M, Archivo, and the CMU motion capture acknowledgement its licence asks for).
  - **Rosters** (Settings › League › Rosters, and a Rosters button on the Exhibition screen, `showRosters`): any
    team's 53, stepped through with the arrows.
  - Small: a long name in a roster row wraps instead of being cut (the audit found it at 320 px); typing in a text
    box no longer moves the keyboard focus ring.
  Already there, so left alone: the first-time training camp offer, coin toss, two-minute warning, kneel and spike.
  Checked: fingerprint unchanged; X.exh 3, X.career QB 2 and WR 2 clean; the kickoff and a punt show the right man;
  backup → restore gives back every key byte for byte, erase leaves only fresh settings; the audit is empty at
  390x844, 320x568, 740x360, 667x375 and 1280x800 (it now walks the three new screens). Build 16,630,628 bytes
  (about 146 KB under the limit). Still missing, not built without his say-so: head-to-head online, roster changes
  between seasons (draft, retirements), punting stats, cloud saves across devices.

- 2026-11-21: closer to the pro game (the owner: "make it more close to the nfl as possible"). Read against the
  current rules first; most were already in (overtime, the touchback spots, the two-minute warning, the clock out of
  bounds, the flags, the 17-game calendar, numbers by position). What was not, now is:
  (1) The kickoff lines up as the league's does now: the kicker alone at his 35, ten cover men on the other 40,
  seven of the receiving side on their 35 and two just behind, two men back deep; nobody but the kicker and the men
  back deep moves until the ball is fielded (`beginKickoff`, `ps.ko.dyn`, `kickTick`). Measured over 40 kicks each
  way: returns end at the 23.6 on average, 21.3 with the old running start. `window.PG_KOOLD` brings the old one
  back for measuring. (2) After a safety the side that gave it up kicks from its own 20 (`G.freeK`,
  `beginKickoff(t, true)`): the old line-up with a running start, no landing zone, no touchback aimed for. Unwatched
  games still spot the ball at the 35. (3) Play clock: 40 seconds after an ordinary play, 25 after a stoppage or a
  change of possession (`PC`, `PC_ADM`, `G.adm`); it was 35 always. (4) Challenges: winning one earns a third
  (`G.chalWon`); after the two-minute warning of either half and in overtime no coach may challenge, and the booth
  puts a wrong spot right itself at no cost (`boothTime`, `resolveChallenge(t, true)`). (5) The stat sheet: first
  downs, third downs, sacks, penalties and yards, time of possession (`ts`, `topTick`, kept out of `G.stats`, which
  the fingerprint reads); leaders add the passer rating and interceptions, a Defense line and a Punting line
  (`prating`, `dscore`, box keys punts / puntyd / in20). (6) Standings: your division's table shows division and
  conference records and the streak (`dw`/`dl`, `cw`/`cl`, `sk` in `league.js`); ties break on head to head, then
  division record for sides of one division, then conference record, then points. Version 1.1.
  Checked: fingerprint unchanged; `X.exh(3)`, `X.career` QB and WR, `X.season(1)` clean; a staged free kick both
  ways; a staged booth review and third challenge; play clock 40 / 25; possession summed to the game's length; audit
  empty at 320x568, 390x844, 740x360, 667x375, 1280x800. Not done: an onside kick may still be tried only late
  (the league now lets a trailing side declare one at any time); blocked kicks; fouls on returns; offsetting fouls.

- 2026-11-21: no teleporting between plays, and the last four rules (the owner: "no teleporting and floating ...
  play after play they have to walk to the spot not float over"; and "continue" on the four rules left over).
  Between plays (`keepOn`, `walkOn`, `stoodNow`, `tween` in `game.js`): the field used to be emptied when the
  play-call sheet opened, and the next line-up appeared in a huddle (or, for kicks and kickoffs, already in place).
  Now the men who were on the field stay on it and walk (jog, for a long way) to where the next huddle forms while
  the sheet is up; the next line-up takes each man from where he stands (the same man, else the nearest of his side
  who went off, else his own sideline) and he jogs to his spot in 1.1 to 2.6 seconds by distance. Kicking units and
  kickoffs run on the same way. The snap and the kick wait for the last man instead of dropping him on his spot.
  Watched games only: simulations and drills are as before. A tackled man is simply on his feet when the walk
  starts (there is no get-up move yet).
  Rules: your onside kick is offered whenever you trail in the fourth quarter or overtime (was only the last
  minute or so; the computer still tries only late); a field goal is blocked about one time in fifty
  (`ps.kick.blocked`); a block in the back on about one return in fourteen of eight yards or more, ten yards from
  where the returner went down; offsetting fouls on about one after-play flag in seventeen (down replayed). The
  last three are watched games only and off the game's generator, so the fingerprint is unchanged. Version 1.2.
  Checked: fingerprint; `X.exh(6)`, `X.career` QB and WR, `X.season(1)` clean; in a staged game 22 men were on the
  field with the sheet up and moving to the huddle, and jogging in from there after the call. Not watched on
  screen (the test pane's screenshots lag a frame behind): judge the walk by eye on the phone. Blocked punts and a
  foul that brings back a return touchdown are not in.

- 2026-11-21: the rule book, What's new, and three more rules (the owner: "if it's in the nfl add it ... add a
  what's new tab for new additions and make sure to somewhere address all the rules in the game"). Version 1.3.
  Rule book (`RULES`, `showRules` in `game.js`): every rule the game plays by in seven groups (the game, scoring,
  kicks, overtime, flags, replay, the season), as cards with the How to play pictures; from Settings › Rules and
  from How to play. Written from the code, so change a rule and its card together. What's new (`NEWS`, `showNews`):
  versions newest first; from Settings › Help and How to play. Add an entry and raise `VERSION` with every release
  players can see. Rules: a punt is blocked about one time in 125 (other side's ball behind the line); a kick or
  punt return for a touchdown is called back about one time in twelve for a block in the back (`ps.callBack`); an
  onside kick is offered before any of your kickoffs while you trail. All watched games only, off the generator.
  Fixed on the way: the final sheet ran 14 px wide on a 320 px phone when a leader's line was long (it wraps now);
  the menu tagline's contrast over a bright scene. Checked: fingerprint; `X.exh(6)`, `X.career` QB and WR clean;
  audit (now walking the rule book and What's new) empty at all five sizes.

- 2026-11-21: art from an image tool (the owner asked for art from an image tool, then "do
  the menu and icon"). Version 1.4. Two pictures drawn by an image tool, prompted with no
  name, no text, no logos and no yellow: a navy helmet with a white stripe and teal mask under floodlights (the
  home-screen icon: `icons/icon-512/192/180/32.png`; the old drawn `icon.svg` is gone so browsers show the new one)
  and a quarterback throwing in a night stadium (`art/title.jpg`, 1280 wide, 205 KB), shown behind the name at the
  top of the main menu (`.home .kv` in `game.css`: the picture and a dark fade on its `::before`, so the name
  reads on the left and the audit can read the background). Credited in About; listed in What's new. The full-size
  originals are not in the repo. Checked: fingerprint; audit empty; looked at on 320x568, 390x844, 740x360 and
  1280x800. An installed home-screen icon may not change until the game is removed and added again.

- 2026-11-21: pictures built into the menu's boxes (the owner: "... make custom boxes or
  ui that is more integrated with things"). Version 1.5. Five more pictures from the image tool, same recipe
  (subject in the right third, the left dark and empty, no text, no logos, no yellow): a player walking out of the
  tunnel (Career), a silver trophy in confetti (Season), two helmets nose to nose (Exhibition), cones and a sled
  (Training camp), a ball in a web of light (Online); `art/m-*.jpg`, 900 wide, 70 to 90 KB each. Each sits on the
  right of its box behind a fade into the panel (`.home .mode::before`, `--art` and `--ay` per box in `game.css`).
  Chrome stopped saving files from that site after the first, so the rest came across as text on the clipboard
  (`navigator.clipboard.writeText` of a canvas JPEG after a real click, then `pbpaste | base64 -D`); the clipboard
  was cleared afterwards. Audit empty at 320x568, 390x844, 740x360, 1280x800. Next places for the same treatment:
  the play-call sheet, the halftime and final sheets, team cards.

- 2026-11-21: pictures on the in-game sheets. Version 1.6. Two more from the image tool, same recipe: a playbook
  board with chalk routes and a whistle (`art/s-call.jpg`) across the top of the play-call sheet, and a stadium
  scoreboard with a blank screen (`art/s-score.jpg`) across the top of the halftime and final sheets. Both sit on
  the sheet's `::before`, 150 and 190 px tall, fading down and left into the panel (`--pn` is the panel colour as
  three numbers). Fingerprint unchanged; audit with a played game empty at 320x568, 390x844, 740x360, 1280x800.
  Also: comments and notes tidied, and commits from here on carry no co-author line (the owner's wish).

- 2026-11-21: rosters change between seasons, and a picture on every sheet. Version 1.7. `js/roster.js` has a
  league year (`PG.rosterYear`, read by `sync()` on every lookup; 0 outside a career or a season, the mode's year
  less one inside it, set in `showHub`, `hub` and `showMenu`). For each year past the first every man is a year
  older; he leaves at 37, often from 32, and otherwise now and then (5% of starters, 14% of backups); a rookie of
  21 to 23 takes his place and number; the young improve a point, the old lose one. Nothing is saved: the same year
  gives the same men. Measured on one team: 8, 5, 8 and 10 rookies in years 1, 2, 5 and 10, the average age
  between 25.7 and 27.5, 53 different numbers and surnames every year, year 0 unchanged. A rookie is marked in the
  roster table. Not built: a draft screen for the league, trades, rookies of the user's own position competing with
  him. Sheets: every `.sheet` now carries the scoreboard picture across the top (the play call keeps its playbook).
  The get-up move asked about earlier was already there (`up` in render3d.js: the pile gets off and the runner
  rises during the dead time). Checked: fingerprint; a QB career, two Season years (roster year 2 at the end)
  clean; audit with a played game empty at 320x568, 390x844, 740x360, 1280x800.

### 2026-11-21: the walk between plays, always fast forward (1.8)

The owner: "from play to play, i know they walk to the spot/area but auto fast forward that part always".

- `jogIn` moves a man who is walking between plays (`p.wk`, set in `keepOn`, `walkOn` and the huddle break) at
  `WALKFF` = 3 times his pace, never past `WALKMAX` = 26 yards a second. The clocks are untouched. A shift, an
  audible slide or a man in motion keeps its own speed. With the fast forward button on (three steps a frame
  already) the factor is 1.
- The drawing runs that man's own clock at the same rate (`p.wkx`, read at the top of `poseFor`), so his stride
  keeps pace with the ground he covers.
- Found while measuring: a zone's slide with a man in motion started from where each defender stood when the play
  was set up, not from his spot, so he jumped back there when the motion began. It now starts from his spot.
- Checked: fingerprint unchanged; three bot games and a quarterback career clean; three watched games stepped at
  60 a second: 226 walks, 1.0 s on average, 2.6 s the longest, and no man moved more than 0.6 yards in a step
  before the snap. Not looked at on screen.

### 2026-11-21: the generated pictures taken out (1.9)

The owner: "remove the ai images as well".

- `art/` is deleted (title, the five menu boxes, the two sheet pictures) and every style that drew them; the
  stylesheet's menu and sheet rules are the same as before version 1.4.
- The home-screen icon is the drawn one again (`icons/icon.svg` and the four PNGs from before 1.4), with its links
  in index.html and the manifest. The credit line for the pictures is gone from About.
- Do not add generated pictures again unless he asks.
- Checked: fingerprint unchanged; audit with a played game empty at 320x568, 390x844, 740x360 and 1280x800.

### 2026-11-21: the kick's aiming line moves again (1.10)

The owner: "extra point / kicks are broken right now it seems, the little line doesn't move left and right".

- Cause: since version 1.2 the loop's `kickm` state was caught by the branch that walks the kicking unit on
  (`call` or `kickm`: `jogIn`), so the later branch that advanced `G.meter` never ran. The line stood wherever it
  started. The walk-on branch now advances the meter too, and the dead branch is gone.
- Checked: fingerprint unchanged; in watched test games the meter gained 1.5 in 1.5 seconds on every user kick
  and the line's position changed, while the unit was still running on and after.
- Lesson: when a state is added to an earlier branch of the loop, look for a later branch with the same state.

### 2026-11-21: bug test of full games (1.11)

The owner: "bug test full game and such".

- Run: 18 rough-player exhibitions, 4 quarterback and 3 receiver career games, two Season years and one playoff
  season, 6 exhibitions with ten-minute quarters; `X.bad` empty, no page errors, fingerprint unchanged.
- Nine watched games stepped at 60 a second with a checker on every step: no bad numbers, no frozen kick line,
  no stuck state, score never fell, and any man moving more than 0.6 yards in a step was listed. That found two:
  - A deep safety lined up more than eleven yards behind the goal line when the ball was near it, and the first
    step of the play pulled him back a yard. He now lines up at that limit (the same place the play put him, so
    results are unchanged).
  - A kick or punt returner was moved onto the landing spot as he caught the ball (up to a yard and a half). In a
    watched game he now catches it where he stands when he is within three yards of it.
- Not a bug: the rough test player ties games late on purpose and its overtime (80 seconds with two-minute
  quarters) usually ends level; with ten-minute quarters an overtime game was won 44-37.
- The replay still rewinds men to where they were, which is what a replay is.
- Not covered: nothing was looked at on screen or heard; controller and touch input; the online chat.

### 2026-11-22: controller, keyboard and mouse tested (1.12)

The owner: "make sure controller is fully good and keyboard and mouse".

- New tool `tools/inputs.js` (load it after audit.js): `await I.reachAll()` walks every screen the audit walks and
  checks the ring can get to every button with the d-pad or arrow keys; `I.game('pad'|'kb'|'mouse')` plays a whole
  exhibition with that device alone (a made-up controller is handed to the game through `navigator.getGamepads`).
  `I.bad` must stay empty. Test hooks added to `PG.dbg`: `foc`, `ui`, `inp`, `input`, `padKind`.
- Results: 43 screens with buttons at 390x844 and 1280x800, every button reachable. A full game finished on each
  device, picking every play with the ring (controller, keyboard) or a click (mouse). Checked one by one:
  controller throw (hold and release), stick, sprint, right-stick zoom, Start pause, ring in the pause sheet,
  B to close, View for a time out; keyboard number-key throw, arrows and WASD, Shift, zoom keys, P and Escape,
  T; mouse press-and-release on a receiver, drag to move, wheel zoom, swipe to kick, the buttons beside the field.
  Every button beside the field carried its key or controller label.
- Found and fixed: when a controller was picked up in the middle of a play (or after the keyboard), the buttons
  beside the field were being redrawn and that first press did nothing. `pollPad` now works out the button set
  itself when it is not drawn yet.
- Not covered: a real controller in the hand (rumble, a PlayStation pad's shapes, a non-standard layout), and
  career, season and camp games by controller (their screens were reached, their games were not played with it).

- **2026-11-27, the throw rebuilt (1.13).** The owner: "improve animations entirely, an overhaul, starting with the
  throwing animation". Before: arms and chest from a capture over a fixed pair of legs, 0.32 s, and the ball drawn at
  the chest through the wind-up and already in flight while the arm went back. Now `TK` in render3d.js holds six
  moments of a whole-body throw in the frame of the target (hips' turn, hips' place and height, both feet, chest,
  both hands); `throwBody` solves legs and arms from it, `throwX` times it (a wound-up throw goes straight to the
  whip), and the heading carries the hips' turn. The ball is in the throwing hand through the wind-up and the pump
  fake, leaves at the release and joins its flight over up to 0.3 s. A throw at 2 yards a second or more keeps the
  stride and throws with the chest and arm. `thrT` is 0.6 s (drawing only). The old `THROW` table is gone. Checked:
  fingerprint unchanged; three rough exhibitions, a quarterback and a receiver career game, a watched game and a
  keyboard-only game clean; the motion looked at as filmed frames from the side and from behind (a held throw and a
  tap). Filming a throw in the test pane: start an exhibition with `H_WATCH = 1`, step until `PG.dbg.G.chg`, then
  set `PG.r3d.debugCam = { pos, look }` beside the quarterback and copy `#gl` after each `PG.dbg.render()`. Not
  checked: how it reads at game-camera distance in motion, a left-handed thrower (there is none), feet measured for
  slide. The plan for the rest is under "Overhaul plan".

- **2026-11-27, the hand-off, the ball changing hands, the quality step-down (1.14).** `tools/film.js` is new: a
  camera beside a player and a grid of frames (`F.start()`, `F.until(test)`, `F.grid(who, opts)`). Filmed, the
  hand-off had the quarterback's hands at his chest and the ball under his arm, and the ball was in the back's arm on
  the next frame. Now his hands are solved onto the ball at his belt, and `held` in render3d.js carries the ball from
  where it was last drawn to its new holder over 0.14 s (a give, a catch, a ball picked up); the snap's rise off the
  turf applies on every play, not only passes. watchSpeed() no longer writes into the settings: steps live in `LOW`
  for the visit, a step is measured over the next 150 frames and undone if it did not buy a tenth of the frame time
  (then nothing more is tried), and settings saved before 1.14 have fx, shadows, detail and sharpness reset once
  (`SET.q14`; a choice the player made by hand is reset with them). Checked: fingerprint unchanged; three rough
  exhibitions, a quarterback and a receiver career game, a season, a watched game and a controller-only game clean;
  the hand-off looked at on film. Not checked: the step-down on a real slow phone or in low power mode (the test
  pane skips watchSpeed), the catch and pick-up carry on film.

- **2026-11-27, the pop detector and its first fixes (1.15).** `PG.r3d.pops(true)` then a watched game stepped with a render each step, then `PG.r3d.pops()`: every joint that turns more than 0.6 in a sixtieth of a second, heading swings and draw-offset jumps, counted by what the man was doing. First run: 127 kinds, the worst a shoulder going 3.6 in a frame (easing from 3.0 to -3.0 through his hips: easePose now takes a shoulder the short way), linemen dropping into their stance in three frames (now over half a second, `poseRate`), half turns in a frame or two (heading capped at 11 a second outside the throw), hands in a block chattering (arms eased at 12 a second, `armRate`). After: about 26 kinds, mostly near the threshold; left are the 3x walk's legs before the snap and the throw's whip, both meant to be fast, and arms of fallen men after the whistle (about 1.0). Checked: fingerprint unchanged; three rough exhibitions, a quarterback career game, a watched game and a mouse-only game clean. Not looked at on screen.

- **2026-11-27, the catch (1.16).** Filmed, the receiver held his arms out in a set direction and the ball arrived near them. Now over the last 0.28 s (0.12 s for a ball over the shoulder) both arms are solved onto the ball's own position in the chest's space (armIK, eased at 45 a second), each hand a little to its side; the defender at the catch point does the same with the hand on the ball's side, both hands when he is within 0.9 yards of where it lands. The carry-across from 1.14 takes it from the hands to the tuck. Checked: fingerprint unchanged; two rough exhibitions, a receiver career game and a watched game clean; one catch looked at on film from two sides. Not checked on film: the jump, the toe tap, the over-the-shoulder ball, an interception.

- **2026-11-27, line play (1.17).** Every block was one crouch with the legs pumping. The block branch of poseFor now has four jobs by side and play: pass protection (chest up, seat down, quick short steps, one hand punching while the other stays on him), run block (low, leaning, long leg drive), pass rush (leaning in behind the hands, an arm thrown over for a fifth of every 1.8 s on a seeded side, the chest turning with it), run defense (low and square). A wider base for all four. The carrier and a tackle were filmed too and nothing was changed there. Checked: fingerprint unchanged; pops over 7000 watched steps show nothing new from blocks; two rough exhibitions, a quarterback career game and a watched game clean; the line looked at on film from above (small). Not checked: each job close up.

- **2026-11-27, kicking (1.18).** Filmed: on a kickoff the ball left the tee with the kicker standing three yards behind it (no pose at all in 'ko'); on a punt or field goal the leg swung for 0.45 s after the ball had gone. render() now names the kicker (ps.qb in 'kick'; on a kickoff the man of the kicking side nearest the ball as it starts), when the foot meets the ball (`kickHit`: 0.1 s, 0.45 s on a kickoff) and where he stands for it (`kickAt`: beside the tee). poseFor walks him up to it through the draw offset (he steps, as for a pile), then the swing (`kickV`): a tenth of a second of backswing into the ball, a high finish with a hop, the leg down; higher for a punt. The ball is drawn on the tee, or 0.42 yards in front of a place kicker, or dropping from a punter's hands, until the foot gets there, then joins its flight over 0.3 s (0.55 s on a kickoff). Checked: fingerprint unchanged; two rough exhibitions, a season, a watched game and a keyboard game clean; a kickoff and a field goal on film. Not on film: a punt, a blocked kick, an onside kick, a free kick after a safety. Known and left: a field goal has no holder and no snap (the ball starts at the kicker).

- **2026-11-27, the holder and the kicking snap (1.19).** On a field goal the kicker stood 7.5 yards back with nobody holding and the ball started at his feet. In setupPlay a field goal now puts the fullback seven yards back, 0.6 to the side of the spot (the holder), and the kicker at 8.6 back and 1.1 to the other side. render() times the kick from the engine's moment: the snap flies back for 0.3 s (0.4 s to a punter), the holder (`s.holder`, kneeling, hands solved onto the ball) puts it down, the kicker walks in through the draw offset and his foot gets there at 0.6 s (0.8 s for a punt, which is held in front of him and dropped); a blocked kick (flight under 1.2 s) skips all of it. A first try with two new formations in FORM was dropped: setupPlay already rewrites the kicking line-up, and playcheck called the punt illegal. **The fingerprint was pinned again**: the two moved men change seeded play (old one kept as `pg.fingerprint.before-holder` in the test browser). Before pinning: H.sim(30,180) gave 4.1 a carry, 75% completions, 2.5% interceptions, 5.3% sacks, 39.2 points a game, no errors (the 53-62% completion range written under How to test is older than the current passing game; 75% was the same before this change); playcheck legal. Checked after: three rough exhibitions, a season, a watched game, a controller-only game clean; a field goal on film from two sides. Not on film: a punt, an extra point, a blocked kick.

- **2026-11-27, the center's snap (1.20).** The ball rose off the turf by itself. The center (role C on the side with the ball) now has his right hand solved onto the ball before the snap, and for the first 0.12 s after it the arm sweeps back between his legs to a point 0.75 yards behind him, then eases into whatever he does next over 0.16 s; on a punt or field goal the same from the engine's kick moment. Checked: fingerprint (the one pinned in 1.19) unchanged; two rough exhibitions, a quarterback career game and a watched game clean. On film the men around him hid most of it: the ball was seen coming back between his legs, the arm was not seen clearly. There are no pitch plays in the playbook, so the pitch on the plan has nothing to animate.

- **2026-11-28, three more menu songs (1.21).** The owner: "add 3 more songs like the main one that plays i really enjoy how it sounds, make them play randomly". `SONGS` in audio.js holds the theme and three new ones for the same band and the same shape (sixteen bars, eight two-bar phrases; drums, bass, pad, brass with timpani): Two minute drill (E minor, 112, pushing), Under the lights (C minor, 96, the snare on three only), Kickoff (F major, 120, the kick on every beat). musicStep takes the song; the menu picks one at random (never the one just played), plays it twice through, rests a bar and picks again. The band in the stands and the halftime show still play the theme. Checked: every melody note is in its song's key; rendered off line each sits within 0.5 dB of the theme (about -16.7 dB RMS, peaks near -2 dB) with no errors; fourteen menu entries gave all four songs and no repeat; the change of song after two times through happens. `PG.audio.renderSong(k)` renders one for listening outside the game. Not checked: listened to by anyone.

- **2026-11-28, the touchdown celebration (1.22).** The owner: "improve the whole touchdown celebration, add multiple random celebrations". Before: 2.6 s, one slow circle round the scorer at whatever angle, often with a man in front of him. Now a watched touchdown holds 4.9 s (`G.deadT`, not in simulations) and the camera in render3d.js plays three shots from the midfield side: a push in low (0.8 s), a drift across his front, and from 3.3 s a rise and pull back. The scorer turns to the camera; coast() in game.js puts his teammates on the far half of the ring and walks any opponent within seven yards out of the lane. `CELEBS` has 18 (celebMore: phone call, push-ups, shimmy, rock the baby, statue, bow and arrow, ball spin) and the side has four things to do together (group 3 a posed picture facing the camera, 4 the wave). `celebBall` says what the ball does: in the hand, on the turf, spinning, cradled, or spiked (it bounces away). A career player's picker lists all 18. Checked: fingerprint unchanged; three rough exhibitions, a career game at each position, two watched games clean; six of the celebrations and two team ones looked at as screenshots at 390x844. Not looked at: the other twelve in the new camera, a touchdown in a corner of the end zone, landscape.

- **2026-11-28, cutscenes (1.23).** The owner: "make cutscenes better in general". Three things for all ten scenes at once. (1) Between a scene's shots the camera used to glide to the next shot's place over half a second (the ordinary camera easing), through whatever was in between: render3d.js now snaps when the scene's camera target moves more than 2.5 yards in a frame (`shot`), so a change of shot is a cut; the touchdown camera cuts to the scorer the same way. (2) Within a shot the camera eases a fifteenth of the way in over four seconds and sways a few inches. (3) The overlay (`.scene`) has letterbox bands that slide in top and bottom (5vh, the safe areas added), a vignette, a caption that rises in, and `dip()` plays a cut through black (`#dip`, 0.55 s) into and out of every scene; reduced-motion turns the animations off. Checked: fingerprint unchanged; two rough exhibitions, a quarterback career game, a season and a watched game clean; the audit empty at 390x844; the halftime scene looked at as a screenshot. Not looked at: the other nine scenes with the new layer, landscape, the coin-toss question (it replaces the overlay, so it has no bands).

- **2026-11-28, the interface pass and the phone formatting check (1.24).** The owner: "improve general ui, improve ui of everything and check for any mobile formatting issues". Looked at as screenshots at 390x844: menu, settings, exhibition, how to play, milestones, camp, the play sheet, pause, the kickoff, a touchdown, halftime; at 320x568 the play sheet, the career hub and a touchdown; at 740x360 a touchdown and the final. Found and fixed: the banner's words lay over the 3D scoreboard's own words (now on a band: `#banner::before`); tiles, chips and tabs had no pressed look (a brightness and scale on press for every button under #screen); at 740x360 the touchdown camera was all legs (its distance now grows with the aspect, up to 1.8 times) and teammates crossed in front of it on their way round (coast() pushes them out of the lane) and the banner sat across the broadcast card (156px down on short landscape); at 320 wide the career card broke "Montgomery-Okafor" inside a word (font clamp(14px, 5.2vw, 19px), break-word); a touchdown on the last play of a quarter was filmed by the change-of-ends crane (held until the celebration ends). The audit has a new check, `split`: a run of six or more letters broken across two lines. Checked: audit empty at 320x568, 390x844, 740x360 and 1280x800; the ring reaches every button on 54 screens; fingerprint unchanged; two rough exhibitions, a receiver career game, two watched games clean. Not looked at: the season and career sub-screens beyond the hub, the online screen, dialogs, anything on a real phone.

- **2026-11-28, more on cutscenes (1.25).** The owner: "keep improving cut scenes more". All ten scenes looked at as screenshots at 390x844 (two or three moments each; `PG.dbg.playScene(kind, o, fn)` inside a game, `PG.cinema(kind, o, fn)` from the menu for draft, podium and hof). Fixed: the walk-out's first shot stood in the tunnel mouth and was black for 2.3 s (now from the ten looking back at it); halftime was one high shot of small men (5.7 s now, opening on the quarterback jogging off); the toss result and the draft's last shot cut the referee and the board off on an upright phone (`nar`, further back and re-aimed); a banner or toast from the game stayed over a scene (cleared by playScene, hidden by CSS). New: `G.moment`, the man of the moment after a sack (the tackler) or a takeaway (the man with the ball): once he is up (`at`: 1.7 s, 1.9 s for the man tackled) render3d.js treats him as it does a scorer (`cel`: the camera's push, drift and pull back with the pull at 1.35 s, celebrate() with a style picked for the kind, the side gathering, the other side walking off), the dead time runs to `at + 2.7`, every fallen man but the one lying on the ball is released to move (his draw offset carried into the spring), and the man sacked stays down until it is over. Watched games only, not in a hurry-up, off with Settings' Cutscenes. Checked: fingerprint unchanged; three rough exhibitions, a quarterback career game, a season, three watched games and a controller game clean; the audit empty at 390x844; a sack moment and a fumble moment as screenshots. Test note: a screenshot taken straight after a long stepping loop can be black, because `#dip` has not had a frame to fade in; wait a second first. Not looked at: an interception moment, a moment in landscape, the pops it may add when the fallen men are released.

- **2026-11-28, 400 more lines of text (1.26).** The owner: "increase the number of random social media comments by 200 and other things like by 200 as well". My reading of "other things like": the other random text in a career. Social feed (media.js, a block after SHAPE that pushes onto the existing decks): 200 lines, FAN 84, OPP 48, NEUTRAL_LINES 24, THREAD 16, ANALYST 12, MATE 14, SHAPE 2; all unique, none already in the file, only placeholders words() gives. The other 200 (career.js): `WIRE`, 80 league stories in five kinds (deal 12, trade 8, inj 12, coach 12, wire 36, the new kind shown as League), one most weeks and sometimes two, none of which states a result or a statistic the game keeps; coachSays, 63 more sentences across its cases and the line about the next opponent; headline(), 37 more wordings (ten for each kind of win and for a tie, six for each kind of loss); weekEvent, 20 more inbox events with the effects the old ones use. All picked by Math.random. Checked: fingerprint unchanged; six career games at each position clean, the saved career scanned for unfilled {placeholders}, undefined and NaN (none), ten wire stories seen; the audit empty at 320x568. Not checked: every line read on screen in context.

- **2026-11-28, the title screen and the start menu (1.27).** The owner: "revamp start menu / intro to be really good". `showTitle()` is what boot shows now: a full-screen button over the stadium (`.title`), the wordmark rising in a word at a time, an accent bar, the line under it, a pulsing Tap to start; the tap goes to `showMenu(true)`, whose first showing animates in. Skipped when the page is opened with ?test. The menu (`.menu.home.v2`): the wordmark and version over a lighter top (the stadium shows through), `.hcard` for Career with the player's portrait in it and Continue or Begin, `.mgrid` of `.mtile` for Season, Exhibition, Training camp, Online (two across at every size; four across was too narrow), `.mbar` for Settings, How to play, Milestones, Hall of fame. Same ids as before (mC, mSe, mE, mT, mO, mS, mH, mM, mF). `dip()` now also takes its class off after 0.8 s. Audit findings fixed on the way: the version label's contrast (a dark pill), a long name split in the card (`b.long`), 9px bar labels (10px), tile text clipped four across. Checked: audit empty at 320x568, 390x844, 740x360, 1280x800; the ring reaches every button on 58 screens; fingerprint unchanged; two rough exhibitions, a career game, a season, a keyboard game clean; the title and the menu looked at as screenshots at 390x844, 320x568 and 740x360. Test note: CSS animations in the test pane only advance while something is running, so a screenshot straight after a load can show them half done.

- **2026-11-28, four more scenes (1.28).** The owner: "also add more proper scenes". In SCENES (game.js) with cameras in SCENECAM and poses in actPose (render3d.js). **anthem** (6.8 s): both elevens in a line on the numbers, act `heart`; the camera walks down your line, cuts high behind both at 3.7 s as the fireworks start (`sc.fw`, which now switches the bursts on for any scene). Before the toss when the game is a playoff (o.mustWin), a title, primetime or a rival, and one other game in three. **huddle** (5.4 s): ten in a ring round one, acts `huddle` then `break` at 3 s, out at 3.9 s; played from the halftime sheet's Second half button. **walkoff** (6.4 s): in place of the handshake when the last score took the lead for the winner in overtime or with ten seconds or less left in the fourth (logScore keeps the clock as `c`; `G.hero` is the last touchdown's scorer and where): he celebrates, twelve of his side sprint from their sideline to a ring round him, the other side kneels (`beaten`) or walks off. **award** (6.2 s, a cinema from career.js showAwards, once a season, `po.awScene`): you on the stage with the cup. Checked: fingerprint unchanged; with cutscenes on, 13 rough exhibitions, three career games, a season and two watched games clean, and anthem, huddle and walkoff all came up by themselves in those games; the audit empty at 390x844; each scene looked at as screenshots at 390x844. Not looked at: landscape, the award scene reached from a real awards night, a field-goal walk-off.

- **2026-11-28, accounts (1.29).** The owner: "add a sign in like my basketball game". PocketBasketball's `js/account.js` was read from its repository (it is on the same Firebase project, `blockfootball-a13c9`, with Email/Password and Google already on and eddyarriaga00.github.io authorized) and ported: `js/account.js` here is the same program with this game's names (keys `pg.acct*`, the app the chat already uses so an anonymous chat session links, the copy at `football/<uid>` so it cannot land on basketball's `saves/<uid>`), put through tools/fmt.js and proved the same by tools/astcheck.js. Its classes are renamed (acard, abig, aghost, anext...) and its styles copied into css/game.css. New in game.js: `PG.saves` (collect, check, apply, summary, changed), `save()` marks `pg.acct.changed` and tells the account, backups and erase leave `pg.acct*` alone and an erase is followed up to the account; an account chip on the menu (`#mA`), a waiting choice shown above the career card, an Account row in Settings. online.js exports `config` and `emu`. **For the owner to do:** publish docs/firebase-rules.json (the union for basketball, soccer and now football); until then sign-in works and the page says saves in accounts are not switched on. Steps in docs/ACCOUNTS.md. Checked with a stand-in service (`PG.account.test.backend`): create, the gzipped copy goes up, sign out, wrong password, reset, a second phone with a newer save (the two-saves choice on the page and on the menu, keep this phone's); the audit empty on every account state at 320x568 and 390x844 after fixes (tab contrast, Show button over the field, small touch areas, grey text, toast taking taps, the delete button's red); the real service reached from localhost (the form came up; no account was made); fingerprint unchanged; exhibitions, a career game, the audit and the ring on 59 screens clean. Not checked: a real sign-up, Google or GitHub pop-ups, a real copy up or down, the pages in landscape.

1.30 (2026-11-28): a real Google sign-in was watched on the live game in desktop Chrome and worked end to end (sign-in, first copy written to football/<uid>). The owner's failed sign-in was on another device and is not explained yet. That test left an empty copy in his account, so sync() now uploads over an account copy with players === 0 when this phone has careers, instead of asking. Checked against a stand-in backend: empty copy -> upload, copy with careers -> still asks, no copy -> upload.

1.31 (2026-11-28): Google sign-in on a phone. The owner's phone came back from the Google window to a game starting over and never signed in; football's sign-in code is the same as basketball's, and his account's football copy was never written from the phone, so the page is being unloaded while the second tab is open. On a touch screen or in the home-screen app, sso('google') now sends this tab to Google (ID token flow, state checked, answer taken out of the address at once) and arrived() signs in with backend.token() on the way back; a computer keeps the pop-up. The football address was added to the web client's Authorized redirect URIs in the Google Cloud console (docs/ACCOUNTS.md). Local checks: pop-up path unchanged against a stand-in, wrong state ignored, turning back at Google shows the form.

1.32 (2026-11-28): the same-tab Google sign-in of 1.31 was run for real on the live game (to Google, back with a token, signed in, state cleared). It then landed on the title screen: the account held an empty copy, the browser had no careers, and take() brought the empty copy down and restarted the page. That restart looks exactly like a failed sign-in and may be part of what the owner saw. sync() now does nothing but mark the two as agreed when the account copy has players === 0 and the phone has none. Checked against a stand-in: no restart, status ok.

1.33 (2026-11-28): the owner's failed sign-ins were on the Create account side with an email that already had an account. Create account now tries the typed password as that account's and signs in; if it is not the one, the Sign in side opens with the email in it and a line saying to type the password or use Google. A phone with a remembered email opens on Sign in. refreshTop() looked for basketball's #tacct and never found football's #mA: it now redraws the menu's account button (name, initials, dot) from PG.acctChip() whenever the sign-in state or the copy changes. Checked against a stand-in at 390x844: right password signs in, wrong one lands on Sign in with the note, menu button reads the name with a green dot, audit empty.

1.34 (2026-11-28): the long ball. A throw was cut off at armRange (32 + (pow-60)*0.55: 43 yards from the hand for an 80 arm), so a man running free at fifty yards got an underthrown ball. armMax() is now the limit for a throw: 44 + (pow-60)*0.55 (55 for an 80 arm, 65.5 for a 99), times 0.84 with a rusher on him. armRange stays as how far the computer's quarterback looks, so the simulated games are unchanged (fingerprint the same). Past 40 air yards the throw's quality, placement and miss chance fade (FARQ, FARE, FARO), tuned in the play lab's new bomb option: Four Verticals, held 3.5 s, right power, 138 throws, 58 air yards on average, 61 the longest, 50% caught. A played QB career game and two exhibitions clean.

1.35 (2026-11-28): the owner's phone showed the field under the Controls page when it was pulled past its bottom (the menu's background scrolls with its text). Every scrolling area now has overscroll-behavior: none (one rule on *, and the chat list changed from contain). Computed value checked on the menu; audit of the menus empty at 390x844. Not seen on an iPhone: Safari honours this from iOS 16.

1.36 (2026-11-28): catching. The owner: an on-the-money ball near the man should be caught unless a defender blocks or breaks it up. resolvePass() gave an open, on-target catch 94% less 0.8% a yard past twenty in the air, so an open man dropped a 58-yard ball more than one time in three. Now a ball within 1.2 yards of him with no defender inside 2.2 is caught (times the weather's factor only); a defender at the ball is the same fight as before, with hands counting double there. No play in 137 lab bombs ended 'Dropped'. With drops gone the computer's quarterbacks completed 79%, so they miss their man more often instead (CPUOFF 0.11 on the off-target chance, the computer's throws only): 24 simulated games give 68% completions, 13.0 a catch, 31.8 points a game (was 70%, 12.4, 31.4); interceptions 3.5% of throws in that sample, a little over the NFL's, to watch. Fingerprint re-pinned (old one kept as pg.fingerprint.before-catch). QB and WR career games and two exhibitions clean.

- **2026-11-28, the defense's motions rebuilt (1.37).** The owner: "revamp the animations for defensive actions". All of it is in js/render3d.js; the engine is untouched and the fingerprint is the same. New: five tackles chosen from where the tackler is as the runner sees him (f.dTk: form, side, from behind, diving round the knees, hit stick chest to chest), the hit stick as three keyed moments (HITK) with the runner knocked back (f.dBig), a missed tackle (WHIFF, and WHIFFB when he is stiff-armed off), a dive whose arms go for the man, the break-down over the last three yards, the strip as a punch at the ball in the crook of the runner's arm, the rip off a block (f.dShed, seen as the frame p.eng ends with p.immune fresh) and the beaten blocker's lurch, hands up at a throw (f.dBat), the arm on the ball's side at the catch point with a follow-through (f.dPbT), an interception secured like a catch, four rush moves inside a block and a run defender who looks for the runner and reaches off his block, and stances for defensive linemen ('rush') and defensive backs ('db'). Poses are written as pairs with put(), keyed(), mirror() and handTo(). Test hook: `PG.r3d.defStrip(kind, opts)` stages each one ('tackle', 'hit', 'dive', 'strip', 'close', 'shed', 'rush', 'hold', 'swat', 'pick', 'bat', 'stance'; opts.miss, moved, angle, view, times, cols, r, look, on) and was how every one was filmed. Checked: a watched game with the pop detector (the after-the-whistle arm jumps are the same ones as before the change, measured on the old code the same way), three exhibitions and two games each of a quarterback and a receiver career with no errors, a live game filmed close up. Not seen on a phone. Hard to judge at film size: the four rush moves and the reach off a block, which happen inside a tangle of two men.

- **2026-11-28, the player model and the football (1.38).** The owner: "we need to improve the character models / football design more while keeping the same size character as well". Geometry only, in js/render3d.js: the skeleton, the joint positions, PSCALE and the body types are untouched, and so is the ball's size (1.45). Helmet: longer behind the ears, narrower over the crown, a swell at the back and a brow lip (helmetShell). Facemask: a cage of four bars and four posts as tubes that reaches further forward lower down (faceMask), in place of three hoops against the face. Shoulder pads: a flat sloping deck, squarer ends, a tilted cap over each shoulder (shoulderPads); the middle of the front is where it was because the number lies on it (jerseyZ). Torso hem narrowed so it no longer pokes through the front of the pants when the chest turns. Fuller biceps, deltoid, forearm and thigh; a flatter knee pad; the pants cut higher between the legs. Cleats: toe box, heel cup, tongue, a sole plate shaded pale (a vertex shade above 1), studs on the near model only. Football (footballParts): a 256 by 128 leather picture with a seeded grain and four seams, 24 by 22 rings, laces as six lengths along the curve and eight rounded stitches; no white stripes, as on the league's ball. The gameplay model was kept light: its pads and mask have fewer triangles than before, its cleat a few more. Test hooks: `PG.r3d.modelStrip({ angles, dist, y, role, far })` now zooms on a part and takes a body type; `PG.r3d.ballStrip()` shows the ball from four sides. Checked: both models filmed close up for a quarterback, a lineman and a receiver, a live game filmed, two exhibitions and a game of each career with no errors, the menu audit empty, the fingerprint unchanged. Not seen on a phone; frame rate not measured on a phone.

- **2026-11-28, security and a test pass (1.39).** The owner: "bug test and things more, quick checks, add security since we have added logging in, and refactor things that may benefit from so, no regressions". Security (all of it in docs/SECURITY.md): a content security policy in index.html (no inline script, scripts only from the game, cdnjs, Google's sign-in loader and the Firebase database; connections only to Firebase, Google, cdnjs, fonts); the page's start-up lines moved to js/boot.js so the policy needs no exception; an integrity hash on three.js; the same-tab Google sign-in now stores its nonce and refuses a token that is not Google's, not for this client id, not carrying that nonce, or expired (mine() in account.js; it sent a nonce before and never checked it). Refactor: six copies of the escaping function are one, PG.esc in data.js. Test tools load as script files now, because the policy refuses eval. Bug tests, all clean, no policy violations: fingerprint unchanged; H.sim 8 games (4.2 a carry, 71 percent, 22 points); six exhibitions; quarterback and receiver careers; the three camp drills; the audit over 72 menu screens and scripted exhibition, season, career and camp games; I.reachAll over 59 screens; whole games by controller, keyboard and mouse. Hostile text through stand-in chat and account services became no element. No bugs were found by these tests. Not possible to check before the push: the policy against the real Firebase and Google sign-in (checked on the live site straight after).

- **2026-11-28, a refactor, checked by fingerprints (no version raised: nothing a player sees changed).** The owner:
  "now refactor most of the game to make the code better etc, no regressions though". What was done:
  - The longest functions were cut into named parts, by a tool and not by hand (`tools/split.js`: it moves the picked
    statements or branches of a function into functions of their own, resolving names by scope; variables the parts
    assign become properties of a context object, constants they read are handed over as arguments or read out of
    it). poseFor in render3d.js, 1,518 lines, is now a 269-line dispatcher and 24 parts (poseOnTurf, poseHitStick,
    poseDive, poseMissedTackle, poseBlocking, poseStance, poseMoving and its moveX parts, the turfX parts) sharing
    PX. render() in render3d.js, 531 lines, is 223 and four stages sharing RX. In game.js, finish0 (320 lines) hands
    off to finishTouchdown, finishFumble, finishTackleOrOut and finishFieldGoal (sharing FIN); tick (284) to
    tickPlayers, tickUserBlock, tickBlocks and tickTackles; kickTick to puntComesDown and kickoffComesDown. The
    longest function in the game is now buildScene, 463 lines.
  - Repeated blocks in render3d.js became helpers: setArm, mixArm, setLeg, throwAim.
  - Dead code out: an unused 600-pixel portrait drawn every time the menu opened (showMenu's `hero`), roundRobin
    in league.js, `cap` in render3d.js.
  - New tools: `tools/regress.js` (RG.all: the pose of every figure every frame of a seeded watched game, the
    camera, ball and markers, the engine fingerprint, a seeded career, the markup of the menu screens; RG.compare),
    `PG.r3d.stageHash()` (30 staged scenes), `tools/unused.js`, `tools/undef.js` (names used and never declared: it
    would have caught the one mistake of this pass, a function removed that another file used, found on the next
    page load and put back), `tools/dupes.js`, `tools/sizes.js`. All need `node --expose-internals` for the parser.
  - How it was checked: baselines taken from the code before the pass (twice, to find what is not repeatable: 18
    of 72 screens and two fields of a career vary by themselves and are left out). After every step and at the end
    the numbers were identical: poses over 6,000 frames, the camera and ball, 30 staged scenes, the engine
    fingerprint, the seeded career, 54 screens. Then five rough exhibitions, a receiver career, the three drills,
    the audit over scripted exhibition, season, career and camp games, every screen by controller, and whole games
    by controller, keyboard and mouse, with no error and no policy violation. (One WebGL error from inside
    three.js at the end of the longest run did not come back on two fresh runs: the test pane's graphics context,
    not the game.)
  - Not done, on purpose: the game's files were not split into more files (game.js is one closure: every function
    would have to be rewritten to reach its neighbours); resolvePass was left whole (its parts return values);
    the menu and account screens were not restructured (no fingerprint covers how they look); the test hooks at
    the end of render3d.js, about a thousand lines, still ship with the game; unused styles in game.css were not
    hunted.

- **2026-11-28, the staged test scenes out of the game's download.** The owner: "is there any other refactoring or such we could do to make
  the game load and run better with no regressions", then "do whatever is easiest first". Measured first: 1.6 MB of code in 17 files
  (about 470 KB compressed), about 2 ms a frame on the menu scene on a desktop (138 draw calls, 248k triangles); nothing measured on a
  phone. The easiest win: the staged scenes (headStrip to celebStrip, and stageHash: 975 lines) moved from js/render3d.js to
  tools/stage.js, which only a test page loads. `PG.r3d.kit()` hands it the renderer's parts (the four that change, time, celebT,
  renderer and TH_OFF, through getters). render3d.js 394,601 to 342,480 bytes. A test page now loads `stage` with the other tools.
  Proof: the 30 staged scenes hash the same from the new file; `RG.all(6000)` on old and new code under the same conditions differs in
  nothing; two exhibitions and a receiver's career game without an error. (The stored `rg.A/B/C` baselines no longer match either
  version in the career and a few menu screens: the test page's state had drifted, so compare old and new in the same sitting.)
  Still open from the same list: a launch that starts from the saved copy after one small version check (the service worker asks the
  server about every file first), and a frame-time reading on a phone before touching running speed.

- **2026-11-28, the ball in the throwing hand (1.40).** The owner: "when throwing the football, my character doesn't appear to hold it correctly and such". The cause: the ball's middle was put 0.05 from the middle of the hand (TH_GRIP), and the ball is 0.11 across at its widest in figure units, so the hand was inside the ball and it sat on the end of his wrist. `gripBall(f, dir, out, bs)` in js/render3d.js lays the palm against it: out from the hand along the palm side of the forearm (0.8), along the forearm (0.45) and toward where the ball points (0.35), by the distance to the ball's surface in that direction less a little for the fingers. Used for the wind-up, the throw (set and on the run) and the two celebrations that hold the ball up. `PG.r3d.throwStrip` (tools/stage.js) now draws the ball by the same rule. Proof: every pose, the engine, the career and the menus identical to before; only the camera-ball-markers number changed (new one stored). Filmed in a game from behind and from the side. Note for filming: the camera's near distance is 2, so a test camera closer than about 2.6 yards shows a figure black and inside out; that is the test camera, not the game. Not changed: the hand has no wrist or finger joints, so it does not close round the ball; the ball still turns to its flight line at the moment the throw starts.

- **2026-11-28, fast forward and skipping tested (no game change).** The owner: "make sure to bug test the fast forwarding and play a test
  game how a player would play skipping perhaps a lot of cut scenes etc". New tool `tools/impatient.js` (`IM.exh(how, n)`,
  `IM.career(pos, how, n)`, `IM.quits()`): a player who taps every cutscene, intro and replay away ('skip'), mashes the snap button
  ('mash'), flips fast forward and skips drives at random moments, mid-play and mid-kick included ('flip'), or watches everything at
  3x ('watch'). It steps the game as the frame loop does (three steps a frame while fast forward is on and a drive is watched), draws
  every third frame, and checks after every frame: numbers finite, the clock never rising or below zero, no cutscene button or replay
  badge left behind, nobody missing from a live play, the scoreboard up, nothing stuck for 40 seconds. 22 games (exhibitions, QB and
  WR careers) without a finding: 63 scenes skipped, 42 replays skipped, 109 fast-forward flips, 92 drives skipped (17 mid-play, 6
  mid-kick), about 15,000 frames at 3x. Leaving from the pause menu in a scene, a replay, a 3x drive, between plays and before the
  snap leaves nothing on the menu, and the game stays still while paused. The play of the game from the final screen: tapped early,
  late, twice, and left to run out, in a career and an exhibition, all back to the result screen. In the real frame loop two seconds
  at 3x covered about six seconds of play. Checked and found not to be a fault: at 3x the fall and the get-up keep pace (the man is up
  at 1.7 game seconds either way), because they run on the engine's clock. Not covered: a phone, real finger taps (the tests click
  and press keys), sound at 3x.

- **2026-11-28, Continue on the reaction page (1.41).** The owner sent a phone screenshot: "that continue button has weird placement to me". The button was `position:sticky` over the posts (css `.feed .go`), so posts showed under it, and on his iPhone it sat about 85 points above the bottom of the page. Now `.menu.feed` is a column: the posts scroll in `.fsc` and Continue is in `.fbar`, a bar in the page colour with a line over it, padded clear of the home strip. No sticky positioning is left in the game. Checked at 390x844 (the bar ends at the bottom edge, the button at 788 to 832) and by playing through a career game to it. Not checked on his phone. Seen in his screenshot and not explained: the page appears to end about 50 points above the bottom of the screen (roughly the height of the status bar), which would be the installed app being given a short page by the phone; the bar is the page colour, so it would not show there, but other screens may sit that much high. Needs a look on the phone before anything is changed.

- **2026-11-28, hands with joints (1.42).** The owner: "rework the character model entirely ... make sure the character model has fingers and joints and more". Done here: the hands and wrists; the rest of the body is as it was (see the end). js/render3d.js: six new pose channels after the old 26 (WLF, WLY, WRF, WRY: each wrist bent toward the palm and turned about the forearm; GL, GR: the hand closed, -1 flat, 0 loose, 1 a fist; NOLD = 26 marks where they start), eased at their own rate. Four new joints an arm (wr, kn, kn2, th) under the elbow, and four parts in place of the one-piece hand (hand: the palm; fing, fing2: the fingers either side of the second knuckle; thumb), light shapes on the far model (HAND_LO) and every finger its own pieces on the near one (HAND_HI). `poseHands` sets them last of all from what he is doing: closed round a ball carried or about to be thrown, with the palm turned to it (`aimPalm`); flat and bent back for a block or a stiff arm; open toward a pass thrown to him; loose fists on the run; the wrist snapped through and the fingers open after the release. `gripBall` now puts the ball on the palm of the wrist joint. Proof that nothing else moved: the pose fingerprint over the old 26 channels for a 6,000-frame game is the same number as before (1962005127; `RG_N = 26` makes tools/regress.js hash only those). Two exhibitions, a QB and a WR career game, an impatient career game, a game watched at 3x, a rough game into overtime and the staged strips without an error; the staged-scene numbers were stored again (they include the new channels). Looked at: the hand loose, as a fist, flat and gripping, close up (`PG.r3d.modelStrip({ pose: { GR: 1 } , dist, y, x })`, new options), the throw strip, and a throw and a hand-off filmed in a game. Cost: about 5,000 more triangles and a few more draws a frame on a desktop; not measured on a phone. Not done, and still wanted for "entirely": a waist joint so the trunk bends in two places, toes that bend at push-off, a neck, a head that can tilt, hands shaped to what they hold in celebrations and cutscenes (they hang loose there), fingers on the turf in a three-point stance.

- **2026-11-28, toes, a neck and shoulders that lift (1.43).** The owner: "i need the rest of the body to be improved, add foot joints if needed or such, and arms properly head all that ... research but keep the style and sizing". Research: the shoulder blade does about a third of lifting the arm (the 2:1 rhythm, which varies); the foot hinges at the ball, not the tip; the neck shares the head's turn. Sizes and style untouched: no part was resized. js/render3d.js: (1) a toe joint on each ankle (`toeL`, `toeR` at TOE_AT) and the cleat cut in two across TOE_Z (`cleatPart`: the far side pressed flat onto the cut); `bendToes(f)`, called for every figure drawn, bends the front of the shoe up by 0.6 of how far the foot is pitched onto its toe when the toe tip is within 0.11 of the turf, eased, so no pose asks for it (a run peaks about 0.4 at each push-off). (2) a neck joint `nk` at NECK_Y = 0.66 under the head: it takes 0.4 of HEADRX and HEADRY and the head 0.6; the neck part hangs from it. (3) applyPose moves each shoulder joint up 0.055 and in 0.028 as the upper arm goes above level and 0.03 forward on a reach (`f.shX` keeps the build's width); the arm solvers already measure from sh.position, so hands still go where they are sent. Checked: the toe bends the right way (a foot pitched 0.56 down has its toe section at 0.12 after), two exhibitions, a QB and a WR career game, an impatient career game, a rough game into overtime and the staged strips without an error. The old pose fingerprint cannot hold for this one (the arms are solved from a shoulder that moves, and the head's place feeds the standing-room code), so instead the jump detector over a seeded 6,000-frame game: 434 jumps on 1.42, 437 now, the same kinds at the top. (Loading tools/stage.js before that run changes the count to about 100 on either version: compare like with like.) Not done: a waist joint (the trunk is still one piece from belt to collar), a forearm that turns with the wrist, fingers on the turf in a three-point stance, hand shapes in celebrations and cutscenes. Known compromise: the legs still pivot a lifted heel about the toe tip, so a bent toe rides about 0.03 above the turf. Not checked on a phone.

- **2026-11-28, the rest of the model list (1.44).** The owner: "add those all to the plan and work on each now starting from easiest to hardest". The list is M1 to M5 under "Overhaul plan". All in js/render3d.js. M1 hands in celebrations and scenes (`shown` in poseHands: an arm held up with a bent elbow is a fist, a straight one an open hand; the scorer grips a ball held up, celebBall 1 and 5; both hands on it for 4; a trophy or the coin gripped in a scene). M2 `handDown`: the down hand of a lineman and a rusher is put on the turf by the arm solver, a little ahead of its shoulder, fingers nearly straight (PX.down). M3 a forearm joint (`faL`, `faR`) under the elbow takes half of the wrist's turn and carries the forearm, the wrist band and the play-call band; the wrist takes the other half. M4 BALL = 0.125: a lifted heel turns about the ball of the foot in plant(), the throw's legs and the pile dive, and bendToes lays the toes flat when the ball is on the turf; NOT in the running stride: with it there the jump detector went from about 400 to 641 with knee jumps at the top (the leg pushing off over-straightened), so the stride still turns about the toe tip and the toes bend 0.6 of the way. M5 the waist: pelvis > waist > mid (at WAIST_Y = 0.27) > chest; the waist takes 0.6 of the chest's bend and lean and half its turn, mid the rest; the chest keeps its old space so everything hung from it or measured in it is unchanged; the jersey is cut in two (`torsoPart`: `torso` above the waist on the chest, `belly` below on the waist, running on up inside the upper piece and drawn in, so a bend shows jersey in the gap). Checked: close-ups of a bend forward, back, sideways and a twist with no gap; the stance with the hand down; stride measures as before (slide 1.8 cm at a run, 0.8 at a walk; knee 54 and 39 degrees); two exhibitions, a QB career game, an impatient WR career game, a rough game into overtime, the staged strips and the throw strip without an error; the jump detector like for like (same tools loaded, same order): 372 on 1.43, 374 now, the same knee entries. Lesson: the jump count depends on what ran before it in the page, so run it first thing after a load on both versions. Not checked on a phone; no close-up taken of a celebration's hands or of the forearm turning.

- **2026-11-28, jerseys to find (1.45).** The owner: "increase random awards like random new cool jerseys". New js/locker.js (`PG.locker`): six alternate styles for each of the 32 teams (192 in all), found at random when a game is finished in any mode but camp and never in a simulation: always on the first game and on a title won, else 0.4 after a win and 0.15 after a loss or a tie; seven times in ten for the team you played as while it has any left. It rolls its own dice (not Math.random), so seeded games and the engine fingerprint are untouched (checked: the fingerprint is the stored one). A card (`#drop`) shows the find for six seconds; the menu bar has Jerseys with a count and "new"; the Jerseys screen lists what is found by team with the 3D figure in each, and a tap wears one for that team (`S.wear`, by team abbreviation, saved under pg.locker.v1, which backups and the account copy with every other pg. key). js/render3d.js draws them: `ALT` (night, frost, solid, flip, slate, chrome: each re-cuts the team's own two colors and picks a number color that reads on it; no yellow), `altTeam`, and teamColors honours `t.alt` and `t.force`; game.js passes `G.alt` and the renderer puts the other side in whichever of its two kits stands apart from yours. The matchup preview and the menu's figure wear it too. Checked at 390x844: the Jerseys screen, the card, a game played in Midnight (the other side in white); seven exhibitions, a QB career game and an impatient WR career game without an error. Not done: nothing else is a random find yet (helmets, gloves, cleats could be next); no way to see the styles you have not found beyond the six teasers shown while the locker is empty; the interface audit tool does not yet walk the new screen.

- **2026-11-28, timed catching, the scramble drill, daily challenges (1.46).** The owner: "add special xp u can get from doing daily challenges and such things, but focus first on what's missing from the nfl madden game". From the research list, the two that fit a phone best. (1) Timed catching, js/game.js: `catchAir` (a pass of yours in the air for 0.45 s or more; in a career only your throw or your catch), `catchWindow` (the mark is 0.17 s before the ball arrives, plus or minus 0.105 for an open man down to 0.055 with a defender at the spot, 15 per cent narrower a step of difficulty), `tryCatch` (a tap on the field, the Catch button of the new `catch` pad, Space, A on a controller), `drawCatch` (the mark and the ring closing on it, green in the window, red off it). In resolvePass a tap on the mark gives back 0.6 of what the catch chance lacked and cuts the interception chance to 0.4 of itself; a tap off it costs 0.1; no tap leaves it as it was. No dice are rolled for it and nothing in a simulation taps, so seeded games are unchanged. (2) The scramble drill, zoneAI: with the quarterback out of the pocket (6.5 yards from the snap and 2.4 s gone) or holding it past 4.2 s, an underneath zone defender with nobody in his zone takes the nearest receiver (one nobody is on, if there is one) and one with a receiver closes on him; deep men stay deep. Tried first at 3.5 s or out of the pocket at once: simulations fell from 34 to 26 points a game, so it was made later; with the later trigger two 16-game sims gave 36.2 and 31.0 points against 34.1 before, completions 73 to 75 per cent against 72. The engine fingerprint is the stored one (the fingerprint's games never reach the trigger). (3) js/daily.js (`PG.daily`): three challenges a day drawn from fourteen by the date (the same for everyone that day), progress adding up over the day's games in any mode but camp; each pays Legacy XP (100 to 200), all three pay 150 more, and a full day after a full day adds 50 up to 250. Legacy levels take 400 XP, then 100 more each; every level calls `PG.locker.find` for a certain jersey. A strip on the menu (three pips, the level, a bar) opens the Daily screen. One challenge counts catches made on time (`G.tcN`). Saved under pg.daily.v1 with every other key. Checked: a game with two passes timed on the mark (both caught, the Catch button up), the challenges completing and a level turning up a jersey, the menu strip and the Daily screen at 390x844; two exhibitions, a QB and a WR career game, three button-mashing games (Space now also times a catch), a fast-forward-flipping career game and two rough games into overtime without an error. Not checked: a real finger timing a catch on a phone (the window may want widening); the ring on a small screen in a crowd. Not done from the research list: route-aware releases at the line, coaches that adapt during a game, a sneak meter, the tackle choices.

- **2026-11-28, honors, leaders by conference, hubs reorganized (1.47).** The owner: "is there season leaders weekly and monthly players of nfc and afc just like nfl for the game, also organize things a bit better since it feels like each page has a lot you can scroll for and maybe miss out on since it's on mobile". Before: Player of the Week existed only as an XP line for the career player; no monthly awards; leaders only in a career and only league-wide; the career hub's tabs sat 820 px down a 390x844 screen, the Season page ran 5.2 screens and Stats 4.4. Now: new js/honors.js (PG.honors) keeps a book on the league object (L.hon: six winning teams a week, the user's own rows with real lines); league.js advance() calls PG.honors.week for each finished week (and the bye week); winners are picked from that week's results with the module's own hash, never the game's dice, and the user's team wins only through mine() with real numbers (career: the existing Player of the Week rule; season: a win plus a box-score bar that moves with quarter length). Months: 18 weeks as Sep 1-4, Oct 5-8, Nov 9-13, Dec 14-18; a month goes to whoever was named most in it; career Player of the Month = two Players of the Week in the month (600 XP, C.potm), Rookie of the Month in season 1 = an A average over two or more games (300 XP, C.rotm). A save from before fills earlier weeks from the standings. The two made-up wire lines about a player of the week and rookie of the month were removed; the news now carries the real winners. Career hub: Home tab (tiles, inbox, next game, settings, career buttons), six sticky tabs under the header, a dot on Home when something needs an answer, Upgrade shows XP to spend; Season and Stats are cut into parts with chips (seaTab, statTab). Season mode: sticky tabs and a League tab (leaders drawn like the career's, own men real; honors). Pages now run 1 to 1.4 screens except Roster 2.5, Social 2.1, Trophies 1.7. Checked: a whole QB career season (2 weekly, 1 monthly, 1 rookie award, no errors), ten season-mode weeks (one real weekly award), audit clean at 320x568, 390x844 and 440x956 on every new view, engine fingerprint unchanged, exhibition, WR career games, mash, skip and flip runs clean. Not checked: on a phone.

- **2026-11-28, talking back on social (1.48).** The owner: "add a lot more interaction with social media and such things". Before: the Social tab let you like posts, vote in fan polls and make one post a week; messages were read-only. Now (career.js, media.js, css): Reply under any post in this week's mentions (media.js postHtml shows a Reply button when PG.media.canReply(p); tone chips from PG.media.replyTones; PG.media.onReply in career.js), three a week (so.re), tones thank/joke/clap back (rival: respect/clap back; teammate: hype/roast). Effects through a new applyEff (shared with the week's events): thanks +0.4% followers +1 hype; a joke lands 70%; a clap back lands 80% on a rival, 50% on anyone else, and a miss costs followers, 3 hype and 2 trust. Messages: dmChoices per sender, answered once (m.ans, m.re shown as your bubble). Go live (showLive): once a week after a first game, three questions from ten, humble/bold/funny answers; bold lands more with high hype; viewers, followers, hype, +60 XP. Run a poll: fifth weekly post kind, results shown at once. All rolls are hashes of the week and the post (roll()), never the game's dice. Checked at 390x844: reply opened and answered, a poll posted, a message answered, a full stream; audit clean at 320x568 and 440x956 after darkening the Live label; engine fingerprint unchanged; exhibition, a QB career season, WR and QB mash games clean on a fresh page (one mash run late in a long test sitting lost its graphics context; not reproducible fresh). Not checked: on a phone.

- **2026-11-28, more press questions, and reporters who remember (1.49).** The owner: "add a lot more questions for post media stuff and make the questions random, make sure they remember what u say and more". Before: three slots drawn from about 30 topics, the next opponent 60% of the time in the third slot; the only memory was a callout or guarantee coming back the next week. Now (media.js): new topics in all three slots (play, scheme, body, prep, quiet WR, QB reads; turning point, halftime, defense, weather, overtime, home crowd; online, awards, family, mentor, routine, legacy, pressure, watching the rival, trade deadline), the next-opponent question down to 45%. Memory: tagMem gives remembered answers a kind (best, me, fix, promise by wording; trash, blame, deflect by tone); career.js keeps them in C.mem (40, with week, season, opponent, what it was about, and where it was said: podium, media day, stream, reply). recall() picks a follow-up the game has earned (a fix promise after the next game, trash about today's opponent, a best-team claim after a loss or on a 3-game streak, a me claim after a bad or great day, blame within three games, three no-comments, four big claims, last season's promise in the first three weeks); it takes slot 2 (70%) or slot 3 and marks the entries used. receipts() puts one fan post at the front of the reaction when a recent claim came true or fell flat. A callout's own quote is excluded from both (it has its own question and posts). Checked: 14 and 12-game QB and WR careers with no errors, 25 to 34 different questions in 27 to 36 asked, follow-ups for fix, trash, me, blame and no-comment patterns seen, no quote asked twice in one press, receipts posts made, audit clean on the press screen at 390x844, engine fingerprint unchanged, exhibition, WR career and a skip-everything QB game clean. Not checked: on a phone.

2026-11-29 01:26 UI loop, round 1 (1.50): reading pages cut into chip parts with parts(key) in js/game.js (the part is remembered per page); What's new grouped five versions to a chip; Milestones in two parts; menu: shorter Season and Camp tile text, Sign in pill kept on one line, Legacy label and the disabled Go live label up to contrast, bottom bar touch areas at 320 wide. Fingerprint unchanged; exhibition and a 3-game career clean; audit clean at 320, 390 and 440.

2026-11-29 01:33 UI loop, round 2 (1.51): Exhibition picks either side from one grid (side chips, tap a uniform, picking the other side's team swaps them), conference chips on all four team lists, Settings in two chip parts through parts('set'), rosters cut by side of the ball in PG.roster.html with a header row. Fingerprint unchanged; exhibition and a 3-game career clean; A.menus 62 screens with one old finding left (career hub Season, a chip row 59px off the column at the bottom); audit clean at 320, 390 and 440 on the changed screens.

2026-11-29 01:36 UI loop, round 3 (1.52): career hub. schedHtml() walks C.sched (played games from the log in order, the bye, opponents to come, playoff games after) in a six-across grid, the picked game as a game-log card; the weekly post box is five picture buttons in a row (.pst5); .lk touch areas narrowed so like and reply do not overlap. Fingerprint unchanged; exhibition and 4-game career clean, a poll posted from the new row; audit clean at 320, 390 and 440.

2026-11-29 01:39 UI loop, round 4 (1.53): the Jerseys screen draws one team at a time (conference chips with counts, a 4-across badge grid with n/6, six style tiles with the unfound ones dashed and dimmed); it opens on the team whose jersey was found last; fewer portraits are drawn at once. In-game layouts checked with A.play('exh'): 47 layouts, no findings. Fingerprint unchanged; two exhibitions and a 3-game career clean; audit clean at 320, 390 and 440.

2026-11-29 01:41 UI loop, round 5 (1.54): season hub. tabSchedule() draws .glog.two (nickname, or the short name under 360 wide; the next game outlined; the opponent's color under the week number); tabTable() splits standings from last week's scores with chips; Start over is drawn on the Team tab only, and the chaos and audit tools open that tab before pressing it. A chaos season end to end with nothing bad; A.menus 61 screens; fingerprint unchanged; audit clean at 320, 390 and 440 on the changed tabs. Stock-take written in the loop notes.

2026-11-29 01:52 UI loop, round 6 (1.55): the sheets after a game are cut into chip parts (career result: Your game, XP, The game; halftime, exhibition final and season result: Team stats, Scoring, Leaders), with best and worst snap cards and picture rows for the notes. PG.parts(key, fresh) and PG.partsHtml(id, list) are exported from js/game.js. Like and reply touch areas widened to 45 with an 18px gap; #drop passes taps through. The audit's clip check stops at a list that scrolls. A.play exh, season and career at 320, 390 and 440: no findings; fingerprint unchanged; a 3-game career and two mashed career games clean.

2026-11-29 01:51 loop, round 7 (1.56), the first after the owner added small details, accessibility, customization and awards: Settings > Comfort sets SET.big, SET.hc and SET.rm, applied as classes on the root element by applyTheme(); ACC_EARN adds four accent colors that open at 5, 10, 15 and 20 milestones (PG.milestones.n()), drawn dashed until then, with a track on the Milestones screen and a toast when one opens. A.menus with all three comfort settings on at 320, 390 and 440: only the wordmark's accent word over the stadium picture under contrast (given a dark edge); with them off, no findings. Fingerprint unchanged; exhibition and 3-game career clean.

2026-11-29 01:52 loop, round 8 (1.57): titles. TITLES in js/milestones.js ties each to a milestone id or a Legacy level; Milestones has a third chip, Titles, with earned ones to tap and the rest dashed with how to earn them; the worn one is S.title and shows as .utl under the wordmark. A.menus 61 screens, no findings at 390; the Titles part and the start menu clean at 320 and 440; fingerprint unchanged; exhibition and 2-game career clean.

2026-11-29 01:56 loop, round 9 (1.58): commentary captions. tools/captions.py writes js/captions.js from the script; game.js fetches it when SET.cap is on and draws #cap under the scoreboard for the length of each line; audio.js calls PG.caption from booth.next and paClips. Checked with real booth calls (a touchdown call and the analyst's follow-up showed their words) and a live kickoff; the strip clear of the play sheet at 320 and 390 with no audit findings; A.menus 61 screens and A.play exh 49 layouts clean with captions off; fingerprint unchanged; 2-game career clean.

2026-11-29 02:28 loop, round 10 (1.59), small details: countUps() in js/game.js rolls any [data-cu] number from the value last shown under its name to the new one (a MutationObserver on the screen starts it; still under Less motion or the device's setting); used for XP on the career hub and the result sheet. The title pill is a button to Milestones > Titles. Seen counting in the test page (5,710 to 6,210 through 5,848); start menu clean at 320, 390 and 440 but for the pill's 42px touch height, since raised; A.play career 68 layouts clean; fingerprint unchanged; exhibition clean.

2026-11-29 02:29 loop, round 11 (1.60), awards: a row of four tiles at the top of Milestones (titles n/15, jerseys n/192, colors n/10, Legacy level) in place of the line of text, each opening its screen. All four tiles open the right screen at 320, 390 and 440 with no audit findings; A.menus 63 screens clean; fingerprint unchanged; exhibition and 2-game career clean.

2026-11-29 02:58 loop, round 12 (1.61), accessibility: Game button size Normal or Large in Settings > Comfort, drawn by .bigb rules at the end of css/game.css. With Large on, A.play exh and career at 320 and 390 show no overlaps (the watch buttons' touch areas adjusted); with it off, A.play career 52 layouts clean; fingerprint unchanged; exhibition clean. Not run at 440 with Large on.

2026-11-29 03:27 loop, round 13 (1.62), interface polish: showFeed() groups the posts (top five; media: press, stat, analyst, legend, trend, best; players: mate, rival, team, coach; fans: the rest; all) and a chip row swaps the list. Top is 1.9, 1.2 and 1.0 screens at 320, 390 and 440 with no audit findings on any part; A.play career 71 layouts clean; fingerprint unchanged; exhibition and 3-game career clean.

2026-11-29 03:57 loop, round 14 (1.63), small details: countUps() takes data-fmt="short" (followers) and slides bars marked data-cb; used on the reaction header, Social's tiles and the hub's Trust and Chemistry tiles; timers back up the frames so a background page ends on the right number and width (a first version left the bar at the old width when no frame was drawn). Trust 50 to 70 and back shown right, text and bar; Social and Home clean in the audit at 390; A.play career 51 layouts clean; fingerprint unchanged; exhibition clean. Not re-run at 320 and 440: no layout changed.

2026-11-29 04:27 loop, round 15 (1.64), customization: the stadium behind the menus is a setting (clear night, afternoon, dusk; rain and snow with the Mudder milestone, with a toast saying so when the cycle wraps without it). showMenu() sets G.env after toMenu(), which had been wiping it. Afternoon and snow looked at on the start menu with no audit findings at 390; A.menus 61 screens clean with Afternoon on; fingerprint unchanged; exhibition and 2-game career clean. Not run at 320 and 440: one more row on Settings > Look, which is 1.0 screen at 390.

2026-11-29 04:58 loop, round 16 (1.65), accessibility: the receiver colors measured under simulated color blindness and a second set added behind a switch in Settings > Comfort (applyTheme() writes it into PG.data.LCOL); five numbered dots show the set in use. Comfort clean at 320, 390 and 440; a pre-snap screen with the new set and A.play exh 47 layouts clean; fingerprint unchanged with the switch on and off; 2-game career clean.

2026-11-29 05:27 loop, round 17 (1.66), interface polish: each press and media-day answer shows its tone's effect beside the tone chip; the legend that sat under the first question is one line. The question screen has no audit findings at 320, 390 and 440 and fits one screen at 390 and 440; A.play career 61 layouts clean; fingerprint unchanged; exhibition clean.

2026-11-29 05:57 loop, round 18 (1.67), small details: the Upgrade rows' numbers and bars and the hub header's overall rating use countUps(); the rating glows as it lands. Six points bought in the test page: 76 to 82 on the row, the bar at its new width, 70 to 73 overall; Upgrade clean in the audit at 390; A.menus 61 screens clean; fingerprint unchanged; exhibition and 2-game career clean. No layout changed, so 320 and 440 were not re-run.

2026-11-29 06:27 loop, round 19 (1.68), awards: ten milestones added to LIST with their pictures, a win streak kept in S.ws for Hot streak, three titles tied to the new ones; .tro.ms cards are a two-column grid (picture, text). Milestones' three parts have no audit findings at 320, 390 and 440 and every card has its picture; fingerprint unchanged; exhibition and 2-game career clean. The new conditions were read, not earned in play (test games do not count toward milestones).

2026-11-29 06:58 loop, round 20 (1.69), accessibility: captions no longer need the commentary to be playing. With the sound off in the test page: a touchdown call showed its words, the analyst's kept line followed it after the call's length, a second colour line was dropped, and a referee call showed as Referee. Fingerprint unchanged; exhibition clean with captions off and on; 2-game career clean. Not watched through a whole live game with captions on.

2026-11-29 07:27 loop, round 21 (1.70), interface polish: .ftr is a single row; caption() does nothing while the menus are up and toMenu() clears the strip. Social clean in the audit at 320, 390 and 440 after a 5-game career; a caption asked for on the menu and after two career games did not show; fingerprint unchanged; exhibition clean.

2026-11-29 07:57 loop, round 22 (1.71), small details: newly earned milestones are kept in S.fresh until the Earned part is shown; the menu label adds "new", the screen opens on Earned with them first and outlined. Earned by hand in the test page: label, order and marker right at 320, 390 and 440 with no audit findings once the entrance has played, and the label clears after a look; fingerprint unchanged; exhibition and 2-game career clean.

2026-11-29 08:27 loop, round 23 (1.72), customization: a grid of Mix it up and the eighteen celebrations in Settings; celebFor() uses the pick for team 0's scorers unless a career player has his own. The grid picks and shows the choice at 320, 390 and 440 with no audit findings; fingerprint unchanged with a celebration picked; exhibition and 2-game career clean. The picked celebration was not watched after a touchdown: it goes down the same path as the career's own choice.

2026-11-29 08:49 the ball in the hands (1.73). The owner: "i'm still not holding the football properly". Filmed with tools/film.js: in the pocket both hands were up by the helmet with the ball at the chest; a runner's hand was at his face mask with the ball behind the forearm. moveBallCarriage() now solves each arm onto the ball; the carried ball is placed from the chest (it hung from the elbow joint). Filmed after: both hands on the ball through an eight-frame drop from the front and from the side with the elbow down; a kick returner alone from three sides with the ball at his ribs under the forearm. Fingerprint unchanged; two exhibitions, QB and WR careers and A.play exh 50 layouts clean. Not filmed: scramble, stiff arm with the ball in the left, the fall, the handoff, a touchdown celebration holding the ball. The pose hash is expected to differ.

2026-11-29 08:58 the ball in the fingers (1.74). The owner: "i still don't like placement, it has to be in the finger tips". A cropped close-up showed the hand in the middle of the ball. The pocket wrists moved back to a finger's length behind the ball's middle and the fingers close on its sides; gripBall puts the ball against the knuckles and finger pads instead of the middle of the palm; the carrying wrist moved beside the ball. Close-ups after: the pocket from four sides (the hand on the ball's flank, the ball out beyond the palm), the throw strip (the ball beyond the hand, fingers on its near side). Fingerprint unchanged; two exhibitions and QB and WR careers clean. The carry was seen close only at a handoff, not on a clear run; the throwing hand only in the staged strip, not in a game.

2026-11-29 09:00 the carry re-checked (1.75), in the loop's slot because it was owed from 1.74: a close-up of a returner showed the carrying hand up by the shoulder, off the ball; CARRY went back to the 1.73 value. Measured with PG.r3d.handOf over 48 frames of a settled run and filmed from four sides: hand on the ball's point, ball at the hip under the forearm. Fingerprint unchanged; exhibition and 2-game WR career clean.

2026-11-29 09:10 the ball attached to the hands (1.76). The owner: "it has to be in the hands, there has to be a better way to do this". Until now the pocket and the carry put the ball at a fixed spot from the chest and solved the arms toward it, so any lag or unreachable spot left the ball beside the hands. Now the ball's place is worked out from the wrists each frame. Filmed close: the pocket from four sides (the ball between the two hands, fingers on both flanks); a settled run from four sides (the hand on the ball, the ball at his hip). Fingerprint unchanged; two exhibitions, QB and WR careers and a mashed exhibition clean. Not filmed: the snap into the hands, a scramble, a stiff arm with the ball in the left, the fall, the handoff; the throw is the same code as before.

2026-11-29 09:22 placement, measured (1.77). The owner: "improve more placement things for the game". New test hook PG.r3d.holdOf(i): the ball's distance from each finger pad. A watched game showed every settled hold at 0.13 to 0.14 yards and the handoff as the one place the ball left the hands (max 1.24). The quarterback's hands now reach for the back's belly as he closes (weight rising from 2.4 to 1.2 yards); the give's ball and the two-hand celebration use betweenHands(). Measured after: back's worst frame 0.75, the gap at the give 0.11 to 0.58 on five handoffs. Fingerprint unchanged; two exhibitions and QB and WR careers clean. The handoff was not filmed close up after the change (the two players fill the frame); the roadmap lists the placements still to measure.

2026-11-29 09:32 feet and stances, measured (1.78). The owner chose both kicks and feet/stances; this is the second, with the center's hand found on the way. Three faults found by PG.r3d.limbsOf over a watched game and fixed: shoes under the turf for slow-moving linemen and defenders (60% and 56% of frames to 0%), set linemen's hands hanging over the turf (36 to 40 cm to 15), the center's hand half a yard from the ball (50 cm to 5). The set line filmed from in front. Fingerprint unchanged; two exhibitions, QB and WR careers and a mashed exhibition clean. Not checked: whether lifting a man by his sunk foot shows as a bob in motion (the numbers are per frame; no jump count was run), and the phone's frame rate with the extra matrix update per player.

2026-11-29 09:40 kicks, measured (1.79), the second half of the owner's "yes both". Found a bug behind the kickoff: the kicker's draw-up offset never applied (set after use, reset next frame). Kickoff and field goal toe-to-ball at the frame the ball leaves, the holder's hand in the hold and the punter's hands before the drop all measured before and after (numbers in the loop notes). Fingerprint unchanged; two exhibitions, QB and WR careers and a mashed exhibition clean. Not verified: the punt's contact after its last change (no punt came up in that run); none of the kicks was filmed close up, only measured.

2026-11-29 09:43 the punt finished (1.80). Measured toe against ball around the kick: 1.79 had the foot pass 0.3 under the ball a frame early. The drop target moved to 0.92 out and 0.32 up; after, the toe brackets the ball inside the frame it leaves. Tackles measured (12 of them) and found right: hands at the sides of the runner's hips. Fingerprint unchanged; two exhibitions and a 2-game QB career clean. Not filmed.

2026-11-29 09:46 loop slot used for a regression of my own (1.81): the lift added in 1.78 moved a man by up to 14 cm between frames, 24 times in every 1000 player-frames. Eased with f.liftY (fast up, slow down). After: 0.7 per 1000 and 5.6 cm at worst; shoes under the turf 0.6% of all frames, 2.8% for slow-moving men in live play. Fingerprint unchanged; two exhibitions, a 2-game WR career and a mashed exhibition clean. Measured, not filmed.

2026-11-29 10:27 loop, accessibility (1.82): aria-live on the banner, toast and down-and-distance line; the 2D canvas named, the 3D one hidden from assistive tech; html.big enlarges the start menu's type. Start menu with Larger text: no audit findings at 440, the Online tile's text cut at 390 (shortened to "Chat with everyone"), two narrow bar buttons at 320; without it, clean. A.play exh 44 layouts clean; fingerprint unchanged; exhibition and 2-game QB career clean. Not tried with a real screen reader.

2026-11-29 10:58 loop, a check of the whole interface (1.83): A.menus at 320, 390 and 440 with one finding, fixed (the new-milestone card's fade). Catch hands measured and left. CSS only: no engine or script change since 1.82, whose tests stand.

2026-11-29 13:52 the indoor intro (1.84). The owner sent a phone screenshot of the matchup card over a dark blue picture with pale lines: "this screen always starts like this, fix it". It was an indoor game (ARI is one of eleven domes). The intro sweep starts 84 yards up, and the roof where the camera stands is about 65: the camera was above the roof, looking at its top and trusses, until it had come down through it. Under a roof it now starts at 48 yards up and nearer in (70 by 80), joining the usual sweep by its end. Shot at the start, 1.2 s and 2.6 s of the intro at 390x844: indoors the field and stands from the first frame; outdoors as before. Fingerprint unchanged; two exhibitions, a 2-game QB career and A.play exh 51 layouts clean. Not checked on his phone.

2026-11-29 16:48 catching (1.85). The owner: "i kinda don't wanna tap everytime i throw the ball on the receiver anymore, make it better but i liked how it was before honestly". Timed catching (1.46) put a ring and a Catch button on every pass. It is now a setting, off unless turned on, so a pass is caught as it was before 1.46; with it on, a tap off the mark no longer takes a tenth off the catch. Today's challenges swap out "Catch three passes on time" when it is off and not started. Checked: off, no Catch button over 322 frames of my passes in the air; on, the button shows; Settings clean in the audit; fingerprint unchanged; two exhibitions, QB and WR careers clean. The swap of a daily challenge was read, not seen (today's three did not include it).

17:12 1.86. Timed catching removed completely (code, Catch button, Space, setting, daily challenge; a saved day that had it becomes Throw three perfect passes). The power bar is replaced by a throw ring drawn round the held receiver (above the finger when the letter itself is held): track, green band at idealPow, white line that turns green inside the band, Lob/Touch/Bullet under it, and after the throw Perfect / Slightly early / Late for a second with a buzz and an opening ring on a perfect one. The band's half-width is bandOf(r): 0.085 covered to 0.17 open (it was 0.12 for all), narrower on the harder settings, eased while held. PG.dbg.band = true pins it at 0.12: H.fingerprint() unchanged either way. Human test player: learned 97% (94 pinned), casual 80 to 92% (86 pinned). H.exh, IM mash, X.exh, H.career clean; A.menus and A.play clean at 320 and 440 on a fresh load. Not checked on a real phone.

17:31 1.87. Owner could not see the green window or the line. Ring radius 25 to 33 on a near-black disc with a white edge; track and band 16 wide (band solid green, brighter while the line is in it, white end marks); the line is white with a dark edge and a bigger head; his letter is always drawn in the middle; the word under it is larger. Open ring on the field thicker. Pad buttons of open men: thick pulsing green ring and glow, 8% larger, an OPEN tag, and the rest dim while anyone is open (no pulse with Less motion). Fingerprint unchanged; A.play clean at 320; IM mash clean. Not checked on a real phone.

17:38 1.88. Owner: the ring filled too quickly, and a throw in the green should always be caught unless a defender knocks it away. CHARGE 0.55 to 1 second (same curve). A ring throw let go in the green (air.sure; not past forty yards in the air) is placed tighter (scatter x0.4) and in resolvePass is caught with no roll for hands, weather or coverage: only a defender within 1.3 yards can break it up, up to about 30% draped over him (cap 40%). Harness default hold now asks for the power a 0.3 s hold used to give, so H.fingerprint() is unchanged; tools/human.js scales its casual holds. 56 of 56 green throws caught over six test games; learned human player 96%. IM mash, X.exh, H.career clean. Break-ups on green throws in tight coverage not seen in a test run. Not checked on a real phone.

17:40 1.89. Owner asked to take the open-man thing out entirely to try the game without it. SHOW_OPEN = false in js/game.js: no ring on field letters, so p.opn stays 0 and the pad buttons never get .open or the pad .anyopen (the styles stay for when it comes back). Tip and How to play no longer mention it. The throw ring's green still widens with openness (bandOf): left as is, flagged to the owner. Fingerprint unchanged; 207 sampled frames of a test game showed no marker; IM mash clean.

17:50 1.90. Owner asked for a 3 second greyed, red, counting button at the start of a play, kickoff or field goal, with a false start for pressing it. lockLeft(): 3 s from the line-up (longer while anyone is still jogging in) on your Snap, your Kick (field goal, punt, extra point) and your kickoff; the big button is red with the seconds left. early(): button, Space, controller A and the kick swipe during the count give False start (flag(), 5 yards, down again) or, on a kickoff, Offside on the kicking team and a rekick from 5 yards back (G.koBack, ps.ko.back). First 0.4 s forgiven; with penalties off and on an extra point the tap does nothing (button shakes). Not in drills or sims. NFL note: offside is the right call on a kickoff, not a false start. Test players wait for the count (harness, impatient). Fingerprint unchanged; H.exh, X.exh, H.career, IM mash clean; the three penalties checked by script. Red button checked by computed style, not by eye; not on a real phone.

17:58 1.91. Owner: no timer play by play, red and penalty only until all of his players are set. lockLeft() on a scrimmage play is now just 'a man on team 0 is still jogging in'; the button stays red with the word SNAP (class wait, no number). Kicks keep the 3 s count. Checked by script over a test game: red at most 1.5 s on a play, a tap while red is a false start, a tap at 0.78 s with everyone set snaps, the kick button still shows 3. Fingerprint unchanged, H.exh clean. Not checked by eye or on a real phone.

18:03 1.92. Owner asked for the ring to take 2 seconds while held. CHARGE 1 to 2 (same curve; a hold past 3 s throws anyway). Fingerprint unchanged (the harness holds for a power, not a time). Learned human test player 91% over 35 throws in 5 games (96% at 1 s): longer holds mean more time for the rush. X.exh, H.exh, H.career clean. Not checked on a real phone.

18:12 1.93. Owner asked for 1.3 seconds after trying 2. CHARGE 2 to 1.3 (a hold past 2.3 s throws anyway). Fingerprint unchanged; learned human test player 96% over 46 throws in 5 games, no picks; H.exh and X.exh clean. Not checked on a real phone.

18:18 1.94. Owner asked for Wait under the button while it is red and Ready once it can be pressed, for new players. data-st on the big button (snap and kick pads, pre and kickm states): a red WAIT tag or a green READY tag on its bottom edge, like the old OPEN tag; the keyboard hint moves to the top; the aria-label says wait or ready. Ready tag checked on screen at 390; Wait checked by computed style (red, WAIT). Fingerprint unchanged; H.exh, X.exh clean. Not checked on a real phone.

18:27 1.95. Owner asked for daily XP to be claimed. js/daily.js: finishing a challenge (or all three) no longer pays; the end-of-game banner says what was done and how much to claim. Daily page: a green pulsing Claim +XP button per finished row and on All three; Claimed afterwards; a level from a claim plays the fanfare and says a jersey is in the locker. Menu strip: green border and '· Claim' while XP is waiting (aria-label says how much). Day rollover pays what was left (S.late) and says so once on the Daily page. Old saves: everything done counts as claimed (S.paid from S.done). Checked by script and on screen at 390: claim, level and jersey, rollover, strip. Fingerprint unchanged; A.menus and H.exh clean. Not on a real phone.

18:41 1.96. Owner asked for 200 more social comments, captions that work throughout, commentary that holds up when everything is skipped, 200 more commentary lines recorded 25 an hour, and an auto XP spender. Commentary: 200 new takes of existing booth calls written into tools/commentary-queue.json (no new calls, so nothing new to hook up); tools/voice_batch.py moves the next 25 into tools/commentary.json; the first 25 recorded with the local model (vo.pack 6.39 to 6.60 MB, 1177 clips), captions rebuilt; an hourly job in the session records the rest. Captions: all 1177 clips checked to have their words; a line asked for while the pack is still loading, or before a team's pack is down, now shows its words when captions are on; js/captions.js is fetched with the recording's version. Skips: booth.catchUp drops lines still waiting when a cutscene, replay or drive is skipped (and colour with over a second left is cut), and at every snap; big calls always finish. js/media.js: 200 more lines in the same decks. js/career.js: autoSpend buys the point with the best overall weight per XP until nothing is affordable; Auto spend button and a Spend for me after games switch (C.autoXp, applied on opening the hub). Checked: fingerprint unchanged, IM skip game clean, A.menus clean at 320, auto spend by script and on screen at 390. Not checked: the catch-up by ear (the test pane cannot play sound), a real phone.

18:46 1.97. Owner: have captions on by default. cap: true in the settings defaults (js/game.js), so anyone who has not chosen gets captions and the words file is fetched at start; a saved Off is kept. Checked with the setting removed from a save: on, words loaded, fingerprint unchanged, H.exh clean. Not on a real phone.

18:53 1.98. Commentary batch 2 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1202 clips, vo.pack about 6.8 MB), captions rebuilt. 50 of 200 in, 150 left. All 1202 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

19:53 1.99. Commentary batch 3 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1227 clips), captions rebuilt. 75 of 200 in, 125 left. All 1227 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

20:53 2.0. Commentary batch 4 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1252 clips), captions rebuilt. 100 of 200 in, 100 left. All 1252 clips have their words; fingerprint unchanged; H.exh clean. Version goes from 1.99 to 2.0 (only compared as a string for What's new). Not heard by ear.

21:53 2.1. Commentary batch 5 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1277 clips), captions rebuilt. 125 of 200 in, 75 left. All 1277 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

22:53 2.2. Commentary batch 6 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1302 clips), captions rebuilt. 150 of 200 in, 50 left. The test server had been stopped by the app and was started again. All 1302 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

23:53 2.3. Commentary batch 7 of 8: the next 25 lines from tools/commentary-queue.json recorded with the local model (1327 clips), captions rebuilt. 175 of 200 in, 25 left. The test server had been stopped by the app again and was restarted. All 1327 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

00:01 2.4. Madden gaps loop item 1 (the owner at 23:58: 'work non stop on the roadmap now'; the queue is the research list, added to this roadmap as 'Madden gaps loop 2026-11-29'). updHud: the down cell reads FLAG on a red-orange tag while a flag is out in a live play (free play, hold downfield, grounding, block in the back) and while any Flag banner is up (G.flagT, set in banner). Also: the kick countdown digit is now the button's own text (it was drawn over a transparent label, which the audit flagged as unreadable). Checked: false start shows FLAG and clears after the banner; screenshot at 390; fingerprint unchanged; H.exh, IM skip clean; audit clean at 390 and menus. Not on a real phone.

00:07 2.5. Madden gaps loop item 2, wind. G.wind from rollWind at game start (own dice, off under a roof, in sims and in tests unless PG.dbg.windOn). fgWind for the computer's and the user's field goals (range too), punt distance and drift, kickoff landing (user's and computer's), a quality cost on long balls into or across 8+ mph. #wind tag by the pause button from 5 mph, arrow drawn the way it blows on screen (pj), and 'Wind N mph' on the matchup card. Also: captions waiting to be shown are dropped when the booth is hushed (menus, pause), so none carries into the next game. Checked: fingerprint unchanged; H.exh, IM skip clean; X.exh with wind on clean (3 games); arrow and speed on screen at 390; audit clean at 320 with wind on and at 390. Kick outcome rates with wind not sim-measured (off in sims). Not on a real phone.

00:09 2.6. Madden gaps loop item 3, first part. weatherTurn() at each quarter break (q 1 to 3, before the halftime branch), 10% a break, own dice, never indoors, in sims or tests unless PG.dbg.wxOn. Sets G.env (render3d redraws on the env key), G.wx, the weather sound bed, the wind +3 to 7 mph, and a toast after the quarter banner. Checked: fingerprint unchanged; a forced turn to rain mid-game on screen at 390 (rain, wet field, wind 16); a natural turn at halftime in a test game; X.exh with wind and weather on (2 games, OT both) clean; H.exh, IM skip, audit clean. Left: no booth line for it, no snow piling up.

00:32 2.7. The owner: 'keep going but something to add, i want 300 more different plays added'. js/plays.js (loaded after data.js) adds 260 offensive plays and 40 defensive calls to PG.data.OFF and DEF in place: concepts written once in slot terms (L1 L2 L3 R1 R2 R3 B B2) and put in every formation they fit, round-robin by formation per kind (run 80, rpo 20, short 85, deep 75); runs in both directions; RPOs only from shotgun sets (the computer never calls RPOs); defenses are seven shells by eleven pressures, never blitzing a deep defender out of a zone shell. tools/playcheck.js loads it: all 313 legal. Balance (H.sim, 60 games new against 48 old, computer v computer): ypc 3.9 v 4.3, completions 71 v 73, ints 3.1 v 2.9, points 38 v 35 (one run swings about 3). Runs tuned on per-concept sims: power, counter and split zone kept out of offset-back sets (they went nowhere), counter dropped, the widest runs narrowed. Call sheet: a formation (or zone/man/blitz) filter row under the tabs, chips 30 px with 44 px touch; the coach tab shows his top 12. Fingerprint re-pinned (old kept as pg.fingerprint.before-plays300): the computer now calls from the bigger book. Checked: H.exh, X.exh, IM mash, H.career clean; audit clean at 320 and 390 and the menus; screenshot of the filtered deep tab. Not on a real phone.

00:36 2.8. The owner: 'also allow me to choose the defense plays for when the opposing side has the ball add that to the list'. In a career (QB or WR) the other side's drives were watched with the coach's calls; watchPlay now shows the defense sheet before each of their snaps (not on kicks, not in drills, not when your side has the ball and you sit), with the zone/man/blitz filter; the picked call is used and the play is watched as before (fast forward and skip drive unchanged). A 'Coach calls it' chip at the end of the filter row hands it back (SET.calld false, said in a toast); Settings > Rules > Call the defense in a career. Exhibition and Season already let you call it. Also: the wind tag's position rule scoped to the scoreboard (#hud .sub). Checked: fingerprint unchanged; a career QB game to the first opposing snap: sheet, blitz filter, a pick used (Zone Blitz) and watched; Coach calls it, then a whole game with no sheet. Audit: a career-hub warning (.sub 59 px on the Season tab) is older than 2.4, noted in the roadmap. Not on a real phone.

00:39 2.9. Madden gaps loop item 4, first part. PG.honors.recapHtml(L, w, o) builds the round-up from the honors and leaders already kept (no new dice): Players of the Week (offense and defense, both conferences), the MVP race from week 4 (passing yards/20 + TD x4, times 0.55 + 0.9 x win share; teams yet to play left out), leaders in passing, rushing, receiving and sacks. Season: after a regular-season result, before the hub (#rcn). Career: C.recapW set with the week's news; the hub shows it once (C.recapSeen). Test players tap #rcn (harness, chaos, audit, impatient). Checked: fingerprint unchanged; Season week 1 recap and a week-6 layout on screen at 390; H.career WR 2 games, H.exh, IM skip clean; audit season and career clean at 320 and 390 except the older .sub warning noted earlier. Left: injuries, the career player's own line in the race.

00:52 2.10. Madden gaps loop item 5. halfReport() is the first part of the halftime sheet: playerOfGame(0) and (1) as impact players, and G.race (PG.league.race: seeds 1 to 7 and the first two out in your conference, regular season of the full league; passed from season.js and career.js as o.race) as a table, your team marked, the two out greyed under a dashed line. Checked: fingerprint unchanged; a Season game to halftime on screen at 390 (impact players and the picture); audit exh and season clean, career clean but for the older sticky-tabs warnings (noted); H.exh, X.exh, IM skip clean. Not on a real phone.

00:53 2.11. Commentary batch 8 of 8: the last 25 lines from tools/commentary-queue.json recorded with the local model (1352 clips, vo.pack about 13.2 MB on disk), captions rebuilt. All 200 in; the queue is empty and the hourly job is cancelled. All 1352 clips have their words; fingerprint unchanged; H.exh clean. Not heard by ear.

01:22 2.12. Madden gaps loop item 6. G.form by box key: credit() feeds formAdd (comp +0.8, att -0.5, ptd +1.5, pint -2.5, rec +0.6, recyd up to +1.5, run of 8+ +1 or 0 or less -0.7, td +1.5, sack +2, int +2.5, ff +1.5, fr +1, tkl +0.25), clamped -4..4, times 0.9 each snap; hot at 3, cold at -3, lost past +-1. mkP: +-3 on every rating, +-2% speed; toast when someone heats up or goes cold; badge on the receiver letters (#ff6a2b hot, #7fb2ff cold). Off in simulations and the seeded test game (PG.dbg.formOn). Checked: fingerprint unchanged; three games with it on (4 or 5 hot, 0 or 1 cold a game); badges on screen at 390; H.exh, X.exh and IM skip clean; audit clean at 320 and 390 with it on. Effect on scoring not sim-measured (off in sims).

01:27 2.13. The owner: 'add a play clock just like madden and the nfl properly working and such'. The play clock existed for your snaps only, shown in its last ten seconds. Now: #pcl beside the game clock in the scoreboard, before every snap for both sides (pcShow), red at 5 and under. Starts at 25 after stoppages and changes of possession (kick returns, touchbacks and punts now set G.adm), else 40 less the huddle already run off (up to 15). runGameClock: while the game clock is running (runoff > 0) it keeps running with the play clock at the quarter's scale (ql/900, a fifth of real time for 3-minute quarters), adding to the runoff so a timeout gives it back; the two-minute warning stops it at 2:00 (play clock 25); a clock that reaches 0 before the snap ends the period (next()). Delay of game only on your snap; the computer snaps before its clock runs out, and your thinking time on defense is not counted against it. Rule book updated. Checked: fingerprint unchanged; 27 after an in-bounds run, 25 after a touchback, delay of game at 0; forced two-minute warning and a forced run-out on screen; H.exh 2, X.exh, IM skip and mash, H.career clean; audit clean at 320 and 390. Not on a real phone.

01:29 2.14. The owner: 'make it so it's only a completion if it's perfect'. throwTo: your ring throw let go outside the green (tq0 < 1) always takes the off-target branch (2.6 to 4 yards wide, high or short), so he cannot catch it and a defender near it can; the game's dice are drawn as before. Perfect throws keep 1.88's rule (caught unless a defender on him gets a hand to it). The computer's passers are untouched. Off in the seeded test game (PG.dbg.strictOn). Human test player with it on: learned 93% (27 throws), casual 23% (40, mostly over- and underthrown). H.exh, X.exh, IM skip clean with it on; fingerprint unchanged. How to play and the tip updated.

### Build and source layout (2.15, the owner on 2026-11-30: "compress and bundle for faster loading and splitting game.js are my goals")
- The engine is written in src/game/01-setup.js to 14-loop-and-exports.js, pieces of its one closure; js/game.js is
  generated from them by `python3 tools/build.py` (never edit it). The first split was checked to be the same
  program as the old file (AST equal).
- The same command writes js/app.min.js (the 20 game scripts in page order, comments and spare spaces out; tools/min.js
  checks each still parses to the same program) and css/game.min.css. index.html loads those two; dev.html loads the
  source files one by one. `python3 tools/build.py --check` fails when the build is stale.
- Loading: one script request instead of twenty; 384 KB of script over the wire instead of 555 KB (gzip), and 27 KB of
  styles instead of 34 KB. The commentary pack (about 7.8 MB, already compressed audio) still loads behind the menus:
  splitting it so the first game needs less is the next step for loading. Done in 2.16: audio/vo.pack holds the first
  two takes of every call (4.3 MB), audio/vo/more.pack the rest (4.0 MB), fetched 4 s after the first; the booth
  only picks takes whose pack is in (booth.take; captions with no sound use any take).

01:45 2.15. The owner's goals: compress and bundle for faster loading, and split game.js. game.js cut at its section headings into 14 pieces in src/game/ (joined back AST-equal to the old file); tools/build.py makes js/game.js from them and js/app.min.js plus css/game.min.css (tools/min.js: token-based, keeps every line break between tokens, AST-checked per file); index.html loads the build, dev.html the sources. JS over the wire 555 KB in 20 requests to 384 KB in 1 (gzip); CSS 34 KB to 27 KB. Proof the build plays the same: stageHash equal (sources v build), H.fingerprint equal, RG.ui equal minus its own two-run noise; RG.pose is not repeatable between two loads of the same code, so it was not used. On the build: H.exh, X.exh, IM skip, H.career clean; audit menus, exh and season clean at 320 and 390. Ship helper now edits the news piece and runs the build before committing.

01:50 2.16. The owner said yes to splitting the commentary download. tools/voice.py: a call's third take and later go to audio/vo/more.pack (fifth index entry 'more'); audio/vo.pack is now 4.3 MB (was 8.3), more.pack 4.0 MB. audio.js: booth.load fetches more.pack 4 s after the common pack; booth.take(call) uses only takes whose pack is here (a bag is made again when more arrive); captions with no sound use any take (take(call, true)). Checked: in the test page vo.pack and the team pack load first, more.pack 4 s later; all 1352 clips have their words (407 in more.pack); a sound-off caption shows; fingerprint unchanged; H.exh clean. Not heard by ear.

01:53 2.17. Madden gaps loop item 7. data.js: Fake Punt, Fake Field Goal, Fake FG Keep (cat 'fake', fake: 'punt'|'fg'). setupPlay lines a fake up as its kick (look), the punter as passer on the fake punt, the holder (the quarterback) at the hold spot and the kicker beside him on the fake field goal. The Special tab lists them. callOff: a kick the plan calls is faked about 1 in 30 on fourth and 3 or less (Math.random, never in sims or the test game). playcheck: 316 plays legal. Checked: each fake from the call sheet lines up 13 or 7 yards deep and resolves (a pass, a pass, a run); fingerprint unchanged; H.exh, X.exh, IM skip clean; audit clean at 320 and 390. Left: the holder stands before the snap on a fake field goal.

02:02 2.18. Madden gaps loop item 8. career.js chapter(): stage set once a season (veteran 31+, backup if not the starter, star 85+ OVR, else starter), three goals per stage from the season's stats, log and rings, yard targets scaled by games x quarter length / 120; chapterPay on the hub pays 500 XP a goal once with a banner; chapterHtml card on Home. Also: a menu banner is cleared when a game starts (the audit caught a hub banner over the matchup card at 320). Checked on dev.html and the build: backup, starter and veteran cards, the job goal paid once (+500); fingerprint unchanged; H.exh, X.career WR 2 games, IM skip clean; audit career and exh clean at 320 and 390 (bar the older .sub notes). Not on a real phone.

02:04 2.19. The owner: 'remove wide receiver option from the game u can only be quarterback'. career.js PLAYABLE = ['QB']; the Position row on New career is not drawn with one choice. Saved receiver careers still load and play (the positions stay in the table, as with the three dropped on 2026-11-12). tools/harness.js newCareer skips the picker when it is not there. Checked: New career shows Player, Quarterback build, Into the league; H.career QB clean; fingerprint unchanged; A.menus clean; career audit clean but for a halftime banner timing note seen before.

02:07 2.20. The owner: 'add more customization to the player on the roadmap as well as more to the career mode chapters, recall i want u to be able to choose whether u are a backup qb, undrafted, or high first round pick etc'. Roadmap: 8a (the start), 8b (player make-up and look), 8c (more chapters) added ahead of the legacy score. Built 8a: a Your start row on New career (six choices, a line on each); startAs: top-five and late-first through the draft show (draft(grade, want): the team you name moves to that pick), day-three, undrafted and veteran backup straight to the hub with their trust, deal, age and bonus; the team picker reads Any team when the start is not the combine. Checked by script: each start's team, trust, pick, deal and age (top 5th pick MIA trust 70; late first 31st; day three pick 116 KC trust 34; undrafted GB trust 40; veteran backup age 27 trust 28); H.career clean; fingerprint unchanged; audit menus clean at 320 and 390, career clean.

02:12 2.21. The owner: 'sort what's new better and add it somewhere more noticeable make the settings better organized and noticeable'. What's new: the current version on its own card, then tabs Latest (the ten releases before it, by version) and Career, Field, Sound, Look (every older line sorted by its words, tagged with its version); opening it marks it seen. Main menu: a green 'New in vX' note under the daily strip until What's new is opened; Settings > More starts with a What's new card, and the More tab carries a dot while unseen. Settings: five icon tabs (hwj): Game (rules, call the defense, rule book, replays, button side, celebration), Look (accent and graphics), Sound (volume, effects, music, commentary, captions, vibration), Access (text, contrast, motion, color-blind, button size), More (What's new, about, tips, teams, rosters, account, saves); the duplicate button-side switch is gone. Career card text no longer mentions receivers. Checked: every setting is still on a tab; screenshots of the menu note, What's new and Settings More at 390; audit menus clean at 320 and 390; fingerprint unchanged.

02:32 2.22. The owner: 'Player customization: height and build shown on the field, eye black, a play-call wristband color, a throwing style, and a nickname.' Built roadmap 8b: Your look (career hub) gains a nickname box, a height stepper with weight, build, throwing motion, eye black and wristband rows; render3d bodyOf/TH_STYLE/eyeblk; booth cards and a caption-only line use the nickname (capSay waits for a gap), media.js uses it in about 40% of posts with hashtag-safe forms. Checked: default portrait identical to 2.21, heights 6'0" to 6'6" drawn shorter/taller, eye black visible under the visor, caption 'Slinger does it again.' after a touchdown pass, feed post 'Slinger gets it.'; H.career 3 and X.career 2 clean; fingerprint unchanged; audit look panel and career clean at 320, 390, 440.

02:40 2.23. The owner: 'More career chapters: rookie camp battle, contract year, franchise quarterback, comeback season, and mentoring a rookie. Each season would open with a chapter card and end with a short summary.' Built roadmap 8c: chapter() picks camp, comeback, mentor, veteran, contract, backup, franchise, star or starter; the season opens on the chapter's card (#chgo) and Home shows Done/Missed, a verdict and the XP when it ends; the mentor's rookie asks for help (the 'men' effect counts toward a goal). The comeback follows a season graded under C (six games or more): the game has no season-ending injuries, so an injured season cannot be the trigger. Checked by script: each chapter forced and read back (names, lines, goals); a mentor season played through to its summary (1 of 5 mentoring weeks, Two of three, +1,000 XP) and Start season 3 opened The veteran's card; H.career 3, X.career 3, IM.career 2 clean; fingerprint unchanged on a fresh load; audit card and career clean at 320, 390 and 440 apart from the known .sub note.

03:07 2.24. The owner: 'also check everywhere the hands do something cuz it's glitched a lot of places with the football'. New tools/ballcheck.js plays watched games frame by frame and flags every frame where the drawn ball is more than 0.42 yd from every hand while not in flight, or moves more than 0.8 yd in a frame, with the frames around each. First pass (one game): about 280 such frames. Causes and fixes in render3d.js: the catch-secure motion had the ball under one arm while the hands pulled it in (now between the hands while they are together, and the arms glide in at rate 11 instead of snapping); a hand-over over 3 yd was a jump (now a pitch arc, 0.16 to 0.45 s by distance, with an underhand swing by the quarterback; catches a blink); kicks had no fielding reach and came down at the returner's knees (now hands up at the chest, the last third of the flight bends into them); inHands(): when two hands part the ball goes to the right hand instead of the midpoint (pocket wind-up, the run ride, the two-hand celebration); a tackled carrier's ball arm is solved to the carry spot through the fall; a whistle before the snap leaves the ball on the spot. Last full game: only pitches (in flight, correct) and replay cuts flagged. Fingerprint unchanged; frames filmed of a handoff and two catches.

03:11 2.25. The owner: 'improve the career chapters more'. CHAP_STAKE and the payoffs: camp 'job' met → +8 trust, banner Named the starter, a news item; contract → offerFrom pays 8% more per goal met (C.hist chap/chapMet); comeback all three → Comeback Player of the Year (+600) in closeSeason; franchise all three → Face of the franchise (+800); mentor five weeks → +5 hype and a news quote from the rookie. CHAP_VOICE: a speaker and a line for early, mid and late season, on track or behind (progress against the share of the season played). .cdots on the card; historyHtml shows the chapter and how many of three. Checked: a camp career (voice 'Keep stacking days like that...', named the starter at trust 65, news item), a forced comeback season played out (Comeback Player of the Year in the awards and the summary, hist chap comeback 3); H.career 3, X.career 2 clean; fingerprint unchanged; audit card and hub clean at 320 and 390.

03:14 2.26. Roadmap loop, item 9: legacy() and legacyHtml() in career.js (skill 400, trophies 350, fame 250), forty invented greats plus this device's hall; on Stats > Season and the retire screen; retired careers keep their legacy. Checked: a new career 125 (outside the top 40); a decorated one (3 titles, 2 MVPs, 42,000 yards, 2M followers) 680, #22 all time; fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1, H.career 2 clean; audit clean at 320 and 390; screenshot at 390.

03:25 2.27. Roadmap loop, item 10: C.lowRun/C.cut in gameEnd, showReleased, psWeek, the Practice / Sim the week card, promotion at 40 trust. Checked: three forced low-trust games cut a day-three pick (the coach's line, Released with three squads); signed, practiced and simmed: promoted after two weeks (trust 36, then 42 → roster at 30, the minimum deal, a news item); sim-week news line; fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1, H.career 3, X.career 2 clean; audit clean on both screens at 320 and 390; screenshots at 390 and 320.

03:55 2.28. Roadmap loop, item 11: x.perks into the game, abilityOn (01-setup) from 05 (missed tackle, ten-yard run) and 04 (completion under pressure or into a tight window; ps.press measured at the release), the pill in drawTags; Blitz Reader in PERKS.QB and blitzRead() marking non-linemen rushers in 'pre' once three or more defenders are not rushers. Checked: perks reach the game; a completion with a rusher 1.95 yards away flashed Quick Release; frames captured of the blitz mark over a safety and the pill over YOU; fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1, H.career 3, X.career 2 clean; audit Upgrade tab (five QB cards) and career clean at 320 and 390.

04:30 2.29. Roadmap loop, item 12: covCall in 08 (Cushion and Double on the defpre pad, keys Y and U), G.cov read by setupPlay (corner depth 1 / 3.5 / 7, press and off flags, FS man over the best receiver), the jam and the off cushion in defAI and offAI; G.cov reset each new play; PG.dbg.covAll for tests. Checked: corners walk to 1 yard (no teleport); the double puts the FS on X, over the top; 40-game sims for none, press and off (press: 13.2 yards a catch, 6.3% sacks; off about even with more picks); fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1, H.career 2 clean; audit defense pad clean at 320 and 390; screenshot of the pad.

05:04 2.30. Roadmap loop, item 13: Wrap and Cut (tackleKind in 08; reach, odds, fumble and recovery in tickTackles; keys Y in play / I, pad LB / RB; how-to keys). A first build named the cut field p.cut, which receivers' route breaks already use, and moved the fingerprint; renamed wrapT/cutT and it is unchanged again. Checked: tackles placed a yard from the carrier landed 476 of 492 (wrap) and 64 of 66 (cut), no fumbles; fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1 clean; the seven-button pad clean at 320 (screenshot) and 390; the play clock's red badge darkened for contrast.

05:25 2.31. Roadmap loop, item 14: PG.holiday in 12-about (2026: Oct 25, Nov 26 Thu, Dec 25 Fri; one each a season, checked for 2026 to 2031), env.holiday from career.js gameEnv and season.js, the card's date and tag, the intro line, holNow repainting the wall boards in render3d, capSay at the kickoff. Checked: card tags for weeks 7, 12 and 16; a Christmas game's matchup card (screenshot) and caption 'Merry Christmas from the stadium...'; a red holiday board on the wall in a captured frame; fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1, H.career 2 clean; audit intro and card clean at 320 and 390.

05:54 2.32. Roadmap loop, item 15: G.coach from startGame's coach option (Exhibition's Play / Coach row); userP, userOnD, the auto snap, koMine, the kick meter, the onside question, the selected defender and act() gated on it; padKind 'coach' (Fast fwd); watching() true for a coach (fast forward), skipDrive off. Checked: a coached 1-minute-quarter game played to the end with the bot only calling plays (the computer threw 6 and ran 5 times for your side, no kick meter); the Fast fwd pad in play (screenshot at 390); fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1 clean; audit Exhibition screen and a coached game clean at 320 and 390.

06:23 2.33. Roadmap loop, the last open note in the Madden gaps list: the .sub clip and the sticky-tab overlaps were the audit misreading (the sub-tab rows shared the scoreboard row's class; content scrolled under a top-pinned bar was called blocked). Class renamed subt in career.js, season.js and the stylesheet; audit.js slidUnder handles bars pinned to the top. Checked: every career hub tab at the top and scrolled to the end, and Season mode, clean at 320 and 390; A.menus and A.play career clean; the Stats row looks as before (screenshot); fingerprint unchanged; H.exh 1, X.exh 1, IM.exh skip 1 clean. Every item in the Madden gaps loop is now ticked: the loop is cancelled.

13:47 2.34. Finish loop item 1 (the owner at 13:40: 'work on all this easiest to hardest and do not stop until u are done fully'; queue under 'Finish loop 2026-11-30'). Milestones > Earned: .tro.ms.got badge grid (3 a row, 4 from 370 wide; the how in a title; date only). Contract offers: grid areas name/rating, terms, bonus + small Sign / Ask more (30 px drawn, 46 to touch); shorter intro. Daily: week() row of the last seven days lit by the streak, and the next four Legacy levels (jersey, or Level up once every jersey is found; Veteran and Icon titles at 5 and 10). Measured at 390x844: Earned with all 35 2.34 to 1.41 screens, offers 2.13 to 1.29, Daily 1.0 (no longer half empty), reaction feed 0.95, awards night 1.0. Checked: audit clean at 320 and 390 on all of them; fingerprint unchanged; H.exh, X.exh, IM skip clean. Not on a real phone.

13:59 2.35. Finish loop item 2. SLIDERS and sld(k) beside hard() in 04-ai (-1..1, 0 at 50; 0 in AUTO, camp, and PG_TEST unless PG.dbg.sliders). cqa on the computer's aim error and off-target chance; ccv on defAI reaction, roomFor rx, bandOf and your-throw picks; ctk on tickTackles for team 1; fat on the sprint meter. Settings > Game > Sliders: steppers by tens with a filled bar (::after, so the audit reads the number on its own background), Reset when any is off 50; rows given 6 px margin so the touch areas do not overlap at 320. Also: PG.dbg.strictOn and PG.dbg.form had been swallowed by a comment in the dbg export: restored. Settings tab labels 9.5 to 10 px. Checked: fingerprint unchanged with sliders saved off 50; nine seeded games a setting (numbers under the item); H.exh, X.exh, IM skip clean; audit clean at 320 and 390. Not on a real phone.

14:04 2.36. Finish loop item 3. 09: KSLOT (21 action keys, defaults as before), KRES (kept keys), keyOf/keyName, PADB and physOf, CTL (waiting slot), bindKey/bindPad (swap on conflict, defaults dropped), ctlDone; hintOf reads the bindings; pollPad keeps the raw buttons in GP.raw, binds on the Controls screen, and otherwise remaps now[] and RT's value through SET.pad. 08: keydown binds while CTL.kb waits and runs the action keys from KSLOT. 11: showControls (Controller / Keyboard, rows of what a button does and the one on it; Press... while waiting; Back to the usual layout). 12: How to play's key and controller lists show the layout. Checked: rebind J to K swaps with spin; Space refused; ; accepted; a faked pad: A and B swapped on the screen, then in a game the Snap button reads B and B snaps; fingerprint unchanged with a layout saved; H.exh, X.exh, IM skip clean; audit clean at 320 and 390. Not with a real controller.

14:09 2.37. Finish loop item 4. camp.js: Free practice card, pracSetup (side, coverage from ten named shells or Mix, their offense Mix/run/short/deep, spot 25/50/80/95; kept in S.prac), pracStart (startGame mode camp, drill 999, prac {dcall, otype, spot}, line and quit hooks), pracLine, pracDone (a tick a rep, the last twelve rows, Practice again / Change setup / Camp). Engine: G.drill.prac; drillSpot for the first and every rep; pracCalls() in begin() sets their coverage, or re-draws their call up to 40 times for the picked kind; tween() on in practice so players walk back; scoreboard Rep N; pause sheet says reps run with the line, End practice. Checked: offense vs Cover 1 Man from the red zone, six reps each first and ten at the 20 against Cover 1 Man, players walking; defense vs deep passes at midfield, every call a deep one; summary; audit clean at 320 and 390 (camp, setup both sides, a live rep, pause, summary); fingerprint unchanged; H.camp pass 2, H.exh, X.exh, IM skip clean. Not on a real phone.

14:37 2.38. Finish loop item 5. render3d.js: pushOut(f, bodies, dt, diving, speed) with closest() (segment to segment closest points) at the end of poseFor for men within 4 yd of a downed carrier; sideways clearance by the ground distance each overlap needs, summed, or back from the deepest man's pelvis when the pushes cancel; persistent f.pox/f.poz (decay 1.5/s; 3/s ease-off after the tackle; reset on a snap); step capped at 3 + 0.5 x speed yd/s on his feet, uncapped when going down. Tried and dropped: raising a man going down onto the pile (more overlaps), holding his hips at the solved height (no gain). Test hooks PG.r3d.pushOut.dbg / .stat. Checked: stagings over 10 cm 113 -> 5 of 1872 (worst 43 -> 15 cm); besideSweep worst 9.4 cm inside the tackler, nothing under the turf; rendered game 35,260 man-frames, 114 steps over 5 cm, max 14 cm on his feet, no offset pops; fingerprint unchanged; H.exh, X.exh, IM skip clean. Not seen on screen (the pane was hidden), not on a real phone.

14:43 2.39. Finish loop item 6. js/playbook.js (new, after camp in the build and dev.html): S.plays in pg.myplays.v1, register() into D.ROUTES/RNAME (u_<id>_<role>, inside-positive like the book), calls for the sheet ({n, cat short/deep by depth, f, r, mine}); library (PG.drawArt, exported from the engine), editor (canvas, pointer drag, simplify to corners, at most six points, formation switch keeps routes for men still in it, Save/Clear/Delete, name sanitized). 11-menus: Mine tab when PG.playbook.calls() has any (not on the career quarterback's sheet). camp.js: Your plays card. CSS: .pbk, .pbe, .pbc; the play sheet's tabs scroll under 340 px wide. Checked: drawn post and out saved as [[0,10],[8,18]] and [[0,6],[-5,6]]; called from Mine in a game: X at 12.4 runs up 10 and in 8, Z at 40.4 up 6 and out 5; the play ran (caught, +5); audit clean at 320 and 390 (camp, library, editor, new, the sheet on Mine); fingerprint unchanged; H.exh, X.exh, IM skip clean. Not on a real phone (drawing with a finger untested by hand).

14:48 2.40. Finish loop item 7 (the pairing was done 2026-11-13; this round measured it and fixed what was off). poseOnTurf: settle() again after the kneel/stand blend when getting up (58 cm under the turf at 1.2 s before); the carrier's tucked hand kept at 0.07 x scale above the turf and settle() after the carry (15 to 17 cm under from behind). Tried and dropped: pushing the tackler out of the runner at the hit (the wrap came apart). Checked: PG.r3d.tackle over 7 angles x 7 moments: nothing under the turf (was up to 58 cm), hands 5 to 10 cm through the fall (one 19 cm moment at 0.3 s from the side); pile stagings over 10 cm 7 of 1872; ball check, a watched game: only pitch flights and replay cuts (as before); fingerprint unchanged. Not seen on screen, not on a real phone.

14:59 2.41. Finish loop item 8, part 1. New js/versus.js (after online in the build): Play a friend screen (team, quarters, Host / Join), six-character codes, PeerJS link (pocketfb-<code>; the matchmaking host added to the page policy) or a BroadcastChannel stand-in on the test page; hello/hi handshake; the guest's final screen. New engine piece src/game/13z-net.js (must sort before 14, which closes the closure): netHost (coach mode, G.net), netCall from startCall (both sheets, netPicked from showCall's click, netGo begins when both are in), netSnap/netApply delta frames (players as indexes, numbers to 3 places, heavy G fields left out), netGuestTick (the guest keeps men moving between frames, no simulation), the guest's call sheet, netLeaveAsk, lost(). Hooks: act() ignored on the guest; frame() runs netGuestTick or step+netFrame; no cutscenes or replays when G.net. Checked: two tabs, BroadcastChannel: a whole game (50 calls, 28-7, both scoreboards agreed at the half and the final screen came over), the guest's 3D view drawn from the frames mid-play (screenshot); frames average 296 bytes, 6 KB a second of play; the real PeerJS link between two tabs: joined and six plays; leaving from the guest: the host plays on against the computer; audit clean at 320 and 390 on the new screens; fingerprint unchanged; H.exh, X.exh, IM skip clean. Not on two real phones.

15:12 2.42. Finish loop item 8, part 2 (ticked). Engine: inp2/INP and PV; userP for team 1 when G.net2; userOnD(t), canPass(t), manual() by team; UOD/selU for the friend's defender; asGuest/actG/padKind2 in 13z-net; startCharge/endCharge time the throw on the friend's phone (netChargeStart/End) and send the hold; netInput sends the stick 20 a second; G.pad2 and G.bands in every frame; updHud and camUpd run on the friend's phone; isCtl marks their man; field letters for their receivers; host-only toasts, buzzes, hot routes and motion reads kept to team 0; the computer snaps the friend's play after 15 s if they do not. render3d: frameCamera mirrored for the friend's view (flipView). The play label shows each phone its own call. Checked tab to tab with the host frozen between steps: Snap from the friend snapped; a 0.8 s hold threw to their S2 at 0.75 (ideal 0.86, inside the green), caught, first down; their left stick: their defender at -6.6 yd/s; their Dive dove; screenshots of their view at the line (their side nearest, letters, Snap) and in play; fingerprint unchanged; H.exh, X.exh, IM skip, audit A.play clean. Not on two real phones; no sound on the friend's phone yet.

15:23 2.43. Finish loop item 9 (ticked). New js/franchise.js (after season in the build): create (the team's 53 from roster.js with contracts, brought under the cap), apply (starters and team rating before each game), the Office tab (html/bind: cap tiles, depth chart, contracts, release with dead money), offseason (age, review, re-sign, free agency, draft, cuts; once a year even if closed halfway: F.aged). Own dice for every draw. season.js: Front office choice on New season, Office tab in place of Roster, apply before play, the off-season before the next season. Expiring deals come off the books. Checked: a 17-0 season, the off-season through to season 2 (53 men, $33M room), a season-2 game; audit clean at 320 and 390 (Office, Contracts, every off-season page); plain season, fingerprint (fresh page), H.exh, X.exh, IM skip clean. Not on a real phone.

15:29 2.44. Finish loop item 10, part (not ticked). render3d: ARMK 1.14 on the upper arm and forearm profiles (armP), the elbow sphere, both models' sleeve caps, sleeve bands and wristbands; gloves (hand, fingers, thumb) x1.06 on both models. Checked: studio strip before and after (front, three quarters, side, back), a game frame from the playing camera; fingerprint unchanged; H.exh clean; ball check (seed 4242, watched): handoff and pitch floats and replay cuts as before, plus 105 frames of a touchdown celebration with the ball off the receiver's hand (celebrations are drawn at random: for the final pass). The single skinned body is not done: left for the owner.

15:33 2.45. Finish loop item 11 (ticked). #banner span has its own light text color (it took the screen's ink, dark on the career screens' light theme). tools/audit.js: the receiver step is optional, a new career's chapter card is tapped, the menu title (which carries its own dark edge) is skipped like the banner's. Checked: A.menus clean at 390 (61 screens) and 320 (85); X.career 3 games, X.season with playoff ties, H.camp pass/run/tackle, IM skip/mash/flip, X.exh 2, a rendered game with no console errors. The finish loop ends: every item but 10's skinned body is done.

15:37 2.46. The owner: lobs too weak, deep balls missed because you would hold long. idealPow now rises with distance (0.3 + (d - 5) x 0.0145, 0.3 to 0.92): 5 yd a 0.17 s tap, 20 yd 0.43 s, 40 yd 0.91 s, 50 yd 1.13 s. It ran the other way (a bullet short, a third of the ring deep), so a long hold on a deep ball always missed and the right deep ball was the slowest, highest float. Your throw's pace and height now come from how far off the right power the hold was (k = (pw - ideal) / 0.35): right is an ordinary spiral at any distance, short floats it, long drives it flat; the computer's throws are as before. Text: How to play, the pass tip, the camp drill's steps. Checked: fingerprint unchanged; eight seeded games with the test player (it aims for the green): short 49/54, mid 7/8, deep 3/4, deep balls 2.1 s in the air; H.exh, X.exh, H.career, H.camp pass (3 stars), IM skip clean. Not felt by hand.

17:03 2.47. Finish loop item 10 (ticked; the owner at 16:41: 'continue with list'). render3d: BONES (upperArm, foreArm, thigh, pantStripe, shin), skinW weights in a pgSW attribute (HE 0.12 at the elbow, HK 0.15 at the knee, HIPW 0.75 of the thigh top to the pelvis; the joint balls none), skinMat (SKIN_PARS, SKIN_MAIN, SKIN_POS: two-bone blend, then back out to the distance from the joint), skinRel (the other bone's pull in the part's space), instanced rows on a shared-attribute geometry for the lo and hi meshes, uniforms for plain meshes (skinPlain: the studio and tools/stage.js arenas), outline per skinned part, the stripe copies the thigh's rows; PG.r3d.skin test switch. Also the item 11 leftover: from a real touchdown every celebration was run for 3.5 s; only the Spike's bounce leaves the hands, by design; ballcheck counts it as in the air (PG.r3d.spiked). Checked: studio strips and stills off/on in toon and classic; watched-game frames (near model, outlines); 4,500 drawn frames, no console errors; render time the same within noise; fingerprint unchanged. Not on a real phone.

17:13 2.48. The owner: 'during the starting scenes the hands are glitched'. Not the 2.47 skin (the same with it off): the anthem's armIK(-0.43, -0.13, -0.2) asked for a hand further across than a shoulder with only forward and sideways swing can reach, so it lifted the arm level across the pads (SRZ -1.57), the forearm went into the chest and the glove stuck out flat beside it; the face-off's folded arms stood the forearms straight up with open hands by the shoulders. New pose channels SRY/SLY (NPOSE 34): the upper arm turned about its own length, shoulders in Euler order XZY (the same as before at 0). heart, fold and chest set by hand with it; point resets the turn. actPose in the test kit. Checked: studio stills of heart, fold, chest, point, shake, clap, coin, flip, stand, wave, hold; the anthem filmed in a game; fingerprint unchanged (trace 1525020424); 2,700 watched frames, no console errors. tools/regress.js: RG_N = 32 keeps the old pose hashes. Not on a real phone.

17:24 2.49. The owner: when the red count is done, start the play but you still have to kick. 09: kickGoTick (from the kickm frame and your kickoff's pre frame): after SETT with everyone set, G.kGo starts, 'Kick!'. Field goal, extra point, punt: a stand-in ps.air (pend) so the renderer draws the snap and the hold, held at KGO (0.48 / 0.68 s, the renderer's kickHit less 0.12); their front seeks the kicker at a third of speed and the line gives ground; your kick takes over the stand-in's clock (kickGoTake: air.t = t0, T + t0); no kick by KGO + KLATE (1.1 / 1.3 s) and doKick(.., late) blocks it. Kickoff: the kicker jogs from his spot to the ball at 3.2 yd/s; a tap on the way is queued (G.kQ) and kicked when he gets there; nothing within 0.5 s of arriving: kickoffTo(26), short of the landing zone. Off in AUTO, coach mode and head to head. render3d: kickPunt from the stand-in. Rule book: Your kicks. Checked on the test page: punt and field goal left alone (blocked), field goal and punt kicked in the window (good, covered), your kickoff left alone (short, their 40) and tapped on the run-up (kicked as he reached it, returned); fingerprint unchanged; H.exh, IM skip and mash clean. Not felt by hand.

17:43 2.50. Road plan loop items 1 to 4 (the owner: 'continue with road plan'). 1: the fake field goal's holder already kneels (checked). 2: season.js Play / Coach on the next-game card (S.coach), startGame coach. 3: career meRace (QB yards/20 + TD x4; back or receiver yards from scrimmage/15 + TD x6; defender tackles, sacks, takeaways), honors.recapHtml puts it in the race and shows your place under the top three. 4: render3d snowStep: snowAmt 0.3 at the start of the snow to 1.0 three quarters later, in tenths; the turf canvas's cover and uSnow follow it. Checked: a coached season game to the end (week moved on); a career's week 5 recap with your line 32nd; snow at the first and fourth quarter (screenshots); fingerprint unchanged; A.menus clean at 390 (63 screens) and 320 (150).

17:50 2.51. Road plan loop item 5. 13z-net: netSfx/playSfx (snd and vo forwarded in the frames), netToss/netTossAns (the visitors call; T.net in tossResolve, the toss scene's cues and tossDone), netHalf/netHalfShow, audibleG, padKind2 timeout, actG timeout and audible, the call sheet's Time out; 06: cpuTimeout leaves team 1 to the friend; 08: snapG and defpreG pads gain Audible (and Flip). Checked tab to tab (BroadcastChannel): toss called and chosen on the friend's tab, the result note, 13 sounds and booth calls played there, an audible, a timeout, their halftime sheet; fingerprint unchanged; IM skip clean. Not over the real link between two phones.

17:53 2.52. Road plan loop item 6. franchise.js leave() (66 or better signs; weaker teams likelier; F.around with an end season; F.moves), rosFix (into the weakest starter's slot at his position when better), Moves view in Office, notes on release, let go and cut; free agency's three gone per signing and the best ten left at Done signing go round the league. season.js passes fix1; startGame applies it to G.ros[1]. Checked: released stars placed on other teams, one starting against you; a whole off-season to Ready for camp; Moves audit-clean at 320; fingerprint unchanged.

18:07 2.53. Road plan loop item 8 (the owner: the first game ever is a tutorial game, replayable, easy to find, researched). New engine piece src/game/13y-tutorial.js (tutStart, tutTick from step(), tutCard, tutEnd, tutNew, tutFirst); startGame o.tut (own 25, no toss); flagsOn off in it; menu tile (MENU_ICON.tut), the New here card for new players, tutFirst before Career, Season and Exhibition; How to play's Play the tutorial game; PG.tutorial.start; css .tutw/.tutc/.tpic/.tutend; #ov above menu cards. Checked on the test page: each lesson in order, the field goal jump, kick and kickoff, defense, the end screen; the first-game prompt from clean storage; audit clean at 320 and 390; fingerprint unchanged; IM skip clean.

18:17 2.54. Night loop items 1 to 3 (the owner: 'continue with roadmap'). 1: eighteen stale unchecked notes closed with a pointer each. 2: zoomable() (11-menus) from toMenu, startGame and netGuest; html.zm touch-action rules. 3: poseHolder: PELY 0.5, the snap caught with both hands (target the ball until kickSnap + 0.05), then the wrist 0.2 over the ball; bendToReach takes a limit (1.3 for him). Measured: catch 0.49 to 0.14, fingertip 0.24-0.33 to 0.13, kicker's foot 0.07; punt and kickoff fine as they were. Checked: fingerprint unchanged; IM skip clean.

18:24 2.55. Night loop item 4. render3d handDown: wrist at 0.07 of his height (was 0.145): fingertips 0.16 to 0.038 yards over the turf. The catch: held.T 0 for a ball caught out of the air (was a 0.05 s blink from the flight end, 0.3 to 0.6 off the hands for a frame or two). Feet measured fine (gait 2 to 9.5 yd/s). Checked: fingerprint unchanged; IM skip clean; catches in a watched game 0.14 to 0.2 off the hands on every frame.

18:28 2.56. Night loop item 5. render3d giveOf: the ball drawn between the quarterback's hands (moveHandoff's reach kept on while RX.giving) until the back's belly is within 0.35 of them or 0.3 s; then held hands it over in 0.06 s. Measured on seed 4242: four frames up to 1.1 off both men's hands before, at most one frame at 0.47 now. Checked: fingerprint unchanged; IM skip clean.

18:33 2.57. Night loop item 6. render3d: the carrier who is hit gives ground along the hit for the first part of his fall (sin of f.fall over 0.75, 0.33 of his height, PX.hitRoom with the standing-room ease at 12/s). Measured at 0.1 and 0.15 s over five angles: 22.7 cm worst before, 9.7 to 12.8 now; tackler's hands within 10 cm; besideSweep bystanders 2.5 cm (0.4 had put one 25 cm in). Checked: fingerprint unchanged.

18:35 2.58. Night loop item 7. honors.js injuries(): 2 to 4 starters of other teams a week, position, injury, weeks out, seeded by season and week (own dice; nothing in a game changes); an Injuries table at the end of recapHtml. Checked: a career's week 5 recap (four entries), audit clean at 320.

18:36 2.59. Night loop item 8, and the loop's end. showNews: Latest lists NEWS 1 to 5 (was 1 to 10): 2.41 to 1.21 screens at 390x844. Social (2.11, a feed) and the season Roster (1.68, the squad) left as they are. Checked: the page, the roster audit-clean.

- 20:20 2.60, the green a third as wide (the owner's word: more challenging). bandOf times GREEN = 1/3. Measured in a live game: windows of 76 to 133 ms (were 229 to 396); a release at the centre was Perfect and caught twice, a release 0.108 off (inside the old green, outside the new) read Slightly late and fell incomplete three times out of three. The fingerprint is unchanged (1525020424): the band only touches your own ring throws.

- 20:23 2.61, the green half its old size (the owner found a third too hard; his words: bigger but still smaller than before). GREEN = 1/2. Windows for the same five receivers as 2.60: 113 to 201 ms (a third gave 76 to 133, before 2.60 229 to 396). Only your ring throws use the band, so the fingerprint is untouched (checked at 2.60).

- 21:52 2.62, the run game (the owner: make rushing a lot better for the game entirely). Four parts. (1) runnerAI: on a designed run the back looks down nine lanes (0 to 69 degrees each way, 8 yards deep) for the one a defender reaches last, leaning upfield and toward his current lane; after a catch or on a return carrierAI runs as before (it made catch-and-runs too long). (2) Falling forward: a made tackle (not a sack, not a kick return) adds 0.2 + 0.15 per yd/s of his forward speed - 0.09 per yd/s of the tackler's, plus his break rating, up to 1.6 yards, short of the goal line, cut to 30% by a hit stick; ps.fall is added to the spot in finishTackleOrOut and the slide carries him there (rests within 0.08 yd of the spot). (3) lunge: a computer defender in pursuit 1.05 to 1.7 yards from the carrier dives at 1.2 per second (not on kick returns); pursuers used to run level with the runner for twenty yards and never touch him. (4) Plays: HB Draw delay 0.6 to 0.3 with push 1.6 (it was 65% stuffed and 24% 10+), Toss Sweep path [[-5.5,-5],[-8,2]], Stretch [[3,-5],[5.5,-2],[6,3]], Counter push 2.4, Gun Zone 2.4, Zone Read 2.5. Tried and dropped: run blocks turning the man away from the ball, slower block shedding, and pass sets on the draw (each sent runs to 7 to 17 yards a carry). Measured over 80 computer games (the same test on 2.61 in brackets): 4.39 yards a carry (3.83), median 4 (3), stuffed at or behind the line 17% (25), 10+ 9% (11), 20+ 2.4% (2.9); NFL about 4.4, 3, 17%, 11%, 2.5. Passing and scoring within noise (16 games: 72% completions against 74, 39.8 points against 37.6). Play lab, 150 each from the 35: every run between 2.9 (Zone Read) and 8.4 (Stretch); before, 1.3 to 10.3. tools/ballcheck: the ball drawn off the back's hands on runs is old (55 frames on 2.61 with seed 4242, 25 now). Fingerprint changed on purpose: trace 1849406573 (was 1525020424), its sim 4.2 a carry (was 2.4). Exhibitions and a career game run with no errors. Not on a real phone.

- 22:01 2.63, back styles (the owner: let any back still have good games if you keep running; make it work like Madden for rushers). Measured first: in ten played games calling only runs (back unsteered) he had 15 to 34 carries for 61 to 171 yards, half of them 100+, so big games were already there. Added: backStyle in mkRoster gives every roster RB a style fixed by his name and number (no dice): Power back brk +7 jk -5 speed x0.985, Elusive back brk -3 jk +8, Speed back brk -4 jk +3 speed x1.03 (32 teams: 10, 10, 12). Roster backs had no juke rating before, so every one juked as a 75. Hot and cold now move jk and brk too. Your juke multiplies the tackle chance by 0.22 - 0.005 per point of juke over 80 (0.12 to 0.34; 0.22 for all before); the stiff arm by 0.58 - 0.008 per point of break over 80 (0.42 to 0.74). The computer's juke and juke length are centred on 80. The broadcast card names the style in place of RB, and shows when a back passes 100 yards (ps.hundred, from addYds). Measured: 80 computer games 4.65 a carry, median 4, stuffed 16%, 10+ 9%, 20+ 2.6% (NFL about 4.4, 3, 17, 11, 2.5); 140 back-games at 3-minute quarters 11.9 carries and 62 yards, 100+ in 15%, 150+ in 4%, best 198; by rating under 78 4.27 a carry, 78 to 84 4.93, 85+ 6.13; by style elusive 5.56, power 5.23, speed 4.98. Six played run-only games: 151, 114, 121, 148, 178, 48 yards (backs rated 75 to 86). The 100-yard card seen at 390x844. Fingerprint trace 1857842186 (2.62: 1849406573). Exhibitions and a career game ran without errors. Not on a real phone.

- 22:30 2.64, tap a defender (the owner: 'for defensive make sure u can tap a member to use them / control if u want'). 09-kicks-and-controllers: tapDef and defAt. On your defense (pre-snap when the other side has the ball, not a kickoff; live while userOnD), a pointer that comes up within 14 px and 350 ms of where it went down picks the nearest of your standing men whose body (projected from the turf to 1.9 yd up, an ellipse at least 22 px wide) holds the point where it went down; G.sel moves there with a tick and a short buzz. Not in a career (G.lock) or on the friend's phone. Tips, the tutorial's defense card and the How to play line say so. Checked at 390x844 with real taps: before the snap #50 (OLB2) taken, the ring moved under him; during a play #55 (MLB) taken; a drag starting on #50 kept #55. Fingerprint unchanged (1857842186). Not on a real phone.

- 22:35 2.65, the adapting coach (the owner picked items 1 and 2 of the Madden list). 07: readYou() reads your last ten calls (G.called[0], never the play just picked, since cpuDef runs after your pick): run share (RPO half) gives lean -1 to 1 from 0.5 +- 0.3, plus 0.25 when your runs average 5 or more; leanW scales the base calls (run lean: Cover 3, Cover 1 Man, Fire Zone, Zone Blitz, Overload and Man Blitz up to 2.3 times, the two-deep calls down to 0.4; pass lean the other way). key: a concept (conceptOf strips the formation word and Right or Left) called 3 of your last 8. G.book {key, look} and G.bookNote, shown once by toast in setupPlay. 03: ps.keyed when you call the keyed concept: its linebackers rush from the snap on a run; 05: a keyed handoff is read at once (rd 0.08 to 0.3 for 0.24 to 0.62); 04: they break on a keyed throw 30% sooner. Played games against you only (not AUTO, camp, tutorial, head to head; tests through PG.dbg.adaptOn). Measured in played games where you only run, back unsteered, 6 games each: varied runs 4.61 a carry without it, 4.05 with it (best games 173 and 195); Inside Zone every snap 4.09 without, 2.61 with (still 60 to 117 yards a game); the note 'They are keying on Inside Zone' came once a game. A How to play line. Fingerprint unchanged (1857842186). Not on a real phone.

- 22:42 2.66, pass-rush moves (the owner picked item 2 of the Madden list). 08: rushMove(k): while G.sel is engaged (s.eng), before the throw, padKind gives 'rush' (Switch, Spin, Bull, Swim) or 'rushlock' in a career; the keys are the runner's (J swim, K spin, L bull; the controller A bull, B swim, X spin). Win chance: swim 0.08, spin 0.1, bull 0.4, plus 0.012 a point of your rating over the blocker's, an end +0.08 at swim and spin and -0.06 at bull (a tackle the other way), 0.03 to 0.5; 1.1 s between moves (rmcd). Swim or spin won: released, immune 1.2 s, the blocker beaten 1.4 s, a burst toward the ball; lost: 0.6 s (swim) or 1.0 s (spin) more on the block. Bull: d.bull 0.9 s (0.35 lost) makes tickBlocks walk the pair toward the passer at 2.4 times the pace, and a won one takes 0.4 s off his block. Tuned with .t/rushmv.js against the computer's pass plays, an end of 89 against tackles of 82 to 91, a whole game each: swim at every chance, free before the throw on 37% of dropbacks, at the passer on 20%, 12% sacks; nothing pressed: 29%, 0%, 3% (the test does not steer him once free, so pressure is low on both sides). First tries at 0.48/0.4/0.6 gave 54% pressures and 29% sacks: far too many. Checked at 390x844: the pad turns into Switch, Spin, Bull, Swim once he is engaged, and a real tap on Swim fired (won, free). How to play lines and the key list. Fingerprint unchanged (1857842186). Not on a real phone.

- 00:56 2.67 (asked: keep analysing the games, improve positioning or models). A lineup audit (every formation against every call, tools kept locally) found 133 of 456 man-coverage defenders more than 3 yards across from their man at the snap (as far as 14.5), the defense never setting its strength, and the quarterback standing still for 77% of every play after the ball left him. Now: the defense mirrors toward the tight end (else more receivers, else the wide side), a linebacker or safety in man on a slot or split end walks out 2.5 yards inside him (1 yard inside, and a cushion, both let the slot win about 9 snaps in 100 more, so not used), and the quarterback trails the play 8 yards back. Only in played games (`PG.dbg.align` in tests); the trace stays 1857842186. Lab: completions and yards a carry the same within noise; QB idle 2%.

- 01:19 2.68 (asked: improve field goals and kickoffs, as accurate to the NFL as possible, set-up and all). Checked the 2026 rules (team site and a rules-change write-up; not the rulebook itself): 5 receivers on the 35 now (was 6), onside declarable any time by either side (about 9% recovered), out of bounds = their 40; the FG formation rule (max six per side of the snapper, none over him). Done: fgUnit and fgBlock in 03, KO_X cover spots and five on the 35 in 07, out-of-bounds kickoffs (koshort with arg) in 09, the Onside button (pad kind kickO, key G, pad Y) replacing showOnside, onside 0.13 to 0.09, simKick for AUTO kickoffs (50 sim games: start 30.7, median 31, 23% at the 35), FG_RATE to 68 and attempts to 55 (60 desperate), fgRush for the user's and the computer's kicks. Sim FG by distance: 98/94/79/69%. Fake FG gains more against the block look (9.0 v 6.2 yards). Trace now 1112154124 (simKick and the range). Not done: a kick that lands in the landing zone and rolls into the end zone (touchback at the 20; every kick is fielded in the air here), live onside kicks (still a coin of 9%), blocked field goals returned.

- 01:34 2.69 (asked: build the three kick pieces left from 2.68). Bouncers: kickNow sets k.bnc (Math.random, 30% of kicks landing 4+ yards out), a flatter flight, then rollTick (ps.roll and ps.loose) until the returner picks it up; the computer's returner downs it if over half a yard deep; touchback spot 20 through finish('kotb', 20) and a tackle in the end zone after ps.ko.lz. Onside: onsideSpots (the Onside button walks both sides there at the walk-on pace; the computer's late onside in a played game lines up the same way), onsideKick and onsideTick, the same 9% roll, the nearest man of the winning side falls on it past 10 yards; onside(k, got, y). Blocked field goals (not extra points): ps.kick.live, a loose ball through scramble with ps.fum.blk (no carry, no turnover on the sheet, Blocked kick banners, kicker may fall on it), the kicking line stunned half a second: defense recovered 17 of 24. All in played games only; the trace stays 1112154124.

- 02:47 2.70 (asked: fix the floating ball and the blocked extra point, then refactor). Ball: tools/ballcheck (BC, #mE needs PG.SET.tut set) found 42 float frames a game on runs; per handoff (.t/flt.js) a close give had about 14 frames: the quarterback's arms dropped for the first frame (RX.giving was last frame's: givingNow asks before the men are posed), his two hands came apart reaching (the ball now goes to the nearer hand), and the give waited out its 0.3 s when the back ran past (now ends once he is past his closest). Close gives now 0 or 1 frame. Wide gives (the engine gives at up to 4 yards on outside zone, pin pull and sweeps, a quarter of all handoffs) stay a pitch in an arc: making the quarterback step to the back moved run yards wildly (outside zone 6.1 to 2.9, the draw 6.1 to 17) and was reverted. Extra point: blocked about 1 in 125 in played games, then live (ps.fum.pat, finishBlockedPat): only a defensive return scores (two, logged as D2); the kicking side kicks off. Trace unchanged 1112154124.

- 03:04 Refactor after 2.70 (asked: "refactor as much as u can with no regressions"). No change in play: setupPlay (210 lines) in eight named parts (countSnap, kickLook, giveRoutes, placeDefense, assignMan, coverageCalls, whoIsWho, settleIn, and mkRel); finish0 in holdingCall, lateFlags, finishKickoff, finishPunt, broadcastCards, playOfGame, manOfMoment; one unblock() for eight copies of the same loop; the three try endings share tryKickoff and endTry; doKick in fgFlight and puntFlight; tickTackles in tackleOdds, tackleCount, madeTackle, brokenTackle; resolvePass in laneBat, nearestFree, catchOdds, feetIn, madeCatch, pickedOff, missedPass; finishTackleOrOut's finishReturn and finishGain; an unused net helper gone. Proof after every step, against the code before it: the trace 1112154124, all 30 staged scenes (stageHash), a seeded lineup hash with the 2.67 lineup on and off, a seeded run of extra points, a two-point try, a blocked field goal, kickoffs and a punt in a played game (.t/ends.js), the menu walk (RG.ui) from cleared storage on old and new code (only the career screens differ, as they do between two runs of the same code), undef and unused clean, played exhibitions without errors. The longest engine functions left: showSettings, render, act, throwTo, setPad.

- 13:39 2.71 (asked: bug test a lot for mobile and stress test as a player would). Ran the interface audit (tools/audit.js) on the menus and in exhibition, career and camp at 320x568 and 375x812, the impatient player (skip, mash, flip), the chaos player (overtime, onside, fourth downs, time outs) in 7 exhibitions and 5 career games, rotation to landscape and back mid-game, the app hidden mid-play (it pauses, the clock stops), and double taps on every start button: no errors. Found and fixed: (1) the browser's Back or the phone's back gesture in a game left the page and the game with it; a game now puts one step in history (holdBack in startGame, dropBack in toMenu, backGoing for a leave and a new start in one tap) and Back opens the pause sheet; off in AUTO, QUIET and PG_TEST. (2) The tutorial's coach card said to tap a play but its backdrop ate the tap; a tap beside the card is Got it, and on the call cards it calls the card under the finger. (3) The old text tips showed under the tutorial's cards (snap, pass, run, defense, kicks): skipped in the tutorial and not counted as seen. (4) The pass and snap tips were long enough to climb over the receivers at 320 and over the scoreboard in camp: shortened, the audit's camp collision is gone. (5) Menu tiles: Exhibition broke in two at 360 to 400 wide (14px from 760 tall, and with Large text); the title and caption sizes follow the width now, checked 320 to 430 with and without Large text. Trace unchanged 1112154124; the 30 staged scenes and the menu walk equal the 2.70 build at 320x568 (only the career and draft screens, which differ run to run).

- 14:26 2.72 (asked: increase code efficiency). Measured first (tools in .t/: prof.js frame split, sprof.js Chrome self-profiler with a Document-Policy: js-profiling scratch server on dev.html, rb2.js seeded fixed-moment frame bench at a quarter pixel ratio). On this Mac a watched frame's script is about 5.4 ms, 0.35 of it the engine; the 3D frame is mostly three.js's draw (138 calls, 52 of them the four-light shadows) and at full resolution it waits on fill (2.4 ms against 1.0 at a quarter of the pixels), so the drawing resolution and the shadows are where the rest is, and both change the picture: left alone. Changed, all exact: (1) applyPose sets a joint's angles at once (rotation.set): three recomputed the joint's quaternion on every single axis set; checked against the old function copied into a test, 14,832 figure poses over every game state, 0 bits different, and 200,000 random angles. (2) writeFigure updates the figure once and then the toes (bendToes(f, true) and the two toe joints): the ankles were worked out from the root up first and then again with everything; 48 figures, 0 differences. (3) The renderer no longer works out the figures' 2,400 joints again before the draw (scene.matrixWorldAutoUpdate off, its own pass over every other child; PG.r3d.fastWorld(false) puts the old way back for tests): after each frame a full update of every figure changed 0 of 31 million values over 1,202 frames, and 0 over menu, toss, intro, kickoff and play; the pixels of a frozen frame are the same. (4) integrate skips a pair 0.9 or more apart on either line before Math.hypot (most of the 231 pairs a step). Results: the 3D frame's script about 10 to 15% less at the same moments of a seeded game (0.91 to 1.22 ms against 1.02 to 1.40), a simulated run 612 to 557 ms (9%). Trace unchanged 1112154124, ends hash -1169915760 (needs a desktop-size page: at 320 wide its fixed swipes fail on old code too), the 30 staged scenes equal 2.71's, undef and unused clean, the impatient and chaos players clean.

- 02:19 2.91 (asked: bug test the full game and stress test, it had been a while; 20 commits from other sessions since 2.72, now 2.90). Ran: build reproduces the committed files, undef, dupes, playcheck; the trace (unchanged 1112154124); 40 simulated games; exhibitions, careers at every position, three whole career seasons (awards night, the all-star invite, contracts); all three camp drills; the audit (tools/audit.js) on the menus, exhibition, camp, career and season at 320x568 (157 screens); the impatient player (skip, mash, flip, a career), the chaos player (14 games, 13 overtimes, timeouts, challenges, fourth downs, two-point tries); whole games with only a controller, only the keyboard and only a mouse (tools/inputs.js); and a read-only review of the 20 commits. Found and fixed: (1) since 2.80 a keyboard or controller had no way to kick a field goal, extra point or kickoff (the Kick button and Space/A were taken away with the touch button): every field goal was blocked and every kickoff went short to their 40. meterKick() (IN.mode kb or pad) brings back the timing meter for those devices only; a touch screen stays swipe only. (2) a false start or delay of game at your own 1 could not move the ball but still added a yard to go each time (a keyboard game reached 4th and 103): flag(), delayOfGame() and the kneel add what the ball really moved, and at the 1 the flag reads half the distance. (3) Repeat last game situation titled a field goal with decimals (47.38-yard): rounded. (4) Training camp's Field goals button touched Free practice (audit overlap): 10 px above. Test tools: the audit had seen only the fresh save's tutorial prompt (boot with PG.SET.tut = 1 and #tfn); the season test now skips awards night, the all-star invite and opens Home; the chaos player skips the empty Favorites tab; the input players wait out the red count. Not changed, for the owner: since 2.81 the rookie name pool is larger, and rosters are rebuilt from their seed each time, so careers and seasons past year 1 saw their rookies renamed once on updating (saved teammates keep the old names); going back would rename them a second time. Not on a real phone.

- 02:24 2.92 (loop 2026-12-06, 1 of 5): Exhibition's Kick off sat 1.6 phone screens down at 390x844, under both team lists and the settings; .go.dock keeps it sticky at the foot of the scrolling .menu with a backing below and a fade above. Audit at 320x568 top, middle and bottom clean; the controller ring reaches all 36 buttons (I.reach).

- 02:26 2.93 (loop 2026-12-06, 2 of 5): render() returns while G.paused once the picture is drawn (heldPic, in 01 beside resize, which clears it because a new size clears the canvases); covers the pause sheet (80% veil over the field) and the tutorial's coach cards. Counted R3.render calls: one on pausing, one after a resize while paused, drawing again on Resume. Trace unchanged 1112154124; the skip player clean. Not measured on a phone's battery.

- 02:27 2.94 (loop 2026-12-06, 3 of 5): measured every setup screen's start button at 390x844: the three drills fit (0.56 of a screen), Free practice ended at 1.04 screens, and the season and career setups are longer still at 320x568. .go.dock on #go (practice), #sgo and #cgo. At 320x568 all four sit at 542 px at the top, middle and bottom of each screen (A_HOOK during A.menus); audit clean.

- 02:30 2.95 (loop 2026-12-06, 4 of 5): at 320x568 the results sheet's only way out sat at 794 px in a 374 px scroll area (exhibition) and the career result's Continue at 577 to 621 in a 568 screen. .go.dock on #again, the career's three #rc (results, practice done, All-Star) and the season's #rc, with .sheet .go.dock backed in the sheet's own color. Measured after: 508 to 552 on both, at every scroll position. The audit's one note (a scoring tab covered by the field) was that tab scrolled up out of the sheet, not a real cover.

- 02:32 2.96 (loop 2026-12-06, 5 of 5): five showHub('season') calls from before Career Home existed (after awards night, declining or finishing the All-Star Game, quitting it, Back from the contract offers) now showHub('home'): the standings tab left the player looking for the offers. Played a career season to its end: scene, awards, invite declined, then Home with See the offers; Back from the offers returns to Home. No errors.

- 02:35 2.97 (loop 2026-12-06, 6): on menus (G.state 'menu', field not covered by a solid screen) render() draws every other frame and hands the left-out frame's time on (menuDt), so frameCamera0's sixteen-second shots keep their pace; play, intro, scenes and replays draw every frame as before. Counted: R3.render calls halved on the home screen and the time passed equals the frames' time. Trace unchanged (render is not in it). Not looked at on a phone at 60 Hz or 120 Hz.

- 02:38 2.98 (loop 2026-12-06, 7): measured every menu page's length at 390x844; the longest was Career so far (2.38 to 2.6 screens), opened by Retire, with no way back but Keep playing at 1780 px. Added ‹ Back (same as Keep playing) and a second tap on Erase (its first says Sure? Tap again to erase it, as the save list's Delete does); one tap had deleted the save. harness.js and audit.js tap Erase twice. Checked: Back keeps the career, one tap on Erase keeps it, the menu walk (which erases) clean.

- 02:42 2.99 (loop 2026-12-06, 8): at 320x568 the career hub's six icon tabs had equal widths (flex 1 1 0) and Upgrade's label filled its 51 px tab, 3.5 px from Season's. Under 381 px wide they now start from their labels (flex 1 1 auto): every label 10 px apart; the shortest tabs are 38 px wide (60 px tall to touch), down from 44 (a 40 px floor put Upgrade and Season back to 5 px apart, so not used; the audit's target note is the same either way). age&nbsp; and Season&nbsp; keep the numbers with their words on the player card and Career so far. Menu walk clean but for that note.

- 02:45 3.00 (loop 2026-12-06, 9): the audit at 667x375 (a phone sideways): menus clean; on the call sheet the tabs' touch areas (7 px below) met the formation chips' (8 px above) by 3 px, because the landscape rule cuts .sheet .tabs to a 6 px margin. .sheet .tabs+.fms gets margin-top -2px (was -5) in that rule only. Exhibition and career audits at 667x375 clean after. Also checked with nothing to change: two 2D-graphics games clean, every control has an accessible name over the menu walk and a game, Reduce Motion already honored (no shake, no fireworks, calmer CSS), first visit about 650 KB compressed.

- 02:48 3.01 (loop 2026-12-06, 10): the tutorial's kick and ko cards only taught the swipe, which a keyboard or controller cannot make (they have the meter since 2.91). Both cards get key ['kick', 'main'] and keyT, so tutCard adds 'Or stop the marker in the green with Space' (the A glyph on a controller); on touch hintOf is empty and the line is not shown. Ran the tutorial with the keyboard: both cards carry the line, no errors.

- 02:53 3.02 (loop 2026-12-06, 11): toMenu cleared the banner, toast, meter and replay badge but not #ov or the tutorial's #tutc. Reachable: a head-to-head guest with Leave the game? open when the host's game ends (netOver calls toMenu, and the dialog sat over the result). The coach card cannot be reached now (openPause refuses while a card holds G.paused) but goes too. Checked: pause then toMenu leaves the menu clear; Leave game works; the new player's tutorial prompt still opens from Exhibition on cleared storage and Play the tutorial starts it; trace unchanged.

- 02:58 3.03 (loop 2026-12-06, 12): a first visit fetches about 650 KB compressed before the game draws anything; until then #app was an empty dark box. CSS only (no script in the page, docs/SECURITY.md): #app:empty::before the name on two lines, ::after a 72 px bar in the accent color that pulses (still under Reduce Motion). Gone as soon as the game puts anything in #app. Looked at in a CSS-only copy of the page at 320x568. Also checked with nothing to change: the watch player (two exhibitions and a career game through every scene and replay) clean; JS memory 62 to 78 MB over eight games with no climb; the 3D scene's 1977 objects, 236 shapes and 111 textures the same after three games.

- 03:01 3.04 (loop 2026-12-06, 13): quickPlay's kneel took the ball a yard back and clamped it at the 1, so kneeling at your own 1 never gave up a safety. Now, from the 1, it is scored as any carrier downed in his end zone (the same as finishTackleOrOut's safety branch): +2 to the defense, logScore SAF 'Kneel-down in the end zone', setBall at 65 or 35, pendKO to the defense, freeK, three seconds off and the clock stopped. Staged for the user's team: from the 1 a safety (7-3 to 7-5) and the free kick lines up; from the 2 a kneel to the 1, 40 seconds off. The computer kneels only ahead late, so a safety there is its own choice, as pro teams take intentional safeties. Trace unchanged.

- 03:02 3.05 (loop 2026-12-06, 14): the call sheet's Field Goal card said only '3 points'; the distance first showed on the kick meter after lining up. Its caption is now the kick's length (line to goal plus 17, the meter's formula) and the points: '47 yards · 3 points' from their 30, on the Coach and Special tabs alike; not on an extra point. Audit at 320x568 clean (no cut text).

- 03:06 3.06 (loop 2026-12-06, 15): a 16-letter one-word name (the name field allows 16) pushed the career card's rating 86 px off at 320x568 (the name column was a plain 1fr, which cannot shrink below its longest word), and Christopherson broke mid-word there and on the home tile. .pc columns are minmax(0,1fr); the name gets --n (its longest word's length, longWord in career.js) and its size is min(the old size, max(12px, the box over --n letters at .82 em each; .88 on the home tile)) in container units (.pc's name block and .hcard are inline-size containers; without container units the old size stands). At 320x568: Christopherson 12.6 px on the card and 13.3 on the tile, whole; Vanderbeekhuizen 12 px, whole; Miller and Montgomery-Okafor unchanged; only sixteen W's still break, at 12 px. Menu walk at 390x844 clean; the home tile keeps its 354x228.

- 03:15 3.07 (loop 2026-12-06, 16): a defensive foul on the last play ended the half anyway (a Hail Mary with pass interference in the end zone: halftime). Now G.untimed is set when the defense's foul is accepted during the down (flagAfter for the defense or offsetting fouls, defHold, the free play taken, lateFoul's roughing the passer and facemask, not the late hit out of bounds after the whistle), cleared at every setupPlay, and advance() gives one more play at 0:00 with an Untimed down banner. Fouls are called in played games only, so simulations and the trace are untouched (unchanged 1112154124). Staged: flag and 0:00 at the half gave the call sheet, the down was played (Loss of 2), then halftime; without the flag, halftime at once. Six chaos games and an impatient one clean after. A Rule book line under Flags. (One TypeError in mkP during testing came from my forcing the state to dead in the middle of the halftime scene; leaving mid-scene through Pause, or straight into a new game, did not reproduce it.)

- 03:24 3.08 (loop 2026-12-06, 17): flag() and delayOfGame() set G.runoff = 0, which stops the game clock until the snap: a false start late in a half with no timeouts saved time for 5 yards. In the NFL the offense's foul before the snap leaves a running clock running (it restarts once the ball is set); the defense's (offside) stops it. flag() keeps G.runoff when the foul is the offense's and the clock was running; delayOfGame keeps it. The ten-second runoff in the last minute is not modelled (scaled to these quarters it is under two seconds). Measured over six bot-played games: offensive fouls on a running clock kept it running on the next call sheet, on a stopped clock left it stopped; the defense's offside stopped it. Trace unchanged (the clock between plays runs in played games only). Rule book line updated.

- 03:28 3.09 (loop 2026-12-06, 18): the News tab groups stories by their week label; game stories carry LG.short (Wk 1) and the chapter stories (camp battle won, the rookie's thanks) wrote Week ${C.log.length}, so Week 1 and Wk 1 sat as two groups. Chapter stories take the last game's own label (lastWk, from C.log), and the grouping reads an old Week N as Wk N, so saves made before this merge too. Checked on a save with both: one Wk 1 group of 8; two career games after, no errors.

- 03:33 3.10 (loop 2026-12-06, 19): the audit on the Online screen at 320x568 (read only: nothing posted, nobody signed in): (1) your own message (.msg.me, a bubble in the accent color) had its name and time in the default white, 1.03 to 1 on the white accent; they take --acc-ink as the words do. (2) Play a friend (.mode.vsb) put its title in the arrow's column because .mode b sets grid-column 2; the title and its line are column 1 now. Audit on the screen clean after; looked at by eye.

- 03:34 3.11 (loop 2026-12-06, 20): the Upgrade tab's .axp row wraps on a narrow phone, and its .opt (the label and the switch) kept its content's width, so the switch sat just after the words in the middle of the line. .axp .opt fills its line: at 320x568 the switch ends at the row's right edge (302 of 302) on its own line; at 390x844 it shares the line with Auto spend and still ends at the edge (372 of 372). Audit clean.

- 03:48 3.12 (loop 2026-12-06, 21): staged the free play's Accept / Decline sheet at 320x568 (dev.html, Math.random answering 0.01 except under rnd, so the defense jumps at the snap and nothing else is forced): it fits and the audit is clean, but the play's banner rounded the gain (+15 yards) while Decline floored it (keep +14, 3rd & 1). Decline rounds too: three staged sheets read +14 / keep +14, +13 / keep +13. Trace unchanged.

- 04:18 3.13 (loop 2026-12-06, 22): HOW_PAD against GMAP: A also kicks (since 2.91), defense has LB wrap and RB cut, the running buttons are the pass-rush moves too (A bull, B swim, X spin), and watching a drive A is fast forward and B skip drive; none of it was on the page. Rows updated, a Watching a drive row added; at 320x568 the page audits clean. With it, begin() returns when the game is gone (G.ros), the one TypeError seen tonight, which only a test forcing the state mid-scene produced. Trace unchanged, an exhibition clean.

- 04:21 3.14 (loop 2026-12-06, 23): at 320x568 the season hub's five tabs (.tabs.five) had Standings 3 px from Schedule, and the career Stats sub-tabs (.seg.five) Records 4 px from Trophies: equal widths left long labels no room. The narrow-phone rule from 2.99 (flex 1 1 auto under 381 px) now covers .tabs.five and .seg.five: every gap 10 and 8 px. Menu walk clean at severity 2. Larger phones unchanged (the rule is under 381 px).

- 04:26 3.15 (loop 2026-12-06, 24): measured every tab and segment row the menu walk reaches at 320x568 for neighbouring labels under 6 px apart: only the Social feed's four buttons were left (Mentions 5 px from Messages). Sizing them from their labels did not help (On the record took its full width before wrapping), and a 56 px floor let Mentions overlap; the fix is .seg.stab at .02em letter spacing under 381 px: Mentions 9 px from Messages, all four 67 px wide again; News and Stats unchanged. Menu walk clean.

- 04:29 3.16 (loop 2026-12-06, 25): the home career tile's line broke as season / 1 at 390x844 (and week / 1 on the Season tile); nbNum puts a no-break space between season, week or year and its number on both. Read back line by line: 320x568 'Highlanders, season 1, / week 2'; 390x844 'Highlanders, / season 1, week 2' and '0-0 · Year 1 · / Week 1'. Home audit clean, trace unchanged.

- 04:48 3.17 (loop 2026-12-06, 26): a scan over every screen the audit reaches (menus at 320x568 and 390x844, an exhibition and a career game) for a number split from its word, both ways (season / 1, 50 / points): at 320x568 six, on Milestones (50 points, 50 games, 100 games), Training camp's drill bests (140 yards, 34 yards) and the career trophies (1,000 yards). PG.nb (data.js) puts a no-break space between a number and the unit after it; used on those three. The scan finds none after, at both sizes, in menus and games.

- 04:55 3.18 (loop 2026-12-06, 27): recover(null) gave a loose ball out of bounds back to the fumbling side at the spot, which setBall clamps to the 1: a fumble out through the end zone the offense attacks kept the ball at the 1. In the pro game it is a touchback. recover marks ps.fum.tb (not on a kick or a blocked kick, only the offense's own fumble, out beyond its goal line); finishTackleOrOut turns it into a touchback, the defense's ball at its own 20, a turnover. Staged at the 5: out of the end zone, Touchback, defense at its 20, a turnover on the sheet (twice); out at the 3, the offense keeps it; out of its own end zone, a safety, as before. Trace unchanged (no such fumble in it); two chaos games clean. Rule book line.

- 04:58 3.19 (loop 2026-12-06, 28): the Hall of Fame with nobody in it read 'Retire a career to put it to the vote' and under it 'A career you retire from its Retire screen is put to the vote here'; the note is now Nobody yet. Audit on the screen clean. Also checked with nothing to change: the menus' contrast with the red, violet, blue, magenta and orange accents (no findings); Escape and P pause and resume.

- 05:19 3.20 (loop 2026-12-06, 29): an interception or scooped fumble returned and downed in the defender's own end zone was always a touchback at the 20, wherever he got the ball. ps.gotY now keeps where the defense gained it (pickedOff, scoop) and defDowned applies the pro rule: got it in the end zone, a touchback; in the field within his 5, back to that spot; farther out, a safety (defSafety: 2 points, the free kick from his 20). Staged by handing a defender the ball out of bounds in his end zone: caught at 100.5, touchback at his 20; at his 3, the ball at his 3; at his 10, Safety and 2-0 with his side kicking. Trace unchanged; three chaos games and ten simulations clean. Rule book line.

- 05:21 3.21 (loop 2026-12-06, 30): callPlan's run-out-the-clock kneel took no account of the spot; since 3.04 a kneel from your own 1 is a safety, so a computer side up by one or two at its 1 would kneel the lead away. It kneels there now only with more than two points in hand. Staged, computer ball at its own 1 in the last 30 seconds: up 1, it ran a play; up 5, it knelt and took the safety (15-12, still ahead); up 1 at its 30, it knelt. Trace unchanged.

- 07:19 3.22 (loop 2026-12-06, 31): grounding() put the ball at the farther of the spot of the throw and ten yards back, then clamped it at the 1: a quarterback who threw it away from his own end zone kept the ball at the 1 with loss of down. In the NFL that is a safety, and a distance penalty stops at half the way to the goal. Now: thrown from the end zone, a safety (2 points, the free kick from his 20); otherwise the farther of the spot and ten yards, the ten capped at half the distance. Staged with the throw-away forced as grounding: from the 3 (passer at -5.5) Safety, 0-2; from the 15 the spot, 6.5; from the 40, ten yards to the 30. Grounding is called in played games only: trace unchanged; two chaos games clean. Rule book line.

- 08:17 3.23 (loop 2026-12-06, 32): since 3.04 a kneel from your own 1 is a safety, but the call sheet's QB Kneel card still read Burn 40 seconds there. At your own 1 it reads From your own 1: a safety; anywhere else as before. Checked on the Special tab at 320x568 from the 1 and the 2; audit clean; trace unchanged.

- 10:07 3.24 (asked: "if it's in the nfl you include it and do it", so the NFL rules left out tonight go in): tenSecond(off) in 06: in the last minute of the second or fourth quarter or overtime, a foul by the offense that stops the clock (flag() on a running clock, delayOfGame on a running clock, grounding) takes ten seconds off; an offense with a timeout spends it instead and the clock stops; a defense that is behind declines; out of time, the period ends. Staged by forcing a false start at the snap with 40 seconds left: trailing without timeouts 40 to 29.7 and running; with one, the timeout spent and the clock stopped; leading, nothing; at 1:30, nothing; at 0:06, the clock to 0. Trace unchanged; three chaos games clean. Rule book line.

- 10:10 3.25 (asked: NFL rules in): finishReturn gave a touchback whenever the returner was downed in his own end zone, wherever he got the ball (a kickoff caught at the 12 and taken back into the end zone came out to the 35). ps.gotY now records where the returner gained it (a kickoff caught in the air, a bouncing kickoff picked up, a punt caught), and finishReturn applies the momentum rule as 3.20 does for the defense: got it in the end zone, the touchback as before; in the field within his 5, back to that spot; farther out, a safety (defSafety). Staged on a kickoff (the real catch spots were recorded: 0.9, 8.8, 1.2): got it at -1, touchback at the 35; at the 3, the ball at the 3; at the 12, Safety, 0-2. Trace unchanged; three chaos games, a watched game and two career games clean. The rule book's Momentum line covers kicks.

- 15:51 3.26: no try after a game-ending touchdown (overtime, or the last play of regulation when the try cannot change the result). Staged: OT second possession 0-3 → TD 6-3 final; OT first possession → 7-0 and play on; last play down 3 → 6-3; last play down 7 → try played. Trace unchanged. Rule book line added; How to play's onside line now says before any kickoff (2026 rule).

- 15:53 3.27: forward fumble out of bounds back to the spot of the fumble; fourth-down and two-minute fumble rule (only the fumbler may advance). Measured with fumbles forced 40x over 300 plays: early in a half 4 brought back (2 on fourth down, turned over on downs), 5 team-mate recoveries ahead kept; after the warning 3 brought back, none ahead kept. Trace unchanged.

- 15:55 3.28: horse-collar tackle (tackles from behind, about 1 in 100) and hip-drop tackle (1 in 2,000 tackles), 15 yards and a first down through lateFoul; watched games only, so simulations and the trace are unchanged. Forced through a stubbed roll in two scripted exhibitions: both called and walked off, half the distance near the goal. The referee has no recorded clip for their names: he gives the yards and the first down.

- 16:03 3.29: offensive pass interference (3 in 10 interference calls on a contested incompletion), illegal contact (alongside defensive holding at the throw), too many men on the field (pre-snap, defense), running into the kicker (5 yards, declined unless it gives a first down or a re-try at a missed field goal). All watched games only; trace unchanged; a chaos exhibition to overtime clean. Each forced with a stubbed roll and seen walked off. Fixed: flag() and delay of game read 5.000000000000007 yards aloud as five point seven; the yards are now said whole.

- 16:08 3.30: injury runoff after the two-minute warning (offense hurt, clock running, no timeouts; declined when the defense trails). Forced injuries in a staged fourth quarter: trailing offense 96→73 (13 + 10), tied 66.7→48.7 (8 + 10), leading offense 15.6→2.6 (runoff only); defensive injuries unchanged. Trace unchanged.

- 16:20 3.31: fair catch kick (G.fck; laid out as a field goal seven yards on so every distance sum holds; defense in a row 11 yards off, no rush or block; untimed down at 0:00 — your choice sheet, or the computer in range when three points help; a miss is a touchback at the 20). Kicks now run the clock: 1.3 s for snap and hold plus the flight. Card caption no longer uses the previous play's direction. Checked: computer FCK from 55 good x3; 30 punts at 0:01 from the 4 → 8 fair caught near midfield and kicked untimed (6 good), the rest ended the half; your sheet → kick good 3-0 then halftime; Go to halftime ends it; regular FG at 0:30 now leaves 26.7. Trace unchanged; chaos, impatient, scripted, sim and career runs clean.

- 16:21 The owner asked for anything else the NFL has that the game lacked (2026-12-06 afternoon). Checked against the 2026 rule changes (onside kick at any score: already in; kickoff alignment of five on the 35: already in; third challenge after one win: already in). Built 3.26–3.31: no try after a game-ending touchdown, the fumble rules, horse-collar and hip-drop, offensive pass interference, illegal contact, too many men, running into the kicker, the injury runoff, kicks running the clock and the fair catch kick. Still not in, on purpose or for later: laterals and backward passes (a feature of its own), taunting and other dead-ball fouls with no play, offensive holding in the end zone as a safety (holds are not placed), a returner's fair catch on a kickoff, the new flags have no recorded referee clip for their names (the referee gives the yards only).

- 17:49 3.32: recorded about 190 new clips with the local open speech model (tools/voice.py): 20 referee calls, yards 11 to 15, stadium announcer lines for every team, booth and analyst lines for the 3.26 to 3.31 rules. Pre-snap defensive fouls renamed encroachment and neutral zone infraction. Checked: every clip key in the source exists in js/vo.js, all 191 new clips decode at the right length, fingerprint unchanged, chaos and impatient runs clean.

- 19:45 3.33: recorded 381 more takes with the local open speech model (tools/voice.py), added to 147 existing calls so frequent calls repeat less: play-by-play, analyst, stadium announcer third downs, players on the field. No code change. Checked: every call's take count matches js/vo.js, all 381 new clips decode at their listed length (723 s), fingerprint unchanged.

- 21:57 3.34: NFL coin toss. Visiting captain calls (you only when your side is the visitors); winner picks receive, kick, goal or defer (no defer in overtime), the other side the remaining option; second half to the side with the option (G.recv2), its opponent picks the goal; overtime toss scene with the same flow (G.otToss), third OT period to the loser of the OT toss. G.endsP holds the ends per pair of periods; windOf and render3d follow it, so the wind now changes sides each quarter. Toss questions generalized (tossAsk with n buttons, netToss with options for head to head). 96 referee clips recorded (ref.kick, ref.gn, ref.gs). Checked: fingerprint unchanged, every toss path driven in the browser (away and home, receive, defer, kick, goal, halftime, overtime), chaos and impatient runs clean, 320 wide sheet fits.

- 22:03 3.35: brighter look at the owner's ask. Toon shade bands 95/175/255 to 125/195/255; TIMES hemi, sun, fill, field tint and crowd up for night, dusk and day; turf shader and the players' materials (SH.rim) saturate by 1.14 and 1.15 themselves, so the color holds when a slow phone drops the finishing pass. robots, googlebot and bingbot meta tags now noindex, nofollow, noarchive, nosnippet, noimageindex on index.html and dev.html; docs/SECURITY.md says what still points at the site from github.com. Checked: before and after pictures in four lights at 390 wide, with and without the finishing pass; no console errors; fingerprint unchanged.

- 22:18 3.36: Pocket Basketball look at the owner's ask (full: big head and face). Head joint scaled 1.45 (HEADK) and raised 0.07; new face (FACE profile, faceZ) with parts eyes (whites, glints) and pupils (pupils, brows, smile), colors FACE_C; eye bar of the mask lowered to -0.052 so the eyes show; skull is the round pocket head with ears; arms, thighs and calves lose the drawn muscles (smooth lofts); cleats wider and fuller; gloves 1.16; SKIN and career SKINS are basketball's six; visor optional (gearOf, studio). Animations and joints untouched. Checked: portraits in four kits and four skin tones, face close-ups, coin toss, podium and Hall of Fame scenes, line play close up; fingerprint unchanged; chaos and impatient runs clean.

- 22:27 3.37: the owner found the helmets big and asked for more detail. HEADK 1.45 to 1.28 (HEAD_UP 0.045). New optional head parts beard, goatee, locs (hair color 'hairc'), cage (linemen, mask color) and pin (pinstripes, every player, white or dark by helmet). autoGear and autoColors give a player without a career look his own beard, locs, eye black, visor, towel, sleeves, glove and hair colors from a hash of his name, number, role and team, so he looks the same every game. Checked: portraits, the toss scene, faces of twelve defenders across three games, locs from behind; fingerprint unchanged; chaos and impatient runs clean.

- 04:01 3.38 (visual loop 1): helmet marks. The plain side disc is now optional and off; a curved patch on the shell (emblemPatch) carries a canvas mark per team and kit (emblemMaterial), one draw per figure, hidden with the shoulder numbers at distance. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:06 3.39 (visual loop 2): player shadows. One InstancedMesh of soft discs (makeShadows, writeShadow at the end of writeFigure): feet to head, stretched away from the sun by sunLen (0 at night, under a roof or in bad weather), fading with height. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:07 3.40 (visual loop 3): the ball's shadow (placeBallShadow after frameBallAndMarkers), shown when the ball is in the air, loose or on the ground, hidden while carried. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:13 3.41 (visual loop 4): turf bits (makeBits, turfHit when a figure's fall passes 0.55, updateBits each frame): 240 points in one draw, their own random numbers. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:18 3.42 (visual loop 5): breath (makePuffs, breathe from writeShadow, updatePuffs): 220 soft points with their own age, size and fade in a small shader, on only in snow without a roof. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after five written in the loop's section.

- 04:23 3.43 (visual loop 6): footprints (makePrints, stepPrints from writeShadow for the 22 on the field when a heel comes down, updatePrints clears them for a new game): 1,200 instanced prints, opacity with snowAmt. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:26 3.44 (visual loop 7): rain splashes (makeSplash, updateSplash: 260 rings in a small shader, laid out along the camera's way, more near it) and water off a planted foot (spray, from stepPrints in the rain). Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:29 3.45 (visual loop 8): tower beams: four open cones (towerBeams) with a soft-edged additive shader, uAmt 0.16 at night and 0.08 at dusk in rain or snow, else hidden. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:31 3.46 (visual loop 9): numberMaterial strokes the digits in the number color times 0.18 (linear) instead of a half-clear grey. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:37 3.47 (visual loop 10): touchdown fire (makeFire, updateFire after celebT): four cannons of nine additive sprites at the end line where the score was made, two bursts in the first 2.6 s, home scores only, not in cutscenes. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after ten written.

- 04:42 3.48 (visual loop 11): the replay stinger (#wipe in 01-setup, stinger() in 06 at startReplay, the play of the game, the reverse angle and endReplay; CSS in game.css). Not in AUTO, QUIET or PG_TEST; off with Reduce Motion. The class is 'sweep' (.go was already a button). Audit clean at 390x844 but for the flag chip's contrast, which was already there. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:45 3.49 (visual loop 12): #dn.flag background #e8553a to #c8402a (white on it 3.6 to 1, now 5.0), found by the audit on 3.48. A.play('exh') audit clean at 390x844 and 320x568.

- 04:48 3.50 (visual loop 13): crowd shader uCold (1 in snow without a roof): clothes dulled and darkened, plain ones dark parkas, hats on about 95% (a fifth of them white), an even dusting on empty seats (a line per row made moiré far off, so it is even). Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:50 3.51 (visual loop 14): soaked() in framePosePlayers when the play is set, in rain without a roof: WET_PART colors times 1 minus 0.16 to 0.34 (linear) with the game clock. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:51 3.52 (visual loop 15): the board's bottom line reads Instant replay while G.state is replay (the board key already carries msg). Trace unchanged, X.exh and IM.exh('mash') clean. Summary after fifteen written.

- 04:54 3.53 (visual loop 16): bench figure 0 of each side is the head coach (f.coach: HOOD colors, BARE_HIDE with CAP_ON, BUILD.qb, at x -2.3 / FW+2.3); poseBench walks him to the ball's y clamped to 30..70, arms folded, never kneeling. Reserves get BENCH_GEAR (pinstripes) and their pin color. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:56 3.54 (visual loop 17): officials dressed BARE_HIDE with CAP_ON (skull, hair, brim) instead of REF_HIDE's helmet; the referee (slot 0) and a cutscene's referee in a white cap. Trace unchanged, X.exh and IM.exh('mash') clean.

- 04:59 3.55 (visual loop 18): f.sit for reserves who neither pace nor kneel, whose place is within 4 yards of a bench's middle (36, 50, 64), about three in four of them: moved onto the seat (x -7.4 / FW+7.4) facing the field, seated pose in poseBench. Three or four a game. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:01 3.56 (visual loop 19): writeFigure's mark flag (ppu x 0.13 x HEADK over 7 px) for f.emb instead of the shoulder numbers' flag: 15 of 50 drawn at the snap from the game camera, 189 draws in all. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:04 3.57 (visual loop 20): makeBlimp / updateBlimp: a hull, band, four fins, gondola and two name boards, 150 yards out at about 74 high, nose along its path; shown outdoors by day and at dusk in clear weather. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after twenty written.

- 05:06 3.58 (visual loop 21): autoColors picks the shoe from the player's hash (45% kit black, 40% white, 15% trim or pants color); a career look is left alone. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:15 3.59 (visual loop 22): PG.r3d.helmetIcon(t) draws a side-view helmet (away colors, stripe, facemask, emblemCanvas mark) once per team as a PNG data URL; tmBtn shows it (i.hi) with the color bar kept as the fallback; CSS narrows it at 384 px and under. Audits: exhibition grid clean at 320, 375 and 390; A.menus clean at 390, at 320 only the known five- and six-tab rows. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:18 3.60 (visual loop 23): #lg0 / #lg1 in the bug's sides, set by bugLogos(o) when a game starts (and in a friend's game) from PG.r3d.helmetIcon; hidden under 360 wide. HUD audit clean at 390x844, 360x740 and 667x375. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:21 3.61 (visual loop 24): finTop's sides use PG.r3d.helmetIcon (i.hm and an .hab label) with the disc kept as the fallback; letters now through esc. Audit of the final sheet clean at 390x844 and 320x568. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:24 3.62 (visual loop 25): pauseTop's sides use helmetIcon like finTop. Audit of the pause sheet clean at 320x568. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after twenty-five written.

- 05:27 3.63 (visual loop 26): season.js mark(t) and career.js's matchup side use helmetIcon with the letter disc as the fallback. A.menus at 320x568: only the known five- and six-tab rows. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:30 3.64 (visual loop 27): a moon sprite kept at MOON_DIR (about 16 degrees up, a little to the side, toward -z) from the camera, shown at night in clear weather without a roof. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:33 3.65 (visual loop 28): faceMask(n, round, kick) builds the two-bar kmask (optional part); a man with bk K or P hides mask (KICK_HIDE, KLOOK_HIDE) and gets kmask from gearOf. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:35 3.66 (visual loop 29): locs capsules 0.085 to 0.105 long (were 0.15 to 0.18), tilted back 0.55 and set 0.025 further back, so they lie over the pads. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:37 3.67 (visual loop 30): helmetCanvas(src, home) keeps each drawing (helmetIcon now makes its URL from it); paintBoard draws the home-colored helmet at the left of each team block and moves the letters right. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after thirty written.

- 05:39 3.68 (visual loop 31): paintField draws emblemCanvas(home, disc colors, 512) in the midfield disc instead of the letters; emblemCanvas takes a size. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:44 3.69 (visual loop 32): later() in 10-sound-booth-broadcast keeps the game (g0) and does nothing if another has started, fallback included; the three player cards and two delayed notes now go through later(). Seen as Figueroa's touchdown card over a new game's opening. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:47 3.70 (visual loop 33): banner() adds helmetIcon of G.celeb's team to a touchdown's word and the td class (team-color hairlines, --tc). Audit clean over the banner at 390x844. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:49 3.71 (visual loop 34): helmetStyle(t, c) at the end of teamColors sets stripe and pin colors by the team's hash (single with white or dark pins, triple with pins in the stripe color, plain); autoColors, the bench and the studio keep the pin it gives. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:52 3.72 (visual loop 35): pantStripe colored by pstripe, which helmetStyle sets from the kit's stripe before a plain helmet hides its own. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after thirty-five written.

- 05:55 3.73 (visual loop 36): bcHelm(t) in playerCard, statCard and the third-down card; .bch styled in game.css. Audit over a touchdown card clean at 390x844. Trace unchanged, X.exh and IM.exh('mash') clean.

- 05:58 3.74 (visual loop 37): .side em drawn as a brown football with a white lace (12 by 7) instead of the accent dot. HUD audit clean at 390x844 and 320x568. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:00 3.75 (visual loop 38): makeSnowPiles: half-spheres merged into one mesh along the side walls and behind the end zones, shown in snow without a roof. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:04 3.76 (visual loop 39): turf shader uMud (0.3 to 1 with the game clock in rain without a roof, set each frame beside snowStep) mixes the wear mask toward dark mud, kept off most of the paint. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:07 3.77 (visual loop 40): makePlayClocks / updatePlayClocks: four small boards on poles at the end zone corners sharing one canvas, redrawn only when the second changes; shown in call and pre when the scoreboard's would be (not kickoffs, tries or drills). Trace unchanged, X.exh and IM.exh('mash') clean. Summary after forty written.

- 06:10 3.78 (visual loop 41): menuBadge draws the helmet (mi hm) with the letters as its label; the moon is hidden while G.state is menu (moonOn kept from applyEnv). Home audit clean at 390x844. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:12 3.79 (visual loop 42): updateBlimp takes G and hides the blimp in the menu state, as 3.78 did for the moon. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:16 3.80 (visual loop 43): league.js helm(i) in standingsHtml's rows and the division boxes (dot kept as the fallback). Audit of the season hub clean at 390x844; at 320x568 only the known five-tab row. Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:18 3.81 (visual loop 44): towerBeams' visibility set each frame from beamAmt and s.fx (the glow pass flag that SET.fx and the speed watcher's LOW.fx turn off). Trace unchanged, X.exh and IM.exh('mash') clean.

- 06:21 3.82 (visual loop 45): makeHeaters: four boxes with an orange grille at x -8.3 / FW+8.3 by the benches (y 43, 57), shown with the cold flag; steam from puffAt every 0.35 s at a random heater top. Trace unchanged, X.exh and IM.exh('mash') clean. Summary after forty-five written.

- 16:53 3.83 (visual loop 46): goal post ribbons turned to pi/2 minus the wind's angle (G.wind.a, plus pi when the ends have turned, as windOf has it), drooping by 1 minus mph/15 and fluttering faster in a stronger wind. Trace unchanged, X.exh and IM.exh('mash') clean.

- 16:56 3.84 (visual loop 47, after the night): standingsHtml's score chips use helm(t), the dot kept as the fallback. Audit of the chips at 320x568: only the known five-tab row. Trace unchanged, X.exh and IM.exh('mash') clean.

- 17:08 3.85 (stadiums): suites (ring4 of a canvas of framed, lit rooms at x 55.7, 28.6 to 31.6, a ledge in front; upper deck moved to 31.6, rim to 55.4, dome roof to 58.6); buildCanopy (underside, lamp fascia and one Points of glows) shown by stadiumStyle for the home team's hash, two in five open-air; stadiumLights decides towers, canopy and beams on team or weather change. Trace unchanged, X.exh and IM.exh('mash') clean; home audit clean.

- 17:12 3.86 (stadiums): ring4 and crowdRing return their meshes; openEnds (upper deck, suites, ledge and rim ends) hidden and buildSkyline's two far planes shown by openStadium for the five open home teams, never under a roof. Home audit clean with one behind it. Trace unchanged, X.exh and IM.exh('mash') clean.

- 19:47 3.87 (career social): js/media.js thread/threadHtml/cmHtml/seenBy/quickPair/touched, postHtml counts are buttons (data-cm, data-rtp, data-cl, data-qc), OPEN set for open threads; reaction() tags posts with md; career.js eng/engHtml/PG.media.onTouch, MAIL and two extra messages a week (dms keeps 14). Trace unchanged, X.exh and IM.exh('mash') clean; Social tab audit clean at 390, the known six-tab row at 320.

- 19:56 3.88 (career notifications): career.js notes/ntSeen/ntRow/ntShow, ntGo and the count in showHub's draw, the bell (#ntb) and list (.ntl) in tabSocial; css #ntfs, .ntf, .bell, .dotn.num. Also: quick-comment buttons a little wider to touch at 320, one long fan handle shortened. Trace unchanged, X.exh and IM.exh('mash') clean; audit clean but the known six-tab row and the quick-comment buttons (41.6 wide to touch) at 320.

- 20:02 3.89 (live messages): career.js drip/ntBanner/ntBadge, ntShow groups three or more, dms() marks d: 0, answerDm keeps m.fb and dmTyping, TYPING dots; css .typ, .msg.fb, .msg.ty, .ntf.sum. Trace unchanged, X.exh and IM.exh('mash') clean; Messages audit clean but the known six-tab row at 320.

- 20:10 3.90 (conversations): career.js MAIL rewritten with next and arc, ARC, arcOf, dmOpen, dmLog, answerDm walks m.path; dms() delivers due arcs first; css .msg.nx. Trace unchanged, X.exh and IM.exh('mash') clean; Messages audit clean but the known six-tab row at 320.

- 21:28 4.00 (field and footing): render3d.js makeWear/wearAt/updateWear, stepPrints runs in all weather and turfHit scars the turf; shaders.js uWearMap and uWearK; 05-live-play.js gripNow and the stumble, PG.dbg.gripOn. On top of 3.99 from the remote. Trace unchanged (-1112154124, 11856), X.exh and IM.exh('mash') clean; a 30-play rain run with grip on finished clean, 6 stumbles.

- 20:55 4.01 (iPhone Duo, on the owner's word that he plays on the outer screen upright and its camera pill is top right): css #app width 100vw (was min(100vw,62vh), black bars on both Duo screens); render3d.js resize holds the upright view across at aspect 0.62's and narrows the lens top to bottom; 01-setup.js pillFit (html.pill on a 466 by 678 screen upright, or ?pill), pillRows marks menu rows beside the pill (.pl), resize also redraws the pad and reads the size again after 250 ms, touch screens cap the 2D layer at 2.4 and the 3D at 1.9 million pixels; css html.pill rules for #hud, #ntfs, #bcast, #cap, #lineTO and the title's version. Trace unchanged, audits clean at 466x678 and 626x890. Not seen on the phone itself.

- 20:55 4.02: the owner's screenshots showed 4.01's pill rules never came on (Account chip, Daily bar and version under the pill). pillFit now matches a screen 430 to 500 points across and 0.64 to 0.72 as wide as tall, by screen or window size, upright. Checked on at 453x667 and 466x678, off at 390x844, 375x667, 430x932 and 626x890 by its numbers.

- 21:10 4.03, the owner: "make it so u can save games mid game and continue from where u left off, also add 5 more background songs and make them play randomly, all similar to the original song". src/game/13w-resume.js: liveSave at the top of startCall writes G (no functions, no players, no replays) to pg.live for games started with o.live ('exh', season.js and career.js tags of season, week, team and opponent); startGame with o.resume puts it back over a fresh G (keeping its callbacks) and calls startCall, no intro; endGame forgets it; a home strip (#mLv, ✕ asks twice) and Continue game in the season and career hubs. About 6 KB a save. audio.js SONGS: Red zone (Gm 108), Goal line stand (Am 100), Hurry up (Bm 126), Homecoming (Bb 112), Fourth quarter (Fm 92), each the theme's shape; levels within 1 dB of the theme. Tested: exhibition left at 2nd down 2:58 and reloaded comes back at 2nd down 2:58 and plays on; career and season hubs show Continue game and resume with their end-of-game handlers. Trace unchanged, no errors. Leaving right after a play loses that play (saves are at play calls).

## Morning hand-off

- Going live is settled: the owner said to always push to `main`. Done at 07:12 on 2026-11-12.
- List what changed, what was verified and how, and what is still rough.

### Round 4 (queued at 07:45; work through these in order)
- [x] Loose-ball scramble: a fumble is a live ball. Players near it dive, a miss squirts it away, the user steers the nearest
      teammate (Sprint and Dive). Out of bounds or three seconds untouched and it stays with the team that lost it
- [x] Audibles at the line: on offense Audible steps through four standby plays and Flip mirrors the play; on defense
      Audible steps through the coverage calls. Players slide to their new spots (keys V and X)
- [x] Two-point tries (you choose after your own touchdown and play one snap from the 2; the computer follows the usual chart)
      and onside kicks in the last minute when trailing by 16 or less (about 1 in 8 is recovered)
- [x] Run cycle: stride length follows speed so feet no longer skate, the thigh drives forward further than back, arms pump
      from hip to chin, shoulders counter-rotate, the body leans into cuts. Tackles: the ball carrier falls away from the hit
      (back, front or side), the tackler lands on him with his arms wrapped, and the pair slides to a stop
- [x] Career: the coach says something after every game (the performance, a weakness to fix, the next opponent, role changes),
      and a rival at your position on the best other team: marked on the leaders board, +300 XP for beating his team,
      a trophy for finishing a season ahead of him
- [x] Season mode: one roster for the whole season (names, numbers, ratings that move between seasons), every player's stat
      line from the box score, and team leaders, on a new Roster tab. Jersey numbers no longer repeat within a team
- [x] Holding (2% of gains of four yards or more: ten yards back, replay the down) and defensive pass interference
      (a first down at the spot); Settings has a Penalties switch that turns every flag off
- [x] Menu: four slow camera shots behind the menus (high orbit, sideline, behind the posts, a crane onto midfield), and 3D
      uniform portraits on the Exhibition and Season team pickers and on the Career player card
- [x] Career difficulty: measured with scripted seasons and rebalanced (grades, goals, coach trust per position, less
      run-heavy play-calling for a running back), and Career now has a Rookie / Pro / All-Pro choice. Whether an average
      *person* wins about half is still unknown: the script only plays like the computer

### Round 5 (queued at 08:15; work through these in order)
- [x] Names on the backs of jerseys; a short vibration on tackles you are in, big hits, fumbles and your touchdowns
      (Android browsers only; Settings has a switch where the device supports it)
- [x] Play of the game: the best play (scores, takeaways, sacks, long gains; yours weigh a little more) is kept whole and
      can be watched again from the final screen in Exhibition, Season and Career
- [x] Playbook: HB Screen, QB Sneak, Counter and Bootleg (17 offensive plays), Cover 4 and Goal Line (8 defenses); the computer
      calls goal line on short yardage and deep shells on long yardage. The run game was rebalanced play by play
- [x] Live punt returns in Exhibition and Season: the free safety drops back, the coverage runs down, and the catch turns
      the play into a return you play (or cover) like a kickoff return. No fair catches or muffs
- [x] Camera choice in Settings (standard, close, high)
- [x] Training camp: three guided drills (passing, running, tackling), five plays each, with a coaching card before every
      snap and one to three stars per drill (stars in the accent color rather than gold medals: the owner dislikes yellow).
      On the menu, and offered in a card the first time the game is opened with no saves
- [x] Left-handed layout: Settings moves the buttons to the left and the play notes to the right
- [x] A hall-of-fame score and verdict on the retirement screen (titles, honors, career XP, overall, trophies; about 100 is first ballot)

### Round 6 (queued at 08:50; work through these in order)
- [x] Player models, pass 4. First a bug: every arm and leg had been drawn inside-out (see the log), which is fixed for
      both models. Then a near model for close views (replays, celebrations, portraits): shaped thighs and calves, a knee
      pad, hands with fingers and a thumb, cleats, caps on the shoulder pads, a collar; numbers and names now wrap over the
      chest instead of floating as flat cards; soft contact shading is baked into the vertices of both models. The far
      model still draws during play. Settings has "Close-up player models", and a replay that drags switches it off
- [x] Touchdown celebrations: already there (three for the scorer, two for teammates); struck from this round
- [x] Career history: a season-by-season table (team, record, finish, stat line, average grade, overall, honors) on the
      Stats tab and the retirement screen. Seasons finished before this existed are not listed
- [x] Fair catches and muffed punts on live punt returns: a Fair catch button (or Space) while the punt is in the air; the
      computer's returner waves when a tackler will be on him as the ball arrives; a dropped punt is a live ball
- [x] Milestones: twelve, earned in any mode and kept on the device (`js/milestones.js`, key `pg.milestones.v1`), with a
      button on the menu that shows the count

### Round 7 (queued at 09:09; work through these in order)
- [x] Animation: at the catch the chest turns to the ball and both hands go out to it (up and back for a ball over the
      shoulder), a defender at the catch point gets a hand up, and after the whistle fallen players rise to a knee and stand.
      A pass is now drawn at the height of the figures' hands. Checked in three close-up stills, not in motion
- [x] Stadium life: a chain crew on the home sideline (two sticks ten yards apart with a chain, a down box that shows the
      down, three men in orange who walk to the next marks after the whistle); the pylons, which were already there, are
      larger so they show beside the oversized players
- [x] A playoff bracket on the Standings tab of Season and Career (semifinals, final, champion; it fills in as the games
      are played), and Season awards on the season-complete card: your most valuable player, the league's best offense and
      best defense. The other teams are simulated, so only your roster has players to honor
- [x] Career contracts: a rookie deal from the draft slot (one to three seasons, $1.2M to $6.5M a season; a walk-on gets one
      year at the minimum), shown on the hub. While it runs you stay put (a trade request still works). When it ends every
      team makes an offer of years, salary, a signing bonus in XP and a role, and you choose. Salary is a scoreboard, not a
      currency: it totals up on the retirement screen

### Round 8 (the owner's requests at 13:15 on 2026-11-12: "improve audio drastically, improve ui a little ... i want it so u
### can only be wr and qb ... add a bar that has a green bar for power when u click a letter to throw to ... keep improving")
- [x] Career: a new player is a quarterback or a wide receiver. The other three positions stay in the code so an older
      career still loads
- [x] Throw power: hold a receiver's letter (on the field, on the pad, or its number key) and a green bar fills; let go to
      throw with that much on the ball. A quick tap floats a lob, a full bar fires a bullet, and the bar and a ring round
      the receiver's letter show the level. This replaces "tap for a bullet, hold for a lob"
- [x] Audio, rebuilt (asked for twice). `js/audio.js` is a second version:
      the crowd is now voices (several hundred synthesized syllables rendered into murmur and roar loops, applause from
      single claps, and rendered "ooh", "aww" and "DE-FENSE" reactions) instead of filtered noise; every effect is
      rebuilt in layers with energy a phone speaker can play; the menu has a new sixteen-bar theme; the mix ends in a bus
      compressor and a limiter; a drum roll leads into kickoffs, hits and catches are placed left to right, rain has
      thunder; Settings has a Volume choice. Still no audio files
- [x] Camera zoom (asked for at 13:44: "make it so u can zoom in more or out of view ... different players have diff
      preferences"): ten steps from 60% to 180%, on − and + buttons under the scoreboard, the mouse wheel, the minus and
      equals keys, and a stepper in Settings. It replaces the three-way camera choice
- [x] Interface, a little: the play-call sheet marks one card "Suggested" for the down and distance (offense and defense)
      and opens on its tab; the scoreboard row carries the zoom buttons; Settings gained Volume and the zoom stepper; the
      throw power bar and the ring on the receiver's letter are new
- [x] Still open from before: a person plays it on a phone; contract years could matter more; animation checked in motion (closed 2026-11-30: owner-only, see Only the owner can do)

### Round 9 (the owner's requests at 13:52 and 14:10 on 2026-11-12: "for any plays, underneath the game pls let me know if
### it's a run play throw play etc rfo"; "after all this bug test, research and just optimize the ui to be perfect";
### "audio is decent, but need it to sound like football"; "yes automatic improvement loop ... make major improvements or
### if not just work on improving ui more and more")
- [x] A tag under the field for every snap: Run, Pass, Play action, Screen, RPO or Kick, with the play's name. On defense
      it shows your call, and its badge turns to what the offense is doing a moment after the snap (later for a fake)
- [x] Run-pass option plays (read as what "rfo" meant): RPO Slant and RPO Bubble, on their own tab. For 0.7 s the
      quarterback and the back share the ball: throw to a lettered receiver in that time, or do nothing and the back takes
      it. Linebackers in underneath zones either step up at the fake or sit; one who sits in the throwing lane bats the
      ball down more often than not. The computer never calls them, but your coach does now and then in Career
- [x] Sound that is more unmistakably football (the owner's verdict on the rebuild was "decent, but need it to sound like
      football"): the quarterback's cadence before every snap ("Ready ... set", then "Hut!" with the snap), the two lines
      crashing together, a shout on audibles, shouts on a loose ball, a crowd "ohhh" that swells with the drum roll into
      every kickoff, a band in the stands between plays (a drum cadence, the "Charge!" bugle call with the crowd's
      answer, a phrase of the fight song), a "LET'S GO!" chant with its claps, and a cannon with fireworks on home
      touchdowns. Still to be judged by ear
- [x] Bug test every screen and mode; research interface guidelines; fix what turns up. `tools/audit.js` now walks
      every menu screen and a scripted game in each mode and measures them (see "How to test", step 6). The first run
      on the smallest phone listed 65 problems; after the fixes it lists none at 320, 360, 390, 430, 768 and 1280
      wide, in both graphics modes, left-handed, and in day snow. What changed:
      the bottom of the game screen is one grid (kick meter or power bar, tips beside the thumb pad, the play tag
      along the bottom edge), so nothing there can overlap; every control has a touch area of at least 44 by 44
      pixels without being drawn any bigger; no type under 10 pixels; the menu scrim is thin only behind the title and
      heavier on reading screens; locked trophies and milestones are readable; redrawing a screen keeps its scroll
      position (changing a setting or a hub tab used to throw the page back to the top); the trade request is a button
      with a second tap to confirm; a phone held sideways gets a "turn your phone upright" notice and the game pauses
- [x] The automatic loop back on, briefed with "major improvements, otherwise the interface"

### Automatic runs (from 15:01 on 2026-11-12; one item a run)
- [x] Run 1, stadium sound. The referee gives every penalty to the stadium over the speakers (a microphone click, then
      his call with the echo of a big bowl) and the home crowd answers: a boo when the flag is on its own team, a cheer
      when it is on the visitors. A home first down that matters (third or fourth down made, or eight yards and more)
      gets the stadium announcer starting the sentence and the crowd finishing it: "FIRST DOWN!". With the visitors on
      third or fourth down the whole stadium builds a wall of noise until the snap. A long pass draws a rising "ohhh"
      that tops out as the ball comes down. At halftime the band plays a sixteen-second show (drum line, the fight song
      at a march with bells and tubas, a last chord) and the crowd applauds it. Still to be judged by ear

- [x] Run 2, motion. Feet that stay where they are put: an ankle joint, and legs solved so a planted foot does not
      slide or sink (see the log for the numbers). Stances stand on the turf with flat soles. The quarterback winds up
      while the power bar fills and his follow-through fits the power. Still to be judged in motion by a person

- [x] Run 3, motion sideways. Hips that open, so a shuffle plants its feet too (120 cm of slide a step down to under
      2); a defender who has ground to cover turns and runs looking back instead of shuffling at a sprint; officials
      and the chain crew on the players' stride. Still to be judged in motion by a person

- [x] Run 4, two-player tackles. The tackler bends to the hit with his shoulder at the runner's hip and his arms
      round him, and the two go down together, the tackler across the runner's legs; nothing ends up under the turf
      or inside the other man. The quarterback's wind-up from run 2 now really shows (it was not reaching the game).
      Still to be judged in motion by a person

- [x] Run 5, eyes, hands and standing room. Helmets turn to what each man is watching (the ball in the air, the man
      with it, the quarterback; a receiver looks back once he is into his route, the quarterback goes through his
      receivers, the bench follows the play). A block is drawn with room for arms: hands on the other man's chest
      and shoulder pads, elbows bent, helmets side by side. A man left standing beside a tackle steps clear of the
      two on the ground. Not built: a second man joining the tackle (measured, there is no room for him; see the
      log and "Next ideas"). Still to be judged in motion by a person

- [x] Run 6, field sound. A field goal made or missed by a hair goes off the upright: it clangs (a ringing tube,
      pitched where a phone can play it), goes on through or bounces back out, and the banner says so. The defense
      calls out the formation before most snaps and answers an audible; the men who made a sack, an interception or
      a fumble recovery whoop; the ball thuds on the turf when it bounces. Still to be judged by ear

### Round 10 (the owner at 17:48 on 2026-11-12: "the voice over is too ai, it needs to be like the nfl commentators";
### then, offered four ways to do it, at about 17:58: "of course option 1", the free speech model on his Mac)
- [x] A recorded broadcast booth in place of the phone's speech voice: a play-by-play man and an analyst, 273 clips
      of an original script (`tools/commentary.json`), recorded with Kokoro-82M on the owner's Mac by `tools/voice.py`
      and shipped as one 2.4 MB file. The play-by-play man opens the broadcast and names both teams, calls the down
      and distance before some snaps ("Third and six."), calls a long ball while it is in the air, an interception as
      it happens, every result worth a call, the first down, the score and what it did to the game ("And they take
      the lead."), the quarters, the half and the final. The analyst follows the big moments with a reason and stays
      quiet otherwise. One of them talks at a time, a big call cuts in over small talk, and the crowd dips under them.
      A career's simulated drives get one line each. Practice has no commentary. Settings and the pause menu call the
      switch "Commentary". Still to be judged by ear: nobody has listened to it in the game. What measurement already
      says: the model does not shout, so the big calls are lifted by processing (a little faster and higher, brighter,
      louder) and will still be calmer than a real announcer's.

### Round 11 (the owner at 19:15 on 2026-11-12: "one thing was that i threw for a first down in red zone /
### touchdown area and i guess it didn't register, work on improving the voices yes you can go do not hold it no
### more, add drive summaries and half time things, work hard")
- [x] The touchdown that was not: a ball carrier brought down, or pushed out, already in the end zone he attacks is
      now a touchdown. Before, the tackle check ran first and spotted him at the one-yard line as a first down.
- [x] The referee and the stadium announcer recorded like the booth (a third and a fourth voice), sentence by
      sentence, down the stadium-speaker route; the synthesized voice is only their stand-in before the clips load.
- [x] Livelier commentators: new voice blends chosen by measured pitch movement, more takes for the common calls,
      lines for a kick off the upright and for scoring drives.
- [x] Drive summaries after every scoring drive; halftime and final screens with the scoring summary and leaders,
      in exhibition, season and career.
      Still to be judged by ear and on a phone

### Automatic runs, continued
- [x] Run 7, the booth knows who has the ball: "The quarterback keeps it himself!" on a quarterback run, calls for a
      catch by the tight end or a running back, an analyst line after a quarterback run; and the stadium announcer's
      "Ladies and gentlemen... welcome... to Outlaws football!" as the teams line up for the opening kick, the crowd
      roaring back. Still to be judged by ear
- [x] Run 8, the reverse angle: an instant replay (and the play of the game) is shown at half speed from the
      sideline as before, then the last two and a half seconds again from ahead of the play, high enough to see over
      the men between, looking back at the ball carrier. A tap still skips it all. Still to be judged by eye
- [x] Run 9, a career that ages and a rival who talks. You come in at 22; each new season the summer changes your
      ratings: +1 to everything up to 25, nothing from 26 to 29, then the body first (speed, elusiveness, arm power:
      -1 a year at 30 and 31, -2 at 32 and 33, -3 from 34) and the skills later (-1 from 34, -2 from 36), never below
      40. The hub says what changed; the age is on the player card, the retire screen and the hall of fame. The
      rival has a line before his game (from how you stand: your last game against him, the leaders race) and the
      headline after it. Still to be judged over a long career
- [x] Run 10, the two-minute drill. In the last two minutes of the fourth quarter (half of a short quarter) a side
      that is behind or level goes no-huddle, and anybody with the ball does in the last minute before halftime
      (a quarter of a short quarter): 8 seconds run between plays instead of 13, the next sheet comes up sooner and
      says "No huddle", and the booth notices. Changes play: new fingerprint baseline. Still to be judged in play

### Round 12 (the owner at 19:42 on 2026-11-12: "add awards night, hall of fame, 2 minute warnings for quarter or
### such like nfl games, small details from football / nfl")
- [x] Two-minute warning: the first time the clock reaches 2:00 in the second or fourth quarter it stops there (if it
      ran there between plays it stops at exactly 2:00), and the next play-call sheet opens with the referee's
      call, the booth and a banner. Quarters of two minutes or less have none.
- [x] Awards night after every career season, and a hall of fame: retiring a career (a new button beside the erase)
      puts it to a vote and keeps it for good; the Hall of fame is on the main menu.
- [x] Small details: the referee announces the coin toss before the game and in overtime, and every timeout with
      how many the team has used; the toss is on the matchup card. The playoff bracket no longer pushes the career
      hub off the side of a 320-pixel screen (found by the audit now that it reaches a playoff season).
      Still to be judged by ear and in a long career

### Round 13 (the owner at 21:25 on 2026-11-12: "keep going, voices are good for now, remove anything robotic tho,
### phone is good rn and feels good just improve anything if u do notice something off or such, focus on pile after
### tackles and small details listed after that")
- [x] Nothing robotic left: the players' voices recorded (three new voices: the quarterback and two defenders), the draft
      announced by the recorded stadium announcer, and every synthesized voice and fallback removed (the device's
      speech voice, the synthesized stadium voice, the synthesized shouts, grunts and lone crowd voices). Where a
      clip is missing, nobody speaks.
- [x] The pile: the two nearest defenders within two yards dive onto the runner and the tackler and lie on top of them;
      the top comes off first. Not perfect: see the log.
- [x] The officials' timeout signal, for timeouts and the two-minute warning.
      Still to be judged by ear and in motion
- [x] Run 11, the propped runner: rolled onto his free-arm side he lay on that arm, and the ground solver propped his
      whole body on the hand. That arm now goes out past his head along the turf. Still to be judged in motion
- [x] Run 12, celebrations: three more for the scorer (a knee, then both arms to the sky; a flexed roar; a bow to the
      crowd, again and again), a clap for teammates, hands on helmets for some of the side that was scored on.
      `PG.r3d.celebStrip()` draws them all. Still to be judged in motion
- [x] Run 13, the scoop-and-score: a defender who gets to a loose ball on his feet can pick it up and run it back.
      Still to be judged in play

### Round 14 (the owner at 22:20 on 2026-11-12: "play clock with dekay of game, switching sides and coaches
### challenge, and different celebrations for tocuhdowns, also add a kicking swipe so u can interact when there is
### kicks, so they arent automatic yk")
- [x] The kick swipe: field goals, punts and your kickoffs (which used to go by themselves).
- [x] Play clock with delay of game.
- [x] Coach's challenge.
- [x] More touchdown celebrations.
- [x] Teams switch ends between quarters.

### Round 15 (the owner at 23:05 on 2026-11-12: "add a social media aspect to this, so if u have a good game comments go
### crazy and etc, but a major thing for me is reporters and post media questions and like having good games and trash
### talking other teams, proving to the coah u are good and good compliments etc, be detailed and such")
- [x] Postgame press conference: three situational questions, eight answer tones with fixed effects on coach trust,
  hype and followers, a walk-out option, the coach's verdict on your answers.
- [x] Callouts and guarantees of the next opponent, settled in that game (XP, trust, hype, followers, receipts).
- [x] The reaction feed: fans of both teams, analysts, reporters, teammates, rival, the coach quoted; volume, likes,
  replies, trending and a viral post scale with the game.
- [x] The Social tab in the hub; the callout on the next-game card; the coach's word on your podium answers.
- [x] Media day before a rival game; endorsements as hype pays off; the booth bringing up a callout (automatic run 16).

### Round 19 (the owner at 00:20 on 2026-11-13, after asking where cutscenes could go and being given seven places:
### "everything u gave work one at a time in order")
- [x] Game-day walkout (career).
- [x] Rival face-off before rival games.
- [x] Championship trophy.
- [x] Coin toss at midfield.
- [x] Draft day stage.
- [x] Press conference podium opener.
- [x] Hall of fame induction.

### Round 20 (the owner at 01:05 on 2026-11-13: "show 3 plays at a time and allow easy scrolling for more plays, obv top
### 3 plays are most suggested by coach, make the game icon a lot better, add a better description on github, research a
### lot on football and games for it and see what small details to add ... i really want to work on making the
### animations and models better after all this as well, i want full controller support too and more things to work on
### for the game i want big major additions and such")
- [x] The play-call sheet three at a time, the coach's top three first, swipe, wheel or arrows for more.
- [x] A new game icon (and PNG sizes), the GitHub description and topics, a new README opening.
- [x] Small details from research: the hard count, top speed and completion probability cards, the third-down line,
  the measurement.
- [x] Full controller support (the Gamepad API): the field, the menus, the play-call sheet, the pause dialog.
- [x] Animations and models: the owner's next priority (see the plan below). (closed 2026-11-30: built over Rounds 21 on; the skinned joints in 2.47)
- [x] The big additions below, in the order the owner picks. (closed 2026-11-30: all built, see the Madden gaps and finish loops)

### The plan for animations and models (Round 21, the owner's priority "after all this")
Today a player is about thirty instanced parts (rounded boxes and capsules) posed joint by joint in `render3d.js`.
Ordered by what a phone would notice most:
1. One skinned body per player instead of separate parts: a procedural mesh (torso, arms, legs as one surface) bound to
   a skeleton, so elbows, knees and shoulders bend without seams. three.js `SkinnedMesh` with 18 bones, built in code
   (no downloaded model), and the existing pose vectors drive the bones. Instancing goes; measure the frame rate on a
   phone at 22 players before keeping it.
2. Gait blends by speed: walk, jog, run, sprint and backpedal mixed by velocity, with foot planting (the feet stop
   sliding at any speed, not only the eight sampled ones `PG.r3d.gait` measures).
3. Football-specific motions: three, five and seven step drops, a throwing motion with follow-through, a catch reaching
   for the ball (high point, diving, a toe tap at the sideline), stances for linemen and receivers, a form tackle as a
   paired animation (tackler and runner keyed to each other), a stiff arm that reaches. Done (02:06 on 2026-11-13): the
   high point (a leap for a contested ball, the defender going up too) and the stretch for a ball off his line.
4. Equipment detail: facemask bars, helmet decals and numbers, visors, sleeves, gloves, towels, cleats; jersey cloth
   shading (a normal map made in a shader), grass stains as a game goes on.
5. Faces and hair under the helmet in close-ups and cutscenes (the cutscenes already show hair and a cap).

### Big additions to choose from (Round 22 and on)
- Pre-snap motion: jet and orbit motion and shifts, routes built from where the man is at the snap.
- Franchise mode: run a whole team (roster, contracts, the draft, free agency, the depth chart) for seasons.
- Two players on one device (or two phones over a peer-to-peer connection), head to head.
- Create a play: draw routes on the card art, keep your own book.
- Practice mode open to players: pick a play and a coverage, run it as often as you like (the play lab, with a field).
- A living league: every player progresses and ages, injuries, weekly awards, a scores ticker, a halftime show.
- Stadiums with their own look per team (roof, end zone art, colors), weather by city.
- Difficulty sliders (pass coverage, AI accuracy, fatigue) and remappable controller buttons.

### Round 24 (the owner at 02:35 on 2026-11-13, going to sleep: "i need it to be in career mode as well since that's the
### main mode here / loop and keep improving and adding more and optimizing and more small details until 10am, keep going
### even if usage finishes / before i go to sleep though, please add as much as u can from the nfl and madden if possible")
Career mode is the main mode: every item below is built for a career first. Original names only (no league, team or
game marks; "primetime", "Player of the Week" and the like are plain words, not marks).
- [x] Primetime games, Player of the Week, career highs on the broadcast, scores around the league at quarter breaks,
  the team editor from the career hub and the new-career screen (02:40, by hand before the loop).
- [x] The rest is in "Next ideas", NFL and Madden first. (closed 2026-11-30: built, see the road plan loop)

### Next ideas (nothing here is started; the automatic loop works from the top)
NFL and Madden, for a career first (Round 24), biggest that fits a run first:
- Injuries, the rest (the career side and shaken-up ball carriers are done, 09:19): the trainers drawn running out and
  the man walked off (a short cutscene), the cart for the worst, and a career player's own
  in-game knock (sit a series).
- An all-star game after the season for the best players of each conference (you, when you are one): a playable
  exhibition with its own presentation.
- A record book: league single-game and season records; the booth and a card when one falls.
- A roof drawn over the eleven roofed stadiums (data.js `clim: 'dome'`, `env.roof`): the sky and the light towers give
  way to a dome and a ring of lights. The weather side is done (02:55).
- Optimization, the rest (the voice packs and the lettering draws are done, 2026-11-14): the common voice pack is
  still one 4.2 MB fetch (the analyst's lines are 1 MB of it and could come second); the 48 figures' lettering could
  be one instanced draw from an atlas; measure on a real phone.
Animations and models, the owner's priority (the Round 21 plan above), one piece a run:
- Done 2026-11-14: the quarterback's counted drop and set, and a stiff arm that reaches. Next the toe tap at the
  sideline, the form tackle as a paired animation, facemask bars and helmet numbers; the skinned body last, as its own project.
  Each piece is checked with a staged test hook and a strip, like `catchTest` and `catchStrip`.
- The voices, after the owner has listened to Round 11's (he said at 19:15 "work on improving the voices"; how they
  sound now is still unjudged). If they are still too calm, the next step is a more expressive open speech model with
  an excitement control: a multi-gigabyte download, which needs his say-so first. Voices are lines in
  `tools/commentary.json`; the whole booth re-records in about six minutes.
- More booth lines: the score read out at the half and the end. Not done in run 7 on purpose: the natural way, "The
  Outlaws fourteen, the Aviators seven", is a clip for every team and score (about 370 more clips, 3 MB), and
  joining single numbers sounds like a machine. Worth it only if the owner wants it.
- The pile, the rest (measured again in run 18 with `PG.r3d.beside(a, b, {off, at})` over the 156 stagings): while
  defenders dive on (0.6 s) 14 of 156 have more than 10 cm of one man inside another, 7 at 0.8 s, none at 1.0 s; and
  as the runner gets up (1.15 to 1.5 s) a few men standing 2.3 yd off end up inside him, up to 33 cm (the clearance
  stops once a body's fall drops under 0.3, so a standing man is no longer pushed). The top man also lies a little
  stiff and flat. Not taken in run 18: the fix is inside the pile solver and could not be finished and checked in one
  run.
Interface, when no major item fits in a run:
- Run `tools/audit.js` after every change and keep its report empty.
- A person on a real phone still has to judge touch feel, the frame rate with close-up models, and the sound.
- The on-field receiver letters and the drag ring are drawn on the canvas, so the audit cannot see them: check their
  size and contrast by hand in day, dusk, night, rain and snow.
- Settings could show what each graphics option costs; the play-call sheet could remember the last tab per down.

### Tonight (2026-11-16 night)
The owner at 01:45, going to sleep: "work all night making the game better and more realistic, follow nfl / madden etc,
goodnight". One item a round (cron job a7861c35, :13 and :43 past each hour until 09:30), real football and current
NFL rules first, every item checked the full way before it ships.
- [x] Sideline and end-line catches: both feet in bounds or the pass is incomplete (today a receiver who catches it out
  of bounds keeps it); a toe tap at the line drawn and called, and the receivers and their quarterbacks working to keep
  a ball near the line catchable in bounds.
- [x] League numbers against the NFL's: points, completion rate, yards a pass and a carry, sacks, turnovers and
  penalties a game from `H.sim`, tuned where they are well off (the fingerprint re-pinned if play changes).
- [x] (part, round 3: surer open-field tackles, pursuit angles; the rest is the last item) Coverage at the catch: the nearest defender is 4.8 yards off at the catch (NFL about 3) and a catch still runs
  for 10.6 more (NFL about 5.3); tighter zone matching and trail technique, measured the same way (round 2's log).
- [x] A record book: the league's single-game and season marks, kept as careers play; the booth and a card when a
  career player breaks one.
- [x] The form tackle as a paired motion: tackler and runner keyed to each other (wrap, drive, fall together).
- [x] Injuries, the rest: the trainers jog out and a hurt man is helped off (a short scene), the cart for the worst.
- [x] A roof over the roofed stadiums: the sky and light towers give way to a dome and a ring of lights.
- [x] An all-star game after the season for each conference's best (a career player who makes it plays it).
- [-] (deferred: round 9 found it is the quarterback's read, not the zones; it wants a session of its own, not a night round) Yards after the catch, part 3: the receiver still runs about 8 yards before the first hand touches him (NFL about
  3 to 4) and 9.3 in all; at the catch the nearest defenders are mostly linemen behind him. Look at how underneath
  zone men and man trail technique close on short throws (round 3's log has the numbers and the test tallies).
- [x] The clock on a runner out of bounds: NFL timing (it restarts on the ready signal except in the last two
  minutes of a half or an overtime period and the last five of the game).
- [x] The kickoff landing zone: your kickoff that lands short of their 20 is not returned; their ball at the 40.
- [-] (deferred to a session of its own) The pocket as one system: quarterback timing (1.45 s to throw against the
  league's 2.8), blitz pickup by backs and tight ends, hot reads and coverage tightness, tuned together against the
  league's numbers (round 11's log; round 9's for coverage).
- [x] The computer's fourth-down calls follow the modern chart (4th and 1 from its own 35 on, 4th and 2 or 3 in
  no man's land, 4th and goal from the 2; safe when ahead late).
- [x] The kicking game by the numbers: the computer's punts end the league's way (fair catches, downed, the coffin
  corner, returns of about nine yards) and its field goals make the league's rates by distance.
- [x] The two-point chart: the computer and a career's coach go for two the modern way (down 2, 5, 8 and 10, up
  1, 4, 5 and 12 in the fourth quarter; down 2 or 5 and up 1 in the third).
- [x] Players on different teams sharing a surname (one game had both leading rushers named the same): keep
  surnames apart across the two sides of a game, or show a first initial where they clash.
- [x] Overtime by NFL rule: ten minutes and two timeouts a side in the regular season, fifteen-minute periods and
  three timeouts per pair of periods in the playoffs.

### Online (the owner at 12:10 on 2026-11-16: "i want online play and global chat with free options")
- [x] The Online screen and the global chat on Firebase's free plan, with the filter, slow mode, mute, report and
  console bans (docs/ONLINE.md). Live once the owner pastes the project's public config.
- [x] Wire in the owner's Firebase config and check the chat on the live site (a phone of his still to try it).
- [x] Head to head, phone to phone (PeerJS): host and join with a code; the host runs the game and the guest (closed: done in 2.41, 2.42 and 2.51)
  controls team 1 (its play calls, its ball carrier and passer, a defender), drawn from what the host sends.

### UI loop 2026-11-29 (the owner at 01:26: "i need you to improve the ui nonstop until 12pm mid day")
Interface and polish only, no new features. Page lengths are in phone screens at 390x844; the aim is 1 to 1.5.
- [x] 1.50: How to play (5.2), the Rule book (5.4) and What's new (10.9) cut into chip parts (each about 1 to 1.5,
  the newest five versions 2.2); Milestones (2.7) into To earn and Earned; menu tile text that was cut off, the
  Sign in pill wrapping, two low-contrast labels.
- [x] 1.51: Exhibition (2.25 to 1.57): one grid picks either side (You / Opponent chips, or tap a uniform), with
  conference chips; the same chips on New season, New career and Edit teams. Settings in two parts (1.8 to 1 and
  1.15). Rosters by side of the ball (2.3 to 1.2 and 1.4) with a column header; this also shortens the roster in
  the career and season hubs. tools/harness.js clicks the conference chip before a team.
- [x] 1.52: career hub. My season shows the whole schedule as a grid (played, bye, still to come) with the picked
  game as a card; Social's five post buttons are one row of small picture buttons; like and reply touch areas no
  longer overlap. The audit's ".sub runs 59px off the column" on the Season tab is the in-game bar under the
  scoreboard, behind the menu: a false alarm, nothing to fix.
- [x] Social is still 2.2 screens mid-season (the feed itself); My season has room left under the schedule. (closed 2026-11-30: measured again as item 8 of the night loop)
- [x] 1.53: Jerseys (4.6 screens with 32 found, 12 or more with all of them) is one screen: conference chips, a
  badge for each team with its count out of six, then that team's six styles with the ones not found dimmed.
  The jersey-found card over the hub header is a 6.5 second toast that a tap dismisses: left as it is.
- [x] In-game screens (coin toss, play call, the scripted exhibition's 47 layouts): audit clean, nothing to do. (closed: nothing to do, as it says)
- [x] 1.54: Season hub. Schedule two across (1.9 to 1.2; short names under 360 wide, the next game outlined, each
  opponent's color under its week number); Standings in two parts, Standings and Scores (2.1 to 1.6 and 1.2);
  Start over only on the Team tab (it sat under every tab). tools/chaos.js and tools/audit.js go to the Team tab
  for it. The audit's "roster chips covered by the sticky tabs (bottom)" is the page scrolled so the chip row is
  under the sticky bar: how a sticky bar behaves, nothing to fix.
- [x] Stock-take after five rounds (1.50 to 1.54): every menu page is now 1 to 1.6 screens at 390x844 except the (closed 2026-11-30: superseded by later rounds)
  season hub's Roster (2.0, two-line rows with stat lines), Social's feed (2.2) and What's new's newest part (2.2).
- [x] 1.55: the sheets after a game. Career result: three chip parts (Your game, XP, The game), best and worst
  snap as two small cards, the notes (record, career high, injury or role, trophy) as picture rows; it opens on
  Your game and comes back to The game after the replay. Halftime, the exhibition final and the season result:
  Team stats, Scoring, Leaders (PG.partsHtml). Like and reply touch areas 45 wide without overlap; the jersey
  pop-up no longer takes taps meant for what is under it. tools/audit.js no longer calls text scrolled out of the
  reaction feed "cut".
- [x] The reaction feed after a career game is 5.8 screens (Continue stays in reach at the bottom): left as a feed.
- [x] Still to look at: Daily challenges and the empty Hall of fame (both half empty), Online, the saves screens, (closed 2026-11-30: done in 2.34 and later rounds)
  awards, free agency, retirement, the combine, the press screens' text legend.
- [x] Season hub, the play-call sheet, half-time and final screens, career creation, free agency, awards: not yet (closed 2026-11-30: surveyed in the finish loop, 2.34 and 2.45)
  surveyed this round.
- [x] Milestones > Earned grows to 3 screens when all 25 are earned: a tighter earned card. (2.34)

#### Added at 01:48 the same night: "also during that time add small details anywhere throughout and accessibility
#### things and more customization / cool awards for users"
Rotate between interface polish, small details, accessibility, and customization and awards.
- [x] 1.56: Settings > Comfort (Larger text: menus and sheets drawn 12% larger, 5% under 360 wide, not the start
  menu; Stronger contrast: brighter secondary text and lines; Less motion: menu animations and transitions off;
  the game-buttons side again). Four accent colors to earn at 5, 10, 15 and 20 milestones (rose, lime, ice,
  magenta), shown as a track on the Milestones screen, dashed in Settings until earned, a toast when one opens.
- [x] 1.58: commentary captions (Settings > Comfort). js/captions.js (25 KB, written by tools/captions.py from
  tools/commentary.json, fetched only when captions are on) holds the words; audio.js tells game.js as each booth
  line and each referee or stadium line starts; the strip sits under the scoreboard, or under the broadcast card
  when one is up, with who is speaking. Captions need the commentary running (sound on; the volume can be low).
  Run tools/captions.py again whenever the script changes.
- [x] Accessibility next: captions with the sound switched off (the booth does not run then); larger game buttons (their sizes are fixed pixels in (closed: done in 1.6x; pinch zoom on menus is item 2 of the night loop)
  css and the pad's width is set by script: check for collisions); color-blind check of the route colors and the
  W/L colors; screen-reader labels on picture-only buttons; Less motion could also calm the camera shake.
- [x] 1.57: titles. Fifteen to earn (Rookie from the start; twelve come with a milestone, Veteran and Icon with
  Legacy levels 5 and 10), picked on Milestones > Titles, worn as a pill under the wordmark on the start menu;
  a toast names a new one. On a 320x568 phone the start menu now scrolls by 19px with the pill.
- [x] Customization and awards next: a player card for the user (name, favorite team, a title earned from (closed: done in 1.57 to 1.64)
  milestones or Legacy level, a badge) shown on the start menu and in chat; titles to earn; more jersey styles
  or helmet decals from awards; a trophy room that gathers career trophies, milestones and jerseys in one place.
- [x] 1.59: numbers that count. XP rolls from what it was to what it is on the career hub (Home and Upgrade)
  after a game or a purchase, and the XP earned counts up from zero on the result sheet (countUps() in js/game.js:
  any element with data-cu, data-v; still under Less motion). The title pill on the start menu opens Titles.
- [x] Stock-take after 1.55 to 1.59: the four kinds have each had a round. Weakest now: no captions with the sound (closed 2026-11-30: superseded by later rounds)
  off; the game buttons cannot be made larger; the user has titles and colors but no single place that shows all
  he has earned (a trophy room); followers and hype do not count the way XP now does.
- [x] 1.60: what you have earned in one row at the top of Milestones: titles, jerseys, colors and Legacy level,
  each tile opening its own screen (PG.locker.counts(), PG.showSettings exported).
- [x] 1.61: Settings > Comfort > Game button size: Large (64px buttons, Snap 82, receivers 60, about a fifth
  bigger; #app.bigb). Three still fit a row; at 320 wide the top button reaches the right-most receiver's label.
  Like buttons with a one-digit count now 46 wide to touch.
- [x] 1.62: the reaction feed after a career game opens on Top (five posts, 1.2 screens; it was 4.6 to 5.8) with
  chips for Media, Fans, Players and All (showFeed in js/career.js; every post is in All and in one group).
- [x] 1.63: followers, hype, coach trust and chemistry count from the old figure to the new, and their bars slide
  (data-cu with data-fmt="short", data-cb for bars; timers make sure the final value shows even if no frame is
  drawn). The record, career-high and trophy notes on the result sheet pop in.
- [x] 1.64: Settings > Look > Stadium behind the menus: clear night, afternoon or dusk; rain and snow open with
  the Mudder milestone (SET.menv, menuEnv() in js/game.js, set after toMenu() rebuilds the menu state).
- [x] Stock-take after 1.60 to 1.64: awards row, larger buttons, feed in parts, counting numbers, menu stadium. (closed 2026-11-30: superseded by later rounds)
  Still open: captions with the sound off; a color-blind check; Social's own feed (2.2 screens); the press legend;
  helmet decals or a card for the user; the OVR number could pulse when it rises.
- [x] 1.65: the color-blind check. Measured (simulated protanopia, deuteranopia, tritanopia; Lab distance of the
  closest pair): the five receiver colors score 1.7 / 12.6 / 20.2, receivers 4 and 5 (blue, violet) being nearly
  one color for protanopia. Settings > Comfort > Color-blind friendly receivers swaps in white, orange, sky, blue,
  pink (13.2 / 26.2 / 25.4), shown as five numbered dots under the switch. W/L and goals already carry a letter
  or a tick as well as a color, so they were left.
- [x] 1.66: press and media-day answers carry what their tone does on the answer itself (Trust up; Hype up, trust
  in question; Follows you next game), on every question; the three-line legend under question one is one short
  line now (TONE_FX in js/career.js). Social's Mentions already shows the top six with a button for the rest:
  nothing to do there; what is left of its length is the header.
- [x] 1.67: on Upgrade a bought point counts up on its row, the row's bar slides, and the overall rating in the
  header counts and glows when it rises (data-cu / data-cb on the attribute rows and the hub's OVR).
- [x] 1.68: ten more milestones (35 in all: 40 points, 400 passing, 150 rushing, a balanced game, a win without
  a turnover, four takeaways, a win in rain, a win in snow, five wins in a row kept in S.ws, 100 games) and three
  more titles (Cannon, Red Hot, Centurion: 18 in all). Milestone cards put the picture beside the text, so 20 to
  earn is 1.8 screens at 390 (10 used to be 1.2).
- [x] 1.69: captions with the sound off. When the sound or the commentary is off (or the device will not play),
  booth.silent() in js/audio.js shows each line's words for as long as it would have lasted, with the booth's
  turn-taking (a bigger call cuts in, colour waits or is dropped); pa() captions the referee and the stadium the
  same way (paSilent).
- [x] Stock-take after 1.65 to 1.69: color-blind colors, tone effects on answers, counting upgrades, ten (closed 2026-11-30: superseded by later rounds)
  milestones, silent captions. Open: Social's header (chart into a tile), Milestones To earn at 1.8 screens,
  helmet decals or a card for the user, larger text on the start menu, a real-phone pass by the owner.
- [x] 1.70: Social's followers trend is one line (weeks, start, the line, now: about 60px shorter). A caption
  whose line was still on its way when a game ended no longer shows over the menus (found in this round's
  screenshot: a referee line sat on the career hub).
- [x] 1.71: a milestone earned and not yet looked at: the start menu's Milestones label says "new", the screen
  opens on Earned with the new ones first, outlined and marked New (S.fresh in js/milestones.js, cleared once
  the Earned part has been shown).
- [x] 1.72: Settings > Sound and more > Your team's touchdown celebration: Mix it up or one of the eighteen, for
  Exhibition and Season, where you run the whole side (SET.celeb, read in celebFor(); a career player's own
  choice on the hub still wins for him). That part of Settings is now 1.6 screens at 390.
- [x] 1.73 (the owner at 08:30: "i'm still not holding the football properly"): filmed, the quarterback in the
  pocket had both hands up beside his helmet and the ball floating at his chest, and a runner's carrying hand was
  up at his face mask. Both arms are now solved onto the ball (handTo): POCKET, CARRY and CARRYB in
  js/render3d.js. The pocket ball sits a little lower and further out (0.28 up, 0.3 out; it was 0.4, 0.27): this
  arm has no twist at the shoulder, so a ball held high and close can only be reached with the elbows by the ears.
  Not looked at: the hold on a scramble, a stiff arm (ball in the left), going down with the ball, the handoff.
- [x] 1.74 (the owner, after 1.73: "i still don't like placement, it has to be in the finger tips"): close up, the
  hand was in the middle of the ball (the wrist was put at the ball's side, so the palm sat inside it). Now the
  ball is held in the fingers: in the pocket the wrists are a finger's length behind its middle and level with it
  and the fingers close on its sides (POCKET further out, 0.34; curl 0.68); the throwing hand's contact moved from
  the middle of the palm to the knuckles (gripBall: 0.092 down the hand, tilted more to the fingers); the carrying
  wrist sits beside the ball, short of its point. Close-ups: tools/film.js with a crop of the middle of the picture
  (the camera cannot come nearer than 2.6 yards).
- [x] 1.75: the carry checked on a clear run, close up. 1.74's wrist beside the ball was too near the shoulder for
  the arm to fold to: put back at the ball's front point (as in 1.73). Settled, the hand is on the point with the
  ball at his hip under the forearm (the hand 0.42 below the chest mark, steady over 48 frames). For a quarter of
  a second after a catch the arms are still in the catch and the securing motion: that is not the carry.
- [x] 1.76 (the owner: "it has to be in the hands, there has to be a better way to do this"): the better way. A held
  ball is no longer put at a spot on his chest with the arms sent after it; it is put where the hands ARE, from
  the wrists as drawn that frame. In the pocket: half way between the finger pads of his two hands. Carried:
  against the finger pads of the carrying hand, on the side toward his ribs. Winding up and thrown: gripBall, as
  before. So the ball cannot be out of the hands whatever the pose or however the arms are easing between poses.
  gripBall takes a hand (k) now; the palm-normal version put the pocket ball outside the throwing hand, so the
  pocket uses the mid-point instead.
- [x] 1.77 (the owner: "improve more placement things for the game"): placement measured, not eyed.
  PG.r3d.holdOf(i) gives the distance from the drawn ball to a player's two finger pads; over a watched game,
  every settled hold is 0.13 to 0.14 yards (the ball's half-width: in the hand) in the pocket, on a run, after a
  catch, on a return, on the ground and in the replay. The outliers were the handoff: up to 1.24 yards between the
  ball and the back's hands. The quarterback now reaches both hands to the back's belly as he arrives (moveHandoff),
  and the ball at the give and in the two-hand celebration is between the hands (betweenHands). After: the gap at
  the moment of the give 0.11 to 0.58 yards on five handoffs (a toss, 4.3, is a throw), the back's worst frame 0.75.
- [x] 1.78 (the owner: "yes both", kicks and feet/stances; this is the feet and stances half, plus the center):
  PG.r3d.limbsOf(i) gives each shoe's height (ball of the foot and heel) and each finger pad's place. Measured
  over a watched game, before and after:
  feet under the turf by more than 3 cm, a man on his feet moving slower than 3 yards a second in a live play:
  linemen 60% of frames, defenders 56% (4 cm on average, 17 to 29 at worst) -> 0% (he is lifted by however far
  his lowest shoe is under: the end of poseFor);
  a set lineman's lower hand: 36 to 40 cm over the turf on average -> 15 cm (the pad is mid-finger: the tips are
  down) (bendToReach: he bends at the waist until the straight arm reaches);
  the center's hand to the ball before the snap: 50 cm on every kind of play -> 5 cm.
- [x] 1.79, kicks, the other half of "both". Measured with PG.r3d.limbsOf (now with toe positions), before -> after:
  kickoff: the kicker's body 1.6 yards from the tee and his toe never nearer than 0.45 when the ball left -> his
  toe 0.06 past and under the ball at the frame it leaves. The cause was a bug: the kicker's "drawn up to the ball"
  offset was set after the code that uses it and wiped at the start of the next frame, so it never applied.
  field goal: the kicking toe 0.12 wide of the ball -> under its middle at the frame it leaves (kickAt 0.18 to
  the side); the holder's hand 0.57 yards above the ball through the hold -> 0.3 from its middle, on its top (he
  leans until it reaches: bendToReach).
  punt: the ball hung in the air half a yard from the punter's hands -> between his hands (0.09) from the snap
  until he drops it; it drops onto his kicking foot (0.16 to that side) and he meets it with the leg rising.
  Kneeling men are not lifted by the feet-on-turf rule (a knee under 0.3 yards).
- [x] 1.80 (the owner: "keep going"): the punt measured and finished. With 1.79's numbers the toe swept under the ball
  0.3 low a frame early and the ball then sat still for a frame. The drop now ends where his toe is at the frame
  the ball leaves (0.92 out, 0.32 up): the toe is 0.17 behind and 0.19 under it one frame before and 0.35 past and
  0.07 over it at the frame it leaves, so the foot goes through the ball inside that frame.
  Tackles measured and left alone: through a tackle the tackler's nearer hand is 0.3 to 0.4 yards from the middle
  of the runner's chest, which is where the code sends it (each hand to a side of his hips, 0.3 out).
- [x] (superseded by the line above) The punt's last number is not measured: the toe was 0.19 behind and 0.21 under the ball one frame before it
  leaves with the drop ending at 0.24 high; the drop was then raised to 0.4 and the leg to 0.8 at contact, and no
  punt came up in the next measuring run. Check it: toe against ball at the frame it leaves, and film it.
- [x] 1.81: 1.78's feet-on-the-turf lift made men bob, the thing its log said was not checked. Measured (limbsOf
  now gives the lift): 23.8 jumps of over 2 cm in every 1000 player-frames, 14 cm at worst. The lift is eased
  (up at 16 a second, down at 2.5): 0.7 per 1000, 5.6 cm at worst. The price: a slow-moving man in a live play
  has a shoe more than 3 cm under on 2.8% of frames (0% with the snap lift, 56 to 60% before 1.78).
- [x] 1.83: a check of everything at the end of the morning. A.menus at 320 (87 screens), 390 (61) and 440 (59):
  one finding, the new-milestone card's text under contrast while it faded in (the fade removed, the pop kept).
  Catches measured: the receiver's nearer hand 0.2 to 0.48 yards from the ball on its last frame in the air (it
  covers 0.33 a frame): left alone. No interception or field-goal snap came up in that run.
- [x] 11:27, the last check before noon, nothing to fix and no release: A.play exhibition, season and career at
  320 (52, 54 and 57 layouts) and 390 (46, 56, 55) with no findings; a chaos season played to its end with nothing
  bad; the engine fingerprint unchanged. The live site is 1.83.
- [x] Not measured yet: a defender's hands at an interception, the chain crew and (moved to the night loop, items 3 and 4)
  pylons, the long snap's arrival at the holder.
- [x] Placement still to measure the same way: the ball on the tee and the kicker's foot, the holder's hands and (moved to the night loop, items 3 and 4)
  the ball, the center's hands on the ball before the snap, a receiver's hands and the ball at the catch, a
  defender's hands at an interception, hands on the turf in a stance, feet on the turf (sinking or floating),
  the chain crew and the pylons, a tackler's hands on the runner.
- [x] 1.82: screen readers hear the game: the banner (Touchdown, First down), the toast and the down-and-distance
  line are live regions, the field canvas has a name and the 3D one is hidden from them. Larger text now reaches
  the start menu (type sizes only; the layout stays fitted). Focus rings were already there (css line 30).
  With Larger text at 320x568 the start menu scrolls by 73px and two bottom-bar buttons are 38 and 41 wide.
- [x] Next in the rotation: interface polish, small details, customization, accessibility (pinch zoom is off in (closed: done above; pinch zoom is item 2 of the night loop)
  the viewport tag: needed for play, but it blocks zooming the menus).
- [x] (done above) accessibility (larger text on the start menu; focus rings), interface polish, small
  details, customization.
- [x] (done above) customization (helmet decals or a card for the user), accessibility (larger text on
  the start menu; focus rings for keyboard and controller), interface polish, small details.
- [x] (done above) small details, customization (helmet decals or a card for the user), accessibility
  (larger text on the start menu; focus rings for keyboard and controller), interface polish.
- [x] (done above) interface polish (Social's header), small details, customization, accessibility.
- [x] (done above) accessibility (captions with the sound off), interface polish (Social's header: chart
  into a tile; Milestones To earn at 1.8), small details, customization (helmet decals or a card for the user).
- [x] (done above) customization (helmet decals or a card for the user), accessibility (captions with
  the sound off), interface polish (Social's header: chart into a tile), small details.
- [x] (done above) small details (OVR pulse, hub tab dot), customization (helmet decals or a card for
  the user), accessibility (captions with the sound off), interface polish (Social's header: chart into a tile).
- [x] (done above) interface polish (Social's feed, press legend), small details (OVR pulse), customization
  (helmet decals or a card for the user), accessibility (captions with the sound off).
- [x] (done above) accessibility (color-blind check of route and W/L colors, captions with sound off),
  interface polish (Social's feed, press legend), small details, customization.
- [x] (done above) customization (helmet decals or a card for the user), accessibility (captions with
  the sound off; a color-blind check of route and W/L colors), interface polish (Social's own feed, 2.2 screens;
  the press legend), small details (a pulse on the OVR number when it rises; the hub's tab dot).
- [x] (done above) small details (followers and hype counting, a pulse on a new high), customization
  (helmet decals or a card for the user), accessibility (captions with the sound off; a color-blind check of
  route and W/L colors), interface polish (Social's own feed, 2.2 screens; the press legend).
- [x] (done above) interface polish (the reaction feed, Social), small details (followers and hype
  counting, a pulse on a new high), customization (helmet decals or a card for the user), accessibility (captions
  with the sound off; a color-blind check of route and W/L colors).
- [x] (done above) accessibility (larger game buttons, or captions with the sound off), then interface
  polish (the reaction feed, Social), then small details (followers and hype counting, a pulse on a new high).
- [x] Small details next: look for moments with no feedback (a tick, a pulse, a count-up on XP and followers),
  empty states (Hall of fame, Daily when all done), the legend text on the press screen. (done: see the road plan loop of 2026-11-30, item 7)

### Madden gaps loop 2026-11-29 (the owner at 23:58: "work non stop on the roadmap now", after the research report on
### what Madden 27 has that PocketFootball does not)
Work from the top, one item a round, shipped as its own version. Real NFL rules first; original names and look only;
a change to how games play must keep `H.fingerprint()` unchanged (new random things roll their own dice or stay off
in tests) or be judged with `H.sim` against the old version. Audit at 320x568 and 390x844 before every push.
- [x] 1. A FLAG slot in the scoreboard: when a flag is thrown, the bar's last cell says FLAG in a penalty color
  until the call is announced. Done in 2.4: the down cell turns into a red-orange FLAG tag (no yellow) from the
  moment a flag is thrown in a live play until the call's banner is gone, and for every called flag.
- [x] 2. Wind: a speed and direction for outdoor games (none under a roof), shown as a small arrow; it carries field
  goals, punts and deep balls, the way the NFL's windy games go. Done in 2.5: rollWind (own dice; median about 6 mph,
  one game in six 15 or more, 4 more in rain or snow; none indoors, in sims or in tests unless PG.dbg.windOn). A field
  goal plays a third of a yard longer or shorter per mph behind or into it, plus a crosswind cost; punts and kickoffs
  carry or hold up and drift; a long ball into or across a wind of 8 or more loses a little quality. Arrow and speed
  by the pause button (from 5 mph), and on the matchup card.
- [x] 3. Weather that changes during a game: rain or snow that starts, builds or stops at a quarter break, said by
  the booth; snow piling up on the field and on uniforms. Done in 2.6 (first part): weatherTurn at each quarter
  break, 10% a break (about a quarter of outdoor games): clear to rain (or snow where cold), rain to clear or snow,
  snow to clear; the wind picks up 3 to 7 mph with it; fumble, catch and kick effects follow; the field, the
  lights, the uniforms and the sound change with it; a note says so. Left: the booth has no recorded line for it
  yet, and snow does not pile up on the turf over a game.
- [x] 4. A weekly recap in Season and career: MVP race, player of the week, stat leaders, injuries. Done in 2.9
  (first part): PG.honors.recapHtml: each conference's offensive and defensive Players of the Week, the MVP race
  (from week 4: passing yards and TDs weighed by the team's record) and the leader in passing, rushing, receiving
  and sacks. Season shows it after each regular-season result; a career shows it once a week as the hub opens.
  Left: injuries (no league-wide injury data yet), and a career player's own line in the race.
- [x] 5. A halftime report: an impact player on each side and the playoff race, on the halftime screen. Done in 2.10:
  a Report part first on the halftime sheet: each side's impact player of the first half (playerOfGame per team) and,
  in Season or a career in the full league, the conference's playoff picture as the week began (seeds 1 to 7 and the
  first two out, PG.league.race, passed in as o.race).
- [x] 6. Hot and cold players: a run of good plays warms a player up (a small boost and a mark by his name), a run
  of bad ones cools him down. Done in 2.12: formAdd in credit() (completions, TDs, big gains, sacks, takeaways up;
  incompletions, picks, stuffed runs down), fading 10% a snap; hot at +3, cold at -3, back past +-1 to lose it;
  hot or cold is +-3 on every rating and +-2% speed (mkP), a note when it happens, and an orange or blue badge on a
  receiver's letter. Played games only (PG.dbg.formOn for tests): three test games had four or five players hot at
  some point and now and then one cold.
- [x] 7. Special-teams fakes: a fake punt and a fake field goal in the play call on fourth down. Done in 2.17: Fake
  Punt (the punter throws: gunner's out, a go, the tight end to the flat), Fake Field Goal (the holder throws) and Fake
  FG Keep (the holder runs), cat 'fake', lined up exactly as the kick (setupPlay look), listed under Special. The
  computer fakes about one kick in thirty on fourth and three or less (Math.random, off in sims and tests). Left: the
  holder stands instead of kneeling before the snap of a fake field goal (an earlier pose branch wins).
- [x] 8. Career goals by stage: backup, starter, star and veteran each get their own goals. Done in 2.18: chapter()
  sets the season's stage when it starts (veteran from 31, backup when not the starter, star from 85 OVR, else
  starter) with three goals each (the job, good grades, a touchdown; yards, wins, the playoffs; big yards, A grades,
  the title; a career-yards mark, steady grades, one more title), yards scaled by games and quarter length; 500 XP a
  goal, paid with a banner on the hub; shown as a card under the next game on Home.
- [x] 8a. (The owner, 2026-11-30: "recall i want u to be able to choose whether u are a backup qb, undrafted, or high
  first round pick etc".) Choose how a career starts on New career: the combine and the draft as now, a top-five pick,
  a late first-round pick, a day-three pick, undrafted, or a veteran backup (older, a little better, behind a starter).
  The team can be picked or left to the draft order; trust, role, contract, bonus and age follow from the start.
  Done in 2.20: STARTS and startAs in career.js. Top-five and late-first go through the draft show (draft(grade,
  team): a named team moves to that pick); day-three (a strong team, trust 34, 3 years at 0.9, +250 XP), undrafted
  (a middle team, trust 40, the minimum) and veteran backup (age 27, +4 on every rating, a strong team, trust 28,
  2 years at 1.8) go straight to the hub.
- [x] 8b. (Same message: "add more customization to the player".) More for the player's look and make-up: height and
  build drawn on the field, eye black, a play-call wristband color, a throwing style (quick release or over the top),
  and a nickname the booth's captions and the feed use. Done in 2.22: Your look on the career hub opens with a
  nickname box, a height stepper (6'0" to 6'6", with the weight it gives), build (lean, standard, strong) and the
  throwing motion; eye black (stripe or bold) and the wristband color join the gear rows. render3d.js bodyOf scales
  the figure (field and portraits; the default portrait is byte-for-byte the 2.21 one), eyeblk/eyewide are new
  optional head parts, TH_STYLE changes the wind-up time and arm slot. The nickname goes on the broadcast cards, a
  caption-only booth line after his touchdown passes (capSay waits for a gap) and about 40% of feed posts (with
  hashtag-safe forms). All drawing and words: no play changes.
- [x] 8c. (Same message: "more to the career mode chapters".) More chapters and more to each: a rookie camp battle, a
  contract year, the franchise quarterback, a comeback season after a bad or injured one, and mentoring a rookie as a
  veteran; a chapter card when the season opens and a short chapter summary when it ends. Done in 2.23: chapter()
  tries camp (first season, under 26, not the starter: the job by week 6), comeback (after a season of six games or
  more graded under C; the game has no season-ending injuries, so a bad season is the trigger), mentor (31 and over,
  even ages: a named rookie asks for help most weeks, five weeks of it is a goal; the 'men' effect), veteran,
  contract (last year of the deal as the starter), backup, franchise (85 OVR in a third season or more with one team),
  star, starter. A new season opens on the chapter's card (#chgo; the player in the team's kit, a line, the three
  goals); when it ends, Home shows how it went (Done or Missed for each, a verdict, the XP) and C.hist keeps the
  chapter's name. Test tools tap #chgo.
- [x] 9. A career legacy score: skill, trophies and fame as one number, with where it ranks among the league's
  all-time greats. Done in 2.26: legacy() in career.js, out of 1,000 (skill 400: peak OVR, career yards and TDs;
  trophies 350: titles, MVPs, other honors, trophies; fame 250: followers, records held, Players of the Week). Ranked
  against forty invented greats (960 down to about 400, the same names every time) and every career retired to this
  device's hall (each new one keeps its legacy). Shown at the top of Stats > Season and on the retire screen, with
  the two names above and below you.
- [x] 10. Getting cut: a long bad stretch as a backup can get the player released, with a way back from the
  practice squad. Done in 2.27: three regular-season games running as a backup under 25 trust (C.lowRun; the coach
  warns after two; not a first-round pick in his first two seasons) releases him (C.cut). showReleased offers three
  practice squads (teams playing that week, needier first); on the squad (C.ps) the next-game card has Practice
  (+3 trust) and Sim the week (psWeek: the team's game is simulated without him, +3 trust on the scout team, a news
  line). At 40 trust he is promoted to the active roster (trust 30, the minimum deal). The squad deal ends with the
  season. Test tools sign and sim through it.
- [x] 11. Abilities you can see: a small "ability on" mark when an equipped ability changes a play, and a pre-snap
  pressure read for a quarterback with the right ability. Done in 2.28: the equipped abilities go into the game
  (x.perks); abilityOn() puts the name in a violet pill over YOU for 1.8 s: Escape Artist on a missed tackle,
  Wheels on a ten-yard run of his own, Quick Release on a completion with a rusher within 2 yards at the release,
  Pinpoint on one into a window under 2 yards. A fifth QB ability, Blitz Reader (+2 throwing), puts a red mark over
  every rusher who is not a lineman before the snap (only once the defense's call is in). Words and marks only.
- [x] 12. Coverage calls before the snap: press or off, and a double team on the best receiver. Done in 2.29: on
  the defense's pre-snap pad (Exhibition and Season), Cushion cycles as called / Press (man corners walk up to a
  yard; at the snap a jam, won on coverage against route running, holds the receiver half a second, lost leaves the
  corner a step behind) / Off (seven yards, keeping the cushion for the first two seconds); Double sends the free
  safety over the top of their best receiver, leaving the deep middle. Keys Y and U, pad X and Y. G.cov is set only
  by a player (PG.dbg.covAll in tests). 40-game sims with every snap called: none 68% / 14.2 yards a catch / 5.0%
  sacks / 36 points; press 68% / 13.2 / 6.3% / 35.7; off 68% / 14.1 / 4.9% (3.4% picks) / 36.9.
- [x] 13. Tackle choices: hit, cut, dive or wrap, each with its own risk. Done in 2.30: Wrap and Cut join Dive and
  Hit on the defense pad (keys Y and I, pad LB and RB). tackleKind() in 08 is a lunge (s.dive) carrying wrapT or cutT:
  Wrap reaches 1.25 yards, +0.28 to the tackle, never a fumble, a quick recovery if missed; Cut reaches 1.5, +0.22,
  beats stiff arms and lowered shoulders, is hurdled and stepped past (x0.75 on a juke), and a miss leaves him on the
  turf for 1.5 s. Only a player calls them (the fields are wrapT/cutT: a receiver's route break already uses p.cut).
  The play clock's low badge was darkened to pass contrast.
- [x] 14. Holiday games: Thanksgiving, Christmas and late-October games get their own look and lines. Done in 2.31:
  PG.holiday(year, week) finds Halloween weekend (the Sunday from Oct 25 to 31), Thanksgiving (the week of the Sunday
  after the fourth Thursday: played that Thursday) and Christmas (the week of Dec 25: played on the day). Career and
  Season put it in the game's env; the career's next-game card gives the holiday's date and name; Thanksgiving is an
  afternoon game unless it is the primetime one. In the game: a colored line on the matchup card, every fourth
  board on the padded wall in the day's colors (rust; green and red; purple and orange), and a caption-only booth
  line after the kickoff. Left: recorded holiday commentary (the voices have none yet).
- [x] 15. A coach mode: call the plays and the computer plays them. Done in 2.32: Exhibition's new "You" row (Play /
  Coach, kept in SET.coachX). G.coach (never with a locked career player): userP and userOnD are false, the computer
  snaps, throws, runs, tackles, kicks off and kicks field goals and punts (no kick meter, no onside question), the
  defense has no selected man, and the pad is Fast fwd alone; the play sheets, fourth-down calls, time outs and
  challenges stay yours. Skip drive is off (a coach sees every play he calls). Left: the same for Season mode.
- [x] 16. (The owner, 2026-11-30: "also allow me to choose the defense plays for when the opposing side has the ball add
  that to the list".) Done in 2.8: in a career the other side's drives are still watched, but before each of their
  snaps the defense sheet comes up (the filter for zone, man or blitz too); "Coach calls it" on the sheet hands it
  back, and Settings > Rules > "Call the defense in a career" turns it on or off. Exhibition and Season already had it.
- [x] Open, found by the audit and older than 2.4: the career hub's Season tab reports ".sub runs off the game
  column by 59px" at the bottom of the page, and Social's like buttons can sit under the sticky tabs when scrolled
  to the end The same at 320 wide on the Upgrade tab (the sticky tabs over the last row when scrolled). Done in
  2.33: both were the audit misreading. The sub-tab rows (Stats, Season, Social's feed filter, Season mode) carried
  the class "sub", the in-game scoreboard's second row, which the audit keeps inside the game column: scrolled up,
  they "ran off" it. They are "subt" now (they look the same). And a control scrolled under the hub's sticky tabs
  was called blocked: the audit now treats a bar pinned to the top as it did one pinned to the bottom (scrolled
  past, while the list can still scroll back). Every hub tab, top and bottom, and Season mode: clean at 320 and 390.

### Finish loop 2026-11-30 (the owner at 13:40: "work on all this easiest to hardest and do not stop until u are done
### fully and fully polish the game up and ready"; one item a round, easiest first)
- [x] 1. Screens still long or unchecked: the post-game reactions, Milestones once all are earned, Daily challenges,
  free agency, awards. Each under about 1.5 phone screens where it can be, audit clean at 320 and 390. Done in 2.34:
  at 390x844 Milestones > Earned with all 35 is a badge grid, 4 a row (2.3 to 1.4 screens); contract offers are one
  tight card each with small Sign / Ask more beside the bonus (2.1 to 1.3); Daily's empty lower half shows your week
  (the streak's days lit) and the next four Legacy levels with what each brings. The reaction feed opens on Top at
  0.95 screens and awards night is 1.0 (1.1 revealed): left as they are.
- [x] 2. Difficulty sliders: pass coverage, computer accuracy, fatigue and the like, on top of the three levels
  (Settings; sims keep the defaults so the fingerprint holds). Done in 2.35: Settings > Game > Sliders, 0 to 100 by
  tens, 50 as before: their passing accuracy (aim error and balls off target, x1.45 to x0.55), their pass coverage
  (reaction to your throws x1.25 to x0.75, your green window x1.2 to x0.8, picks x0.65 to x1.35), their tackling
  (-0.12 to +0.12 on every try), your fatigue (sprint drains x0.5 to x1.5, refills slower). sld() is 0 in sims, camp
  and test runs unless PG.dbg.sliders. Nine seeded games each at 0 and 100: their completions 67% / 73.5% (50) /
  75.7%; your points 20.9 / 17.7 / 15.6 for their tackling. The coverage one barely moves the test bot, which throws
  near-perfect balls (93 to 96%); it is felt through the narrower green.
- [x] 3. Remappable controller buttons (and keys): Settings lists each action and the button it is on; press a
  button to move it; a reset. Done in 2.36: Settings > Game > Controls. Controller: the eight buttons A B X Y LB RB
  LT RT, what each does, and the button now playing it; tap one, press the new one, the two swap (SET.pad, read
  through in pollPad, so the field buttons, the receivers' letters and How to play show the new layout). Keyboard:
  21 action keys (SET.keys; Space, Shift, arrows, W A S D, 1 to 5, P, Esc and zoom stay put and are refused). Back to
  the usual layout per tab. Checked with a faked controller: A and B swapped, the Snap button reads B and B snaps.
- [x] 4. Practice mode: pick a play and a coverage, run it as often as you like on a field, no clock or score. Done
  in 2.37: Training camp > Free practice. Pick your side, their coverage (Mix or ten named ones) or their offense
  (Mix, runs, short passes, deep passes), and the spot (own 25, midfield, red zone, goal line); every rep is first and
  ten there, you call any play from the usual sheet, players walk back between reps (tween on for practice). The
  scoreboard says Rep N and a line of yards and completions (stops on defense); pause and End practice for the reps,
  one tick each and the last twelve listed, with Practice again or Change setup. Engine: G.drill.prac, drillSpot,
  pracCalls in begin().
- [x] 5. Pile-ups: no man more than about 10 cm inside another while defenders dive on and as the runner gets up
  (measured with PG.r3d.beside over the stagings). Done in 2.38: pushOut() at the end of poseFor. A man within four
  yards of a downed ball carrier (not the carrier or the tackler) is moved sideways out of the runner, the tackler and
  the men under him on the pile, line by line (trunk, thighs, shins, neck and helmet): as far across the ground as
  clears each overlap at the height the two lines are apart, all of them summed, or straight back from that man's
  middle when they pull opposite ways (feet either side of a helmet); six passes. The step is kept from frame to
  frame (f.pox, f.poz, let go at 1.5 a second and found again) and eases away over a second when the tackle is over.
  On his feet he steps at 3 yd/s plus half his speed at most; going down or getting up off the pile he is not held
  back. Measured over 12 moments from 0.4 to 2 s, 156 stagings each: more than 10 cm inside another man in 113 of
  1872 before (worst 43 cm), 5 after (worst about 15, standing men next to a runner getting up). In a rendered test
  game (35,000 man-frames) 0.3% of frames step a man more than 5 cm, at most 14 cm on his feet. Left: the 5.
- [x] 6. Create a play: draw routes for the receivers on a card, name it, keep a book of your own plays, call
  them in games. Done in 2.39: js/playbook.js. Training camp > Your plays: a library of cards (the book's own art),
  New play, up to 24. The editor: a name, the nine formations, a field 8 yards behind the ball to 34 beyond; tap a
  receiver and drag (from him or anywhere) and his route follows, kept as its corners (at most six points); tap him
  again to clear it; the rest stay in and block. Saved routes go into PG.data.ROUTES as u_<id>_<role>, measured
  from his spot with inside as positive, so a flipped call mirrors them; the call is short or deep by its deepest
  point. The play sheet has a Mine tab when you have any (offense, not a career quarterback's sheet); Free practice
  runs them. The play sheet's tabs scroll on a 320-wide phone (seven of them would be under 44 px each).
- [x] 7. The form tackle as one paired move for tackler and carrier. The pairing itself (wrap, drive a stride on
  together, fall together) was built on 2026-11-13 (round 5 of that night). Measured again over 7 angles and 7
  moments with PG.r3d.tackle and fixed in 2.40: as the runner got up his body sank through the turf (up to 58 cm at
  1.2 s: the kneel and stand blend was laid over the pose after the ground check, so the check now runs again after
  it); tackled from behind, face down, his ball arm and elbow went 15 to 17 cm into the grass (the carry hand is kept
  on the turf and the ground check runs after the carry). Now nothing under the turf at any angle or moment; the
  hands stay 5 to 10 cm from the runner through the fall. Left: at the very hit (0.15 s) the tackler's chest is 8 to
  15 cm into the runner's; pushing him clear broke the wrap (hands 20+ cm off), so it stays.
- [x] 8. Head to head online: phone to phone with PeerJS and a join code; the host runs the game, the guest plays
  team 1 from the host's snapshots. Part 1 done in 2.41 (two coaches): js/versus.js (lobby, code, PeerJS or a
  same-browser channel on the test page) and src/game/13z-net.js (netHost/netGuest, netCall: both sheets up,
  begin() when both have called; delta frames of P, ps and G at 20 a second; the guest's sheet; leave and lost
  link). Played whole games tab to tab, and a few plays over the real PeerJS link. Part 2 done in 2.42: the friend
  plays team 1 live. inp2/INP and PV (01); userP, userOnD(t), canPass(t) and manual() per team; G.sel2 picked and
  steered like G.sel; the friend's presses carried out as team 1's (asGuest/actG: snap, throw with the hold time
  measured on their phone, away, pump, juke/spin/power/hurdle, switch, dive, wrap, cut, hit, strip); their buttons
  are the host's padKind2() sent each frame (G.pad2, plus G.bands for the green on their ring); their camera is the
  same view from the other end (frameCamera mirrored), their scoreboard and play label their own. Checked tab to
  tab: their Snap snapped; held 0.8 s, their throw went to their receiver inside the green and was caught; their
  stick ran their defender at full speed and their Dive dove. Left: sound on the friend's phone, the toss and the
  halftime screen for them, their audibles and time outs.
- [x] 9. Franchise mode: run a whole team for seasons: roster, contracts and cap, the draft, free agency, depth chart.
  Done in 2.43: js/franchise.js, on top of Season mode (New season > Front office > Franchise). The 53 are saved with
  the season (S.fr.men: rating, age, potential, number, salary, years, depth order). Cap $279.2M (the NFL's 2025).
  Office tab: payroll, room and count; Depth chart by position (▲ to move a man up, Best men first, All positions);
  Contracts by pay with Release (a year of dead money). Before every game the depth chart's starters are the men on
  the field and the team's rating is theirs (apply). Off-season on "Start season N": a year older (young men grow
  toward their potential, the old slow down), retirements, deals run down (expiring ones off the books); Re-sign
  (Keep at his price or Let go), Free agency (36 men; each signing, three others go elsewhere), a seven-round draft in
  reverse order of the standings with the champion last (the board best first, a position filter, Draft the rest for
  me), Cuts to 53 (and up to each position's minimum); then the chart best men first. Checked: a season played to
  17-0, the whole off-season clicked through to season 2 with 53 men and $33M room, a season-2 game; audit clean at
  320 and 390 on the Office tab and every off-season page; a plain season, fingerprint (fresh page), H.exh, X.exh,
  IM skip clean. Left: the other 31 teams' rosters stay generated (they do not trade or sign your cuts).
- [x] 10. A better-built body for the players (a smoother, jointed model), its own project. Part done in 2.44: the
  limbs were already sculpted (biceps, triceps, deltoid, quads, hamstring, calf, elbow and knee caps); what read
  wrong was build: thin arms under the pads. Arms, sleeves, elbows and wristbands a seventh thicker (ARMK), gloves
  6% bigger, on both models; looked at in the studio strip and from the game camera. Not done: one continuous
  skinned body in place of the parts. It would mean a new mesh, a skeleton bound to the joints, and a check of every
  pose and the phone frame rate; left for the owner's say, since it risks the look the game has now.
  The owner said to go on with the list (16:41). Done in 2.47 as one skin over the joints rather than a new mesh:
  the elbow, the knee and the top of the thigh are shared between the two bones either side (two-bone blending in
  the players' vertex shader: each vertex's share in a new pgSW attribute, the other bone's pull handed over per
  figure as three rows of instanced attributes in the game and as uniforms on the studio figure), with the blended
  point put back out to its own distance from the joint so a bend does not pinch. The balls at the joints keep no
  share, so they stay round on the outside of a bend. Upper arm, forearm, thigh, the pants' stripe and shin; the
  ink outline bends with them. A bent knee or elbow is now one curve instead of two tubes into a ball. Checked:
  studio strips and kneel/crouch stills with the skin off and on (PG.r3d.skin), in both looks; game frames from a
  watched game (near model, outlines); 4,500 drawn frames with no console errors; render time the same within
  the noise of a hidden pane; fingerprint unchanged. Not on a real phone.
- [x] 11. A last full polish and bug pass over every mode; then the loop ends. Done in 2.45: the screen checker over
  every menu (61 screens at 390x844, 85 at 320x568) after two stale steps in it were fixed (careers have no position
  to pick since 2.19; a new career opens on its chapter card); it found the banner's small line drawn in dark ink on
  its dark tag on the career screens (now light, always). Then play checks: a career (3 games), a season with
  playoff ties to overtime, all three camp drills, the impatient player skipping, mashing and flipping, exhibitions
  with the rough player: all clean; a rendered game with no errors. Not settled: the ball check's 105 frames in one
  touchdown celebration with the ball half a yard from both hands at chest height (rising 0.5 to 0.9 yd). It looks
  like a celebration that holds or tosses the ball away from the hands, but which one was not pinned down (they are
  drawn at random): to look at with SET.celeb fixed. Settled in 2.47: from a real touchdown, all eighteen celebrations
  were run on the scorer for 3.5 s each; only the Spike has the ball off every hand, from 0.62 s on, when it has
  been slammed into the turf and bounces up and away (as designed). tools/ballcheck.js now counts that ball as in
  the air (PG.r3d.spiked).
  Item 10's single skinned body is left for the owner's say; the loop ends here.

### Road plan loop 2026-11-30 evening (the owner: "continue with road plan")
What the plan still had open once the finish loop was done, easiest first; the older "Next ideas" (injury carts,
the all-star game, the record book, the roof) were built long ago and are ticked here. Voice items stay out: new
lines need new recordings.
- [x] 1. Fake field goal: the holder kneels before the snap. Already so (checked 2.50: the holder sits at 0.56 with
  both knees bent, like the real kick).
- [x] 2. Coach mode in Season. Done in 2.50: Play / Coach on the next-game card (S.coach, kept in the save); the
  button reads Coach game; startGame gets coach. Checked: a coached season game played to its end, the week moved on.
- [x] 3. Your own line in the weekly MVP race (a career). Done in 2.50: career meRace() (a passer by yards / 20 +
  TD x 4; a back or a receiver by yards from scrimmage / 15 + TD x 6; a defender by tackles, sacks and takeaways),
  weighed by the team's record like the rest; shown in the top three, or under them with your place.
- [x] 4. Snow builds up during a game. Done in 2.50: snowStep: a dusting at the start (0.3) that thickens with the
  game clock to a full cover by the fourth quarter, in tenths (the turf is painted again only when it steps); snow
  that starts at a quarter break begins its own. uSnow follows it.
- [x] 5. Play a friend: sound on the friend's phone, the coin toss and the halftime screen for them, their audibles
  and time outs. Done in 2.51: snd and vo on the host also queue the call (netSfx) and it rides the next frame (m.sfx),
  played on the friend's phone. The friend's side is the visitors, so they call the toss, as the NFL does (T.net:
  netToss asks them, tossAns answers; the side that wins chooses, on whichever phone that is; the result is a note on
  theirs). Halftime: netHalf sends the stats and scoring, and their phone shows its own halftime sheet until the next
  call sheet. Audible and Flip on their offense, Audible on their defense (audibleG, their own standby list from the
  play they called); Time out on their pad after the whistle and on their call sheet; the computer no longer calls
  team 1's timeouts in head to head. Checked tab to tab: their call (heads, won, receive), the result note, the booth
  and the sounds on their phone, an audible (Slants to HB Draw), a timeout (3 to 2), their halftime sheet.
- [x] 6. Franchise: the other teams sign your cuts and the free agents you pass on. Done in 2.52: franchise leave():
  a man who leaves you (released, let go, cut, a free agent you passed on) is signed by another team when he is 66 or
  better (weaker teams bid more often; own dice), for one to three seasons (F.around); rosFix puts him in that team's
  lineup for your games against them, in the slot of its weakest starter at his position when he is better (startGame
  fix1). Office > Moves lists where everyone went; a release or a cut says it in its note. Checked: twelve stars
  released, an 87 end starting at DE1 for the team that signed him; a whole off-season clicked through (20 moves, 14
  teams); the Moves list audit-clean at 320; fingerprint unchanged.
- [x] 7. Small details: moments with no feedback, empty screens. Already done when looked at (2.52): the empty Hall of
  fame has its note and three placeholder cards, Daily when all is done shows the week and the next levels (2.34),
  XP, followers and hype count up (1.63), and the press screen's tone legend sits on each answer. The loop ends here;
  left only for the owner: playing it on real phones (head to head over the real link included), and the voice
  items, which need new recordings.
- [x] 8. (The owner, 2026-11-30: "make sure the first game ever for every player is a tutorial game, which u can play
  over and over if u need, make sure its somewhere easy to locate and is replayable and is the first game but research
  for it and make it very good, basically explaining all controls and set up for things etc in simple ways for new
  players".) A tutorial game: the first thing a new player plays, replayable from the start menu, explaining every
  control and the setup of a play in plain words. Done in 2.53, from the research on game tutorials (teach by doing, one thing
  at a time at the moment it is needed, a short explanation then the real thing at game speed, nothing to lose,
  skippable, replayable, a reference to go back to; Madden's Skills Trainer works the same way). src/game/13y-tutorial.js:
  a real game on the easiest level with no flags, starting at your own 25 (no toss or intro). Coach cards, each a small
  picture, a heading and one or two plain sentences, the game waiting underneath on a light backdrop: your first game
  (touchdowns and downs), picking a play, the snap (red until set), a run (drag, Sprint, Juke, Spin), a pass (hold the
  letter, the green, longer for farther), downs (2nd & 6), a jump ahead to a 37-yard field goal once you have run and
  thrown (or after six snaps), kicking (the snap goes on its own, swipe or Kick), your kickoff, picking a defense and
  defending (the ring, Switch, chase, Wrap, Dive); keyboard or controller keys shown when you use them. Three
  defensive snaps later: "You're ready", the six controls in pictures, Start a career / Play it again / Menu. Found:
  a Tutorial tile on the start menu (Start here, or Play it again any time), a button at the top of How to play, and
  for a new player (no tutorial, career, season or drill yet) the menu's New here card and, the first time they open
  Career, Season or Exhibition, "Your first game is the tutorial" with Play the tutorial or Skip it. Skip tutorial on
  every card. Checked: every lesson in order by hand on the test page, a full run to the end screen, the first-game
  prompt from clean storage, audit clean at 320 and 390 (only the modal backdrop's by-design covering), fingerprint
  unchanged, IM skip clean. Not played by a new person.


### Night loop 2026-11-30 (the owner: "continue with roadmap", once the road plan loop was done)
What is still genuinely open, easiest first. The stale stock-takes above were closed with a pointer each.
- [x] 1. Tidy: the old unchecked notes closed or moved here.
- [x] 2. Menus can be pinch-zoomed (the viewport blocks zoom for play; it stays blocked in a game only). Done in 2.54:
  zoomable() in toMenu and startGame swaps the viewport tag (max scale 1 and no user scaling in a game, which also puts
  a zoomed page back to size) and html.zm lets #app and .menu take a pinch. Checked: the tag and class switch both
  ways. Not tried on a real phone.
- [x] 3. Placement on kicks, measured: the long snap's arrival at the holder or punter, the holder's hands and the
  ball, the ball on the tee and the kicker's foot. Measured frame by frame (finger pads and the line of each shoe
  against the ball, tools as in .t, kept out of the repo). Field goal before: the snap came 0.49 from the holder's
  hands and his finger stayed 0.24 to 0.33 over the ball (he knelt upright, his lean capped at 0.75 and his wrist
  aimed 0.16 over the ball's middle). Done in 2.54: he sits back on his heel (pelvis 0.5), may lean to 1.3
  (bendToReach's new limit), reaches both hands to the ball while the snap comes (0.14 at the catch), then his wrist
  0.2 over it, so the fingertip rests on top (0.13 at the kick). The kicker's foot meets it (0.07). Punt: caught at
  0.07, held, the foot meets the drop at 0.06: fine. Kickoff: the kicking foot's line passes 0.19 from the ball's
  middle as it leaves the tee, the shoe's width and the ball's girth between them: contact, left as it is.
- [x] 4. Placement elsewhere, measured: a defender's hands at an interception, hands on the turf in a stance, feet
  on the turf (sinking or floating), a tackler's hands on the runner. Feet (PG.r3d.gait, 2 to 9.5 yd/s, forward, back
  and sideways): sinking 0.2 cm at most, sliding under 2 cm: fine. Stance: the linemen's fingertips hung 0.16 yards
  over the turf (the wrist aimed at 0.145 of his height); done in 2.54: aimed at 0.07, the fingertips rest on it
  (0.038 on all eight, a fingertip's own thickness; looked at from the side). Catches: on the frame of the catch the
  ball stayed where it flew while his arms began to pull it in, 0.3 to 0.6 off his hands for a frame or two (one
  1.5); done in 2.54: a caught ball is in his hands on that frame (0.14 to 0.2 through every catch measured).
  Interceptions go through the same catch (ps.turnover): none came up in two watched games. Tackler's hands: 5 to
  10 cm (2.40).
- [x] 5. The handoff float the ball check still finds (the ball off every hand for a few frames of a give). The
  engine gives at up to 1.3 yards; drawn at once, the ball crossed that air to the back's ribs: four frames over 0.42
  from both men's hands, up to 1.1. Done in 2.56: giveOf (render3d) keeps it in the quarterback's hands, reaching to
  the back's belly, until the belly is within 0.35 of them (0.3 s at most), then it goes into his arms in 0.06 s.
  Pitches, tosses and jet gives as before. Measured (seed 4242, three gives): at most one frame at 0.46 to 0.47.
- [x] 6. The tackler's chest 8 to 15 cm into the runner at the hit (2.40's leftover). Measured again (PG.r3d.tackle,
  five angles): 16 to 23 cm at 0.1 s, 8 to 15 at 0.15, gone by 0.2. Done in 2.57: for the first instant of the fall
  the man hit gives ground along the hit (0.33 of his height at most, eased in and out, the standing-room ease at
  12/s), and the tackler's hands follow the man they hold: worst 12.8 cm, hands within 10 cm. 0.4 cleared it to 8
  but put a man beside the tackle 25 cm into the runner (besideSweep), so 0.33 (the sweep 2.3, as before).
- [x] 7. League-wide injuries in the weekly recap (2.9's leftover). Done in 2.58: honors.injuries(): two to four
  starters on other teams each week (QB, RB, WR, DE, LB, CB, S), what is hurt and for how long (week to week to six
  weeks), on dice of its own seeded by the season and the week, so the report is the same each time it is opened and
  no game changes. An Injuries table under Leaders in Season's and a career's recap. Checked: a career's week 5
  recap; audit clean at 320.
- [x] 8. The last long screens: Social's feed, What's new's newest part, the season Roster (measure, fix over 1.6).
  Measured at 390x844: What's new 2.41 screens (Latest listed the ten versions before this one in full); done in
  2.59: the five before it, the older ones under the topic tabs: 1.21. Social 2.11: a feed, meant to scroll, left.
  Season Roster 1.68: the whole squad, left. The night loop ends here; left only for the owner: real phones (touch,
  frame rate, sound, pinch zoom, head to head over the real link) and the voice items, which need new recordings.

Only the owner can do: touch feel, frame rate and sound on a real phone.

## Improvement loop 2026-12-06

The owner, 02:20: "work until 9am improving this game in all ways, every 5 improvements summarize and work again".
Read as: polish, bugs, speed, mobile fit, visuals and NFL faithfulness of what exists; no large new features. Each
improvement ships as its own release after the trace, the audit at 320x568 and 390x844 and the test players. The job
fires at :13 and :43 and stops at 9:00.

Done (count, release, what):
- 1. 2.92: Exhibition's Kick off button stays at the foot of the screen (it was 1.6 screens down at 390x844).
- 2. 2.93: a paused game holds its last picture instead of drawing the stadium 60 times a second behind the sheet.
- 3. 2.94: the start buttons of Free practice, a new season and a new career stay in reach too.
- 4. 2.95: the way out of a finished game (Back to menu, Continue, To the podium) stays on screen on the results sheets.
- 5. 2.96: after awards night, the All-Star Game and contract offers the career opens on Home (the next step), not the standings.
- Summary after five (written 2.96): the setup and results screens keep their main button in reach at every phone size, a paused game stops drawing, and the season's end leads to Home. Trace unchanged throughout; audits clean; nothing tried on a real phone.
- 6. 2.97: the stadium behind the menus is drawn every other frame (it drifts slowly under a 56 to 95% veil); the camera keeps its pace.
- 7. 2.98: Career so far (from Retire) has a Back button at the top, and Erase asks Sure? before deleting the career.
- 8. 2.99: on a narrow phone the six career tabs space their labels evenly (Upgrade ran into Season), and age and season numbers stay on their line.
- 9. 3.00: sideways, the play-call sheet's formation chips keep clear of the tabs' touch areas.
- 10. 3.01: the tutorial's kick and kickoff cards tell a keyboard or controller player how they kick (the marker, with Space or A).
- Summary after ten (written 3.01): menus draw half as often, Career so far has Back and an erase check, narrow-phone tabs and the sideways call sheet are spaced right, and the tutorial teaches meter kicks to keyboard and controller players. Trace unchanged; audits clean at 320x568, 390x844 and 667x375; nothing on a real phone.
- 11. 3.02: leaving a game closes any sheet or coach card still up (a friend's game ending under your Leave the game? left it over the result).
- 12. 3.03: a first visit shows the game's name and a loading bar while its files download, not a blank screen.
- 13. 3.04: a kneel-down at your own 1 is a safety, as in the NFL (the quarterback goes down in his end zone).
- 14. 3.05: the Field Goal card on the call sheet says how long the kick is (47 yards · 3 points).
- 15. 3.06: a long one-word name (Christopherson) fits the career card and the home tile instead of breaking mid-word or pushing the rating off the card.
- Summary after fifteen (written 3.06): leaving a game closes stray sheets, a loading screen on first visits, the kneel-down safety, the field goal distance on its card, long names that fit. Overtime ties logged for the owner. Trace unchanged; audits clean; nothing on a real phone.
- 16. 3.07: the untimed down: a half or the game cannot end on an accepted defensive foul (pass interference on a last-play throw, and the rest), as in the NFL.
- 17. 3.08: the offense's own pre-snap foul (false start, illegal formation, delay of game) no longer stops a running clock, so it cannot be used to save time.
- 18. 3.09: career News files chapter stories under the game's week, so a week is one group (it showed Week 1 and Wk 1 apart).
- 19. 3.10: Online: your own chat messages show your name and time in the accent's ink (they were white on a light accent), and Play a friend lays out title, line and arrow as meant.
- 20. 3.11: career Upgrade: the Spend for me after games switch sits at the right edge, as every other switch does.
- Summary after twenty (written 3.11): the untimed down and the running clock after the offense's own pre-snap foul (NFL), career News weeks kept together, the Online screen's chat names and Play a friend, the Upgrade switch. Trace unchanged; audits clean; nothing on a real phone.
- 21. 3.12: the free play's Decline button gives the yards as the play's banner does (it said keep +14 under a +15 banner).
- 22. 3.13: How to play's Controller page lists what the buttons really do (A kicks, LB wrap and RB cut on defense, the pass-rush moves, fast forward and skip drive).
- 23. 3.14: on a narrow phone the season hub's five tabs and the career Stats sub-tabs space their labels evenly (Standings ran into Schedule, Records into Trophies), as 2.99 did for the career tabs.
- 24. 3.15: on a narrow phone the Social feed's section buttons (Mentions, Messages, On the record, Partners) no longer run their words together.
- 25. 3.16: on the home screen the career and season lines keep each number with its word ("season / 1" broke apart).
- Summary after twenty-five (written 3.16): the free play's yards, the controller page, evenly spaced tab rows on small phones (season, stats, Social), home lines that keep their numbers. Checked: sound on, franchise mode, the free play sheet, the combine and draft, every tab row's spacing in menus and games. Trace unchanged; nothing on a real phone.
- 26. 3.17: milestones, career trophies and camp drills keep a number on the line of its unit ("50 / points", "1,000 / yards", "140 / yards" broke apart).
- 27. 3.18: a fumble by the offense that goes out of bounds in the end zone it is attacking is a touchback, the defense's ball at its 20, as in the NFL (it was the offense's ball at the 1).
- 28. 3.19: the empty Hall of Fame says Nobody yet, once (it said how a career gets there twice).
- 29. 3.20: the momentum rule: a defender who intercepts or recovers in the field and is downed in his own end zone gets the ball back where he got it if inside his 5, and gives up a safety if farther out (it was always a touchback at the 20).
- (Checked: the exhibition Rosters, Controls and Edit teams screens, which the menu walk skips, audit clean at 320x568.)
- 30. 3.21: the computer no longer kneels from its own 1 when it leads by two or less (since 3.04 that kneel is a safety that ties or loses the game); with a bigger lead it still takes the safety.
- Summary after thirty (written 3.21): numbers kept with their units on every screen, the fumble out of the end zone a touchback, the momentum rule, the computer's kneel at its own 1, a shorter Hall of Fame note. Checked: no undefined, NaN, plural slips or stray decimals on any screen or through a career season; contrast with every dark accent; the screens the walk skips. Trace unchanged throughout; nothing on a real phone.
- 31. 3.22: intentional grounding from the passer's own end zone is a safety, and its ten yards stop at half the distance to the goal (it put the ball at the 1).
- 32. 3.23: the QB Kneel card says From your own 1: a safety when it would be one (it said Burn 40 seconds).
- (Checked 07:19: a full regression pass on 3.21: trace, twenty simulations, the impatient and chaos players, whole games by controller, keyboard and mouse: clean.)
- (Checked 07:20, left alone: holding already stops at half the distance; the 3D view after a game animates the celebration behind the results, so it is not slowed or held.)
- (Checked: the menus' contrast with each of the five darkest accents, clean; Escape and P already pause.)
- (Checked, nothing to change: scans over every screen and a 17-game career season for undefined, NaN or null on screen, for 1 games and the like, and for long decimals: only versions and dash times; a missed field goal is spotted at the kick or the 20 as in the NFL.)
- (Checked: sound and music on through a watched game and two chaos games, no errors; franchise mode's tabs, front office included, audit clean at 320x568.)
- (Checked by eye at 390x844 and 320x568: career News, Social, Stats, the press conference; the timeout, two-point and challenge prompts audited clean at 320x568. The free play's Accept / Decline sheet did not come up in nine chaos games: not seen.)
- (Checked, nothing to change: the tutorial from a fresh phone at 320x568 runs to the end; audits clean at 360x740 and 768x1024; the standings already break ties as the NFL does (head to head, division, conference, points): the old note in the 13:40 log is out of date.)
- (Checked, nothing to change: the watch player through every scene and replay; memory flat over eight games, the 3D scene's shapes and textures flat over three.)
- (Checked, nothing to change: 2D graphics play two clean games; every button has a name for screen readers; Reduce Motion already calms shake, fireworks and screens; a first visit is about 650 KB compressed.)

For the owner (found, not changed, because it changes results): overtime ties. 24 computer games forced level late:
22 went to overtime and 8 of them ended tied (36%); the pro game's is about 1 in 15. Overtime is two thirds of a
quarter as in the NFL, but a game of three-minute quarters has about 12 drives where the pro game has 22, so overtime
holds about two: both fail and it is a tie. Keeping the pro tie rate would need an overtime of about 1.2 quarters.

Queue (look first, then fix what is real; 32 done by 08:17, the next summary is due after 35):
- (Checked 03:51, nothing to change: the 2025 rules have no fair catch on a kickoff, and the game offers one only on punts; touchbacks as the guide says. The ten-second runoff scales to under two seconds: left. The combine and the draft at 320x568 by eye; the audit clean at 375x667 but for the call sheet's short tabs at 42.6 px, which Favorites and Special leave no room to widen.)
- (Checked 03:25, nothing to change: a controller reaches every button on 61 screens; a call-sheet tab switch is
- (Checked 07:48: the coach's fourth-down prompts at 320x568 audit clean and call as the pro game does; a chaos season on 3.22 clean, league table adding up. The README lists tonight's goal-line and end-of-half rules.)
  under 12 ms with 95 cards.)
- (Checked: the Season tile's "NO" is that team's abbreviation, as the NFL writes it. Left.)

Final summary (09:13, job deleted): 32 improvements, 2.92 to 3.23, all live. Reach and fit: pinned start and exit
buttons on long setup and results screens, Career so far's Back and erase check, evenly spaced tab rows on small
phones, long names that fit, numbers kept with their words, the Online screen's chat names and Play a friend, the
Upgrade switch, the sideways call sheet. Battery: a paused game holds its picture, the menus draw half as often, a
loading screen on first visits. NFL rules: the untimed down, the running clock after the offense's own pre-snap
foul, kneel and grounding safeties from your own end zone, the fumble touchback, the momentum rule, a field goal's
distance on its card, the computer not kneeling a lead away. Also career News weeks, the free play's yards, the
controller guide, the tutorial's kick hint. The trace stayed 1112154124 throughout. Not done: anything on a real
phone; overtime ties (about a third of overtimes) are the owner's call.

After the loop (09:15): the owner answered the overtime question with "if it's in the nfl you include it and do it": overtime keeps the NFL length, and the two NFL rules left out went in: 3.24 the ten-second runoff, 3.25 the momentum rule on kick and punt returns.

## Visual loop 2026-12-07

The owner, 03:55: "work all night to improve game visually, until 10am". Looks only: players, field, stadium, light,
effects, menus; no new features and no gameplay changes (the trace stays -1112154124, 11856 steps). Each change ships
as its own release after pictures at 390x844 and 320x568, the trace, X.exh and IM.exh('mash'). The job fires at :13
and :43 and stops at 10:00; a short summary after every fifth change.

Done (count, release, what):
- 1. 3.38: a team mark on both sides of every helmet (the nickname's letter, alone, in a ring or over a bar, kept per team) where a plain disc was.
- 2. 3.39: a soft shadow on the turf under every figure (there were none): toward his head as he leans or lies, long and away from the sun at dusk, round under the lights, faint in rain and snow, fading as he leaves the ground. One instanced draw.
- 3. 3.40: the ball's shadow, straight under it in flight or loose (smaller and fainter the higher it is), so a punt or kick shows where it will come down.
- 4. 3.41: turf thrown up where a man hits the ground (grass and dirt; mud and water in the rain; powder in the snow), flying out the way he fell and gone soon after it lands.
- 5. 3.42: breath in the cold: in a snow game (not under a roof) a puff out of every facemask every second or two, quicker after a man has been down, drifting up and thinning.
- Summary after five (written 3.42): helmets carry team marks; players and the ball cast shadows (sun-directed by day, round at night); turf, mud or powder flies where men hit the ground; breath shows in the snow. All drawn in one extra draw each; the trace never moved; nothing tried on a real phone.
- 6. 3.43: footprints in the snow: every footfall on a snowy field leaves a soft print (the newest 1,200 kept), darker as the cover deepens, so the middle of the field is trampled by the fourth quarter.
- 7. 3.44: rain on the field: drops land as small rings opening on the turf near the camera, and feet kick up a little water.
- 8. 3.45: on a night of rain or snow the light towers' beams show in the air, soft cones down onto the field (a little at dusk); off on clear nights, by day and under a roof, to spare phones the cost.
- 9. 3.46: jersey numbers have a crisp sewn edge in a deep shade of their own color (it was a grey halo that blurred them).
- 10. 3.47: fire on a home touchdown: four cannons behind the end line shoot two bursts of flame while the scorer celebrates.
- Summary after ten (written 3.47): weather got its own look (breath and footprints in the snow, splashes and spray in the rain, light beams on bad nights), numbers are crisper, and a home touchdown fires the cannons. Each piece one draw or a few; all off where they do not apply; the trace never moved; nothing on a real phone.
- 11. 3.48: the replay stinger: a replay's cut in, its turn to the reverse angle and its hand-back happen behind a band in the home team's colors that sweeps off the screen (a light edge stripe, the league's mark flashing in the middle). Off with Reduce Motion.
- 12. 3.49: the Flag tag under the scoreboard is a deeper red-orange, so its white word reads (3.6 to 1, now 5).
- 13. 3.50: a snow game's crowd is in winter coats (duller, darker, plain clothes mostly dark parkas), knit hats on most heads (team colors, a few white), and a dusting of snow on the empty seats.
- 14. 3.51: soaked uniforms in the rain: jersey, pants, socks, sleeves, towel and gloves darken as they take on water, about 8% at the start and 16% late in the game.
- 15. 3.52: the stadium's video boards say INSTANT REPLAY while a replay runs.
- Summary after fifteen (written 3.52): since ten, the replay stinger, a readable Flag tag, the crowd in winter coats, soaked uniforms in the rain and the boards' INSTANT REPLAY. Audits clean at 390x844 and 320x568; the trace never moved; nothing on a real phone.
- 16. 3.53: a head coach on each sideline, the first man of each bench: team hoodie and cap, arms folded, out at the front of the team area, walking with the ball between the 30s. The reserves' helmets carry their pinstripes now too.
- 17. 3.54: the officials wear caps instead of helmets, as in the NFL: the referee's white, the other officials' black (the coin toss's referee too).
- 18. 3.55: a few reserves on each side sit on the bench in front of their place, forearms on their knees, watching the play (they stand to celebrate a score).
- 19. 3.56: helmet marks are drawn only once they are about 7 pixels across (each is a draw of its own); from the game camera that leaves the dozen or so nearest, which is where they can be made out.
- 20. 3.57: a blimp circles high over the stadium on fair afternoons and evenings outdoors (not at night, in rain or snow, or under a roof), the game's name on its side, once round in about six minutes.
- Summary after twenty (written 3.57): since fifteen, head coaches on the sidelines, officials in caps, reserves sitting on the benches, helmet marks drawn only where they show, and the blimp. The trace never moved; nothing on a real phone.
- 21. 3.58: each player's own cleats: black for about half, white for most of the rest, a few in the team's color (a chosen look keeps its own).
- 22. 3.59: the team pickers show each team's helmet from the side (its color, stripe, facemask and mark) where a thin color bar was; a little smaller up to 384 wide so the longest names stay whole. Team names in those buttons now go through PG.esc.
- 23. 3.60: the scoreboard shows each team's helmet beside its letters, as a broadcast shows the logos (360 wide and up; the narrowest phones keep the plain bug).
- 24. 3.61: the halftime and final sheets show each team's helmet with its letters under it, over the score (they were letter discs).
- 25. 3.62: the pause sheet's scoreboard shows the two helmets too.
- Summary after twenty-five (written 3.62): since twenty, each player's own cleats, and the team helmet drawn as a picture (helmetIcon) wherever a team is picked or scored: the team pickers, the scoreboard, the halftime and final sheets and the pause sheet. Audits clean at 320, 360, 375, 390 and sideways; the trace never moved; nothing on a real phone.
- 26. 3.63: the next-game cards of Season and Career show the two helmets, letters under them, with record and rating.
- 27. 3.64: a moon on clear nights outdoors, low over the south end above the stands (seen when the camera looks that way), with its seas and a faint halo.
- 28. 3.65: kickers and punters wear a two-bar facemask on their kicks (the nose and mouth bars only), as they do in the NFL.
- 29. 3.66: locs are shorter and laid back over the shoulder pads (they ran down into the jersey and showed as black drips on the back).
- 30. 3.67: the stadium's video boards show each team's helmet (in home colors, so it stands out on the team's block) beside its letters.
- Summary after thirty (written 3.67): since twenty-five, helmets on the next-game cards, a moon on clear nights, two-bar masks for kickers and punters, locs that lie over the pads, and helmets on the video boards. The trace never moved; nothing on a real phone.
- 31. 3.68: midfield carries the home team's mark (the same letter mark as the helmets, large) inside its rings, where it had the team's letters.
- 32. 3.69 (a bug seen in the pictures): a broadcast card held back after a play (a touchdown's player card, a stat card, the booth's nickname line, two notes) no longer turns up in a new game started within a couple of seconds; later() now checks it is still the same game, and drops the fallback too.
- 33. 3.70: a touchdown's banner carries the scoring team's helmet before the word, its band edged in the team's color.
- 34. 3.71: each team's own helmet style: one stripe with fine lines either side, three stripes, or a plain shell (about a third each, kept per team, alternates included).
- 35. 3.72: the pants keep their side stripe on teams with a plain helmet (3.71 had taken it away with the helmet's: they shared one color); the pants stripe has its own color now (pstripe).
- Summary after thirty-five (written 3.72): since thirty, the team mark at midfield, no stale broadcast cards in a new game, the touchdown banner's helmet, each team's helmet stripe style, and the pants stripe kept. The trace never moved; nothing on a real phone.
- (Tried and dropped, 05:55: towels waved in the cheering crowd. Too small to make out from any camera the game uses.)
- 36. 3.73: the broadcast's player, stat and third-down cards carry the team's helmet at the head of their team line.
- 37. 3.74: the scoreboard marks the side with the ball with a small football (it was a dot).
- 38. 3.75: in a snow game, cleared snow lies in long low banks against the walls behind both benches and both end zones.
- 39. 3.76: in the rain the worn patches between the hashes turn to mud, a little at first and more by the fourth quarter.
- 40. 3.77: play clocks behind both end zones, one each side of the goal posts, counting down in red before every snap as the scoreboard's does, dark between plays and on kickoffs.
- Summary after forty (written 3.77): since thirty-five, the broadcast cards' helmets, the possession football, snow banks, mud in the rain and the end zone play clocks; one idea tried and dropped (crowd towels, too small to see). A rendered game in snow, rain and dusk ran clean. The trace never moved; nothing on a real phone.
- 41. 3.78: the home screen's Season and Career badges show the team's helmet; and the moon (3.64) is kept off the home screen, where at night it sat behind the game's name (the audit read the title at 1.6 to 1).
- 42. 3.79: the blimp (3.57) stays out of the home screen's sky too, so it never passes behind the game's name after a day game.
- 43. 3.80: the standings (Season and Career) show each team's helmet before its name, and the rest of the league's division boxes have helmets where they had color dots.
- 44. 3.81: the light beams of rain and snow nights (3.45) go with the glow pass: off when the glow setting is off or a slow phone has given it up, so the costliest new effect is the first to go.
- 45. 3.82: in the snow, two heaters stand in the gaps between each side's benches, a glowing orange grille toward the field and steam rising off the top.
- Summary after forty-five (written 3.82): since forty, helmets on the home badges and in the standings, the moon and blimp kept off the home screen (the audit caught the moon behind the title), the beams dropped with the glow on slow phones, and sideline heaters in the snow. The trace never moved; nothing on a real phone.
- 46. 3.83: the goal posts' ribbons stream the way the game's wind blows (the wind the kicks feel, turning with the ends), straighter the harder it blows, hanging limp in a calm or under a roof; they fluttered at random before.
- 47. 3.84: the Around the league scores show the two teams' helmets where they had color dots.

Final summary (17:05; the session was paused from about 06:25 to 16:50, so the loop missed its 10:00 end and the job
was deleted when it came back): 47 changes, 3.38 to 3.84, all live. Players: team marks on the helmets, each team's
stripe style, shadows for players and ball, each player's cleats, two-bar masks for kickers, locs that lie right,
crisper numbers. Weather: breath, footprints, snow banks, heaters and a winter crowd in the snow; splashes, spray,
soaked uniforms and mud in the rain; light beams on bad nights (dropped with the glow on slow phones). Stadium: the
team mark at midfield, helmets on the video boards, play clocks, the blimp and the moon (both kept off the home
screen), head coaches, officials in caps, reserves on the benches, wind ribbons that show the real wind, fire on a
home touchdown. Broadcast and menus: the replay sweep, INSTANT REPLAY on the boards, helmet pictures in the team
pickers, scoreboard, pause and result sheets, next-game cards, home badges, standings and league scores, the
touchdown banner and the player cards, a football for possession, a readable Flag tag. Fixed on the way: a stale
broadcast card in a new game, pants stripes lost with plain helmets. Tried and dropped: crowd towels. The trace stayed
-1112154124 throughout; audits clean but for the known narrow tab rows at 320 wide; nothing tried on a real phone.

Queue (look first, then do what shows):
- Close cameras and replays: what reads at game distance (helmet marks, numbers) and what does not.
- The field: end zones, paint wear, the mown pattern, the sideline area.
- The stadium at night: light towers, glow, the crowd.
- Effects: turf kicked up on cuts and tackles, breath in the cold, rain and snow on the lens.
- Menus: team pickers and cards that could show the new helmet marks.

## Stadiums 2026-12-07

The owner, 17:10: "improve stadiums". Done (release, what):
- 3.85: a row of glass suites between the decks (over the ribbon board, under the lip of the upper deck, which went up
  three yards; the rim and the dome's roof with it), lit from inside at night with people at the glass; and a canopy
  for about two in five open-air stadiums (Green Bay, Tennessee, Seattle, Miami, New York, Buffalo, Cincinnati,
  Pittsburgh, Denver): a roof reaching in over the upper deck with the floodlights along its edge, in place of the
  corner towers (and their rain beams).
- 3.86: open ends for five stadiums (New Jersey, New England, Kansas City, Tampa Bay, San Francisco): no upper deck,
  suites or rim behind the end zones, and a city skyline beyond each end, lit windows at night, pale in the day's haze.

## Career social 2026-12-07

The owner, 19:20: "add more interaction social media wise"; asked which kind, he chose the Career Social tab: "add a
lot more comments and interaction". Done (release, what):
- 3.87: a comment thread under every post (js/media.js thread: made from the post's id when first opened, never
  saved; leaning with the week's mood `md` and who posted), comments can be liked, a quick comment (five emoji, once a
  post, a fan answers it), reposts, the author noticing a like, repost or comment (seenBy), a row of eight dots for
  the week's activity (career.js eng: eight posts touched gives +2 hype and 1% followers, once a week), and two more
  messages a week from a pool of ten senders (MAIL).
- 3.88 (the owner, 20:10: "make it so u get notifications from ur family and friends messages and special things"):
  notifications in Career. js/career.js notes() lists what waits this week (unanswered messages, a contract, an
  endorsement offer, the week's event, the league's post about you, a trend, a follower milestone, the rival's post);
  ntShow drops the new ones in as banners over the hub (three at most, each said once: C.social.nt), off under
  PG_TEST, AUTO and QUIET; the Social tab button carries the count and the bell on the Social tab lists them.
  Taken as in-game notifications, not the phone's own push notifications (those would need a server).
- 3.89 (the owner, 20:45: many messages at once should not overwhelm; "a real time type thing so u are kinda like
  the player"): a week's messages no longer land together. The first is there; the rest carry `d: 0` and arrive one
  at a time while the hub is open (career.js drip: 9 to 18 seconds apart, the sender typing for two seconds first),
  each with one banner, or none while Messages is open. Opening the hub says one or two new things as they are and
  more than that as a single banner with faces and a count (ntShow, ntBanner). An answer gets an answer: the sender
  types, then writes back (the fourth item of a choice, kept as m.fb). All of it off under PG_TEST, AUTO and QUIET,
  where messages are delivered at once.
- 3.90 (the owner, 21:20: "allow multiple responses and branching of stories"): conversations. A choice is now
  [label, effect, yours, theirs, next, arc]: `next` opens more choices after they answer (two turns for every sender,
  three in places), and `arc` starts a story that comes back the next week (career.js ARC: the cousin's career day,
  the old coach's drill, the feature's fallout in two versions, the youth league, the fantasy bet settled by your
  game grade, the dog, the young fan's first game, the food bank). m.log and m.path keep what was said;
  C.social.arcs holds stories waiting for next week (two at most arrive, in place of new mail).

## Field and footing 2026-12-12

The owner: "improve the terrain being affected by the players, improve player movement and more, improve gameplay
overall, remember the goal is madden level game play and more". Done so far (release, what):
- 4.00 (built as 3.91 on 3.90, then moved onto 3.99, which had been pushed from elsewhere meanwhile): the field wears
  where the game is played. render3d.js keeps a small wear map (wearAt, a 96 by 180 canvas over the field and its
  borders) that brightens under every footfall and where a body lands; the turf shader (shaders.js uWearMap) turns
  it into pale scuffs and bare soil on dry grass, mud in the rain, trampled slush in the snow, half as strong on
  indoor turf. Footing (05-live-play.js gripNow): outdoors in rain acceleration is 0.86 of normal and in snow 0.78,
  and a hard plant at speed against your own motion can cost a 0.32 s stumble (5% a cut in rain, 8% in snow, own
  dice, live play only). Off in sims and tests unless PG.dbg.gripOn. Measured with it on: 40 snow plays gave 67
  stumbles at the first setting (30%); at the shipped setting 30 rain plays gave 6.
- Not done yet, and why: momentum on cuts and a burst-then-taper acceleration curve for every player in all weather.
  Both change the timing of every route, block and pursuit angle, so they need before and after numbers (yards a
  play, completion rate, sacks, scores over a few dozen simulated games) rather than a guess.

