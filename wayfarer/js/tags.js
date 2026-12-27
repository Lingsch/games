// Wayfarer: the tags over the bench (Build 18.0). Rod's design, 15 December (section 3): "Coalhand's Smithy. Read order tags and find work. Collect tools,
// materials and unfinished commissions. A project can be finished elsewhere."
//   Every smith has a string over the bench with tags on it: who wants something, what it is, how good it has to be, and what it pays. Take one, and
// the iron for it comes with it. Make it at any forge you like, and bring it back to the bench within ten days.
//   S.world.tags = {bench: {w: the week, L: [{i, id, g, pay, who, k?}], took: n, day, done: [n]}}
import { G, S, X, on, dayOf, esc } from './core.js';
import * as R from './rules.js';
import { ITEMS } from './data.js';
import { NPCS, npcAlive } from './people.js';
import { card, bind, open, close } from './ui.js';
import { forgeOwner } from './forge.js';
import { gradeOf, baseOf } from './grades.js';
const { max, min, round, floor } = Math;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0; };
export const touchable = 1;
// what somebody wants, and what is written on the back of the tag. [which things, what for]; {W} who it is for
const FOR = [
  [/^w_dagger/, 'For gutting fish. The last one was too good for it, and he was afraid to use it.'], [/^w_dagger/, 'It is to go into a boot. She has left the boot here, so that you can try.'], [/^w_dagger/, 'A present for a daughter who is going to be a cook. Her initial on it, if you can do that. It is an E.'],
  [/^w_sword/, 'His father had one, and it broke. He has brought both of the pieces, and would like them back as well.'], [/^w_sword/, 'It is to hang over a door. All the same it ought to be a proper one, he says, because people take it down.'], [/^w_sword/, 'She starts with the Watch on the first of the month. She would like it a little short.'],
  [/^w_axe/, 'For wood. Only for wood. He has asked us to write that down.'], [/^w_axe/, 'The handle is still good. It is standing in the corner, with a bit of string round it.'], [/^w_axe/, 'Two brothers are paying for it between them, so it has got to be one that nobody can call his own.'],
  [/^w_mace/, 'For the procession. It has to look heavy, and she is seventy, so it must not be.'], [/^w_mace|^w_hammer/, 'To drive in posts. If it is good for anything else then that is his own affair.'], [/^w_hammer/, 'The quarry has asked for one. The last man said that it hit back.'],
  [/^w_spear/, 'There are wolves, and she has got eleven sheep. There were fourteen.'], [/^w_spear/, 'For the ferry. It is really for pushing off from the bank, but it has been useful twice.'], [/^w_spear/, 'His arm is no longer what it was. He would like to stand a bit further away.'],
  [/^a_helm/, 'He has a large head. The measure is on the back of the tag, and it is right. We have asked twice.'], [/^a_helm/, 'For a boy who is going up to the walls. His mother is paying for it, and he is not to know.'], [/^a_cuirass/, 'It was his brother\'s, and it does not fit. He would like one that does. He does not want the old one melted down.'], [/^a_cuirass/, 'For the captain of a guard. He was thinner when he was measured. Leave something over at the sides.'],
  [/^a_greaves|^a_sabatons/, 'She walks to Hollin and back every day, and there is a dog.'], [/^a_gaunt/, 'For somebody who keeps bees, and has thought about it for a long time.'], [/^a_gaunt/, 'Only the left one is really needed. But who would sell him only a left one?'], [/^sh_/, 'It is for the wall, in the hall. There will be a goose painted on it afterwards.'], [/^sh_/, 'He stood behind somebody else\'s for two years, and now he would like one of his own.'],
  [/./, 'Nobody has come to ask about this one for a while. The money was paid in advance.'] ];
