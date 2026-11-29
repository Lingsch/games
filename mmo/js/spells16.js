// Build 16: the abilities of levels 41-45, learned on the road out into the wider world. Each class learns two more,
// at 42 and 45 (the 45 one is its wayfarer's capstone). The moonlit pair moved up to 47 and 50 (spells15.js).
// Levels 46, 48 and 49 each bring a stronger version of a core spell; a fifth version of a line is allowed now.
import { CLASSES } from './data.js';
import { VERS } from './spells14.js';

const near = (C, u, c, r) => C.enemiesNear(u, c, r);
const party = (C, u, r) => C.partyOf(u).filter(p => !p.dead && C.d(u, p) < r);
const noBoss = t => !t.boss && !t.named && !t.raidBoss;
const EMBER = [1, .6, .3], NIGHT = [.6, .5, 1], STEPPE = [.8, .9, .5];
const NEW = {
  bulwark: {
    hillstand: { name: 'Stand Like a Hill', icon: '⛰️', lvl: 42, kind: 'util', cd: 60, gcd: false, tgt: 'self', ai: 'def', desc: 'Plant your feet like a hill: 30% less damage and 20% more armor for 8 seconds.',
      fx: (C, u) => C.buff(u, 'hillstand', 8, { dr: .3, armor: .2 }, u) },
    cityshield: { name: 'Shield of the City', icon: '🏰', lvl: 45, kind: 'attack', cost: 30, cd: 18, range: 0, tgt: 'self', ai: 'aoe', desc: 'Slam your shield down: heavy damage and triple threat on everything within 8 m, and your group takes 10% less damage for 6 seconds.',
      fx: (C, u) => { for (const e of near(C, u, u, 8)) C.damage(u, e, C.pw(u) * 1.6 + 14, 'phys', { threat: 3 }); for (const p of party(C, u, 25)) C.buff(p, 'cityshield', 6, { dr: .1 }, u); C.fxRing(u, 8, STEPPE); } },
  },
  wardancer: {
    emberstep: { name: 'Ember Step', icon: '🔥', lvl: 42, kind: 'attack', cost: 25, cd: 10, range: 0, tgt: 'self', ai: 'aoe', desc: 'Spin through the coals: fire damage to everything within 7 m, with double threat, and they burn for 6 seconds.',
      fx: (C, u) => { for (const e of near(C, u, u, 7)) { C.damage(u, e, C.pw(u) * 1.1 + 10, 'fire', { threat: 2 }); C.dot(u, e, 'emberstep', C.pw(u) * .2 + 2, 6, 'fire'); } C.fxRing(u, 7, EMBER); } },
    stampede: { name: 'Stampede', icon: '🐃', lvl: 45, kind: 'util', cd: 90, gcd: false, tgt: 'self', ai: 'big', desc: 'For 10 seconds you move 30% faster, dodge 25% more, and every blow you land gives you momentum.',
      fx: (C, u) => { C.buff(u, 'stampede', 10, { spd: .3, dodge: .25, haste: .1 }, u); C.gain(u, 40); } },
  },
  bladewarden: {
    giantsplitter: { name: 'Giantsplitter', icon: '🪓', lvl: 42, kind: 'attack', cost: 30, cd: 10, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'A blow made for something much bigger than you: heavy damage, and more against anything larger than a person.',
      fx: (C, u, t) => C.damage(u, t, C.pw(u) * ((t.scale || 1) > 1.4 ? 2.8 : 2.1) + 18, 'phys') },
    lastlamp: { name: 'By the Last Lamp', icon: '🏮', lvl: 45, kind: 'util', cd: 120, gcd: false, tgt: 'self', ai: 'big', desc: 'Fight like the last lamp in the city: 25% more power and 10% less damage for 12 seconds.',
      fx: (C, u) => C.buff(u, 'lastlamp', 12, { pow: .25, dr: .1 }, u) },
  },
  monk: {
    ashpalm: { name: 'Ash Palm', icon: '🖐️', lvl: 42, kind: 'attack', cost: 30, cd: 10, range: 3.2, tgt: 'enemy', school: 'fire', ai: 'nuke', desc: 'Strike with a palm full of hot ash: heavy fire damage, and the target hits 10% softer for 8 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * 2.2 + 18, 'fire'); C.buff(t, 'ashpalm', 8, { pow: -.1 }, u); } },
    nightbreath: { name: 'Breath of the Night', icon: '🌬️', lvl: 45, kind: 'util', cd: 90, gcd: false, tgt: 'self', ai: 'def', desc: 'Breathe in the cool of the night: heal 30% of your health over 8 seconds, and 20% faster attacks for as long.',
      fx: (C, u) => { C.hot(u, u, 'nightbreath', u.maxHp * .3, 8); C.buff(u, 'nightbreathh', 8, { haste: .2 }, u); } },
  },
  cleric: {
    streetlight: { name: 'Streetlight', icon: '💡', lvl: 42, kind: 'heal', cost: 22, cd: 12, range: 30, tgt: 'ally', ai: 'hot', desc: 'Hang a light over an ally: a big heal now and more over 10 seconds.',
      fx: (C, u, t) => { C.heal(u, t, C.pw(u) * 1.8 + 18); C.hot(u, t, 'streetlight', C.pw(u) * 1.6 + 16, 10); } },
    hearthofall: { name: 'Hearth of All', icon: '🔥', lvl: 45, kind: 'heal', cost: 36, cd: 60, range: 0, tgt: 'self', ai: 'healG', desc: 'Everyone within 30 m is warmed: a large heal, and 10% more health for 15 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 30)) { C.heal(u, p, C.pw(u) * 2.2 + 22); C.buff(p, 'hearthofall', 15, { hp: .1 }, u); } C.fxRing(u, 30, EMBER); } },
  },
  aegis: {
    debtward: { name: 'A Debt Repaid', icon: '🪙', lvl: 42, kind: 'heal', cost: 24, cd: 30, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'Take on a debt for an ally: a ward that soaks 30% of their health for 10 seconds, and half of what it soaks heals you.',
      fx: (C, u, t) => { C.ward(u, t, t.maxHp * .3, 10); C.hot(u, u, 'debtward', t.maxHp * .1, 10); } },
    lensoftheseven: { name: 'Lens of the Seven', icon: '🔭', lvl: 45, kind: 'heal', cost: 34, cd: 90, range: 0, tgt: 'self', ai: 'gdef', desc: 'Focus starlight through a lens onto your group: everyone within 30 m gets a ward that soaks a fifth of their health and 10% less damage taken for 12 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 30)) { C.ward(u, p, p.maxHp * .2, 12); C.buff(p, 'lensoftheseven', 12, { dr: .1 }, u); } C.fxRing(u, 30, [.9, .9, 1]); } },
  },
  lifebinder: {
    herdsong: { name: 'Herd-Song', icon: '🎵', lvl: 42, kind: 'heal', cost: 24, cd: 15, range: 0, tgt: 'self', ai: 'healG', desc: 'Sing the herd together: everyone within 25 m heals over 10 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 25)) C.hot(u, p, 'herdsong', C.pw(u) * 2 + 20, 10); C.fxRing(u, 25, STEPPE); } },
    neverout: { name: 'The Fire That Never Went Out', icon: '🕯️', lvl: 45, kind: 'heal', cost: 40, cd: 120, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'For 10 seconds an ally cannot fall below 1 health, and heals a lot over that time.',
      fx: (C, u, t) => { C.buff(t, 'neverout', 10, { floor: 1 }, u); C.hot(u, t, 'neveroutH', C.pw(u) * 4 + 40, 10); } },
  },
  druid: {
    steppegrass: { name: 'Steppe Grass', icon: '🌾', lvl: 42, kind: 'heal', cost: 22, cd: 10, range: 0, tgt: 'self', ai: 'healG', desc: 'Grass springs up round you: everyone within 20 m heals over 12 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 20)) C.hot(u, p, 'steppegrass', C.pw(u) * 1.8 + 18, 12); C.fxRing(u, 20, STEPPE); } },
    nightbloom: { name: 'Nightbloom', icon: '🌺', lvl: 45, kind: 'heal', cost: 30, cd: 45, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'A flower that only opens at night: a great heal on one ally, and they take 15% less damage for 8 seconds.',
      fx: (C, u, t) => { C.heal(u, t, C.pw(u) * 3.6 + 36); C.buff(t, 'nightbloom', 8, { dr: .15 }, u); } },
  },
  longwatch: {
    hunterssky: { name: 'Hunter\'s Sky', icon: '🏹', lvl: 42, kind: 'attack', cost: 28, cd: 12, range: 40, tgt: 'enemy', ai: 'nuke', desc: 'Read the wind on the open steppe: heavy damage, and a certain critical hit on a target that is not yet hurt.',
      fx: (C, u, t) => C.damage(u, t, C.pw(u) * (t.hp >= t.maxHp * .95 ? 3.4 : 2.3) + 20, 'phys') },
    lightthebeacons: { name: 'Light the Beacons', icon: '🔥', lvl: 45, kind: 'attack', cost: 40, cd: 25, range: 40, tgt: 'enemy', school: 'fire', ai: 'aoe', desc: 'Fire arrows: fire damage to everything within 9 m of the target, and they burn for 8 seconds.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 9)) { C.damage(u, e, C.pw(u) * 1.6 + 14, 'fire'); C.dot(u, e, 'beacons', C.pw(u) * .25 + 2, 8, 'fire'); } C.fxRing(t, 9, EMBER); } },
  },
  knifeshade: {
    pickpocket: { name: 'Market Hands', icon: '🫳', lvl: 42, kind: 'attack', cost: 25, cd: 12, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'A cut taught in the Night Market: heavy damage, and you take back momentum.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * 2 + 18, 'phys'); C.gain(u, 25); } },
    theheist: { name: 'The Heist', icon: '💎', lvl: 45, kind: 'util', cd: 120, gcd: false, tgt: 'self', ai: 'big', desc: 'Everything goes to plan for 10 seconds: +25% critical chance and +30% dodge.',
      fx: (C, u) => C.buff(u, 'theheist', 10, { crit: .25, dodge: .3 }, u) },
  },
  blightblade: {
    sulphur: { name: 'Sulphur Breath', icon: '🌋', lvl: 42, kind: 'attack', cost: 30, cd: 14, range: 0, tgt: 'self', ai: 'aoe', desc: 'Breathe out the fumes of the Ember Isles: poison damage over 10 seconds to everything within 8 m.',
      fx: (C, u) => { for (const e of near(C, u, u, 8)) C.dot(u, e, 'sulphur', C.pw(u) * .35 + 3, 10, 'poison'); C.fxRing(u, 8, [.9, .9, .3]); } },
    longdebt: { name: 'The Long Debt', icon: '📜', lvl: 45, kind: 'attack', cost: 40, cd: 20, range: 3.2, tgt: 'enemy', school: 'poison', ai: 'dotBig', desc: 'A debt that comes due: very heavy poison damage over 15 seconds, and the target takes 10% more damage while it lasts.',
      fx: (C, u, t) => { C.dot(u, t, 'longdebt', C.pw(u) * .7 + 6, 15, 'poison'); C.buff(t, 'longdebtv', 15, { vuln: .1 }, u); } },
  },
  bard: {
    marketsong: { name: 'Song of the Market', icon: '🎻', lvl: 42, kind: 'util', cost: 20, cd: 40, range: 0, tgt: 'self', ai: 'big', desc: 'Everybody haggles better to music: your group gets 10% more power and 10% faster attacks for 12 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 40)) C.buff(p, 'marketsong', 12, { pow: .1, haste: .1 }, u); C.fxRing(u, 30, NIGHT); } },
    eggsong: { name: 'The Egg-Song', icon: '🥚', lvl: 45, kind: 'util', cost: 30, cd: 60, range: 30, tgt: 'enemy', ai: 'cc', desc: 'Sing the giants\' oldest song: up to 4 enemies (not bosses) within 8 m of the target stops to listen for 6 seconds, and your group heals a little.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 8)) if (noBoss(e)) C.mez(u, e, 6); for (const p of party(C, u, 30)) C.heal(u, p, C.pw(u) * .8 + 8); C.fxRing(t, 8, STEPPE); } },
  },
  elementalist: {
    eternalflame: { name: 'Eternal Flame', icon: '🔥', lvl: 42, kind: 'attack', cost: 26, cast: 1.5, cd: 10, range: 34, tgt: 'enemy', school: 'fire', ai: 'dotBig', desc: 'A fire that does not go out: heavy fire damage over 20 seconds.',
      fx: (C, u, t) => C.dot(u, t, 'eternalflame', C.pw(u) * .55 + 5, 20, 'fire') },
    eruption: { name: 'Eruption', icon: '🌋', lvl: 45, kind: 'attack', cost: 36, cast: 2, cd: 25, range: 34, tgt: 'enemy', school: 'fire', ai: 'aoe', desc: 'The ground under the target bursts: huge fire damage to everything within 10 m.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 10)) C.damage(u, e, C.pw(u) * 2.8 + 22, 'fire'); C.fxRing(t, 10, EMBER); } },
  },
  warlock: {
    dimming: { name: 'The Dimming', icon: '🌒', lvl: 42, kind: 'attack', cost: 24, cd: 12, range: 32, tgt: 'enemy', school: 'shadow', ai: 'dotBig', desc: 'Turn the Dimmed\'s own trick on them: heavy shadow damage over 15 seconds, and the target is 20% slower.',
      fx: (C, u, t) => { C.dot(u, t, 'dimming', C.pw(u) * .55 + 5, 15, 'shadow'); C.buff(t, 'dimmingslow', 15, { slow: .2 }, u); } },
    calledue: { name: 'Call in the Debt', icon: '⚖️', lvl: 45, kind: 'attack', cost: 30, cd: 25, range: 32, tgt: 'enemy', school: 'shadow', ai: 'nuke', desc: 'Huge shadow damage, more for every curse you have on the target.',
      fx: (C, u, t) => { const n = t.buffs.filter(b => b.data.dot && b.src === u).length; C.damage(u, t, C.pw(u) * (2.4 + Math.min(4, n) * .4) + 24, 'shadow'); } },
  },
  binder: {
    hillcalf: { name: 'Call the Hillcalf', icon: '🐂', lvl: 42, kind: 'util', cost: 20, cd: 45, range: 0, tgt: 'self', ai: 'big', desc: 'Your bound servants take 30% less damage and hit 15% harder for 15 seconds.',
      fx: (C, u) => { for (const p of C.petsOf(u)) C.buff(p, 'hillcalf', 15, { pow: .15, dr: .3 }, u); C.fxRing(u, 10, STEPPE); } },
    starbinding: { name: 'Bound to the Stars', icon: '✨', lvl: 45, kind: 'attack', cost: 30, cd: 25, range: 30, tgt: 'enemy', school: 'arcane', ai: 'aoe', desc: 'Pin everything within 10 m of the target to its own shadow: arcane damage, and they are rooted in place for 3 seconds (bosses are slowed).',
      fx: (C, u, t) => { for (const e of near(C, u, t, 10)) { C.damage(u, e, C.pw(u) * 2 + 16, 'arcane'); C.buff(e, 'starbinding', 3, noBoss(e) ? { root: 1 } : { slow: .3 }, u); } C.fxRing(t, 10, [.9, .9, 1]); } },
  },
  illusionist: {
    moththousand: { name: 'A Thousand Moths', icon: '🦋', lvl: 42, kind: 'util', cost: 24, cd: 45, range: 30, tgt: 'enemy', ai: 'cc', desc: 'A cloud of moths: up to 4 enemies (not bosses) within 7 m of the target is lost in them for 6 seconds.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 7)) if (noBoss(e)) C.mez(u, e, 6); C.fxRing(t, 7, NIGHT); } },
    falsedawn: { name: 'False Dawn', icon: '🌅', lvl: 45, kind: 'attack', cost: 34, cd: 30, range: 32, tgt: 'enemy', school: 'arcane', ai: 'nuke', desc: 'Show the target a sunrise that is not there: huge arcane damage, and it hits 15% softer for 8 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * 3 + 26, 'arcane'); C.buff(t, 'falsedawn', 8, { pow: -.15 }, u); } },
  },
};
for (const [cls, list] of Object.entries(NEW)) for (const [k, a] of Object.entries(list)) { a.key = k; a.b14 = true; a.b15 = true; a.b16 = true; CLASSES[cls].abilities[k] = a; }
// versions at 46, 48 and 49, to the core lines with the fewest so far (a fifth is allowed now)
const fxSrc = a => { try { return a.fx ? a.fx.toString() : ''; } catch (e) { return ''; } };
for (const [cls, C] of Object.entries(CLASSES)) {
  const A = C.abilities, V = VERS[cls] = VERS[cls] || {};
  const order = Object.entries(A).filter(([k, a]) => !a.sub && k !== 'racial' && a.kind !== 'ult' && a.kind !== 'racial' && a.kind !== 'buff' && a.lvl < 99 && !a.b15
    && (a.kind === 'attack' || a.kind === 'heal' || fxSrc(a).includes('pw('))).map(([k]) => k);
  for (const L of [46, 48, 49]) {
    const ok = order.filter(k => A[k].lvl <= L - 3 && (V[k]?.length || 0) < 5);
    if (!ok.length) continue;
    ok.sort((x, y) => (V[x]?.length || 0) - (V[y]?.length || 0) || A[x].lvl - A[y].lvl);
    (V[ok[0]] = V[ok[0]] || []).push(L);
  }
}
export const NEW16 = NEW;
