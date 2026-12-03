// Gear you can see, in the MMO: the hero and the companions are drawn from what they have equipped (artkit/models/gear.js),
// slot by slot, over their own class's face, hair and people. A piece's look comes from its land (by its level), where it
// came from (a dungeon set, crafted, or the open land) and its rarity. The game keeps deciding the kind (class outfit, dye,
// skin, height); this kit runs right after it each tick and swaps in a kind of its own, keeping the game's dye, skin and
// height suffix so those still work. Art off, or Graphics: Low, hands the class outfits back.
import { dressed, piece, setOf, lookOf, SETS } from './models/gear.js';
import { CLASSES as PEOPLE, setStyle, bake } from './models/people.js';
import { RACE, raceDress } from './classes.js';
const SLOTS = ['head', 'chest', 'legs', 'feet', 'neck', 'ring', 'weapon', 'off'], WEAR = { plate: 1, leather: 1, cloth: 1 }, ROBED = /^(cleric|elem|warlock|binder|illusionist|lifebinder|druid)/;
const plain = { hue: 0, pal: null, ghost: 0, ink: false, det: .34, learn: null, race: null, skinTo: null, skinFrom: null };
export function initGear(G) {
  if (G.game !== 'mmo') return { setOn() { } };
  const R = G.R, faces = {}; let on = false, hooked = false, timer = 0;
  const faceOf = pk => { if (!(pk in faces)) { const L = {}; setStyle({ ...plain, learn: L }); try { PEOPLE[pk](); } catch (e) { } setStyle(plain); faces[pk] = L.face || {}; } return faces[pk]; };
  const hash = t => { let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h.toString(36); };
  // the kind for this body in this gear, built the first time it is needed
  function kindOf(e, gear, k0, room) { const pk = k0.replace(/\d.*$/, ''); if (!PEOPLE[pk] || !/^[a-z]+\d/.test(k0)) return null;
    const race = (/_(varr|grael|sallow)/.exec(k0) || [])[1] || 'human', wearC = (gear.chest && WEAR[gear.chest.armorType] && gear.chest.armorType) || (ROBED.test(pk) ? 'cloth' : 'leather'), pc = {}, ids = [pk, race];
    for (const sl of SLOTS) { const it = gear[sl]; if (!it) { ids.push('-'); continue; } const wear = WEAR[it.armorType] ? it.armorType : wearC, q = setOf(it, wear); pc[sl] = piece(q.set, Math.max(0, Math.min(4, it.rarity || 0))); if (it.named) pc[sl].named = hashN(it.name) % 8; ids.push(lookOf(it, wear) + (sl === 'weapon' || sl === 'off' ? it.type : '') + (it.named ? '!' + pc[sl].named : '')); }
    const name = 'gear:' + pk + ':' + hash(ids.join('|')) + (race !== 'human' ? '_' + race : ''); if (R.kinds[name]) return name; if (room && room.n <= 0) return 0; if (room) room.n--;
    const f = faceOf(pk), skin = race === 'human' ? '#e0b08a' : RACE[race].skin; setStyle({ ...plain, race: race !== 'human' ? race : null });
    const fig = dressed({ area: 'vale', skin, hair: f.hair, face: f, gear: pc, weapon: gear.weapon && gear.weapon.type, off: gear.off && gear.off.type, shod: 1 }); if (race !== 'human') raceDress(fig, race);
    const geo = bake(fig, 1.1); setStyle(plain);
    if (race !== 'human') { const r = RACE[race]; for (const n of ['position', 'pivot', 'pivot2']) { const at = geo.attributes[n]; if (at) for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getX(i) * r.sx, at.getY(i) * r.sy, at.getZ(i) * r.sx); } geo.computeBoundingSphere(); }
    const robe = pc.chest && pc.chest.kind === 'robe'; R.addKinds({ [name]: [geo, robe ? [.4, .35, 1.4, .1] : [.6, .4, 1.6, .15], robe ? .03 : .05, .03] }); G.rigAdopt(R.kinds[name]); return name; }
  const mine = k => String(k).slice(0, 5) === 'gear:';
  // the other players you meet are dressed for their level: one set from the land that level belongs to (story, dungeon or
  // crafted by their name), a weapon of their trade, sometimes bare-headed
  const hashN = t => { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }, WPN = { plate: ['mace', 'greatsword', 'blade'], leather: ['dagger', 'bow', 'rapier'], cloth: ['staff', 'wand', 'staff'] }, OFF = { plate: ['shield', null, null], leather: ['knife', 'quiver', null], cloth: ['tome', 'orb', null] };
  function fakeGear(e) { if (e.fakeGear && e.fakeGearL === e.lvl) return e.fakeGear; const C = (G.CLASSES || {})[e.cls] || {}, wear = WEAR[C.armor] ? C.armor : ROBED.test(e.cls) ? 'cloth' : 'leather', h = hashN(e.name || e.cls), lvl = Math.max(1, e.lvl || 1), ctx = h % 3, rar = Math.min(4, 1 + (lvl > 20) + (lvl > 40) + (h % 7 === 0));
    const mk = (slot, type) => ({ name: e.name || e.cls, slot, armorType: type ? null : wear, type: type || wear, lvl, rarity: rar, set: ctx === 0 ? 'f' + (h % 5) : undefined, crafted: ctx === 1 });
    e.fakeGearL = e.lvl; return e.fakeGear = { head: h % 4 ? mk('head') : null, chest: mk('chest'), legs: mk('legs'), feet: mk('feet'), weapon: mk('weapon', WPN[wear][(h >> 3) % 3]), off: OFF[wear][(h >> 3) % 3] ? mk('off', OFF[wear][(h >> 3) % 3]) : null }; }
  const back = e => { if (mine(e.kind) && e.gearK0) e.kind = e.gearK0; };
  function tick() { const W = window.__G, S = W && W.S; if (!S || !S.party) return; const live = on && G.quality() !== 'low';
    const room = { n: 1 }, others = (S.ents || []).filter(e => e && e.fake && e.cls && !e.mob && !S.party.includes(e));   // one new look built a tick, so a crowd arrives a few at a time
    for (const e of [...S.party, ...others]) { if (!e || !e.cls) continue; if (!live) { back(e); continue; } const other = !S.party.includes(e);
      const gear = other ? fakeGear(e) : W.shownGear ? W.shownGear(e) : e.isHero ? S.gear && S.gear[S.heroCls] : S.ext && S.ext.cgear && S.ext.cgear[e.name];   // dev chat, Build 18k: the wardrobe's chosen looks
      if (!gear || !gear.chest) { back(e); continue; }   // nothing on the chest (a companion nobody has dressed): the class outfit stays
      const cur = String(e.kind); if (!mine(cur)) e.gearK0 = cur; const k0 = e.gearK0; if (!k0) continue;
      let name = null; try { name = kindOf(e, gear, k0.split('^')[0], other ? room : null); if (name === 0) continue; } catch (err) { if (!e.gearErr) { e.gearErr = 1; console.warn('art: gear', err); } }
      if (!name) { back(e); continue; } const hat = k0.indexOf('^'), want = name.replace(/_(varr|grael|sallow)$/, '') + ((/_(varr|grael|sallow)$/.exec(name) || [''])[0]) + (hat < 0 ? '' : k0.slice(hat)); if (e.kind !== want) e.kind = want; } }
  // the game's own tick list: pushed last, so it runs after the game has set each kind and before the frame is drawn
  function hook() { clearTimeout(timer); const W = window.__G; if (!W || !W.X || !W.X.tick) { timer = setTimeout(hook, 500); return; } if (!hooked) { hooked = true; W.X.tick.push(tick); } }
  function setOn(v) { on = !!v; hook(); if (!on) tick(); }
  window.__ART_lookOf = (it, wear) => lookOf(it, wear || (WEAR[it.armorType] ? it.armorType : 'leather'));
  return { setOn, sets: SETS };
}
