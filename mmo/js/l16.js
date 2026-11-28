// Build 16: the wider world (levels 41-45). The Great Lamp is lit and the curtain is whole, and the Lamplighters take
// the order out into the world. It does not go well, quietly. In Corrandel the Dimmed put out the streetlamps; on the
// Ember Isles somebody is stealing fires that have burned for ten thousand years; in the Night Market the moth-winged
// Lanternfolk pray to the moon; on the Giants' Steppe the songs say the moon is an egg; and at the Observatory of the
// Seven, the Starwrights' old watch-post, the Dimmed are burning everything they stole through a lens, at the moon.
// Then Halden, who has been reading the Observatory's instruments, says the moon is closer (zv1, cv15.js).
import * as THREE from './three.js';
import { S, X, chat, floatText, pick } from './core.js';
import { CLASSES, CLASS_KEYS, xpNeed, QUESTS } from './data.js';
import { world, hgt } from './world.js';
import { LFG_D } from './social6.js';
import { faction, mount } from './hi9.js';
import * as Loot5 from './loot5.js';
import * as Rep from './rep6.js';
import * as Cb from './combat.js';
import * as R from './render.js';
import { ZSPEC } from './kit9.js';
import { INSTANCES } from './dungeons.js';
import { USE15 } from './l15.js';
import './models16.js';

export const L16 = ['co16', 'ei16', 'nm16', 'gs16', 'os16'];
export const LAND_LVL16 = { co16: 40, ei16: 41, nm16: 42, gs16: 43, os16: 44 };
X.L16_INST = new Set();
export const qx16 = (lvl, f) => Math.round(xpNeed(Math.min(lvl, 44)) * f * .2), qg16 = lvl => Math.round(15 + lvl * 7.5);
X.xpMul.push(() => L16.includes(S.zone) || X.L16_INST.has(S.zone) ? .5 : 1);
X.fakeLvlHooks = X.fakeLvlHooks || [];
X.fakeLvlHooks.push(zone => L16.includes(zone) ? Math.max(40, Math.min(45, Math.round(40 + Math.random() ** 1.1 * 5))) : null);
X.gate = X.gate || {};
for (const z of L16) X.gate[z] = () => (S.hero?.lvl || 0) < LAND_LVL16[z] ? `This land is for level ${LAND_LVL16[z]} and beyond.` : null;
const FAMS = ['Fighter', 'Healer', 'Rogue', 'Mage'];
const famsAt = n => FAMS.filter(f => !CLASS_KEYS.some(k => CLASSES[k].family === f && (S.classes[k]?.lvl || 0) >= n));
export const raidWhy16 = need => () => { if ((S.hero?.lvl || 0) < need) return `This raid is for level ${need} and above.`; const m = famsAt(40); return m.length ? `You need a ${m.join(', a ')} at level 40 first.` : null; };
export function addRaid16(key, name, size, need) {
  X.RAIDS.add(key); X.L16_INST.add(key); if (size === 24) X.RAID24.add(key); const why = raidWhy16(need); X.gate[key] = why;
  LFG_D[key] = { name: `${name} (${size}-person raid)`, lvl: [need, 45], zone: key, raid: why, raid24: size === 24 };
}
export function addDungeon16(key, name, lvl) { X.L16_INST.add(key); LFG_D[key] = { name, lvl, zone: key }; }
export function finish16(list) {
  for (const q of list) {
    if (q.xp == null) q.xp = qx16(q.lvl, q.daily ? .3 : q.story ? (q.obj.named ? .75 : .5) : q.obj.named ? .65 : .42);
    if (q.gold == null) q.gold = qg16(q.lvl);
    if (!('text' in q)) Object.defineProperty(q, 'text', { configurable: true, get() { const s = this.say[0]; return typeof s === 'string' ? s : s[1]; } });
  }
  return list;
}
export const st16 = () => (S.ext.l16 = S.ext.l16 || {});
export const FL = r => ({ far16: r });
const INST_PARENT = z => INSTANCES[z]?.parent || (z?.startsWith('x_') ? INSTANCES[z.slice(2)]?.parent : null);
const landOf = z => L16.includes(z) ? z : L16.includes(INST_PARENT(z)) && !INSTANCES[z] ? INST_PARENT(z) : null;

