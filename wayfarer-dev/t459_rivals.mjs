// node wayfarer-dev/t459_rivals.mjs
// Stage borders just before the last assault. Use the real front and realm turns.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import * as F from '../wayfarer/js/farscript.js';
import * as C from '../wayfarer/js/core.js';
import * as words from '../wayfarer/js/realmwords.js';

const { S, X } = C;
function load(name, scope) {
  const src = readFileSync(new URL('../wayfarer/js/' + name + '.js', import.meta.url), 'utf8');
  new Function(...Object.keys(scope), '{' + src.replace(/^import .*/gm, '').replace(/export /g, '') + '\n}')(...Object.values(scope));
}
load('realms', { ...C, F, ...words, seedOf: () => S.seed, sizeOf: () => S.worldSize });
const RL = X.realmTest, dirs = ['north', 'west', 'south', 'east'];
const FALL = Object.fromEntries(dirs.map(d => [d, d]));
load('farrav', { ...C, F, FALL, fallen: d => !!S.world.flags[d] });

const day = 100, { dir } = RL.sectors(8), last = dir.indexOf('north');
const town = i => 'far_' + (i % 8) + '_' + Math.floor(i / 8);
function battle(rival = false) {
  const w = { n: 8, R: {}, day: day - 1, log: [], hold: {}, pace: 1 };
  const fronts = { north: { day: 1, pace: 6, held: 2 }, west: { day: 1, pace: 6 } };
  if (rival) fronts.south = { day: 1, pace: 6 };
  C.setState({ seed: 2, worldSize: 'small', clock: (day - 1) * 1440 + 480, stats: {}, quests: {},
    world: { realms: w, flags: { tutDone: 1, north: 1, west: 1 }, far: { lands: {}, fronts } } });
  for (const c of rival ? 'GLV' : 'GL') w.R[c] = {
    seat: 0, born: 1, ruin: ({ G: 'gold', L: 'lich', V: 'green' })[c], str: 1, ally: '', wars: {}, over: '', temper: 'cruel', name: c
  };
  w.own = dir.map((d, i) => i === 0 || i === 36 ? '#' : i === last ? 'L' :
    d === 'north' || d === 'west' ? 'G' : rival ? 'V' : '.').join('');
  RL.declare(w, day - 20, 'G', 'L');
  return w;
}
function reload(advance = 0) {
  C.setState(JSON.parse(JSON.stringify(S)));
  S.clock += advance * 1440;
  RL.catchUp();
  return S.world.realms;
}
test('An outright defeat closes its front once, including across a region check and reload', () => {
  const w = battle();
  RL.step(w, day);
  assert.equal(w.R.L.end, day);
  assert.equal(w.own[last], 'G');
  assert.equal(X.realmRuin(RL.landI(last)), 'gold');
  assert.equal(S.world.far.fronts.north.over, day);
  X.farRavTest.startFronts();
  const restored = reload(60);
  assert.deepEqual(restored.R.L, w.R.L);
  assert.equal(S.world.far.fronts.west.over, undefined);
  assert(!restored.own.includes('L'));
  assert.equal(restored.log.filter(e => e[1] === 'end' && e[3] === 'L').length, 1);
  assert.equal(restored.last, undefined);
});
test('A larger third power makes the conqueror keep the rival army as a subject', () => {
  const w = battle(true);
  RL.step(w, day);
  assert.equal(w.own[last], 'G');
  assert.equal(w.R.L.over, 'G');
  const restored = reload(1);
  assert.deepEqual(restored.R.L, w.R.L);
  assert.equal(S.world.far.fronts.north.over, undefined);
  assert.deepEqual(restored.R.G.wars, {});
  assert.equal(restored.last, undefined);
});
test('A lord with subjects submits with them, preserving the chain across reload', () => {
  const w = battle(true);
  w.R.V.over = 'L';
  RL.step(w, day);
  const restored = reload(1);
  assert.equal(restored.R.V.over, 'L');
  assert.equal(restored.R.L.over, 'G');
  assert.deepEqual(restored.last, { day, by: 'G', share: 1 });
  assert.equal(restored.log.filter(e => e[1] === 'most').length, 1);
});
test('An older save with an active defeated front is repaired before tomorrow', () => {
  const w = battle();
  RL.step(w, day);
  delete S.world.far.fronts.north.over;
  assert.equal(reload().R.L.end, day);
  assert.equal(S.world.far.fronts.north.over, day);
  assert.equal(reload(1).R.L.born, 1);
});
test('A redirected front follows its own lord, and a later expedition can return', () => {
  const w = battle(), fronts = S.world.far.fronts;
  fronts.east = { ...fronts.north, by: 'lich' };
  w.own = [...w.own].map((c, i) => dir[i] === 'east' ? 'G' : c).join('');
  fronts.north = { day: day + 3, by: 'titan', pace: 6 };
  fronts.south = { day: day + 5, by: 'lich', pace: 6 };
  RL.step(w, day);
  assert.equal(fronts.east.over, day);
  assert.equal(fronts.north.over, undefined);
  assert.equal(fronts.south.over, undefined);
  assert.equal(reload(4).R.L.end, day);
  assert.equal(reload(1).R.L.born, day + 5);
  assert.equal(S.world.far.fronts.east.over, day);
});
for (const st of [10, 30, 45, 70, 80]) test('The Long War keeps its foothold and contacts at stage ' + st, () => {
  const w = battle();
  // The opening town and the lord's hall must survive even with a spare town.
  if ([10, 70, 80].includes(st)) w.own = [...w.own].map((c, i) => i === last + 1 ? 'L' : c).join('');
  const lead = { key: 'ysa', land: town(last) };
  const quest = { dir: 'north', round: 2, first: town(last), lordAt: town(last), lead };
  S.world.war = { lich: quest };
  S.world.warAt = { ysa: lead.land };
  S.quests.war_lich = { st };
  RL.step(w, day);
  const restored = reload(1);
  assert.equal(restored.own[last], 'L');
  assert.equal(restored.R.L.born, 1);
  assert.deepEqual(restored.R.L.wars, {});
  assert.deepEqual(restored.R.G.wars, {});
  assert.equal(S.world.far.fronts.north.over, undefined);
  assert.deepEqual(S.world.war.lich, quest);
  assert.equal(S.world.warAt.ysa, lead.land);
  assert.equal(S.quests.war_lich.st, st);
});
test('A rival can still contest ordinary territory during the Long War', () => {
  const w = battle();
  w.own = [...w.own].map((c, i) => i === last + 1 ? 'L' : c).join('');
  S.quests.war_lich = { st: 30 };
  S.world.war = { lich: { first: town(last) } };
  RL.step(w, day);
  assert.equal(w.own[last], 'G');
  assert.equal(w.own[last + 1], 'L');
});
test('An ended Long War does not block a later defeat', () => {
  const w = battle();
  S.quests.war_lich = { st: 100 };
  RL.step(w, day);
  assert.equal(reload(1).R.L.end, day);
});
test('A served faction keeps its town and rank without resetting a halted front', () => {
  const w = battle();
  const rav = S.world.far.rav = { id: 'lich', rank: 4, done: 9, lord: 1 };
  X.farPace(S.world.far.fronts.north, 9999);
  const held = { ...S.world.far.fronts.north };
  RL.step(w, day);
  assert.equal(reload(2).own[last], 'L');
  assert.deepEqual(S.world.far.rav, rav);
  assert.deepEqual(S.world.far.fronts.north, held);
});
test('A served lord in an older save retains the same identity and job on load', () => {
  const w = battle();
  RL.step(w, day);
  delete S.world.far.fronts.north.over;
  const rav = S.world.far.rav = { id: 'lich', rank: 2, done: 3, task: { land: town(last), done: 1 } };
  const restored = reload(1);
  assert.equal(restored.R.L.born, 1);
  assert.equal(restored.R.L.end, undefined);
  assert.equal(X.realmRuin(RL.landI(last)), 'lich');
  assert.deepEqual(S.world.far.rav, rav);
  assert.equal(S.world.far.fronts.north.over, undefined);
  assert.equal(S.world.far.fronts.north.held, 2);
});
test('Old save recovery cannot reclaim a town the player already freed', () => {
  const w = battle();
  RL.step(w, day);
  delete S.world.far.fronts.north.over;
  S.world.far.rav = { id: 'lich', rank: 2 };
  S.world.far.lands[town(last)] = { freed: day };
  assert.equal(reload().own[last], 'G');
  assert.equal(X.realmRuin(RL.landI(last)), '');
});
test('An explicit story ending still dismisses a served lord', () => {
  const w = battle();
  S.world.far.rav = { id: 'lich', rank: 4, lord: 1 };
  w.own = w.own.replaceAll('L', '.');
  RL.finish(w, day, 'L', '', false);
  assert.equal(w.R.L.end, day);
  assert.equal(S.world.far.fronts.north.over, day);
  assert.equal(reload(1).R.L.end, day);
});
