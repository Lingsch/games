// Build 16b: something every level, and an uber power at 50.
// 1. Levels 1-40 had empty levels (2-3, 7, 9-11, 13-15 for most classes). Every class now learns a new ability at its
//    first empty level (2 or 3), at 10 and at 14 (12 for the Monk and the Druid), and every level still empty after that
//    gets a stronger version of a spell it already has. Levels 41-50 already had something at every level.
// 2. Level 50 adds each class's best power on top of its moonlit ability: a raid-wide power on a long cooldown, in the
//    spirit of EverQuest 2's and WoW's big ones (raid revive, raid taunt, raid heal to full, Heroism...).
import { S, X, chat, dist } from './core.js';
import { CLASSES } from './data.js';
import { VERS } from './spells14.js';
import { aiHooks, tryUse, isTank } from './ai.js';

const near = (C, u, c, r) => C.enemiesNear(u, c, r);
const party = (C, u, r) => C.partyOf(u).filter(p => !p.dead && C.d(u, p) < r);
const raid = (C, u) => C.partyOf(u).filter(p => !p.dead);
const fallen = (C, u) => C.partyOf(u).filter(p => p.dead && p.cls);
const noBoss = t => !t.boss && !t.named && !t.raidBoss;
const GOLD = [1, .85, .4], WHITE = [1, 1, 1];
const lowest = (C, u, n, r = 30) => party(C, u, r).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, n);

