// Wayfarer: a friendly scrap. Four people in the Vale will fight you for a stake: Bram the Tanner, Hetta Coalhand,
// Big Odd and Brakka Thornhide. Fists only (your weapon goes away for the fight and comes back after), no crime, and
// nobody dies: whoever runs out of wind first loses, and the winner takes both stakes. Draw steel, shoot or cast and
// it stops being friendly: that blow is an ordinary assault. Walk off and you forfeit. Once a day each.
import { G, S, X, dayOf, pick } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { Q } from './quests.js';
import { close } from './ui.js';

const WHO = {
  bram: { stake: 10, say: ['A scrap? Ten coin. Fists. If you bleed on the hides, you buy the hides.'], win: ['Fine. FINE. Take it. My nose was ugly anyway.'], lose: ['Down you go. Ten coin, and mind the hides.'] },
  hetta: { stake: 20, say: ['Twenty coin says you fall over. Fists only. I will not hit you with the hammer. Probably.'], win: ['Hah. Good arm. Come and swing a hammer for me some time.'], lose: ['Told you. Get up slowly.'] },
  odd: { stake: 25, say: ['Twenty-five. Fists. Nobody goes for the eyes. That is the rule. It is the only rule.'], win: ['Ow. Do not tell the door.'], lose: ['Stay down. The door says stay down.'] },
  brakka: { stake: 40, say: ['The Varr settle things with hands. Forty coin. Fall down and it is over. Get up and it is not.'], win: ['Good. The Varr will hear of this. I will tell it as a draw.'], lose: ['You got up twice. That is something. It is not enough.'] },
};
let B = null;      // the scrap going on: { e, key, stake, wind, t, wep, cell }

function start(e) {
  const w = WHO[e.key], p = G.player;
  if (S.gold < w.stake) return { lines: ['You have not got the stake. I do not fight for nothing. Nobody does.'] };
  if (G.menu) close(); S.gold -= w.stake; X.sfx?.('coin');
  const wep = S.eq.weapon || null; if (wep) { R.equip(wep, true); X.regear?.(); }      // fists only: the weapon goes away for the fight
  e.brawl = true; e.hostilePC = true; e.talking = false; e.yielded = false; e.ai.tgt = p; e.ai.alertT = 10; e.ai.wx = null;
  if (e.model.mounts?.weapon) e.model.mounts.weapon.visible = false;
  B = { e, key: e.key, stake: w.stake, wind: 30 + (e.lvl || 5) * 3, t: 0, wep, cell: G.cell };
  (S.world.brawl = S.world.brawl || {})[e.key] = dayOf();
  X.toast?.(wep ? 'You put your weapon away. Fists up.' : 'Fists up.'); Gm.bark(e, pick(['Come on, then.', 'Fists up.', 'I have been looking forward to this.']));
  return null;
}
function end(how) {
  const b = B; if (!b) return; B = null; const e = b.e;
  e.brawl = false; if (e.model.mounts?.weapon) e.model.mounts.weapon.visible = true;
  e.hostilePC = false; e.ai.tgt = null; e.ai.alertT = 0; e.yielded = false; if (how !== 'foul' && S.npc[e.key]) S.npc[e.key].hostile = 0;      // a foul: the blow that caused it is judged as an ordinary assault
  if (b.wep && !S.eq.weapon && R.itemCount(b.wep) > 0) { R.equip(b.wep, true); X.regear?.(); }
  const st = S.stats; st.brawls = (st.brawls || 0) + 1;
  if (how === 'win') { S.gold += b.stake * 2; X.sfx?.('coin'); st.brawlsWon = (st.brawlsWon || 0) + 1; R.gain('athletics', 12); Gm.bark(e, pick(WHO[b.key].win)); X.toast?.(`You win. ${b.stake * 2} coin.`, 'loot'); }
  else if (how === 'lose') { R.gain('athletics', 5); Gm.bark(e, pick(WHO[b.key].lose)); X.toast?.('You lose. The stake is theirs.'); }
  else if (how === 'draw') { S.gold += b.stake; X.toast?.('Neither of you will go down. Call it a draw; the stake comes back.'); }
  else if (how === 'ran') X.toast?.('You walked off. The stake is theirs.');
  else if (how === 'foul') X.toast?.('That was not a fist. Now it is not a scrap, either.', 'warn');
  window.__brawl = { how, key: b.key };
}
// combat.js asks these. A fair blow is a bare fist in melee; anything else ends the scrap as an assault.
X.brawlHit = (t, amt, o) => {
  if (!B || B.e !== t) { t.brawl = false; return { amt, foul: true }; }
  const foul = !o.melee || !!o.magic || (o.el && o.el !== 'phys') || !!S.eq.weapon;
  if (foul) { end('foul'); return { amt, foul: true }; }
  B.wind -= amt * 2.2; if (B.wind <= 0) end('win');
  return { amt: amt * .35, foul: false };
};
X.brawlDmg = src => (2 + (src.lvl || 5) * .5) * (.8 + Math.random() * .4);      // they hit with a fist too, whatever they carry
X.brawlCheck = () => { if (B && G.player.hp < R.maxHp() * .2) end('lose'); };
function tick(dt) {
  if (!B) return; const e = B.e, p = G.player; B.t += dt;
  if (e.dead || e.gone || G.cell !== B.cell || p.dead) return end('ran');
  if (Math.hypot(e.x - p.x, e.z - p.z) > 25) return end('ran');
  if (B.t > 150) return end('draw');
  if (!e.ai.tgt) { e.ai.tgt = p; e.ai.alertT = 10; }
}
const t0 = X.questTick; X.questTick = dt => { t0?.(dt); tick(dt); };

const { topic } = Q;
for (const k in WHO) topic(k, 'A friendly scrap?', () => !B && S.world.brawl?.[k] !== dayOf() && !S.npc[k]?.hostile, WHO[k].say, null,
  () => [{ t: `Stake ${WHO[k].stake}`, then: e => start(e) }, { t: 'Not today.', then: () => null }]);
X.brawlTest = { state: () => B && { key: B.key, wind: B.wind, t: B.t }, end, WHO };
