// Build 17b–e: side quests and dailies, rewritten by rule rather than by hand.
// Every giver keeps a few of the old "bring me ten" jobs (15% of their side quests, 30% of their dailies, rounded down),
// and the rest become one of the new kinds, chosen from what the old quest was about.
// Rounding down per giver means no land can go over its cap.
import { QUESTS, MOBS, GIVERS } from './data.js';
import { rw } from './quest17.js';
import { ZTOT17, QZ17 } from './rw17zones.js';

const KEEP = { side: .15, daily: .30 };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pk = (arr, s) => arr[hash(s) % arr.length];
const isGrind = o => !!(o.kill || o.collect || o.inspect || o.anyMin) && !o.named && !o.bosses && !o.t17;

// ---------- words ----------
const plural = n => /s$/.test(n) ? n : /man$/.test(n) ? n.replace(/man$/, 'men') : /[^aeiou]y$/.test(n) ? n.replace(/y$/, 'ies') : /(x|ch|sh)$/.test(n) ? n + 'es' : /f$/.test(n) ? n.replace(/f$/, 'ves') : /fe$/.test(n) ? n.replace(/fe$/, 'ves') : n + 's';
const low = n => n.replace(/^The /, 'the ');
const FIRST = ['Ada', 'Brom', 'Cass', 'Dunmore', 'Edda', 'Fenn', 'Gilly', 'Hob', 'Isolde', 'Jory', 'Kett', 'Lark', 'Mabel', 'Nod', 'Orrin', 'Pell', 'Quill', 'Rosk', 'Sefa', 'Tibb', 'Una', 'Vane', 'Wyn', 'Yarrow', 'Bess', 'Corm', 'Dilly', 'Esk', 'Faro', 'Gethin', 'Hanne', 'Ivo', 'Jem', 'Kilda', 'Lotte', 'Morrow', 'Nessa', 'Ostin', 'Prue', 'Rook'];
const ROLE = ['the carter', 'the tinker', 'the shepherd', 'the miller\'s girl', 'the old soldier', 'the cooper', 'the herb-wife', 'the pedlar', 'the ferryman', 'the novice', 'the chandler', 'the drover', 'the trapper', 'the scribe', 'the well-digger', 'the net-mender'];
const NPC = s => { const f = pk(FIRST, s), r = pk(ROLE, s + 'r'); return { name: `${f}`, title: r.replace(/^the /, ''), full: `${f} ${r}`, kind: pk(['villager0', 'villager1', 'villager2'], s + 'k') }; };
const LEADER = (m, s) => pk([`Old ${m}`, `The Big ${m}`, `${m} Packleader`, `The Scarred ${m}`, `${m} Ringleader`], s);
const QUARRY = (m, s) => pk([`The ${m} That Got Away`, 'Old Notch', 'One-Ear', `The Grey ${m}`, 'Limping Tom', 'Scar'], s);

// ---------- what each old quest can become ----------
const FROM = {
  kill: ['defend', 'escort', 'sabotage', 'rescue', 'turret', 'build', 'track', 'persuade', 'disguise', 'stealth'],
  collect: ['track', 'useitem', 'rescue', 'deliver', 'investigate', 'transform'],
  inspect: ['puzzle', 'investigate', 'useitem'],
};
const HUMAN_ONLY = new Set(['persuade', 'disguise', 'stealth']);
const BEAST_ONLY = new Set(['transform']);