const GR = ['any that will do its work', 'a fine one', 'a superb one'];
const week = () => floor(dayOf() / 7), T = () => S.world.tags || (S.world.tags = {}), cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const NAMES = ['Ada Crumb', 'Old Fenn', 'Willem Gask', 'the widow Sloe', 'Piet Hollar', 'Esther Quay', 'Col Budge', 'Greta Holm', 'the ferryman', 'Tobit Lane', 'Nora Wick', 'the sexton', 'Matti Rudd', 'the miller\'s eldest', 'Bess Harrow'];
const benchOf = ob => { const k = forgeOwner(ob); if (k) return k; const c = G.cell; return c?.far && !c.makers ? 'far' + c.id : c?.city && ['smith', 'armour'].includes(c.city.role) ? `far_${c.city.land.gx}_${c.city.land.gy}` : null; };
export function tagsOf(b) { if (!b) return null; const t = T()[b]; if (t && (t.w === week() || t.took != null)) return t; const s = `${S.seed || S.name}|${b}|${week()}`, sk = R.sk('smith'), pool = R.RECIPES.filter(r => r.st === 'smith' && /^(w|a|sh)_/.test(r.out[0]) && ITEMS[r.out[0]] && r.lv <= sk + 12 && !ITEMS[r.out[0]].unique && FOR.some(([re]) => re.source !== '.' && re.test(r.out[0]))); if (!pool.length) return null; const L = [], L0 = X.farLand && /^far_(\d+)_(\d+)/.exec(b) ? X.farLand(+RegExp.$1, +RegExp.$2)?.folkNames : null;
  for (let i = 0; i < 3; i++) { const r = pool[hash(s + i) % pool.length], id = r.out[0]; if (L.some(q => q.id === id)) continue; const A = FOR.map((q, j) => j).filter(j => FOR[j][0].source !== '.' && FOR[j][0].test(id) && !L.some(q => q.i === j)), d = ITEMS[id], g = min(2, max(0, floor((sk - r.lv) / 18) + (hash(s + i + 'g') % 3 === 0 ? 1 : 0))); L.push({ i: A.length ? A[hash(s + i + 'w') % A.length] : FOR.length - 1, id, g, pay: round(d.val * (.9 + g * .75) + 12 + r.lv * .8), who: L0?.length ? L0[hash(s + i + 'n') % L0.length].name : NAMES[hash(s + i + 'n') % NAMES.length] }); }
  return T()[b] = { w: week(), L, took: null, day: 0, done: [] }; }
const spare = e => e ? max(0, e.n - (e.s || 0) - Object.values(S.eq).filter(id => id === e.id).length) : 0;
const fits = q => S.inv.filter(e => baseOf(e.id) === q.id && gradeOf(e.id) >= q.g && spare(e)).sort((a, b) => gradeOf(a.id) - gradeOf(b.id))[0];
const due = t => t.day + 10 - dayOf();
const timeLeft = t => { const d = due(t); return d < 0 ? 'Late.' : d === 0 ? 'Due today.' : d === 1 ? 'Due tomorrow.' : d + ' days left.'; };
const reward = (q, t, e) => round(q.pay * (due(t) < 0 ? .7 : 1) * (1 + (e ? gradeOf(e.id) - q.g : 0) * .2));
const active = (b, t, i) => T()[b] === t && t.took === i && !t.done.includes(i);
const where = b => NPCS[b] ? `${NPCS[b].name}’s bench` : `the forge in ${G.cell.city?.land?.town || G.cell.far?.town || G.cell.name}`;
const needOf = q => R.RECIPES.find(r => r.st === 'smith' && r.out[0] === q.id)?.need || [], matText = q => needOf(q).map(([i, n]) => `${n} ${(ITEMS[i]?.name || i).toLowerCase()}`).join(', ');
// Settle each material separately. A smith only buys replacements for what is missing.
function returns(q) {
  const needed = new Map(), goods = [];
  for (const [id, n] of needOf(q)) needed.set(id, (needed.get(id) || 0) + n);
  let cost = 0;
  for (const [id, n] of needed) {
    const count = min(n, spare(S.inv.find(e => e.id === id)));
    if (count) goods.push([id, count]);
    cost += (n - count) * (ITEMS[id]?.val || 1);
  }
  return { goods, cost: round(cost) };
}
const DONE = ['{W} turns it over, and tries the edge with a thumb, and does not say anything. Then the money is counted out on the bench, slowly.', '"That is it," says {W}. "That is just what I meant." It goes home under a coat.', '{W} has brought the wrong change, and will not hear of leaving it. In the end you are given a jar of plums as well.', '{W} asks who made it, and is told, and looks round the door to see what you look like.'];
export function tagCard(ob, back) {
  const b = benchOf(ob), t = tagsOf(b); if (!t) return;
  const acts = {}, rows = t.L.map((q, i) => {
    if (t.done.includes(i)) return '';
    const mine = t.took === i, item = mine && fits(q), pay = mine ? reward(q, t, item) : q.pay;
    let text;
    if (item) text = `${timeLeft(t)} Hang it up with your ${ITEMS[item.id].name.toLowerCase()}.`;
    else if (mine) {
      const { cost, goods } = returns(q);
      const price = cost ? `${goods.length ? 'the rest of the materials and ' : ''}${cost} coin` : 'the materials';
      text = `${timeLeft(t)} Hang the tag back with ${price}.`;
    } else text = `With it: ${matText(q)}.`;
    acts['t' + i] = () => mine ? item ? give(b, t, i, item, back) : drop(b, t, i, ob, back) : take(b, t, i, ob, back);
    return `<div class="row${t.took != null && !mine ? ' off' : ''}" data-a="t${i}" style="flex-wrap:wrap"><span class="n">${esc(ITEMS[q.id].name)}, ${esc(GR[q.g])}<small>For ${esc(q.who)}. ${esc(FOR[q.i][1])}</small><small>${esc(text)}</small></span><span class="v">${pay}c</span></div>`;
  }).join('');
  const c = card({ title: 'Tags over the bench', cls: 'sm', body: `<p class="dim">Take one, and what it is made of comes with it. You can make it wherever there is a forge, and you have ten days.</p><div class="rows">${rows || '<p>There is only the string. There will be new ones next week.</p>'}</div>`, foot: '<button data-a="b">Back to the bench</button>' }); bind(c, { ...acts, b: () => { close(); back?.(); } }); open(c, { name: 'tags' }); X.sfx?.('page'); }
