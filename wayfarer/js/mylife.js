// Wayfarer: your own life (Build 11.1). Everyone in the game has a life made of moments. Now you do too. On the
// last page of New Game you choose three things from the same pool the people are rolled from: where you grew up,
// what happened when you were young, and what happened after. Leave any of them to be rolled. In talk you can tell
// a person about yourself, one thing at a time. Somebody who lived the same thing, or something near it, answers
// differently from somebody who did not, and trusts you more for it. A save made before this build rolls a life
// the first time you tell anyone anything.
import { S, X } from './core.js';
import * as R from './rules.js';
import { MOMENTS, lifeOf } from './lives.js';
import { NPCS } from './people.js';
import { story, randomName } from './lifestory.js';
export { story as lifeStory };

export const MINE = {
  1: [['1a', 'A fire, when you were small'], ['1b', 'A childhood on the water'], ['1c', 'Brought up by the temple'], ['1d', 'A big family and not enough to eat'], ['1e', 'Brought up by your grandmother'], ['1f', 'A family that had money once'], ['1g', 'A childhood with the herd'], ['1h', 'A childhood among soldiers']],
  3: [['3a', 'Taken by bandits'], ['3c', 'Held for ransom'], ['3d', 'Years at sea'], ['3e', 'Someone you loved'], ['3f', 'The war'], ['3g', 'Vows you took'], ['3h', 'The dice'], ['3i', 'A beast you killed']],
  5: [['5a', 'A marriage'], ['5c', 'A friend, and a betrayal'], ['5d', 'A child you buried'], ['5e', 'The year you lost everything'], ['5f', 'Something you saw on the road'], ['5g', 'A stranger on the road'], ['5h', 'Faith you lost']],
};
const HEAD = { 1: 'Where you grew up', 3: 'When you were young', 5: 'What came after' };
const labelOf = id => MINE[+id[0]].find(m => m[0] === id)?.[1] || MOMENTS[id]?.chip || id;
const roll = (slot, rnd = Math.random) => { const l = MINE[slot].filter(m => MOMENTS[m[0]]); return l[(rnd() * l.length) | 0][0]; };
export function myLife() { if (!S.myLife?.ids?.length) { let h = 2166136261; for (const c of String(S.name) + (S.seed || 1)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000; S.myLife = { ids: [1, 3, 5].map(s => roll(s, rnd)), rolled: 1 }; } return S.myLife; }

// ---------- New Game ----------
{ const h0 = X.newWorldHtml, a0 = X.newWorldApply, n = s => MINE[s].length, rnd = s => 1 + ((Math.random() * n(s)) | 0);
  // Build 11.5: every choice is made (rolled if you leave it), so the story can be told as you choose. "Roll it for
  // me" rolls a new one on the spot. The story of the three shows on the left (above, on a phone).
  X.newWorldHtml = cr => { for (const s of [1, 3, 5]) if (!cr['my' + s]) cr['my' + s] = rnd(s); lastCr = cr; setTimeout(showStory, 0);
    return `<p class="dim" style="margin-top:12px">Your life so far. Each choice changes the story of the ones after it. People can be told about it, and some of them have lived the same thing.</p>${[1, 3, 5].map(s => `<p class="dim" style="margin-top:8px">${HEAD[s]}</p><div class="chips"><button data-a="set" data-k="my${s}" data-id="${rnd(s)}">Roll it for me</button>${MINE[s].map((m, i) => `<button class="${cr['my' + s] === i + 1 ? 'on' : ''}" data-a="set" data-k="my${s}" data-id="${i + 1}">${m[1]}</button>`).join('')}</div>`).join('')}${h0?.(cr) || ''}`; };
  X.newWorldApply = cr => { const r = a0?.(cr); const ids = [1, 3, 5].map(s => cr['my' + s] ? MINE[s][cr['my' + s] - 1][0] : roll(s)); S.myLife = { ids, story: story(ids, S.people) }; hideStory();
    R.journal(`Your life so far. ${S.myLife.story.join(' ')}`); return r; }; }
let lastCr = null, storyIv = 0;
const esc = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
function hideStory() { document.getElementById('lifeStory')?.remove(); clearInterval(storyIv); storyIv = 0; }
function showStory() { const cr = lastCr; if (!cr || !document.getElementById('crName')) return hideStory();
  let d = document.getElementById('lifeStory'); if (!d) { d = document.createElement('div'); d.id = 'lifeStory'; document.body.appendChild(d); }
  const wide = innerWidth > 760; d.style.cssText = `position:fixed;z-index:60;${wide ? 'left:16px;top:16px;bottom:16px;width:min(420px,36vw)' : 'left:8px;right:8px;top:8px;max-height:40vh'};overflow:auto;padding:14px 16px;border-radius:10px;background:rgba(14,20,24,.86);color:#e8e2d0;font-size:14px;line-height:1.5;box-shadow:0 4px 20px rgba(0,0,0,.4)`;
  const ids = [1, 3, 5].map(s => MINE[s][cr['my' + s] - 1][0]), p = story(ids, cr.people), L = s => MINE[s][cr['my' + s] - 1][1];
  d.innerHTML = `<div style="font-size:16px;margin-bottom:6px;color:#f3d98a">Your story</div>${[1, 3, 5].map((s, i) => `<div style="color:#9fb8b0;font-size:12px;margin-top:10px">${HEAD[s]}: ${esc(L(s))}</div><p style="margin:4px 0 0">${esc(p[i])}</p>`).join('')}`;
  if (!storyIv) storyIv = setInterval(() => { if (!document.getElementById('crName')) hideStory(); }, 400);
  const nb = document.getElementById('crRandName'); if (nb && !nb.dataset.on) { nb.dataset.on = 1; nb.onclick = e => { e.preventDefault(); e.stopPropagation(); const i = document.getElementById('crName'); if (i) { i.value = randomName(cr.people, cr.female); cr.name = i.value; } }; } }

// ---------- telling people ----------
const SAME = ['That happened to me as well. I do not often meet someone who knows what it is like from the inside. You do not have to explain any of it to me.', 'I have my own version of the same thing, and I have carried it for a long time. It is strange to hear it told back to me by somebody else. I am glad that you told me.'];
const NEAR = ['I know something of that, though mine went differently from yours. It is not a thing people here talk about. Thank you for trusting me with it.', 'Something close to that happened in my own life. I will not say that I know how it was for you, but I know the shape of it.'];
const PLAIN = ['Thank you for telling me that. Most people who come through here say nothing about themselves at all, and then they are gone.', 'I did not know that about you. It makes you easier to talk to, knowing a little of where you have been.', 'That is a good deal to carry about with you. I will not repeat it. People here repeat things, but I will not repeat that.'];
const COLD = ['I did not ask you about your life. Keep it for somebody who wants to hear it.'];
const untold = k => { const t = S.npc[k]?.life?.me || {}; return myLife().ids.filter(id => !t[id]); };
function tellMine(e, id) { const k = e.key, n = e.npc, st = S.npc[k] = S.npc[k] || {}; const lf = st.life = st.life || { dug: 0, rev: {}, asked: {}, said: [] }; lf.me = lf.me || {}; if (lf.me[id]) return { lines: ['You have told me that already. I have not forgotten it.'] };
  if (R.dispOf(n) < 30) return { lines: COLD }; lf.me[id] = 1; const L = lifeOf(k) || { ids: [] }, mine = MOMENTS[id]?.tags || [], bump = d => { st.disp = Math.max(-60, Math.min(60, (st.disp || 0) + d)); };
  const pick = a => a[(k.length + id.charCodeAt(1) + Object.keys(lf.me).length) % a.length];
  if (L.ids.includes(id)) { bump(8); (S.world.lifeKnown = S.world.lifeKnown || {})[k] = { ...(S.world.lifeKnown[k] || {}), [id]: 1 }; return { lines: [pick(SAME)] }; }
  if (L.ids.some(o => (MOMENTS[o]?.tags || []).some(t => mine.includes(t)))) { bump(5); return { lines: [pick(NEAR)] }; }
  bump(2); return { lines: [pick(PLAIN)] }; }
{ const c0 = X.lifeExtraChips, s0 = X.lifeExtraSay;
  X.lifeExtraChips = e => { const out = [...(c0?.(e) || [])]; if (e.npc && !e.hailed && !(lifeOf(e.key) || {}).none) { const u = untold(e.key); if (u.length) out.push({ t: 'Tell them: ' + labelOf(u[0]), say: 'x:me:' + u[0] }); } return out; };
  X.lifeExtraSay = (e, s) => { const m = /^x:me:(\w+)$/.exec(s); return m ? tellMine(e, m[1]) : s0?.(e, s) ?? null; }; }
X.myLifeTest = { MINE, myLife, tellMine, untold, labelOf };

// ---------- Build 11.8: your story in what people say ----------
// What you have told anyone gets round the town, and a few people notice things about you the first time you meet.
const GOSSIP = { '1a': 'lost their family in a fire as a child', '1b': 'grew up on a river boat', '1c': 'was brought up by the temple', '1d': 'comes from a big family that never had enough', '1e': 'was brought up by a grandmother', '1f': 'comes from a family that had money once', '1g': 'grew up with the herds on the high pastures', '1h': 'grew up in the baggage train of an army',
  '3a': 'was taken by bandits when they were young', '3c': 'was held for ransom once, in a cellar', '3d': 'spent years at sea', '3e': 'lost someone they loved, a long time ago', '3f': 'fought in the war', '3g': 'took holy vows once, and left them', '3h': 'lost everything at dice once', '3i': 'killed some great beast alone',
  '5a': 'buried a husband or a wife', '5c': 'was sold out by a friend', '5d': 'buried a child', '5e': 'lost everything they had in one year', '5f': 'saw something on the road they will not talk about', '5g': 'was told their future by a stranger on the road', '5h': 'has lost their faith' };
const told = () => { const out = new Set(); for (const k in S.npc) for (const id in S.npc[k]?.life?.me || {}) out.add(id); return [...out]; };
{ const r0 = X.rumor; X.rumor = () => { const t = told().filter(id => GOSSIP[id]); if (t.length && Math.random() < .14) { const id = t[(Math.random() * t.length) | 0]; return `They say the newcomer, ${S.name}, ${GOSSIP[id]}. ${['I would not ask them about it.', 'People are kinder to them since.', 'You would not think it to look at them.'][(Math.random() * 3) | 0]}`; } return r0?.(); }; }
// Build 12.8: "What do you know about me?" from someone you have told nothing: what they make of your people, and what
// is going round about you (what you have told anyone, as gossip). Each people is seen differently. Officials and
// anyone who does not trust you keep the gossip to themselves.
const SEEN = {
  human: ['You are a stranger here. Most people arrive with a reason, and I have not heard yours.', 'You came up the Kingsroad like everyone else. That is the whole of what I know, and I do not mind.', 'Nobody here knows your family, which is either a fresh start or something you are running from.'],
  grael: ['You are stone-born. People here have not had many of your kind through, and they watch you because of it.', 'The Grael I have known kept their word and kept their temper. I am waiting to see which of those you are.', 'There is fire in your chest and the old folk here remember what fire did in the war. Do not take the looks to heart.'],
  varr: ['You have the horns. Some here remember what the druids bred your people for, and not all of them have forgiven it.', 'The Varr I have met were plain-spoken and quick to take offence. You seem the first, so far.', 'Children here will stare at the horns. Their parents stare too, they are only better at hiding it.'],
  sallow: ['You are Sallow. Some people here will not sit at a table with you. I am not one of them, but I know who is.', 'The Sallow were thralls once, and people remember whose. That is not your fault, and they will treat you as if it were.', 'You look like someone who has been told to leave a lot of places. You can stay here, as far as I am concerned.'],
};
const told2 = () => { const out = new Set(); for (const k in S.npc) for (const id in S.npc[k]?.life?.me || {}) out.add(id); return [...out]; };
const hS2 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
X.aboutMe = (e, T = 50) => { const pool = SEEN[S.people] || SEEN.human, lines = [pool[hS2(e.key) % pool.length]];
  const official = !!(e.npc?.guard || /warden|watch|captain|clerk|priest|mayor|teller|lieutenant|admiral/i.test(e.npc?.title || e.npc?.name || ''));
  const t = told2().filter(id => GOSSIP[id]); if (t.length && T >= (official ? 55 : 30)) { const id = t[hS2(e.key + 'g') % t.length]; lines.push(`People say you ${GOSSIP[id]}. ${T >= 55 ? 'I do not hold it against you.' : 'I do not know if that is true.'}`); }
  else if (t.length) lines.push(official ? 'Anything else is talk, and I do not repeat talk.' : 'I have heard things. I keep them to myself until I know you better.');
  else lines.push('You have told me nothing of yourself, and nobody else has anything to tell.');
  return lines; };
X.aboutMeTest = { SEEN };
const NOTICE = [
  [/Keeper of|Temple|Chapel|Priest|Sister|Brother|Choir/, { '1c': 'You stand like someone who was brought up in a temple. The sisters teach that, without meaning to.', '3g': 'You bow your head like someone who once took vows. I will not ask what happened.', '5h': 'You stay near the door, the way people do who used to believe.' }],
  [/Watch|Gate|Captain|Company|Armory|Sheriff|Deputy/, { '1h': 'You watch a room like someone who grew up in an army camp. Back to the wall, eyes on the door.', '3f': 'You were in the war. I can always tell. It is in how people stand when a door bangs.' }],
  [/Fish|Net|harbour|Kestrel|Quay|Chandler|Rope|Dunmere/, { '3d': 'You walk like someone who has spent years on a deck. The land still moves a little for you, does it not?', '1b': 'You have river hands. I would know them anywhere.' }],
  [/Farm|Pasture|Hollin|beast-warden|Hunter/, { '1g': 'You look at the sky like a herder does, before you look at anything else.', '3i': 'You carry yourself like someone who has killed something bigger than a wolf.' }],
];
{ const g0 = X.greet; X.greet = k => { const base = g0?.(k); const n = NPCS[k], st = S.npc[k]; if (!n || st?.met || !S.myLife?.ids) return base;
  const t = `${n.title || ''} ${n.name}`; for (const [re, m] of NOTICE) if (re.test(t)) for (const id of S.myLife.ids) if (m[id]) { const g = base || (n.greet || [''])[0]; return `${g} ${m[id]}`.trim(); } return base; }; }
