// Wayfarer: standing work. Five houses always have something that needs doing: one job at a time from each, paid
// when it is done. Jobs count toward rank (after one, three and six), and S.fac[house] is that rank, which the rest
// of the game already reads for greetings, prices and whose things you may use.
import { S, G, X, on, dayOf, pick, clamp } from './core.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import { NPCS, npcAlive } from './people.js';
import { Q } from './quests.js';

const { topic, st, give, pay, has, disp } = Q;
const nm = k => NPCS[k].name;
const W = h => { const w = S.world.work = S.world.work || {}; return w[h] = w[h] || { done: 0 }; };
const rankOf = h => Math.min(HOUSES[h]?.ranks.length || 3, S.fac[h] | 0);
X.houseRank = rankOf; Object.defineProperty(X, 'houses', { get: () => HOUSES, configurable: true });
const alive = ks => ks.filter(k => NPCS[k] && npcAlive(k));

export const HOUSES = {
  watch: { n: 'the Watch', boss: 'ilse', ask: 'Has the Watch any work?', ranks: ['Deputy', 'Sergeant', "Warden's Hand"], ok: () => S.bounty <= 0, no: ['Not while there is a price on you. Pay it, then ask.'],
    up: ['You are on the rolls. Deputy. Try to look it.', 'Sergeant. It comes with a tabard and no more pay.', "Warden's Hand. When you speak in this Vale it is me speaking. Do not make me regret my voice."], gifts: { 2: ['a_tabard_watch', 'a_kettle_watch'], 3: ['sh_watch', 'w_spear_steel'] },
    done: ['Good. It is in the book.', 'Done? Done. The Watch pays its debts.', 'Hm. Faster than my own people. Do not tell them.'] },
  temple: { n: 'the Temple', boss: 'maren', ask: 'Does the Temple need hands?', ranks: ['Lay Hand', 'Keeper', 'Voice of the Four'], ok: () => true,
    up: ['The Four have noticed you. So have I. Lay Hand.', 'Keeper. You may use the side door. It sticks.', 'Voice of the Four. Speak softly. It carries further.'], gifts: { 2: ['p_heal2', 'p_heal2', 'r_star'], 3: ['w_mace_silver', 'r_star'] },
    done: ['The Four keep accounts too. This is in them.', 'Thank you. Sit a moment, if you like. Nobody ever does.', 'Good. That is one less thing I pray about.'] },
  lantern: { n: 'the Lantern Compact', boss: 'wenlock', ask: 'Any lamps want tending?', ranks: ['Wick', 'Lamplighter', 'Lantern-bearer'], ok: () => st('lamps') >= 100, no: ['The Shrine Road first. Then we will see what else is dark.'],
    up: ['A Wick of the Compact. Everybody starts as the part that burns.', 'Lamplighter. You may now complain about the oil like the rest of us.', 'Lantern-bearer. I held that name forty years. Mind it.'], gifts: { 2: ['lantern', 'wicklamp', 'p_night'], 3: ['w_mace_lamp'] },
    done: ['A lit road is a promise kept.', 'Good. Good. I counted them from the window.', 'That is the work. Nobody thanks you for it. I do.'] },
  gilded: { n: 'the Gilded Hand', boss: 'thorne', ask: 'Has the Hand any work?', ranks: ['Finger', 'Knuckle', 'Fist'], ok: () => true,
    up: ['A Finger of the Hand. We all point at something.', 'Knuckle. My sellswords will take half from you now. Professional courtesy.', 'Fist. I had hoped not to need another. I am rarely so lucky.'], gifts: { 2: ['c_fine', 'x_ring'], 3: ['a_cuirass_steel', 'gem_star'] },
    done: ['Prompt. I do like prompt.', 'The Hand remembers. It also pays, which is rarer.', 'Clean. Nobody is shouting in the street. Well done.'] },
  choir: { n: 'the Pale Choir', boss: 'ansel', ask: 'What does the Choir need dug?', ranks: ['Digger', 'Voice', 'Cantor'], ok: () => S.fac.choir > 0, coin: 'bonecoin',
    up: ['You dig for the Mother now.', 'A Voice. You may hum.', 'Cantor. The Mother knows your name now. I am sorry. I mean: rejoice.'], gifts: { 2: ['c_robe_grey', 'c_hood_grey', 'r_blood'], 3: ['sb_necro', 'r_blood', 'r_blood'] },
    done: ['The Mother hears it. Here. Bone for bone.', 'Good digging. Quiet digging.', 'She is pleased. I think. It is hard to tell with her.'] },
};