const NEW = {
  bulwark: {
    sunder: { name: 'Sunder Armor', icon: '🪓', lvl: 3, kind: 'attack', cost: 10, cd: 8, range: 3.2, tgt: 'enemy', ai: 'debuff', desc: 'Split the target\'s armor: damage with double threat, and it takes 8% more damage for 10 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .8 + 5, 'phys', { threat: 2 }); C.buff(t, 'sunder', 10, { vuln: .08 }, u); } },
    revenge: { name: 'Revenge', icon: '↩️', lvl: 10, kind: 'attack', cost: 15, cd: 6, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'Hit back for everything that hit you: heavy damage with triple threat.',
      fx: (C, u, t) => C.damage(u, t, C.pw(u) * 1.3 + 9, 'phys', { threat: 3 }) },
    demoshout: { name: 'Demoralizing Shout', icon: '📣', lvl: 14, kind: 'util', cost: 15, cd: 20, range: 0, tgt: 'self', ai: 'aoe', desc: 'Everything within 10 m hits 12% softer for 12 seconds, and hates you a little more.',
      fx: (C, u) => { for (const e of near(C, u, u, 10)) { C.buff(e, 'demoshout', 12, { pow: -.12 }, u); C.damage(u, e, 1, 'phys', { threat: 4 }); } C.fxRing(u, 10, [.8, .6, .4]); } },
    worldwall: { name: 'Wall of the World', icon: '🏯', lvl: 50, kind: 'util', cd: 600, gcd: false, tgt: 'self', ai: 'uTaunt', uber: true, desc: 'Uber power. Every enemy within 40 m must attack you for 12 seconds, and you take 50% less damage while they do. Ten-minute cooldown.',
      fx: (C, u) => { for (const m of near(C, u, u, 40)) C.taunt(u, m); C.buff(u, 'worldwall', 12, { dr: .5 }, u); C.fxRing(u, 40, GOLD); } },
  },
  wardancer: {
    lunge: { name: 'Lunge', icon: '🤺', lvl: 3, kind: 'attack', cost: 10, cd: 10, range: 15, tgt: 'enemy', ai: 'gap', desc: 'Close the distance in one step: damage with double threat.',
      fx: (C, u, t) => { C.leapTo(u, t); C.damage(u, t, C.pw(u) * .8 + 5, 'phys', { threat: 2 }); } },
    parrydance: { name: 'Parry Dance', icon: '💃', lvl: 10, kind: 'util', cd: 30, gcd: false, tgt: 'self', ai: 'def', desc: 'For 8 seconds you parry and dodge 30% more.',
      fx: (C, u) => C.buff(u, 'parrydance', 8, { dodge: .3, parry: .15 }, u) },
    mockingblow: { name: 'Mocking Blow', icon: '😜', lvl: 14, kind: 'attack', cost: 12, cd: 8, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'A blow and an insult: damage with quadruple threat, and the target must attack you.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .9 + 6, 'phys', { threat: 4 }); C.taunt(u, t); } },
    endlessdance: { name: 'The Dance That Never Ends', icon: '🌀', lvl: 50, kind: 'util', cd: 600, gcd: false, tgt: 'self', ai: 'uTaunt', uber: true, desc: 'Uber power. Every enemy within 40 m must attack you, and for 10 seconds you dodge nearly everything (+90%). Ten-minute cooldown.',
      fx: (C, u) => { for (const m of near(C, u, u, 40)) C.taunt(u, m); C.buff(u, 'endlessdance', 10, { dodge: .9 }, u); C.fxRing(u, 40, GOLD); } },
  },
  bladewarden: {
    overpower: { name: 'Overpower', icon: '💢', lvl: 3, kind: 'attack', cost: 12, cd: 6, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'A blow that will not be turned aside: heavy damage.',
      fx: (C, u, t) => C.damage(u, t, C.pw(u) * 1.2 + 6, 'phys') },
    battletrance: { name: 'Battle Trance', icon: '😤', lvl: 10, kind: 'util', cd: 60, gcd: false, tgt: 'self', ai: 'big', desc: 'For 12 seconds you attack 15% faster.',
      fx: (C, u) => C.buff(u, 'battletrance', 12, { haste: .15 }, u) },
    hamstring: { name: 'Hamstring', icon: '🦵', lvl: 14, kind: 'attack', cost: 10, cd: 10, range: 3.2, tgt: 'enemy', ai: 'debuff', desc: 'Cut the legs: damage, and the target is 35% slower for 10 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .8 + 5, 'phys'); C.buff(t, 'hamstring', 10, { slow: .35 }, u); } },
    avatarofwar: { name: 'Avatar of War', icon: '⚔️', lvl: 50, kind: 'util', cd: 600, gcd: false, tgt: 'self', ai: 'uBurst', uber: true, desc: 'Uber power. For 15 seconds you hit 60% harder and 30% faster, and every fighter in your raid hits 15% harder. Ten-minute cooldown.',
      fx: (C, u) => { C.buff(u, 'avatarofwar', 15, { pow: .6, haste: .3 }, u); for (const p of raid(C, u)) if (p !== u) C.buff(p, 'avatarofwarr', 15, { pow: .15 }, u); C.fxRing(u, 30, [1, .3, .2]); } },
  },
  monk: {
    risingsun: { name: 'Rising Sun Kick', icon: '🌅', lvl: 10, kind: 'attack', cost: 20, cd: 10, range: 3.2, tgt: 'enemy', ai: 'nuke', desc: 'A rising kick: heavy damage, and the target takes 6% more damage for 10 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * 1.4 + 9, 'phys'); C.buff(t, 'risingsun', 10, { vuln: .06 }, u); } },
    fortbrew: { name: 'Fortifying Brew', icon: '🍵', lvl: 12, kind: 'util', cd: 60, gcd: false, tgt: 'self', ai: 'def', desc: 'For 12 seconds you take 25% less damage and heal a little every second.',
      fx: (C, u) => { C.buff(u, 'fortbrew', 12, { dr: .25 }, u); C.hot(u, u, 'fortbrewh', u.maxHp * .15, 12); } },
    touchofdeath: { name: 'Touch of Death', icon: '☯️', lvl: 50, kind: 'attack', cost: 0, cd: 600, gcd: false, range: 3.2, tgt: 'enemy', ai: 'uBurst', uber: true, desc: 'Uber power. Damage equal to your maximum health, three times over (half against bosses), and everything else near it is stunned. Ten-minute cooldown.',
      fx: (C, u, t) => { C.damage(u, t, u.maxHp * (noBoss(t) ? 3 : 1.5), 'phys'); for (const e of near(C, u, t, 8)) if (e !== t && noBoss(e)) { C.buff(e, 'stun', 3, { stun: 1 }, u); e.mcast = null; } C.fxRing(t, 8, WHITE); } },
  },
  cleric: {
    renewprayer: { name: 'Renewing Prayer', icon: '🙏', lvl: 2, kind: 'heal', cost: 10, cd: 6, range: 30, tgt: 'ally', ai: 'hot', desc: 'A small heal over 12 seconds.',
      fx: (C, u, t) => C.hot(u, t, 'renewprayer', C.pw(u) * .9 + 8, 12) },
    holynova: { name: 'Holy Nova', icon: '✨', lvl: 10, kind: 'heal', cost: 18, cd: 12, range: 0, tgt: 'self', ai: 'healG', desc: 'Light bursts from you: heals everyone in your group within 15 m, and burns enemies within 8 m.',
      fx: (C, u) => { for (const p of party(C, u, 15)) C.heal(u, p, C.pw(u) * .9 + 8); for (const e of near(C, u, u, 8)) C.damage(u, e, C.pw(u) * .6 + 4, 'holy'); C.fxRing(u, 15, GOLD); } },
    arbitration: { name: 'Divine Arbitration', icon: '⚖️', lvl: 14, kind: 'heal', cost: 20, cd: 45, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'Share out the pain: the target is healed for a third of their health and takes 20% less damage for 8 seconds.',
      fx: (C, u, t) => { C.heal(u, t, t.maxHp * .33); C.buff(t, 'arbitration', 8, { dr: .2 }, u); } },
    massrez: { name: 'Mass Resurrection', icon: '👼', lvl: 50, kind: 'heal', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uRez', uber: true, desc: 'Uber power. Every fallen member of your raid stands up with 60% health, and everyone still standing is healed to full. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of fallen(C, u)) C.revive(p, .6); for (const p of raid(C, u)) C.heal(u, p, p.maxHp); C.fxRing(u, 40, GOLD); chat('sys', null, `${u.name} calls the fallen back. Mass Resurrection!`); } },
  },
  aegis: {
    shieldword: { name: 'Shielding Word', icon: '🛡️', lvl: 2, kind: 'heal', cost: 10, cd: 8, range: 30, tgt: 'ally', ai: 'hot', desc: 'A small ward that soaks damage for 12 seconds.',
      fx: (C, u, t) => C.ward(u, t, C.pw(u) * .9 + 10, 12) },
    painsupp: { name: 'Pain Suppression', icon: '🫸', lvl: 10, kind: 'heal', cost: 15, cd: 60, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'The target takes 40% less damage for 8 seconds.',
      fx: (C, u, t) => C.buff(t, 'painsupp', 8, { dr: .4 }, u) },
    penance: { name: 'Penance', icon: '🔆', lvl: 14, kind: 'attack', cost: 16, cd: 10, range: 30, tgt: 'enemy', school: 'holy', ai: 'nuke', desc: 'Holy damage to an enemy, and the most hurt member of your group is healed for as much.',
      fx: (C, u, t) => { const n = C.pw(u) * 1.1 + 8; C.bolt(u, t, n, 'holy'); const l = lowest(C, u, 1)[0]; if (l) C.heal(u, l, n); } },
    aegisofall: { name: 'Aegis of the Last Light', icon: '🌟', lvl: 50, kind: 'heal', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uSave', uber: true, desc: 'Uber power. Every member of your raid gets a ward that soaks half their health, and for 8 seconds none of them can fall below 1 health. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of raid(C, u)) { C.ward(u, p, p.maxHp * .5, 15); C.buff(p, 'aegisofall', 8, { floor: 1 }, u); } C.fxRing(u, 40, WHITE); } },
  },
  lifebinder: {
    healstream: { name: 'Healing Stream', icon: '💧', lvl: 2, kind: 'heal', cost: 12, cd: 10, range: 0, tgt: 'self', ai: 'healG', desc: 'Everyone in your group within 20 m heals a little over 10 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 20)) C.hot(u, p, 'healstream', C.pw(u) * .6 + 5, 10); C.fxRing(u, 20, [.4, .8, 1]); } },
    earthshield: { name: 'Earth Shield', icon: '🪨', lvl: 10, kind: 'heal', cost: 14, cd: 10, range: 30, tgt: 'ally', ai: 'hot', desc: 'An ally heals steadily for 30 seconds and takes 5% less damage.',
      fx: (C, u, t) => { C.hot(u, t, 'earthshield', C.pw(u) * 2 + 16, 30); C.buff(t, 'earthshieldd', 30, { dr: .05 }, u); } },
    chainheal: { name: 'Chain Heal', icon: '⛓️', lvl: 14, kind: 'heal', cost: 20, cast: 1.5, cd: 6, range: 0, tgt: 'self', ai: 'healG', desc: 'A heal that jumps between the three most hurt members of your group, smaller each jump.',
      fx: (C, u) => lowest(C, u, 3).forEach((p, i) => C.heal(u, p, (C.pw(u) * 1.6 + 14) * [1, .75, .55][i])) },
    ancestralcall: { name: 'Call of the Ancestors', icon: '🌳', lvl: 50, kind: 'heal', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uRez', uber: true, desc: 'Uber power. Every fallen member of your raid is called back with 40% health, and the whole raid heals a third of its health over 12 seconds. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of fallen(C, u)) C.revive(p, .4); for (const p of raid(C, u)) C.hot(u, p, 'ancestralcall', p.maxHp * .33, 12); C.fxRing(u, 40, [.5, 1, .5]); chat('sys', null, `${u.name} calls on the ancestors. The fallen rise!`); } },
  },
  druid: {
    ironbark: { name: 'Ironbark', icon: '🌲', lvl: 10, kind: 'heal', cost: 14, cd: 60, range: 30, tgt: 'ally', ai: 'tankSave', desc: 'An ally\'s skin turns to bark: 30% less damage for 10 seconds.',
      fx: (C, u, t) => C.buff(t, 'ironbark', 10, { dr: .3 }, u) },
    rebirth: { name: 'Rebirth', icon: '🌱', lvl: 12, kind: 'heal', cost: 30, cast: 2, cd: 300, range: 30, tgt: 'self', ai: 'rez1', desc: 'Bring one fallen member of your group back to life in the middle of a fight, with 40% health.',
      fx: (C, u) => { const p = C.partyOf(u).find(p => p.dead && p.cls && C.d(u, p) < 30); if (p) C.revive(p, .4); } },
    wildheart: { name: 'Heart of the Wilds', icon: '🍃', lvl: 50, kind: 'heal', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uSave', uber: true, desc: 'Uber power. Your whole raid is healed to full, then heals a quarter of its health again over 15 seconds, and moves 20% faster. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of raid(C, u)) { C.heal(u, p, p.maxHp); C.hot(u, p, 'wildheart', p.maxHp * .25, 15); C.buff(p, 'wildhearts', 15, { spd: .2 }, u); } C.fxRing(u, 40, [.4, 1, .4]); } },
  },
  longwatch: {
    concussive: { name: 'Concussive Shot', icon: '💫', lvl: 2, kind: 'attack', cost: 8, cd: 10, range: 36, tgt: 'enemy', ai: 'debuff', desc: 'A dazing shot: damage, and the target is 40% slower for 6 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .7 + 4, 'phys'); C.buff(t, 'concussive', 6, { slow: .4 }, u); } },
    steadyshot: { name: 'Steady Shot', icon: '🎯', lvl: 10, kind: 'attack', cost: 0, cd: 4, range: 36, tgt: 'enemy', ai: 'nuke', desc: 'A calm shot that costs nothing: damage, and you get focus back.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .9 + 6, 'phys'); C.gain(u, 15); } },
    disengage: { name: 'Disengage', icon: '🦘', lvl: 14, kind: 'util', cd: 25, gcd: false, tgt: 'self', ai: 'def', desc: 'Spring back out of trouble: you dodge 40% more for 5 seconds and shed some of your threat.',
      fx: (C, u) => { C.buff(u, 'disengage', 5, { dodge: .4 }, u); C.dropThreat(u, .4); } },
    tenthousand: { name: 'Rain of Ten Thousand Arrows', icon: '🏹', lvl: 50, kind: 'attack', cost: 0, cd: 600, gcd: false, range: 40, tgt: 'enemy', ai: 'uBurst', uber: true, desc: 'Uber power. Arrows fall for as far as you can see: enormous damage to everything within 15 m of the target, and every archer and caster in your raid crits 15% more for 15 seconds. Ten-minute cooldown.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 15)) C.damage(u, e, C.pw(u) * 6 + 60, 'phys'); for (const p of raid(C, u)) C.buff(p, 'tenthousand', 15, { crit: .15 }, u); C.fxRing(t, 15, GOLD); } },
  },
  knifeshade: {
    sinister: { name: 'Sinister Strike', icon: '🗡️', lvl: 2, kind: 'attack', cost: 10, cd: 5, range: 3, tgt: 'enemy', ai: 'nuke', desc: 'A nasty, quick strike: good damage.',
      fx: (C, u, t) => C.damage(u, t, C.pw(u) * 1 + 6, 'phys') },
    slicedice: { name: 'Slice and Dice', icon: '🔪', lvl: 10, kind: 'util', cost: 15, cd: 30, gcd: false, tgt: 'self', ai: 'big', desc: 'For 20 seconds you attack 20% faster.',
      fx: (C, u) => C.buff(u, 'slicedice', 20, { haste: .2 }, u) },
    garrote: { name: 'Garrote', icon: '🧵', lvl: 14, kind: 'attack', cost: 15, cd: 12, range: 3, tgt: 'enemy', ai: 'dot', desc: 'A wire round the throat: heavy bleeding over 15 seconds, and the target is silenced for 2.',
      fx: (C, u, t) => { C.dot(u, t, 'garrote', C.pw(u) * .3 + 3, 15, 'phys'); C.interrupt(t); } },
    deathfromdark: { name: 'Death from the Dark', icon: '🌑', lvl: 50, kind: 'attack', cost: 0, cd: 600, gcd: false, range: 3, tgt: 'enemy', ai: 'uBurst', uber: true, desc: 'Uber power. Step out of nowhere and strike: ten times your normal damage, and you vanish from every enemy\'s mind. Ten-minute cooldown.',
      fx: (C, u, t) => { C.leapTo(u, t); C.damage(u, t, C.pw(u) * 10 + 100, 'phys'); C.dropThreat(u, 1); C.fxRing(t, 6, [.4, .2, .6]); } },
  },
  blightblade: {
    plaguestrike: { name: 'Plague Strike', icon: '🦠', lvl: 2, kind: 'attack', cost: 10, cd: 8, range: 3, tgt: 'enemy', ai: 'dot', desc: 'A dirty blade: damage now and sickness over 12 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .6 + 4, 'poison'); C.dot(u, t, 'plaguestrike', C.pw(u) * .2 + 2, 12, 'poison'); } },
    bloodboil: { name: 'Blood Boil', icon: '🩸', lvl: 10, kind: 'attack', cost: 18, cd: 12, range: 0, tgt: 'self', ai: 'aoe', desc: 'Everything within 8 m takes poison damage and sickens for 8 seconds.',
      fx: (C, u) => { for (const e of near(C, u, u, 8)) { C.damage(u, e, C.pw(u) * .7 + 5, 'poison'); C.dot(u, e, 'bloodboil', C.pw(u) * .15 + 1, 8, 'poison'); } C.fxRing(u, 8, [.5, .9, .2]); } },
    icebound: { name: 'Icebound Fortitude', icon: '🧊', lvl: 14, kind: 'util', cd: 60, gcd: false, tgt: 'self', ai: 'def', desc: 'For 10 seconds you take 30% less damage.',
      fx: (C, u) => C.buff(u, 'icebound', 10, { dr: .3 }, u) },
    plagueages: { name: 'The Plague of Ages', icon: '☣️', lvl: 50, kind: 'attack', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uBurst', uber: true, desc: 'Uber power. Every enemy within 25 m sickens for 20 seconds (enormous poison damage) and hits 20% softer, and one fallen member of your raid is raised to fight on. Ten-minute cooldown.',
      fx: (C, u) => { for (const e of near(C, u, u, 25)) { C.dot(u, e, 'plagueages', C.pw(u) * 1.4 + 14, 20, 'poison'); C.buff(e, 'plagueagesw', 20, { pow: -.2 }, u); } const f = fallen(C, u)[0]; if (f) C.revive(f, .5); C.fxRing(u, 25, [.5, .9, .2]); } },
  },
  bard: {
    selos: { name: 'Selo\'s Accelerando', icon: '🎶', lvl: 10, kind: 'util', cost: 10, cd: 30, range: 0, tgt: 'self', ai: 'big', desc: 'A quick tune: your group moves 25% faster and attacks 5% faster for 20 seconds.',
      fx: (C, u) => { for (const p of party(C, u, 40)) C.buff(p, 'selos', 20, { spd: .25, haste: .05 }, u); } },
    disruption: { name: 'Chant of Disruption', icon: '🎺', lvl: 14, kind: 'attack', cost: 12, cd: 12, range: 30, tgt: 'enemy', school: 'arcane', ai: 'nuke', desc: 'A jarring note: damage, and it breaks off whatever the target was casting.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .9 + 6, 'arcane'); C.interrupt(t); } },
    heroesanthem: { name: 'Anthem of Heroes', icon: '🎼', lvl: 50, kind: 'util', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uBurst', uber: true, desc: 'Uber power. The song every army marches to: your whole raid attacks and casts 30% faster and hits 10% harder for 20 seconds. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of raid(C, u)) C.buff(p, 'heroesanthem', 20, { haste: .3, pow: .1 }, u); C.fxRing(u, 40, GOLD); chat('sys', null, `${u.name} sings the Anthem of Heroes!`); } },
  },
  elementalist: {
    scorch: { name: 'Scorch', icon: '🔥', lvl: 2, kind: 'attack', cost: 8, cd: 4, range: 32, tgt: 'enemy', school: 'fire', ai: 'nuke', desc: 'A quick lick of flame: fire damage.',
      fx: (C, u, t) => C.bolt(u, t, C.pw(u) * .9 + 6, 'fire') },
    icebarrier: { name: 'Ice Barrier', icon: '🧊', lvl: 10, kind: 'util', cost: 15, cd: 30, gcd: false, tgt: 'self', ai: 'def', desc: 'A shell of ice that soaks a quarter of your health for 15 seconds.',
      fx: (C, u) => C.ward(u, u, u.maxHp * .25, 15) },
    blizzard: { name: 'Blizzard', icon: '🌨️', lvl: 14, kind: 'attack', cost: 22, cast: 1.5, cd: 15, range: 32, tgt: 'enemy', school: 'frost', ai: 'aoe', desc: 'Frost damage to everything within 8 m of the target, and they are 30% slower for 6 seconds.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 8)) { C.damage(u, e, C.pw(u) * .9 + 6, 'frost'); C.buff(e, 'blizzard', 6, { slow: .3 }, u); } C.fxRing(t, 8, [.6, .8, 1]); } },
    armageddon: { name: 'Armageddon', icon: '🌋', lvl: 50, kind: 'attack', cost: 0, cast: 1, cd: 600, gcd: false, range: 40, tgt: 'enemy', school: 'fire', ai: 'uBurst', uber: true, desc: 'Uber power. The sky falls: colossal fire damage to everything within 15 m of the target, and the ground burns for 10 seconds after. Ten-minute cooldown.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 15)) { C.damage(u, e, C.pw(u) * 7 + 70, 'fire'); C.dot(u, e, 'armageddon', C.pw(u) * .5 + 5, 10, 'fire'); } C.fxRing(t, 15, [1, .4, .1]); } },
  },
  warlock: {
    haunt: { name: 'Haunt', icon: '👻', lvl: 2, kind: 'attack', cost: 10, cd: 8, range: 32, tgt: 'enemy', school: 'shadow', ai: 'dot', desc: 'A ghost clings to the target: shadow damage over 12 seconds, and it takes 5% more damage.',
      fx: (C, u, t) => { C.dot(u, t, 'haunt', C.pw(u) * .25 + 2, 12, 'shadow'); C.buff(t, 'hauntv', 12, { vuln: .05 }, u); } },
    fear: { name: 'Fear', icon: '😱', lvl: 10, kind: 'util', cost: 12, cd: 20, range: 30, tgt: 'enemy', ai: 'cc', desc: 'The target (not a boss) is too frightened to act for 6 seconds.',
      fx: (C, u, t) => { if (noBoss(t)) C.mez(u, t, 6); } },
    shadowward: { name: 'Shadow Ward', icon: '🖤', lvl: 14, kind: 'util', cost: 12, cd: 30, gcd: false, tgt: 'self', ai: 'def', desc: 'A ward of shadow that soaks a fifth of your health for 15 seconds.',
      fx: (C, u) => C.ward(u, u, u.maxHp * .2, 15) },
    soulharvest: { name: 'The Great Harvest', icon: '💀', lvl: 50, kind: 'attack', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', school: 'shadow', ai: 'uBurst', uber: true, desc: 'Uber power. Tear the life out of everything within 20 m: colossal shadow damage, and your whole raid is healed for a quarter of its health. Ten-minute cooldown.',
      fx: (C, u) => { for (const e of near(C, u, u, 20)) C.damage(u, e, C.pw(u) * 6 + 60, 'shadow'); for (const p of raid(C, u)) C.heal(u, p, p.maxHp * .25); C.fxRing(u, 20, [.5, .2, .7]); } },
  },
  binder: {
    earthgrasp: { name: 'Earthen Grasp', icon: '✊', lvl: 2, kind: 'attack', cost: 8, cd: 10, range: 30, tgt: 'enemy', school: 'nature', ai: 'debuff', desc: 'The ground grabs the target\'s feet: damage, and it is 35% slower for 8 seconds.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * .7 + 4, 'nature'); C.buff(t, 'earthgrasp', 8, { slow: .35 }, u); } },
    servantshield: { name: 'Servant\'s Shield', icon: '🛡️', lvl: 10, kind: 'util', cost: 12, cd: 30, gcd: false, tgt: 'self', ai: 'def', desc: 'Your bound servants take 30% less damage for 12 seconds, and you get a ward.',
      fx: (C, u) => { for (const p of C.petsOf(u)) C.buff(p, 'servantshield', 12, { dr: .3 }, u); C.ward(u, u, u.maxHp * .15, 12); } },
    planarrift: { name: 'Planar Rift', icon: '🌀', lvl: 14, kind: 'attack', cost: 20, cast: 1.5, cd: 15, range: 30, tgt: 'enemy', school: 'arcane', ai: 'aoe', desc: 'Tear a hole between the planes: arcane damage to everything within 8 m of the target.',
      fx: (C, u, t) => { for (const e of near(C, u, t, 8)) C.damage(u, e, C.pw(u) * 1 + 8, 'arcane'); C.fxRing(t, 8, [.7, .5, 1]); } },
    boundlegion: { name: 'The Bound Legion', icon: '👑', lvl: 50, kind: 'util', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uBurst', uber: true, desc: 'Uber power. Every servant you have is healed to full and hits twice as hard for 20 seconds, and every member of your raid gets a ward of stone that soaks a fifth of their health. Ten-minute cooldown.',
      fx: (C, u) => { for (const p of C.petsOf(u)) { C.heal(u, p, p.maxHp); C.buff(p, 'boundlegion', 20, { pow: 1 }, u); } for (const p of raid(C, u)) C.ward(u, p, p.maxHp * .2, 20); C.fxRing(u, 40, [.8, .7, .5]); } },
  },
  illusionist: {
    brainshock: { name: 'Brainshock', icon: '⚡', lvl: 10, kind: 'attack', cost: 14, cd: 10, range: 30, tgt: 'enemy', school: 'arcane', ai: 'nuke', desc: 'A jolt to the mind: arcane damage, and the target forgets whatever it was casting.',
      fx: (C, u, t) => { C.damage(u, t, C.pw(u) * 1.1 + 8, 'arcane'); C.interrupt(t); } },
    breeze: { name: 'Breeze', icon: '🌬️', lvl: 14, kind: 'util', cost: 0, cd: 60, gcd: false, tgt: 'self', ai: 'mana', desc: 'A cool breeze through everyone\'s thoughts: every member of your group gets back 15% of their power.',
      fx: (C, u) => { for (const p of party(C, u, 30)) C.gain(p, p.resMax * .15); } },
    timestop: { name: 'Time Stop', icon: '⏳', lvl: 50, kind: 'util', cost: 0, cd: 600, gcd: false, range: 0, tgt: 'self', ai: 'uSave', uber: true, desc: 'Uber power. Every enemy within 30 m that is not a boss is frozen for 10 seconds, bosses are slowed by half, and every member of your raid gets back half their power. Ten-minute cooldown.',
      fx: (C, u) => { for (const e of near(C, u, u, 30)) { if (noBoss(e)) { C.buff(e, 'mez', 10, { mez: 1 }, u); e.mcast = null; } else C.buff(e, 'timestop', 10, { slow: .5 }, u); } for (const p of raid(C, u)) C.gain(p, p.resMax * .5); C.fxRing(u, 30, [.8, .7, 1]); } },
  },
};
for (const [cls, list] of Object.entries(NEW)) for (const [k, a] of Object.entries(list)) { a.key = k; a.b14 = true; a.b15 = true; a.b16 = true; CLASSES[cls].abilities[k] = a; }
export const UBER = Object.fromEntries(Object.entries(NEW).map(([c, l]) => [c, Object.keys(l).find(k => l[k].uber)]));

// ---------- every level brings something: any level still empty gets a stronger version of an older spell ----------
const fxSrc = a => { try { return a.fx ? a.fx.toString() : ''; } catch (e) { return ''; } };
const lvlOf = a => { try { return a.lvl; } catch (e) { return 999; } };
export const LADDER = {};
for (const [cls, C] of Object.entries(CLASSES)) {
  const A = C.abilities, V = VERS[cls] = VERS[cls] || {}, gaps = [];
  const cand = Object.entries(A).filter(([k, a]) => !a.sub && k !== 'racial' && a.kind !== 'ult' && a.kind !== 'racial' && a.kind !== 'buff' && lvlOf(a) < 99 && !a.uber
    && (a.kind === 'attack' || a.kind === 'heal' || fxSrc(a).includes('pw('))).map(([k]) => k);
  const wide = Object.entries(A).filter(([k, a]) => !a.sub && k !== 'racial' && a.kind !== 'ult' && a.kind !== 'racial' && a.kind !== 'buff' && lvlOf(a) < 99 && !a.uber).map(([k]) => k);
  const sofar = (k, L) => (V[k] || []).filter(x => x < L).length, recent = (k, L) => (V[k] || []).some(x => x < L && x >= L - 3);
  for (let L = 2; L <= 50; L++) {
    const has = Object.values(A).some(a => !a.sub && lvlOf(a) === L) || Object.values(V).some(ls => ls.includes(L));
    if (has) continue;
    // the line with the fewest versions so far, not one that just went up, earliest learned first
    const pickFrom = (list, fresh) => list.filter(k => lvlOf(A[k]) <= L - 2 && (V[k]?.length || 0) < 7 && (!fresh || !recent(k, L)))
      .sort((x, y) => sofar(x, L) - sofar(y, L) || lvlOf(A[x]) - lvlOf(A[y]))[0];
    const k = pickFrom(cand, true) || pickFrom(wide, true) || pickFrom(cand) || pickFrom(wide);
    if (!k) { gaps.push(L); continue; }
    (V[k] = V[k] || []).push(L); V[k].sort((a, b) => a - b);
  }
  LADDER[cls] = gaps;   // should stay empty; the harness checks
}

// ---------- teammates use the new powers, and the uber ones at the right moment ----------
const pre0 = aiHooks.preFight;
aiHooks.preFight = (e, t, g, n) => {
  if (pre0 && pre0(e, t, g, n)) return true;
  const A = CLASSES[e.cls]?.abilities; if (!A || e.casting || e.gcdT > 0 || e.lvl < 10) return false;
  const all = (e.inParty ? S.party : g) || [], live = all.filter(p => !p.dead && p.cls), dead = all.filter(p => p.dead && p.cls && dist(p, e) < 30);
  const hp = p => p.hp / p.maxHp, tank = live.find(p => isTank(p));
  const boss = t && !t.dead && (t.boss || t.raidBoss || t.named);
  for (const [k, a] of Object.entries(A)) {
    if (!a.ai || !NEW[e.cls]?.[k] || a.lvl > e.lvl) continue;
    let tgt = null;
    switch (a.ai) {
      case 'rez1': if (dead.length) tgt = e; break;
      case 'uRez': if (dead.length >= 2 || (dead.length >= 1 && boss)) tgt = e; break;
      case 'uTaunt': if (isTank(e) && t && !t.dead && (t.raidBoss || (boss && hp(e) < .5) || live.filter(p => p !== e && S.ents.some(m => m.mob && !m.dead && m.target === p)).length >= 3)) tgt = e; break;
      case 'uSave': if (live.filter(p => hp(p) < .45).length >= Math.min(3, live.length) || (tank && hp(tank) < .25 && boss)) tgt = e; break;
      case 'uBurst': if (boss && t.hp > t.maxHp * .3 && (t.raidBoss || t.boss)) tgt = a.tgt === 'enemy' ? t : e; break;
    }
    if (tgt && tryUse(e, k, tgt)) return true;
  }
  return false;
};
X.ladder16 = { LADDER, UBER };