function take(b, t, i, ob, back) {
  if (tagsOf(b) !== t || t.took != null || t.done.includes(i)) return;
  const q = t.L[i]; t.took = i; t.day = dayOf(); t.where = where(b);
  for (const [id, n] of needOf(q)) R.addItem(id, n);
  R.journal(`I took a tag for ${q.who} from ${t.where}. ${ITEMS[q.id].name}, ${GR[q.g]}. ${FOR[q.i][1]} I have until day ${t.day + 10} to bring it back.`);
  X.sfx?.('pick'); X.toast?.(`With it: ${matText(q)}.`, 'loot'); tagCard(ob, back);
}
function drop(b, t, i, ob, back) {
  if (!active(b, t, i)) return;
  const { goods, cost } = returns(t.L[i]);
  if (S.gold < cost) return X.toast?.(`You need ${cost} coin for the missing materials.`, 'warn');
  for (const [id, n] of goods) R.removeItem(id, n);
  if (cost) { S.gold -= cost; X.sfx?.('coin'); }
  t.took = null;
  X.toast?.(cost ? `${cost} coin for the missing materials.` : 'You put it all back in the box.');
  tagCard(ob, back);
}
function give(b, t, i, e, back) {
  if (!active(b, t, i)) return;
  const q = t.L[i], late = due(t) < 0;
  if (!e || fits(q) !== e || !R.removeItem(e.id, 1)) return;
  const better = gradeOf(e.id) - q.g, pay = reward(q, t, e);
  S.gold += pay; t.done.push(i); t.took = null; X.sfx?.('coin'); R.gain?.('smith', 6 + q.g * 4); S.stats.tags = (S.stats.tags || 0) + 1; if (NPCS[b] && npcAlive(b)) { const s = S.npc[b] = S.npc[b] || {}; s.disp = (s.disp || 0) + (late ? 1 : 4); } const c = card({ title: ITEMS[q.id].name, cls: 'sm', body: `<p>${esc(cap(DONE[hash(b + i + t.w) % DONE.length].replace(/\{W\}/g, q.who)).replace(/^"(.)/, (m, a) => `"${a.toUpperCase()}`))}</p><p class="dim">${pay} coin.${late ? ' It was late, and that has been taken off.' : better > 0 ? ' It was better than what was asked for, and that has been put on.' : ''}</p>`, foot: '<button class="pri" data-a="x">Good.</button>' }); bind(c, { x: () => { close(); back?.(); } }); open(c, { name: 'tags' }); }
// a tag that has been taken and forgotten: after three weeks it is off the string, and the smith thinks the less of you
on('time', () => { const A = S.world?.tags; if (!A) return; for (const b in A) { const t = A[b]; if (t.took != null && dayOf() - t.day > 21) { t.took = null; if (NPCS[b]) { const s = S.npc[b] = S.npc[b] || {}; s.disp = (s.disp || 0) - 6; } } else if (t.took == null && t.w < week() - 3) delete A[b]; } });
// at the bench: a button with how many there are
// The tag travels with the work. Only the original bench takes it back.
{ const was = X.craft; X.craft = (st, ob) => {
  was(st, ob); if (st !== 'smith' || G.menu !== 'craft') return;
  const m = document.getElementById('modal'), row = m?.querySelector('.body .chips'); if (!row) return;
  for (const [b, t] of Object.entries(S.world.tags || {})) {
    if (t.took == null) continue;
    const q = t.L[t.took], idx = R.RECIPES.findIndex(r => r.st === 'smith' && r.out[0] === q.id);
    const name = m.querySelector(`[data-a="mk"][data-id="${idx}"] .n`);
    if (!name) continue;
    const note = document.createElement('small');
    note.textContent = `Tag for ${q.who} · ${GR[q.g]} · ${t.where || NPCS[b]?.name || 'the original bench'} · ${timeLeft(t)}`;
    name.appendChild(note);
  }
  const t = tagsOf(benchOf(ob)); if (!t) return;
  const n = t.L.length - t.done.length, k = document.createElement('button'); k.dataset.tg = '1'; k.textContent = t.took != null ? 'Your tag' : `Tags (${n})`; k.addEventListener('click', e => { e.stopPropagation(); close(); tagCard(ob, () => X.craft(st, ob)); }); row.appendChild(k); }; }
X.tagTest = { tagsOf, tagCard, benchOf, FOR, fits, take, give, drop, needOf };