// ---------- what there is to do ----------
const slay = (k, mobs, n, payN, say, log) => () => ({ k, t: 'kill', mobs, n, got: 0, pay: payN, say, log });
const bring = (k, item, n, payN, say) => () => ({ k, t: 'fetch', item, n, pay: payN, say, log: `Bring ${n} ${ITEMS[item].name.toLowerCase()}.` });
const carry = (k, item, ks, payN, say) => () => { const to = pick(alive(ks)); return to ? { k, t: 'carry', item, to, pay: payN, say: say(nm(to)), log: `Carry ${ITEMS[item].name.toLowerCase()} to ${nm(to)}.` } : null; };
const collect = ks => () => { const from = pick(alive(ks)); if (!from) return null; const amt = 40 + Math.floor(Math.random() * 6) * 10; return { k: 'debt', t: 'collect', from, amt, pay: Math.round(amt * .45), say: `${nm(from)} owes the Hand ${amt} coin. Fetch it. I do not need to know how.`, log: `Collect ${amt} coin from ${nm(from)} and bring it to Gharro.` }; };
const lamps = () => { const ids = (G.cells.vale?.lamps || []).filter(l => l.id.startsWith('road') && !S.world.lampsOut[l.id]).map(l => l.id); if (ids.length < 3) return null; const out = []; while (out.length < 3) out.push(ids.splice(Math.floor(Math.random() * ids.length), 1)[0]);
  return { k: 'lamps', t: 'lamps', ids: out, pay: 70, say: 'Three lamps went dark on the Shrine Road last night. Something blows them out. Walk it and light them.', log: 'Light the three dark lamps on the Shrine Road.' }; };
const dig = () => { const left = (G.cells.vale?.objs || []).filter(o => o.kind === 'grave' && !S.world.flags['dug_' + o.id]).length; return left >= 2 ? { k: 'dig', t: 'dig', n: 2, got: 0, pay: 9, say: 'Two graves, opened. Bring nothing. They will get up by themselves when they are sung to.', log: 'Open two graves for the Choir.' } : null; };
export const JOBS = {
  watch: [slay('wolves', ['wolf', 'greymane'], 4, 70, 'Wolves on the south road again. Four of them, dead, and I pay.', 'Kill four wolves.'), slay('dead', ['skeleton', 'skelarcher', 'risen'], 5, 100, 'The war dead are walking the Waste. Put five back down.', 'Put down five of the walking dead.'),
    slay('gilt', ['bandit', 'banditbow'], 3, 120, 'Gilt raiders on the east road. Three fewer would be three fewer.', 'Kill three Gilt raiders.'), carry('writ', 'x_writ', ['pell', 'barrow', 'hartley', 'bram', 'granny', 'aldous'], 40, n => `A writ for ${n}. Hand it over. Do not read it. It is very dull.`)],
  temple: [bring('bloom', 'i_gravebloom', 4, 55, 'Gravebloom, four heads. It grows where the dead are restless, which is a recommendation.'), slay('risen', ['risen'], 4, 80, 'The risen were somebody. Four of them need to stop walking. Be kind about it.', 'Lay four risen to rest.'),
    carry('alms', 'x_alms', ['granny', 'nan', 'mtallow', 'tam', 'ada', 'aldous'], 35, n => `Alms for ${n}. Bread money. Count it in front of them, not before.`), bring('sunwort', 'i_sunwort', 5, 40, 'Sunwort for the sick-room. Five, with the roots on.')],
  lantern: [lamps, slay('haunts', ['wraith', 'risen', 'widow'], 3, 90, 'Things that hate a lamp are out past the walls. Three of them. Carry a light.', 'Put down three things that hate a lamp.'), bring('ash', 'i_wispash', 1, 85, 'Wraith ash, one pinch, for the long wicks. The wraith will object.')],
  gilded: [collect(['bram', 'hetta', 'pike', 'nan', 'tobin', 'fenna', 'jory', 'colm']), carry('purse', 'x_purse', ['pell', 'bryn', 'mott', 'onna'], 50, n => `A purse for ${n}. Sealed, weighed and counted. So are you.`), bring('pelts', 'm_wolfpelt', 3, 80, 'Three wolf pelts. A client wants a coat and does not want to meet a wolf.')],
  choir: [bring('meal', 'i_bonemeal', 5, 7, 'Bone meal, five measures. Ground fine. The Mother does not chew.'), dig, bring('air', 'i_ectoplasm', 1, 6, 'Cold air, jarred. One. The mill in Hollin is full of it, if you ask the miller nicely. He is dead. Ask anyway.')],
};
const jobOf = h => W(h).job, wage = (h, j) => Math.round(j.pay * (1 + rankOf(h) * .15));
const count = j => j.cnt ? (X.jobCount?.(j) || 0) : j.t === 'kill' || j.t === 'dig' ? Math.min(j.got || 0, j.n) : j.t === 'fetch' ? Math.min(R.itemCount(j.item), j.n) : j.t === 'lamps' ? j.ids.filter(id => !S.world.lampsOut[id]).length : j.ok ? 1 : 0;
const need = j => j.t === 'lamps' ? j.ids.length : j.n || 1, isDone = j => count(j) >= need(j);
const active = () => Object.keys(HOUSES).map(h => [h, jobOf(h)]).filter(([, j]) => j);

