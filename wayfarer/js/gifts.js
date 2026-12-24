// Wayfarer: gifts (Build 11.2). Rod: "Now that we have those answers, we can use them for the relationship building.
//   Bring them their favourite food or drink or items for their hobby, like in Fable."
// Everyone has a favourite food, a favourite drink and a pastime (talk3.js, FAV), and names them when asked.
//   Bring the thing itself and they are glad of it: a good deal of trust the first time, less after, one gift a day.
//   Once they have told you what they like, talk offers "Give them ..." when you are carrying it.
//   You can also type it ("I brought you some cider"), and guess: the right gift counts even if you never asked.
//   Anything else from the same shelves is taken kindly, for a little.
// The drinks and the pastime goods are new items. Inns sell the drinks; general traders sell the rest.
import { S, X } from './core.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { NPCS } from './people.js';
import { isChild, kid } from './kidtalk.js';
import { FAV, FAVL, favOf } from './talk3.js';
import { BUILDINGS } from './places.js';
import { landOf } from './world.js';
import { lifeOf } from './lives.js';

// ---------- the new things (the items themselves are in data.js) ----------
const DRINKS = [['d_cider', 6], ['d_mead', 3], ['d_milk', 4], ['d_wine', 2], ['d_tea', 6]], PLATE = [['f_grilled', 3], ['f_ham', 3], ['f_egg', 6], ['f_apple', 6], ['f_cheese', 4], ['f_pie', 3], ['f_roast', 3], ['f_smokedeel', 2]];
const GOODS = [['g_wood', 3], ['g_stones', 2], ['g_songs', 2], ['g_hooks', 4], ['g_seeds', 4], ['g_tales', 1], ['g_wool', 3], ['g_leaf', 3], ['g_skep', 1], ['g_paints', 1], ['g_strings', 3], ['g_spice', 3], ['g_thread', 4], ['g_millet', 4], ['g_dice', 2], ['g_ink', 2]];
const landAt = n => { const w = n.work; let p = null; if (w && w.cell === 'vale' && w.x != null) p = w; else { const b = BUILDINGS[(w?.cell || '').replace(/^in_/, '')] || BUILDINGS[n.home]; if (b) p = b; } return p ? landOf(p.x, p.z) : 'vale'; };
const LOCAL = L => { const f = FAVL[L]; return f ? [...f.food, ...f.drink].map(x => [x[1], 4]) : []; };      // an inn sells what its own land eats and drinks
for (const k in NPCS) { const n = NPCS[k]; if (!Array.isArray(n.sells)) continue; const has = id => n.sells.some(a => a[0] === id), add = L => { for (const [id, c] of L) if (ITEMS[id] && !has(id)) n.sells.push([id, c]); };
  if (has('f_ale')) { add(DRINKS); add(PLATE); } else if (/general|chandler|trader|store|pedlar/i.test(n.title || '')) { add(GOODS); if (/kiln|cinder/i.test(n.title || '')) add(LOCAL('east')); } }

// the other lands' buildings are not on the map until the world is made, so their inns (and general traders: the east has no inn) are stocked the first time anyone is spoken to
let localDone = false;
function localStock() { if (localDone) return; for (const k in NPCS) { const n = NPCS[k]; if (!Array.isArray(n.sells) || !n.sells.some(a => a[0] === 'f_ale' || a[0] === 'g_wood')) continue; const L = landAt(n); if (L === 'vale') continue; localDone = true; for (const [id, c] of LOCAL(L)) if (ITEMS[id] && !n.sells.some(a => a[0] === id)) n.sells.push([id, c]); } }