// ---------- the templates ----------
// each returns { obj, name, text, done } from c = { q, g (giver name), m (one mob's name), ms (plural), item, s (seed) }
const T = {
  escort: c => { const n = NPC(c.s); return { obj: { npc: { name: n.name, title: n.title, kind: n.kind } },
    name: pk([`See ${n.name} Home`, `${n.name}'s Long Walk`, `Walk ${n.name} Back`], c.s),
    text: pk([`${n.full} went out past the ${c.ms} this morning and hasn't come back. I'd go myself, but I'm the one who'd get eaten. Bring ${n.name} home.`, `${n.name} is stuck out there with the ${c.ms} between us. I don't need the ${c.ms} dead. I need ${n.name} back.`, `There's someone out by the ${c.ms} who's too frightened to move. ${n.name}, ${n.title}. Walk with them. Stay close. They'll come at you on the road.`], c.s),
    done: pk([`${n.name}'s back, and talking. Too much, honestly. Thank you.`, `Home in one piece. That's a better day than most.`, `They made it. I'll stop pacing now.`], c.s) }; },
  defend: c => { const n = NPC(c.s); return { obj: { n: 3, npc: { name: n.name, title: n.title, kind: n.kind }, leader: LEADER(c.m, c.s) },
    name: pk([`Hold Against the ${c.ms}`, `${n.name}'s Long Night`, `Stand with ${n.name}`], c.s),
    text: pk([`The ${c.ms} come at ${n.name}'s place every night now. ${n.name}'s staying put, out of stubbornness. Stand with them till it's over.`, `You could go and kill ${c.ms} all day, and they'd still come. Better to be where they're going. ${n.name} will be there.`, `${n.full} won't leave. So someone has to stand next to them while the ${c.ms} try. That's you.`], c.s),
    done: pk([`Still standing. Both of you. Good.`, `They stopped coming. They'll start again, but not tonight.`, `${n.name} says you can stay for supper. That's a high honour.`], c.s) }; },
  turret: c => { const th = pk(['the old ballista', 'the wall crossbow', 'the bolt-thrower', 'the heavy crossbow'], c.s); return { obj: { n: 3, thing: th.replace(/^the /, ''), leader: LEADER(c.m, c.s) },
    name: pk([`Bolts for the ${c.ms}`, `Somebody Wind the Crank`, `Long Shots at the ${c.ms}`], c.s),
    text: pk([`There's ${th} out by the ${c.ms}' ground. Nobody here can aim it. Go and aim it.`, `Walking out to fight the ${c.ms} one at a time is a fine way to die tired. Use ${th}. That's what it's for.`, `We built ${th} for exactly this. Then we forgot how to use it. You look like you'd know.`], c.s),
    done: pk([`They broke. Nothing breaks a ${c.m} like a bolt the size of a fencepost.`, `Good shooting. I'll pretend I saw all of it.`, `That'll keep them off the road for a while.`], c.s) }; },
  build: c => { const th = pk(['the watch-fire', 'the palisade', 'the signal mast', 'the footbridge', 'the beacon'], c.s); return { obj: { n: 3, thing: th },
    name: pk([`Raise ${th.replace(/(^|[ -])\w/g, x => x.toUpperCase()).replace(/^The /, 'the ')}`, `Hammer and Nails`, `Build It Anyway`], c.s),
    text: pk([`I want ${th} up by the ${c.ms}. They'll try to knock it down while you're building it. Build it anyway.`, `Killing ${c.ms} is a hobby. ${th.replace(/^\w/, x => x.toUpperCase())} is a solution. Help put it up.`, `We had ${th} once. The ${c.ms} pulled it down. Put it back, and stand by it while it goes up.`], c.s),
    done: pk([`It's up. It'll stay up, if anyone keeps an eye on it.`, `Look at that. Something we built that's still standing.`, `Good work. Not pretty. Good.`], c.s) }; },
  sabotage: c => ({ obj: { n: 3, thing: `${c.m} stores` },
    name: pk([`Kindling for the ${c.ms}`, `Ruin the ${c.m} Stores`, `A Loud Afternoon`], c.s),
    text: pk([`The ${c.ms} have a stash out there. Food, tools, whatever they've stolen. Blow it up, then walk away fast.`, `I don't want them dead. I want them hungry. Find their stores and plant these charges. Three should do.`, `Every ${c.m} out there eats from the same pile. Take the pile away.`], c.s),
    done: pk([`I heard it from here. They'll be moving on, I expect.`, `That was loud. Good loud.`, `No stores, no reason to stay. Thank you.`], c.s) }),
  rescue: c => { const a = NPC(c.s + 'a'), b = NPC(c.s + 'b'); return { obj: { n: 2, npc: { names: [a.name === b.name ? a.name + ' the elder' : a.name, b.name] } },
    name: pk([`Cages Among the ${c.ms}`, `Get ${a.name} Out`, `Two Missing`], c.s),
    text: pk([`The ${c.ms} took two of ours. Not killed. Took. There are cages. Open them and bring our people out.`, `${a.name} and ${b.name} went missing by the ${c.ms}. I've seen the cages from the hill. Go and open them.`, `Two people in cages, out where the ${c.ms} are. That's the whole job. It's enough.`], c.s),
    done: pk([`Both of them. Out, and complaining. Thank you.`, `They're safe. I'll keep them in tomorrow, if I have to sit on them.`, `Two people home who wouldn't be. That's a good day's work.`], c.s) }; },
  track: c => { const qu = QUARRY(c.m, c.s); return { obj: { n: 7, quarry: qu },
    name: pk([`Hunting ${qu}`, `On the Trail of ${qu}`, `Read the Ground`], c.s),
    text: pk([`It's not the ${c.ms}. It's one ${c.m}, and we call it ${qu.replace(/^The /, 'the ')}. Find its trail, follow it, finish it.`, `Ten ${c.ms} or one bad one: I know which I'd rather. Follow the marks. They lead to ${low(qu)}.`, `You can kill every ${c.m} in the land and miss the one that matters. Find the tracks. Follow them to the end.`], c.s),
    done: pk([`That's the one. The rest will calm down now.`, `Good tracking. Better than mine.`, `One beast, found and finished. That's how it's done.`], c.s) }; },
  deliver: c => { const n = NPC(c.s), it = (c.item || pk(['warm bread', 'a sealed letter', 'medicine', 'a basket of eggs'], c.s)).toLowerCase(); return { obj: { n: 1, item: it, npc: { name: n.name, title: n.title, kind: n.kind } },
    name: pk([`Quick, to ${n.name}`, `${n.name} Is Waiting`, `Running Late`], c.s),
    text: pk([`${n.full} needs ${it} and needs it now. The ${c.ms} are between you and them. Don't stop to fight. Run.`, `Take ${it} to ${n.name}. Quickly. Things go off, and so do people.`, `I'd ask someone else, but they're all slower than you. ${it.replace(/^\w/, x => x.toUpperCase())}, to ${n.name}. No dawdling.`], c.s),
    done: pk([`In time. Just. Thank you.`, `${n.name} sent word: it got there. You ran well.`, `That's done. You can breathe now.`], c.s) }; },
  useitem: c => c.on === 'mob' ? { obj: { n: 4, on: 'mob', item: pk(['a weighted net', 'a sack of salt', 'a snare', 'a sleeping-powder'], c.s), verb: pk(['Throw the net', 'Salt it', 'Snare it', 'Dust it'], c.s), doneText: pk(['Caught', 'Got it', 'Down'], c.s) },
    name: pk([`Catch a ${c.m}`, `${c.ms}, Alive`, `Catch, Don't Kill`], c.s),
    text: pk([`I don't want dead ${c.ms}; I've got plenty of those. I want four alive. Use this on them. Quietly.`, `Kill them and they're no use to me. Catch four ${c.ms} and I'll learn something.`, `You've a weapon. Put it away. Take this instead and catch me four ${c.ms}.`], c.s),
    done: pk([`Four. Alive, and furious about it. Perfect.`, `They're in the pens. I'll study them. They'll hate it.`, `Good. Now I can find out what's wrong with them.`], c.s) }
    : { obj: { n: c.tag ? 3 : 4, item: pk(['a lamp-taper', 'a ward-charm', 'a pot of tar', 'a jar of salt'], c.s), verb: pk(['Light it', 'Hang the charm', 'Tar it', 'Salt it'], c.s), thing: pk(['An old marker', 'A cold beacon', 'A waystone', 'A boundary post'], c.s) },
    name: pk([`Walk the Bounds`, `Old Markers`, `Making the Rounds`], c.s),
    text: pk([`The old markers keep the ${c.ms} back, if anyone keeps them up. Nobody has. Take this and see to them.`, `Walk out to the markers and see to each one. It's dull work. Dull work keeps people alive.`, `There are old posts out there. Our grandparents put them up, and they knew things. Mend them.`], c.s),
    done: pk([`All done. The ${c.ms} will keep their distance now. Mostly.`, `Good. Somebody's finally done the rounds.`, `Thank you. I can sleep a bit easier.`], c.s) },
  puzzle: c => ({ obj: { n: 4, thing: pk(['old stones', 'shrine-lamps', 'standing stones', 'bell-posts'], c.s) },
    name: pk([`In the Right Order`, `The Old Way`, `Count Them Out`], c.s),
    text: pk([`The old stones out there do something if you light them the right way. Wrong way and you'll know. The order's written on the first one, if you look.`, `My gran knew the order. I don't. Somebody has to. Go and work it out.`, `Four stones, one right way round. Whoever made them wanted you to think first. So think.`], c.s),
    done: pk([`They're all lit. I'd forgotten what that looked like.`, `You got it. I was sure you'd blow yourself up.`, `That's how they're meant to be. Thank you.`], c.s) }),
  investigate: c => ({ obj: { n: 3 },
    name: pk([`Who Did It`, `Questions about the ${c.ms}`, `A Small Mystery`], c.s),
    text: pk([`Something's not right out by the ${c.ms}. Things missing, things moved. Look around, find what you find, and tell me who.`, `Everyone says it was the ${c.ms}. I don't think it was. Look for yourself and tell me who it really was.`, `I could guess. I'd rather know. Look at what's out there and give me a name.`], c.s),
    done: pk([`So that's who. I'll have a word with them.`, `Huh. I wouldn't have guessed. Good work.`, `Now we know. Knowing is half of it.`], c.s) }),
  persuade: c => { const n = NPC(c.s); return { obj: { n: 1, npc: { name: n.name, title: c.m, kind: 'bandit' } },
    name: pk([`A Word with ${n.name}`, `Talk ${n.name} Down`, `Reason with the ${c.ms}`], c.s),
    text: pk([`The ${c.ms} answer to someone. ${n.name}, they call them. Go and talk to ${n.name}. If talking doesn't work, well. You've got the other thing.`, `I'd rather nobody died over this. Find ${n.name}, the one the ${c.ms} listen to, and talk them out of it.`, `${n.name} leads that lot. Maybe they can be talked to. Maybe not. Find out.`], c.s),
    done: pk([`They've gone, and nobody's dead. That's the best kind of ending.`, `However you did it, it worked. Thank you.`, `Talked round. Or frightened round. Either way.`], c.s) }; },
  disguise: c => ({ obj: { n: 1, thing: `A ${c.m}'s coat and hood`, goal: pk(['Their orders', 'Their ledger', 'Their map', 'Their plans'], c.s), verb: 'Take it' },
    name: pk([`In a ${c.m}'s Coat`, `Dress the Part`, `Walk Right In`], c.s),
    text: pk([`The ${c.ms} wear their own colours. Wear them too. Walk into their camp like you belong, take what they're planning from, and walk out.`, `I don't want a fight. I want to know what they're up to. Dress like one of them and go and find out.`, `They don't look at faces, only coats. Here's a coat.`], c.s),
    done: pk([`Now we know what they're planning. They don't know we know. Lovely.`, `You walked in and out. I'd never have the nerve.`, `That's worth more than a hundred dead ${c.ms}.`], c.s) }),
  stealth: c => ({ obj: { n: 1, goal: pk(['Their orders', 'Their strongbox', 'The stolen goods', 'Their maps'], c.s), verb: 'Take it' },
    name: pk([`Quietly Among the ${c.ms}`, `Unseen`, `In and Out`], c.s),
    text: pk([`The ${c.ms} have something of ours in their camp. Get it back without them seeing you. Watch where they're looking.`, `Don't fight. Don't be seen. Just take it and come back.`, `I need it gone and them none the wiser. Can you be quiet? Prove it.`], c.s),
    done: pk([`Not a whisper. Good.`, `Got it, and nobody saw. Perfect.`, `That's the quietest thing anyone's done for me in years.`], c.s) }),
  transform: c => ({ obj: { n: 3, thing: `A ${c.m} hide and a bit of musk`, verb: 'Put on the hide' },
    name: pk([`One of the ${c.ms}`, `In ${c.m} Skin`, `Listen Close`], c.s),
    text: pk([`You want to know why the ${c.ms} are acting strange? Be one. Wear this, walk among them, listen. Don't hit anything.`, `Beasts talk, if you're one of them. Put this on and go and listen.`, `I need to know where the ${c.ms} go and why. Here's a way to find out that doesn't involve a sword.`], c.s),
    done: pk([`So that's what's going on. You smell terrible.`, `I'll set traps where you said. Wash first.`, `Good. Now I know. Go and have a bath.`], c.s) }),
};

