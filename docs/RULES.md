# Pocket Football rules coverage

Reviewed against the [2026 NFL Rulebook](https://operations.nfl.com/the-rules/nfl-rulebook/) in v3.97. This is a chapter-level comparison. The game simulates individual rulings and does not implement the full officiating manual.

## Changes in 3.98

- **15-1-2** — The booth resolves close spots ruled short on fourth down before the game awards possession. It also handles close spots on plays that begin after the two-minute warning and in overtime. No timeout or challenge is charged. A fourth-down conversion outside those periods can still be challenged by the defense.
- Spot checks now include the runner’s forward fall. A successful coach challenge updates the first-down and third-down conversion totals. Team and individual box-score yardage follow the corrected spot.

## Changes in 3.97

- **6-1-3 and 6-1-6** — A safety kick starts at the kicking 20 with dynamic kickoff alignment. The same declaration control available for ordinary kickoffs now works after a safety. On a declared onside kick, nine receivers line up in the setup zone and two stay deeper.
- **6-1-5 and 6-2-4** — For short or wide kicks, the game automatically chooses the more favorable spot for the receivers. It measures 25 yards from a regular tee or 30 from a safety kick, compares the actual landing or sideline spot, and uses the corresponding hash. A touchback from a midfield kickoff goes to the 20. The engine can resolve that spot, but does not generate every foul that could move the tee to midfield.
- **8-7 and 11-3** — A teammate cannot keep forward fumble yardage on a try. The original fumbler can. A forward fumble through the opponent’s end zone is checked before the ordinary out-of-bounds rollback. A defensive return on a two-point try awards two to the defense. A qualifying safety on a try awards one. The team that scored the original touchdown still kicks off.

## Coverage and gaps

| NFL chapters | Game behavior | Remaining differences |
| --- | --- | --- |
| 1–3, field, ball and definitions | Field coordinates, hash marks, goal lines and ball movement | Spots use game coordinates and approximations of forward progress. No equipment inspection or ball certification. |
| 4–5, timing and personnel | Play clocks, timeouts, warnings, runoff, formation and substitution flags | Short quarters scale timing. Substitution windows, uniform violations and injury administration are incomplete. |
| 6–7, free kicks and downs | Dynamic alignment, declared onside kicks, downs, false starts and offside | The computer chooses hidden kick outcomes. Recovery is probabilistic. No full set of illegal touching or re-kick elections. Career and network modes restrict manual decisions. |
| 8–10, passing, fumbles and scrimmage kicks | Interceptions, boundary catches, loose balls, punts, fair catches and fair catch kicks | Catch control, momentum, kick interference and first touching are simplified. Momentum uses field position as a proxy. |
| 11, scoring | TDs, kicks, two-point plays, defensive returns and try safeties | Try penalties, exceptions and replaying a try are incomplete. |
| 12–14, conduct and enforcement | Selected personal fouls, holding, interference, penalty choices and automatic first downs | Missing full foul combinations, carryovers, bench conduct, ejections and enforcement choices. Some flags are simulated by probability. |
| 15–16, replay and overtime | Spot challenges, booth intervention, possession tracking and postseason overtime | Reviewable events and replay assistance are limited. Rare overtime penalty and possession sequences need separate validation. |
| 17–19, administration | Captains, toss and referee presentations | Emergency procedures, unfair-act remedies, officiating assignments and league consultation on disqualifications are outside the current simulation. |

## Regression checks

Run `python3 tools/build.py` then `python3 tools/kickrules.py` from the repository root with Python Playwright and Chromium installed. The browser test exposes internal functions only in its intercepted copy of the development bundle. It exercises mirrored kickoff setups, recoveries, spots, hash placement, try scoring and fumble decisions. It also runs `tools/spotcheck.js` for forward progress, coach challenges, booth reviews and conversion totals. Some scenarios inject ball positions directly to make rare rulings reproducible.
