import test from 'node:test';
import { assert, SLAP, LIE, Run } from './helpers.mjs';
import { TRIALS } from '../src/content/trials.js';
import { playRun, trialRun, PEOPLE } from '../tools/bot.mjs';
import { LIARS } from '../tools/liebot.mjs';

const GAMES = { slap: SLAP, lie: LIE };
const JUMPY = { quick: 300, spread: 0.6, miss: 3, slip: 0.15, flip: 250, bluff: 0.2 };

test('trials: every one is an ordinary run somebody else set up, and the words say the numbers', () => {
  for (const [game, G] of Object.entries(GAMES)) {
    assert.equal(TRIALS[game].length, 12); assert.equal(new Set(TRIALS[game].map(t => t.id)).size, 12);
    for (const t of TRIALS[game]) {
      assert.ok(G.decks[t.deck], t.id); assert.ok(t.heart >= 1 && t.heart <= 8 && t.gates === 8, t.id); for (const j of t.jokers) assert.ok(G.jokers[j], t.id + ' ' + j);
      const all = G.levelRules(t.heart); for (const k in t.rules) assert.ok(k in all, `${t.id}: there is no rule called ${k}`);
      const words = t.text.replace(/[{}]/g, ''), says = n => assert.match(words, new RegExp(`(^|\\D)${n}(\\D|$)`), `${t.id} should say ${n}`), r = t.rules;
      for (const k of ['piles', 'slaps', 'dawn', 'toll', 'burn', 'lies', 'handSize', 'caughtDraw', 'caughtGrow']) if (r[k]) says(r[k]);
      if (r.burnGrow) says(r.burn + r.burnGrow); for (const k of ['callClock', 'turnClock']) if (r[k]) says(r[k] / 1000); if (t.gold) says(Math.abs(t.gold));
      for (const j of t.jokers) assert.ok(words.includes(G.jokers[j].name.split(',')[0]), `${t.id} should name ${j}`);
      if (r.race) assert.match(words, /race|racing/, t.id); if (r.rivals === 6) assert.match(words, /Six rivals/); if (r.comebacks === 0) assert.match(words, /No slapping back in|it is over/);
    }
  }
});

test('trials: each one starts with what it promises and plays to an end', () => {
  for (const [game, G] of Object.entries(GAMES)) for (const t of TRIALS[game]) {
    const o = trialRun(t), run = Run.start({ game, seed: 'trial', ...o }); o.start(run);
    assert.equal(run.s.mode, 'trial'); assert.equal(run.s.gold, t.gold == null ? 4 : t.gold); assert.deepEqual(run.s.jokers.map(j => j.id), t.jokers); assert.equal(run.s.deck, t.deck);
    const offer = run.offer(); assert.ok(offer.bet > 0 && offer.rivals.length >= Math.min(t.rules.rivalsMin || 1, 6), t.id);
    const table = run.sit(); for (const k in t.rules) assert.deepEqual(table.s.rules[k], t.rules[k], `${t.id}: ${k}`);
    const again = Run.load(JSON.parse(JSON.stringify(run.save()))); assert.deepEqual(again.table.view(), table.view(), t.id);
    // whole runs with somebody plain, somebody good and somebody who does anything: the bot throws when a round is stuck
    const people = game === 'slap' ? [PEOPLE.slow, PEOPLE.average, JUMPY] : [LIARS.plain, LIARS.good, LIARS.wild];
    people.forEach((person, k) => {
      let rounds = 0; const end = playRun({ game, ...trialRun(t), seed: `${t.id}${k}`, person, wild: k === 2, onRound: ({ t: x, r }) => { rounds++; assert.ok(r.why, t.id); assert.ok(game === 'slap' ? x.s.dealt <= x.s.rules.dawn + 1 : x.s.lap <= x.s.rules.dawn, `${t.id}: a round went on too long`); } });
      assert.ok(['won', 'lost'].includes(end.s.phase) && rounds >= 1 && rounds <= 24, t.id);
    });
  }
});
