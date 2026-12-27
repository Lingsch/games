// node wayfarer-dev/t440_world.mjs [--long]
// Simulate realm turns without rendering. --long extends the contested medium
// world through day 36,000 and checks all six insertion orders for its fronts.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from '../wayfarer/js/farscript.js';
import * as C from '../wayfarer/js/core.js';
import * as words from '../wayfarer/js/realmwords.js';
import * as lastWords from '../wayfarer/js/lastwords.js';

const { S, X } = C;
const long = process.argv.includes('--long');
function load(name, scope, end = '') {
  const src = readFileSync(new URL('../wayfarer/js/' + name + '.js', import.meta.url), 'utf8');
  return new Function(...Object.keys(scope), '{' + src.replace(/^import .*/gm, '').replace(/export /g, '') + '\n' + end + '}')(...Object.values(scope));
}
const RL = load('realms', { ...C, F, ...words, seedOf: () => S.seed, sizeOf: () => S.worldSize },
  'return { RW, begin, step, share, bloc, realmCounts, say, RUINK, sectors, realm, ownerOf, landI, xy, idxOf };');
const dirs = ['north', 'west', 'south', 'east'];
const FALL = Object.fromEntries(dirs.map(d => [d, d]));
load('farrav', { ...C, F, FALL, fallen: d => !!S.world.flags[d] });
const ctx = { ...C, ...RL, RL, R: { journal() {} }, Q: { QD: {}, set() {} } };
let found;
load('farguild', { ...C, F, R: ctx.R, card: x => x, open() {}, close() {},
  bind: (card, acts) => { assert.match(card.body, /data-a="found"/); found = acts.found; } });
load('ways', ctx);
load('last', { ...ctx, W: lastWords });
const { look } = X.waysTest;

function check(w, tag) {
  const counts = RL.realmCounts(w);
  for (const [c, q] of Object.entries(w.R)) {
    if (q.end) { assert(!counts[c], tag + ' defeated ruler still holds land'); continue; }
    if (!q.ruin && counts[c]) assert.equal(w.own[q.seat], c, tag + ' displaced capital');
    for (const a of q.ally) {
      const other = w.R[a];
      assert(other && other.ally.includes(c) && !other.end && !other.over && !q.over && !q.wars[a], tag + ' stale alliance');
    }
    for (const a of Object.keys(q.wars)) assert(w.R[a].wars[c] && !w.R[a].end, tag + ' one-sided war');
    const seen = new Set([c]);
    for (let a = q.over; a; a = w.R[a].over) {
      assert(w.R[a] && !w.R[a].end && !seen.has(a), tag + ' invalid chain of command');
      seen.add(a);
    }
    if (!w.last && !q.over) assert(RL.share(c, w) < .7, tag + ' missed threshold');
  }
}

// Even a live balance of power must allow the established seven-hall route.
// Stage funding and completed local quests. Pay through each Founding Stone.
function checkBalance(w, sector, tag) {
  const towns = [...w.own].flatMap((c, i) => sector[i] === 'south' && /[a-z]/.test(c) ? [RL.landI(i)] : []).slice(0, 7);
  assert.equal(towns.length, 7, tag + ' too few towns');
  S.gold = towns.reduce((sum, land) => sum + X.farGuildTest.cost(land), 0);
  for (const land of towns) {
    assert.equal(look(), undefined, tag + ' premature ending');
    S.world.far.lands[land.id] = { done: 1 };
    found = null;
    X.farGuildTest.foundCard({ far: land, id: land.id, hallMesh: true });
    found({ id: '0' });
    assert(X.farGuildOk(land.id));
  }
  assert.equal(S.gold, 0);
  assert.equal(S.stats.farGuilds, 7);
  assert.equal(look(), 'coin', tag + ' hall route blocked');
  assert(w.last.share < .7);
}

function checkMeetings(w, tag) {
  const last = X.lastTest;
  last.begin();
  last.go(30);
  const available = new Set();
  for (const [c, q] of Object.entries(w.R)) {
    if (q.end || q.ruin || w.own[q.seat] !== c) continue;
    const rows = X.farTalkRows({ far: RL.landI(q.seat) }, -1);
    if (rows.some(r => r.a === 'last')) available.add(c);
  }
  assert(available.size >= last.want(), tag + ' inaccessible ruler');
  return [available.size, last.want()];
}

