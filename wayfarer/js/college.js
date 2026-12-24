// Wayfarer: the Ashlar College and real spellmaking (Build 13.8). Harron's tower takes students now. Join (any school
// of magic at 25, or Intelligence 50) and you may build spells at his table: choose how it is cast (on yourself, by
// touch, as a bolt, or as a burst around you), then up to three effects you know from your own spells, each with its
// strength, how long it lasts, and how wide it lands. The mana it will cost and the rank it needs follow from that.
// Made spells are kept with the save (S.custom, as Harron's old way kept them) and rebuilt on load.
import { S, X } from './core.js';
import { SPELLS, EFFECTS, SKILLS, TIER_NEED } from './data.js';
import * as R from './rules.js';
import * as C from './combat.js';
import { Q } from './quests.js';
import { card, bind, open, close } from './ui.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const MAGIC = Object.keys(SKILLS).filter(k => SKILLS[k].g === 'Magic');
const canJoin = () => MAGIC.some(k => R.sk(k) >= 25) || R.at('int') >= 50;
const DEL = [['self', 'On yourself', 1], ['touch', 'By touch', .8], ['bolt', 'As a bolt', 1], ['area', 'In a burst around you', 1.3]];
const EL_N = { fire: 'Fire', frost: 'Frost', storm: 'Storm', shadow: 'Shadow', holy: 'Holy light', nature: 'Thorn and sting', phys: 'Force', water: 'Water' };
const NO = new Set(['bindspirit', 'farhand', 'stoneform', 'howl']);
// what you can build with: every harm and effect in a spell you know, at the best rate you know it
function known() {
  const o = {};
  for (const id of S.spells) { const sp = SPELLS[id]; if (!sp || sp.tier > 4) continue;
    if (sp.dmg && sp.el && ['bolt', 'touch', 'area'].includes(sp.kind)) { const k = 'harm_' + sp.el, u = sp.cost / sp.dmg; if (!o[k] || u < o[k].u) o[k] = { k, n: `${EL_N[sp.el] || sp.el} harm`, harm: 1, el: sp.el, u, sch: sp.sch, tier: sp.tier, base: sp.dmg, col: sp.col }; }
    for (const f of sp.fx || []) { if (NO.has(f[0]) || !EFFECTS[f[0]] || f[1] < 0) continue; const k = f[0], u = sp.cost / (Math.max(1, f[1]) * Math.sqrt(Math.max(1, f[2] || 1))); if (!o[k] || u < o[k].u) o[k] = { k, n: EFFECTS[k].n, good: !!EFFECTS[k].good, u, sch: sp.sch, tier: sp.tier, base: f[1], dur: f[2], col: sp.col }; } }
  return o;
}
const magsOf = e => e.harm ? [10, 20, 35, 55, 80, 120] : e.base <= 1 ? [1] : [...new Set([.5, 1, 1.5, 2, 3].map(k => Math.max(1, Math.round(e.base * k))))];
const dursOf = e => e.harm || !e.dur ? [0] : [5, 15, 30, 60, 120, 300];
const AREAS = [0, 3, 6, 10];
const fits = (e, del) => del === 'self' ? !e.harm && e.good : !e.good;
function build(st, K) {
  const effs = st.e.map(x => ({ ...x, src: K[x.k] })).filter(x => x.src); if (!effs.length) return null; const dm = DEL.find(d => d[0] === st.del)[2], ar = st.del === 'bolt' || st.del === 'area' ? st.area : 0;
  let cost = 0, top = effs[0].src, topC = -1, base = 0; for (const x of effs) { const e = x.src, c = e.harm ? e.u * x.mag : e.u * Math.max(1, x.mag) * Math.sqrt(Math.max(1, x.dur || 1)); cost += c; base += e.harm ? e.u * e.base : e.u * Math.max(1, e.base) * Math.sqrt(Math.max(1, e.dur || 1)); if (c > topC) { top = e; topC = c; } }
  cost = Math.max(5, Math.round(cost * dm * (1 + ar / 8) * (effs.length > 1 ? 1.1 : 1))); const tier = Math.min(4, Math.max(...effs.map(x => x.src.tier)) + (cost > base * dm * 2 ? 1 : 0));
  const harm = effs.find(x => x.src.harm), fx = effs.filter(x => !x.src.harm).map(x => [x.k, x.mag, x.dur || 0]);
  const sp = { n: st.name || `${effs.map(x => x.src.n.replace(' harm', '')).join(' and ')}`, sch: top.sch, tier, cost, kind: st.del, col: top.col || [.8, .7, 1], made: 1, d: `Made at the Ashlar College: ${DEL.find(d => d[0] === st.del)[1].toLowerCase()}, ${effs.map(x => `${x.src.n}${x.src.harm ? ' ' + x.mag : x.mag > 1 ? ' ' + x.mag : ''}${x.dur ? ` for ${x.dur}s` : ''}`).join(', ')}${ar ? `, ${ar} paces wide` : ''}.` };
  if (harm) { sp.dmg = harm.mag; sp.el = harm.src.el; } else if (st.del !== 'self') { sp.dmg = 0; sp.el = 'phys'; } if (fx.length) sp.fx = fx; if (st.del === 'bolt') { sp.spd = 24; if (ar) sp.area = ar; } if (st.del === 'area') sp.area = Math.max(3, ar);
  return sp;
}
const fee = sp => Math.round((20 + sp.cost * 3 + sp.tier * 40) * (S.college ? .5 : 1));
export function makerUI() {
  const st = { del: 'bolt', e: [], area: 0, name: '' };
  const draw = () => { const K = known(), av = Object.values(K).filter(e => fits(e, st.del) && !st.e.some(x => x.k === e.k)); st.e = st.e.filter(x => K[x.k] && fits(K[x.k], st.del)); const sp = build(st, K), f = sp ? fee(sp) : 0;
    const chips = (list, cur, a, idx, fmt = v => v) => list.map(v => `<button class="${v === cur ? 'on' : ''}" data-a="${a}" data-id="${idx}" data-k="${v}">${fmt(v)}</button>`).join('');
    const c = card({ title: 'Making a spell', sub: 'The Ashlar College', cls: 'sm', body: `<p class="say">Choose how it is cast, then what it does. You can only put in what you already know how to do.</p>
      <p class="dim" style="margin:8px 0 4px">How it is cast</p><div class="chips">${DEL.map(([k, n]) => `<button class="${k === st.del ? 'on' : ''}" data-a="del" data-id="${k}">${n}</button>`).join('')}</div>
      ${st.e.map((x, i) => { const e = K[x.k]; return `<div style="margin:10px 0 4px;padding:6px 8px;border:1px solid var(--line);border-radius:8px"><b>${esc(e.n)}</b> <button class="flat" data-a="rm" data-id="${i}" style="min-height:0;font-size:12px">remove</button>
        <p class="dim" style="margin:4px 0 2px">${e.harm ? 'Harm' : 'Strength'}</p><div class="chips">${chips(magsOf(e), x.mag, 'mag', i)}</div>${dursOf(e)[0] ? `<p class="dim" style="margin:4px 0 2px">Seconds</p><div class="chips">${chips(dursOf(e), x.dur, 'dur', i)}</div>` : ''}</div>`; }).join('')}
      ${st.e.length < 3 ? `<p class="dim" style="margin:8px 0 4px">Add an effect</p><div class="chips">${av.map(e => `<button data-a="add" data-id="${e.k}">${esc(e.n)}</button>`).join('') || '<span class="dim">Nothing you know works cast this way.</span>'}</div>` : ''}
      ${st.del === 'bolt' || st.del === 'area' ? `<p class="dim" style="margin:8px 0 4px">How wide it lands (paces)</p><div class="chips">${chips(st.del === 'area' ? AREAS.slice(1) : AREAS, st.area, 'area', 0)}</div>` : ''}
      <p class="dim" style="margin:8px 0 4px">Name</p><input id="cs_name" maxlength="32" value="${esc(st.name)}" placeholder="${esc(sp?.n || 'A name for it')}" style="width:100%;font:inherit;padding:6px;border-radius:8px;border:1px solid var(--line)">
      ${sp ? `<p style="margin-top:10px"><b>${sp.cost} mana</b> at no skill · ${['Novice', 'Apprentice', 'Journeyman', 'Expert', 'Master'][sp.tier]} ${SKILLS[sp.sch].n} (needs ${TIER_NEED[sp.tier]}) · ${C.spellCost(sp)} mana for you · fee ${f} coin${S.college ? ' (a student\'s rate)' : ''} · you have ${S.gold}</p>` : '<p class="dim" style="margin-top:10px">Add at least one effect.</p>'}`,
      foot: `<button data-a="close">Not today</button><button class="pri" data-a="go" ${!sp || S.gold < f ? 'disabled' : ''}>Make it</button>` });
    const nm = () => { const i = c.querySelector('#cs_name'); if (i) st.name = i.value.trim(); };
    bind(c, { del: d => { nm(); st.del = d.id; if (st.del === 'area' && !st.area) st.area = 3; draw(); }, add: d => { nm(); const e = K[d.id]; st.e.push({ k: d.id, mag: e.harm ? 20 : e.base, dur: e.dur ? Math.max(5, e.dur) : 0 }); draw(); }, rm: d => { nm(); st.e.splice(+d.id, 1); draw(); },
      mag: (d, b) => { nm(); st.e[+d.id].mag = +b.dataset.k; draw(); }, dur: (d, b) => { nm(); st.e[+d.id].dur = +b.dataset.k; draw(); }, area: (d, b) => { nm(); st.area = +b.dataset.k; draw(); },
      go: () => { nm(); const s2 = build(st, known()); if (!s2) return; const f2 = fee(s2); if (S.gold < f2) return; if (st.name) s2.n = st.name; const Cu = S.custom || (S.custom = { n: 0, sp: {} }), id = 'cs_' + (++Cu.n); Cu.sp[id] = s2; SPELLS[id] = s2; S.spells.push(id); S.gold -= f2; X.sfx?.('level'); close(); X.toast?.(`New spell: ${s2.n}.`, 'skill'); window.__made = id; } });
    open(c, { name: 'spellmaking' }); };
  draw();
}
X.spellMaker = makerUI;
// the College, in Harron's tower
const old = Q.T.find(t => t.npc === 'corwin' && t.q === 'Help me make a spell'); if (old) old.when = () => false;
Q.topic('corwin', 'The College', () => !S.college, () => canJoin()
  ? ['The tower takes students now. I ought to say that it is not my College. It is a good deal older than I am, and most of it is somewhere else. I only keep its house in the Vale. But somebody has to teach people properly, because if nobody does, then they learn it out of graves.', 'You know enough already for it to be worth my while. If you say yes, then you are a student here from today. You may use my table, for half of what the others pay, and you may read whatever is on the lower shelves.']
  : ['The tower takes students now. This is the Vale\'s house of the Ashlar College. I would have to say no to you, for the moment. I am sorry. They said no to me as well, the first time.', 'Come back when you have got one school of the art as far as twenty-five. An Intelligence of fifty would do, too. There are some people who have only the head for it, and they are no trouble.'], () => { if (canJoin()) { S.college = 1; S.perkBonus = (S.perkBonus || 0); R.journal('Harron Ashlar took me as a student of the Ashlar College. I can make spells at his table.'); X.toast?.('You are a student of the Ashlar College.', 'quest'); } });
