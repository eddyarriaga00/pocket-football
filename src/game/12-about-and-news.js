/* src/game/12-about-and-news.js: one piece of the engine's single closure. tools/build.py joins the pieces in name order into js/game.js. */
  /* ---------- about ---------- */
  /* The rule book: every rule the game plays by, in the pro game's own terms. Kept beside the rules themselves so a
     change to one is a change to the other. */
  const RULES = [
    ['The game', 'clock', [
      ['clock', 'Four quarters', 'Four quarters with a halftime after the second. The teams change ends after the first and third. You set the quarter’s length in Settings (the pro game plays 15 minutes).'],
      ['two', 'Coin toss', 'The visiting captain calls heads or tails. The winner chooses to receive, to kick off, which goal to defend, or to defer, which gives the other side the first choice now and keeps the second-half choice. The other side takes what is left: the goal if the ball was chosen, receive or kick if the goal was. In the second half the side with the choice takes the ball and the other picks its goal.'],
      ['two', 'Ends and the wind', 'The teams change ends after every quarter, and the wind stays with the stadium, so it helps one side in one quarter and the other in the next.'],
      ['run', 'Downs', 'Four downs to gain ten yards. Make it and the count starts again; fail on fourth down and the other side takes over at that spot.'],
      ['tag', 'The spot', 'The ball is placed at the runner’s forward progress: where he went down, after any fall forward through the tackle. Never wider than the hash marks. A close spot can be given wrong: see Replay.'],
      ['pause', 'Play clock', 'On the scoreboard before every snap: 40 seconds after an ordinary play, 25 after anything that stopped the game (a change of possession, a kick, a score, a flag, a timeout, the two-minute warning). After a play that ends in bounds the game clock runs with it until the snap. Let it run out: delay of game, 5 yards.'],
      ['clock', 'When the clock stops', 'On an incomplete pass, a score, a change of possession, a timeout and a flag. A runner out of bounds stops it only until the ball is set, except in the last 2 minutes of the first half and the last 5 of the game, when it waits for the snap.'],
      ['voice', 'Two-minute warning', 'The clock stops at 2:00 of the second and fourth quarters, and of an overtime period.'],
      ['clock', 'Timeouts', 'Three per half, two in regular-season overtime. Stop a running clock between plays or at the line. With 10 seconds left on your play clock, you can also reset it to 25. A pre-snap timeout lets you pick a new play.'],
      ['post', 'Kneel and spike', 'A kneel loses a yard and runs 40 seconds off. A spike stops the clock and costs the down.']]],
    ['Scoring', 'star', [
      ['ball', 'Touchdown · 6', 'The ball across the goal line in a runner’s hands, or caught in the end zone.'],
      ['post', 'Extra point · 1', 'A kick snapped from the 15: a 33-yard kick.'],
      ['two', 'Two-point try · 2', 'One play from the 2 instead of a kick. Either team can score two. A safety on a try is worth one.'],
      ['flag', 'No try', 'After a touchdown that wins in overtime, or one on the last play of the game when one or two more points cannot change who wins, the try is not played.'],
      ['post', 'Field goal · 3', 'Snapped seven yards back to the holder, so the kick is 17 yards longer than the line is from the goal line. A miss gives the other side the ball where it was kicked from, or at its own 20 if that is better for it.'],
      ['shield', 'Kick formation', 'On a field goal or extra point the defense may put no more than six men on the line on either side of the snapper, and none may line up over him.'],
      ['shield', 'Safety · 2', 'The ball carrier is downed in his own end zone. His side then kicks the ball away from its own 20: a free kick.']]],
    ['Kicks', 'post', [
      ['post', 'Kickoff', 'From the kicking side’s 35. Its ten cover men line up on the other 40, five each side of the ball. The receivers put nine men between their 30 and 35, at least five on the 35, and up to two back deep. Nobody but the kicker and the men back deep moves until the ball is fielded.'],
      ['catch', 'Landing zone', 'The kick must come down between the goal line and the 20. Short or out of bounds? The usual spot is the receiving 40, or midfield after a safety. A better spot stands. Into the end zone in the air: a touchback to the 35. Down in the landing zone first and then into the end zone, or downed there: a touchback to the 20. Everyone may move once it touches the ground.'],
      ['loose', 'Onside kick', 'Either side may try one before any kickoff, whatever the score, but must say so first: Onside on your kickoff. Both sides then line up the old way, nine receivers 10 to 25 yards off. The kicking side may not touch it until it has gone 10 yards. About one in eleven is won back.'],
      ['post', 'Your kicks', 'Kick early and it is a flag. When the three-second count is done the play goes without you: the snap comes back, or on a kickoff the kicker runs up. You still kick it. Too slow on a field goal or punt and the rush blocks it; a kickoff left too late comes up short.'],
      ['post', 'Fair catch kick', 'After a fair catch, the side that made it may use its next snap to kick for three from the spot of the catch, with nobody rushing: the Field Goal card says so. With no time left in a half it gets one untimed down for it. A miss is a touchback: the other side\u2019s ball at its 20.'],
      ['catch', 'Punts', 'A fair catch takes the ball where it lands: no return, no hit. A punt into the end zone comes out to the 20. A dropped punt is a live ball for either side.'],
      ['hit', 'Blocked kicks', 'About one field goal in fifty and one punt in 125 is blocked at the line. A blocked field goal is a live ball: either side may fall on it, and the defense may pick it up and run. If the kicking side gets it back short of the line to gain on fourth down, it is still the other side’s ball. A blocked extra point is live too: the try is over once the kicking side has it, but the defense may run it back into the other end zone for two points of its own. A blocked punt is dead.'],
      ['loose', 'Fumble rules', 'A fumble that goes forward and out of bounds comes back to where it came out. On fourth down, and after the two-minute warning, only the man who fumbled may recover and advance it: a team-mate who falls on it ahead of that spot has it at the spot of the fumble, and in the end zone that is no touchdown.'],
      ['shield', 'Turnover in the end zone', 'An interception or fumble downed in the end zone comes out to the 20. A fumble that goes out of bounds in the end zone the offense is attacking is a touchback too: the defense’s ball at its 20.'],
      ['shield', 'Momentum', 'A defender who intercepts or recovers, or a returner who fields a kick or punt, in the field and is downed in his own end zone: the ball goes back to where he got it if that was inside his 5, and it is a safety if he got it farther out.']]],
    ['Overtime', 'clock', [
      ['clock', 'Regular season', 'One period, two thirds of a quarter long (ten minutes in the pro game). Both sides get the ball. If the second side ends its turn ahead, or the first is ahead after both, the game is over; level after both, the next score wins. Still level at the end: a tie.'],
      ['two', 'Overtime coin toss', 'A new toss, called by the visiting captain. The winner chooses to receive, to kick off or a goal (no deferring); the other side takes what is left. A third period starts like a second half: the loser of the overtime toss takes the ball.'],
      ['star', 'Playoffs', 'The same, but there are no ties: periods are played until somebody wins.']]],
    ['Flags', 'flag', [
      ['flag', 'Before the snap · 5 yards', 'False start, encroachment, neutral zone infraction, illegal formation, too many men on the field and delay of game. The down is played again. A running clock keeps running after the offense’s foul.'],
      ['clock', 'Ten-second runoff', 'In the last minute of a half, a foul by the offense that stops the clock (a false start, delay of game, intentional grounding) takes ten more seconds off, unless the offense spends a timeout. The same after the two-minute warning when the offense, with no timeouts left, has a man hurt on a running clock. Out of time, the half is over.'],
      ['arm', 'Holding', 'On the offense: 10 yards and the down again. On the defense: 5 yards and an automatic first down, the same as illegal contact (a hand on a receiver more than five yards out before the throw).'],
      ['eye', 'Pass interference', 'On the defense: the ball at the spot of the foul and an automatic first down (the 1 if it was in the end zone). On a receiver who pushes off: 10 yards and the down again.'],
      ['hit', '15 yards and a first down', 'Roughing the passer, roughing the kicker, a facemask, a horse-collar tackle (pulling a runner down by the back of his collar), a hip-drop tackle (dropping the hips onto his legs) and unnecessary roughness (a late hit out of bounds).'],
      ['post', 'Running into the kicker', 'Brushing the kicker after the kick, where roughing is a hard hit: 5 yards and the down again. The kicking side takes it only for a first down or another try at a missed field goal.'],
      ['ball', 'Intentional grounding', 'A throw to nobody from inside the pocket to escape a sack: loss of down and the ball back where he threw it, at least 10 yards. From his own end zone it is a safety.'],
      ['run', 'Block in the back', 'On a kick or punt return: 10 yards from where the return ended. A return for a touchdown can be called back.'],
      ['split', 'Half the distance', 'No penalty moves the ball more than half way to the goal line.'],
      ['flag', 'Offsetting fouls', 'When both sides foul on one play nothing is walked off and the down is played again.'],
      ['voice', 'Free play', 'A defender who jumps offside as the ball is snapped gives the offense a play with nothing to lose: keep the result or take the 5 yards.'],
      ['clock', 'Untimed down', 'A half or the game cannot end on a play where the defense fouls and the flag is taken, or both sides foul: the offense gets one more play with no time on the clock.']]],
    ['Replay', 'eye', [
      ['eye', 'Challenges', 'A spot within half a yard of the line to gain can be challenged by the side it went against. Two a game; win one and you get a third. Lose one and it costs a timeout.'],
      ['tag', 'Booth review', 'The booth checks close fourth-down stops, plays after the two-minute warning and overtime spots. No timeout or challenge is charged.']]],
    ['The season', 'book', [
      ['book', 'Schedule', '32 teams in two conferences of four divisions. 17 games in 18 weeks with one week off: every division rival twice, the rest spread across both conferences.'],
      ['star', 'Playoffs', 'Seven from each conference: the four division winners seeded 1 to 4 by record, then the three best of the rest. The top seed sits out the first round, and the better seed plays at home.'],
      ['split', 'Tie-breaks', 'Level on record: the winner of their meetings, then the record inside the division (for two of the same division), then inside the conference, then points.'],
      ['star', 'Honors', 'Every week each conference names an Offensive, a Defensive and a Special Teams Player of the Week. Every month it names the same three for the month, and the league names an offensive and a defensive Rookie of the Month. The months are September (weeks 1 to 4), October (5 to 8), November (9 to 13) and December (14 to 18).'],
      ['man', 'Rosters', '53 men a team wearing numbers allowed for their positions. An injured man is replaced by the next at his position. Each new season in a career or a season everyone is a year older, the oldest retire, some are let go, and rookies take their places.']]]
  ];

  /* What's new: the newest first. Add an entry here (and raise VERSION in data.js) whenever a release changes what
     players see. */
  const NEWS = [
    ['4.03', 'December 2026', ['Games now save as you play. Leave mid-game, close the app, or let the phone die, and pick up where you left off, from the last play call with the same score, clock and down. Your saved game shows on the home screen; career and season games also continue from Continue game.', 'Five new songs on the menus, played in a random order with the four before: Red zone, Goal line stand, Hurry up, Homecoming and Fourth quarter.']],
    ['4.02', 'December 2026', ['The iPhone Duo\'s outer screen is now recognized on the phone itself, so the top right corner under the camera stays clear: the account button, the Daily bar, the version and the scoreboard keep to its left.']],
    ['4.01', 'December 2026', ['Made for the iPhone Duo. The game now fills both screens instead of standing in black bars, with the camera framed so the players come out bigger.', 'On the outer screen held upright, nothing you tap or read sits under the camera in the top right corner: the scoreboard, menus and messages keep to its left.', 'Folding or unfolding mid-game redraws everything at the new size, and the big inner screen draws at a sharpness that keeps the frame rate up.']],
    ['4.00', 'December 2026', ['The field now wears down where the game is played. Footsteps scuff the grass, and tackles leave scars. By the fourth quarter you can see where the game was fought.', 'In the rain the worn areas turn to mud. In the snow players trample paths to slush.', 'Footing matters in bad weather. Outdoors in rain and snow players get going and cut more slowly, and a hard cut at full speed can cost a short stumble.']],
    ['3.99', 'December 2026', ['Call timeout at the line to regroup and change your play.', 'Hurry-up units head to the line. The halftime huddle has a smoother break.']],
    ['3.98', 'December 2026', ['Close calls now include the runner’s fall forward.', 'The booth checks close fourth-down stops for free. Overturned spots update first downs and third-down conversions.']],
    ['3.97', 'December 2026', ['Return a two-point try for two, or earn one on a try safety.', 'Safety kicks now use the landing zone and allow declared onside kicks.', 'Short and wide kicks use the actual kick spot. Watch for a shorter onside swing and smoother plant leg.']],
    ['3.96', 'December 2026', ['Team colors now carry through to the scoreboard and team picker.', 'Look for clearer play tabs, coach picks and possession markers.']],
    ['3.95', 'December 2026', ['3D players have fuller shoulder pads and more defined arms and legs.', 'Fitted sleeve bands and sock trim complete the uniform.']],
    ['3.94', 'December 2026', ['Fresh field patterns and team banners in 3D.', 'Tiered home crowds and new end zone stripes in 2D.']],
    ['3.93', 'December 2026', ['The new start menu puts game modes first.', 'Look below the menu shortcuts for release notes.']],
    ['3.92', 'December 2026', ['Clearer play diagrams keep coach picks below the routes.', 'Striped turf and yard ticks help you read spacing. The home menu has brighter icons and team artwork.']],
    ['3.91', 'December 2026', ['A gold line on play cards shows how far you need to go.', 'Try third and four, fourth and one or third and goal in Free practice. Track conversions on offense and stops on defense.']],
    ['3.90', 'December 2026', ['Career messages are now conversations. After someone writes back you can answer again, and what you pick changes where the talk goes.', 'Stories carry over. Some choices come back the next week: promise your cousin a video and the school wants you at career day, bet your roommate dinner and your next game decides who pays.', 'Nine stories to find, each with its own branches.']],
    ['3.89', 'December 2026', ['Career messages now arrive in real time. One is waiting when you open your career; the rest come in one at a time while you are there, and you see the sender typing first.', 'Answer a message and they write back: typing dots, then their reply.', 'No more pile of notifications. One banner at a time, and when several things are new at once you get a single banner with a count. Tap it for the list.']],
    ['3.88', 'December 2026', ['Career: notifications. When you open your career, new messages from family, friends, your agent and fans drop in at the top like on a phone. Tap one to go straight to it.', 'Special things notify you too: a contract offer, an endorsement, a league record or Player of the Week, a trend with your name, a follower milestone, your rival posting about you.', 'The Social tab shows how many are waiting, and a bell on the Social tab lists them all.']],
    ['3.87', 'December 2026', ['Career, Social tab: every post now has comments. Tap the comment count to open them, like a comment, or drop a quick comment of your own and a fan answers.', 'Repost a post with the repost button. Like, repost or comment and the person who posted may notice and write back.', 'Stay active: interact with eight posts in a week and your hype and followers go up a little. A row of dots on the Social tab fills as you go.', 'Two more messages arrive each week, from family, fans, an old coach and others, each with a choice to make.']],
    ['3.86', 'December 2026', ['Some stadiums are open at the ends, with a view of the city skyline beyond the end zones.']],
    ['3.85', 'December 2026', ['Stadiums have a row of glass suites between the decks, lit up at night.', 'Some stadiums now have a roof canopy over the upper deck with a ring of floodlights instead of light towers.']],
    ['3.84', 'December 2026', ['The league\'s other scores show the teams\' helmets.']],
    ['3.83', 'December 2026', ['The ribbons on the goal posts now show the real wind: they stream the way it blows and hang limp when it is calm.']],
    ['3.82', 'December 2026', ['In snow games the sidelines have heaters, glowing and steaming.']],
    ['3.81', 'December 2026', ['On slower phones the stadium light beams switch off along with the glow, to keep the game smooth.']],
    ['3.80', 'December 2026', ['The standings show each team\'s helmet.']],
    ['3.79', 'December 2026', ['The blimp stays off the home screen, so the game\'s name always reads.']],
    ['3.78', 'December 2026', ['The home screen\'s Season badge shows your team\'s helmet, and the moon no longer sits behind the game\'s name.']],
    ['3.77', 'December 2026', ['Play clocks stand behind both end zones and count down before every snap.']],
    ['3.76', 'December 2026', ['In rain games the middle of the field turns muddy as the game goes on.']],
    ['3.75', 'December 2026', ['In snow games, cleared snow is piled along the walls around the field.']],
    ['3.74', 'December 2026', ['The scoreboard shows a little football next to the team with the ball.']],
    ['3.73', 'December 2026', ['The broadcast\'s player cards show the team\'s helmet.']],
    ['3.72', 'December 2026', ['Fixed: teams with plain helmets keep the stripe down their pants.']],
    ['3.71', 'December 2026', ['Teams\' helmets differ: some have one stripe, some three, some none.']],
    ['3.70', 'December 2026', ['The touchdown banner shows the scoring team\'s helmet, edged in its color.']],
    ['3.69', 'December 2026', ['Fixed: a player card from the last game could pop up at the start of a new one.']],
    ['3.68', 'December 2026', ['Midfield shows the home team\'s mark, like the logos on real fields.']],
    ['3.67', 'December 2026', ['The stadium\'s video boards show both teams\' helmets.']],
    ['3.66', 'December 2026', ['Players with locs: the hair now lies over the shoulder pads instead of poking through the jersey.']],
    ['3.65', 'December 2026', ['Kickers and punters wear the light two-bar facemask.']],
    ['3.64', 'December 2026', ['On clear nights a moon hangs over one end of the stadium.']],
    ['3.63', 'December 2026', ['The next-game card in Season and Career shows both teams\' helmets.']],
    ['3.62', 'December 2026', ['The pause screen\'s scoreboard shows the team helmets too.']],
    ['3.61', 'December 2026', ['The halftime and final scores show each team\'s helmet.']],
    ['3.60', 'December 2026', ['The scoreboard shows each team\'s helmet next to its name, like a TV score bug.']],
    ['3.59', 'December 2026', ['The team pickers show each team\'s helmet with its mark.']],
    ['3.58', 'December 2026', ['Players wear their own cleats: black, white or in the team\'s color.']],
    ['3.57', 'December 2026', ['A blimp circles over the stadium on clear afternoons and evenings.']],
    ['3.56', 'December 2026', ['Helmet marks are drawn only where they are big enough to see, which keeps the game quicker on phones.']],
    ['3.55', 'December 2026', ['Some of the reserves sit on the sideline benches to watch.']],
    ['3.54', 'December 2026', ['The officials wear caps like the real ones: white for the referee, black for the rest.']],
    ['3.53', 'December 2026', ['Each sideline has its head coach, in a team hoodie and cap, walking with the play.']],
    ['3.52', 'December 2026', ['The stadium\'s video boards show INSTANT REPLAY during a replay.']],
    ['3.51', 'December 2026', ['In the rain the uniforms get soaked and darker as the game goes on.']],
    ['3.50', 'December 2026', ['In a snow game the crowd is bundled up in winter coats and knit hats.']],
    ['3.49', 'December 2026', ['The Flag tag under the scoreboard is easier to read.']],
    ['3.48', 'December 2026', ['Replays come in and go out behind a sweep in the home team\'s colors, the way a broadcast cuts to them.']],
    ['3.47', 'December 2026', ['When the home team scores a touchdown, flame cannons behind the end zone fire two bursts.']],
    ['3.46', 'December 2026', ['Jersey numbers are sharper, with a sewn edge in a deep shade of their own color.']],
    ['3.45', 'December 2026', ['On rainy and snowy nights you can see the beams of the stadium lights in the air.']],
    ['3.44', 'December 2026', ['Rain lands on the field: small splashes open on the turf, and the players\' feet kick up water.']],
    ['3.43', 'December 2026', ['In the snow the players leave footprints, and the middle of the field gets trampled as the game goes on.']],
    ['3.42', 'December 2026', ['In a snow game you can see the players\' breath, a puff out of every facemask.']],
    ['3.41', 'December 2026', ['Turf flies up where a player hits the ground: grass and dirt, mud in the rain, powder in the snow.']],
    ['3.40', 'December 2026', ['The ball casts a shadow straight under it in the air or on the loose, so you can see where a punt or kick will come down.']],
    ['3.39', 'December 2026', ['Every player now casts a soft shadow on the grass: long at dusk, round under the night lights, faint in rain and snow, and it fades when he jumps.']],
    ['3.38', 'December 2026', ['Every helmet carries its team\'s mark on both sides: the nickname\'s letter, alone, in a ring or over a bar, the same for a team in every game.']],
    ['3.37', 'December 2026', ['Smaller helmets: still the big Pocket look, but not as big as in 3.36', 'Every player looks like himself: some have a full beard or a goatee and mustache, locs hanging under the helmet, eye black, a visor, a towel, long sleeves, or gloves in the team color or black, and his own hair color. The same player looks the same every game', 'Linemen wear a bigger facemask cage, with a post up the middle and an extra bar', 'Thin pinstripes either side of the helmet stripe']],
    ['3.36', 'December 2026', ['The players now have the Pocket Basketball look: a big head in a big helmet, and a cartoon face behind the facemask with big eyes and a small nose', 'Smooth, round arms and legs, bigger gloves and chunkier cleats, in the same uniforms, numbers and colors', 'Players without a helmet (the podium, the Hall of Fame) have the round Pocket Basketball head with hair, and the officials show their faces under their caps', 'Six skin tones, the same as Pocket Basketball\'s', 'The dark visor is now only on players who choose one, so faces show']],
    ['3.35', 'December 2026', ['Brighter colors: more light on the players and the field, a greener field, richer team colors and livelier stands, at night, by day, at dusk and in the rain', 'The colors stay bright on phones that turn off the glow effect to keep up', 'The game asks search engines more firmly not to list it or its pictures']],
    ['3.34', 'December 2026', ['The coin toss works as in the NFL: the visiting captain calls it, and the winner chooses to receive, kick off, pick a goal or defer; the other side takes what is left', 'The second half goes to the side with the second-half choice, so a winner who kicks off can see the other side get the ball in both halves', 'Overtime has its own coin toss at midfield, called by the visiting captain, with no deferring', 'The teams change ends every quarter and the wind now changes sides with them, so it helps each team in turn', 'New referee calls for kicking off and for picking the north or south goal']],
    ['3.33', 'December 2026', ['381 new booth lines, so the calls you hear most repeat far less: downs and distance, runs, passes, first downs, sacks, turnovers, scores, kicks, the clock and the final whistle', 'The analyst has new remarks for every situation he covers, including each of the newer fouls', 'The stadium announcer has more third-down calls, and the players on the field have new snap counts, audibles and defensive calls']],
    ['3.32', 'December 2026', ['The referee now calls every flag by name, including the newer ones: horse-collar, hip-drop, illegal contact, offensive pass interference, too many men, running into the kicker, illegal block in the back and offside on a kickoff', 'New referee calls for offsetting fouls, half the distance, rekicks, ten-second runoffs, untimed downs, replay reviews and fair catch kicks', 'Defensive fouls before the snap are now called encroachment or neutral zone infraction, as in the NFL', 'The stadium announcer calls home touchdowns and field goals, welcomes the home team back for the second half, warns of the last minute of each half, gets the crowd loud on the visitors\' third downs, and announces overtime', 'The booth has new lines for fair catch kicks, fumbles brought back to the spot, untimed downs and games that end without a try', 'Penalties of 11 to 14 yards were announced in silence; they are spoken now']],
    ['3.31', 'December 2026', ['The NFL\'s fair catch kick: after a fair catch, your next snap may be a free kick for three from the spot of the catch, with nobody rushing. The Field Goal card shows it. If the catch is made as time runs out in a half, you get one untimed down to try it.', 'Punts and field goals now take time off the clock, as in the NFL: a punt with a second left ends the half, and a field goal takes about three seconds.', 'The Field Goal card always shows the right distance, also on the first snap after the ball changes hands.']],
    ['3.30', 'December 2026', ['The NFL\'s injury runoff: after the two-minute warning, an offense with no timeouts left that has a man hurt on a running clock loses ten more seconds, unless the defense is behind.']],
    ['3.29', 'December 2026', ['Four more NFL flags: offensive pass interference (10 yards and the down again), illegal contact (5 yards and a first down), too many men on the field (5 yards) and running into the kicker (5 yards, taken only when it gives a first down or another try at a missed field goal).', 'The referee no longer reads out a five-yard flag as five point seven yards.']],
    ['3.28', 'December 2026', ['Two more NFL personal fouls: the horse-collar tackle (pulling a runner down from behind by his collar) and the hip-drop tackle. Each is 15 yards and an automatic first down.']],
    ['3.27', 'December 2026', ['Two NFL fumble rules: a fumble that goes forward and out of bounds comes back to where it came out, and on fourth down or after the two-minute warning a team-mate who falls on a fumble ahead of the spot has it where it came out, so no touchdown from a fumble forward into the end zone.']],
    ['3.26', 'December 2026', ['No try after a touchdown that ends the game, as in the NFL: an overtime touchdown wins it at once, and a touchdown on the last play of the game skips the kick when one or two more points cannot change who wins.']],
    ['3.25', 'December 2026', ['The NFL\'s momentum rule now covers kick and punt returns: a returner carried into his end zone from inside his 5 keeps the ball where he caught it, and one who backs into the end zone from farther out and is downed there gives up a safety.']],
    ['3.24', 'December 2026', ['The NFL\'s ten-second runoff: in the last minute of a half, a false start, delay of game or intentional grounding by the offense takes ten more seconds off the clock, unless the offense uses a timeout.']],
    ['3.23', 'December 2026', ['At your own 1-yard line the QB Kneel card warns that kneeling there is a safety.']],
    ['3.22', 'December 2026', ['Intentional grounding from your own end zone is now a safety, as in the NFL, and the 10-yard penalty never takes the ball more than half the way to your goal line.']],
    ['3.21', 'December 2026', ['The computer no longer kneels from its own 1-yard line when it leads by two or less, since that would give up a game-tying or losing safety.']],
    ['3.20', 'December 2026', ['The NFL\'s momentum rule: a defender who intercepts near his own goal line and is carried into the end zone keeps the ball where he caught it, and one who runs back into his end zone from farther out and is downed there gives up a safety.']],
    ['3.19', 'December 2026', ['The empty Hall of Fame is shorter: it no longer says twice how a retired career gets in.']],
    ['3.18', 'December 2026', ['A fumble that goes out of bounds in the end zone the offense is attacking is now a touchback, the defense\'s ball at its 20, as in the NFL.']],
    ['3.17', 'December 2026', ['Milestones, career trophies and Training camp keep each number on the same line as what it counts, like 50 points or 1,000 yards.']],
    ['3.16', 'December 2026', ['On the home screen, your career and season lines keep each number with its word, so season 1 no longer breaks across two lines.']],
    ['3.15', 'December 2026', ['On narrow phones the Social feed\'s section buttons no longer run their words together.']],
    ['3.14', 'December 2026', ['On narrow phones the season tabs and your career\'s stats tabs no longer run their labels together.']],
    ['3.13', 'December 2026', ['How to play: the Controller page now shows every button, including A to kick, LB and RB tackles on defense, the pass-rush moves, and fast forward and skip while you watch a drive.']],
    ['3.12', 'December 2026', ['After a free play, the Decline choice shows the same yards as the play\'s result above it.']],
    ['3.11', 'December 2026', ['In your career\'s Upgrade tab, the Spend for me after games switch sits at the right edge like every other switch.']],
    ['3.10', 'December 2026', ['Online: your own chat messages show your name and the time clearly on any accent color, and the Play a friend button is laid out properly.']],
    ['3.09', 'December 2026', ['Career News keeps each week\'s stories together. A chapter story, like winning the camp battle, used to start its own Week 1 group beside the Wk 1 stories.']],
    ['3.08', 'December 2026', ['A false start, illegal formation or delay of game by the offense no longer stops a running clock, as in the NFL, so you can\'t jump early on purpose to save time late in a half.']],
    ['3.07', 'December 2026', ['Untimed downs, as in the NFL: a half or the game no longer ends on a play where the defense fouls and you take the flag. Pass interference on a last-second throw now gives you one more play from the spot.']],
    ['3.06', 'December 2026', ['Long one-word names fit on your career card and the home screen. Before, they broke in the middle of the word or pushed your rating off the card.']],
    ['3.05', 'December 2026', ['The Field Goal card on the play-call sheet shows how long the kick would be, so you can decide on fourth down before you line up.']],
    ['3.04', 'December 2026', ['A kneel-down from your own 1-yard line is now a safety, as in the NFL: the quarterback goes down in his own end zone, 2 points to the other side, and you kick off from your 20.']],
    ['3.03', 'December 2026', ['On a first visit the game\'s name and a loading bar show while it downloads, instead of a blank screen.']],
    ['3.02', 'December 2026', ['Leaving a game now closes anything still open on top of it. Before, if a friend\'s game ended while your Leave the game? box was open, the box stayed over the result.']],
    ['3.01', 'December 2026', ['The tutorial now tells keyboard and controller players how to kick field goals and kickoffs: stop the marker in the green with Space or A.']],
    ['3.00', 'December 2026', ['With your phone sideways, the formation filters on the play-call sheet no longer crowd the tabs above them.']],
    ['2.99', 'December 2026', ['On narrow phones the career tabs no longer run their labels together, and your age and season stay on one line.']],
    ['2.98', 'December 2026', ['Career so far has a Back button at the top. Erase and start a new career now asks you to tap again before deleting your career.']],
    ['2.97', 'December 2026', ['Lighter on your battery in the menus: the stadium behind them is drawn half as often, at the same slow pace.']],
    ['2.96', 'December 2026', ['When a career season ends, awards night, the All-Star Game and the contract offers lead back to Career Home, where the next step is.']],
    ['2.95', 'December 2026', ['After a game, Back to menu and Continue stay on screen while you scroll the box score, in exhibitions, seasons, careers and the All-Star Game.']],
    ['2.94', 'December 2026', ['Start practice, Start season and Start career also stay in reach at the bottom of their screens.']],
    ['2.93', 'December 2026', ['Lighter on your battery while paused: the field is drawn once and held, instead of 60 times a second behind the pause menu.']],
    ['2.92', 'December 2026', ['The Kick off button on the Exhibition screen stays in reach at the bottom while you pick teams and settings.']],
    ['2.91', 'December 2026', ['With a keyboard or controller you can kick field goals, extra points and kickoffs again: stop the marker in the green with Space or A. On a touch screen they stay swipe only.', 'Repeated flags at your own 1-yard line no longer add to the yards you need for a first down.', 'Repeating a field goal from your last game shows a whole number of yards, and the field goal button in Training camp no longer touches Free practice.']],
    ['2.90', 'December 2026', ['The 3D stadium and uniforms need less temporary memory to load. Players share the shapes used for jersey names and numbers.']],
    ['2.89', 'December 2026', ['Returning players can load saved commentary packs directly from their phone, including the team introductions.']],
    ['2.88', 'December 2026', ['Player animation uses fewer calculations each frame, including on replays and uniform portraits.']],
    ['2.87', 'December 2026', ['Restored the graphics and play timing from v2.85. The renderer skips unused equipment and shares leg animation data between the pants and their stripes.']],
    ['2.85', 'December 2026', ['The 3D library loads from the game site and can be reused on return visits. Play-call sheets draw nearby diagrams first, and coach suggestions take less work late in games.']],
    ['2.84', 'December 2026', ['Players have fuller padded jerseys, fitted shoulder caps and shaped thigh and knee pads. Close-ups show a defined jaw and nose, and cleats flex across a wider forefoot.']],
    ['2.83', 'December 2026', ['Career Home leads with your next matchup, progression target and game-day actions.', 'Training Camp lets you repeat your last game situation, set down and distance in free practice, or try five swipe field goals from 48 yards.']],
    ['2.82', 'December 2026', ['Fifty new recorded commentary lines. The booth spots an offense backed up inside its own five, calls first down near midfield, and distinguishes long field-goal attempts from short ones. Listen for new reactions to loose punts, kicks off the upright, and overtime.']],
    ['2.81', 'December 2026', ['Ellis Ward and Cal Danner have 18 new recorded calls, from the opening kickoff to fourth-down conversions and late ties. Their names appear in commentary captions.', 'Listen for the visiting section after big road plays. New rookie classes also draw from a larger pool of first and last names.']],
    ['2.80', 'December 2026', ['Field goals, extra points and kickoffs use a swipe. Angle the swipe to aim, and swipe longer and faster for more power.']],
    ['2.79', 'December 2026', ['Meet your position coach at midseason. Review your recent grades, playoff position and remaining division games, then choose a second-half assignment worth 250 XP.']],
    ['2.78', 'December 2026', ['Each career chapter has a conversation to play through. Choose your reply on the career hub, see how it turns out after your next game, and revisit the scene in your schedule.']],
    ['2.77', 'December 2026', ['Career results show which chapter goals you advanced that game, with the counts before and after. Tap a played game in your season schedule to revisit its progress.']],
    ['2.76', 'December 2026', ['Win the starting job during Rookie camp battle or Fighting for the job to begin First Starts. Your coach follows your starts, and your earlier goals and XP stay on your record.', 'Some returning career chapters now reward road wins or meeting your weekly game goals.']],
    ['2.75', 'December 2026', ['The coach explains the top offensive call. Save plays and find them again under Favorites.', 'Your career matchup shows the trust needed for more drives, or your next chapter goal once you start.']],
    ['2.74', 'December 2026', ['Find Play a friend under Online. You can now paste a game code with spaces or a dash.']],
    ['2.73', 'December 2026', ['Removed shadows from the field, players, football and menus in both 2D and 3D. The player-shadow switch has also been removed from Settings.']],
    ['2.72', 'December 2026', ['Lighter on your phone: each frame of the field takes about a tenth less work to set up, and simulated games run about a tenth faster', 'Nothing about how it looks or plays has changed: every picture and every result is the same']],
    ['2.71', 'December 2026', ['Back on your phone during a game opens the pause menu instead of leaving the page and losing the game', 'Tutorial: tapping a play card while a coach note is up calls that play, and a tap beside a note moves on', "Shorter tips, so they no longer climb over the receivers on a small phone, and no repeat tips under the tutorial's notes", 'The menu tiles fit every phone width: Exhibition no longer breaks in two']],
    ['2.70', 'November 2026', ["Handoffs: the ball stays in the quarterback's hands until the back takes it, with no more frames of it hanging between them", 'A blocked extra point is a live ball: the defense can run it back the length of the field for two points', 'No game clock runs on an extra point, even a blocked one']],
    ['2.69', 'November 2026', ['Kickoffs that bounce: about three in ten that come down short of the goal line are driven low, hit the turf and skip on, and everyone may go once it lands', 'One that lands in the field and rolls into the end zone, or is downed there, is a touchback to the 20 (in the air it is still the 35)', 'Onside kicks are played: both sides walk to the onside line-up, the ball takes a high hop, and both go for it', 'A blocked field goal is a live ball: fall on it, or pick it up and run it back']],
    ['2.68', 'November 2026', ['Field goals and extra points line up like the pros: the line shoulder to shoulder, a wing off each end, the holder seven yards back', 'The defense lines up to block it: nine on the line, never more than six on one side of the snapper, nobody over him, one man back for a fake', 'The rush is real: the inside men fight in their gaps, the edge men come round for the block point, and nobody freezes while the ball is in the air', 'Kickoffs by the 2026 rules: five receivers on their 35, the cover men set exactly as the rule says, a kick out of bounds gives them the ball at their 40', 'Onside: a button on every kickoff you make, at any score, recovered about 1 in 11 (the screen that stopped your kickoffs when behind is gone)', 'Kicks go to 68 yards, and the computer tries from 55 (60 when it is behind late)', 'Kickoffs in simulated games are returned (they all started at the 35): the drive begins near the 31 on the average, as in 2025']],
    ['2.67', 'November 2026', ['The defense lines up to what it sees: it sets its strength to your tight end, and a linebacker or safety covering a slot man walks out to him before the snap instead of staying in the box', 'After the throw or the handoff the quarterback follows the play at a jog instead of standing frozen']],
    ['2.66', 'November 2026', ['Pass-rush moves: when the defender you play is locked in a block, tap Swim or Spin to get past him, or Bull to drive him back', 'Ends are better at swim and spin, tackles at the bull rush; your rating against his decides it']],
    ['2.65', 'November 2026', ['The other coach adapts: lean on the run and he loads the box, throw every down and he plays two deep', 'Call the same play again and again and he keys on it: his men read it sooner, and his linebackers come downhill at a keyed run', 'A note tells you when he picks up on something']],
    ['2.64', 'November 2026', ['On defense, tap any of your players to control him, before the snap or during the play', 'A drag still moves the man you have, wherever it starts; Switch still jumps to the one nearest the ball']],
    ['2.63', 'November 2026', ['Running backs have a style now: power backs break tackles, elusive backs make men miss, speed backs pull away', 'The better your back, the better his juke and stiff arm work', 'Feed your back: about half of all-run games go for 100 yards or more, and the broadcast marks a 100-yard game with his card']],
    ['2.62', 'November 2026', ['Running the ball is much better: your back reads his blocks and finds the hole or the cutback by himself', 'Runners fall forward through the tackle, and the ball is spotted where they land', 'Defenders dive at a runner from a stride away, so long runs are earned', 'The draw, toss, stretch, counter and zone read hit their landmarks: about four and a half yards a carry']],
    ['2.61', 'November 2026', ['The green on the throw ring is wider again: half its old size instead of a third']],
    ['2.60', 'November 2026', ['The green on the throw ring is a third as wide: a perfect throw takes real timing now', 'Throws let go just outside it miss, as before']],
    ['2.59', 'November 2026', ["What's new is half as long: the five latest versions, the rest under the topic tabs"]],
    ['2.58', 'November 2026', ['The weekly recap has an injury report from around the league']],
    ['2.57', 'November 2026', ['Tackles: at the hit the runner gives ground, so the tackler no longer sinks into his chest']],
    ['2.56', 'November 2026', ["Handoffs: the quarterback holds the ball out until the back's belly is on it, instead of it floating across the gap"]],
    ['2.55', 'November 2026', ['Linemen put their hand on the turf in a three-point stance (it hovered a few inches up)', "A catch: the ball is in the receiver's hands on the frame he catches it, instead of a flicker beside them"]],
    ['2.54', 'November 2026', ['Pinch to zoom on the menus, if you need the text bigger (still off in a game)', 'Field goals: the holder catches the snap and keeps his finger on top of the ball until it is kicked']],
    ['2.53', 'November 2026', ["The tutorial game: a new player's first game teaches every control, one at a time, in a real game", 'Picking a play, the snap, running, passing, downs, kicks, your kickoff and defense, each in a short coach card right when you need it', 'Play it again any time from the Tutorial tile on the menu or the top of How to play']],
    ['2.52', 'November 2026', ['Franchise: players you release, let go or cut, and free agents you pass on, sign with other teams', 'They play for their new team when you meet, and Office > Moves shows where everyone went']],
    ['2.51', 'November 2026', ['Play a friend: your friend hears the game (sounds and the booth) on their own phone', 'They are the visitors, so they call the coin toss, and whoever wins chooses', 'Their own halftime screen, and their own audibles, flips and time outs']],
    ['2.50', 'November 2026', ['Season: a Play or Coach switch on the next game, so you can call the plays and let the computer play them', 'Career: your own line in the weekly MVP race, with your place if you are not in the top three', 'Snow piles up as the game goes on: a dusting at kickoff, a white field by the fourth quarter']],
    ['2.49', 'November 2026', ['Your kicks go on their own: when the red count is done the ball is snapped (or the kicker starts his run-up), and you still have to kick it', 'Too slow on a field goal or punt and the rush blocks it; a kickoff left too late comes up short']],
    ['2.48', 'November 2026', ['Anthem: the hand lies flat on the chest instead of sticking out beside it.', 'Face-off: arms really fold across the chest, and the fist goes to the heart.']],
    ['2.47', 'November 2026', ['Smoother players: elbows, knees and hips now bend as one piece of skin instead of stiff parts meeting at a ball.', 'Works in both looks, close up and from the game camera.']],
    ['2.46', 'November 2026', ['Throwing makes sense now: the farther the throw, the longer you hold. A tap for a short one, about a second for a deep ball', 'Let go in the green and every throw is a proper spiral: deep balls no longer float']],
    ['2.45', 'November 2026', ['The small line under a banner is readable on every screen']],
    ['2.44', 'November 2026', ['Players are built more like football players: thicker arms, sleeves and gloves']],
    ['2.43', 'November 2026', ['Franchise: start a Season as a franchise and run the front office too', 'Contracts and the salary cap, your depth chart, re-signing, free agency and a seven-round draft, season after season']],
    ['2.42', 'November 2026', ['Play a friend: your friend now plays too. They snap, throw, run and tackle on their own phone, looking down the field from their end']],
    ['2.41', 'November 2026', ['Play a friend: head to head, phone to phone. One phone hosts and shows a code, the other types it in', 'Each of you calls your own side every snap, offense or defense, and the players run the calls']],
    ['2.40', 'November 2026', ['Tackles: a runner getting up no longer sinks into the turf, and one taken down from behind keeps the ball on top of the grass']],
    ['2.39', 'November 2026', ['Your plays: draw your own routes on any formation, name the play and call it under Mine on the play sheet', 'Find it in Training camp, and try your plays in Free practice']],
    ['2.38', 'November 2026', ['Cleaner pile-ups: players beside a tackle step clear of the men on the ground instead of standing inside them']],
    ['2.37', 'November 2026', ['Free practice in Training camp: pick your side, their coverage or their kind of play, and where the ball is, then call any play as often as you like']],
    ['2.36', 'November 2026', ['Controls in Settings: put any controller button or action key where you want it', 'The buttons beside the field and How to play show your layout']],
    ['2.35', 'November 2026', ['Sliders in Settings: their passing accuracy, their pass coverage, their tackling and your fatigue, each from 0 to 100']],
    ['2.34', 'November 2026', ['Milestones you have earned show as a grid of badges', 'Contract offers are tighter: Sign and Ask more sit beside each bonus', 'Daily challenges show your week and what the next Legacy levels bring']],
    ['2.33', 'November 2026', ['Tidier tab rows on the career and season pages, and the screen checker no longer cries wolf about them']],
    ['2.32', 'November 2026', ['Coach mode in Exhibition: pick Coach and you call every play on offense and defense while the computer plays them out', 'Time outs, challenges and fourth-down calls are still yours, and Fast fwd speeds the plays up']],
    ['2.31', 'November 2026', ['Holiday games: Thanksgiving is played on the Thursday, Christmas on the day, and Halloween weekend gets its own look too', "On a holiday the stadium boards wear the day's colors, the matchup card says which holiday it is, and the booth has a word for it"]],
    ['2.30', 'November 2026', ['Two new tackles on defense: Wrap is the sure one (short reach, never jars the ball loose) and Cut goes low (beats a stiff arm or a lowered shoulder, but a hurdle or a juke beats it, and a miss leaves you on the turf)']],
    ['2.29', 'November 2026', ['On defense before the snap: Press walks your corners up to jam the receivers, Off backs them up seven yards (one button, it cycles)', 'Double puts your free safety over the top of their best receiver, leaving the deep middle open']],
    ['2.28', 'November 2026', ['When an ability you have equipped makes the difference, its name flashes over your player: Escape Artist, Wheels, Quick Release or Pinpoint', 'New quarterback ability, Blitz Reader: a red mark over every blitzer before the snap']],
    ['2.27', 'November 2026', ['A long bad stretch as a backup can get you cut: three straight games under 25 coach trust and you are released (the coach warns you first)', 'Released, you pick one of three practice squads: practice and run the scout team without dressing, and earn your way back to the active roster at 40 trust']],
    ['2.26', 'November 2026', ['Your career now has a legacy score out of 1,000: skill, trophies and fame in one number', "See where you rank among the league's all-time greats, with the names just above and below you, at the top of Stats and when you think about retiring"]],
    ['2.25', 'November 2026', ['Chapters now have stakes: win the camp battle and you are named the starter, each contract-year goal adds 8% to your next deal, a full comeback wins Comeback Player of the Year, a full franchise season makes you the face of the franchise, and the rookie you mentor thanks you in public', 'A voice follows your chapter through the season (your coach, your agent, the owner, the local paper or the rookie), and it changes when you fall behind', 'Dots on the chapter card show the goals met, and Season by season lists every chapter and how it went']],
    ['2.24', 'November 2026', ['The ball stays in the hands: after a catch it is pulled in with both hands instead of trailing behind them', 'A pitch or a handoff to a back who is out of reach is tossed across with an underhand swing, not jumped from one man to the other', 'Kick and punt returners put their hands up and catch the ball at the chest', "The quarterback's ball stays in his hand when his hands part (winding up, riding the handoff), a tackled runner keeps it tucked as he goes down, and a false start leaves it on the turf"]],
    ['2.23', 'November 2026', ['Five new career chapters: Rookie camp battle, Contract year, The franchise quarterback, The comeback and The mentor, each with its own three goals', "Every season now opens on your chapter's card, and when it ends Home shows how the chapter went", 'As the mentor, the rookie the team drafted asks for your help most weeks']],
    ['2.22', 'November 2026', ['Your look in a career has more: a nickname, your height and build, eye black, the color of your play-call wristband and your throwing motion (standard, quick release or over the top)', 'Your height and build show on the field and on your card, with your listed height and weight', "The booth's captions and the cards on the broadcast call you by your nickname after your touchdown passes, and the feed uses it too"]],
    ['2.21', 'November 2026', ["What's new is easier to find: a note on the main menu after every update, and a card at the top of Settings, More", "What's new shows the version you are on first, then the updates sorted: Latest, Career, Field, Sound and Look", 'Settings has five tabs with icons: Game, Look, Sound, Access and More']],
    ['2.20', 'November 2026', ['Choose how your career starts: the combine, a top-five pick, a late first-round pick, a day-three pick, undrafted or a veteran backup', 'Pick your team, or let the league decide where you land']],
    ['2.19', 'November 2026', ['A new career is a quarterback: the wide receiver choice is gone (receiver careers you already have still play)']],
    ['2.18', 'November 2026', ['Career chapters: each season you are fighting for the job, the starter, a star or a veteran, with three season goals of its own worth 500 XP each']],
    ['2.17', 'November 2026', ['Fake punts and fake field goals: line up to kick, then the punter or the holder throws, or the holder takes off', 'Look out on fourth and short: now and then the other coach fakes it too']],
    ['2.16', 'November 2026', ['The commentary is ready about twice as fast: half of it downloads first and the rest follows in the background']],
    ['2.15', 'November 2026', ['The game loads faster: one compressed file instead of twenty, about a third less to download']],
    ['2.14', 'November 2026', ['Only perfect throws are caught: let go in the green and it is caught, outside the green it misses your man']],
    ['2.13', 'November 2026', ['The play clock is on the scoreboard before every snap, for both teams, and turns red in its last five seconds', 'After a play that ends in bounds the game clock now keeps running with the play clock until the snap, as in the NFL; the two-minute warning stops it, and time can run out before the snap', 'After kicks and punts the play clock starts at 25, as it should']],
    ['2.12', 'November 2026', ['Hot and cold players: a run of big plays heats a player up and he plays a little better, a run of bad ones cools him down; a small orange or blue badge on a receiver shows it']],
    ['2.11', 'November 2026', ['The last 25 commentary lines are recorded: all 200 new ones are in']],
    ['2.10', 'November 2026', ["A halftime report: each side's impact player of the first half and, in Season and career, the playoff picture in your conference"]],
    ['2.9', 'November 2026', ['A weekly recap in Season and career: the Players of the Week, the MVP race and the league leaders, after each week']],
    ['2.8', 'November 2026', ['In a career you now call the defense when the other team has the ball: pick a coverage or a blitz before each of their snaps, then watch it play out', 'Rather not? Tap Coach calls it, or switch it off in Settings, Rules']],
    ['2.7', 'November 2026', ['300 new plays: 260 on offense in every formation (zone, power, toss, draws, quarterback runs, RPOs and about thirty pass concepts with play action and rollouts) and 40 new defensive calls', 'A filter under the play tabs: pick a formation on offense, or zone, man or blitz on defense', "The coach's tab shows his twelve best calls for the moment"]],
    ['2.6', 'November 2026', ['The weather can turn during a game: rain or snow may come in, or blow over, at a quarter break, and the wind picks up with it']],
    ['2.5', 'November 2026', ['Wind in outdoor stadiums: an arrow by the scoreboard shows which way and how hard', 'A wind at your back adds yards to field goals, punts and kickoffs; into it they come up short, and long throws get harder', 'No more captions from the last game showing up in the next one']],
    ['2.4', 'November 2026', ['When a flag is thrown, the scoreboard shows FLAG until the call is made', 'The kick countdown is easier to read']],
    ['2.3', 'November 2026', ['25 more commentary lines recorded: 175 of the 200 new ones are in']],
    ['2.2', 'November 2026', ['25 more commentary lines recorded: 150 of the 200 new ones are in']],
    ['2.1', 'November 2026', ['25 more commentary lines recorded: 125 of the 200 new ones are in']],
    ['2.0', 'November 2026', ['25 more commentary lines recorded: 100 of the 200 new ones are in']],
    ['1.99', 'November 2026', ['25 more commentary lines recorded: 75 of the 200 new ones are in']],
    ['1.98', 'November 2026', ['25 more commentary lines recorded: 50 of the 200 new ones are in']],
    ['1.97', 'November 2026', ['Commentary captions are on by default now; switch them off in Settings, Comfort']],
    ['1.96', 'November 2026', ['25 new commentary lines recorded, the first of 200 on their way: 25 more arrive every hour', '200 new social media comments after career games', 'Auto XP spender in a career: spend it all in one tap on the Upgrade tab, or switch on Spend for me after games', "Captions now show a line's words even while the voices are still downloading", 'Skip a cutscene, a replay or a drive and the announcers catch up to what is on screen']],
    ['1.95', 'November 2026', ['Daily challenges are claimed now: finish one, then tap Claim on the Daily page for its XP', 'The Daily strip on the menu glows green when there is XP waiting', 'Anything left unclaimed when the day ends is added for you, so nothing is lost']],
    ['1.94', 'November 2026', ['Snap and Kick carry a small tag: Wait in red while pressing would be a penalty, Ready in green when you can go']],
    ['1.93', 'November 2026', ['The throw ring fills in 1.3 seconds: slower than before 1.92, quicker than two']],
    ['1.92', 'November 2026', ['The throw ring now takes two seconds to fill, so the green is easier to hit']],
    ['1.91', 'November 2026', ['No count on ordinary plays: Snap is red only until your own players are set, then you can go', 'Kickoffs, field goals and punts keep the three-second count']],
    ['1.90', 'November 2026', ['Snap and Kick start red with a three-second count while the players get set', 'Go early and it is a flag: a false start on a play, a field goal or a punt, offside on your kickoff (kicked again from five yards back)']],
    ['1.89', 'November 2026', ["The open-man markers are off for now: no green ring round a receiver's letter and no OPEN on the buttons, so you read the coverage yourself"]],
    ['1.88', 'November 2026', ['The throw ring fills in about a second now, close to half the speed, so the green is much easier to let go in', 'A throw let go in the green is caught every time, unless a defender right on him gets a hand to the ball']],
    ['1.87', 'November 2026', ['The throw ring is bigger and much thicker, on a dark disc, so the green window and the line stand out from the grass', 'Open receivers light up on the buttons: a glowing green ring, the word OPEN, and the others dim']],
    ['1.86', 'November 2026', ['Throwing has a ring now: hold a receiver and a line runs round him, let go in the green for a perfect throw', 'The green is wider the more open he is, so a wide green means throw it', 'After the throw the ring tells you: Perfect, Slightly early, Late', 'Timed catching is gone for good: catches are automatic, with no setting for it', 'New daily challenge: throw three perfect passes']],
    ['1.85', 'November 2026', ['Catching is automatic again: no ring and nothing to tap when your pass is in the air', 'Timed catching is now a choice (Settings, Sound and more, Rules), and a mistimed tap no longer costs you']],
    ['1.84', 'November 2026', ['Indoor games open on the field, not on the top of the roof']],
    ['1.83', 'November 2026', ['A newly earned milestone pops in without fading, so its text is readable straight away']],
    ['1.82', 'November 2026', ['Screen readers announce play results, toasts and the down and distance', 'Larger text now covers the start menu too']],
    ['1.81', 'November 2026', ['Players no longer bob up and down as they shuffle: the fix that keeps feet on the turf is smoothed']],
    ['1.80', 'November 2026', ['Punts: the ball drops onto the punter\u2019s foot as his leg comes through']],
    ['1.79', 'November 2026', ['Kicks line up: the kicker runs up to the ball and his foot meets it, on kickoffs and field goals', 'The holder leans over with a finger on the ball, and the punter holds the ball until he drops it onto his foot']],
    ['1.78', 'November 2026', ['Feet stay on the turf: linemen and defenders no longer sink into it when they shuffle', 'The line sets properly: fingers down on the turf, and the center\u2019s hand on the ball before the snap']],
    ['1.77', 'November 2026', ['The handoff is made hand to belly: the quarterback reaches the ball out to the back', 'The ball stays between both hands at the give and in the two-hand celebration']],
    ['1.76', 'November 2026', ['The ball is attached to the hands now: between both hands in the pocket, in the carrying hand on the run, wherever the hands go']],
    ['1.75', 'November 2026', ['Running with the ball: the carrying hand is back on the front point of the ball']],
    ['1.74', 'November 2026', ['The ball is held in the fingers now, not through the palm: in the pocket, in the throwing hand and on the run']],
    ['1.73', 'November 2026', ['Holding the ball: the quarterback has both hands on it in the pocket, and a runner tucks it against his ribs with his hand over the point']],
    ['1.72', 'November 2026', ['Pick your team\u2019s touchdown celebration for Exhibition and Season, in Settings under Sound and more']],
    ['1.71', 'November 2026', ['A milestone you just earned is marked New: on the start menu, and first in the list when you open Milestones']],
    ['1.70', 'November 2026', ['Social: the followers trend takes one line, so your feed starts higher', 'Captions no longer linger over the menus after a game']],
    ['1.69', 'November 2026', ['Captions now work with the sound off, or with the commentary switched off']],
    ['1.68', 'November 2026', ['Ten new milestones to earn, from Forty burger to Centurion: 35 in all', 'Three new titles: Cannon, Red Hot and Centurion']],
    ['1.67', 'November 2026', ['Upgrades feel like upgrades: the point counts up, its bar slides, and your overall rating glows when it rises']],
    ['1.66', 'November 2026', ['At the podium each answer shows what its tone does: trust up, hype up, or a callout that follows you']],
    ['1.65', 'November 2026', ['Color-blind friendly receiver colors: Settings, Comfort']],
    ['1.64', 'November 2026', ['Pick the stadium behind the menus in Settings, Look: night, afternoon or dusk, and rain or snow once you have the Mudder milestone']],
    ['1.63', 'November 2026', ['Followers, hype, coach trust and chemistry count to their new figures, and their bars slide', 'New records, career highs and trophies pop in on the result sheet']],
    ['1.62', 'November 2026', ['The reaction after a game opens on the top five posts, with chips for media, fans, players and everything']],
    ['1.61', 'November 2026', ['Larger game buttons: Settings, Comfort, Game button size']],
    ['1.60', 'November 2026', ['Milestones opens with everything you have earned in one row: titles, jerseys, colors and your Legacy level']],
    ['1.59', 'November 2026', ['XP counts up when you earn it and down when you spend it', 'Tap your title on the start menu to change it']],
    ['1.58', 'November 2026', ['Commentary captions: turn them on in Settings, Comfort, to read what the announcers, the referee and the stadium are saying']],
    ['1.57', 'November 2026', ['Titles to earn and wear: fifteen of them, from Rookie to Hall of Famer, picked on the Milestones screen', 'Your title shows on the start menu']],
    ['1.56', 'November 2026', ['Settings has a Comfort part: larger text, stronger contrast and less motion', 'Four new accent colors to earn: every fifth milestone opens one', 'Milestones shows which color comes next']],
    ['1.55', 'November 2026', ['After a game the result sheet is in three parts: your game, your XP and the game itself', 'Halftime and final sheets: team stats, scoring and leaders each on their own chip', 'Your best and worst snap shown as two small cards']],
    ['1.54', 'November 2026', ['Season: the schedule shows two games across, with the next one outlined', 'Season: last week\u2019s scores have their own chip beside the standings', 'Season: Start over moved to the Team tab']],
    ['1.53', 'November 2026', ['Jerseys fits one screen: pick a team from its badge and see all six of its styles, found or not']],
    ['1.52', 'November 2026', ['Career: My season shows your whole schedule, with the bye and the games still to come', 'Social: the weekly post buttons are one neat row']],
    ['1.51', 'November 2026', ['Exhibition: pick either team from one list, with You and Opponent chips and a chip for each conference', 'Settings in two parts, rosters by offense and defense, with column labels', 'New season, New career and Edit teams list one conference at a time']],
    ['1.50', 'November 2026', ['How to play, the Rule book and What\u2019s new open one part at a time: tap a chip to change part', 'Milestones split into To earn and Earned', 'Menu tiles no longer cut their text short']],
    ['1.49', 'November 2026', ['Many more questions at the press conference after a career game: your biggest play, how they tried to stop you, halftime, the turning point, the defense, the weather, overtime, the home crowd, your family, who taught you, social media, awards, the trade deadline, pressure, your legacy and more. They are drawn at random from what fits the game, and topics from the last few weeks are passed over', 'Reporters remember what you say. Promise to fix something and next week they ask whether you did. Call your team the best in the league and they bring it up after a loss. Talk trash about a team and it comes back when you play them again. Point fingers and they ask about the locker room. Dodge too many questions and they call you on it', 'It counts beyond the podium too: what you say at media day, on your live stream and in a clap back at your rival is remembered the same way', 'Fans keep receipts: when a big claim from the last few weeks comes true or falls flat, a post holds your old words up against the score']],
    ['1.48', 'November 2026', ['Reply to your mentions: tap Reply under a post this week and thank them, make a joke or clap back. Three replies a week. Thanks always goes down well, a joke usually lands, and a clap back is the big swing: a rival is fair game, but a critic can turn it on you and the coach reads the internet. A good one can go viral', "Answer your messages: your mom, your agent, a teammate and your rival each give you a choice. Stay late with a teammate for chemistry, ask your agent for a deal for hype, or post the rival's message for everyone to see", 'Go live once a week: three fan questions on a stream, three ways to answer each. The crowd grows when an answer lands and thins when it does not, and how it went decides the followers and hype', 'Run a poll as your weekly post, and see how the fans voted', 'The top of the Social tab shows Go live, the replies you have left and the messages waiting on you']],
    ['1.47', 'November 2026', ['Players of the Week: every week each conference names an Offensive, a Defensive and a Special Teams Player of the Week, as the NFL does. See them all under Stats, Honors in a career, and under the new League tab in a season', 'Players of the Month and Rookies of the Month, named when September, October, November and December end. In a career, being Player of the Week twice in a month makes you Player of the Month (600 XP), and an A average in your first season makes you Rookie of the Month (300 XP)', 'League leaders can be cut to one conference, and a season you run as a team has league leaders of its own', 'The career hub opens on a new Home tab: what is next and what needs an answer. The tabs sit right under your card and stay at the top while you scroll', 'Long pages are cut into parts you can see at a glance: Season into Standings, Scores, My season and Roster, and Stats into Season, Leaders, Honors, Records and Trophies. Nothing was removed']],
    ['1.46', 'November 2026', ['Timed catching: when your pass is in the air a ring closes on the receiver. Tap as it meets the mark (anywhere on the field, the Catch button, or Space) and he holds on through contact', 'Scramble coverage: once the quarterback leaves the pocket, defenders in zone pick up the nearest receiver, where before they stood and guarded grass', 'Daily challenges: three a day, in any mode, paying Legacy XP. All three pay a bonus, and days in a row pay more', 'Every Legacy level turns up a jersey']],
    ['1.45', 'November 2026', ['Jerseys to find: finishing a game can turn up an alternate uniform, for your team or any other. Your first game always finds one, and so does winning a title', "Six styles for every team, each cut from that team's own colors: Midnight, Frost, Solid, Flip, Slate and Chrome", 'A new Jerseys screen on the menu shows what you have found. Tap one to wear it, and your side plays in it in every mode']],
    ['1.44', 'November 2026', ['The trunk bends at the waist as well as the belt, so a player leaning, twisting or getting into a stance curves instead of tipping in one piece', 'Linemen put their fingers on the turf in a three-point stance', 'Hands join in celebrations and cutscenes: a fist for a pump, an open hand for a wave, a grip on a ball held up', 'The forearm turns with the wrist']],
    ['1.43', 'November 2026', ['Shoes bend at the toes now: on the push-off of every stride, in a backpedal and in a stance the front of the shoe lies on the turf', 'Players have a neck: the head turns and nods on it, where before it pivoted from inside the pads', 'Shoulders rise and come in when an arm goes up, and come forward on a reach']],
    ['1.42', 'November 2026', ['Players have real hands now: a wrist that bends and turns, four fingers with two knuckles each, and a thumb', 'Hands close round the ball to carry and throw it, open flat to block and to fend a tackler off, spread for a pass coming in, and make loose fists on the run']],
    ['1.41', 'November 2026', ['On the reaction page after a career game, Continue now sits in its own bar at the bottom of the screen with the posts scrolling above it. It used to float over the posts']],
    ['1.40', 'November 2026', ['The quarterback now holds the ball in his hand when he throws: his palm is against it from the wind-up to the release. Before, his hand was buried inside the ball']],
    ['1.39', 'November 2026', ["Safer sign-in: the page now refuses any script that is not the game's own, and a Google sign-in is checked more strictly before it is accepted", 'A full round of bug tests: games, careers, drills, every menu, and controller, keyboard and mouse play']],
    ['1.38', 'November 2026', ['A new look for the players, the same size as before: a helmet shaped like a helmet, with a facemask that stands out in front of the face', 'Shoulder pads with a flat deck and a cap over each shoulder; fuller arms and thighs; real cleats with a sole', "A new football: four leather panels with seams, proper laces, and no white stripes (the league's ball has none)"]],
    ['1.37', 'November 2026', ['Defense moves like defense: five kinds of tackle (met head on, from the side, run down from behind, a diving tackle round the knees, and the hit stick)', 'The hit stick is a real hit now: he loads, drives up through the runner and knocks him back off his feet', 'A missed tackle is a miss you can see: arms closing on air, a hand down to the turf, then back up to chase', 'The strip is a punch at the ball; defenders break down before contact, rip off blocks, and get their hands up at a throw', 'Pass rushers have four moves (bull rush, swim, rip, club); defensive linemen and defensive backs have their own stances']],
    ['1.36', 'November 2026', ['Catches are no longer a roll of the dice: a ball on the money to a man with nobody on him is caught, at any distance', 'Only a defender at the ball, a throw he has to reach for, or a wet ball can stop a catch', "The computer's passers miss their man a little more often instead of having passes dropped"]],
    ['1.35', 'November 2026', ['Pages no longer pull past their top or bottom']],
    ['1.34', 'November 2026', ['The deep ball: with time in the pocket you can now throw 55 to 65 yards in the air to a man running long, by the strength of the arm', 'A rusher on you takes a sixth off how far you can throw', 'Past 40 yards in the air even the right power is no sure thing']],
    ['1.33', 'November 2026', ['Create account now signs you in when the email already has an account', 'The Sign in button on the menu changes to your name as soon as you are signed in', 'A phone that has signed in before opens on Sign in']],
    ['1.32', 'November 2026', ['Signing in no longer restarts the game when your account has no careers in it yet']],
    ['1.31', 'November 2026', ['Signing in with Google on a phone no longer restarts the game: it now goes to Google and back in the same tab']],
    ['1.30', 'November 2026', ["Signing in on a phone with careers no longer asks which save to keep when the account's copy is empty"]],
    ['1.29', 'November 2026', ['Accounts: sign in with your email, Google or GitHub. It is the same account as in PocketBasketball', 'An account keeps a copy of your save, so a cleared browser or a new phone does not lose your career', 'Sign in from the top of the menu or from Settings']],
    ['1.28', 'November 2026', ['The anthem: before a playoff, a primetime or a rival game, and now and then any game, both sides line up hand on heart and the fireworks go up', 'The huddle: your eleven in a ring before the second half, hands in, and they break', 'The walk-off: a game won on its last score ends with the whole bench burying the man who won it', 'Awards night: when an award is yours, you are on the stage with the trophy first']],
    ['1.27', 'November 2026', ['A title screen: the stadium, the name coming in a word at a time, and Tap to start', 'A new start menu: your career on a big card with your player standing in it, the other modes as tiles, a bar of small things along the bottom', 'The stadium now shows behind the top of the menu, and everything rises into place when it opens']],
    ['1.26', 'November 2026', ['200 new comments in the social feed, from fans, the other side, neutrals, analysts and teammates', '80 new league news stories: signings, trades, injuries, coaches and odd things from round the league', '63 new things for your coach to say after a game', "37 new ways to write your game's headline", '20 new weekly events in your inbox']],
    ['1.25', 'November 2026', ['A sack gets its moment: the camera cuts to the sacker celebrating over the quarterback, his side round him', 'So does an interception or a fumble taken away: the man who came up with it celebrates with the ball', 'Halftime opens on your quarterback jogging off, then the wide shot', 'The team now runs out of a tunnel you can see, with its smoke and the stands round it (the first shot was nearly black)', 'Coin toss and draft shots are framed for an upright phone, and nothing from the game is left lying over a cutscene']],
    ['1.24', 'November 2026', ['The banner (Touchdown, Kickoff, First down) sits on its own dark band, so it reads over the stadium scoreboard and the crowd', 'Every button now answers a press', 'Sideways phones: the touchdown camera stands further back so the scorer is in the picture, and the banner no longer sits across the player card', 'Small phones: a long double name on the career card breaks at its hyphen, not in the middle of a word', 'A touchdown that ends a quarter gets its celebration before the teams change ends']],
    ['1.23', 'November 2026', ['Cutscenes are letterboxed, come up out of black and go back through it, with a soft dark edge round the picture', 'A change of shot is now a cut, and within a shot the camera drifts and eases in instead of standing still', 'A touchdown cuts straight to the scorer']],
    ['1.22', 'November 2026', ['Touchdowns are filmed in three shots: a push in on the scorer, a drift across his front while he celebrates, then a pull back over the whole side', 'Seven new celebrations: Phone call, Push-ups, Shimmy, Rock the baby, Statue, Bow and arrow and Ball spin (18 in all, picked at random)', 'Two new team celebrations: everyone poses for a picture, or does the wave', 'The ball takes part: a spike bounces away, and it is spun, cradled or held to the ear', 'The scorer plays to the camera, his teammates gather behind him, and the beaten side walks out of the shot']],
    ['1.21', 'November 2026', ['Three new menu songs in the style of the theme, Two minute drill, Under the lights and Kickoff, and the four play in a random order']],
    ['1.20', 'November 2026', ['The center has a hand on the ball before the snap and fires it back between his legs, on every play and every kick']],
    ['1.19', 'November 2026', ['Field goals and extra points have a holder: the snap comes back, he puts the ball down, and the kicker steps in and kicks it', 'Punts: the snap goes back to the punter, who takes his steps and drops it onto his foot']],
    ['1.18', 'November 2026', ['Kickoffs are kicked: the kicker runs up, plants beside the ball and swings through it', 'Punts and field goals: a backswing, the foot meets the ball, a high finish', 'The ball waits for the foot on every kick, and a punt is dropped from the hands']],
    ['1.17', 'November 2026', ['Line play: pass blockers sit back and punch, run blockers drive low, pass rushers lean in and throw an arm over, run defenders hold their ground']],
    ['1.16', 'November 2026', ["The catch: the receiver's hands go to the ball itself as it arrives, at any height", 'A defender at the catch reaches for the ball, with both hands when he is under it']],
    ['1.15', 'November 2026', ['Smoother movement: arms no longer swing right round after the whistle, players get down into their stance instead of dropping into it, nobody spins round in a frame, and hands in a block no longer chatter']],
    ['1.14', 'November 2026', ['The hand-off: the quarterback holds the ball out in both hands and the back takes it from him', 'The ball is carried across on a hand-off, a catch and a snap; it no longer jumps from one place to the next', 'Fixed: one slow moment could switch off shadows, glow, sharpness and detailed players for good. They are back on, and the game now only eases off for the visit, and only when it helps']],
    ['1.13', 'November 2026', ['The throw is rebuilt: the quarterback turns side-on, steps into it, opens his hips and follows through', 'The ball stays in his hand through the wind-up and leaves at the top of the throw', 'A throw on the run and the pump fake use the same motion']],
    ['1.12', 'November 2026', ['Fixed: the first button press after picking a controller up in the middle of a play was lost']],
    ['1.11', 'November 2026', ['Fixed: a kick returner slid onto the ball as he caught it', 'Fixed: a deep safety could hop a yard at the snap near the goal line']],
    ['1.10', 'November 2026', ['Fixed: the aiming line on extra points and field goals had stopped moving']],
    ['1.9', 'November 2026', ['The pictures on the menu, the sheets and the icon are gone: the drawn icon and plain panels are back']],
    ['1.8', 'November 2026', ['The walk between plays is always shown fast forward', 'Fixed: defenders in a zone could jump sideways when a man went in motion']],
    ['1.7', 'November 2026', ['Rosters change every season: players age, the oldest retire and rookies take their places', 'Every in-game sheet has a picture across the top']],
    ['1.6', 'November 2026', ['A playbook picture on the play-call sheet', 'A scoreboard picture on the halftime and final sheets']],
    ['1.5', 'November 2026', ['Each box on the main menu has its own picture']],
    ['1.4', 'November 2026', ['A new home-screen icon', 'A title picture on the main menu']],
    ['1.3', 'November 2026', ['Rule book: every rule the game plays by, in Settings and How to play', 'This page', 'Blocked punts', 'A return for a touchdown can be called back for a block in the back', 'An onside kick can be tried any time you are behind']],
    ['1.2', 'November 2026', ['Players stay on the field between plays and walk to the next huddle; nobody is dropped into place', 'Kicking units run on from the sideline', 'Blocked field goals, fouls on returns, offsetting fouls']],
    ['1.1', 'November 2026', ['The league’s current kickoff line-up', 'A free kick from the 20 after a safety', 'Play clock of 40 and 25 seconds', 'Booth review late in each half, and a third challenge for winning one', 'Full stat sheet: first downs, third downs, sacks, penalties, possession, passer rating, defense and punting', 'Standings with division and conference records and streaks']],
    ['1.0', 'November 2026', ['Each team’s own kicker and punter', 'Injury substitutes from the 53', 'Save backup, restore and erase', 'Rosters for all 32 teams', 'Rag doll falls and gang tackles', 'Walks, jogs and runs drawn from motion capture', '17-game schedule with a week off and seven-team playoffs']]
  ];

  /* Numbers that count: an element with data-cu="name" data-v="123" rolls from the value last shown under that
     name to the new one (or from data-from the first time), so XP is seen arriving and being spent. data-pre is put
     in front ("+"). Still when Less motion is on, or the device asks for it. */
  const cuSeen = {}, cuShort = n => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n)));  // as media.js writes followers
  function countUps(root) {
    const calm = SET.rm || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    /* a bar with data-cb="name" data-v="62" slides from the width last shown under that name */
    for (const el of root.querySelectorAll ? root.querySelectorAll('[data-cb]') : []) {
      const k = 'b:' + el.dataset.cb, v = +el.dataset.v, was = k in cuSeen ? cuSeen[k] : v;
      cuSeen[k] = v;
      if (was === v || calm || el.cuOn) continue;
      el.cuOn = true;
      el.style.width = was + '%';
      setTimeout(() => {  // a timer, not a frame: a page in the background must still end on the right width
        el.style.transition = 'width .7s cubic-bezier(.2,.8,.2,1)';
        el.style.width = v + '%';
      }, 40);
    }
    for (const el of root.querySelectorAll ? root.querySelectorAll('[data-cu]') : []) {
      const k = el.dataset.cu, v = +el.dataset.v, was = k in cuSeen ? cuSeen[k] : el.dataset.from !== undefined ? +el.dataset.from : v, pre = el.dataset.pre || '';
      cuSeen[k] = v;
      if (was === v || calm || !isFinite(v) || el.cuOn) continue;
      el.cuOn = true;
      const t0 = performance.now(), ms = Math.min(900, 350 + Math.abs(v - was) * 0.4);
      const step = now => {
        const u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3);
        el.textContent = pre + (el.dataset.fmt === 'short' ? cuShort(u < 1 ? was + (v - was) * e : v) : Math.round(was + (v - was) * e).toLocaleString('en-US'));
        if (u < 1 && el.isConnected) requestAnimationFrame(step);
        else el.classList.add('cud');
      };
      requestAnimationFrame(step);
      setTimeout(() => step(t0 + ms), ms + 400);  // and the number ends right even if no frame was drawn
    }
  }
  new MutationObserver(() => countUps(scr)).observe(scr, { childList: true });

  /* A long reading page cut into parts: the row of chips (.hwj) picks the one part that shows, and the page
     remembers which part you were on. */
  const partAt = {};
  /* a sheet's long middle as chip parts: [[label, html], ...]; empty parts are left out, and one part alone is
     drawn plain */
  const partsHtml = (id, list) => {
    const l = list.filter(([, h]) => h && String(h).trim());
    return l.length < 2 ? l.map(([, h]) => h).join('') : `<div class="seg pts" style="margin-top:8px">${l.map(([t], i) => `<button data-j="${id}${i}">${t}</button>`).join('')}</div>${l.map(([, h], i) => `<div data-pt="${id}${i}">${h}</div>`).join('')}`;
  };
  function parts(key, fresh) {
    if (fresh) delete partAt[key];
    const btns = [...scr.querySelectorAll('.hwj button, .seg.pts button')], secs = [...scr.querySelectorAll('[data-pt]')];
    const pick = id => {
      partAt[key] = id;
      btns.forEach(b => b.classList.toggle('on', b.dataset.j === id));
      secs.forEach(x => x.hidden = x.dataset.pt !== id);
    };
    if (!btns.length) return;
    btns.forEach(b => b.onclick = () => {
      pick(b.dataset.j);
      snd('tick');
    });
    pick(btns.some(b => b.dataset.j === partAt[key]) ? partAt[key] : btns[0].dataset.j);
  }

  function showRules(back = showMenu, from = 'Menu') {
    const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${HOW_ICON[k] || HOW_ICON.tag}</svg>`;
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ ${from}</button><h1 class="sm">Rule book</h1>
  <div class="hwj">${RULES.map(([t, k], i) => `<button data-j="rl${i}">${ico(k)}<span>${t}</span></button>`).join('')}</div>
  ${RULES.map(([, , items], i) => `<div class="hws" data-pt="rl${i}">${items.map(([k, n, d]) => `<div class="hw"><i>${ico(k)}</i><div><b>${n}</b><p>${d}</p></div></div>`).join('')}</div>`).join('')}
  <p class="note">Penalties can be switched off in Settings. Blocked kicks, fouls on returns and offsetting fouls happen only in games you watch or play, not in simulated ones.</p></div>`;
    $('#bk').onclick = () => back();
    parts('rules');
  }

  /* What's new (2.21, the owner: "sort what's new better and add it somewhere more noticeable"). The newest version
     on a card of its own; then the news sorted by what it is about, each line tagged with its version: Latest (the
     last ten releases), Career, On the field, Sound and booth, Look and menus. A line goes to the first kind its
     words fit. */
  const NEWS_KIND = [['nb', 'Sound', /commentar|announcer|caption|booth|sound|music|crowd|voice|referee|stadium speaker/i],
    ['nc', 'Career', /career|draft|combine|chapter|coach|contract|press|\bXP\b|legacy|season|hall of fame|award|jersey|milestone|daily|rival|social|followers|recap/i],
    ['np', 'Field', /throw|pass|run|catch|play|kick|punt|defen|penalt|flag|clock|rule|tackle|snap|blitz|field goal|weather|wind|offense|receiver|quarterback|overtime|fumble|interception/i]];
  const newsKind = t => (NEWS_KIND.find(k => k[2].test(t)) || ['nl'])[0];
  function showNews(back = showMenu, from = 'Menu') {
    const [v0, when0, items0] = NEWS[0], flat = NEWS.slice(1).flatMap(([v, , items]) => items.map(t => [v, t]));
    const row = ([v, t]) => `<div class="opt"><span>${t}</span><b class="nwv">${v}</b></div>`;
    const tabs = [['nn', 'Latest'], ['nc', 'Career'], ['np', 'Field'], ['nb', 'Sound'], ['nl', 'Look']];
    /* Latest: the five versions before this one (2.58: ten made the page 2.4 screens); the older ones are under the other tabs */
    const body = k => k === 'nn'
      ? NEWS.slice(1, 6).map(([v, when, items]) => `<h2>Version ${v}<small class="nwd">${when}</small></h2><div class="grp nws">${items.map(t => `<div class="opt"><span>${t}</span></div>`).join('')}</div>`).join('')
      : `<div class="grp nws">${flat.filter(([, t]) => newsKind(t) === k).map(row).join('') || '<div class="opt"><span>Nothing here yet.</span></div>'}</div>`;
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ ${from}</button><h1 class="sm">What’s new</h1>
  <div class="wnh"><small>Now · version ${v0} · ${when0}</small><ul>${items0.map(t => `<li>${t}</li>`).join('')}</ul></div>
  <div class="hwj five">${tabs.map(([k, l]) => `<button data-j="${k}"><span>${l}</span></button>`).join('')}</div>
  ${tabs.map(([k]) => `<div data-pt="${k}">${body(k)}</div>`).join('')}</div>`;
    $('#bk').onclick = () => back();
    parts('news', true);
    SET.seen = VERSION;
    save('pg.settings', SET);
  }

  function showAbout() {
    const alone = window.matchMedia && matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Settings</button><h1>Pocket<wbr><em>Football</em></h1>
  <p class="tag">Version ${VERSION} · full 11-on-11 football for phones and computers.</p>
  ${alone ? '' : `<h2>Install</h2><div class="grp"><div class="opt"><span>${/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Share, then Add to Home Screen' : 'Browser menu, then Install or Add to Home Screen'}</span><b class="dv">Full screen · offline</b></div></div>`}
  <h2>The league</h2><p class="note">Every team, player, coach and commentator here is made up. PocketFootball is not connected to any real league, team or player.</p>
  <h2>Credits</h2><div class="grp">
  <div class="opt"><span>3D drawing</span><b class="dv">three.js · MIT license</b></div>
  <div class="opt"><span>Commentary voices</span><b class="dv">Kokoro-82M · Apache 2.0</b></div>
  <div class="opt"><span>Typeface</span><b class="dv">Archivo · Open Font License</b></div>
  <div class="opt"><span>Movement study</span><b class="dv">CMU motion capture</b></div></div>
  <p class="note">Motion data was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</p>
  <h2>Your saves</h2><p class="note">Careers, seasons and settings stay in this browser. Settings › Saves makes a backup.</p></div>`;
    $('#bk').onclick = showSettings;
  }

  /* How to play: every tip is a small card with a picture and a two-word name, and the keyboard and controller are
     drawn as key caps. Nothing is folded: the chips at the top jump to a section. */
  const HOW_ICON = {
    card: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 16c2-1 2-6 5-6h3"/>',
    drag: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    cone: '<path d="M12 4l5 15H7zM5 19h14"/>',
    ball: '<ellipse cx="12" cy="12" rx="9" ry="5.5" transform="rotate(-35 12 12)"/><path d="M9.5 14.5l5-5"/>',
    tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
    split: '<path d="M12 21v-8M12 13L6 4M12 13l6-9"/>',
    run: '<path d="M4 12h12M11 6l6 6-6 6"/>',
    arm: '<path d="M5 17l6-6 3 3 5-7"/><path d="M15 7h4v4"/>',
    route: '<path d="M6 21V11h9V4"/><path d="M12 7l3-3 3 3"/>',
    book: '<path d="M4 5h7a2 2 0 012 2v12a2 2 0 00-2-2H4zM20 5h-5a2 2 0 00-2 2"/><path d="M20 5v12h-5"/>',
    post: '<path d="M12 21v-7M6 4v10h12V4"/>',
    voice: '<path d="M4 10v4h3l5 4V6l-5 4z"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6"/>',
    two: '<path d="M8 8a4 4 0 118 0c0 3-8 6-8 10h8"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z"/>',
    hit: '<path d="M13 3l-2 7h6l-7 11 2-8H6z"/>',
    catch: '<path d="M7 12V6M10.5 12V4M14 12V5M17.5 12V8M7 12c0 5 2 8 5.5 8s5-3 5-8"/>',
    loose: '<ellipse cx="12" cy="9" rx="6" ry="3.5" transform="rotate(-20 12 9)"/><path d="M5 20h3M11 20h3M17 20h2"/>',
    flag: '<path d="M6 21V4M6 5h11l-3 4 3 4H6"/>',
    rain: '<path d="M7 14a4 4 0 010-8 5 5 0 019.5 1.5A3.5 3.5 0 0116.5 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
    eye: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/>',
    man: '<circle cx="12" cy="6" r="3"/><path d="M5 21c0-5 3-8 7-8s7 3 7 8"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8z"/>'
  };
  const HOW = [
    ['Every play', 'card', [
      ['card', 'Call it', 'Pick a play card. Routes are drawn on the field before the snap.'],
      ['drag', 'Move', 'Drag anywhere on the field to move the player with the ring under him.'],
      ['pause', 'Pause and zoom', 'The pause button is under the scoreboard, and beside it − and + zoom the camera out and in.'],
      ['cone', 'Training camp', 'Training camp on the menu teaches the controls in three short drills.']]],
    ['Offense', 'ball', [
      ['ball', 'Throw', 'Tap Snap. As quarterback, hold a lettered receiver or the matching button: a ring fills round him with power. Let go in its green for a perfect throw: it is caught every time, unless a defender right on him gets a hand to the ball. Outside the green it misses him. The farther the throw, the later the green: a tap for a short one, most of the ring for a deep ball. The green is a narrow slice, a little wider the more open he is. Catching is automatic.'],
      ['tag', 'Play tag', 'A tag under the field names every play: Run, Pass, Play action, Screen, RPO or Kick.'],
      ['split', 'RPO', 'RPO plays are run-pass options: for the first second you may throw to a lettered receiver; do nothing and the back takes the ball. Watch the linebackers: if they step up, throw.'],
      ['run', 'Carry', 'With the ball: hold Sprint, tap Juke or Spin to slip a tackle. Let go and your back follows his blocks by himself. Run downhill: a runner going forward falls forward when he is tackled, and a defender a stride away may dive at you. A power back breaks tackles, an elusive back makes men miss, a speed back pulls away; the better the back, the better his juke and stiff arm work.'],
      ['arm', 'Power and hurdle', 'Power lowers the shoulder into a tackler in front of you, or throws a stiff arm at one beside you. Hurdle jumps a diving tackler, but a standing one can knock the ball loose.'],
      ['route', 'Before the snap', 'Before the snap, tap a receiver’s letter to change his route, Audible to step through other plays from the same formation, Flip to mirror the play.'],
      ['book', 'Playbooks', 'Every team has its own offense (air raid, power run, pistol option, spread and more) and nine formations to call from, and coaches do not like to repeat themselves: expect a different look most snaps.'],
      ['shield', 'Their coach adapts', 'The other coach learns your game plan as you go. Lean on the run and he loads the box; throw every down and he plays two deep. Call the same play again and again and he keys on it: his men read it sooner. A note tells you when he does.'],
      ['post', 'Special', 'The Special tab has punts, field goals (swipe up toward the posts; with a keyboard or controller, stop the marker in the green), kneel and spike.'],
      ['voice', 'Hard count', 'Hard count, before the snap, barks a fake snap count: now and then a defender jumps for a neutral zone infraction, five free yards, and once in a while your own lineman flinches instead. One try a play.'],
      ['two', 'After a touchdown', 'After your touchdown you choose: kick for one point, or one play from the 2-yard line for two. Before any kickoff you can try an onside kick.'],
      ['clock', 'Time out', 'Time out (three a half) gives back the seconds that ran off after a play. Tap it right after the whistle or on the play-call sheet.']]],
    ['Defense', 'shield', [
      ['shield', 'Coverage', 'Before the snap, Audible steps through the coverage calls. Tap any of your defenders to play him, before the snap or during the play; Switch jumps to the one nearest the ball. Dive makes the tackle.'],
      ['arm', 'Pass rush', 'When the defender you play is locked in a block, the buttons turn into Swim and Spin (try to get past him) and Bull (drive him back toward the passer). A lost swim or spin holds you up longer. Ends are better at swim and spin, tackles at bull.'],
      ['hit', 'Hit and strip', 'Hit is a short, hard lunge that can jar the ball loose but leaves you on the ground if you miss. Strip swipes at the ball: less sure as a tackle, more likely to force a fumble.'],
      ['catch', 'Fair catch', 'On a punt to you, Fair catch takes the ball where it lands with no return and no hit; a dropped punt is a live ball.'],
      ['loose', 'Fumbles', 'A fumble is a live ball: run to it and Dive on it before the other team does.'],
      ['flag', 'Flags', 'Flags are thrown now and then; the Rule book lists every one. Settings can turn penalties off.'],
      ['rain', 'Weather', 'Rain and snow make the ball harder to catch and easier to fumble, and field goals harder.'],
      ['eye', 'Play the ball', 'Stand where a pass will land to break it up or pick it off.']]],
    ['Career', 'man', [
      ['man', 'One player', 'You play one player. The coach calls the plays and a card tells you your job.'],
      ['route', 'Get open', 'Receivers and backs: follow the route on the field and tap Call when you are open.'],
      ['star', 'XP', 'Stats and goals earn XP. Spend it on ratings and abilities, and practice each week for a bonus.']]]
  ];
  const HOW_KEYS = [['Arrows', 'Move'], ['W A S D', 'Move'], ['Space', 'Snap, sprint, kick'], ['1–5', 'Hold, let go: throw'], ['J', 'Juke, swim'], ['K', 'Spin'], ['L', 'Power, bull rush'], ['H', 'Hurdle'], ['Q', 'Switch'], ['E', 'Dive'], ['F', 'Hit'], ['R', 'Strip'], ['T', 'Time out'], ['V', 'Audible'], ['X', 'Flip'], ['Y', 'Press or off, wrap tackle'], ['I', 'Cut tackle'], ['U', 'Double team'], ['G', 'Hard count, onside kick'], ['C', 'Call for the ball'], ['B', 'Pump fake'], ['N', 'Slide'], ['O', 'Protection'], ['P', 'Pause'], ['− =', 'Zoom']];
  const HOW_PAD = [
    ['Any time', [['Stick', 'Move'], ['RT', 'Sprint'], ['R stick', 'Zoom'], ['Start', 'Pause'], ['View', 'Time out']]],
    ['Before the snap', [['A', 'Snap, kick'], ['Y', 'Hard count, onside'], ['X', 'Motion'], ['LB', 'Audible'], ['RB', 'Flip'], ['LT', 'Protect']]],
    ['Passing', [['A B X Y RB', 'Hold, let go: throw'], ['LB', 'Away'], ['LT', 'Pump']]],
    ['Running, pass rush', [['A', 'Power, bull rush'], ['B', 'Juke, swim'], ['X', 'Spin'], ['Y', 'Hurdle']]],
    ['Defense', [['A', 'Dive'], ['B', 'Switch'], ['X', 'Hit'], ['Y', 'Strip'], ['LB', 'Wrap'], ['RB', 'Cut']]],
    ['Watching a drive', [['A', 'Fast forward'], ['B', 'Skip drive']]]
  ];
  function showHow() {
    const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${HOW_ICON[k]}</svg>`, caps = l => `<div class="kcs">${l.map(([k, a]) => `<span class="kc"><kbd>${k}</kbd>${a}</span>`).join('')}</div>`;
    const secs = HOW.map(([, , items], i) => `<div class="hws" data-pt="hw${i}">${items.map(([k, n, d]) => `<div class="hw"><i>${ico(k)}</i><div><b>${n}</b><p>${d}</p></div></div>`).join('')}</div>`).join('');
    scr.innerHTML = `<div class="menu read"><button class="back" id="bk">‹ Menu</button><h1 class="sm">How to play</h1>
  <button class="go sm" id="htu" style="margin:0 0 8px">Play the tutorial game</button>
  <div class="row2" style="margin:0 0 8px"><button class="btn2" id="hrl">Rule book</button><button class="btn2" id="hnw">What’s new</button></div>
  <div class="hwj">${HOW.map(([t, k], i) => `<button data-j="hw${i}">${ico(k)}<span>${t}</span></button>`).join('')}<button data-j="hwk">${ico('tag')}<span>Keys</span></button><button data-j="hwp">${ico('drag')}<span>Controller</span></button></div>
  ${secs}
  <div data-pt="hwk">${caps(HOW_KEYS.map(([k, a]) => {  // the letters as the player has them (Settings > Controls)
        const s = KSLOT.find(x => x[2] === 'Key' + k);
        return [s ? keyName(keyOf(s[0])) : k, a];
      }))}<p class="note">Hold 1–5 to build throw power, let go to throw. The mouse wheel zooms too. On the menus and the play call: arrows move, Enter picks, Esc goes back, Q and E change tabs.</p></div>
  <div data-pt="hwp"><p class="note" style="margin-top:0">Any controller your browser sees: plug it in or pair it and press a button. The d-pad moves as well as the left stick; R2 is RT and Select is View.</p>
  ${HOW_PAD.map(([t, l]) => `<h3 class="kch">${t}</h3>${caps(l.map(([k, a]) => [k.split(' ').map(b => PADB.includes(b) ? physOf(b) : b).join(' '), a]))}`).join('')}
  <ul class="how" style="margin-top:10px"><li>The buttons beside the field show which controller button does what (on a PlayStation controller, its shapes).</li><li>As a receiver, A calls for the ball.</li><li>On the menus and the play-call sheet the d-pad moves a ring, A picks, B goes back, LB and RB change tabs, LT and RT page through the plays, the right stick scrolls.</li></ul></div></div>`;
    $('#bk').onclick = showMenu;
    $('#hrl').onclick = () => showRules(showHow, 'How to play');
    $('#htu').onclick = tutStart;
    $('#hnw').onclick = () => showNews(showHow, 'How to play');
    parts('how');
  }

  /* small pictures for the kickoff time and the weather */
  const envSvg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ENV_ICON = {
    day: envSvg('<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>'),
    dusk: envSvg('<path d="M7 16a5 5 0 0110 0M3 16h18M6 20h12M12 6v2.5M5.6 9.6l1.8 1.8M18.4 9.6l-1.8 1.8"/>'),
    night: envSvg('<path d="M19 14.5A8 8 0 019.5 5a7 7 0 109.5 9.5z"/>'),
    clear: envSvg('<circle cx="12" cy="11" r="5"/><path d="M4 20h16"/>'),
    rain: envSvg('<path d="M7 13a4 4 0 010-8 5 5 0 019.5 1.5A3.25 3.25 0 0116.5 13zM8 16l-1 3.5M12 16l-1 3.5M16 16l-1 3.5"/>'),
    snow: envSvg('<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M12 6l-2-1.5M12 6l2-1.5M12 18l-2 1.5M12 18l2 1.5"/>')
  };
  /* the line over the kick meter: what is being kicked, and under it how (two short lines, so neither wraps on a
     narrow phone) */
  function kickHint(what, wait) {
    const m = $('#mtxt');
    const bar = what === 'Punt' || meterKick(), key = what + wait + bar;
    if (m.dataset.k === key) return;
    $('#meter .bar').hidden = !bar;
    m.dataset.k = key;
    m.innerHTML = `<b>${what}</b><span>${wait ? 'Wait · ' + wait : bar ? 'Swipe up, or stop in the green' : 'Swipe up to kick · angle to aim'}</span>`;
  }

  function showExh() {
    let me = SET.me, opp = SET.opp, ql = SET.ql, diff = lvlOf(SET), tod = SET.tod || 'night', wx = SET.wx || 'clear', coach = !!SET.coachX;
    if (opp === me) opp = (me + 1) % TEAMS.length;
    /* one grid picks for either side: the two chips say whose pick it is, and the conference chips halve the list */
    let side = 0, conf = TEAMS[me].conf;
    const draw = () => {
      G.tm = [me, opp];
      G.env = { time: tod, weather: wx };  // the stadium behind the menu shows the choice
      scr.innerHTML = `<div class="menu"><button class="back" id="bk">‹ Menu</button><h1 class="sm">Exhibition</h1>
  ${kitsHtml([[me, true, 'Home'], [opp, false, 'Away']])}
  <div class="seg sds" id="sds">${[[me, 'You'], [opp, 'Opponent']].map(([t, l], i) => `<button data-s="${i}" class="${i === side ? 'on' : ''}"><i style="background:${TEAMS[t].c1}"></i>${l} · ${TEAMS[t].ab}</button>`).join('')}</div>
  ${confSeg('cfs', conf)}<div class="teams" id="tms">${teamGrid(side ? opp : me, conf)}</div>
  <button class="btn2 sm" id="xro" style="margin-top:10px">Rosters</button>
  <h2>You</h2><div class="seg" id="rol">${[[0, 'Play'], [1, 'Coach']].map(([v, l]) => `<button data-v="${v}" class="${+coach === v ? 'on' : ''}">${l}</button>`).join('')}</div>
  ${coach ? '<p class="note">Call every play; the computer runs it.</p>' : ''}
  <h2>Difficulty</h2>${diffSlider('dif', diff)}
  <h2>Quarter length</h2><div class="seg" id="qls">${[60,120,180,300].map(q=>`<button data-q="${q}" class="${q===ql?'on':''}">${q/60} min</button>`).join('')}</div>
  <h2>Kickoff time</h2><div class="seg pic" id="tod">${[['day','Day'],['dusk','Dusk'],['night','Night']].map(([k,l])=>`<button data-v="${k}" class="${k===tod?'on':''}">${ENV_ICON[k]}${l}</button>`).join('')}</div>
  <h2>Weather</h2><div class="seg pic" id="wx">${[['clear','Clear'],['rain','Rain'],['snow','Snow']].map(([k,l])=>`<button data-v="${k}" class="${k===wx?'on':''}">${ENV_ICON[k]}${l}</button>`).join('')}</div>
  <button class="go dock" id="go">Kick off</button></div>`;
      const pickSide = n => {
        side = n;
        conf = TEAMS[side ? opp : me].conf;
        snd('tick');
        keepScroll(draw);
      };
      scr.querySelectorAll('#tms .tm').forEach(b => b.onclick = () => {
        const i = +b.dataset.i;
        if (i === (side ? me : opp)) [me, opp] = [opp, me];  // the other side's team: the two swap
        else if (side) opp = i;
        else me = i;
        keepScroll(draw);
      });
      scr.querySelectorAll('#sds button').forEach(b => b.onclick = () => pickSide(+b.dataset.s));
      scr.querySelectorAll('.kits figure').forEach((f, i) => {
        f.classList.toggle('on', i === side);
        f.onclick = () => pickSide(i);
      });
      scr.querySelectorAll('#cfs button').forEach(b => b.onclick = () => {
        conf = +b.dataset.c;
        snd('tick');
        keepScroll(draw);
      });
      $('#xro').onclick = () => showRosters(side ? opp : me, draw);
      $('#bk').onclick = showMenu;
      scr.querySelectorAll('#rol button').forEach(b => b.onclick = () => {
        coach = b.dataset.v === '1';
        snd('tick');
        keepScroll(draw);
      });
      scr.querySelectorAll('#qls button').forEach(b => b.onclick = () => {
        ql = +b.dataset.q;
        keepScroll(draw);
      });
      bindDiff($('#dif'), v => diff = v);
      scr.querySelectorAll('#tod button').forEach(b => b.onclick = () => {
        tod = b.dataset.v;
        keepScroll(draw);
      });
      scr.querySelectorAll('#wx button').forEach(b => b.onclick = () => {
        wx = b.dataset.v;
        keepScroll(draw);
      });
      $('#go').onclick = () => {
        Object.assign(SET, { me, opp, ql, dl: diff, tod, wx, coachX: coach });
        save('pg.settings', SET);
        snd('whistle');
        startGame({ a: me, b: opp, ql, diff, coach, env: { time: tod, weather: wx }, live: 'exh' });
      };
    };
    draw();
  }

  /* the teams' uniforms as small 3D portraits: [team index, home kit?, caption] each. Empty when 3D is off. */
  function kitsHtml(list) {
    if (!R3 || !R3.portrait) return '';
    const fig = ([ti, home, cap], i) => {
      const alt = i === 0 && PG.locker ? PG.locker.worn(ti) : '';  // the first of the two is yours: in the jersey you chose for that team
      const url = R3.portrait(alt ? { ...TEAMS[ti], alt } : TEAMS[ti], home, home ? 12 : 21);
      return url ? `<figure><img src="${url}" alt="${TEAMS[ti].name} ${home?'home':'away'} uniform"><figcaption>${TEAMS[ti].ab} · ${alt ? esc(PG.locker.nameOf(alt)) : cap}</figcaption></figure>` : '';
    };
    return `<div class="kits">${list.map(fig).join('<em>vs</em>')}</div>`;
  }

  /* Menu screens redraw themselves after every choice. This puts the page back where it was, so a tap half way down a
     long screen (a setting, a tab) does not throw it back to the top. */
  function keepScroll(draw) {
    const el = scr.querySelector('.menu'), y = el ? el.scrollTop : 0;
    draw();
    const n = scr.querySelector('.menu');
    if (n) n.scrollTop = y;
  }

  /* Career and Season pick the conditions for each game from the week, so a given week always looks the same:
     mostly clear nights and afternoons, some rain, snow late in the season and in the playoffs. */
  /* A league game's light and weather: the same for the same season and week (so a replayed game keeps them), and the
     home city's climate decides the weather (data.js CLIM). Under a roof it never rains or snows and the lights are
     always on; a cold city gets snow late in the season, a warm one never does. home: the home team's index. */
  function envFor(season, week, late, home) {
    let h = (season * 7919 + week * 104729 + 12345) >>> 0;
    const r = () => {
      h = (h * 1664525 + 1013904223) >>> 0;
      return h / 4294967296;
    };
    const time = ['night', 'day', 'dusk', 'day', 'night'][Math.floor(r() * 5)], k = r(), clim = home != null && TEAMS[home] ? TEAMS[home].clim : null;
    if (clim === 'dome') return { time: 'night', weather: 'clear', roof: true };
    const weather = clim === 'snow' ? (late ? (k < 0.36 ? 'snow' : k < 0.5 ? 'rain' : 'clear') : (k < 0.15 ? 'rain' : 'clear'))
      : clim === 'wet' ? (late ? (k < 0.32 ? 'rain' : k < 0.38 ? 'snow' : 'clear') : (k < 0.26 ? 'rain' : 'clear'))
      : clim === 'warm' ? (k < (late ? 0.12 : 0.2) ? 'rain' : 'clear')
      : late ? (k < 0.3 ? 'snow' : k < 0.45 ? 'rain' : 'clear') : (k < 0.16 ? 'rain' : k < 0.22 ? 'snow' : 'clear');
    return { time, weather };
  }

  /* Holiday games (2.31): the regular-season week (0 the first) of a season starting in September of `year` that lands
     on a holiday, as the league's calendar has it: Halloween weekend (the Sunday from October 25 to 31), Thanksgiving
     (the week of the fourth Thursday in November: played that Thursday) and Christmas (the week of December 25: played
     on the day). Weeks are a Sunday apart from the one after Labor Day. */
  const HOLIDAYS = { halloween: 'Halloween weekend', thanks: 'Thanksgiving Day', xmas: 'Christmas Day' };
  function holiday(year, week) {
    if (!(week >= 0)) return null;
    const sep1 = new Date(year, 8, 1), lab = 1 + ((8 - sep1.getDay()) % 7), sun = new Date(year, 8, lab + 6 + 7 * week);
    const m = sun.getMonth(), d = sun.getDate();
    if (m === 9 && d >= 25) return { k: 'halloween', name: HOLIDAYS.halloween, date: sun };
    const nov1 = new Date(year, 10, 1), thu = 1 + ((4 - nov1.getDay() + 7) % 7) + 21;  // the fourth Thursday
    if (+sun === +new Date(year, 10, thu + 3)) return { k: 'thanks', name: HOLIDAYS.thanks, date: new Date(year, 10, thu) };  // the league's week runs Thursday to Monday: the holiday opens the week of the Sunday after it
    if (m === 11 && d >= 22 && d <= 28) return { k: 'xmas', name: HOLIDAYS.xmas, date: new Date(year, 11, 25) };
    return null;
  }

  function statTable() {
    /* the two teams side by side: each line is one number a team, with a bar between them split by their shares, in
       the teams' colors */
    topTick();
    const a = G.stats, c = [0, 1].map(i => TEAMS[G.tm[i]].c1), row = (l, f, n) => {
      const v0 = Math.max(0, n(a[0], 0)), v1 = Math.max(0, n(a[1], 1)), w = v0 + v1 > 0 ? clamp(v0 / (v0 + v1) * 100, 4, 96) : 50;
      return `<div class="sr"><b>${f(a[0], 0)}</b><span>${l}</span><b>${f(a[1], 1)}</b><i><u style="width:${w.toFixed(0)}%;background:${c[0]}"></u><u style="width:${(100 - w).toFixed(0)}%;background:${c[1]}"></u></i></div>`;
    };
    const t3 = G.third || [[0, 0], [0, 0]], n1 = (l, f) => row(l, f, f), mmss = v => `${Math.floor(Math.max(0, v) / 60)}:${String(Math.round(Math.max(0, v)) % 60).padStart(2, '0')}`;
    return `<div class="stb"><div class="sh"><b style="--c:${c[0]}">${ab(0)}</b><b style="--c:${c[1]}">${ab(1)}</b></div>${n1('First downs', (x, i) => ts(i).fd)}${n1('Total yards', x => x.pass + x.rush)}${n1('Pass yards', x => x.pass)}${n1('Rush yards', x => x.rush)}${row('Comp / att', x => x.comp + ' / ' + x.att, x => x.comp)}${row('Third downs', (x, i) => t3[i][1] + ' / ' + t3[i][0], (x, i) => t3[i][1])}${n1('Turnovers', x => x.to)}${n1('Sacks', (x, i) => ts(i).sk)}${row('Penalties', (x, i) => ts(i).pen + ' · ' + ts(i).peny + ' yd', (x, i) => ts(i).peny)}${row('Possession', (x, i) => mmss(ts(i).top), (x, i) => ts(i).top)}</div>`;
  }

  /* the top of the halftime and final sheets, as on a scoreboard: both badges with the score under each (the winner's
     ringed), and the points quarter by quarter between the two abbreviations */
  function finTop(label, upTo, sc) {
    const n = Math.max(upTo, ...(G.scores || []).map(e => Math.min(e.q, 5)).filter(q => upTo > 2 || q <= 2)), by = [[], []];
    let prev = [0, 0];
    for (const e of G.scores || []) {
      const q = Math.min(e.q, 5) - 1;
      if (q >= n) continue;
      for (const t of [0, 1]) by[t][q] = (by[t][q] || 0) + e.score[t] - prev[t];
      prev = e.score;
    }
    /* sc: the score as recorded, where it differs from the scoreboard (a playoff game still level after four
       overtimes is settled by a field goal off the field): the difference is shown in the last period */
    const s = sc || G.score, side = t => {
      const tm = TEAMS[G.tm[t]];
      const hu = window.PG.r3d && window.PG.r3d.helmetIcon ? window.PG.r3d.helmetIcon(tm) : '';  // 3.61: the team's helmet, its letters under it
      return `<div class="mt${upTo > 2 && s[t] > s[1 - t] ? ' me' : ''}">${hu ? `<i class="hm"><img src="${hu}" alt=""></i><em class="hab">${esc(tm.ab)}</em>` : `<i style="--c:${tm.c1};color:${inkOn(tm.c1)}">${esc(tm.ab)}</i>`}<b>${s[t]}</b></div>`;
    };
    for (const t of [0, 1]) {
      const rest = s[t] - by[t].reduce((a, v) => a + (v || 0), 0);
      if (upTo > 2 && rest) by[t][n - 1] = (by[t][n - 1] || 0) + rest;
    }
    const hd = Array.from({ length: n }, (_, q) => q > 3 ? 'OT' : q + 1);
    return `<div class="pzs ftp"><div class="mu">${side(0)}<div class="mv">${label}</div>${side(1)}</div>
  <table class="lsc"><tr><th></th>${hd.map(h => `<th>${h}</th>`).join('')}<th>T</th></tr>${[0, 1].map(t => `<tr><td>${ab(t)}</td>${hd.map((_, q) => `<td>${by[t][q] || 0}</td>`).join('')}<td>${s[t]}</td></tr>`).join('')}</table></div>`;
  }

  /* The halftime report (2.10): each side's impact player of the first half, and in Season or a career the playoff
     picture in your conference as the week began (seeds one to seven, and the first two out) */
  function halfReport() {
    const imp = [0, 1].map(t => playerOfGame(t)).filter(Boolean).map(p => `<p class="potg"><small>Impact player · ${ab(p.team)}</small><b>#${p.num} ${p.first ? p.first + ' ' : ''}${p.name}</b><span>${p.line}</span></p>`).join('');
    const R = G.race, row = r => `<tr class="${r.t === G.tm[0] ? 'me' : ''}${r.seed ? '' : ' out'}"><td><i class="rk">${r.seed || '·'}</i>${esc(TEAMS[r.t].city)} ${esc(TEAMS[r.t].name)}</td><td>${r.rec}</td></tr>`;
    const race = R && R.length ? `<h2 class="lkh">Playoff picture</h2><table class="lg ldt rcp race">${R.map(row).join('')}</table>` : '';
    return imp || race ? imp + race : '<p class="note">A quiet first half.</p>';
  }

  function showHalf() {
    G.state = 'call';
    P = [];
    ps = null;
    setBrief('');
    snd('whistle', { long: true });
    if (!AUTO && !QUIET && PG.audio) PG.audio.halftime(true);  // the band takes the field
    vo(G.score[0] > G.score[1] ? 'half.lead' : G.score[0] < G.score[1] ? 'half.trail' : 'half.tie', { pri: 2 });
    analyst('a.half', 0.7, { big: true, ttl: 10 });
    const fh = (G.scores || []).filter(e => e.q <= 2);
    netHalf(fh);  // head to head: the friend gets the same sheet (2.51)
    scr.innerHTML = `<div class="sheet fin"><div class="shd"><b>Halftime</b><span>${tname(G.poss)} get the ball</span></div>${finTop('Half', 2)}
  ${G.lineFn?`<p class="note">You: ${G.lineFn(G.my)}</p>`:''}${partsHtml('hf', [['Report', halfReport()], ['Team stats', statTable()], ['Scoring', scoringHtml(fh) || '<p class="note">No points in the first half.</p>'], ['Leaders', leadersHtml()]])}<button class="go" id="h2">Second half</button></div>`;
    parts('half', true);
    $('#h2').onclick = () => playScene('huddle', {}, startCall);  // the huddle breaks, then the second half
  }

  function showFinal(keep) {
    const s = G.score, a = G.stats, won = s[0] > s[1], tie = s[0] === s[1];
    scr.innerHTML = `<div class="sheet fin"><div class="shd"><b>${tie?'Final · tie':won?'You win':'Final'}</b><span>${G.ot?'Overtime':''}</span></div>
  ${finTop(G.ot ? 'Final · OT' : 'Final', 4)}
  ${partsHtml('fn', [['Team stats', statTable()], ['Scoring', potdHtml() + scoringHtml(G.scores)], ['Leaders', potgHtml() + leadersHtml()]])}<button class="go dock" id="again">Back to menu</button></div>`;
    parts('fin', keep !== true);
    $('#again').onclick = showMenu;
    if ($('#potd')) $('#potd').onclick = () => watchPotd(() => showFinal(true));
  }

