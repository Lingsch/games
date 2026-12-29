// Wayfarer: making magic. Three things, all at a rune bench (Hobb's, Harron's tower, or the one in your cottage):
// - Break down an enchanted or rune-cut thing and learn what was in it (the thing is lost). Cutting a rune also teaches
//   you its two patterns, one for weapons and one for armour.
// - Enchant: put one thing you know into one weapon, piece of armour, shield, ring or amulet, burning a bound spirit
//   (a lit wick-lamp). How strong depends on the spirit (lesser, common or greater, from what you bound) and Runecraft.
// - Rings and amulets are worn (two rings, one amulet), plain or enchanted.
// And at Harron's tower, Harron will help you make a spell of your own from one you know: stronger, longer, or with a
// second effect from another spell, for a fee. An enchanted thing or a made spell is its own entry ('w_sword_iron~3',
// 'cs_2'), written down in the save and made again on load.
import { S, X, G } from './core.js';
import { ITEMS, SPELLS, EFFECTS, TIER_NEED } from './data.js';
import * as R from './rules.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';

// ---------- what can be put into things ----------
export const ARMOUR_FX = { fortHp: [12, 'Vigour'], fortMp: [15, 'the Mind'], fortSt: [15, 'Wind'], resFire: [20, 'Cinders'], resFrost: [20, 'the Hearth'], armor: [5, 'Stone'], swift: [4, 'Haste'], feather: [25, 'Feathers'], regen: [1, 'Mending'], fortDmg: [6, 'the Bull'], nightEye: [1, 'the Owl'], waterBr: [1, 'the Mere'] };
export const WEAPON_FX = { runeFire: [5, 'Burning', 'burns'], runeSwift: [8, 'Haste', 'quicker swings'], runeStagger: [12, 'Thunder', 'staggers'], runeLeech: [6, 'Thirst', 'drinks health'], runeHoly: [7, 'the Four', 'harms the dead'] };
const SPIRIT = { wicklamp_lit: [1, 'lesser'], wicklamp_lit2: [1.6, 'common'], wicklamp_lit3: [2.3, 'greater'] };
const know = () => S.know || (S.know = { a: [], w: [] });
const learn = (kind, id) => { const k = know()[kind]; if (k.includes(id)) return false; k.push(id); return true; };
// the five old runes teach their patterns when cut
X.runeCut = r => { const f = R.RUNE_FX[r]; if (!f) return; const a = learn('w', f.w[0]), b = learn('a', f.a[0]); if (a || b) X.toast?.(`You have the pattern of the Rune of ${f.n} now.`, 'skill'); };
// ---------- enchanted things ----------
const reg = () => S.ench || (S.ench = { n: 0, items: {} });
function make(id, e) {
  if (!ITEMS[e.base]) X.gradeVariant?.(e.base); const b = ITEMS[e.base]; if (!b) return null; const W = e.w ? WEAPON_FX[e.fx] : ARMOUR_FX[e.fx]; if (!W) return null;
  ITEMS[id] = { ...b, id, name: `${b.name} of ${W[1]}`, val: Math.round(b.val + 25 * e.mag / W[0] * 10), ench: e, ...(e.w ? { hit: [e.fx, e.mag] } : { fx: { ...(b.fx && !Array.isArray(b.fx) ? b.fx : {}), [e.fx]: e.mag } }) }; return id;
}
X.enchScan = () => { for (const [id, e] of Object.entries(reg().items)) make(id, e); };
X.enchScan();
const enchantable = d => d && !d.unique && !d.ench && !d.quest && (d.type === 'weapon' || d.type === 'armor' || d.type === 'shield' || d.wear) && !d.tool;
export function enchant(id, fx, spirit) {
  const d = ITEMS[id], w = d?.type === 'weapon', T = w ? WEAPON_FX : ARMOUR_FX; if (!enchantable(d) || !T[fx] || !know()[w ? 'w' : 'a'].includes(fx) || !R.itemCount(spirit) || !SPIRIT[spirit] || !R.itemCount(id)) return null;
  const mag = Math.max(1, Math.round(T[fx][0] * SPIRIT[spirit][0] * (R.hasPerk('rune', 3) ? 1.33 : 1) * (.6 + R.sk('rune') / 125) * (T[fx][0] <= 1 ? 0 : 1) * 10) / 10) || 1, E = reg(), nid = `${id}~${++E.n}`, e = { base: id, fx, mag: T[fx][0] <= 1 ? 1 : mag, w };
  E.items[nid] = e; make(nid, e); const slot = Object.keys(S.eq).find(k => S.eq[k] === id);
  const lamp = R.takeItem(spirit), paired = S.eq.weapon === id && S.eq.left === id;
  R.addItem(nid, 1, R.takeItem(id));
  R.moveRunes(id, nid);
  R.addItem('wicklamp', 1, lamp);
  if (paired) { S.eq.weapon = nid; S.eq.left = id; }
  else if (slot) S.eq[slot] = nid;
  if (slot) X.regear?.();
  R.gain('rune', 20); X.sfx?.('anvil'); S.stats.enchanted = (S.stats.enchanted || 0) + 1; return nid;
}
export function breakDown(id) {
  const d = ITEMS[id]; if (!d || !R.itemCount(id) || d.quest) return null; const got = [];
  if (d.hit && WEAPON_FX[d.hit[0]] && learn('w', d.hit[0])) got.push(WEAPON_FX[d.hit[0]][1]);
  if (d.fx && !Array.isArray(d.fx)) for (const k in d.fx) if (ARMOUR_FX[k] && learn('a', k)) got.push(EFFECTS[k]?.n || k);
  for (const r of R.runesOn(id)) { if (learn('w', R.RUNE_FX[r].w[0])) got.push(WEAPON_FX[R.RUNE_FX[r].w[0]][1]); if (learn('a', R.RUNE_FX[r].a[0])) got.push(EFFECTS[R.RUNE_FX[r].a[0]].n); }
  R.removeItem(id, 1); R.gain('rune', 10); X.sfx?.('craft'); return got;
}
const breakable = id => { const d = ITEMS[id]; return d && !d.quest && ((d.fx && !Array.isArray(d.fx) && Object.keys(d.fx).some(k => ARMOUR_FX[k])) || (d.hit && WEAPON_FX[d.hit[0]]) || !!S.runed[id]) && (d.type === 'weapon' || d.type === 'armor' || d.type === 'shield' || d.wear); };
// the rune bench gets two more parts
let pick = null;
X.benchRows = (row, icon) => {
  const k = know(), spirits = Object.keys(SPIRIT).filter(s => R.itemCount(s)), items = [...new Set(S.inv.map(i => i.id))].filter(id => enchantable(ITEMS[id])), br = [...new Set(S.inv.map(i => i.id))].filter(breakable);
  let h = `<p style="margin:12px 0 4px"><b>Enchant</b> <span class="dim">· needs a burning wick-lamp · you know ${k.a.length + k.w.length} ${k.a.length + k.w.length === 1 ? 'pattern' : 'patterns'}</span></p>`;
  if (!spirits.length) h += '<p class="dim">No burning wick-lamp. Cast Bind Spirit on something, carry an empty lamp, and see it off before the spell does.</p>';
  else if (!k.a.length && !k.w.length) h += '<p class="dim">You know no patterns yet. Cut a rune, or break something enchanted.</p>';
  else if (!pick) h += `<div class="rows">${items.map(id => row(icon(id), ITEMS[id].name, 'choose', { a: 'epick', id, off: !(ITEMS[id].type === 'weapon' ? k.w.length : k.a.length) })).join('') || '<p class="dim">Nothing to enchant.</p>'}</div>`;
  else { const w = ITEMS[pick].type === 'weapon', T = w ? WEAPON_FX : ARMOUR_FX; h += `<p>Into <b>${ITEMS[pick].name}</b>: <button data-a="eback">another</button></p><div class="rows">${(w ? k.w : k.a).map(fx => spirits.map(s => row('rune', `${w ? T[fx][2] : EFFECTS[fx]?.n || fx}`, SPIRIT[s][1], { a: 'ench', id: fx, sub: `of ${T[fx][1]} · burns a ${SPIRIT[s][1]} spirit`, k: s })).join('')).join('')}</div>`; }
  if (br.length) h += `<p style="margin:12px 0 4px"><b>Break down</b> <span class="dim">· the thing is lost; its pattern is yours</span></p><div class="rows">${br.map(id => row(icon(id), ITEMS[id].name, 'break', { a: 'brk', id })).join('')}</div>`;
  return h;
};
X.benchActs = (redo) => ({ epick: d => { pick = d.id; redo(); }, eback: () => { pick = null; redo(); },
  ench: d => { const nid = enchant(pick, d.id, d.k); pick = null; if (nid) X.toast?.(`${ITEMS[nid].name}`, 'loot'); redo(); },
  brk: d => { const got = breakDown(d.id); if (got) X.toast?.(got.length ? `Learned: ${got.join(', ')}.` : 'Nothing new in it.', got.length ? 'skill' : ''); redo(); } });
