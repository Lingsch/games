// Work the guild posts: many kinds, made for whichever lands and runes are open to you. The small print says more than the guild means it to, and it says more the further you have been.
import { REGIONS, REGION_ORDER, FOES, RUNES, COMBOS, PARTNERS } from './data.js';
import { stageOf } from './story.js';
export const NTH = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
const SC = { duhrmarrow: 1, brannoch: 1.6, glasmuir: 2.1, vhalkenn: 2.9, teskaroth: 3.7, aurmouth: 4.6, vale: 5, shore: 5.6, tally: 6.8 };
export const SPAWN = { grave: 'restless graves', nest: 'smouldering nests', spire: 'shard spires', eyrie: 'storm eyries', lectern: 'open lecterns', mark: 'rewind marks', stump: 'sprouting stumps', clutch: 'egg clutches', countstone: 'counting stones' };
const SLAY = { boss: 'Put down the Barrow-Reeve.', stag: 'Slay the Cinder Stag.', wyrm: 'Slay the Prism Wyrm.', colossus: 'Topple the Glass Colossus.', choir: 'Silence the Wind-Choir.', archivist: 'Retire the Last Archivist.', oldoak: 'Fell the Oldest Tree.', leviathan: 'Turn back the Leviathan.', firstcounter: 'Stop the First Counter.' };
const PL = { bones: 'Restless Bones', drowned: 'Night-Tide Drowned', rimebound: 'Rime-Bound', wolf: 'Ashwood Wolves', dawnfox: 'Dawn Foxes', firstfolk: 'of the First', tallymark: 'Loose Tallies', mossback: 'Mossbacks', bristler: 'Bristlebacks', spineback: 'Spinebacks', leaf: 'Whisperleaves', gharpy: 'Gale Harpies', misrew: 'Mis-Rewound' };
export const plural = k => PL[k] || FOES[k].name + 's';
const low = n => n.replace(/^The /, 'the '), the = n => (/^(The|Old|Mother|Grandfather|What) /.test(n) ? low(n) : 'the ' + n);   // names in the middle of a sentence
// ---- what it says underneath. Three voices: business, unease, and the truth coming through
const WHY = {
  duhrmarrow: [['The noise carries as far as the guild. It is bad for trade.', 'Take whatever is lying about. Do not copy out the names.', 'The ground rent on these mounds is ninety years behind.'], ['Some of those graves hold former clients. You are not to speak with them.', 'If one of them knows your name, the guild would like to hear of it.'], ['These accounts are closed. They are to stay closed.', 'If you meet somebody in there who says he was a wizard, he was.']],
  brannoch: [['The guild has an interest in the timber.', 'The fire is not to be put out. Please read that twice.', 'Boots will not be replaced.'], ['The policy is renewed at the eleventh bell. Be out by then.', 'There are people in the smoke. They are not your concern, and they are not ours.'], ['Four hundred claims have been refused. Do nothing that would reopen them.', 'If the trees are standing when you arrive, wait outside until they are not.']],
  glasmuir: [['The cutters need the road clear. The guild needs the cutters.', 'Bring home no glass. It will be counted.'], ['Supply is short this year. The guild will not be discussing why.', 'If the sun has not moved, you are in the right place.'], ['When the last of it is cut there will be no more marks. You have one. Be quick.', 'Marks are being recalled. Yours is not on the list yet.']],
  vhalkenn: [['Complaints have been received about the singing.', 'Wear something over your ears.'], ['What you hear up there belongs to the guild. Do not write it down.', 'If they stop singing when you come in, leave.'], ['If you hear your own voice in it, keep walking.', 'Nobody up there is waiting to be brought home. That has been checked.']],
  teskaroth: [['The guild would like its old books back.', 'Read nothing aloud.'], ['Some of those shelves are ours. We would rather you did not ask which.', 'If a page has your name on it, close the book.'], ['Clause nine is not to be read, copied, or brought home.', 'The guild has never been to Teskaroth. Sign here to say so.']],
  aurmouth: [['There is nothing under the guild. This is to make sure of it.'], ['The stair was not there yesterday. Nobody on this street has seen it.'], ['The debtors you meet down there are to be put back in their places.', 'You did not get this from us.', 'If he offers you a chair, stay standing.']],
  vale: [['Nobody at the guild remembers sending anyone there. Here is the money.'], ['Do not carve your name on anything.', 'If somebody asks you what the place is called, do not answer.'], ['Whatever you call it will stick. Please say nothing.', 'The timber there has never been insured. The guild is very interested.']],
  shore: [['Bring dry boots.'], ['The guild would like the first salt. Before the sea is best.', 'If you hear singing, it is not for you yet.'], ['We have a map of that coast. Your job is to go and make it true.', 'If the tide comes in while you are there, it was always going to.']],
  tally: [['We do not know what this contract is for. It was in the drawer already, signed.'], ['The number at the bottom is yours. It was there when we opened the drawer.'], ['It asks for you by account. It has never got one wrong.', 'Do not let it finish.']],
  rune: [['The guild sells that rune. It helps to have it seen at work.', 'A buyer is watching.'], ['Somebody has asked for proof that it still works. They sounded worried.'], ['We need to know how much of it is left. Count carefully.']],
  mix: [['The guild would like to know what happens when the two are put together.'], ['It has been tried before. The notes stop halfway down the page.'], ['Stand well back. We are not sure that we could fetch you out of it.']],
  coin: [['The guild likes a wizard who comes home heavy.'], ['Fees are a little behind this season.'], ['The Founder has asked for more than usual. He has not said what for.']],
  horde: [['There is a crowd, and the crowd has paid.'], ['The Bookmaker has you down for less. Prove him wrong or do not. He is covered.'], ['The stands were full last night. Nobody remembers seeing them leave.']],
  company: [['Hired company is guild property. Return it in the state you found it.'], ['When they go down it goes on their account, not on yours.'], ['They have very little left to pay with. Bring them back on their feet.']],
  fast: [['The guild pays by the hour, and would like to pay for fewer of them.'], ['Time is what we are short of.'], ['Somebody is paying for every minute you spend in there.']],
  nohit: [['A client would like to see it done cleanly.'], ['The rewind is not to be relied on this week.'], ['If this goes wrong we may not be able to fetch you.']],
  dry: [['The Apothecary has a wager on it.'], ['There is a shortage. Save what you have.'], ['The Apothecary would rather not say what is in the red ones this month.']],
  tier: [['It goes down further than the last survey says.'], ['The surveyors came back older than they went in.'], ['Every time you go down it has been longer. We have stopped writing that part.']],
  chest: [['Unclaimed property belongs to the guild.'], ['The owners will not be coming back. We looked into it.'], ['If there is a name on the lid, scratch it out.']],
  foe: [['There are too many of them. The guild has a view on how many there should be.', 'Paid by the head. Please do not bring the heads.'], ['They were not always here. We are looking into it.'], ['Do not look at their faces. That is for your own good.']],
};
const AFTER = { chair: ['Posted by order of the Founder. That is you.', 'Your signature is on this already. It is very like your signature.'], broken: ['Nobody owes anybody. This is work, and it is paid.', 'The guild is asking, this time.'], guild: ['The new Founder signed this. The ink is the same.', 'Terms are as before. Terms are always as before.'] };
const pickOf = (r, L) => L[Math.floor(r() * L.length)];
function why(r, m, kind, reg) { if (m.ending && r() < .45) return pickOf(r, AFTER[m.ending]); const st = stageOf(m), b = st >= 4 ? 2 : st >= 2 ? 1 : 0, L = []; if (WHY[kind]) L.push(...WHY[kind][b]); if (reg && WHY[reg]) L.push(...WHY[reg][Math.max(b, reg === 'aurmouth' || SC[reg] > 4.6 ? 1 : 0)]); return pickOf(r, L); }