Q.topic('corwin', 'Make a spell', () => !!S.college, ['Sit down, and put your hands flat on the wood. First you have to choose how it is to leave you, and then what it is to do. You can only put in what you already know. When you have finished I will tell you what it costs.'], null, () => [{ t: 'Begin', then: () => { setTimeout(makerUI, 30); return null; } }, { t: 'Not today.', then: () => null }]);

// ---------- Build 15.5 (Rod): Harron keeps only the Vale's house of the College, and his apprentice takes it on if he is gone ----------
// Edda Fenwick sits in the tower. While Harron lives she is his apprentice. If he dies (the Vale's fall can take him) she
// keeps the Vale house: joining, spellmaking, his teaching and his spells all pass to her. Losing him is part of what the
// fall costs the Vale.
import { NPCS, npcAlive } from './people.js';
const gone = () => !npcAlive('corwin');
NPCS.edda = { id: 'edda', name: 'Edda Fenwick', title: "Harron's apprentice", people: 'human', look: { female: true, hairStyle: 2, hair: 0x6a4a2a, outfit: 'robe', top: 0x7a5aa8, freckles: true, brow: .2 }, faction: 'none', lvl: 9, home: 'tower', sched: 'stay', work: { cell: 'in_tower', spot: 'seat', act: 'sit' },
  bio: 'Came up from Little Hollin to learn the art from Harron. He told her on the first day that he did not take pupils, and he has told her so every day for six years. She reads in the window seat until he forgets, and starts to teach.',
  greet: ['The tower is open, you may come up. Take care on the stairs. The fourth step is not always there. It is not a joke. He did it a long time ago, to keep people out, and he has forgotten how to undo it.', 'Have you come about the College? I can tell you how it works. If you have come to see Harron, then I would give him an hour. He has had a letter.'],
  sells: [['p_mana', 3], ['sc_detlife', 1]], gold: 120, buys: ['book', 'ingr'],
  topics: [{ q: 'The College', a: ['The Ashlar College is very old, and its masters live a long way from here. They keep a house in every country that will have them. This tower is the house for the Vale, and Harron keeps it. He would say that it keeps him.', 'I write the letters to the masters. They write back about once a year. They always ask whether Harron is still alive, and I have never been able to tell from the way that they put it which answer they are hoping for.'] }] };