// ---------- the Far Lamps: the Lamplighters out in the world, and anyone who helps them ----------
X.VEND = Object.assign(X.VEND || {}, { farlamps: ['Far-Lamp Quartermaster Hobb', 'villager1'] });
faction('far16', 'The Far Lamps', '🏮', 'farlamps', [
  [1, 220, 'Far-Lamp Band', Rep.ring('Far-Lamp Band', 42, 2)], [2, 550, 'Ember Strider (mount)', 'mount_far16'],
  [3, 550, 'Torc of the Seven Fires', Rep.ring('Torc of the Seven Fires', 45, 3, 'neck')], [4, 0, 'Title: Lamp-Bearer of the Wide World', 'title_far16']], []);
mount('mount_far16', 'Ember Strider', 'horse_far16', '#4a3028', '#ff8a3a', '#2a1a14', true);
Loot5.COLLECT.title_far16 = { type: 'title', name: 'Lamp-Bearer of the Wide World', from: 'rep' };
Loot5.COLLECT.title_market16 = { type: 'title', name: 'Owed by the Night Market', from: 'favours' };

// ---------- the way in: west out of the Great Lamp's land, to the capital ----------
if (ZSPEC.gl14) ZSPEC.gl14.lines.push({ x: -488, z: 200, to: 'co16', label: 'West, to Corrandel, where the lamps keep going out', ry: -Math.PI / 2,
  why: () => (S.hero?.lvl || 0) < 40 ? 'Corrandel is for level 40 and beyond.' : S.quests.zg9?.state !== 'turned' && S.quests.zg9?.state !== 'done' ? 'Mira wants everyone together under the Lamp first.' : null });
X.arriveHooks.push((zone, from) => zone === 'gl14' && from === 'co16' ? { x: -460, z: 200 } : null);

// ---------- night: Corrandel and the Night Market are always dark; you carry a lantern ----------
const NIGHT = new Set(['co16', 'nm16']);
const inNight = () => NIGHT.has(S.zone) || (NIGHT.has(INST_PARENT(S.zone)) && !INSTANCES[S.zone]);
let lantern = null;
X.zone.push(() => {
  if (inNight() && !lantern) { lantern = new THREE.PointLight('#ffd49a', 46, 28, 1.4); R.scene.add(lantern); }
  else if (!inNight() && lantern) { R.scene.remove(lantern); lantern = null; }
});
X.lightLate = X.lightLate || [];
X.lightLate.push(() => {
  if (!inNight() || world.cave) return;
  R.sun.color.lerp(new THREE.Color('#9aa8ff'), .6); R.hemi.intensity *= 1.1;
  const f = R.scene.fog; f.color.set(S.zone === 'nm16' ? '#1a1430' : '#141a30');
  const u = R.skyMat.uniforms; u.top.value.set('#010208'); u.mid.value.set('#04061a'); u.hor.value.set(S.zone === 'nm16' ? '#2a1a3a' : '#1a2038');
});
X.tick.push(() => {
  if (!lantern || !S.hero) return;
  const h = S.hero, flick = 1 + Math.sin(S.time * 11) * .04 + Math.sin(S.time * 4.7) * .05;
  lantern.position.set(h.x + Math.sin(h.yaw || 0), (h.y || 0) + 5, h.z + Math.cos(h.yaw || 0)); lantern.intensity = 46 * flick * (h.dead ? .3 : 1);
});