// ---------- deciding ----------
function mobsOf(o) { return [...(o.kill || o.collect || [])].filter(k => MOBS[k]); }
function choose(q, last) {
  const o = q.obj, was = o.collect ? 'collect' : o.inspect && !o.kill ? 'inspect' : 'kill';
  const ms = mobsOf(o), human = ms.some(k => MOBS[k].human), beast = ms.some(k => MOBS[k].beast);
  let opts = FROM[was].filter(t => (!HUMAN_ONLY.has(t) || human) && (!BEAST_ONLY.has(t) || beast));
  if (!ms.length) opts = opts.filter(t => !['useitem', 'transform', 'disguise', 'stealth', 'persuade'].includes(t) || (t === 'useitem' && was === 'inspect'));
  if (q.obj.dungeon) opts = opts.filter(t => ['defend', 'track', 'rescue', 'sabotage', 'puzzle', 'investigate'].includes(t));
  if (!opts.length) opts = ['defend'];
  let t = pk(opts, q.id);
  if (t === last && opts.length > 1) t = opts[(opts.indexOf(t) + 1 + (hash(q.id + 'x') % (opts.length - 1))) % opts.length];
  return { t, was, ms };
}
function rewriteOne(q, last) {
  const { t, was, ms } = choose(q, last);
  const m = ms.length ? MOBS[ms[0]].name.replace(/^The /, '') : 'Beast';
  const c = { q, g: GIVERS[q.giver]?.name || '', m: ms.length ? m : 'Beast', ms: ms.length ? plural(m) : 'Beasts', item: q.obj.item, s: q.id, tag: q.obj.inspect, on: was === 'collect' ? 'mob' : null };
  const w = T[t](c);
  const n = q.obj.n;
  rw(q.id, { t17: t, ...w.obj }, { name: w.name, text: w.text, done: [w.done] });
  q.side17 = true; q.oldN17 = n;
  return t;
}