Object.defineProperty(NPCS.edda, 'trains', { get: () => gone() ? NPCS.corwin?.trains : undefined, configurable: true });
Object.defineProperty(NPCS.edda, 'spells', { get: () => gone() ? NPCS.corwin?.spells : undefined, configurable: true });
Q.topic('edda', 'Harron', () => !gone(), ['He has been teaching me for six years. For weeks he forgets that I am here. Then he comes down in the middle of the night, with a candle, and tells me everything, and I have to write it on my arm.', 'He does not talk about the war. I used to ask. Then I found his name in one of the books, on a list, and there were four other names beside it. I put the book back. I have not asked him since.']);
Q.topic('edda', 'Harron', () => gone(), ['He is gone. I have not moved anything. There are notes of his in all my books, to say that I have got it wrong, and I keep on finding new ones.', 'The masters of the College have written to me. The house in the Vale is mine, if I want it. There was a key in with the letter. He had given me one already, years ago, and he never said what it was for.']);
Q.topic('edda', 'Join the College', () => gone() && !S.college, () => canJoin()
  ? ['The house still takes students. I think that he would have wanted that, although he used to hide when they came. You know enough to begin. If you say yes, then you may use the table, for half of what the others pay.']
  : ['The house still takes students, but I cannot take you yet. It has to be one school of the art at twenty-five, or an Intelligence of fifty. It was his rule. I have thought of changing it, and then I have not liked to.'], () => { if (canJoin()) { S.college = 1; R.journal('Edda Fenwick took me as a student at the Vale house of the Ashlar College, in Harron\'s place.'); X.toast?.('You are a student of the Ashlar College.', 'quest'); } });
Q.topic('edda', 'Make a spell', () => gone() && !!S.college, ['Sit down. It works for me as well, only that it is slower. First you choose how it is to leave you, and then what it is to do. He used to hum while they were choosing. I will not do that.'], null, () => [{ t: 'Begin', then: () => { setTimeout(makerUI, 30); return null; } }, { t: 'Not today.', then: () => null }]);
