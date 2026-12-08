/* PocketFootball: the media around a career. Classic script, exposes PG.media.
   After every career game the internet reacts (fans of both teams, analysts, reporters, teammates, your rival, a quote
   from your coach), louder the better you played, and then you face three questions at the podium. What you say
   moves the coach's trust in you, your hype and your following, and a callout of the next opponent follows you into
   that game: back it up and it pays, lose and the receipts come out. career.js keeps the state (C.social) and draws
   the screens; this file writes the words. Every person, handle and outlet is invented. Cosmetic choices (which
   line, how many likes) use Math.random; what an answer does to trust is fixed, so a choice always means the same. */
(function () {
  'use strict';
  const { TEAMS } = PG;
  const any = a => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FIRST = ['Marcus', 'Dre', 'Tyler', 'Jalen', 'Sam', 'Nico', 'Andre', 'Cole', 'Malik', 'Evan', 'Isaiah', 'Theo', 'Darius', 'Owen', 'Rico', 'Jordan', 'Luis', 'Kendall', 'Brandon', 'Zeke'];
  const REPORTERS = [['Dana', 'Whitfield', 'The Gridiron Ledger'], ['Ray', 'Moreno', 'Endzone Daily'], ['Priya', 'Shah', 'Pocket Sports Wire'], ['Glen', 'Hartley', 'Field Pass Radio'], ['Tasha', 'Greene', 'The Sideline Report'], ['Mike', 'Albright', 'Two-Minute Warning Podcast']];
  const ANALYSTS = [['Coach Vic', 'FilmRoomVic', 'former coach · film breakdowns'], ['Lena Ortiz', 'LenaOnTape', 'analyst, Endzone Daily'], ['The Chalkboard', 'ChalkboardFB', 'X’s and O’s'], ['Big Lou Mercer', 'BigLouTalks', 'ex-lineman · radio host']];
  const NEUTRAL = ['gridiron_takes', 'TwoMinuteDrill', 'blitz_happy', 'sundaysofa', 'ThirdAndLongPod', 'fantasy_flex_guy', 'pigskin_prophet', 'redzone_rae', 'hashmark_hank', 'cleats_and_coffee'];

  /* ---------- formatting ---------- */
  const short = n => (n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(Math.round(n)));
  const esc = window.PG.esc;
  const lastOf = n => String(n || 'Rookie').trim().split(/\s+/).pop();
  let NICK = '';  // the career player's nickname (career.js sets it): the feed uses it now and then in place of his name
  const cap = s => s.replace(/\b[a-z]/g, ch => ch.toUpperCase()).replace(/\b(Til|I|Die)\b/g, w => w.toLowerCase() === 'i' ? 'I' : w.toLowerCase());
  const fill = (s, x) => s.replace(/\{(\w+)\}/g, (_, k) => (x[k] === undefined ? '' : x[k]));

  /* the words the templates use, from a game's context (see career.js gameEnd) */
  function words(c) {
    const T = TEAMS[c.team], O = TEAMS[c.opp], m = c.m, L = NICK && Math.random() < 0.4 ? NICK : lastOf(c.name);
    const S = c.pos === 'QB' ? `${m.comp}/${m.att}, ${m.pyd} yards, ${m.ptd} TD${m.pint ? `, ${m.pint} INT` : ''}` : `${m.rec} catch${m.rec === 1 ? '' : 'es'}, ${m.recyd} yards${m.rectd ? `, ${m.rectd} TD` : ''}`;
    const nx = c.next != null ? TEAMS[c.next] : null, qb = mate(c, 'QB');
    return { N: c.name, L, LU: L.toUpperCase(), LH: L.replace(/[^A-Za-z0-9]/g, ""), LUH: L.replace(/[^A-Za-z0-9]/g, "").toUpperCase(), T: T.name, C: T.city, AB: T.ab, O: O.name, OC: O.city, OAB: O.ab, S, us: c.us, them: c.them, R: c.rival ? rivalName(c.rival) : '', RL: c.rival ? c.rival.name : '',
      pos: c.pos === 'QB' ? 'quarterback' : 'receiver', NX: nx ? nx.name : '', NXC: nx ? nx.city : '', unit: c.pos === 'QB' ? 'secondary' : 'corners', help: c.pos === 'QB' ? 'the guys up front' : qb ? `${qb.first} ${qb.last}` : 'our quarterback',
      coach: c.coachName || 'Coach', Q: c.quote || '', SC: `${c.us}–${c.them}`, YD: c.pos === 'QB' ? m.pyd : m.recyd, TDS: c.pos === 'QB' ? m.ptd : m.rectd };
  }

  /* how loud the reaction is, 0 to 10, and which way it leans (-1 to 1) */
  function buzzOf(c) {
    const b = c.pts * 0.8 + (c.star ? 2 : 0) + (c.won ? 0.8 : -0.5) + (c.rivalGame && c.won ? 1.2 : 0) + (c.playoff ? 1 : 0) + (c.callRes ? 1.5 : 0);
    return { b: clamp(b, 0, 10), s: clamp((c.pts - 4.5) / 3.5 + (c.won ? 0.25 : -0.25), -1, 1) };
  }

  /* how the media sees your game: from the grade, a notch lower in a blowout loss (nobody calls a 33-0 loss efficient) */
  function tier(c) {
    const t = c.pts >= 7 || c.star ? 'great' : c.pts >= 5 ? 'good' : c.pts >= 3 ? 'meh' : 'bad';
    return c.them - c.us >= 17 ? { great: 'good', good: 'meh', meh: 'bad', bad: 'bad' }[t] : t;
  }

  /* Lines are dealt like cards: within one week nobody posts a line somebody else already posted. When a pool runs
     out, deal() gives null and that post is not made (see keep). reaction() starts a new week's deck; the quote
     reactions at the podium draw from the same one. */
  let dealt = new Set();

  function deal(arr) {
    const fresh = arr.filter(s => !dealt.has(s));
    if (!fresh.length) return null;
    const s = any(fresh);
    dealt.add(s);
    return s;
  }

  const keep = (list, p) => p && p.text != null && list.push(p);

  /* ---------- who posts ---------- */
  function fan(team) {
    // one of six kinds of account; within a week each account posts once (the deck keeps their handles too)
    const t = TEAMS[team], city = t.city.replace(/\s/g, ''), num = [...t.ab].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 90 + 10, opts = FIRST.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    const kinds = [[`${t.name} Faithful`, `${t.name}Faithful`], [`${t.ab} til I die`, `${t.ab}_til_i_die`], [`${t.city} Sports Talk`, `${city}Sports${num}`], [`${t.name} Nation`, `${t.name}Nation`]]
      .concat(opts.map(n => [`${n} | ${t.name} fan`, `${n.toLowerCase()}_${t.ab.toLowerCase()}`]), opts.map(n => [`${n} bleeds ${t.name}`, `${n}Bleeds${t.name}`])).sort(() => Math.random() - 0.5);
    const [who, at] = kinds.find(([, h]) => !dealt.has('@' + h)) || kinds[0];
    dealt.add('@' + at);
    return { who, at, kind: 'fan', col: t.c1 };
  }

  const neutral = () => {
    const h = any(NEUTRAL);
    return { who: cap(h.replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')), at: h, kind: 'fan', col: '#4d5d7a' };
  };
  const analyst = () => {
    const [who, at, bio] = any(ANALYSTS);
    return { who, at, bio, kind: 'analyst', col: '#6d4bc4', ver: true };
  };
  const reporter = () => {
    const [f, l, o] = any(REPORTERS);
    return { who: `${f} ${l}`, at: `${f[0]}${l}`.replace(/\s/g, ''), bio: o, kind: 'press', col: '#2f6fb5', ver: true };
  };

  /* your teammates are the same men all career (career.js keeps them in C.social.mates): the quarterback who throws to
     you, or the receivers you throw to, and the linemen */
  const mate = (c, role) => (c.mates || []).find(m => m.role === role) || null;
  const teammate = (c, role) => {
    const m = mate(c, role) || (c.mates && c.mates[0]) || { first: any(FIRST), last: any(PG.NAMES), num: 10, role };
    return { who: `${m.first} ${m.last}`, at: `${m.first[0].toLowerCase()}${m.last.toLowerCase()}${m.num}`, bio: `${TEAMS[c.team].name} ${m.role}`, kind: 'mate', col: TEAMS[c.team].c1, ver: true, pic: [c.team, m.num, 1] };
  };

  /* the rival has a first name too (made from his surname, so it never changes) */
  const rivalName = r => `${FIRST[[...r.name].reduce((t, ch) => t + ch.charCodeAt(0), 0) % FIRST.length]} ${r.name}`;
  const rivalBy = (c, x) => ({ who: rivalName(c.rival), at: c.rival.name.toLowerCase() + '_' + TEAMS[c.rival.team].ab.toLowerCase(), bio: `${TEAMS[c.rival.team].name} ${x.pos}`, kind: 'rival', col: TEAMS[c.rival.team].c1, ver: true,
    pic: [c.rival.team, (c.pos === 'QB' ? 1 : 80) + [...c.rival.name].reduce((t, ch) => t + ch.charCodeAt(0), 0) % (c.pos === 'QB' ? 18 : 10), 1] });

  function post(by, text, c, k) {
    // k: how much attention this kind of post gets (a reporter's final, a viral fan); no text, no post
    if (text == null) return null;
    const fol = c.fol || 2000, { b } = buzzOf(c), base = fol * 0.01 * (0.3 + (b / 4) * (b / 4)) * k * (0.5 + Math.random() * 1.6);  // a big day reaches far past your own followers
    return { ...by, text, likes: Math.max(1, Math.round(base)), rt: Math.round(base * (0.08 + Math.random() * 0.12)), rep: Math.round(base * (0.03 + Math.random() * 0.06)) };
  }

  /* times: the final is the oldest post on the page; under it the feed runs newest first, a minute or few apart, and
     each reply comes a little after the post it answers */
  const ago = m => (m < 1 ? 'now' : m < 60 ? `${Math.round(m)}m` : `${Math.floor(m / 60)}h`);

  function stamp(list) {
    let m = 0;
    list.forEach((p, i) => {
      if (p.kind === 'trend' || p.kind === 'wk') return;
      if (i === 0) p.ago = '1h';
      else {
        p.ago = ago(m);
        m += 1 + Math.random() * 3;
      }
      let r0 = 54;
      if (p.replies) p.replies.forEach(r => (r.ago = ago(Math.max(1, (r0 -= 3 + Math.random() * 6)))));
    });
    return list;
  }

  /* ---------- the lines ----------
     By tier (great, good, meh, bad: how you played) and, for the losing side's view, by the result. */
  const FAN = {
    great: ['{L} IS HIM. I’ve been saying it for weeks.', 'Somebody check on the {O} {unit} 😭', '{S}. Put some respect on {L}’s name.', 'WHAT A GAME FROM {LU}!!! 🔥🔥🔥', 'Pay {L}. Right now. Whatever it takes.', 'We got a real one in {C}.', '{L} cooked them all day. Not close.', 'I need a {L} jersey by Sunday 💯', 'Best I’ve felt about the {T} in years.', 'My dad just called me about {L}. My dad does not call me.', '{L} went full video game mode on the {O}.', 'The {O} are gonna see {L} in their sleep tonight.', 'Put {L} on the cover. I’m serious.', '{LU} SZN 🐐', 'Rewatched every {L} play twice. Still not tired of it.', 'Whoever drafted {L} deserves a raise.', 'I have watched the highlights eleven times. Going for twelve.', 'The {O} game plan was “hope {L} has a bad day.” He did not.', 'Nobody in {C} is going to work tomorrow. We’re all just watching {L} clips.', 'Every time {L} touched the ball my neighbors heard about it.', '{L} turned the {O} into a highlight reel. For us.'],
    good: ['Solid day from {L}. Trending the right way.', '{L} keeps showing up. Love to see it.', '{S}. I’ll take that every week.', 'Quietly one of the best in the league. Watch.', '{L} made the plays when it mattered.', 'That’s a grown-up game from {L}.', 'Not flashy. Just good. That’s {L}.', '{L} is earning that spot week by week.', 'Didn’t need a highlight to know {L} played well. Watch the chains move.', '{L} does the boring stuff right and I love him for it.', 'Another week, another {L} game you can count on.', 'Steady {L} is the best kind of {L}.', 'Coaches will love the tape on {L} this week.'],
    meh: ['{L} was fine. We need more than fine.', 'Not his best, not his worst. Next week.', 'Quiet one for {L}. Let’s see the bounce back.', 'Some good, some bad from {L}. Still believe.', 'We need {L} to take over games, not just play in them.', 'Get {L} the ball more. Simple.', 'Kept waiting for the {L} play. Never really came.', 'Not mad. Just expected more from {L}.', '{S}. Feels like there was more out there.', 'A {L} game you forget by Tuesday. Hope next week’s isn’t.', 'Somebody tell the play caller {L} is on the roster.'],
    bad: ['Rough one for {L}. It happens.', '{L} has to be better than that. Period.', 'Bench him? No. Fix it? Yes.', 'Still riding with {L}. Bad days happen.', 'That was hard to watch, {L}.', 'I’m not panicking. I’m concerned. There’s a difference.', 'One game doesn’t define {L}. Two might.', 'Turned it off in the third. Turned it back on. Regretted it.', '{S}. I’m going to need a minute.', 'Love you {L} but that was a long afternoon.', 'Film room is gonna be awkward this week.', 'That one goes straight in the trash. Next.'],
    goodLoss: ['{L} held up his end. Can’t say that for everyone.', 'Decent game from {L}. Just not enough today.', 'Can’t pin this one on {L}.', '{L} was fine. The rest of us need to catch up.', '{S} in a loss. {L} did his part.', 'Lost the game, didn’t lose faith in {L}.', 'Wasn’t {L}. Look at the other side of the ball.'],
    badWin: ['W is a W, but {L} has to get going.', 'Won without {L} doing much. Can’t count on that every week.', 'Get {L} involved earlier next week.', 'Ugly win. {L} will be better.', 'Winning while {L} has an off day? That’s a good team.', 'We’ll take the W. {L} owes us a big one next week.', 'Not pretty. Don’t care. {SC}.'],
    wasted: ['{L} did everything he could. The rest of the team didn’t show up.', 'Wasting a day like that from {L} should be illegal.', '{S} in a LOSS. Somebody explain that to me.', 'Not on {L}. Not even a little.', '{L} played winning football. The scoreboard didn’t get the memo.', 'Fix the defense and {L} wins us games like this.', 'A {YD}-yard day and we lost. I don’t understand this sport.', 'Give {L} some help. Please. I’m begging.'],
  };

  // the other side's fans: their team lost (beaten) or won (won)
  const OPP = {
    beaten: {
      great: ['Refs gave {L} half those yards.', 'Ok {L} is actually good. I hate it here.', 'Our defense owes the whole city of {OC} an apology.', 'Can’t even be mad. {L} was cooking.', 'We made {L} look like a Hall of Famer smh', 'Fire our defensive coordinator. Tonight.', 'Who was supposed to cover {L}?? Anybody??', 'We let {L} have a career day. Again.', 'Hate to say it. {L} is the real deal.', '{S} against us. I’m going to bed.'],
      good: ['{L} got lucky on a couple of those.', 'We’ll see {L} again. Different story next time.', 'Not that impressed with {L} tbh.', 'We beat ourselves today. {L} just showed up.', '{L} was decent. Our tackling was not.', 'Fine. {L} is good. Happy?'],
      meh: ['We lost to THAT? Embarrassing.', 'Their whole team beat us, not {L}.', 'Our {unit} actually held {L} in check. The rest of us didn’t.', 'Shut down their best guy and still lost. Make it make sense.', '{SC}. We had that one.'],
      bad: ['We lost to a team where {L} did nothing?? Unreal.', 'Held {L} to nothing and still lost. Classic {O}.', 'Their star did nothing and we STILL found a way to lose.', 'Not even {L} beat us. We beat us.'],
    },
    won: {
      great: ['{L} can keep the yards. We’ll keep the W.', 'Great game from {L}. Shame about the scoreboard 😂', 'Let him have his stats. Scoreboard.', '{S} and a loss. Tough way to live, {L}.', 'Bend, don’t break. {SC}. Goodnight.'],
      good: ['W. {L} did some stuff, didn’t matter.', 'We’ll take that win. Next.', '{L} had a few. We had the last laugh.', '{SC}. That’s the only number that matters.', 'Respect to {L}. Now get on the bus.'],
      meh: ['{L} who? 😂', 'All that hype for that?', 'Our {unit} did their job on {L}.', 'Easy work. Next.', 'Kept {L} quiet all day. Defense eats.', 'They said {L} was the problem. Didn’t look like it.'],
      bad: ['{L} who? 😂', 'Our defense ate {L} alive.', 'Overrated. Said it all week.', 'Thank you {L} for the free win 🙏', 'Hey {C}, you can have {L} back now.', 'Put {L} on the scout team.'],
    },
  };

  // people with no side
  const NEUTRAL_LINES = {
    great: ['{L} is the best story in the league right now.', 'Whatever {L} is doing in practice, keep doing it.', '{S}. Fantasy managers who started {L}: you’re welcome.', 'That’s a statement game from {L}.', 'Whole league is going to be talking about {L} tomorrow.', 'Not a {T} fan. Still had to stand up for some of those {L} plays.'],
    good: ['{L} keeps stacking quietly good games.', 'Steady from {L}. The {T} will need more of that.', 'Underrated performance from {L} today.', 'Nobody’s talking about {L}. They should be.', '{S}. Solid, efficient, forgettable to everyone but the coaches.'],
    meh: ['Middle of the road for {L}. On to next week.', 'Not a lot to say about {L} today, honestly.', 'Some good, some bad. {L} is still figuring it out.', 'Fantasy managers with {L}: not a disaster, not a win.'],
    bad: ['Tough watch if you’re a {T} fan.', '{L} will want this one back.', 'Long week of film coming for {L}.', 'Every player has a game like this. {L} just had his on a big stage.', 'Benched {L} in fantasy this week. Didn’t miss much.'],
  };
  const THREAD = {
    great: ['This is the game people will remember from this season.', 'Big day. Bigger week coming.', 'Saving this one.', 'Somebody frame this box score.'],
    good: ['Fair line. On to next week.', 'Good, not great. Fine by me.', 'Solid. Next.', 'I’ll take that every week.'],
    meh: ['Ok, noted.', 'Forgettable. Next.', 'That sure was a game.', 'Moving on.'],
    bad: ['Long week ahead for that guy.', 'Film session is gonna be quiet.', 'Delete the tape.', 'Rough.'],
  };
  const ANALYST = {
    great: ['{N}: {S}. That’s not a hot streak, that’s a player arriving.', 'Go watch the tape on {L}. The decisions were as good as the numbers.', 'Defensive coordinators around the league just added {L} to the Monday meeting.', 'If you’re still calling {L} a project, you’re not watching.'],
    good: ['Efficient day from {L}. The {T} are a different team when he’s this involved.', '{L} did the little things right today. That’s what keeps you on the field.', '{S}. Steady. Coaches love steady.'],
    meh: ['Middle-of-the-road game for {L}. The tools are there; the consistency isn’t yet.', '{L} left a couple of plays on the field. Fixable.', 'The {O} took away {L}’s first look all day. Watch how he adjusts next week.', 'Not a bad game from {L}. Just not one that moves the needle.'],
    bad: ['{L} looked rushed all day. Expect teams to copy what the {O} did to him.', 'Hard to win with that line from your {pos}. {L} knows it.', 'This is the week we learn who {L} is. How you bounce back matters more than this game.'],
    goodLoss: ['{L} was efficient. The {T} needed more from everyone else.', 'Quietly solid from {L} in a loss. Nothing to fix there.', 'Don’t pin {SC} on {L}. The problems were elsewhere.'],
    wasted: ['{L} did his job today. The {T} lost this one somewhere else.', 'Don’t let the result hide it: {S} is a winning line from {L}.', 'The {T} wasted a really good {L} game. That can’t keep happening.'],
  };
  const MATE = {
    great: ['Told y’all about my guy {L} 💯', 'Different breed. Proud of you {L}.', '{L} said get on my back and we did.', 'That man {L} was locked in all week in practice. This was not an accident.'],
    good: ['Big win. {L} made his plays. On to the next.', 'Love playing with {L}. Dude prepares like crazy.', 'Proud of this group. {L} was big today.', 'That’s {L}. Shows up every week.'],
    meh: ['W is a W. Back to work.', 'We all got more in us. Starting tomorrow.', 'Got the job done. Not satisfied.', 'Win today, fix it tomorrow.'],
    bad: ['We got your back {L}. Next one.', 'Short memory. We go again.', 'One game. That’s all it was. Locked in.'],
    goodLoss: ['Tough one. {L} did his part. We’ll get it back.', 'Proud of how {L} competed. On to the next.', 'Gonna sting all night. Back at it tomorrow.'],
    wasted: ['{L} balled out. We owe him one. That’s on the rest of us.', 'My guy {L} did his part. We gotta finish for him.'],
  };

  /* what kind of game it was, by the score: lines for both sides that a box score can't give you */
  const shapeOf = c => {
    const d = c.us - c.them;
    return d === 0 ? 'tie' : c.ot ? (d > 0 ? 'otW' : 'otL') : d >= 17 ? 'routW' : d > 0 && d <= 3 ? 'closeW' : d <= -17 ? 'routL' : d < 0 && d >= -3 ? 'closeL' : '';
  };
  const SHAPE = {
    closeW: ['{SC}. My heart cannot take another one of these.', 'Won by a whisker and I aged five years.', 'Close games are bad for my health. Great for my mood. {SC}!', 'Nail-biter. Nails gone. Worth it.'],
    routW: ['{SC}. Somebody stop the fight.', 'Starters on the bench by the fourth. That’s how you do it.', 'Never in doubt. {SC}.', 'That was a statement. {SC}.'],
    closeL: ['{SC}. One play. ONE PLAY.', 'Lost by a whisker. I’ll be staring at the ceiling tonight.', 'So close it hurts. {SC}.', 'Can’t keep losing the close ones.'],
    routL: ['{SC}. I have no words.', 'Turned it off at halftime. Best decision I made today.', 'That was a beatdown. No excuses.', 'Let’s never speak of {SC} again.'],
    otW: ['OVERTIME WIN!!! {SC}!!!', 'Extra football, extra happy. What a finish.', 'I need to lie down after that overtime.'],
    otL: ['Lost in overtime. That’s the worst way to lose.', 'All that and we lose in OT. {SC}.', 'Overtime heartbreak. I’m done for the night.'],
    tie: ['A tie. Nobody’s happy. {SC}.', 'Sixty minutes plus overtime and nothing to show for it.', 'A tie. I genuinely don’t know how to feel.'],
  };
  const flip = { closeW: 'closeL', closeL: 'closeW', routW: 'routL', routL: 'routW', otW: 'otL', otL: 'otW', tie: 'tie' };

  /* Two hundred more lines (1.26: the owner asked for 200 more comments), dealt from the same decks as the ones above. */
  {
    const more = (pool, extra) => {
      for (const k in extra) pool[k].push(...extra[k]);
    };
    more(FAN, {
      great: ['{L} just put the whole league on notice.', 'I have watched the {L} highlights nine times. Going for ten.', '{S}. That is a video game line.', 'Name a better {pos} right now. I’ll wait.', 'The {O} are going to see {L} in their sleep.', '{LU} FOR MVP. I said what I said.', 'That wasn’t a game, that was a {L} clinic.', 'My neighbors know {L}’s name now. Sorry about the yelling.', '{C} has a superstar. Act accordingly.', 'Calling in sick tomorrow to rewatch {L}.',
        'The {O} {unit} had no answers. None.', 'Every time we needed a play, {L} made it.', 'Somebody build the statue. Start with the feet.', '{L} was playing a different sport out there.', 'I’ve never been this happy on a Sunday.', 'Whatever {L} had for breakfast, I want it.', '{S}. And it felt like more.', 'The {T} are must-watch because of {L}.', 'Take a bow, {L}. Take two.', 'Told my boss I’d be late Monday. He said “{L}?” He gets it.'],
      good: ['{L} did his job and then some.', 'Reliable. That’s the word for {L}.', '{S}. Clean, calm, professional.', 'Give me that version of {L} every week and we’re fine.', '{L} never looked rattled. Love that.', 'Not a headline day, but the tape will love {L}.', 'Quiet confidence from {L}. I see it.', 'Third downs were {L}’s all day.', '{L} is getting better every single week.', 'A steady hand. That’s what {L} gives us.', 'No drama, just plays. Thanks {L}.', 'This is what growth looks like. Nice one, {L}.', '{L} keeps the chains moving and my blood pressure down.', 'Good players have days like this all the time. {L} is a good player.'],
      meh: ['{L} was… there. That’s about it.', 'I know there’s another gear in {L}. Find it.', 'Felt like {L} was a step off all day.', '{S}. Okay. Sure.', 'Neither mad nor happy about {L}. Just here.', 'A shrug of a game from {L}.', 'We’ll look back on this one and not remember it.', '{L} had chances. Took about half.', 'Need the good {L} back by next week.', 'An off-rhythm day for {L}. It happens.', 'I’ve seen better from {L}. I’ve seen worse too.', 'File that one under “fine”.'],
      bad: ['{L} looked lost out there. Hate to say it.', 'I defended {L} all week. Today made it hard.', 'Shake it off, {L}. Please.', '{S}. Yikes.', 'Whatever that was, leave it in the locker room.', 'I’ve got {L}’s back, but that was ugly.', 'Bad day at the office for {L}.', 'Even the good ones lay an egg sometimes.', 'Hands on my head for three straight hours.', 'I’m choosing to believe that was a one-off.', '{L} owes us one. He knows it.', 'Burn the tape. Then watch it. Then burn it again.', 'Not the {L} we know. Next week better be.', 'I need a hug and a new hobby.'],
      goodLoss: ['{L} showed up. The scoreboard didn’t.', 'Hard to be mad at {L} after that.', 'If everyone played like {L}, we win that.', '{S} and still an L. Rough.', '{L} was one of the few bright spots.', 'Lost, but {L} gave me hope.', 'Good from {L}. Now somebody help him.', 'The effort from {L} deserved better.'],
      badWin: ['We won in spite of that {L} game. I’ll take it.', 'Thank the defense. {L} can buy dinner.', 'A win covers a lot. {L} knows that.', '{SC} and {L} barely showed. Scary for the rest of the league.', 'Off day for {L}, win for us. Fine by me.', 'The team had {L}’s back today.', 'Better days ahead for {L}. Glad it didn’t cost us.', 'Smile, {L}. We won.'],
      wasted: ['{L} deserved a win today. Period.', 'How do you lose when {L} plays like that?', 'Somebody apologize to {L}.', '{S}. In a loss. I’m sick.', 'One man can’t do it all. {L} tried.', '{L} carried us for four quarters and we dropped him at the end.', 'A game-ball performance with nothing to show for it.', 'Frame the {L} tape. Burn the rest.'],
    });
    more(OPP.beaten, {
      great: ['I’m tired of seeing {L} in my nightmares.', 'We had no plan for {L}. None.', 'Tip your cap. {L} was unreal.', '{S}. Against a professional defense. Allegedly.', 'Trade for {L}. I don’t care what it costs.', 'Our {unit} needs a long look in the mirror.', 'Can we get {L} next year? Asking for {OC}.', '{L} did whatever he wanted. All day.'],
      good: ['{L} was good. We were worse.', 'Annoyingly solid game from {L}.', 'We made it easy for {L}.', '{L} took what we gave him. We gave a lot.', 'No shame in losing to that, I guess. A little shame.', 'We’ll get {L} next time. Probably.'],
      meh: ['How did we lose with {L} doing that little?', 'Held {L} down and gave it away anyway.', 'That one’s on us, not {L}.', 'We did the hard part. Then forgot the rest.', '{SC}. I want those three hours back.'],
      bad: ['We shut {L} down completely. And lost. Incredible.', 'Give the defense a raise and everyone else a talking to.', '{L} had nothing and we still couldn’t close.', 'Wasted the best defensive game of the year.', 'I can’t even blame {L}. That’s how bad we were.'],
    });
    more(OPP.won, {
      great: ['Nice numbers, {L}. Enjoy the flight home.', '{L} was great. We were better.', 'All those yards and nothing to show for it.', 'Stats are for losers today, {L}.', 'Respect the effort. Love the result. {SC}.', '{L} played out of his mind and it still wasn’t enough 😂'],
      good: ['Solid from {L}. Not solid enough.', 'We bent a little for {L}. Never broke.', '{SC}. Thanks for coming, {C}.', '{L} got his. We got ours. Ours counts.', 'Good player. Wrong team today.', 'On to the next. Bye {L}.'],
      meh: ['Was {L} even out there?', 'So that’s the famous {L}. Okay.', 'Our {unit} made {L} disappear.', 'Not much from {L}. Not much needed from us.', 'I’ve seen scarier.', 'Comfortable. Next.'],
      bad: ['{L} is going to hear our crowd for a week.', 'That’s what happens when {L} comes to {OC}.', 'Send {L} a thank-you card.', 'We lived in {L}’s head all afternoon.', 'Our defense should charge {L} rent.', 'Is {L} hurt or just not good? Honest question.'],
    });
    more(NEUTRAL_LINES, {
      great: ['{L} just made every highlight show in the country.', 'I don’t have a team in this. I just like watching {L}.', '{S}. Good luck game planning for that.', 'If you missed {L} today, find the replay.', 'One of the performances of the season from {L}.', 'Started {L} in three leagues. Won all three.'],
      good: ['Solid outing from {L}. Nothing to complain about.', '{L} is a safe bet every week at this point.', 'The {T} have a good one in {L}.', '{S}. Professional.', 'Low-key nice game from {L}.', '{L} won’t lead the shows tonight, but coaches noticed.'],
      meh: ['I already forgot the {L} game and it just ended.', '{L} was fine. This post is also fine.', 'Average day at the office for {L}.', 'Flex play at best this week, {L}.', '{S}. Moving on.', 'Nothing to see here from {L}.'],
      bad: ['{L} had the kind of day you don’t tell your family about.', 'Rough. {L} will bounce back, or he won’t. That’s sports.', 'My fantasy week died with {L}.', 'The {O} had {L}’s number from the first snap.', 'Not {L}’s day. Not even close.', 'Someone check on {L}.'],
    });
    more(THREAD, {
      great: ['Bookmarking this.', 'Told you so.', 'Print it.', 'That’s the one.'],
      good: ['Checks out.', 'Good day’s work.', 'No notes.', 'Take it and move on.'],
      meh: ['Shrug.', 'It’s a line.', 'Seen it.', 'Next week.'],
      bad: ['Oof.', 'We don’t talk about this one.', 'Yeah… no.', 'Woof.'],
    });
    more(ANALYST, {
      great: ['What stood out with {L} was the timing. Everything was on schedule.', '{S}. The {O} tried three different looks and {L} beat all of them.'],
      good: ['{L} took what was there and never forced it. That’s maturity.', 'Nothing fancy from {L}. Just the right decision, play after play.'],
      meh: ['{L} had the looks. He just didn’t finish enough of them.', 'An uneven day for {L}: two good series, two forgettable ones.'],
      bad: ['The {O} dared {L} to beat them the hard way. Today he couldn’t.', '{L} never got comfortable. That starts with the first series.'],
      goodLoss: ['Hard to ask more of {L}. The {T} lost this in other places.', '{L} played well enough to win. That’s all you can ask of your {pos}.'],
      wasted: ['{S} and a loss. That’s a team problem, not a {L} problem.', 'If the {T} waste many more of these from {L}, questions will be asked upstairs.'],
    });
    more(MATE, {
      great: ['That’s my brother {L}. Been telling y’all.', '{L} made my job easy today. Appreciate you.', 'Practice {L} and game {L} are the same guy. That’s why.'],
      good: ['{L} was on it today. Whole unit was.', 'Good win. {L} set the tone early.', 'We feed off {L}. Simple as that.'],
      meh: ['Not our best. We know it. Monday.', 'A win we’ll learn from.'],
      bad: ['Head up, {L}. We’ve all been there.', 'Nobody in this room is pointing fingers. We go to work.'],
      goodLoss: ['{L} fought all day. We’ll make it right.', 'Hate losing. Love how {L} competed.'],
      wasted: ['{L} gave us a chance. We didn’t take it.', 'That one hurts more because of how {L} played.'],
    });
    more(SHAPE, { closeW: ['Held on. Barely. {SC}.'], routL: ['{SC}. Next week can’t come fast enough.'] });
  }
  /* Two hundred more again (1.96: the owner asked for 200 more comments), dealt from the same decks. */
  {
    const more = (pool, extra) => {
      for (const k in extra) pool[k].push(...extra[k]);
    };
    more(FAN, {
      great: ['{L} woke up and chose violence. Respectfully.', 'I need the {L} game on a loop in my living room.', '{S}. Read it again. Slowly.', 'The {O} flew all that way to watch {L} do that.', 'We are witnessing something with {L}. Enjoy it.', '{LU}. That’s it. That’s the post.', 'Cancel my plans, I’m rewatching every {L} snap.', 'He made a good {unit} look like a practice squad.', '{C} is never paying for a meal again, {L}.', 'I don’t even want next week. I want to stay in this one.', 'Pay {L} whatever he asks. Twice.', 'My kid wants a {L} jersey now. So do I.', 'Best {pos} in the league and it isn’t close after that.', 'Every week I think {L} can’t top it. Every week.'],
      good: ['{L} handled his business. Simple as that.', 'No drama, just production from {L}.', '{S}. That travels anywhere.', 'You can win a lot of games with that {L}.', 'Grown-up football from {L} today.', '{L} made the plays that were there. That’s the job.', 'Liked how calm {L} looked in the big moments.', 'Give {L} a quiet nod. He earned it.', 'Not flashy. Just right. That’s {L}.', '{L} keeps answering the bell.', 'Good, clean day at the office for {L}.', 'I trust {L} more every week.'],
      meh: ['{L} was a passenger today. It happens.', 'Wake me up when {L} gets going.', '{S}. I have no strong feelings.', 'A very beige afternoon from {L}.', '{L} played. That is all I can report.', 'Could have been worse. Could have been a lot better.', 'I expected more from {L} and less from my snacks.', 'File this {L} game under “fine”.', 'We need {L} to be a difference maker, not a participant.', 'Somewhere between okay and forgettable.'],
      bad: ['That was not the {L} we know.', '{L}, buddy. What was that?', '{S}. I’m going for a walk.', 'I turned it off at halftime and still feel tired.', 'One to burn. Move on, {L}.', 'Tough love: {L} cost us today.', 'Everything that could go wrong for {L} did.', 'I still believe in {L}. Ask me again tomorrow.', 'That film is going to be hard to sit through.', 'Bad game. Good player. Both true.'],
      goodLoss: ['Don’t pin this on {L}. He did his part.', '{L} kept us in it longer than we deserved.', '{S} and we still lost. Football is cruel.', 'Proud of {L}. Mad at everything else.', '{L} played winning football. The team didn’t.', 'Nothing more {L} could do there.', 'A loss, but I feel better about {L} than I did yesterday.', 'Get {L} some help and that’s a win.'],
      badWin: ['Ugly, but it counts. {L} owes the defense a steak.', 'We survived a bad {L} day. Good teams do that.', 'I’ll take the win and pretend I didn’t see the rest.', '{L} was off and we still got it done.', 'Win first. Fix {L}’s day on Monday.', 'Nobody asks how. {SC}.', 'A bad day for {L} in a good day for us.', 'The standings don’t show {L}’s stat line. Thankfully.'],
      wasted: ['{L} did everything but drive the bus home.', 'Give {L} the game ball and an apology.', '{S}. And we lost. Explain it to me.', 'We don’t deserve {L}.', 'That is the best losing effort I’ve ever seen.', 'How many more of these do we waste for {L}?', '{L} left it all out there. Nobody else did.', 'A masterpiece from {L} hung in an empty room.'],
    });
    more(OPP.beaten, {
      great: ['{L} ruined my whole weekend.', 'We knew {L} was coming and still couldn’t stop it.', 'I’m not even mad. That was special from {L}.', '{S}. Against us. Of course.', 'Our {unit} is going to be on every {L} highlight.', 'Somebody cover {L}. Anybody. Please.'],
      good: ['{L} was better than our whole plan.', 'Death by a thousand {L} plays.', 'Not a huge day for {L}. Enough to beat us.', 'We let {L} get comfortable. Big mistake.', 'Credit {L}. Blame us.', '{L} made the plays. We made the mistakes.'],
      meh: ['{L} did nothing and we lost anyway. Cool.', 'We beat ourselves. {L} just watched.', 'Losing to a quiet {L} is a new low.', 'That game was there for us. We didn’t want it.', 'Can’t blame {L} for this one. It was all us.', '{SC}. I need a new hobby.'],
      bad: ['We made {L} look terrible and still lost. Think about that.', 'Best we’ve defended {L} all year. Wasted.', 'How do you lose a game where {L} does that?', 'The defense showed up. Nobody else got the memo.', 'An all-time waste of a great defensive day.', 'We had {L} beat. Then we beat ourselves.'],
    });
    more(OPP.won, {
      great: ['{L} is great. We’re just better.', 'Hats off to {L}. Scoreboard, though.', 'Fun watching {L}. More fun winning.', '{S} and a long ride home.', 'Nice game, {L}. See you in the playoffs. Maybe.', 'He got his numbers. We got {SC}.'],
      good: ['{L} was okay. We were good.', 'Kept {L} in front of us and closed it out.', 'Not enough from {L} to worry us.', 'Solid player. Didn’t matter today.', 'We let {L} have the small stuff. Took the game.', '{SC}. Travel safe, {C}.'],
      meh: ['We came for {L} and found nothing.', '{L} was a rumor today.', 'Honestly forgot {L} was playing.', 'All week I heard about {L}. For that?', 'Our {unit} barely broke a sweat.', 'Easy day. Thanks, {L}.'],
      bad: ['{L} is going to need a hug.', 'Our defense owns a piece of {L} now.', 'Long flight home for {L}. Good.', 'Welcome to {OC}, {L}. Nobody leaves happy.', 'That was a clinic on how to shut down {L}.', 'Put {L} on our highlight reel. As the victim.'],
    });
    more(NEUTRAL_LINES, {
      great: ['{L} just had the game of the week. Easily.', 'Clear your schedule and watch the {L} tape.', '{S}. That’s a cheat code.', 'The rest of the league is on notice after that {L} game.', 'I gasped at least three times watching {L}.', 'If {L} is on your fantasy team, you’re welcome.', 'That was appointment viewing from {L}.'],
      good: ['{L} did what good players do.', 'A tidy, useful game from {L}.', '{S}. No complaints from anyone.', 'The {T} can build on that from {L}.', 'Efficient. That’s the {L} report.', 'Good enough to win most weeks, {L}.', '{L} is a floor you can count on.'],
      meh: ['{L} had a game. That’s the review.', 'Neither hot nor cold on {L} today.', 'Perfectly average from {L}.', '{S}. The definition of a shrug.', 'I’ll remember nothing about that {L} game by Tuesday.', 'Replacement-level afternoon for {L}.', 'Some weeks are like that for {L}.'],
      bad: ['{L} is going to want a do-over.', 'Bench {L} in fantasy next week? Asking seriously.', 'The {O} made {L} look ordinary.', 'A forgettable one for {L}. Lucky him.', '{S}. Ouch.', 'That was hard to watch, {L}.', 'Bad days happen. That was one for {L}.'],
    });
    more(THREAD, {
      great: ['Instant classic.', 'Remember where you were.', 'Elite.', 'Run it back.'],
      good: ['Works for me.', 'Clean.', 'I’ll allow it.', 'Onward.'],
      meh: ['Mid.', 'It happened.', 'Fine.', 'Noted, I guess.'],
      bad: ['Yikes.', 'Hide the tape.', 'Not great.', 'Pain.'],
    });
    more(ANALYST, {
      great: ['{L} won before the snap today. The reads were already made.', 'What impressed me about {L}: he was just as sharp late as he was early.', '{S}, and none of it was cheap. Every yard was earned.'],
      good: ['{L} stayed on schedule all day. Coaches will love the film.', 'A professional outing from {L}. He never put his team in a bad spot.', '{L} let the game come to him. That’s harder than it looks.'],
      meh: ['{L} was in and out of rhythm. The good stretches show what’s possible.', 'Nothing broken with {L}, nothing special either. A neutral day.', '{L} needs to turn two of those near-misses into plays.'],
      bad: ['The {O} took away {L}’s first look all day and he never adjusted.', '{L} pressed, and it showed. Sometimes less is more.', 'That’s a film session {L} can learn a lot from, if he’s honest with himself.'],
      goodLoss: ['{L} gave the {T} a chance. That’s the job, and he did it.', 'The loss hides a good day from {L}. The tape won’t.', 'If {L} plays like that every week, the wins will come.'],
      wasted: ['{S}. You do not get many of those, and the {T} just wasted one.', '{L} was the best player on the field and went home with a loss.', 'When your {pos} plays like that, the rest of the roster has to answer for the result.'],
    });
    more(MATE, {
      great: ['{L} was in his bag today. All of it.', 'Felt like we couldn’t lose with {L} playing like that.', 'That’s what {L} does every day in practice. Now y’all see it.'],
      good: ['{L} did his thing. We did ours. Good win.', 'Steady as always from {L}.', '{L} made it easy on the rest of us.'],
      meh: ['We’ll take it, and we’ll be better.', 'Lot to clean up. Good problem after a win.'],
      bad: ['{L} will be the first one in the building tomorrow. Bet.', 'We ride with {L}. Always.'],
      goodLoss: ['{L} did enough to win. We didn’t. That’s on us.', '{L} kept swinging. Respect.'],
      wasted: ['We let {L} down today. No other way to say it.', '{L} played his heart out. We have to match that.'],
    });
    more(SHAPE, { closeL: ['One play away. {SC}. That stings.'], routW: ['{SC}. Start the bus early.'], otW: ['Extra football and a win. {SC}.'], otL: ['Lost it in overtime. {SC}. Brutal.'], closeW: ['Too close for my heart. {SC}.'], tie: ['{SC}. Everyone goes home confused.'] });
  }
  /* a big day by the numbers, for his own fans */
  const bigDay = c => {
    const m = c.m, out = [];
    if (c.pos === 'QB' && m.pyd >= 300) out.push('{YD} passing yards. {L} was dealing all day.', '300-yard {L} is my favorite {L}.');
    if (c.pos === 'QB' && m.ptd >= 3) out.push('{TDS} touchdown passes. {L} is cooking.', '{TDS} TDs through the air. Who’s stopping this?');
    if (c.pos === 'WR' && m.recyd >= 100) out.push('{YD} receiving yards. {L} is a cheat code.', 'Triple digits for {L} 💯', 'Cover {L}? With who?');
    if (c.pos === 'WR' && m.rectd >= 2) out.push('{TDS} touchdowns for {L}. The end zone is his house.', '{L} scores. {L} scores again. Repeat.');
    return out;
  };

  /* ---------- more voices ----------
     Stat accounts, former players, local radio, opposing players, and posts about what the week was: a streak, a
     road win, primetime, the playoffs, the weather, playing hurt, a rookie year, a promotion, chemistry with a
     teammate, the snap grade. Each line is dealt from the week's deck like the others, so none repeats. */
  const STATS = [['Gridiron Numbers', 'GridironNumbers'], ['The Box Score', 'theboxscore'], ['Film & Figures', 'FilmFigures'], ['Pocket Stats', 'PocketStatsHQ']];
  const LEGENDS = [['Big Mike Tolliver', 'BigMikeT', '12 seasons on the offensive line'], ['Darnell Pryce', 'DPryce21', 'former cornerback, 3x All-League'], ['Gus Hammond', 'GusHammond', 'former quarterback'], ['Reggie Okoye', 'ReggieO_88', 'former receiver']];
  const fresh = list => {
    // an account posts once a week (the deck keeps its handle); null when they have all posted
    const left = list.filter(e => !dealt.has('@' + e[1]));
    if (!left.length) return null;
    const e = any(left);
    dealt.add('@' + e[1]);
    return e;
  };
  const statAcct = () => {
    const e = fresh(STATS);
    if (!e) return null;
    const [who, at] = e;
    return { who, at, kind: 'stat', col: '#2b8a6e', ver: true };
  };
  const legend = () => {
    const e = fresh(LEGENDS);
    if (!e) return null;
    const [who, at, bio] = e;
    return { who, at, bio, kind: 'legend', col: '#8a5a2b', ver: true };
  };
  const radio = c => ({ who: `${TEAMS[c.team].city} Sports Radio`, at: `${TEAMS[c.team].city.replace(/\s/g, '')}Radio`, bio: 'call-in show weeknights', kind: 'press', col: '#2f6fb5', ver: true });
  const oppPlayer = c => {
    const f = any(FIRST), l = any(PG.NAMES), pos = c.pos === 'QB' ? any(['DE', 'LB', 'S']) : any(['CB', 'S']), num = { DE: 90, LB: 50, S: 20, CB: 20 }[pos] + Math.floor(Math.random() * 10);
    return { who: `${f} ${l}`, at: `${f[0].toLowerCase()}${l.toLowerCase()}${num}`, bio: `${TEAMS[c.opp].name} ${pos}`, kind: 'rival', col: TEAMS[c.opp].c1, ver: true, pic: [c.opp, num, 0] };
  };
  const teamAcct = c => {
    const T = TEAMS[c.team];
    return { who: `${T.city} ${T.name}`, at: `${T.city}${T.name}`.replace(/\s/g, ''), bio: 'Official team account', kind: 'team', col: T.c1, ver: true };
  };
  /* the numbers as big figures, for the cards */
  const statCells = c => {
    const m = c.m, l = c.pos === 'QB' ? [[`${m.comp}/${m.att}`, 'Comp'], [m.pyd, 'Yards'], [m.ptd, 'TD']] : [[m.rec, 'Catches'], [m.recyd, 'Yards'], [m.rectd, 'TD']];
    if (c.pos === 'QB' && m.pint) l.push([m.pint, 'INT']);
    else if ((m.ryd || 0) >= 15) l.push([m.ryd, 'Rush yds']);
    else if (c.pos !== 'QB' && m.tgt) l.push([m.tgt, 'Targets']);
    return l;
  };
  /* a fan poll: options with the share each has before your vote ([label, percent]), and a vote count */
  const pollOf = (p, opts) => {
    if (!p) return null;
    const w = opts.map(([, v]) => Math.max(1, v * (0.8 + Math.random() * 0.4))), sum = w.reduce((a, b) => a + b, 0);
    p.card = { t: 'poll', o: opts.map(([l], k) => [l, Math.round(w[k] / sum * 100)]), n: Math.round(p.likes * (2 + Math.random() * 2)) + 40, v: null };
    return p;
  };
  const partnerBy = c => {
    const ch = c.chem;
    if (!ch) return null;
    return { who: `${ch.first} ${ch.last}`, at: `${ch.first[0].toLowerCase()}${ch.last.toLowerCase()}${ch.num}`, bio: `${TEAMS[c.team].name} ${ch.role}`, kind: 'mate', col: TEAMS[c.team].c1, ver: true, pic: [c.team, ch.num, 1] };
  };

  function extras(c, x, D, t, lost) {
    const out = [], P = (by, arr, k) => by && keep(out, post(by, D(arr), c, k));
    const ch = c.chem, L = ch && ch.L, PL = ch ? ch.last : '';
    const y = { ...x, PL, PF: ch ? `${ch.first} ${ch.last}` : '', G: c.snap ? c.snap.g : '', SN: c.snap ? c.snap.n : '', BW: c.snap && c.snap.best ? c.snap.best : '', W: c.wx === 'snow' ? 'snow' : 'rain', n: c.streakW || c.streakL || 0, INJ: c.inj ? c.inj.what : '' };
    const F2 = arr => arr.map(s => fill(s, y));
    /* a season milestone crossed in this game */
    if (c.mile) {
      P(statAcct() || teamAcct(c), F2([`${c.mile}. {N} gets there in week ${(c.week || 0) + 1}.`, `Milestone: ${c.mile.charAt(0).toLowerCase() + c.mile.slice(1)} for {L} this season.`]), 1.6);
      P(fan(c.team), F2(['{L} hit the milestone and we’re not even done yet.', 'Put {L} in the record books. And keep going.']), 1.2);
    }
    // the numbers
    if (P(statAcct(), F2(['{N} vs the {O}.', '{L}’s line against the {O}. File it away.', 'The numbers: {L} vs the {O}.', '{N}, by the numbers.', 'Box score check: {L} vs the {O}.', '{L} this week, in four numbers.', 'Week in review: {N}.', 'Logged: {L} against the {O}.']), 1.1)) out[out.length - 1].card = { t: 'stat', cells: statCells(c) };
    // a fan poll, one a week: grade the day, or call the next game
    const pt = t === 'great' ? [62, 25, 9, 4] : t === 'good' ? [28, 44, 20, 8] : t === 'meh' ? [8, 27, 41, 24] : [3, 10, 32, 55];
    const poll = c.next != null && Math.random() < 0.45 ? pollOf(post(fan(c.team), fill(any(['{T} vs the {NX}. Who takes it?', 'Next up, the {NX}. Your pick:', 'Calling it now. {T} or {NX}?']), y), c, 1),
      [[x.T, c.won ? 68 : 55], [x.NX, c.won ? 32 : 45]])
      : pollOf(post(any([neutral(), radio(c)]), fill(any(['Grade {L}’s day.', 'How did {L} play today?', 'Report card time. {L} vs the {O}:']), y), c, 1), [['A', pt[0]], ['B', pt[1]], ['C', pt[2]], ['D–F', pt[3]]]);
    if (poll) out.push(poll);
    if (c.snap && c.snap.n >= 4) {
      P(statAcct(), F2(c.snap.v >= 3.5 ? ['{L} graded out at {G} over {SN} snaps on our tape. Best one: {BW}.', 'Snap by snap, {L} was a {G} today. That’s elite.'] : c.snap.v >= 2.5 ? ['{L}: {G} over {SN} graded snaps. Solid, a couple left out there.', 'Tape grade for {L} today: {G}.'] : ['Rough tape for {L}: {G} over {SN} snaps.', '{L} graded {G}. The film won’t be fun this week.']), 1.2);
      P(analyst(), F2(c.snap.v >= 3.5 ? ['Watched every {L} snap twice. {G}. Decisions, timing, all of it.', 'Graded {L} out at {G}. His best rep: {BW}. That’s a pro.'] : c.snap.v < 2.3 ? ['Went back through the {L} tape: {G}. Too many snaps where he wasn’t where he needed to be.'] : ['{L} on tape: {G}. A couple of plays from a really good day.']), 1.3);
    }
    // the man he works with
    if (ch && L) {
      if (L.td > 0 || L.comp >= 4) {
        P(fan(c.team), F2(['The {L} to {PL} connection is REAL 🔥', '{L} and {PL} on the same page all day. That’s chemistry.', '{PL} and {L} are going to be a problem for years.', 'Every time {L} and {PL} hook up I lose my voice']), 1.2);
        P(partnerBy(c), F2(c.pos === 'QB' ? ['When #{LH} throws it, I’m going to go get it. Simple.', 'Same page every week with my QB. Love you {L}.'] : ['Throw it up and {L} goes and gets it. Easiest job in the league.', 'Me and {L} been working all week. You saw it today.']), 1.5);
        if (L.td > 0) P(legend(), F2(['That {L} and {PL} chemistry is something you can’t teach. They just see it the same way.', 'Watch the timing between {L} and {PL}. That comes from reps nobody films.']), 1.4);
      } else if (L.int + L.drop >= 2) {
        P(fan(c.team), F2(['{L} and {PL} are NOT on the same page right now.', 'Somebody get {L} and {PL} in a room together this week.', 'The {L}–{PL} thing isn’t clicking yet.']), 1);
        P(analyst(), F2(['Two misfires between {L} and {PL} today. That’s timing, and timing is fixable.']), 1.1);
      }
    }
    // the week's story
    if (c.won && c.streakW >= 3) {
      P(fan(c.team), F2(['{n} STRAIGHT. Don’t wake me up.', 'Win streak at {n}. Book the parade route. (kidding) (not kidding)', '{n} in a row and {L} is a huge reason why.']), 1.2);
      P(statAcct(), F2(['The {T} have won {n} straight.', '{n}-game win streak for the {T}.']), 0.9);
    }
    if (lost && c.streakL >= 2) P(fan(c.team), F2(['{n} losses in a row. Something has to change.', 'Losing streak at {n}. I need a win before I need a therapist.', 'Not panicking. Ok, a little panicking.']), 1);
    if (c.won && c.away) P(fan(c.team), F2(['Love a road win. Quiet the whole building.', 'Went into {OC} and took it. That’s a real team.', 'Road dub. The flight home hits different.']), 0.9);
    if (c.prime) P(neutral(), F2(t === 'great' || t === 'good' ? ['Primetime and {L} showed up. Noted.', 'Whole league watching and {L} delivered.'] : ['Big stage, quiet night for {L}.', 'Primetime wasn’t kind to {L}.']), 1.1);
    if (c.playoff && !c.title) P(fan(c.team), F2(c.won ? ['SURVIVE AND ADVANCE 🗣️', 'Playoff {L} is a different person.', 'Still dancing. Still believing.'] : ['Season’s over. Proud of this group anyway.', 'Hurts. {L} gave us everything.', 'We’ll be back. That’s a promise.']), 1.3);
    if (c.title && !c.won) {
      // one game from a ring
      P(fan(c.team), F2(['One game from a ring. This one is going to hurt for a long time.', 'So close. Proud of every one of them anyway.', 'We’ll be back here. Next time we finish it.']), 1.4);
      P(fan(c.opp), F2(['CHAMPIONS!!! 🏆🏆🏆', 'Good season, {C}. But the ring is ours.']), 1.2);
    }
    if (c.wx === 'rain' || c.wx === 'snow') P(neutral(), F2(c.wx === 'snow' ? (t === 'bad' ? ['Snow game and {L} couldn’t find his footing.'] : ['{L} in the snow. Football the way it should be. ❄️', 'Snow globe football and {L} played like it was a dome.']) : (t === 'bad' ? ['Wet ball, rough day for {L}.'] : ['Rain game, wet ball, and {L} held on anyway.', 'Played in a monsoon and {L} still produced. Respect.'])), 1);
    if (c.inj) P(fan(c.team), F2(['Played through {INJ}. That’s a tough man.', 'Questionable all week and {L} suited up anyway. Respect.']), 1.1);
    if (c.season === 1 && (c.week || 0) <= 4) P(legend(), F2(t === 'bad' ? ['Rookie year is hard. {L} will learn more from this one than from the good ones.', 'Every rookie hits a wall. Watch how {L} climbs it.', 'The speed of this league humbles everybody. {L} will adjust.'] : ['Remember, {L} is a rookie. That’s scary for the rest of the league.', 'Rookie doing that? I didn’t do that until year three.', 'First-year guys are not supposed to look this comfortable. {L} does.', 'The rookie wall? {L} hasn’t found it yet.', 'I covered rookies for a living. This one is different.', '{L} plays like he has been in the league five years.']), 1.3);
    if (c.roleUp) P(radio(c), F2(['Phones are lit up tonight: {L} is a starter now. Was it time?', 'Big news on the show tonight: the {T} handed {L} the job.']), 1.2);
    // somebody from across the field
    if (c.won && t !== 'bad') P(oppPlayer(c), F2(['Good battle today {L}. See you next time.', 'You got that one. Respect, {L}.', 'Tough to cover. Gotta be better.', 'Film doesn’t lie. {L} won today. Rematch is circled.', 'Hat tip to {L}. I’ll be ready next time.', 'He made his plays. I have to make mine.', 'GG. Back to work.']), 1.1);
    else if (lost && t !== 'great') P(oppPlayer(c), F2(['Too easy. 🤷', 'Told y’all all week. We had {L} figured out.', 'Locked in. That’s all.', 'Studied him all week. It showed.', 'W. On to the next one.', 'Defense wins. Always has.']), 1.1);
    /* what you chose this week (the hub's event) shows up in the feed */
    const evp = {
      film: () => P(partnerBy(c) || teammate(c, c.pos === 'QB' ? 'WR' : 'QB'), F2(['Film room with {L} until midnight. That’s why.', 'Stayed late with {L} all week. You saw it Sunday.']), 1.3),
      hospital: () => P(teamAcct(c), F2(['Thank you, {L}, for spending the afternoon with our young fans. ❤️', '{L} visited the children’s hospital this week. The smiles say it all.']), 1.5),
      radio: () => P(radio(c), F2(['{L} joined the morning show this week. Full interview on our app.', 'Great conversation with {L} this week. He’s locked in.']), 1),
      party: () => P(fan(c.team), F2(c.won ? ['Saw {L} out Saturday night and he STILL balled out Sunday. Different breed.'] : ['Saw {L} out Saturday night... just saying 👀', 'Maybe less partying, more film? Asking for a friend.']), 1.1),
      shoot: () => P({ who: 'Sideline Lens', at: 'sidelinelens', bio: 'Sports photography', kind: 'press', col: '#475569', ver: true }, F2(['New shoot with {L} just dropped. 🔥', 'Behind the scenes with {L} this week. Cover material.']), 1.2),
      mentor: () => P({ who: `${any(FIRST)} ${any(PG.NAMES)}`, at: `rookie_${TEAMS[c.team].ab.toLowerCase()}${80 + Math.floor(Math.random() * 10)}`, bio: `${TEAMS[c.team].name} rookie`, kind: 'mate', col: TEAMS[c.team].c1, ver: true }, F2(['Big bro {L} been teaching me the playbook all week. Grateful.', 'Learned more from {L} this week than in all of camp.']), 1.1),
      clip: () => c.rival && P(rivalBy(c, x), F2(['He saw the clip. Guess he didn’t like it. 🤷', 'Touchy, touchy.']), 1.8),
      autographs: () => P(fan(c.team), F2(['{L} signed my jersey after practice!! Best day ever.', 'Waited two hours. {L} signed for EVERYBODY. Class act.']), 1.2),
      leak: () => P(reporter(), F2(['Sources: several teams are monitoring {N}’s contract situation.', 'League sources say {N}’s market could be bigger than expected.']), 1.6),
      meeting: () => P(teammate(c, 'C'), F2(['{L} said what needed to be said. We’re good.', 'Players-only meeting this week. {L} stepped up. That’s a captain.']), 1.3),
    };
    if (c.evt && evp[c.evt]) evp[c.evt]();
    // the local radio and a former player, every week
    P(radio(c), F2(t === 'great' || t === 'good' ? ['Calls on the show tonight: is {L} the best {pos} in {C} in years?', 'Open lines tonight. Everybody wants to talk about {L}.', 'Caller of the night says {L} is a top-five {pos} already. Agree?', 'The whole first hour tomorrow is about {L}. Get your takes ready.', 'Our phone lines melted. Everybody saw what {L} did.', 'Hot take hour: is {L} underpaid?'] : ['Lines are open: what’s wrong with {L}? Call in.', 'Tough night for {L}. We’ll take your calls.', 'Panic meter tonight: where are you on {L}? Call in.', 'Is it {L} or the scheme? We’re debating it all night.', 'Long night of calls ahead. Be nice. Or don’t.']), 0.8);
    P(legend(), F2(t === 'great' ? ['I’ve seen a lot of football. {L} today was the real thing.', '{L} plays with a calm you can’t coach.', 'That’s a guy who sees the game a beat before everybody else.', 'We used to talk about players like {L} in meeting rooms. With worry.', 'The little things are where {L} wins. The big things follow.', 'Some guys play fast. {L} plays early. There is a difference.'] : t === 'bad' ? ['Every great player has days like {L} had. It’s the next one that tells you who he is.', 'I had games like that. You burn the tape and you come back angry.', 'Not panicking on {L}. One week is one week.', 'The fix for {L} is simple: trust your feet, trust your eyes.'] : ['{L} is close. A couple of habits away from being a problem.', 'Solid. I’d like to see {L} take one more chance a game.', '{L} is doing the job. The next step is taking over.', 'Steady weeks build careers. {L} is stacking them.', 'Quiet week for {L}, but he never hurt his team. That matters.']), 1.2);
    // a fan or two answers the stat accounts
    for (const p of out) if (p && p.kind === 'stat' && Math.random() < 0.7) {
      p.replies = [];
      keep(p.replies, post(fan(c.team), D(t === 'bad' ? ['Numbers don’t lie. Rough one.', 'Delete this.', 'We don’t talk about this week.', 'Next week will look better. Trust.'] : ['Respect the numbers.', 'Screenshotting this for the haters.', 'Now do his season totals 👀', 'Print it. Frame it.', 'Those numbers are going in the group chat.', 'Underrated, still.']), c, 0.2));
      if (Math.random() < 0.5) keep(p.replies, post(fan(c.opp), D(['Stats in a {O} game don’t count.', 'Padding stats.', 'Ok and?', 'Garbage time numbers.', 'Do it against a real defense.', 'We’ll see in the rematch.']), c, 0.2));
      p.rep = Math.max(p.rep, p.replies.length);
    }
    return out;
  }

  /* ---------- the title ----------
     A championship won: the league, the team, the fans, the man who was named the game's MVP, your rival, an old
     player. These lead the feed, under the final. */
  function titlePosts(c, x) {
    const out = [], F = s => fill(s, x), add = (by, s, k, card) => {
      if (!by) return;  // that kind of account has already posted this week
      const p = post(by, F(s), c, k);
      if (card) p.card = card;
      out.push(p);
    };
    const league = { who: 'The League', at: 'theleague', bio: 'Official account', kind: 'press', col: '#334155', ver: true };
    add(league, any(['The {C} {T} are league champions.', 'Your league champions: the {C} {T}.']), 4);
    add(teamAcct(c), any(['CHAMPIONS. 🏆', 'Champions. Every one of you. 🏆', 'We did it, {C}. 🏆']), 4.5, c.num != null && c.fmvp && c.fmvp.me ? { t: 'pog', pic: [c.team, c.num, c.away ? 0 : 1, 'me'], cells: statCells(c).slice(0, 3) } : null);
    if (c.fmvp) add(league, c.fmvp.me ? `${x.N} is the Championship Game MVP. ${c.fmvp.line ? c.fmvp.line + '.' : ''}` : `#${c.fmvp.num} ${c.fmvp.name} is the Championship Game MVP. ${c.fmvp.line ? c.fmvp.line + '.' : ''}`, 3);
    for (const s of ['WE ARE THE CHAMPIONS OF THE WHOLE LEAGUE 🏆🏆🏆', 'I have waited my whole life for this. I’m crying in a parking lot.', 'Parade route when? I’ll be there at 5am.', '{L} brought a title to {C}. Build the statue.', 'Champions. Say it again. CHAMPIONS.', 'Tell my boss I won’t be in Monday. Or Tuesday.'].sort(() => Math.random() - 0.5).slice(0, 3)) add(fan(c.team), s, 2.2);
    if (c.fmvp && c.fmvp.me) add(analyst(), any(['The biggest game of the year, and {L} owned it. That’s a legacy game.', 'Championship Game MVP. Whatever {L} does from here, this one is on the résumé forever.']), 2.4);
    if (c.rival) add(rivalBy(c, x), any(['Congrats on the ring. Enjoy it. I’m coming for the next one.', 'Respect. You earned that one.']), 2.6);
    add(legend(), any([`Rings are forever. ${x.L} has ${c.rings > 1 ? c.rings : 'one'} now.`, 'You never forget your first one. Congratulations, {C}.']), 2);
    add(fan(c.opp), any(['Congrats {C}. Earned it.', 'Hurts. Good season though.']), 1);
    return out;
  }

  /* ---------- the reaction to a game ---------- */
  function reaction(c) {
    dealt = new Set();
    const x = words(c), { b } = buzzOf(c), t = tier(c), tie = c.us === c.them, lost = !c.won && !tie, wasted = lost && t === 'great', goodLoss = lost && t === 'good', badWin = c.won && t === 'bad', out = [];
    const F = s => fill(s, x), D = arr => {
      const s = deal(arr);
      return s == null ? null : F(s);
    };
    const sh = shapeOf(c), big = t === 'great' || t === 'good' ? bigDay(c) : [];
    const myLines = (wasted ? FAN.wasted : goodLoss ? FAN.goodLoss : badWin ? FAN.badWin : FAN[t]).concat(SHAPE[sh] || [], big);
    const theirs = OPP[c.won || tie ? 'beaten' : 'won'][t].concat((SHAPE[flip[sh]] || []).map(l => l.replace('{SC}', `${c.them}–${c.us}`)));
    const mateLines = tie ? ['Not the result we wanted. Back to work.', 'We’ll learn from this one. Locked in.'] : wasted ? MATE.wasted : goodLoss ? MATE.goodLoss : badWin ? MATE.meh : MATE[lost ? 'bad' : t];
    const analystLines = wasted ? ANALYST.wasted : goodLoss ? ANALYST.goodLoss : ANALYST[t];
    const myFan = k => post(fan(c.team), D(myLines), c, k), theirFan = k => post(fan(c.opp), D(theirs), c, k);
    // the reporter's final always leads, the score drawn as a card, with the thread under it
    const fin = post(reporter(), c.away ? `Final from ${x.OC}.` : `Final in ${x.C}.`, c, 2.2);
    fin.card = { t: 'final', a: [c.team, c.us], b: [c.opp, c.them], tag: c.title ? 'Final · championship' : c.playoff ? 'Final · playoffs' : 'Final' };
    fin.replies = [];
    [myFan(0.4), theirFan(0.3), post(neutral(), D(lost && t !== 'bad' ? ['Tough loss. On to next week.', 'Shame to waste a line like that.', 'Long trip home for the {T}.', 'Hard way to lose.', 'They had chances.', 'The {T} will look at this one for a while.'] : THREAD[t]), c, 0.2)].forEach(p => keep(fin.replies, p));
    for (let i = 0; i < Math.floor(b / 2.5); i++) keep(fin.replies, Math.random() < 0.65 ? myFan(0.3) : theirFan(0.3));  // the bigger the day, the longer the thread
    fin.rep = Math.max(fin.rep, fin.replies.length);
    out.push(fin);
    // the team's own account names its player of the game, with his picture
    if (c.star && c.num != null && !c.champ) {  // (on a title day the team's post is the championship one)
      const pg = post(teamAcct(c), fill(any(['What a day.', '{L} did that. 🔥', 'Takeover.', 'Ours.']), x), c, 2);
      pg.card = { t: 'pog', pic: [c.team, c.num, c.away ? 0 : 1, 'me'], cells: statCells(c).slice(0, 3) };
      out.push(pg);
    }
    if (c.champ) {
      out.push({ kind: 'trend', text: `#${x.T.replace(/\s/g, '')}Champions`, sub: `Trending everywhere · ${short(Math.round(c.fol * 3 + 50000))} posts` });
      titlePosts(c, x).forEach(p => out.push(p));
    } else if (c.trending) out.push({ kind: 'trend', text: F(any(['#{LUH}SZN', '#{T}Rising', '#{LH}Effect', '#{AB}vs{OAB}'])), sub: `Trending in football · ${short(Math.round(c.fol * (0.6 + b / 6)))} posts` });
    // how many voices: a quiet day draws a handful, a great one floods the mentions
    const n = Math.round(4 + b * 1.4), pool = [];
    for (let i = 0; i < n; i++) {
      const r = Math.random();
      if (r < 0.42) keep(pool, myFan(1));
      else if (r < 0.64) keep(pool, theirFan(0.7));
      else if (r < 0.78) keep(pool, post(neutral(), D(NEUTRAL_LINES[t]), c, 0.8));
      else if (r < 0.9) keep(pool, post(analyst(), D(analystLines), c, 1.6));
      else keep(pool, post(teammate(c, c.pos === 'QB' ? 'WR' : 'QB'), D(mateLines), c, 1.3));
    }
    // a teammate always speaks up after a great game or a bad one
    if (t === 'great' || t === 'bad' || goodLoss) keep(pool, post(teammate(c, any(['LT', 'C', c.pos === 'QB' ? 'WR' : 'QB'])), D(mateLines), c, 1.4));
    // the coach, through a reporter: what he said about you at his own press conference
    if (c.coachLine) pool.push(post(reporter(), `${x.coach} on ${x.L}: “${c.coachLine}”`, c, 1.5));
    // your rival
    if (c.rival && c.rivalGame && !tie) pool.push(post(rivalBy(c, x), c.won ? any(['Respect. See you in the rematch.', 'Enjoy it. It won’t happen twice.', 'Y’all can have this one.']) : any(['Told you. 🤫', 'Same result every time.', 'He knows. Everybody knows now.']), c, 2));
    // a callout from last week, settled
    if (c.callRes) {
      const q = c.callRes.quote;
      if (c.callRes.backed) {
        pool.push(post(neutral(), F(`He said ‘${q}’ and then went out and did it. RECEIPTS 🧾🔥`), c, 3));
        pool.push(post(analyst(), F('Talking before the game is easy. {L} backed every word of it. That’s how you earn a locker room.'), c, 1.8));
        pool.push(post(fan(c.team), F('{L} SAID IT. {L} DID IT. 🗣️🗣️'), c, 1.6));
      } else {
        pool.push(post(fan(c.opp), F(`Remember when {L} said ‘${q}’? 😂😂😂 We remember.`), c, 3));
        pool.push(post(fan(c.opp), F('Bulletin board material, thank you {L}. Framing it.'), c, 1.5));
        pool.push(post(neutral(), F('Moral of the story: don’t write checks your team can’t cash, {L}.'), c, 1.2));
      }
    }
    extras(c, x, D, t, lost).forEach(p => pool.push(p));
    const rc = receipts(c, t, lost);
    if (rc) out.push(rc);  // up front: a week's feed keeps only its loudest posts, and the receipts are the story
    pool.sort(() => Math.random() - 0.5);
    // the most liked fan post goes viral on a big day
    if (b >= 7 && pool.length) {
      const top = pool.filter(p => p.kind === 'fan')[0];
      if (top) {
        const v = 4 + b * 2.5;
        top.likes = Math.round(top.likes * v);
        top.rt = Math.round(top.rt * v);
        top.rep = Math.round(top.rep * v * 0.8);
        top.hot = true;
      }
    }
    const md = t === 'great' || t === 'good' ? 'g' : t === 'bad' ? 'b' : 'm';  // how the comments under each post lean (thread)
    return out.concat(pool).map(p => (p.kind === 'trend' ? p : Object.assign(p, { md })));
  }

  /* ---------- the press conference ----------
     Three questions: how you played (or, if you called someone out last week, whether you backed it up), the team or
     your rival or your role, and the next opponent. Every answer has a tone and its effect: trust is the coach's,
     hype is yours (0 to 100, it grows your following), call marks a callout of the next opponent. */
  const A = (t, tone, trust, hype, call) => ({ t, tone, trust, hype, call: call || null });
  const TONE = { humble: 'Humble', team: 'Team first', confident: 'Confident', trash: 'Trash talk', guarantee: 'Guarantee', own: 'Owning it', blame: 'Pointing fingers', deflect: 'Deflect', respect: 'Respect' };

  function press(c) {
    const x = words(c), F = s => fill(s, x), t = tier(c), lost = !c.won && c.us !== c.them, qs = [];
    x.role = c.role1 === 'Starter' ? 'the starter' : c.role1 === 'Rotation' ? 'the rotation' : 'the bench';
    const ask = (q, answers, about, topic) => {
      // about: the team the question is about; topic: how the post that quotes you introduces it ("on his game")
      const [f, l, o] = REPORTERS[(qs.length * 2 + c.week) % REPORTERS.length];
      qs.push({ by: `${f} ${l}`, outlet: o, q: F(q), about, topic: F(topic), answers: answers.map(a => ({ ...a, t: F(a.t) })) });
    };
    /* Every slot is drawn from the topics that fit this game (what you did, how it ended, where, what is next), each
       with several wordings and its own answers. Topics asked in the last few weeks (c.seen) are passed over while
       anything else fits, so the room does not ask the same three things every week. */
    const seen = c.seen || [], asked = [];
    const draw = pool => {
      const ok = pool.filter(Boolean), fresh = ok.filter(t => !seen.includes(t.id) && !asked.includes(t.id)), t = any(fresh.length ? fresh : ok);
      asked.push(t.id);
      ask(any(t.q), any(t.a), t.about, t.topic);
    };
    /* a past answer coming back (see recall) */
    const rc = recall(c), askRecall = () => {
      const e = rc.e;
      x.Q = e.q;
      x.W0 = e.wk;
      x.O0 = (TEAMS[e.opp] || TEAMS[c.opp]).name;
      x.SRC = SRC[e.src] || SRC.press;
      x.SW = c.streakW;
      ask(any(rc.q), any(rc.a), rc.about, rc.topic);
      for (const g of rc.all) {
        g.u = c.week;
        if (rc.all.length > 1) g.grp = 1;  // asked about as a pattern (all the talk, the no comments)
      }
      rc.done = true;
    };
    const m = c.m, WR = c.pos === 'WR', margin = c.us - c.them, close = Math.abs(margin) <= 3 && margin !== 0, rout = Math.abs(margin) >= 17;
    const pct = m.att ? m.comp / m.att : 0, ret = (m.kry || 0) + (m.pry || 0);
    // 1. you: the callout if there was one, else something about your own day
    if (c.callRes) {
      x.Q = c.callRes.quote;
      if (c.callRes.backed) ask('Last week you said ‘{Q}’ and then you went out and did it. Was that the plan all along?', [
        A('I don’t say things I can’t back up.', 'confident', 0, 6),
        A('That was just talk. The guys did the work today.', 'humble', 1, 2),
        A('Somebody had to tell them. Now they know.', 'trash', -1, 8)], c.opp, 'on backing up last week’s words');
      else ask('Last week you said ‘{Q}’ Do you regret it?', [
        A('Yeah. I wrote a check we didn’t cash, and that’s on me.', 'own', 2, -2),
        A('No regrets. I’d say it again tomorrow.', 'confident', -2, 3),
        A('I’m not talking about last week.', 'deflect', -1, -3)], c.opp, c.callRes.kind === 'guarantee' ? 'on last week’s guarantee' : 'on last week’s callout');
    } else draw([
      t === 'great' && { id: 'great', about: c.opp, topic: 'on his big day', q: ['{S} today. What was clicking for you out there?', 'That might be your best game as a pro. Did it feel different out there?', 'You made that look easy today. Was it?'], a: [[
        A('Credit to {help}. I just made the plays that came to me.', 'team', 2, 1),
        A('Coach had a great plan this week and we executed it.', 'team', 2, 1),
        A('Honestly? I expect this. This is who I am.', 'confident', 0, 5),
        A('They couldn’t guard me. Simple as that.', 'trash', -1, 7)], [
        A('It slowed down for me today. That comes from the work in practice.', 'humble', 2, 1),
        A('Easy? No. The guys around me made it look that way.', 'team', 2, 1),
        A('When I’m right, there’s nobody in this league who can stop it.', 'confident', -1, 6),
        A('Nothing’s easy. Ask me again when we’ve won something.', 'deflect', 1, 0)]] },
      c.star && { id: 'potg', about: c.opp, topic: 'on being player of the game', q: ['Player of the game. Where does this one rank for you?', 'They gave you the game ball in there. Who gets a piece of it?'], a: [[
        A('It goes to the line. Nothing happens without them.', 'team', 2, 1),
        A('It ranks behind the next one. That’s how I think.', 'humble', 1, 2),
        A('Put it with the others. There will be a lot more.', 'confident', 0, 6)]] },
      t === 'bad' && { id: 'bad', about: c.opp, topic: 'on his rough day', q: [c.weak ? `Tough day: ${c.weak}. What happened out there?` : 'Tough day for you. What happened out there?', 'That wasn’t the player we’ve been watching. What was off?', 'Do you throw this one away, or do you study it?'], a: [[
        A('That’s on me. I’ll fix it in practice this week.', 'own', 2, 0),
        A('One bad day. I’ll be fine.', 'confident', 0, 1),
        A('Some of those weren’t on me. Watch the tape.', 'blame', -3, -1),
        A('We’ll look at the film.', 'deflect', 0, -1)], [
        A('You study it. Every snap. Then you never play like that again.', 'own', 2, 1),
        A('I let the guys down today. They deserve better from me.', 'own', 3, -1),
        A('Everybody has one of these. Mine’s out of the way now.', 'confident', 0, 2),
        A('Next question.', 'deflect', -1, -2)]] },
      (t === 'good' || t === 'meh') && { id: 'grade', about: c.opp, topic: 'on his game', q: ['How would you grade your own game today?', 'Solid day, not a loud one. Are you satisfied with it?', 'What’s the one play you want back from today?'], a: [[
        A('Not good enough. I left plays out there.', 'own', 2, 0),
        A('A B. Good, not great. More coming.', 'humble', 1, 1),
        A(t === 'good' ? 'I thought I played great, to be honest.' : 'I played fine. People expect too much.', 'confident', t === 'good' ? 0 : -1, 2),
        A('Ask me at the end of the season.', 'deflect', 0, 0)], [
        A('Satisfied is a dangerous word. There’s a lot to clean up.', 'own', 2, 0),
        A('I did my job. That’s what the team needs from me every week.', 'team', 1, 1),
        A('There’s a couple I want back. I know exactly which ones.', 'humble', 1, 1),
        A('I’m the last guy you need to worry about.', 'confident', -1, 3)]] },
      WR && m.rectd >= 2 && { id: 'wr2td', about: c.opp, topic: 'on his touchdowns', q: [`${m.rectd} touchdowns today. Is the end zone starting to feel like home?`, 'They kept leaving you one on one near the goal line. Were you surprised?'], a: [[
        A('{help} put it where only I could get it. I just held on.', 'team', 2, 1),
        A('Leave me one on one down there and that’s what happens.', 'confident', 0, 6),
        A('I hope they keep doing it. All season.', 'trash', -1, 7)]] },
      WR && m.tgt >= 4 && m.rec / m.tgt < 0.5 && { id: 'drops', about: c.opp, topic: 'on the balls that got away', q: [`${m.rec} catches on ${m.tgt} targets. Were some of those yours to make?`, 'A few got away from you today. Hands, or timing?'], a: [[
        A('Mine. Every one of them. I’ll be on the machine tomorrow.', 'own', 3, 0),
        A('We were a half step off. We’ll fix the timing this week.', 'team', 1, 0),
        A('Go look where those balls were thrown.', 'blame', -3, 0),
        A('It happens. I’m not losing sleep over it.', 'confident', -1, 1)]] },
      WR && ret >= 80 && { id: 'returns', about: c.opp, topic: 'on his returns', q: [`${ret} return yards on top of your day at receiver. Do you want that job for good?`, 'You looked dangerous back there on returns. How much do you like doing it?'], a: [[
        A('I’ll do whatever puts us in better field position.', 'team', 2, 1),
        A('Give me the ball any way you can. Good things happen.', 'confident', 0, 5),
        A('The blocking was there. I just ran where they sent me.', 'humble', 1, 1)]] },
      !WR && m.pint >= 2 && { id: 'ints', about: c.opp, topic: 'on the interceptions', q: [`${m.pint} interceptions today. What did you see on those?`, 'You put the ball in danger more than usual. Forcing it?'], a: [[
        A('Bad decisions, both mine. I can’t give them the ball like that.', 'own', 3, 0),
        A('I was trying to make something happen. I have to live with it.', 'own', 1, 1),
        A('One of those was a route, not a throw. We’ll talk about it.', 'blame', -3, 0),
        A('I’m going to keep throwing it. That’s the job.', 'confident', -1, 2)]] },
      !WR && m.ptd >= 3 && { id: 'qb3td', about: c.opp, topic: 'on his touchdown passes', q: [`${m.ptd} touchdown passes. Was there anything they did that you didn’t have an answer for?`, 'Everything you threw near the goal line was a score. What did you see?'], a: [[
        A('The receivers won. I just got it to them on time.', 'team', 2, 1),
        A('We saw what we expected all week. Credit to the coaches.', 'team', 2, 1),
        A('No. And they knew it by the second quarter.', 'trash', -1, 7),
        A('That’s the standard for me now.', 'confident', 0, 5)]] },
      !WR && m.ryd >= 30 && { id: 'legs', about: c.opp, topic: 'on his running', q: [`${m.ryd} yards on the ground from the quarterback. Is that part of the plan now?`, 'You hurt them with your legs today. Does the coach wince when you take off?'], a: [[
        A('If it’s there I’ll take it. Then I’m getting down.', 'humble', 2, 1),
        A('He winces. Then he sees the first down marker.', 'confident', 0, 4),
        A('They can’t cover everybody and me too.', 'trash', -1, 6)]] },
      { id: 'play', about: c.opp, topic: 'on his biggest play', q: ['Walk us through your biggest play today.', 'Which play are you watching first on the film tonight?', 'Was there one moment today where you felt it turn your way?'], a: [[
        A('Honestly, one that won’t make the highlights. A check at the line. That’s the job.', 'team', 2, 1),
        A('The big one. I saw it before the snap and knew it was over.', 'confident', 0, 5),
        A('I’ll watch the bad ones first. That’s where you get better.', 'own', 2, 0),
        A('You saw it. I don’t need to explain it.', 'deflect', 0, 1)]] },
      { id: 'scheme', about: c.opp, topic: 'on how the {O} played him', q: ['How did the {O} try to take you away today?', 'Did they show you anything you hadn’t seen on tape?', 'What was their plan for you, and did it work?'], a: [[
        A('Lots of disguise. Credit to their coordinator, he had a plan.', 'respect', 2, 0),
        A('Nothing new. We had an answer for all of it.', 'confident', 0, 4),
        A('Whatever they did for me opened it up for everybody else.', 'team', 2, 1),
        A('I’m not giving away our secrets up here.', 'deflect', 0, 0)]] },
      { id: 'body', about: c.team, topic: 'on how he feels', q: ['How’s the body after that one?', 'You took some shots today. Anything we should know about?'], a: [[
        A('Sore. Good sore. Ice bath and film.', 'humble', 1, 1),
        A('I feel great. I could play again tomorrow.', 'confident', 0, 3),
        A('Ask the trainers. I’m not a doctor.', 'deflect', 0, 0)]] },
      { id: 'prep', about: c.opp, topic: 'on his week of work', q: ['What did you see on film this week that showed up today?', 'How much of today came from the practice week?'], a: [[
        A('All of it. Wednesday and Thursday won us that game.', 'team', 2, 1),
        A('I saw a weakness on Tuesday and I went after it all day.', 'confident', 0, 4),
        A('Less than I’d like. I have to prepare better.', 'own', 2, 0)]] },
      WR && m.tgt <= 4 && { id: 'quiet', about: c.team, topic: 'on not getting the ball', q: [`Only ${m.tgt} targets today. Do you need the ball more?`, 'You were quiet today. Is that frustrating?'], a: [[
        A('We do what the defense gives us. If I’m blocking, I’m blocking.', 'team', 3, 0),
        A('Get me the ball and we score. Simple as that.', 'blame', -2, 5),
        A('I have to get open more. That’s on me.', 'own', 2, 0)]] },
      !WR && m.att >= 8 && { id: 'reads', about: c.opp, topic: 'on his reads', q: ['Where was your first read going most of today?', 'How fast were you getting through your progressions out there?'], a: [[
        A('The protection gave me time to get to my second and third reads. Credit up front.', 'team', 2, 1),
        A('I knew where it was going before the snap most of the day.', 'confident', 0, 4),
        A('Too slow at times. I held it when I should have let it go.', 'own', 2, 0)]] },
      !WR && m.att >= 8 && pct >= 0.8 && { id: 'sharp', about: c.opp, topic: 'on his accuracy', q: [`${m.comp} of ${m.att}. Did the ball ever hit the ground when you didn’t want it to?`, 'You barely missed all day. What was the difference this week?'], a: [[
        A('Guys were open. That makes my job simple.', 'team', 2, 1),
        A('I trusted my feet. When my feet are right, it goes where I want.', 'humble', 1, 2),
        A('That’s what I do. This wasn’t a surprise to me.', 'confident', 0, 5)]] },
    ]);
    // 2. the title, when it was won; else the rival or your role when either is the story, else something about the game itself
    if (c.champ) ask(any(['You’re a champion. What goes through your head right now?', 'What does this title mean to {C}?', 'Champions. When did you know this team could do it?']), [
      A('This is for the city and for everybody in that locker room. I just played my part.', 'team', 2, 2),
      A('I’ve been dreaming about this since I was a kid. I don’t have words.', 'humble', 1, 3),
      A('I told everybody. Nobody believed us. Now they have to.', 'confident', 0, 7),
      A('One ring. I want more of them.', 'confident', 0, 5)], c.team, 'on winning the title');
    else if (c.rivalGame && c.rival) ask(c.won ? any(['{R} had a lot to say before this one. Anything for him now?', 'You and {R} met at midfield afterward. What was said?']) : any(['{R} got the better of you today. Your thoughts on him?', '{R} is going to enjoy this one. How long does it stay with you?']), c.won ? [
      A('Tell him I said good game. He’ll need the practice.', 'trash', -1, 8),
      A('He’s a great player. Today was just our day.', 'respect', 1, 1),
      A('The scoreboard says everything I need to say.', 'confident', 0, 5)] : [
        A('Credit to him. He made the plays today.', 'respect', 1, 1),
        A('That fuels me. I’ll see him again.', 'own', 1, 2),
        A('He got lucky. Everybody watching knows it.', 'trash', -2, 4)], c.opp, 'on {R}');
    else if (c.role1 !== c.role0 && c.roleUp) ask(any(['Coach made you {role} today. What does that mean to you?', 'You’re {role} now. Did he tell you himself?']), [
      A('I just want to keep earning it every single week.', 'humble', 2, 1),
      A('It means I owe these guys even more now.', 'team', 1, 1),
      A('About time, honestly.', 'confident', -2, 5)], c.team, 'on his new role');
    else if (c.role1 !== c.role0) ask(any(['You’re moving down to {role}. Is that fair?', 'The coach has you in {role} now. How did you take it?']), [
      A('Coach makes the calls. I’ll earn it back.', 'own', 3, 0),
      A('I disagree, and I’ll show him why on the field.', 'confident', -2, 3),
      A('No comment on that.', 'deflect', -1, -1)], c.team, 'on being moved to {role}');
    else if (rc && Math.random() < 0.7) askRecall();
    else draw([
      { id: 'turn', about: c.team, topic: 'on the turning point', q: ['What was the turning point today?', 'Where did this game swing?'], a: c.won ? [[
        A('The defense got a stop when we needed one. That changed everything.', 'team', 2, 1),
        A('When I got going. You could see their sideline drop.', 'confident', 0, 5),
        A('Hard to pick one. It was a lot of small things.', 'humble', 1, 0)]] : [[
        A('A couple of plays I want back. They were mine.', 'own', 2, 0),
        A('The penalties. We can’t keep doing that.', 'blame', -2, 1),
        A('I’ll tell you after I see the film.', 'deflect', 0, 0)]] },
      { id: 'half', about: c.team, topic: 'on halftime', q: ['What was said at halftime?', 'What did you change at the break?'], a: [[
        A('Coach kept it simple. Do our jobs. We did.', 'team', 2, 1),
        A('I said a few things. The guys heard me.', 'confident', 0, 3),
        A('That stays in the locker room.', 'deflect', 1, 0)]] },
      { id: 'defense', about: c.team, topic: 'on the defense', q: c.them <= 14 ? ['The defense held the {O} to {them}. How much credit do they get?'] : ['The {O} put up {them} today. Is the defense a concern?'], a: c.them <= 14 ? [[
        A('All of it. They made my job easy.', 'team', 2, 1),
        A('They’re the best unit in the league. I’ll say it.', 'confident', 1, 4),
        A('They’ve carried us more than people know.', 'humble', 2, 1)]] : [[
        A('No. We all have to be better, offense too.', 'team', 2, 0),
        A('We have to score more. I’ll take that.', 'own', 2, 0),
        A('Ask the defense.', 'blame', -3, 2)]] },
      c.wx && c.wx !== 'clear' && { id: 'wx', about: c.team, topic: 'on the weather', q: ['How much did the weather change things today?', 'Hard day to play football out there. How did you handle it?'], a: [[
        A('Same for both teams. We handled it better.', 'team', 1, 1),
        A('I grew up in this. I love it.', 'confident', 0, 4),
        A('Wet ball, cold hands. It was ugly. We got through it.', 'humble', 1, 1)]] },
      c.ot && { id: 'ot', about: c.team, topic: 'on overtime', q: ['Overtime. What goes through your head when the coin goes up?', 'How do you stay calm in overtime?'], a: [[
        A('Nothing. Next play. That’s all overtime is.', 'humble', 1, 1),
        A('I want the ball. Every time.', 'confident', 0, 5),
        A('You trust the guys next to you.', 'team', 2, 1)]] },
      !c.away && { id: 'home', about: c.team, topic: 'on the home crowd', q: ['The building was loud today. How much does that help?', 'What does playing in front of this crowd mean to you?'], a: [[
        A('It’s a whole extra player. Thank you, {C}.', 'team', 2, 2),
        A('They came to see a show. We gave them one.', 'confident', 0, 4),
        A('I don’t hear much out there, honestly. I’m locked in.', 'humble', 1, 0)]] },
      lost && { id: 'loss', about: c.team, topic: 'on the locker room', q: ['A loss to the {O}. Is there any concern in that locker room?', 'What was said in there after this one?', 'Where did this game get away from you?'], a: [[
        A('None. This group sticks together. We’ll be fine.', 'team', 1, 1),
        A('We have to stop making excuses, starting with me.', 'own', 2, 1),
        A('Some guys need to take a long look in the mirror.', 'blame', -3, 4)], [
        A('Not much. Nobody needed to say it. We all know.', 'own', 1, 1),
        A('We beat ourselves. That’s fixable.', 'team', 2, 0),
        A('I’ll keep what was said in there in there.', 'deflect', 1, -1),
        A('The better team didn’t win today. I believe that.', 'confident', -1, 4)]] },
      lost && c.streakL >= 2 && { id: 'skid', about: c.team, topic: 'on the losing streak', q: [`That’s ${c.streakL} in a row. How do you stop it?`, `${c.streakL} straight losses. Is the season slipping?`], a: [[
        A('One day at a time. It starts with how we practice Wednesday.', 'team', 2, 0),
        A('It stops with me. I’ll make sure of it.', 'own', 2, 2),
        A('Nobody in there is panicking. You shouldn’t either.', 'confident', 0, 2),
        A('Ask the people who make the decisions.', 'blame', -4, 2)]] },
      lost && close && { id: 'closeL', about: c.team, topic: 'on the close loss', q: [`${c.them}–${c.us}. One play away. Which one is it for you?`, 'That close, and nothing to show for it. Is that harder than a blowout?'], a: [[
        A('There’s one I’ll see when I close my eyes tonight. It was mine.', 'own', 2, 1),
        A('Harder. But a team this close is a team that’s coming.', 'team', 1, 2),
        A('We don’t do moral victories here.', 'confident', 0, 3)]] },
      lost && rout && { id: 'routL', about: c.team, topic: 'on the blowout', q: ['That got out of hand early. What do you say to the fans who stayed?', 'Was that an effort problem, or a talent problem?'], a: [[
        A('I say sorry. They deserved a lot better than that.', 'own', 2, 0),
        A('Neither. It was one bad day and we’ll answer for it.', 'team', 1, 0),
        A('I’ll let you decide that. I know how I played.', 'blame', -3, 2)]] },
      c.won && { id: 'win', about: c.team, topic: 'on the win over the {O}', q: ['The {T} get it done against the {O}. What does this win say about this team?', 'What did you like most about how you won today?', 'Is this the best this team has played?'], a: [[
        A('This locker room believes. You can feel it.', 'team', 1, 2),
        A('We’re the best team in this league. Write it down.', 'confident', 0, 6),
        A('It’s one game. Back to work Monday.', 'humble', 2, 0)], [
        A('We played for each other. That’s what I liked.', 'team', 2, 1),
        A('Not yet. We haven’t played our best. That should scare people.', 'confident', 0, 5),
        A('Ask me after we’ve watched the film. There’s plenty to fix.', 'humble', 2, 0)]] },
      c.won && c.streakW >= 3 && { id: 'streak', about: c.team, topic: 'on the winning streak', q: [`${c.streakW} wins in a row now. Are you thinking about how far this goes?`, `That’s ${c.streakW} straight. What changed?`], a: [[
        A('Nothing changed. We just stopped beating ourselves.', 'team', 2, 1),
        A('I’m thinking about next week. That’s how you get to ' + (c.streakW + 1) + '.', 'humble', 2, 0),
        A('It goes as far as we want it to. Nobody’s stopping this.', 'confident', 0, 6)]] },
      c.won && close && { id: 'closeW', about: c.team, topic: 'on winning a close one', q: [`${c.us}–${c.them}. What was the huddle like at the end?`, 'You won it late. Were you ever worried?'], a: [[
        A('Calm. Nobody blinked. That tells you about this group.', 'team', 2, 1),
        A('Worried? I wanted the ball in my hands.', 'confident', 0, 5),
        A('A little. I’d be lying if I said no.', 'humble', 1, 1)]] },
      c.won && rout && { id: 'routW', about: c.opp, topic: 'on the blowout win', q: ['That was over by halftime. Did you take your foot off?', 'What do you say to the {O} after a day like that?'], a: [[
        A('You never take your foot off. You respect them by playing hard.', 'respect', 2, 0),
        A('Nothing. I’ve been on the other side of one of those.', 'humble', 2, 1),
        A('I’d tell them to get used to it.', 'trash', -2, 7)]] },
      c.won && c.away && { id: 'road', about: c.opp, topic: 'on winning on the road', q: ['That’s a hard place to play. How did you handle the noise?', 'You quieted a full building today. Do you enjoy that?'], a: [[
        A('Silent count, good eyes. The line was great with it.', 'team', 2, 1),
        A('It’s the best sound in football. Sixty thousand people going home early.', 'confident', 0, 6),
        A('It’s loud for both teams. We just handled it better.', 'humble', 1, 0)]] },
      c.prime && { id: 'prime', about: c.team, topic: 'on playing in primetime', q: ['The whole league was watching tonight. Does that change anything for you?', 'Under the lights, national audience. Do you play differently?'], a: c.won ? [[
        A('Same field, same ball. I like that they saw this team.', 'team', 2, 1),
        A('I love it. Big stage, big players.', 'confident', 0, 6),
        A('I didn’t notice until you said it.', 'humble', 1, 0)]] : [[
        A('It stings more. Everybody saw it.', 'own', 2, 0),
        A('No. A loss is a loss at noon or at night.', 'team', 1, 0),
        A('We’ll be back on this stage. Remember I said it.', 'confident', 0, 4)]] },
      c.playoff && { id: 'playoff', about: c.team, topic: 'on the playoffs', q: c.won ? ['You’re still alive. What does this time of year feel like?', 'Win or go home, and you won. How much is left in the tank?'] : ['That’s the season. Where did it get away?'], a: c.won ? [[
        A('It feels like football. This is why you do all of it.', 'team', 2, 2),
        A('Plenty. I’ve been waiting all year for these games.', 'confident', 0, 5),
        A('One more. That’s all I’m counting.', 'humble', 2, 0)]] : [[
        A('It hurts. It should. I’ll carry it into the offseason.', 'own', 2, 1),
        A('We’ll be back here. I promise this city that.', 'confident', 0, 5),
        A('I’m not ready to talk about that yet.', 'deflect', 0, -1)]] },
      c.inj && { id: 'hurt', about: c.team, topic: 'on playing hurt', q: [`You were questionable with ${c.inj.what} and played anyway. How did it feel?`, `Did ${c.inj.what} slow you down today?`], a: [[
        A('It was fine. Everybody’s playing through something by now.', 'humble', 2, 1),
        A('The trainers got me ready. They don’t get enough credit.', 'team', 2, 0),
        A('You saw the game. Did I look hurt?', 'confident', 0, 4)]] },
      c.us === c.them && { id: 'tie', about: c.team, topic: 'on the tie', q: ['A tie with the {O}. How does that sit with you?'], a: [[
        A('Like a loss. We had chances to finish it.', 'own', 2, 0),
        A('We didn’t lose. I’ll take that into next week.', 'team', 1, 0),
        A('Somebody should have won that game, and it should have been us.', 'confident', 0, 3)]] },
    ]);
    // 3. the next opponent (where the callouts live) more often than not, else a wider question; or the season, if it is over
    if (c.next == null) ask(any(['That’s the season. What’s your message to the fans?', 'It’s over until next year. What do you take with you?']), [
      A('Thank you. We’ll be back better, and that starts with me.', 'own', 2, 2),
      A('This is just the beginning of what I’m going to do here.', 'confident', 0, 6),
      A('Thank the guys in that locker room. They carried me.', 'team', 2, 1)], c.team, 'to the fans');
    else {
      const rivalNext = c.rival && c.rival.team === c.next;
      const next = { id: 'next', about: c.next, topic: rivalNext ? 'on {R}' : 'on the {NX}', q: rivalNext ? ['Next up is {R} and the {NX}. Any message for him?', 'It’s {R} week. Has he been in your head already?'] : ['Next up are the {NX}. Any message for them?', 'The {NX} are waiting. What do you know about them?', 'Short week, and then the {NX}. How do you see that one?'], a: [[
        A('Good team. We’ll prepare like it’s the championship.', 'respect', 2, 0),
        A(rivalNext ? 'Tell {RL} to bring a better plan this time. He’ll need it.' : `Tell their ${c.pos === 'QB' ? 'secondary' : 'corners'} to get some sleep this week. They’ll need it.`, 'trash', -1, 7, 'trash'),
        A('We’re winning that game. I guarantee it.', 'guarantee', -2, 9, 'guarantee'),
        A('One game at a time. That’s all I’ve got.', 'deflect', 1, -1)], [
        A('They’re well coached and they play hard. It’ll take our best.', 'respect', 2, 0),
        A(rivalNext ? '{RL} knows what’s coming. So does everybody else.' : 'I’ve seen their tape. I like what I see for us.', 'trash', -1, 6, 'trash'),
        A('Put it on the board: we win by two scores.', 'guarantee', -2, 9, 'guarantee'),
        A('I haven’t watched a snap of them yet. Ask me Wednesday.', 'deflect', 0, -1)]] };
      if (rivalNext || (!rc || rc.done) && Math.random() < 0.45) draw([next]);
      else if (rc && !rc.done && Math.random() < 0.6) askRecall();
      else draw([
        c.hype >= 40 && { id: 'online', about: c.team, topic: 'on social media', q: ['You’ve been all over social media this week. Do you read it?', 'People online have a lot to say about you. Does any of it get to you?'], a: [[
          A('I stay off it during the week. Mute everything.', 'humble', 2, 0),
          A('I read all of it. Good and bad. It fuels me.', 'confident', 0, 4),
          A('Some of them should try catching a ball in the rain.', 'trash', -1, 6),
          A('My mom reads it. She tells me what I need to know.', 'humble', 1, 2)]] },
        c.potw && { id: 'awards', about: c.team, topic: 'on awards', q: ['You’ve already been Player of the Week. Is an award what you’re chasing?', 'There’s talk about you and end-of-season awards. Do you hear it?'], a: [[
          A('The only award I want is the one the whole team gets.', 'team', 2, 1),
          A('I want all of them. I’m not going to pretend.', 'confident', 0, 6),
          A('That’s for the voters. I just play.', 'deflect', 1, 0)]] },
        { id: 'family', about: c.team, topic: 'on his family', q: ['Who was in the stands for you today?', 'Who do you call first after a game like this?'], a: [[
          A('My mom. Every week. She’s the first call.', 'humble', 1, 2),
          A('The guys from back home. They kept me going.', 'team', 1, 1),
          A('Nobody. I go straight to the film.', 'own', 1, 1)]] },
        { id: 'mentor', about: c.team, topic: 'on who taught him', q: ['Who taught you the most about this game?', 'Who was the coach that made you who you are?'], a: [[
          A('My high school coach. He’s watching. Thank you, coach.', 'humble', 2, 2),
          A('The veterans in this room. They teach me every day.', 'team', 2, 1),
          A('I taught myself, honestly. Hours on the field alone.', 'confident', 0, 4)]] },
        { id: 'routine', about: c.team, topic: 'on his week', q: ['What does your week look like between games?', 'What’s the one thing you never skip during the week?'], a: [[
          A('Film. Every night. I know their tendencies better than they do.', 'confident', 1, 3),
          A('Recovery and sleep. Boring answer. True answer.', 'humble', 1, 1),
          A('Extra reps with {help}. That’s where it’s built.', 'team', 2, 1)]] },
        { id: 'legacy', about: c.team, topic: 'on his legacy', q: ['Where do you want to be in five years?', 'What do you want people to say about you when you’re done?'], a: [[
          A('Still here, still winning.', 'team', 2, 1),
          A('In the hall of fame conversation. I’m not shy about it.', 'confident', 0, 6),
          A('That I made the guys around me better.', 'humble', 2, 1)]] },
        { id: 'pressure', about: c.team, topic: 'on pressure', q: ['Do you feel pressure this season?', 'Expectations on you are high now. Does that weigh on you?'], a: [[
          A('Pressure is a privilege.', 'confident', 0, 3),
          A('I put more on myself than anybody else can.', 'own', 1, 1),
          A('No. I just play.', 'deflect', 0, 0)]] },
        c.rival && !rivalNext && { id: 'rivwatch', about: c.rival.team, topic: 'on {R}', q: ['Do you keep an eye on what {R} is doing?', '{R} had a big week too. Do you check his numbers?'], a: [[
          A('I watch everybody at my position. He’s one of them.', 'respect', 1, 1),
          A('He watches me. Trust me.', 'trash', -1, 6),
          A('Not even a little.', 'deflect', 0, 2)]] },
        c.week >= 7 && c.week <= 10 && { id: 'deadline', about: c.team, topic: 'on the trade deadline', q: ['The trade deadline is close. Should the front office make a move?'], a: [[
          A('I trust the guys in that room. We have enough.', 'team', 2, 1),
          A('Another weapon never hurts. That’s above my pay grade though.', 'humble', 0, 2),
          A('Yes. We need help. I’ll leave it there.', 'blame', -3, 3)]] },
        { id: 'fans', about: c.team, topic: 'on the fans', q: ['The fans here have taken to you fast. Do you hear it?', 'Your jersey is everywhere in this city now. What’s that like?'], a: [[
          A('I hear it. I’m trying to deserve it.', 'humble', 1, 3),
          A('They’re the best in the league. We owe them a winner.', 'team', 2, 2),
          A('They know a star when they see one.', 'confident', -1, 6)]] },
        { id: 'coach', about: c.team, topic: 'on his coach', q: ['What’s your relationship with {coach} like right now?', 'How hard is {coach} on you behind closed doors?'], a: [[
          A('He’s honest with me. That’s all a player can ask.', 'respect', 3, 0),
          A('Hard. I need it. He’s made me better.', 'humble', 2, 1),
          A('We see some things differently. That’s between us.', 'deflect', -2, 2)]] },
        { id: 'work', about: c.team, topic: 'on what he is working on', q: ['What’s the one thing in your game you’re working on right now?', 'If you could fix one thing by next week, what is it?'], a: [[
          A(WR ? 'Getting off the line cleaner. The good corners make you earn it.' : 'My eyes. Getting to the second read faster.', 'own', 2, 1),
          A('Being a better teammate on the days it isn’t going my way.', 'team', 2, 1),
          A('There’s not a lot to fix, to be honest.', 'confident', -1, 3)]] },
        c.season === 1 && { id: 'rookie', about: c.team, topic: 'on his first season', q: ['You’re a rookie. Has the speed of this league surprised you?', 'Do the veterans still treat you like a rookie in there?'], a: [[
          A('Every week. You learn fast or you sit.', 'humble', 2, 1),
          A('They make me carry the pads. I’ve earned worse.', 'team', 1, 2),
          A('I stopped feeling like a rookie a while ago.', 'confident', 0, 5)]] },
        c.left <= 1 && { id: 'deal', about: c.team, topic: 'on his contract', q: ['Your contract is up after this season. Do you want to be here?', 'Has your agent heard from the front office yet?'], a: [[
          A('I love it here. I hope it works out.', 'team', 2, 2),
          A('That’s for after the season. I’m here to win games.', 'deflect', 1, 0),
          A('I know what I’m worth. So does everybody else.', 'confident', -2, 6)]] },
        c.week >= 6 && { id: 'race', about: c.team, topic: 'on the playoff race', q: ['Do you look at the standings this time of year?', 'Every game counts double now. Does the locker room feel it?'], a: [[
          A('I’d be lying if I said no. But it only matters if we win.', 'humble', 1, 1),
          A('We control it. That’s all you can ask for.', 'team', 2, 1),
          A('The standings should be looking at us.', 'confident', 0, 5)]] },
        next,
      ]);
    }
    c.asked = asked;  // for the career to remember
    for (const q of qs) for (const a of q.answers) if (a.mem === undefined) a.mem = tagMem(a.t, a.tone);
    return qs;
  }

  /* ---------- what you said, remembered ----------
     An answer worth remembering gets a kind: 'best' (this team is the best), 'me' (nobody can stop me), 'fix' (a
     promise to fix something), 'promise' (to the fans, for next year), and from its tone 'trash', 'blame' and
     'deflect'. The career keeps them (C.mem); the podium brings them back when the next games prove you right or wrong,
     and the internet keeps the receipts. */
  const MEMTAG = [
    ['best', /best team in this league|should scare people|Nobody’s stopping this|standings should be looking at us|Write it down|Buy your playoff tickets/],
    ['me', /This is who I am|couldn’t guard me|nobody in this league who can stop it|standard for me now|I expect this|not a lot to fix|Did I look hurt|can’t cover everybody and me|Nobody has stopped me|I’d be the best at it|Get me the ball|hall of fame conversation/],
    ['fix', /fix it in practice|never play like that again|on the machine tomorrow|It stops with me|can’t give them the ball like that|starting with me|I’ll earn it back|fix the timing|I have to get open more/],
    ['promise', /We’ll be back here|back on this stage|just the beginning|I promise this city|We’ll be back better/],
  ];
  function tagMem(t, tone) {
    for (const [k, re] of MEMTAG) if (re.test(t)) return k;
    return tone === 'trash' ? 'trash' : tone === 'blame' ? 'blame' : tone === 'deflect' ? 'deflect' : null;
  }
  const SRC = { press: 'At the podium', live: 'On your stream', reply: 'Online', md: 'At media day' };

  /* the follow-up a past answer has earned today, or null: { e, q: [wordings], a: [answer sets], topic, about, all } */
  function recall(c) {
    const call = c.callRes && c.callRes.quote, all = c.mem || [], mem = all.filter(e => !e.u && e.w < c.week && e.s === c.season && e.q !== call), t = tier(c), lost = !c.won && c.us !== c.them, bad = t === 'bad' || t === 'meh', opts = [];
    const add = (pri, e, q, a, topic, about, grp) => opts.push({ pri, e, q, a, topic, about: about == null ? c.team : about, all: grp || [e] });
    const lastOf = f => mem.filter(f).pop();
    let e;
    if ((e = lastOf(x => x.k === 'fix' && c.week - x.w <= 2))) add(3, e, bad ? ['Last week you said ‘{Q}’ It happened again today. What’s going on?', 'After the {O0} game you told us ‘{Q}’ Today looked the same. Why?']
      : ['Last week you said ‘{Q}’ Looks like you did. What changed?', 'You promised after the {O0} game to clean it up. Did you?'], bad ? [[
      A('I meant it. I didn’t do it. That’s worse, and I know it.', 'own', 2, 0), A('It’s not fixed overnight. It’s getting fixed.', 'humble', 1, 0),
      A('Different problems this week. Watch the tape.', 'blame', -2, 0), A('I’m not going backwards to answer that.', 'deflect', -1, -1)]] : [[
      A('Extra work all week. The guys stayed with me.', 'team', 2, 2), A('I told you. I do what I say.', 'confident', 1, 5), A('A little better. Not done yet.', 'humble', 2, 1)]], 'on keeping his word');
    if ((e = lastOf(x => x.k === 'trash' && x.about === c.opp))) add(4, e, c.won ? ['{SRC} in {W0} you said ‘{Q}’ about the {O}. You backed it up today. Anything to add?', 'The {O} had your words from {W0} on their wall. Did they bring it up on the field?']
      : ['{SRC} in {W0} you said ‘{Q}’ about the {O}. They beat you today. Do you take it back?', 'The {O} printed your words from {W0}. They got the last laugh. Your response?'], c.won ? [[
      A('I said what I said. The scoreboard agrees.', 'confident', 0, 6), A('That was then. Respect to them, they played hard.', 'respect', 2, 0), A('They heard about it all game. I just kept smiling.', 'trash', -1, 7)]] : [[
      A('Fair. I wrote a check today I didn’t cash.', 'own', 2, -1), A('I take nothing back. See you next time.', 'confident', -1, 4), A('I’m not talking about that.', 'deflect', -1, -2)]], 'on his words about the {O}', c.opp);
    if ((e = lastOf(x => x.k === 'best')) && (lost || c.streakW >= 3)) add(3, e, lost ? ['After the {O0} game you said ‘{Q}’ Today you lost to the {O}. Still believe it?', 'You told us in {W0}: ‘{Q}’ What does today say about that?']
      : ['In {W0} you said ‘{Q}’ That’s {SW} straight now. Were you right?'], lost ? [[
      A('I believe it. Today we didn’t play like it, and that’s on all of us.', 'own', 2, 1), A('One game doesn’t change what I know.', 'confident', 0, 4), A('Maybe I said it too early. We have to earn it.', 'humble', 2, 0)]] : [[
      A('We’re not done. Talk to me in January.', 'humble', 2, 1), A('I don’t say things I don’t believe.', 'confident', 0, 6), A('The guys made me right. Not me.', 'team', 2, 1)]], 'on calling this the best team');
    if ((e = lastOf(x => x.k === 'me')) && (bad || t === 'great')) add(2, e, bad ? ['{SRC} in {W0} you said ‘{Q}’ Today: {S}. What happened?', 'In {W0} it was ‘{Q}’ Today was a lot quieter. Fair to ask why?']
      : ['{SRC} in {W0} you said ‘{Q}’ Hard to argue with you today.', 'You told us ‘{Q}’ back in {W0}. Was today the proof?'], bad ? [[
      A('Fair question. I didn’t play to my own standard.', 'own', 2, 0), A('Still true. One day doesn’t change it.', 'confident', -1, 3), A('They had a good plan. Credit them.', 'respect', 1, 0)]] : [[
      A('I just try to back it up.', 'humble', 1, 2), A('Told you. Keep the receipts.', 'confident', 0, 7), A('The guys made it easy to be right.', 'team', 2, 1)]], 'on his own words');
    if ((e = lastOf(x => x.k === 'blame' && c.week - x.w <= 3))) add(2, e, ['After the {O0} game you pointed at your teammates. Have you cleared the air?', 'In {W0} you said ‘{Q}’ How has the locker room been since?'], [[
      A('I apologized to them face to face. That was wrong of me.', 'own', 4, 0), A('We’re fine. Grown men can take honest words.', 'confident', -1, 2), A('What happens in there stays in there.', 'deflect', 0, -1)]], 'on the locker room');
    const dfl = mem.filter(x => x.k === 'deflect' && c.week - x.w <= 3);
    const lately = k => all.some(x => x.u && c.week - x.u < 5 && (k === 'big' ? ['me', 'best', 'trash'].includes(x.k) && x.grp : x.k === k && x.grp));
    if (dfl.length >= 3 && !lately('deflect')) add(2, dfl[dfl.length - 1], ['You haven’t given us much the last few weeks. Anything you want to say today?', 'That’s a lot of no comment lately. Are you mad at us?'], [[
      A('Fair. Ask me anything. I’ll give you a real answer.', 'humble', 1, 3), A('Nothing personal. I let my play talk.', 'confident', 0, 2), A('No.', 'deflect', -1, -1)]], 'on dodging questions', c.team, dfl);
    const big = mem.filter(x => ['me', 'best', 'trash'].includes(x.k) && c.week - x.w <= 4);
    if (big.length >= 4 && !lately('big')) add(1, big[big.length - 1], ['You’ve said a lot this season. ‘{Q}’ was the latest. Is all that talk earned?', 'Some around the league say you talk too much. Your answer?'], [[
      A('If I couldn’t back it up you’d have caught me by now.', 'confident', 0, 6), A('Maybe I could say less. The work is what matters.', 'humble', 2, 0), A('Let them talk. That’s their job.', 'deflect', 0, 1)]], 'on all the talk', c.team, big);
    if (c.week <= 3 && (e = all.filter(x => x.k === 'promise' && !x.u && x.s === c.season - 1).pop())) add(3, e, ['Last season you said ‘{Q}’ Is this the year?', 'You ended last season with ‘{Q}’ Has anything changed?'], [[
      A('That’s the plan. We worked all offseason for it.', 'team', 2, 2), A('I meant it then and I mean it now.', 'confident', 0, 5), A('Ask me in January.', 'deflect', 0, 0)]], 'on last season’s promise');
    if (!opts.length) return null;
    const top = Math.max(...opts.map(o => o.pri));
    return any(opts.filter(o => o.pri >= top - 1));
  }

  /* the internet keeps receipts: a big claim from the last few weeks, held up against today */
  function receipts(c, t, lost) {
    const call = c.callRes && c.callRes.quote, mem = (c.mem || []).filter(e => !e.r && e.s === c.season && e.w < c.week && c.week - e.w <= 6 && e.q !== call);  // a callout has its own receipts
    const e = mem.filter(x => x.k === 'trash' && x.about === c.opp).pop() || mem.filter(x => x.k === 'best' || x.k === 'me').pop();
    if (!e) return null;
    const flop = e.k === 'me' ? t === 'bad' : lost, right = e.k === 'me' ? t === 'great' : c.won;
    if (flop) {
      e.r = 1;
      return post(fan(e.k === 'trash' ? c.opp : any([c.opp, c.team])), `${e.wk}: “${e.q}” Today: ${c.us}–${c.them}. 🧾`, c, 2.4);
    }
    if (right) {
      e.r = 1;
      return post(fan(c.team), `He said “${e.q}” back in ${e.wk}. Told y’all. 🧾`, c, 2);
    }
    return null;
  }

  /* media day, the week of a rival game: one question about him, the same answers as the podium's last question */
  function mediaDay(c) {
    const x = words(c), F = s => fill(s, x), [f, l, o] = REPORTERS[(c.week + 3) % REPORTERS.length];
    const answers = [A('He’s a great player. We’ll handle our business Sunday.', 'respect', 2, 1), A('I don’t think about {RL}. I think about winning.', 'confident', 0, 4),
      A('{RL} talks a lot. Sunday we find out who’s real.', 'trash', -1, 7, 'trash'), A('We’re winning this one. I guarantee it.', 'guarantee', -2, 9, 'guarantee')];
    return { by: `${f} ${l}`, outlet: o, q: F('Media day. All week it’s been you and {R}. Anything to say before Sunday?'), about: c.next, topic: F('at media day, on {R}'), answers: answers.map(a => ({ ...a, t: F(a.t) })) };
  }

  /* what the coach says about your answers, from the trust they moved */
  function coachOnPress(net, tones, great) {
    if (tones.includes('trash') && great) return any(['You can talk like that when you play like that. Don’t make a habit of it.', 'Half of me wants to fine you. The other half watched the tape. Keep it there.']);
    if (net >= 4) return any(['That’s how a pro talks. Proud of you.', 'Good. You made us look good up there today.']);
    if (net >= 1) return any(['Good answers. Keep it about the team.', 'Smart up there. That’s growth.']);
    if (net === 0) return any(['Fine up there. Nothing I need to talk to you about.', 'Not much to say about the podium. Get ready for practice.']);
    if (net >= -3) return any(['Careful. Everything you say ends up on a wall in their locker room.', 'Watch the mouth. Let the tape do the talking.']);
    return any(['Do your talking on the field. I won’t ask again.', 'My office. Now. We don’t do that here.']);
  }

  /* the internet on what you said */
  function quoteReaction(c, pick, about, topic) {
    const x = words(c), q = pick.t, rep = reporter(), out = [], at = about == null ? c.opp : about, D = arr => {
      const s = deal(arr);
      return s == null ? null : fill(s, x);
    };
    keep(out, post(rep, `${x.N}, ${topic || 'after the game'}: “${q}”`, c, pick.tone === 'trash' || pick.tone === 'guarantee' ? 3 : 1.2));
    if (pick.tone === 'guarantee') {
      keep(out, post(fan(c.next), fill('A GUARANTEE?? Oh {L} is gonna regret this. See you Sunday.', x), c, 2));
      keep(out, post(analyst(), fill('Bold. If the {T} win, {L} is a legend this week. If they lose, he never hears the end of it.', x), c, 1.6));
      keep(out, post(fan(c.team), fill('{L} with the GUARANTEE. I’m buying tickets.', x), c, 1.4));
      if (c.rival && at === c.rival.team) keep(out, post(rivalBy(c, x), D(['A guarantee? Cute. See you Sunday.', 'Save that energy. You’re gonna need it.', 'Bold. I’ll remind him after the game.']), c, 2.6));
    } else if (pick.tone === 'trash') {
      keep(out, post(fan(at), D((['Bulletin board. Printed. Laminated.', 'Talk is cheap, {L}.', '{L} with the mouth. We’ll see.'].concat(tier(c) === 'great' ? ['Ok he can play. He still can’t talk.', 'Enjoy the week, {L}. It’s a long season.'] : ['Real confident for a guy with {S} 😂', 'Big talk from a guy who just had THAT game.']))), c, 1.8));
      keep(out, post(fan(c.team), D(['{L} said what we were all thinking 😤', 'I love this energy from {L}.', 'LET HIM COOK 🗣️']), c, 1.2));
      if (c.rival && (at === c.rival.team || c.rivalGame)) keep(out, post(rivalBy(c, x),
        D(['Heard what he said. Talk is cheap.', 'Keep my name out your mouth. See you on the field.', '📸 screenshotted.']), c, 2.4));
    } else if (pick.tone === 'blame') {
      keep(out, post(teammate(c, any(['LT', 'C', c.pos === 'QB' ? 'WR' : 'QB'])), D(['Interesting.', 'We win as a team and we lose as a team. That’s all I’ll say.', '👀']), c, 2.2));
      keep(out, post(neutral(), fill('Throwing teammates under the bus on the podium is a choice, {L}.', x), c, 1.2));
    } else if (pick.tone === 'own' || pick.tone === 'team' || pick.tone === 'humble') {
      keep(out, post(fan(c.team), D(['This is why I love {L}. Takes it on the chin.', 'Leader. {L} gets it.', 'Accountability from {L}. Love to see it.', 'That’s a captain answer from {L}.', 'Says all the right things. Plays the right way too.']), c, 0.9));
      if (pick.tone === 'own') keep(out, post(analyst(), D(['Owning it at the podium buys you a lot of grace in a locker room. Smart from {L}.', 'Players notice when the guy at the mic takes the blame. {L} gets it.']), c, 1.1));
    } else if (pick.tone === 'confident') {
      keep(out, post(fan(c.team), D(['{L} knows exactly who he is. I love it.', 'Confidence like that wins games. Let’s go.', 'That’s my {pos}. No fear.']), c, 1.1));
      if (at !== c.team) keep(out, post(fan(at), D(['Somebody’s feeling himself.', 'Confident words. We’ll see.', 'Big words, {L}. Big words.']), c, 1));
    } else if (pick.tone === 'respect') {
      keep(out, post(neutral(), D(['Classy from {L}. More of that in this league, please.', 'Respect the respect. {L} handled that well.']), c, 0.8));
      if (c.rival && at === c.rival.team) keep(out, post(rivalBy(c, x), D(['Appreciate it. See you out there.', 'Respect. Still coming for you.']), c, 1.8));
    } else if (pick.tone === 'deflect') {
      keep(out, post(neutral(), D(['Ten minutes at the podium and {L} said absolutely nothing. Impressive, honestly.', '{L} giving the media nothing. Respect the craft.', 'That was a whole lot of nothing from {L}.']), c, 0.7));
    }
    return out;
  }

  /* ---------- drawing ---------- */
  const initials = s => String(s).replace(/[^A-Za-z ]/g, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '#';

  /* initials in white on a dark color, in near-black on a light one, whichever reads better (WCAG luminance) */
  function inkOn(hex) {
    const v = parseInt(String(hex).replace('#', ''), 16), ch = k => {
      const c = ((v >> k) & 255) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }, L = 0.2126 * ch(16) + 0.7152 * ch(8) + 0.0722 * ch(0);
    return isNaN(L) || L < 0.19 ? '#fff' : '#06101f';
  }

  /* the counts under a post, as small pictures: replies, reposts, and a heart you can tap */
  const ICON = {
    rep: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    rt: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 11V5.5h7M9 3.5l2 2-2 2M12 5v5.5H5M7 12.5l-2-2 2-2" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    like: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5S2.5 10.2 2.5 6.3A2.8 2.8 0 018 4.9a2.8 2.8 0 015.5 1.4c0 3.9-5.5 7.2-5.5 7.2z" fill="currentColor"/></svg>',
  };

  /* players' faces: the uniform portrait (render3d.js), cropped to the helmet. pic is [team, number, home, 'me'];
     'me' wears the look the career player picked. Anyone without a pic, or with no renderer, keeps initials. */
  function picUrl(pic) {
    if (!pic || !PG.r3d || !PG.r3d.portrait || !TEAMS[pic[0]]) return null;
    const me = pic[3] === 'me' && PG.career && PG.career.data;
    try {
      return PG.r3d.portrait(TEAMS[pic[0]], pic[2] !== 0, pic[1], me ? me.look || null : null);
    } catch (e) {
      return null;
    }
  }
  function avHtml(p) {
    const url = picUrl(p.pic);
    if (url) return `<span class="av pic" style="--c:${esc(p.col)}"><img src="${url}" alt=""></span>`;
    return `<span class="av" style="--c:${esc(p.col)};color:${inkOn(p.col)}">${esc(initials(p.who))}</span>`;
  }

  /* pictures a post can carry (p.card): a final score, a player of the game, a stat line, a fan poll, a follower
     milestone, a photo */
  const badge = ti => {
    const t = TEAMS[ti] || { ab: '?', c1: '#334155' };
    return `<i class="tb" style="--c:${esc(t.c1)};color:${inkOn(t.c1)}">${esc(t.ab)}</i>`;
  };
  const cells = list => `<div class="cc">${list.map(([v, l]) => `<span><b>${esc(v)}</b><small>${esc(l)}</small></span>`).join('')}</div>`;
  function cardHtml(p) {
    const c = p.card;
    if (!c) return '';
    if (c.t === 'final') {
      const side = ([ti, sc], win) => `<div class="fs${win ? ' w' : ''}">${badge(ti)}<b>${sc}</b></div>`;
      return `<div class="pcd fin">${side(c.a, c.a[1] > c.b[1])}<small>${esc(c.tag || 'Final')}</small>${side(c.b, c.b[1] > c.a[1])}</div>`;
    }
    if (c.t === 'stat') return `<div class="pcd st">${cells(c.cells)}</div>`;
    if (c.t === 'pog' || c.t === 'photo') {
      const t = TEAMS[c.pic[0]] || { c1: '#334155', c2: '#64748b' }, url = picUrl(c.pic);
      return `<div class="pcd ${c.t}" style="--c:${esc(t.c1)};--c2:${esc(t.c2)}">${url ? `<img src="${url}" alt="">` : ''}${c.t === 'pog' ? `<div><small>Player of the game</small>${cells(c.cells)}</div>` : `<span class="no" data-n="${c.pic[1]}" aria-hidden="true"></span>`}</div>`;
    }
    if (c.t === 'mile') return `<div class="pcd mile"><b>${esc(c.v)}</b><small>followers</small></div>`;
    if (c.t === 'poll') {
      const tot = c.n + (c.v != null ? 1 : 0);
      if (c.v == null) return `<div class="pcd poll" style="grid-template-columns:repeat(${c.o.length},minmax(0,1fr))">${c.o.map(([l], k) => `<button data-vote="${p.id}" data-o="${k}">${esc(l)}</button>`).join('')}<small>${short(c.n)} votes</small></div>`;
      return `<div class="pcd poll done">${c.o.map(([l, v], k) => {
        const pct = Math.round((v * c.n / 100 + (c.v === k ? 1 : 0)) / tot * 100);
        return `<div class="pbar${c.v === k ? ' me' : ''}"><i style="width:${pct}%"></i><span>${esc(l)}</span><b>${pct}%</b></div>`;
      }).join('')}<small>${short(tot)} votes</small></div>`;
    }
    return '';
  }


  /* ---------- the comments under a post ----------
     Every post has a thread: the replies saved with it, then comments written here when the thread is first opened.
     They are made from the post's id, so a post shows the same comments every time and none of them is saved; what
     is saved on the post is small: your quick comment (mc), the comments you liked (cl), a repost (rtd), and whether
     its author noticed you (nt). How the comments lean follows the week (md, set in reaction) and who posted. */
  const CM = {
    pos: ['{L} is different.', 'Been saying this since camp.', 'Say it louder for the people in the back.', 'This aged well already.', 'Protect {L} at all costs.', 'Best in the league at what he does. Argue with a wall.', 'I was at the game. Louder in person.', 'My group chat has not stopped.', 'Frame this post.', '{C} stand up.', 'Jersey ordered. No regrets.', 'He does this every week and people still act surprised.', 'Facts only.', 'Screenshotting for later.', 'Put him on the cover.', 'The {T} got a good one.', 'Watching {L} is worth the ticket alone.', 'W post.', 'No notes.', 'My kid wants to be {L} for Halloween.', 'Tell the league.', 'Could not have said it better.', 'Give him his flowers now.', 'Real ones knew.', 'Him.', 'Appointment viewing every week.', 'Whole city is up right now.', 'I rewound it four times.', '💯💯', '🔥🔥🔥', '🐐'],
    neg: ['Overrated. There, I said it.', 'One game. Relax.', 'Let me see it against a real defense.', 'Y’all crown people fast.', 'A box score never blocked anybody.', 'Call me when he does it in January.', 'Mid.', 'Hype train is loud this week.', 'Wake me up when it matters.', 'Not sold. Sorry.', 'He had help. A lot of help.', 'Cool. Do it again.', 'I have seen better on a Tuesday.', 'This is going to age badly.', 'Saving this post for later.', 'Ratio incoming.', 'Schedule has been soft.', 'The {T} always look good until they do not.', 'Slow down, everybody.', '🥱', '🧢'],
    def: ['One bad day. Breathe.', 'He will be fine. Bookmark it.', 'Fair weather fans in here.', 'Still my guy.', 'Everybody has one of these.', 'Loud today. Quiet next week.', 'Still believe.', 'Next week is the one.', 'He is close. You can see it.', 'Solid. Build on it.', 'Not worried even a little.', 'Y’all were cheering last week.', 'Riding with {L} either way.', 'Long season. Relax.', 'I trust the work.'],
    pile: ['The bench is right there.', 'That was rough.', 'Not the guy. Never was.', 'Somebody had to say it.', 'Back to the film room.', 'Hard to defend that one.', 'I want my Sunday back.', 'We deserve better than that.', 'The {T} cannot win like this.', 'Yikes.', 'Tough watch.', '📉', '😬'],
    any: ['Is it Sunday yet?', 'Who else is refreshing this all night?', 'The comments are better than the game.', 'I just came for the replies. 🍿', 'Somebody tag the coach.', 'Bold post.', 'The refs had a day too, nobody talking about it.', 'Fantasy managers punching the air right now.', 'Need the full game film.', 'Following for updates.', 'Football is back and I am unwell.', '👀', '😂😂'],
    press: ['Good reporting.', 'Thanks for the update.', 'Need the full quotes.', 'Any injury news?', 'First with it, as usual.'],
    analyst: ['Great breakdown.', 'The tape does not lie.', 'Do a full film thread on this.', 'Disagree, but I respect the tape.', 'This is why I follow you.'],
    mate: ['The locker room is tight. Love it.', 'Teammates like this win games.', 'Captain stuff.', 'That is a real team right there.'],
    rival: ['🍿', 'The rematch cannot come soon enough.', 'Living in his head rent free.', 'Talk is cheap.', 'Best rivalry in the league.', 'Scoreboard.', 'Somebody is nervous.', 'Save it for Sunday.'],
    brand: ['Take my money.', 'Need this in my size.', 'Ad of the year.', 'More of this, please.'],
    stat: ['Numbers do not lie.', 'On pace for what, exactly? Somebody do the math.', 'Bookmark.', 'That is a silly number.'],
    best: ['Numbers do not lie.', 'Bookmark.', 'Put it in the record book.'],
    team: ['Admin is cooking.', 'Post the highlights already.', 'Best account in the league.', 'Wallpaper when?'],
    legend: ['When HE says it, listen.', 'Game recognizes game.', 'Legend.', 'That is high praise.'],
    me: ['HE POSTED.', 'Notifications on for this.', 'Captain.', 'Never delete this.', 'Reply to me {L} 🙏', 'We ride with you.', 'Lock in.', 'Post more.', 'First.', 'Not first. Still here.', 'Love from {C}.', 'Saw this before my alarm went off.', 'Liked before I read it.', 'The {T} social team could never.'],
    /* an argument: the second line answers the first. [how the first leans, first, answer] */
    pairs: [['n', 'Overrated.', 'Watch a full game before you type.'], ['n', 'He had help.', 'So does everybody. That is the sport.'], ['n', 'Mid.', 'Your team would trade half its roster for him.'], ['p', 'Best in the league.', 'Top five. Let us not get silly.'], ['n', 'Not sold.', 'Nobody asked you to buy.'], ['p', 'Jersey ordered.', 'Same. Sold out in my size already.'], ['n', 'Call me in January.', 'Leave your number, then.'], ['n', 'The hype train is loud.', 'Then get off at the next stop.'], ['p', 'Was at the game.', 'Jealous. How loud was it?'], ['p', 'He is HIM.', 'And it is not up for debate.'],
      ['b', 'Bench him.', 'After one game? Be serious.'], ['b', 'Told you all.', 'You say that every week until you are wrong.'], ['b', 'Not the guy.', 'Check back in a month.'], ['b', 'That was hard to watch.', 'Then look away. He will be back.'], ['b', 'Trade him.', 'For who? Be specific.'], ['b', 'Fraud watch.', 'Loudest people after one bad week.'], ['b', 'I am done with this team.', 'See you next Sunday, same seat.']],
    /* the author sees that you liked, reposted or commented */
    seen: { mine: ['{L} SAW THIS. I can retire.', 'Not {L} in my notifications 😭', 'Screenshot. Framed. Hung up.', 'Day made. Go {T}.', 'HE SAW IT. Tell my family.'], other: ['Why is {L} in my mentions 😳', 'He saw it. I stand by it.', 'OK, respect for showing up.', 'Did not expect {L} to read this.'], mate: ['My guy.', '💪', 'Always.'], analyst: ['Appreciate it, {L}.', 'Keep giving me tape like that.'], press: ['Thanks for reading, {L}.'], rival: ['Stay out of my notifications.', 'Noted.'], any: ['Appreciate you, {L}.'] },
    /* a fan under your own quick comment */
    quick: ['{L} is in the comments!!', 'He really said that 😂', 'A player in the replies. Love it here.', 'Screenshot before he deletes it.', 'The man himself.'],
  };
  const QUICK = ['🔥', '💯', '😂', '👀', '🙏'];
  const strHash = str => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return h >>> 0;
  };
  const seeded = a => () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const THREADS = new Map(), OPEN = new Set();
  const me = () => (PG.career && PG.career.data) || null;
  const namesOf = (C, r) => {
    const T = C && TEAMS[C.team];
    return { L: C ? (NICK && r() < 0.3 ? NICK : lastOf(C.name)) : 'him', T: T ? T.name : 'team', C: T ? T.city : 'town' };
  };
  /* someone in the comments: a fan of your team, or of another one (or of nobody) */
  function commenter(r, mine, C) {
    const pick = a => a[Math.floor(r() * a.length)], first = pick(FIRST), nn = 10 + Math.floor(r() * 89), own = C && TEAMS[C.team];
    let t = mine ? own : null;
    if (!mine && r() < 0.6) {
      const ks = Object.keys(TEAMS).filter(k => TEAMS[k] !== own);
      t = TEAMS[pick(ks)];
    }
    if (!t) return { who: `${first} ${pick(PG.NAMES)[0]}.`, at: `${first.toLowerCase()}${nn}`, col: '#4d5d7a' };
    const v = Math.floor(r() * 6), f = first.toLowerCase(), ab = t.ab.toLowerCase(), nm = t.name.toLowerCase().replace(/[^a-z]/g, ''), last = pick(PG.NAMES);
    const [who, at] = [[`${first} ${last[0]}.`, `${f}_${ab}${nn}`], [`${first} | ${t.name}`, `${nm}fan${nn}`], [`${t.ab} ${first}`, `${f}${ab}`], [`${first} ${last}`, `${f}${last.toLowerCase()}${nn}`], [`${t.city} ${first}`, `${f}_in_${t.city.toLowerCase().replace(/[^a-z]/g, '')}`], [`${first}`, `${f}.${nm}`]][v];
    return { who, at, col: t.c1 };
  }
  function thread(p) {
    let th = THREADS.get(p.id);
    if (th) return th;
    if (THREADS.size > 300) THREADS.clear();
    const C = me(), r = seeded(strHash('th' + p.id)), x = namesOf(C, r), used = new Set(), own = C && TEAMS[C.team];
    const md = p.md || 'm', mineP = p.kind === 'me', foe = p.kind === 'rival' || (p.kind === 'fan' && own && p.col !== own.c1 && p.col !== '#4d5d7a');
    const pPos = mineP ? 0.86 : foe ? 0.45 : md === 'g' ? 0.74 : md === 'b' ? 0.36 : 0.55;
    const base = Math.max(1, p.likes || 1), n = Math.max(3, Math.min(10, Math.round(3 + Math.log10(1 + (p.rep || 0)) * 2.2 + r() * 2)) - Math.min(3, (p.replies || []).length));
    let m = 2 + r() * 6;
    th = [];
    const add = (text, pos, to) => {
      if (!text || used.has(text)) return null;
      used.add(text);
      const c = Object.assign(commenter(r, pos, C), { text: fill(text, x), likes: Math.round(base * (0.002 + r() * r() * 0.05)) + Math.floor(r() * 5), ago: ago(m) });
      if (to) c.to = to.at;
      m += 1 + r() * 7;
      th.push(c);
      return c;
    };
    const from = a => a[Math.floor(r() * a.length)];
    const own1 = CM[p.kind];
    if (own1 && r() < 0.7) add(from(own1), true);
    const pairs = CM.pairs.filter(q => (md === 'b' && !mineP ? q[0] === 'b' : q[0] !== 'b'));
    const pairAt = r() < 0.5 ? 1 + Math.floor(r() * 2) : -1;
    let guard = 0;
    while (th.length < n && guard++ < 60) {
      if (th.length === pairAt) {
        const q = from(pairs), a = add(q[1], q[0] === 'p');
        if (a) add(q[2], q[0] !== 'p', a);
        continue;
      }
      const pos = r() < pPos, k = r();
      if (k < 0.14) add(from(CM.any), pos);
      else if (own1 && k < 0.3) add(from(own1), true);
      else if (mineP && pos) add(from(k < 0.65 ? CM.me : CM.pos), true);
      else if (md === 'b' && !mineP) add(from(pos ? CM.def : CM.pile), pos);
      else if (md === 'm' && pos && k < 0.6) add(from(CM.def), true);
      else add(from(pos ? CM.pos : CM.neg), pos);
    }
    THREADS.set(p.id, th);
    return th;
  }
  /* the author's own line once he has noticed you, and the fan under your quick comment */
  function seenBy(p) {
    const C = me(), r = seeded(strHash('nt' + p.id)), own = C && TEAMS[C.team];
    const k = p.kind === 'fan' ? (own && p.col === own.c1 ? 'mine' : 'other') : CM.seen[p.kind] ? p.kind : 'any', a = CM.seen[k];
    return { who: p.who, at: p.at, col: p.col, pic: p.pic, ver: p.ver, text: fill(a[Math.floor(r() * a.length)], namesOf(C, r)), ago: 'now', by: 1 };
  }
  function quickPair(p) {
    const C = me(), r = seeded(strHash('qc' + p.id)), T = C && TEAMS[C.team];
    const mine = { who: C ? C.name : 'You', at: C ? lastOf(C.name).toLowerCase() + C.num : 'you', col: T ? T.c1 : '#334155', pic: C ? [C.team, C.num, 1, 'me'] : null, ver: true, text: QUICK[p.mc] || QUICK[0], ago: 'now', me: 1 };
    const fanC = Object.assign(commenter(r, true, C), { text: fill(CM.quick[Math.floor(r() * CM.quick.length)], namesOf(C, r)), ago: 'now', to: mine.at });
    return [mine, fanC];
  }
  const willNotice = p => p.kind !== 'me' && seeded(strHash('wn' + p.id))() < (p.kind === 'fan' || p.kind === 'mate' ? 0.6 : p.kind === 'rival' ? 0.5 : 0.3);
  function cmHtml(p, c, i) {
    const on = i != null && (p.cl || []).includes(i), likes = (c.likes || 0) + (on ? 1 : 0);
    return `<div class="cm${c.me ? ' me' : ''}${c.by ? ' by' : ''}">${avHtml(c)}<div><div class="ch"><b>${esc(c.who)}</b>${c.ver ? '<i class="ver" aria-label="verified"></i>' : ''}<span>@${esc(c.at)} · ${esc(c.ago || 'now')}</span></div><p>${c.to ? `<i class="to">@${esc(c.to)}</i> ` : ''}${esc(c.text)}</p></div>`
      + (i != null ? `<button class="cl${on ? ' on' : ''}" data-cl="${p.id}:${i}" aria-label="${on ? 'Liked' : 'Like'} this comment, ${likes} likes" aria-pressed="${on}">${ICON.like}${short(likes)}</button>` : '') + '</div>';
  }
  /* the open thread: saved replies, your quick comment, the author if he noticed, the comments, the quick-comment row */
  function threadHtml(p) {
    const th = thread(p), saved = (p.replies || []).map(r => postHtml(r, true)).join('');
    const shown = (p.replies || []).length + th.length + (p.mc != null ? 2 : 0) + (p.nt ? 1 : 0), more = Math.max(0, (p.rep || 0) - shown);
    return `<div class="reps open">${saved}${p.mc != null ? quickPair(p).map(c => cmHtml(p, c)).join('') : ''}${p.nt ? cmHtml(p, seenBy(p)) : ''}${th.map((c, i) => cmHtml(p, c, i)).join('')}`
      + (more ? `<small class="cmore">+${short(more)} more</small>` : '')
      + (p.mc == null && me() ? `<div class="qcb" role="group" aria-label="Comment">${QUICK.map((q, k) => `<button data-qc="${p.id}:${k}" aria-label="Comment ${q}">${q}</button>`).join('')}</div>` : '') + '</div>';
  }
  /* liked, reposted or commented on for the first time: counts once toward the week (career.js), and the author may notice */
  function touched(p) {
    let saw = false;
    if (!p.nt && willNotice(p)) {
      p.nt = 1;
      p.rep = (p.rep || 0) + 1;
      OPEN.add(p.id);
      saw = true;
    }
    if (!p.eg) {
      p.eg = 1;
      if (media.onTouch) media.onTouch(p);
    }
    return saw;
  }

  /* posts on the page by id, so a tap on a heart or a poll finds the post it belongs to (career.js saves them) */
  const LIVE = new Map();
  let uid = 0;
  function postHtml(p, reply) {
    if (p.kind === 'trend') return `<div class="post trend"><b>${esc(p.text)}</b><small>${esc(p.sub)}</small></div>`;
    if (!p.id) p.id = Date.now().toString(36) + (uid++).toString(36);
    if (LIVE.size > 600) LIVE.clear();
    LIVE.set(p.id, p);
    const likes = p.likes + (p.liked ? 1 : 0), open = !reply && OPEN.has(p.id);
    return `<div class="post${reply ? ' re' : ''}${p.hot ? ' hot' : ''}${p.card ? ' hasc' : ''} k-${p.kind}" data-pid="${p.id}">${avHtml(p)}<div class="pbody">`
      + `<div class="phd"><b>${esc(p.who)}</b>${p.ver ? '<i class="ver" aria-label="verified"></i>' : ''}<span>@${esc(p.at)} · ${esc(p.ago || 'now')}</span></div>${p.bio ? `<div class="bio">${esc(p.bio)}</div>` : ''}`
      + `<p>${esc(p.text)}</p>${cardHtml(p)}<div class="pmeta">${reply ? `<span aria-label="${p.rep} replies">${ICON.rep}${short(p.rep)}</span><span aria-label="${p.rt} reposts">${ICON.rt}${short(p.rt)}</span>`
        : `<button class="lk cmb${open ? ' on' : ''}" data-cm="${p.id}" aria-expanded="${open}" aria-label="${p.rep} comments">${ICON.rep}${short(p.rep)}</button>` + (p.kind === 'me' ? `<span aria-label="${p.rt} reposts">${ICON.rt}${short(p.rt)}</span>` : `<button class="lk rtb${p.rtd ? ' on' : ''}" data-rtp="${p.id}" aria-pressed="${!!p.rtd}" aria-label="${p.rtd ? 'Reposted' : 'Repost'}, ${p.rt + (p.rtd ? 1 : 0)} reposts">${ICON.rt}${short(p.rt + (p.rtd ? 1 : 0))}</button>`)}`
      + `<button class="lk${p.liked ? ' on' : ''}" data-like="${p.id}" aria-label="${p.liked ? 'Liked' : 'Like'}, ${likes} likes" aria-pressed="${!!p.liked}">${ICON.like}${short(likes)}</button>${!reply && media.canReply && media.canReply(p) ? `<button class="lk rpb${p.reOpen ? ' on' : ''}" data-rp="${p.id}" aria-expanded="${!!p.reOpen}">${ICON.rep}Reply</button>` : ''}${p.hot ? '<em>viral</em>' : ''}</div>`
      + (!reply && p.reOpen && media.canReply && media.canReply(p) ? `<div class="rch">${media.replyTones(p).map(([k, l]) => `<button data-rt="${p.id}" data-k="${k}">${esc(l)}</button>`).join('')}</div>` : '')
      + (reply ? '' : open ? threadHtml(p) : p.replies && p.replies.length ? `<div class="reps">${postHtml(p.replies[0], true)}<button class="morec" data-cm="${p.id}">More comments</button></div>` : '') + '</div></div>';  // closed: one reply shown; open: the whole thread
  }

  /* one listener for every feed on every screen: like (or unlike) a post, vote in a poll */
  document.addEventListener('click', e => {
    const rp = e.target.closest && e.target.closest('[data-rp],[data-rt]');
    if (rp) {
      const q = LIVE.get(rp.dataset.rp || rp.dataset.rt);
      if (!q) return;
      if (rp.dataset.rp) {
        q.reOpen = !q.reOpen;  // the ways to answer open under the post
        const el = rp.closest('.post');
        el.outerHTML = postHtml(q, false);
        if (PG.snd) PG.snd('tick');
      } else if (media.onReply) {
        const el = rp.closest('.post');
        media.onReply(q, rp.dataset.k);
        if (el && el.isConnected) el.outerHTML = postHtml(q, false);
      }
      return;
    }
    const th = e.target.closest && e.target.closest('[data-cm],[data-rtp],[data-cl],[data-qc]');
    if (th) {
      const d = th.dataset, key = d.cm || d.rtp || d.cl || d.qc, q = LIVE.get(key.split(':')[0]), n = +key.split(':')[1];
      if (!q) return;
      let snd = 'tick';
      if (d.cm) OPEN[OPEN.has(q.id) ? 'delete' : 'add'](q.id);
      else if (d.rtp) {
        q.rtd = !q.rtd;
        if (q.rtd && touched(q)) snd = 'chime';
      } else if (d.cl) {
        const cl = q.cl || [];
        q.cl = cl.includes(n) ? cl.filter(v => v !== n) : cl.concat(n);
        if (q.cl.length) touched(q);
        else delete q.cl;
        if (cl.length < (q.cl || []).length) snd = 'chime';
      } else if (q.mc == null) {
        q.mc = n;
        q.rep = (q.rep || 0) + 2;
        touched(q);
        snd = 'chime';
      }
      const el = th.closest('.post:not(.re)');
      if (el) el.outerHTML = postHtml(q, false);
      if (PG.snd) PG.snd(snd);
      if (!d.cm && media.onChange) media.onChange();
      return;
    }
    const lk = e.target.closest && e.target.closest('[data-like]'), vt = e.target.closest && e.target.closest('[data-vote]');
    const p = LIVE.get((lk || vt || {}).dataset ? (lk || vt).dataset.like || (lk || vt).dataset.vote : '');
    if (!p) return;
    if (lk) {
      p.liked = !p.liked;
      const el = lk.closest('.post'), sub = el.classList.contains('re');
      if (p.liked && !sub) touched(p);
      el.outerHTML = postHtml(p, sub);
      if (PG.snd) PG.snd(p.liked ? 'chime' : 'tick');
    } else if (p.card && p.card.v == null) {
      p.card.v = +vt.dataset.o;
      const el = vt.closest('.post');
      el.outerHTML = postHtml(p, el.classList.contains('re'));
      if (PG.snd) PG.snd('tick');
    }
    if (media.onChange) media.onChange();
  });

  /* a signing or an extension, as the internet hears it */
  function dealPosts(c) {
    dealt = new Set();
    const x = words({ opp: c.team, m: {}, ...c }), out = [], F = s => fill(s, x), add = (by, s, k) => by && out.push(post(by, F(s), { ...c, pts: 7 }, k));
    if (c.ext) {
      add(reporter(), `Breaking: {N} agrees to a ${c.years}-year extension with the {T}, ${c.money} a season.`, 3);
      add(fan(c.team), any(['PAY THE MAN 💰 {L} is staying!!', '{L} in {C} for years. Best news all season.', 'Locked up. Now win us a ring, {L}.']), 2);
      add(fan(c.team), any(['Worth every penny.', 'Front office finally did something right.', 'That’s our {pos}. Long term.']), 1.2);
    } else {
      add(reporter(), c.moved ? `{N} signs with the {T}: ${c.years} season${c.years > 1 ? 's' : ''}, ${c.money} a year.` : `{N} re-signs with the {T}: ${c.years} season${c.years > 1 ? 's' : ''}, ${c.money} a year.`, 3);
      add(fan(c.team), c.moved ? any(['Welcome to {C}, {L}!! Let’s get to work.', 'Huge signing. {L} is HIM.', 'Day one {L} fan. Where do I buy the jersey?']) : any(['{L} is staying home. Love it.', 'Run it back with {L}.', 'Re-signed. Now get us further this year.']), 2);
      if (c.moved && c.old != null) add(fan(c.old), any(['Can’t believe we let {L} walk.', 'Thanks for everything, {L}. Wish you were still ours.', 'Front office fumbled that one.']), 1.4);
    }
    return stamp(out);
  }

  const media = PG.media = { nick: n => (NICK = String(n || "").trim()), tagMem, dealPosts, reaction, press, mediaDay, quoteReaction, coachOnPress, buzzOf, postHtml, short, stamp, TONE, lastOf, FIRST, thread };
})();