function run(seed, size, fronts, pace = 1, limit = 2400, together = false) {
  const tag = [seed, size, fronts.join('/'), pace].join(' ');
  C.setState({ seed, worldSize: size, clock: 480, world: { flags: { tutDone: 1 }, far: { lands: {}, fronts: {} } }, stats: {} });
  const w = S.world.realms = RL.begin(1);
  w.pace = pace;
  const total = w.n * w.n - 2, sector = RL.sectors(w.n).dir;
  const target = seed === 982034 && size === 'medium' && fronts.length === 3 && !fronts.includes('south');
  const events = { hold: 0, lost: 0, free: 0 };
  let peak = 0, peakDay = 0, unchanged = 0, longest = 0;
  for (let d = 1; d <= limit; d++) {
    S.clock = (d - 1) * 1440 + 480;
    if (d === 42) {
      for (const dir of fronts) {
        S.world.flags[dir] = d;
        if (!together) X.farRavTest.startFronts();
      }
      if (together) X.farRavTest.startFronts();
      assert.equal(Object.keys(S.world.far.fronts).length, fronts.length);
    }
    const previous = w.own;
    RL.step(w, d);
    if (d % 60 === 0 || w.last || d === limit) check(w, tag + ' day ' + d);
    if (target) {
      for (const [c, q] of Object.entries(w.R)) {
        if (q.end || q.over) continue;
        const held = Math.round(RL.share(c, w) * total);
        if (held > peak) { peak = held; peakDay = d; }
      }
      if (d > 1000) {
        unchanged = w.own === previous ? unchanged + 1 : 0;
        longest = Math.max(longest, unchanged);
        for (let i = w.log.length - 1; i >= 0 && w.log[i][0] === d; i--) {
          const k = w.log[i][1];
          if (Object.hasOwn(events, k)) events[k]++;
        }
      }
    }
    if (w.last) break;
  }
  if (target) {
    const ceiling = sector.filter(d => fronts.includes(d)).length;
    assert.equal(ceiling, 176);
    assert.equal(Math.ceil(total * .7), 178);
    assert.equal(w.last, undefined, tag + ' unexpected early dominance');
    assert(peak < Math.ceil(total * .7) && peak <= ceiling);
    assert(events.hold && events.lost && events.free && longest < limit - 1000, tag + ' frozen contest');
    assert(![...w.own].some((c, i) => RL.RUINK[c] && sector[i] === 'south'), tag + ' invasion of spared region');
    checkBalance(w, sector, tag);
    const [available, required] = checkMeetings(w, tag);
    console.log('Contested', tag, { day: w.day, peak, peakDay, ceiling, events, longest, available, required });
    return { day: w.day, route: w.last.how };
  }
  assert(w.last, tag + ' check activity beyond day ' + limit);
  const { by, share } = w.last;
  const bloc = RL.bloc(by, w);
  const held = [...w.own].filter(c => bloc.has(c)).length;
  const direct = [...w.own].filter(c => c === by).length;
  assert.equal(share, held / total, tag + ' share');
  assert(share >= .7 && !w.R[by].over && !w.R[by].end, tag + ' invalid winner');
  checkMeetings(w, tag);
  return { day: w.day, coalition: direct / total < .7, ally: !!w.R[by].ally };
}

const rotation = ['east', 'north', 'west'];
const normal = [], other = [];
for (const size of ['small', 'medium', 'large']) {
  for (const count of [0, 1, 3, 4]) {
    for (let i = 0; i < 6; i++) {
      const fronts = Array.from({ length: count }, (_, j) => dirs[(i + j) % 4]);
      const extend = long && size === 'medium' && count === 3 && i === 3;
      normal.push(run(982031 + i, size, fronts, 1, extend ? 36000 : 2400));
    }
  }
}
for (const pace of [.5, 2]) {
  for (let i = 0; i < 6; i++) other.push(run(982031 + i, 'medium', dirs.slice(0, 3), pace));
}
for (const [mode, rows] of [['normal', normal], ['other paces', other]]) {
  const results = rows.filter(r => !r.route);
  console.log(mode, { total: rows.length, dominance: results.length, lastDay: Math.max(...results.map(r => r.day)),
    coalition: results.filter(r => r.coalition).length, allied: results.filter(r => r.ally).length });
}
// The one legacy t409 world that takes longer than 600 days.
console.log('Legacy 100013', run(100013, 'small', []));
// The regional deadline starts these three together in north/west/east order.
run(982034, 'medium', ['north', 'west', 'east'], 1, 2400, true);
if (long) for (const order of ['021', '102', '201', '210']) run(982034, 'medium', [...order].map(i => rotation[i]));
console.log('World checks passed.');