function offer(h) {
  const H = HOUSES[h], w = W(h); if (!H.ok()) return H.no; let pool = JOBS[h].map(f => f()).filter(Boolean); const fresh = pool.filter(j => j.k !== w.last); if (fresh.length) pool = fresh; const j = pick(pool); if (!j) return ['Nothing today. Ask me tomorrow.'];
  w.job = j; w.last = j.k; if (j.t === 'carry') give(j.item); if (j.t === 'lamps') for (const id of j.ids) S.world.lampsOut[id] = 1; X.toast?.(`Work: ${j.log}`, 'quest'); X.sfx?.('quest');
  S.track = 'job_' + h; const wl = X.whereLine?.(j.to || j.from);
  return [j.say, ...(wl ? [wl] : []), H.coin ? `${wage(h, j)} in bone when it is done.` : `${wage(h, j)} coin when it is done.`];
}
function finish(h) {
  const H = HOUSES[h], w = W(h), j = w.job; if (!j || !isDone(j)) return ['Not yet.'];
  if (j.t === 'collect') { if (S.gold < j.amt) return [`${j.amt} coin, I said. You are holding ${S.gold}. The Hand counts.`]; S.gold -= j.amt; }
  if (j.t === 'fetch') R.removeItem(j.item, j.n); if (j.cnt) X.jobFinish?.(j); w.job = null; w.done++; const out = [pick(H.done)], amt = wage(h, j); if (H.coin) give(H.coin, amt); else pay(amt);
  const byJobs = w.done >= 10 && H.ranks.length > 3 ? 4 : w.done >= 6 ? 3 : w.done >= 3 ? 2 : 1, was = S.fac[h] | 0, want = Math.max(Math.min(was || 1, byJobs), Math.min(byJobs, X.rankCap?.(h) ?? 9));      // Build 15.3: rank needs skill as well as jobs (fates.js)
  if (byJobs > want && want >= was) out.push(X.rankWhy?.(h, want + 1) || '');
  if (want > was) { S.fac[h] = want; w.rankDay = dayOf(); for (let r = was + 1; r <= want; r++) for (const id of H.gifts[r] || []) give(id); out.push(H.up[want - 1]); X.toast?.(`${H.ranks[want - 1]} of ${H.n}`, 'skill'); R.journal(`I am now ${H.ranks[want - 1]} of ${H.n}.`); }
  return out;
}
function abandon(h) {
  const H = HOUSES[h], w = W(h), j = w.job; if (!j) return ['There was nothing to give up.']; w.job = null; let bad = false;
  if (j.t === 'carry' && !j.ok) { if (has(j.item)) R.removeItem(j.item, 1); else bad = true; } if (j.t === 'collect' && j.ok && !j.self) bad = true;
  disp(H.boss, bad ? -25 : -6); return [bad ? (j.t === 'collect' ? 'You collected it. I know you collected it. We will not speak of this again, because I will not be speaking to you.' : 'And the parcel? I see. I will remember this.') : pick(['Then somebody else will. Close the door on your way.', 'Hm. I had you down as someone who finishes.'])];
}

