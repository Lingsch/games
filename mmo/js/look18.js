// Build 18k: the wardrobe keeps every gear look you have owned. Any of them can be worn over your real gear, slot by slot,
// for you and each companion, at a wardrobe-keeper or a mirror (the same places as outfits and dyes). Or wear the class
// outfit instead of gear. The art layer draws what shownGear() returns; without the art layer the game draws class outfits.
//
// Save fields:
//   S.ext.looks = { [slot]: { [lookId]: snapshot } }   every look owned; a snapshot is the item's look fields only
//   S.ext.look.wear = { [slot]: lookId }               the hero's choices (S.ext.clook[name].wear for a companion)
//   S.ext.look.outfit = true                           the class outfit instead of gear (S.ext.clook[name].outfit likewise)
// A look id is window.__ART_lookOf(item) when the art layer is there, otherwise 'g:' + the fields the look is made from;
// those are given the art layer's id (and merged) as soon as it is.
import { S, X } from './core.js';
import { RARITY } from './data.js';
import * as Game from './game.js';
import { canChange } from './look10.js';

const SLOTS = ['head', 'chest', 'legs', 'feet', 'neck', 'ring', 'weapon', 'off'];
const SNAP = ['slot', 'name', 'type', 'armorType', 'lvl', 'rarity', 'set', 'crafted', 'signature', 'from'];
const snap = it => { const o = {}; for (const k of SNAP) if (it[k] != null) o[k] = it[k]; o.look = true; return o; };
const fallbackId = it => 'g:' + [it.slot, it.armorType || it.type || '', it.lvl || 0, it.rarity || 0, it.set ? 'd' : it.crafted ? 'c' : 's', it.from || '', it.name || ''].join('|');
const artId = it => { try { return window.__ART_lookOf ? it.slot + ':' + window.__ART_lookOf(it) : null; } catch (e) { return null; } };
const idOf = it => artId(it) || fallbackId(it);
const looks = () => (S.ext.looks = S.ext.looks || {});
const lookOfWho = who => who === 'hero' ? (S.ext.look = S.ext.look || { out: 0, dye: '', skin: -1, h: 0 }) : ((S.ext.clook = S.ext.clook || {})[who] = S.ext.clook[who] || { out: -1, dye: '', skin: -1, h: 0 });

// remember one item's look
export function seeLook(it) {
  if (!it || !SLOTS.includes(it.slot) || it.junk || it.book) return;
  const L = looks(), sl = (L[it.slot] = L[it.slot] || {}), id = idOf(it);
  if (!sl[id]) sl[id] = snap(it);
}
// everything you own: worn by any of your classes, in your bags and bank, on your companions
export function scan() {
  for (const it of S.bag || []) seeLook(it);
  for (const it of S.bank || []) seeLook(it);
  for (const it of Object.values(S.gear?.[S.heroCls] || {})) seeLook(it);   // the class you play (another class's gear counts once you play it)
  for (const set of Object.values(S.ext.cgear || {})) for (const it of Object.values(set || {})) seeLook(it);
}
// fallback ids get the art layer's id once it is loaded; two that turn out to be the same look become one
export function rekey() {
  if (!window.__ART_lookOf) return;
  const L = looks(), moved = {};
  for (const [sl, m] of Object.entries(L)) for (const [id, s] of Object.entries(m)) if (id.startsWith('g:')) { const a = artId(s); if (a) { if (!m[a]) m[a] = s; delete m[id]; moved[id] = a; } }
  if (!Object.keys(moved).length) return;
  const fix = w => { if (w) for (const [sl, id] of Object.entries(w)) if (moved[id]) w[sl] = moved[id]; };
  fix(S.ext.look?.wear); for (const c of Object.values(S.ext.clook || {})) fix(c.wear);
}
let t18 = 0;
X.tick.push(dt => { if ((t18 -= dt) > 0) return; t18 = 2; if (!S.hero || !S.ext) return; scan(); rekey(); });

// what to draw for one of the party: the real gear with the chosen looks laid over it, or null for the class outfit
export function shownGear(e) {
  if (!e) return null;
  const who = e.isHero ? 'hero' : e.name, real = e.isHero ? S.gear?.[S.heroCls] : S.ext?.cgear?.[e.name];
  const L = e.isHero ? S.ext?.look : S.ext?.clook?.[e.name];
  if (L?.outfit) return null;
  if (!L?.wear || !Object.keys(L.wear).length) return real || null;
  const out = { ...(real || {}) };
  for (const [sl, id] of Object.entries(L.wear)) { const s = S.ext.looks?.[sl]?.[id]; if (s) out[sl] = { ...s, ...(real?.[sl] ? { dur: real[sl].dur } : {}) }; }
  return out;
}

// ---------- the wardrobe page: one more card on the Looks page ----------
const prevLooks = X.book.find(b => b[0] === 'looks');
if (prevLooks) {
  const draw0 = prevLooks[2];
  prevLooks[2] = body => {
    draw0(body);
    const { el, esc, toast, refreshSheet } = X.ui, here = canChange();
    const who = X.lookWho && (X.lookWho === 'hero' || S.party.some(p => p.name === X.lookWho)) ? X.lookWho : 'hero';
    const ent = who === 'hero' ? S.hero : S.party.find(p => p.name === who); if (!ent) return;
    const L = lookOfWho(who), wear = (L.wear = L.wear || {}), ON = 'style="outline:3px solid var(--acc)"';
    const cls = ent.cls, can = s => s.slot === 'neck' || s.slot === 'ring' || Game.canWear(cls, s);
    const set = f => { if (!here) return toast('You need a wardrobe-keeper or a mirror.'); f(); Game.save(); refreshSheet(); };
    const card = el(`<div class="card" style="text-align:left"><h3>Gear looks</h3>
      <p style="font-size:12px;margin:0 0 6px">Every look you have owned. Wear one over your real gear; your stats don't change.${window.__ART_lookOf ? '' : ' (Gear shows when the art layer is on.)'}</p>
      <div class="acts"><button data-oc="0" ${!L.outfit ? ON : ''}>Show gear</button><button data-oc="1" ${L.outfit ? ON : ''}>Class outfit instead</button></div>
      ${SLOTS.map(sl => { const m = Object.entries(S.ext.looks?.[sl] || {}).filter(([, s]) => can(s)).sort((a, b) => (a[1].lvl || 0) - (b[1].lvl || 0));
        return `<div style="margin-top:6px"><b style="text-transform:capitalize">${sl === 'off' ? 'Off-hand' : sl}</b> <span style="font-size:11px;opacity:.7">${m.length} look${m.length === 1 ? '' : 's'}</span>
        <div class="acts" style="flex-wrap:wrap"><button data-sl="${sl}" data-id="" ${!wear[sl] ? ON : ''}>What I wear</button>${m.map(([id, s]) => `<button data-sl="${sl}" data-id="${esc(id)}" ${wear[sl] === id ? ON : ''} style="color:${RARITY[s.rarity || 0]?.c || '#ddd'}">${esc(s.name || id)}</button>`).join('')}</div></div>`; }).join('')}
    </div>`);
    card.onclick = ev => { const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.oc != null) return set(() => { L.outfit = b.dataset.oc === '1'; });
      const sl = b.dataset.sl, id = b.dataset.id; set(() => { if (id) wear[sl] = id; else delete wear[sl]; }); };
    body.appendChild(card);
  };
}
X.shownGear = shownGear;