// ---------- the pass ----------
// Each land keeps 15% of its side quests and 30% of its dailies as the old kind, rounded down,
// shared out across that land's givers in turn so no one giver loses all of theirs.
export const SIDE17 = { kept: [], rewrote: [] };
function run() {
  const groups = {};
  for (const q of QUESTS) {
    if (q.story || q.r17 || !q.obj) continue;
    if (q.fest && q.daily) continue;   // the festival games stay games
    const fixed = !!q.obj.gather;   // the trade-teaching quests stay as they are, and count against the land's share
    if (!fixed && !isGrind(q.obj)) continue;
    const z = QZ17[q.id] || 'giver:' + q.giver, g = q.daily ? 1 : 0, k = z + '|' + g;
    const G = (groups[k] = groups[k] || { z, g, grind: [], fixed: 0 });
    if (fixed) G.fixed++; else G.grind.push(q);
  }
  for (const k in groups) {
    const G = groups[k];
    const total = ZTOT17[G.z]?.[G.g] ?? QUESTS.filter(q => q.giver === G.z.slice(6) && !q.story && !!q.daily === !!G.g).length;
    const keep = Math.max(0, Math.floor((G.g ? KEEP.daily : KEEP.side) * total) - G.fixed);
    const byG = {};
    for (const q of G.grind.slice().sort((a, b) => (b.obj.dungeon ? 1 : 0) - (a.obj.dungeon ? 1 : 0) || (b.obj.anyMin ? 1 : 0) - (a.obj.anyMin ? 1 : 0) || hash(a.id) - hash(b.id))) (byG[q.giver] = byG[q.giver] || []).push(q);
    const lists = Object.keys(byG).sort((a, b) => hash(a) - hash(b)).map(g => byG[g]);
    const kept = new Set();
    for (let i = 0; kept.size < keep && lists.some(l => l.length > i); i++) for (const l of lists) { if (kept.size >= keep) break; if (l[i]) kept.add(l[i]); }
    const last = {};
    for (const q of G.grind) {
      if (kept.has(q)) { SIDE17.kept.push(q.id); continue; }
      try { last[q.giver] = rewriteOne(q, last[q.giver]); SIDE17.rewrote.push(q.id); } catch (e) { console.warn('rw17side', q.id, e); }
    }
  }
}
// ---------- the festivals: everyone's out of doors, so the work is in the square ----------
const FEST17 = {
  midsummer: { item: 'a bundle of ribbon', verb: 'Tie the ribbons', thing: 'A bare maypole post', n: 5, kind: 'beacon14',
    text: "Never mind who stole the ribbons. I've bought new ones, and they're not going to tie themselves. Every post round the square wants dressing before the dancing starts. Off you go.",
    done: "Look at that. It looks like a fair. It looks like my fair." },
  dead: { item: 'a stub of grave-wax', verb: 'Light a candle', thing: 'A grave with no candle', n: 5, kind: 'beacon14',
    text: "There are dead nobody remembers, dear. Their candles go out first. Take these and light one at every grave that's gone dark. Say a name if you know one. Say any name if you don't.",
    done: "Every one lit. Somebody remembered them tonight. That was you." },
  harvest: { item: 'a sickle and a sack', verb: 'Glean the sheaf', thing: 'A sheaf the reapers missed', n: 5, kind: 'cache14',
    text: "The reapers have been and gone, and they've left half of it standing as usual. Glean what's left in the fields round the square. Nothing goes to waste at harvest.",
    done: "Good sacks, those. The ovens will be going all night." },
  wintereve: { item: 'a silver bell', verb: 'Hang the bell', thing: 'A bare wintertree', n: 5, kind: 'beacon14',
    text: "The goblins took the bells, so I've had new ones made, and I'm not paying for a third lot. Hang one on every wintertree round the square. High up, where little hands can't reach.",
    done: "Listen to that. Now it sounds like Wintereve." },
};
function festivals() {
  for (const q of QUESTS) {
    if (!q.fest || q.daily || !q.obj?.collect || q.r17) continue;
    const F = FEST17[q.fest]; if (!F) continue;
    rw(q.id, { t17: 'useitem', n: F.n, item: F.item, verb: F.verb, thing: F.thing, kind: F.kind, mobs: [] }, { text: F.text, done: [F.done] });
    q.obj.mobs = null; SIDE17.rewrote.push(q.id);
  }
}
festivals();
run();