export function houseTopics(h) { const H = HOUSES[h], b = H.boss;
  topic(b, H.ask, () => !jobOf(h) && (H.ok() || !!H.no), () => offer(h));
  topic(b, 'The work is done', () => !!jobOf(h) && isDone(jobOf(h)), () => finish(h));
  topic(b, 'About that work', () => !!jobOf(h) && !isDone(jobOf(h)), () => { const j = jobOf(h); return [`${j.log} ${count(j)} of ${need(j)} so far.`]; }, null, () => [{ t: 'I cannot do it.', then: () => ({ lines: abandon(h) }) }, { t: 'I am on it.', then: () => null }]);
}
for (const h in HOUSES) houseTopics(h);
// parcels: whoever it is for takes it, and says something
const PARCEL = { x_writ: ['A writ from the Warden', ['From Warden Ilse? I thought for a moment I was in trouble. It is the census again. Tell her I have it, and that the count for this house has not changed since last year.', 'She writes the way she talks, short and to the point. Tell her it is received, and that I will have my answer at the Watch-house before the week is out.', 'This comes every year at about this time. Tell the Warden yes, I still live here, and thank you for bringing it all this way.'], 2],
  x_alms: ['Alms from the Temple', ['Sister Maren sent you? Bless her for it, and bless you for the walk out here. It has been a thin month in this house, and this will see us through to the end of it.', 'I will not say no to it. I would like to be able to, and I am not. Tell the Sister I am grateful, and that I will come to the temple myself when I can.', 'Tell the Sister the bread was good last time, and that this will go on more of the same. Thank you for carrying it. Not everyone would come this far for somebody else.'], 12],
  x_purse: ['A purse from the Hand', ['Still sealed? Good. I would rather you did not tell me what you think is in it, and I will not tell you. That is how the Hand likes its business done.', 'Gharro pays on the day he says he will. I will say that much for him, whatever else people say. Tell him it arrived, and that it was counted in front of you.', 'It is light. It is always lighter than was agreed, and there is never anyone to complain to. Go on, you have done your part. Tell him I have it.'], 3] };
const carrying = (k, item) => active().map(([, j]) => j).find(j => j.t === 'carry' && j.item === item && j.to === k && !j.ok && has(item));
for (const item in PARCEL) for (const k in NPCS) topic(k, PARCEL[item][0], () => !!carrying(k, item), () => { const j = carrying(k, item); R.removeItem(item, 1); j.ok = 1; disp(k, PARCEL[item][2]); X.toast?.('Delivered. Go and be paid.', 'quest'); return [pick(PARCEL[item][1])]; });
// debts: talk it out of them, lean on them, or pay it yourself
const owing = k => { const j = jobOf('gilded'); return j && j.t === 'collect' && j.from === k && !j.ok ? j : null; };
const paid = (k, j, d, lines) => { j.ok = 1; S.gold += j.amt; disp(k, d); X.sfx?.('coin'); X.toast?.(`${j.amt} coin. The Hand's, not yours.`, 'loot'); return { lines: [pick(lines)] }; };
for (const k in NPCS) topic(k, 'The Hand wants its coin', () => !!owing(k), () => [pick(['Gharro sent you. I thought he would send someone before long. I know why you are here, so say what you have come to say.', 'I know what I owe. I know it to the copper, and I think about it every night. You do not need to remind me of the sum.', 'Already? I signed for it not a month ago, and the season has been bad for everyone. Well. You are here now. What does he want?'])], null, () => { const j = owing(k); return [
  { t: `Pay what you owe: ${j.amt} coin.`, then: () => { const ch = clamp(30 + R.sk('speech') * .7 + (R.dispOf(NPCS[k]) - 50) * .5 - (j.tries || 0) * 10, 8, 95); j.tries = (j.tries || 0) + 1; R.gain('speech', 3); if (Math.random() * 100 < ch) return paid(k, j, -2, ['Take it. Tell Gharro I counted it twice.', 'There. Every coin. I hope it buys him something that bites.']); disp(k, -3); return { lines: [pick(['I have not got it. Come back when the season turns.', 'Tell Gharro he can whistle.', 'Next week. I said next week last week. I know.'])] }; } },
  { t: 'Pay, or something of yours gets broken.', then: () => { const ch = clamp(20 + S.lvl * 7 + (j.tries || 0) * 5, 15, 95); j.tries = (j.tries || 0) + 1; if (Math.random() * 100 < ch) return paid(k, j, -22, ['All right! All right. Here. Take it and go.', 'You people. Here. Count it somewhere else.']); disp(k, -10); return { lines: [pick(['You do not frighten me. Gharro frightens me. You are just standing there.', 'Break it, then. It is the Hand that will want it mended.'])] }; } },
  { t: 'Keep your coin. I will cover it.', then: () => { if (S.gold < j.amt) return { lines: ['You have not got it either. We are the same, you and I.'] }; j.ok = 1; j.self = 1; disp(k, 25); return { lines: [pick(['You would... why? No. Do not tell me. Thank you.', 'Nobody has done that for me. I will not forget it.'])] }; } },
  { t: 'Later.', then: () => null }]; });

