// Wayfarer: things people say that you can ask about (Build 13.0). Rod highlighted the words in replies that needed an
// answer (his talk log, 11 December, read from his save): Watchwoman Ferris on the gate, the road, the square, standing,
// watching, the town, hard work, the granary, the Kingsroad and the toll; Warden Ilse on the Ferris debt, being busy, the
// Watch's debts; Sister Maren on the Law, the Four, prayers, work and the hour. Each of these is now a key word: it shows
// in any reply from someone who would know about it, and asking gets an answer. Some say more once they trust you.
//   who: 'watch' (the Watch), 'temple' (the temple), 'halwick' (anyone in Halwick), or a list of people.
//   a: what they say. t: what they say instead once they trust you (liking 70 or more).
// Written straight.
import { S, X } from './core.js';
import * as R from './rules.js';
import { NPCS } from './people.js';

export const TOPICS = [
  // ---- the Watch: Ferris and the rest ----
  { id: 'southgate', re: /\bSouth Gate\b/i, who: 'watch', a: ['The South Gate is the way in from the Kingsroad. Everyone who comes up from the south passes me, and I look at every one of them. Most are farmers. Some are not.'], t: ['I have had the South Gate eleven years. They put the new ones on the north gate, where nothing happens, and the ones they trust on the south. I tell myself that.'] },
  { id: 'gate', re: /\bgates?\b/i, who: 'watch', a: ['Three gates: south, east and north. The south sees the most traffic and the most trouble. We close them at dark and open them at first light, and anyone who wants in between has to give the Watch a reason.'] },
  { id: 'road', re: /\b(the )?road\b/i, who: 'watch', a: ['The Kingsroad runs south from the gate down to the coast road. We ride it to the first milestone and no further. Past that, you are on your own, and so are the wolves.'] },
  { id: 'square', re: /\bsquare\b/i, who: 'watch', a: ['The square is where the town meets, so it is where the town argues. Market days are the worst. Two people want the same goat, and then six people want the same goat.'] },
  { id: 'standing', re: /\bstanding\b|\bwatching\b/i, who: 'watch', a: ['Standing and watching is most of it. You learn who walks the same way every day, and then you notice the day they do not. That is the whole skill. Nobody believes me when I say so.'], t: ['I caught a cutpurse last spring because a woman who buys bread every morning did not buy bread. I asked her why. She had been robbed and was too ashamed to say. Watching. That is all it was.'] },
  { id: 'town', re: /\b(this|the) town\b/i, who: 'watch', a: ['Halwick is small enough that most of what goes wrong here, somebody saw. The trick is getting them to say so before it is too late to matter.'] },
  { id: 'tell', re: /\btell one of us\b|\btell\b(?= one)/i, who: 'watch', a: ['The Watch-house by the square, or whoever is on a gate. We write it down, whatever it is, and somebody looks into it. Not always quickly. But it gets looked into.'] },
  { id: 'hardwork', re: /\bhard work\b/i, who: ['g2'], a: ['My father said it. Work hard and the world sees you right. He worked hard all his life and the world saw him into a debt he never got out of.'], t: ['I believed him for a long time. I joined the Watch to prove him right. Some days I think I have. Most days I think I am still standing at the same gate he would have stood at, waiting to be noticed.'] },
  { id: 'trouble', re: /\btrouble\b/i, who: 'watch', a: ['Trouble here is mostly drink, debts and boundary stones. The rest comes up the road from somewhere else. If it is the second kind, come and find us before you deal with it yourself.'] },
  { id: 'findyou', re: /\bfind you\b/i, who: 'watch', a: ['We will. It is a small town, and we know every way out of it. People who think they can hide here learn otherwise in a day or two.'] },
  // ---- anyone in Halwick ----
  { id: 'kingsroad', re: /\bKingsroad\b/i, who: 'halwick', a: ['The Kingsroad was built for the old kings\' armies, which is why it is straighter than it needs to be. It runs from the north pass to the coast road, with Halwick in the middle of it.'] },
  { id: 'taxed', re: /\btax(ed|es)?\b|\btoll\b/i, who: 'halwick', a: ['There was a toll on every cart that came through, back when there was a king to pay it to. The toll house is the Watch-house now. My grandmother remembered paying it, and she never forgave the king for it.'] },
  { id: 'everybody', re: /\bEverybody knows everybody\b/i, who: 'halwick', a: ['It is true. You cannot buy a loaf here without three people knowing what kind. It means nobody goes hungry without someone noticing. It also means nobody can keep a secret for long.'] },
  { id: 'kindness', re: /\bkindness\b/i, who: 'halwick', a: ['Strangers say it as if it were a kindness, that everybody knows everybody. Sometimes it is. Sometimes it is just everybody knowing what you did, for the rest of your life.'] },
  { id: 'granary', re: /\b(the )?(old )?granary\b/i, who: 'halwick', a: ['The old granary stood behind the square. It burned nine years ago, at the start of winter, with the whole year\'s grain in it. Nobody ever said how it started. That winter was hard on everyone.'], t: ['People say it was a lamp knocked over. I have heard it said it was not, and who was owed money by whom. I would not repeat the names. Some of them are still here.'] },
  { id: 'fourpeople', re: /\bFour people\b/i, who: 'halwick', a: ['Four people died bringing sacks out. They went back in for one more each, and the roof came down. There is a stone for them in the temple yard. People still leave bread on it in winter.'] },
  { id: 'wrongcat', re: /\bWrong Cat\b/, who: 'halwick', a: ['Marta named it, after a story the Warden does not like told. Ask Wick for the story, if you want it. Do not ask the Warden.'] },
  // ---- Warden Ilse ----
  { id: 'ferrisdebt', re: /\bdebt\b|\bthe lot\b/i, who: ['ilse', 'g2'], a: ['The Ferris family had the big house down by the mill. Her father borrowed against it from Mott and Nephew to buy into a cart business, and the business went under in a year. The bank took the house.'], t: ['Ferris was twelve. She watched them carry the furniture out. She has never borrowed so much as a copper since, and she will not let anyone in the Watch run a tab at the Wrong Cat. Now you know why.'] },
  { id: 'family', re: /\bfamily\b/i, who: ['ilse'], a: ['Her mother went back to her own people in the Thornwild after the house went. Her father stayed, and drank, and died. Ferris stayed too. She joined the Watch the year she was old enough.'] },
  { id: 'busy', re: /\bBusy\b/i, who: ['ilse'], a: ['Eleven people to keep three gates, a square and a road, and a Vale full of things that should be dead and are not. I sleep when I can.'] },
  { id: 'more', re: /\bmore to tell\b/i, who: ['ilse'], a: ['I mean that the Vale is changing. The dead walking, the singing in the graveyard, the Folly. In a year it will have settled one way or another, and I will know which. I would rather not guess out loud.'], t: ['I mean that I asked for twenty more people and was given four. If what is coming comes, the Watch will not hold the Vale on its own. I would like to be wrong.'] },
  { id: 'debts', re: /\bdebts\b/i, who: ['ilse'], a: ['Every coin the Watch owes is written in the book in my office, and every one of them gets paid. If the Watch does not pay its debts, nobody in this town has any reason to pay theirs.'] },
  // ---- Sister Maren and the temple ----
  { id: 'letterlaw', re: /\bletter of the Law\b/i, who: 'temple', a: ['The Law was written down so that nobody could change it to suit themselves. Keeping the letter of it means doing what it says, not what I would like it to say. It is harder than it sounds.'], t: ['The letter of it is easy. The spirit of it is where I fail. I can tell you every article by heart and still not know what to do when a hungry child steals bread.'] },
  { id: 'fourfold', re: /\bFourfold Law\b/i, who: 'temple', a: ['Four articles. The first: the dead stay dead. The second: nobody binds more than four. The third: what the Law seals stays sealed. The fourth is the one people forget, and it is about keeping your word. The rest is commentary, and there is a great deal of commentary.'] },
  { id: 'thefour', re: /\b(the )?Four\b/, who: 'temple', a: ['The Four gave us the Law, one article each, and they keep us while we keep it. I do not claim to know more of them than that. People who claim to know more usually want something from you.'] },
  { id: 'prayers', re: /\bprayers?\b/i, who: 'temple', a: ['A prayer should be the length of a breath. If you need more than that, you are telling the Four something they already know.'] },
  { id: 'they', re: /\bthey prefer\b/i, who: 'temple', a: ['The Four, I mean. I have never had an answer in words, so I go by what seems to work. Short prayers seem to work.'] },
  { id: 'templework', re: /\bwork to do\b/i, who: 'temple', a: ['The sick to sit with, the dead to bury properly, the Law to read aloud on the first of every month whether anyone comes or not. Usually three people come. One of them is asleep.'] },
  { id: 'late', re: /\bit is late\b/i, who: 'halwick', a: ['Past the hour honest people are in bed. The Watch does its rounds every hour now, after dark. You would do well to be indoors before the next one.'] },
];
const BY = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const HALWICK = n => !!n && (n.faction === 'watch' || n.faction === 'temple' || n.faction === 'town' || /halwick/i.test(X.lifeOf?.(n.id)?.town || ''));
export function knows(t, e) { const n = e?.npc; if (!n) return false; if (Array.isArray(t.who)) return t.who.includes(e.key); if (t.who === 'watch') return n.faction === 'watch'; if (t.who === 'temple') return n.faction === 'temple'; if (t.who === 'halwick') return HALWICK(n); return false; }
// key words in a reply this person can answer: [start, end, say]
X.topicLinks = (text, e) => { const out = []; for (const t of TOPICS) { if (!knows(t, e)) continue; const m = t.re.exec(text); if (m) out.push([m.index, m.index + m[0].length, 't:' + t.id]); } return out; };
X.topicSay = (e, id) => { const t = BY[id]; if (!t) return null; if (!knows(t, e)) return { lines: ['I would not know about that. Ask someone who does.'], kind: 'refuse' }; const trusted = t.t && R.dispOf(e.npc) >= 70; const pool = trusted ? t.t : t.a; return { lines: [pool[(e.key.length + id.length) % pool.length]], kind: 'said' }; };
X.topicTrusty = id => !!BY[id]?.t;
export const COUNT = TOPICS.reduce((a, t) => a + t.a.length + (t.t?.length || 0), 0);