// ---------- what they say ----------
const GLAD = {
  food: ['You remembered. I told you that in passing and did not think you were listening. I will have this tonight, and I will think well of you while I do.', 'Is this for me? I have not had this in longer than I like to say. You did not have to do that. Thank you. I mean it.', 'Now that is a kindness. I can smell it from here. Sit a moment, if you have the time. Nobody brings me anything, as a rule.', 'You brought it all this way for me? I do not know what to say. I will not share it with anyone, I can tell you that much.'],
  drink: ['You remembered what I drink. That is more than my own family manages. I will keep this for the end of the day, and raise it to you.', 'For me? I was only saying this morning that I could not remember the last time I had any. Thank you. That was thoughtful.', 'That is the very thing. You have a good memory, or a good heart, and I am not sure which is the rarer. I am obliged to you.', 'I will not pretend that I do not want it. I do, very much. Thank you. Come by when I have opened it, and we will talk properly.'],
  hobby: ['Where did you find this? I have been wanting one for a year and could never justify the coin. You have made my evenings for a month.', 'You listened when I told you how I spend my time. Most people nod and forget. This is exactly what I was short of. Thank you.', 'For me? I cannot remember when somebody last gave me a thing that was only for my own pleasure. I will put it to good use tonight.', 'That is a generous thing to do for someone you hardly know. I will think of you whenever I use it, and I will use it often.'],
};
const GUESSED = ['How did you know? I never told you that. Somebody has been talking, or you are a sharper judge of people than you look. ', 'I do not remember telling you what I like. You guessed it, then, and guessed right. '];
const KIND = ['That is kind of you. It is not what I would have chosen for myself, but I will not turn down a gift that was honestly meant. Thank you.', 'For me? Thank you. I will find a use for it. It is good of you to think of me at all.', 'I will take it, and gladly. You did not need to bring me anything. It is the thought that I will remember.', 'Thank you. That is not a thing I often have in the house. It will make a change, and a change is welcome.'];
const TODAY = ['You have given me one thing today already. Keep that for yourself, or for someone who has had nothing. I have not forgotten the first.', 'One gift in a day is a kindness. A second begins to feel like a debt. Bring it another time, if you still want to.'];
const COLD = ['I do not want anything from you. Keep it. A gift does not mend what is between us.', 'No. Take it back. I know what you are trying to buy with that, and it is not for sale.'];
const DEADL = ['I cannot take it. My hands do not hold things now. It was kind of you to bring it all the same.', 'Leave it on the stone, if you like. I cannot eat or drink or work with my hands. But I am glad that somebody thought to bring it.'];
const WHAT = ['What is it that you have brought? Name the thing, and I will tell you whether I can take it.', 'A gift? You will have to tell me what it is. I cannot see anything in your hands.'];

// more of each (Build 11.3: Rod asked for double)
GLAD.food.push('I have not had this since I do not know when. You could not have chosen better if you had asked my own mother. I am grateful, truly.', 'Oh. You have gone and found the one thing I cannot say no to. Come in out of the road a moment. I want to thank you properly.', 'Now how am I to go on being short with you after this? You have me. Thank you. I will eat it slowly and make it last.', 'That is a gift that somebody thought about. Anyone can hand over coin. This took remembering. I will not forget it.');
GLAD.drink.push('You have brought my own drink to my own door. I do not know many who would trouble to. Thank you. I will open it tonight.', 'I was not expecting that, and I am not often surprised these days. It is the right one, too. You have been paying attention.', 'That will see me through a cold evening very well. I am obliged to you. If you are passing later, there is a second cup with your name on it.', 'Well. I know what I will be doing when the work is finished. Thank you. It is a small thing, and it has made the whole day better.');
GLAD.hobby.push('You have no idea how long I have been making do without one of these. I had given up looking. Thank you. I will start on something tonight.', 'This is for the thing I do in my own time, that nobody pays me for. Not many people care about that part of a person. Thank you for caring.', 'I am going to be useless for the rest of the day now, wanting to get home and use it. That is your doing. I am very glad of it.', 'It is exactly right. The right kind, even. Where did you learn to choose so well? Thank you. I will show you what I make with it.');
GUESSED.push('Now who told you that? I have not said a word to you about what I like. Never mind who. They told you true. ', 'I have never spoken to you about this, and here you are with the very thing. You notice more than most people. ');
KIND.push('That is generous. I would not have thought to want it, and now that it is in my hand I am glad to have it. Thank you for thinking of me.', 'A gift, and nothing asked for it. That does not happen often in this town. I will take it gladly, and I will remember that you brought it.', 'Thank you. I do not know that it is to my taste, and that does not matter. Somebody carried it here for me. That is the part that counts.', 'You are kind to bring me anything at all. I will see that it does not go to waste. If I do not use it myself, I know someone who will bless you for it.');
TODAY.push('You are generous, and I have had my share of it today. Come tomorrow, if you still want to give me something. I will be here.', 'Not twice in one day. People will say I am taking advantage of you, and they will be right. Keep it until another time.');
COLD.push('Put it away. I would not take bread from you if I were starving. You know why, or you should.', 'A gift, from you? No. I am not so easily turned. Give it to somebody who has not learned what you are.');
DEADL.push('You brought me something. Nobody has done that since they laid me down. I cannot take it. Stay and talk a moment. That I can take.', 'I remember wanting that. I remember it very clearly. I cannot want it now, or hold it. Thank you for remembering that I was a person once.');
WHAT.push('You say that you have something for me. Tell me what it is. I do not like to guess at gifts.', 'For me? What is it? You will have to say its name. I would not want to thank you for the wrong thing.');
const dayOf = () => Math.floor(S.clock / 1440);
const pick = (a, k, salt) => { let h = 0; for (const c of k + salt) h = (h * 31 + c.charCodeAt(0)) >>> 0; return a[h % a.length]; };
const kindOf = (k, id) => ['food', 'drink', 'hobby'].find(kd => favOf(k, kd)[1] === id) || null;
const POOL = new Set([...FAV.food, ...FAV.drink, ...FAV.hobby, ...Object.values(FAVL).flatMap(f => [...f.food, ...f.drink])].map(f => f[1]));
const lifeSt = k => { const s = S.npc[k] = S.npc[k] || {}; return s.life || (s.life = { dug: 0, rev: {}, asked: {}, said: [] }); };