// ---- making one. have: what is posted or accepted already
export function makeContract(r, ctx, have) {
  const { m, open, runes, combos, company } = ctx, taken = new Set(have.map(c => c.id)), kinds = {}; for (const c of have) if (c.kind) kinds[c.kind] = (kinds[c.kind] || 0) + 1;
  const far = open[open.length - 1], reg = r() < .55 ? far : pickOf(r, open), R = REGIONS[reg], k = SC[reg] || 5, top = SC[far] || 5, best = m.cleared[reg] || 0, i = Math.floor(r() * 3); const C = [];
  const add = (w, kind, id, gold, text, o = {}) => { if (taken.has(id) || (kinds[kind] || 0) >= 2) return; C.push([w / (1 + (kinds[kind] || 0) * 2), { id, kind, gold: Math.round(gold / 5) * 5, kn: Math.round(gold * .26 / 5) * 5 + 5, text, ...o }]); };
  if (SLAY[R.boss]) add(2, 'boss', 'boss:' + R.boss, 150 * k, SLAY[R.boss], { reg, foe: R.boss });
  if (R.mid && SLAY[R.mid.boss]) add(1.4, 'boss', 'boss:' + R.mid.boss, 110 * k, SLAY[R.mid.boss], { reg, foe: R.mid.boss });
  { const n = 2 + Math.floor(r() * (R.floors - 1)); add(1.6, 'floor', 'floor:' + reg, (36 + 16 * (n - 1)) * k, `Reach the ${NTH[n]} floor of ${low(R.name)}.`, { reg, n }); }
  { const n = 4 + i; add(1.5, 'grave', 'grave:' + reg, 19 * n * k, `${R.spawner === 'lectern' ? 'Close' : 'Break'} ${n} ${SPAWN[R.spawner] || 'of the nests'} in one expedition.`, { reg, n }); }
  { const q = pickOf(r, R.named); add(1.8, 'named', 'named:' + q, 95 * k, `Kill ${the(FOES[q].name)}.`, { reg, foe: q }); }
  { const all = [...new Set(R.mix.flat().map(x => x[0]))], q = pickOf(r, all), xp = FOES[q].xp, n = Math.max(3, Math.min(30, Math.round((30 + 8 * i) / Math.max(1, xp * .8)))); add(1.8, 'foe', 'foe:' + q, 70 * k, `Kill ${n} ${plural(q)} in one expedition.`, { reg, foe: q, n }); }
  { const q = pickOf(r, runes), n = 45 + i * 10; add(2, 'rune', 'rune:' + q, 72 * Math.sqrt(top), `Kill ${n} foes with ${RUNES[q].name} spells in one expedition.`, { rune: q, n }); }
  if (combos) { const n = 30 + i * 10; add(1.1, 'mix', 'mix', 90 * Math.sqrt(top), `Kill ${n} foes with a combined spell in one expedition.`, { n }); }
  add(1.4, 'nohit', 'nohit:' + reg, 62 * k, `Clear a sealed room in ${low(R.name)} without being touched.`, { reg });
  if (R.floors > 1) add(1, 'dry', 'dry:' + reg, 60 * k, `Clear a floor of ${low(R.name)} without drinking a potion.`, { reg });
  if (best >= 1) { add(1.5, 'tier', 'tier:' + reg, 170 * k * (1 + .25 * best), `Finish ${low(R.name)} at depth ${best + 1}.`, { reg, n: best + 1 }); const w = 8 + 2 * i; add(1.4, 'horde', 'horde:' + reg, 13 * w * k, `Stand to wave ${w} of the horde in ${low(R.name)}.`, { reg, n: w }); add(1.1, 'fast', 'fast:' + reg, 160 * k, `Finish ${low(R.name)} within ${R.floors * 4} minutes.`, { reg, n: R.floors * 4 }); }
  if (company) { const q = pickOf(r, Object.keys(PARTNERS)), n = Math.min(R.floors, 2 + (i > 1 ? 1 : 0)); add(1.2, 'company', 'company:' + q, 85 * k, `Bring ${PARTNERS[q].name} home without ${{ mirelle: 'her' }[q] || 'him'} going down once, from the ${NTH[n]} floor or deeper.`, { who: q, n }); }
  { const n = Math.round((55 + 25 * i) * (1 + top * .55) / 10) * 10; add(1.2, 'coin', 'coin', n * .7, `Carry ${n} gold home in your purse.`, { n }); }
  { const n = 4 + i; add(1, 'chest', 'chest', 15 * n * Math.sqrt(top), `Open ${n} chests in one expedition.`, { n }); }
  if (!C.length) return null; let t = 0; for (const c of C) t += c[0]; let x = r() * t; for (const [w, c] of C) if ((x -= w) <= 0) { c.why = why(r, m, c.kind, c.reg); return c; } return C[0][1];
}
// ---- how far along it is: [so far, needed]
const deepest = run => Math.max(0, ...Object.values(run.deep || {}));
const HAVE = {
  boss: (c, u) => [(u.slain || {})[c.foe] || 0, 1], named: (c, u) => [(u.slain || {})[c.foe] || 0, 1], foe: (c, u) => [(u.slain || {})[c.foe] || 0, c.n], floor: (c, u) => [(u.deep || {})[c.reg] || 0, c.n], grave: (c, u) => [(u.gravesBy || {})[c.reg] || 0, c.n],
  rune: (c, u) => [(u.killsBy || {})[c.rune] || 0, c.n], mix: (c, u) => [u.comboKills || 0, c.n], nohit: (c, u) => [(u.cleanBy || {})[c.reg] || 0, 1], dry: (c, u) => [(u.dryBy || {})[c.reg] || 0, 1], chest: (c, u) => [u.opened || 0, c.n],
  tier: (c, u) => [((u.fin || {})[c.reg] || 0) >= c.n ? 1 : 0, 1], fast: (c, u) => [(u.fin || {})[c.reg] && ((u.clock || {})[c.reg] || 1e9) <= c.n * 60 ? 1 : 0, 1], horde: (c, u) => [u.horde && u.region === c.reg ? u.wave || 0 : 0, c.n],
  company: (c, u, kind) => [u.partner === c.who && !u.partnerDowns && deepest(u) >= c.n && kind !== 'death' ? 1 : 0, 1], coin: (c, u) => [u.purse || 0, c.n],
};
export const AT_HOME = { company: 1, coin: 1 };
export const progress = (c, run, kind) => (HAVE[c.kind] ? HAVE[c.kind](c, run, kind) : null);
export const met = (c, run, kind) => { const p = progress(c, run, kind); return !!p && p[0] >= p[1]; };