// ---------- things you use that stay used (the same rules as the eggs and mirrors in l15.js) ----------
Object.assign(USE15, {
  streetlamp16: { label: 'Relight the streetlamp', tag: 'streetlamp', kind: 'streetlamp16', after: 'streetlamplit', lines: ['The wick takes. A circle of the street comes back.', 'Lit. A window opens across the way, and somebody says thank you, and shuts it again.', 'The lamp catches. Somewhere down the street a Dimmed swears.'] },
  flame16: { label: 'Rekindle the eternal flame', tag: 'flame', kind: 'flame16', after: 'flamelit', lines: ['The coals under the ash were still warm. It catches, and roars.', 'You blow on the embers. The flame comes back up, ten thousand years old and very annoyed.', 'It takes. The Kindled say a flame that has been relit is never quite the same. It looks the same to you.'] },
  lens16: { label: 'Turn the lens away from the moon', tag: 'lens', kind: 'lensturned16', after: 'lensturned', lines: ['You heave the lens round on its stand. The beam swings off the moon and into the empty sky.', 'The lens turns, grinding. Its spot of fire slides off the moon. Up there, nothing seems to notice. Probably.', 'Turned. The brass is hot enough to cook on.'] },
});
export const DIMMED16 = new Set();   // filled by the land files: mobs that a lit streetlamp dazzles
// a lit streetlamp dazzles the Dimmed; an eternal flame warms anyone who stands by it
let lampT = 0;
X.tick.push(dt => {
  if ((lampT -= dt) > 0 || !S.hero || S.scene) return; lampT = 1;
  const L = landOf(S.zone); if (L !== 'co16' && L !== 'ei16') return;
  const use = L === 'co16' ? 'streetlamp16' : 'flame16', u = st15used();
  const lit = (world.props || []).filter(p => p.use === use && u[p.id]);
  if (!lit.length) return;
  if (L === 'co16') {
    for (const m of S.ents) if (m.mob && !m.dead && DIMMED16.has(m.mob) && lit.some(p => Math.hypot(p.x - m.x, p.z - m.z) < 14)) {
      if (!m.buffs.some(b => b.id === 'dazzled16')) floatText(m, 'Dazzled', '#ffd27a');
      Cb.buff(m, 'dazzled16', 1.5, { pow: -.15 }, m);
    }
  } else for (const p of S.party) if (!p.dead && lit.some(f => Math.hypot(f.x - p.x, f.z - p.z) < 10)) {
    if (!p.buffs.some(b => b.id === 'warm16')) floatText(p, 'Warm', '#ffb05a');
    Cb.buff(p, 'warm16', 1.5, { regen: .02 }, p); p.buffs = p.buffs.filter(b => b.id !== 'tide16');
  }
});
const st15used = () => ((S.ext.l15 = S.ext.l15 || {}).used = S.ext.l15.used || {});

// ---------- the Ember Isles: every night the tide comes in, higher than it should ----------
let tideT = 40;
X.tick.push(dt => {
  if (landOf(S.zone) !== 'ei16' || !S.hero || S.scene || (tideT -= dt) > 0) return; tideT = 55 + Math.random() * 35;
  chat('sys', null, pick(['The night tide comes in, fast, up over the black sand. The moon is very bright on the water.', 'The tide rises round your knees. It should not reach this far. It did not, last year.', 'The sea comes up the beach in one long breath, and hisses on the hot rock.']));
  for (const p of S.party) if (!p.dead) { Cb.buff(p, 'tide16', 6, { slow: .3 }, p); floatText(p, 'Night tide', '#8ac8ff'); }
});

// ---------- the Night Market: every job done for the Lanternfolk is a favour owed ----------
X.turnin.push(q => {
  if (q.zone !== 'nm16' || q.daily) return;
  const s = st16(); s.favours = (s.favours || 0) + 1;
  chat('sys', null, `The Night Market owes you a favour. (${s.favours} owed)`);
  if (s.favours >= 15) Loot5.collect('title_market16');
});

// ---------- the Giants' Steppe: the herds stampede, and the Dimmed drive them ----------
let stampT = 60;
X.tick.push(dt => {
  if (landOf(S.zone) !== 'gs16' || !S.hero || S.scene || INSTANCES[S.zone] || (stampT -= dt) > 0) return; stampT = 70 + Math.random() * 45;
  const h = S.hero, T = ZSPEC.gs16?.towns || [];
  if (T.some(t => Math.hypot(t.x - h.x, t.z - h.z) < t.R + 30)) return;
  const a = Math.random() * Math.PI * 2, lvl = Math.max(41, Math.min(45, h.lvl || 43));
  S.shake = .6; chat('sys', null, pick(['The ground drums. A stampede comes over the rise, straight at you.', 'Hill-calves, running. Something has frightened them. They do not go round you.', 'The grass shakes, then the ground. Stampede!']));
  for (let k = 0; k < 3; k++) {
    const x = h.x + Math.cos(a) * 26 + (Math.random() - .5) * 8, z = h.z + Math.sin(a) * 26 + (Math.random() - .5) * 8;
    const g = Cb.makeMob('stampeder16', lvl, { x, z, home: { x, z }, add: true }); g.y = hgt(g.x, g.z); Cb.addThreat(g, h, 5);
  }
});