on('kill', (e, byMe) => { if (!byMe) return; for (const [h, j] of active()) if (j.t === 'kill' && j.mobs.includes(e.mk) && (j.got || 0) < j.n) { j.got = (j.got || 0) + 1; if (j.got >= j.n) X.toast?.(`Work done. Back to ${nm(HOUSES[h].boss)}.`, 'quest'); } });
on('dig', () => { for (const [h, j] of active()) if (j.t === 'dig' && (j.got || 0) < j.n) { j.got = (j.got || 0) + 1; if (j.got >= j.n) X.toast?.(`Work done. Back to ${nm(HOUSES[h].boss)}.`, 'quest'); } });
on('lamp', () => { const j = jobOf('lantern'); if (j && j.t === 'lamps' && !j.told && isDone(j)) { j.told = 1; X.toast?.('Work done. Back to Old Wenlock.', 'quest'); } });

// ---------- what rank is worth ----------
topic('maren', 'A blessing', () => S.fac.temple >= 1 && W('temple').bless !== dayOf(), () => { W('temple').bless = dayOf(); const p = G.player; R.applyFx(p, ['fortHp', 15 + rankOf('temple') * 10, 1200]); p.hp = R.maxHp(); X.sfx?.('heal'); return ['Stand still. There. The Four have you until supper.']; });
X.fineCut = () => 1 - .15 * rankOf('watch');                                      // the Watch looks after its own
X.hireCost = n => Math.round(n.hire * (n.faction === 'gilded' && rankOf('gilded') >= 2 ? .5 : 1));
const SALUTE = { watch: ['{r}.', 'Quiet watch so far, {r}.', 'The Warden speaks well of you, {r}. She does not do that.'], gilded: ['One of ours. Good.', 'The Hand pays. You would know.'] };
const HAIL = { ilse: ['{r}. Report.', 'Make it quick, {r}. Same as always.'], maren: ['{r}. The side door still sticks.', 'Sit, {r}. Nobody ever does.'], wenlock: ['Lamps lit, {r}?', 'Counted them on your way in, {r}? Good.'], thorne: ['My {r}. What have you brought me?', 'The Hand is glad to see its {r}. Gladness is free.'], ansel: ['{r}. Quietly, please.', 'Not so loud, {r}. They are sleeping. For now.'] };
const greet0 = X.greet; X.greet = k => { const told = greet0?.(k); if (told) return told; const n = NPCS[k], f = n?.faction, r = f && HOUSES[f] ? rankOf(f) : 0; if (r <= 0) return null; const nm = HOUSES[f].ranks[r - 1];
  if (HOUSES[f].boss === k) return HAIL[k] && Math.random() < .5 ? pick(HAIL[k]).replace('{r}', nm) : null; return SALUTE[f] && Math.random() < .6 ? pick(SALUTE[f]).replace('{r}', nm) : null; };
// for the compass line
X.workActive = () => active().map(([h, j]) => ({ h, j, done: isDone(j), boss: HOUSES[h].boss, n: HOUSES[h].n }));
// for the journal
X.workList = () => active().map(([h, j]) => ({ name: `Work for ${HOUSES[h].n}`, text: isDone(j) ? `${j.log} Done: ${nm(HOUSES[h].boss)} is waiting to pay.` : `${j.log} ${need(j) > 1 ? `${count(j)} of ${need(j)}.` : ''}` }));
X.standing = () => Object.keys(HOUSES).filter(h => rankOf(h) > 0 || W(h).done > 0).map(h => ({ n: HOUSES[h].n, rank: rankOf(h) ? HOUSES[h].ranks[rankOf(h) - 1] : 'no rank', done: W(h).done }));