export function give(e, id) { const k = e.key, n = e.npc, d = ITEMS[id], ch = isChild(n), of = (a, q, salt) => ch ? kid(k, q, dayOf()) : pick(a, k, salt); if (!n || !d || R.itemCount(id) < 1) return { lines: [of(WHAT, 'gwhat', 'w')] };
  if ((lifeOf(k) || {}).dead) return { lines: [pick(DEADL, k, id)] };
  if (R.dispOf(n) < 22) return { lines: [of(COLD, 'gcold', id)] };
  const st = S.npc[k] = S.npc[k] || {}, g = st.gift = st.gift || { d: -1, got: {} }; if (g.d === dayOf()) return { lines: [of(TODAY, 'gtoday', id)] };
  R.removeItem(id, 1); g.d = dayOf(); const times = g.got[id] = (g.got[id] || 0) + 1, kd = kindOf(k, id), bump = v => { st.disp = Math.max(-60, Math.min(60, (st.disp || 0) + v)); };
  if (kd) { const ls = lifeSt(k), knew = !!(ls.fav && ls.fav[kd]); (ls.fav = ls.fav || {})[kd] = 1; bump(times === 1 ? 12 : times <= 3 ? 6 : 3); R.gain?.('speech', 2); X.sfx?.('bell');
    return { lines: [ch ? `${knew ? '' : kid(k, 'gguessed') + ' '}${kid(k, 'gglad', times - 1)}` : (knew ? '' : pick(GUESSED, k, id)) + pick(GLAD[kd], k, id + times)] }; }
  bump(POOL.has(id) ? 3 : 2); return { lines: [of(KIND, 'gkind', id + times)] }; }

// what you are carrying that this person has told you they like
const known = e => { const f = (S.npc[e.key]?.life || {}).fav || {}; return ['food', 'drink', 'hobby'].filter(kd => f[kd]).map(kd => favOf(e.key, kd)[1]).filter(id => ITEMS[id] && R.itemCount(id) > 0); };
{ const c0 = X.lifeExtraChips, s0 = X.lifeExtraSay;
  X.lifeExtraChips = e => { localStock(); const out = [...(c0?.(e) || [])]; if (e.npc && !e.hailed) for (const id of known(e)) out.push({ t: 'Give them: ' + ITEMS[id].name, say: 'x:gift:' + id }); return out; };
  X.lifeExtraSay = (e, s) => { const m = /^x:gift:(\w+)$/.exec(s); return m ? give(e, m[1]) : s0?.(e, s) ?? null; }; }

// typed: "I brought you some cider", "have this bread", "a gift for you"
const VERB = /\b(give|gave|gift|present|brought|bring|for you|take this|have this|have some|have a|this is yours|offer)\b/;
const words = id => ITEMS[id].name.toLowerCase().split(/\s+/).filter(w => w.length > 2 && !/^(the|of|set|old|vale|hollin|southern|red)$/.test(w));
X.giftTalk = (e, text) => { if (!e.npc || !VERB.test(text)) return null; const t = text.toLowerCase(); let best = null, bs = 0;
  for (const it of S.inv) { const id = it.id || it.i; if (!ITEMS[id] || ITEMS[id].quest || R.itemCount(id) < 1 || !(POOL.has(id) || ITEMS[id].type === 'food')) continue; const sc = words(id).filter(w => t.includes(w)).length; if (sc > bs) { bs = sc; best = id; } }
  if (best) return give(e, best); return /\b(gift|present|brought you|for you)\b/.test(t) ? { lines: [pick(WHAT, e.key, 'w')] } : null; };
X.giftTest = { give, known, kindOf, favOf, POOL, GOODS, DRINKS };