// weapons hit with what is in them
X.weaponHit = () => { const d = ITEMS[S.eq.weapon]; return d?.hit ? [d.hit[0], d.hit[1] * (1 + R.sk('rune') / 200)] : null; };
// spirits come in three sizes, by what you bound
X.spiritFor = e => { const l = e.lvl || 1; return l >= 12 ? 'wicklamp_lit3' : l >= 6 ? 'wicklamp_lit2' : 'wicklamp_lit'; };
// ---------- spellmaking, at Harron's tower ----------
const cust = () => S.custom || (S.custom = { n: 0, sp: {} });
X.spellScan = () => { for (const [id, sp] of Object.entries(cust().sp)) SPELLS[id] = sp; };
X.spellScan();
const MAKE_OK = k => ['bolt', 'self', 'target', 'touch'].includes(SPELLS[k]?.kind) && !k.startsWith('cs_');
const POW = [.75, 1, 1.5, 2], LEN = [1, 1.5, 2.5];
export function makeSpell(base, pw, ln, add) {
  const b = SPELLS[base], a = add ? SPELLS[add] : null; if (!b || !S.spells.includes(base) || (add && !S.spells.includes(add))) return null;
  const P = POW[pw], L = LEN[ln], fx = (b.fx || []).map(f => [f[0], Math.round(f[1] * (f[2] ? 1 : P) * (f[2] ? Math.sqrt(P) : 1) * 10) / 10, Math.round(f[2] * L)]).concat(a ? (a.fx || []).map(f => [f[0], f[1], Math.round(f[2] * L)]) : []);
  const cost = Math.round(b.cost * Math.pow(P, 1.3) * Math.pow(L, .6) + (a ? a.cost * .6 : 0)), tier = Math.min(3, Math.max(b.tier, a?.tier || 0) + (P >= 1.5 ? 1 : 0)), C = cust(), id = 'cs_' + (++C.n);
  const word = [P > 1.4 ? 'Greater' : P < 1 ? 'Lesser' : '', L > 1.4 ? 'Lasting' : ''].filter(Boolean).join(' ');
  const sp = { ...b, n: `${word ? word + ' ' : ''}${b.n}${a ? ' and ' + a.n : ''}`, cost, tier, fx, ...(b.dmg ? { dmg: Math.round(b.dmg * P) } : {}), d: `Made at Harron's tower from ${b.n}${a ? ' and ' + a.n : ''}.`, made: 1 };
  C.sp[id] = sp; SPELLS[id] = sp; S.spells.push(id); return id;
}
const fee = (b, pw, ln, add) => 40 + Math.round((SPELLS[b]?.cost || 10) * POW[pw] * LEN[ln] * 3) + (add ? 60 : 0);
export function spellUI() {
  const st = { b: S.spells.find(MAKE_OK), pw: 1, ln: 0, add: null }; if (!st.b) { X.toast?.('You know no spell to start from.', 'warn'); return; }
  const draw = () => { const b = SPELLS[st.b], f = fee(st.b, st.pw, st.ln, st.add), mine = S.spells.filter(MAKE_OK);
    const c = card({ title: 'Making a spell', sub: "Harron's tower", cls: 'sm', body: `<p class="say">Start from something you know. Push it harder, make it last, or fold a second one into it. I charge for my time and for the window.</p>
      <p class="dim" style="margin:8px 0 4px">Start from</p><div class="chips">${mine.map(k => `<button class="${k === st.b ? 'on' : ''}" data-a="base" data-id="${k}">${SPELLS[k].n}</button>`).join('')}</div>
      <p class="dim" style="margin:8px 0 4px">Power</p><div class="chips">${POW.map((v, i) => `<button class="${i === st.pw ? 'on' : ''}" data-a="pw" data-id="${i}">×${v}</button>`).join('')}</div>
      ${(b.fx || []).some(x => x[2]) ? `<p class="dim" style="margin:8px 0 4px">Length</p><div class="chips">${LEN.map((v, i) => `<button class="${i === st.ln ? 'on' : ''}" data-a="ln" data-id="${i}">×${v}</button>`).join('')}</div>` : ''}
      ${b.kind !== 'self' ? '' : `<p class="dim" style="margin:8px 0 4px">Fold in</p><div class="chips"><button class="${!st.add ? 'on' : ''}" data-a="add" data-id="">nothing</button>${mine.filter(k => k !== st.b && SPELLS[k].kind === 'self').map(k => `<button class="${k === st.add ? 'on' : ''}" data-a="add" data-id="${k}">${SPELLS[k].n}</button>`).join('')}</div>`}
      <p style="margin-top:10px">${f} coin · you have ${S.gold}</p>`, foot: `<button data-a="close">Not today</button><button class="pri" data-a="go" ${S.gold < f ? 'disabled' : ''}>Make it</button>` });
    bind(c, { base: d => { st.b = d.id; st.add = null; draw(); }, pw: d => { st.pw = +d.id; draw(); }, ln: d => { st.ln = +d.id; draw(); }, add: d => { st.add = d.id || null; draw(); },
      go: () => { const f2 = fee(st.b, st.pw, st.ln, st.add); if (S.gold < f2) return; const id = makeSpell(st.b, st.pw, st.ln, st.add); if (!id) return; S.gold -= f2; X.sfx?.('level'); close(); X.toast?.(`New spell: ${SPELLS[id].n}.`, 'skill'); window.__made = id; } }); open(c, { name: 'spellmaking' }); };
  draw();
}
Q.topic('corwin', 'Help me make a spell', () => S.spells.some(MAKE_OK), ['You would like to make one of your own. Everybody does, in the end. I had four friends who did.', 'Sit down. Do not touch anything. We will try a very small one.'], null, () => [{ t: 'Begin', then: () => { setTimeout(spellUI, 30); return null; } }, { t: 'Not today.', then: () => null }]);
X.magicTest = { enchant, breakDown, makeSpell, know, spellUI, ARMOUR_FX, WEAPON_FX };
