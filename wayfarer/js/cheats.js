// Wayfarer: the testing menu (System, then "Testing"). For blitzing through places and stories, not for fun:
// god mode, one-hit kills, triple speed, go anywhere, jump the stories forward, level, coin, time, kit.
// Saved in S.cheat so a journey that used it stays marked. Nothing here is reachable from play otherwise.
import { G, S, X } from './core.js';
import * as R from './rules.js';
import * as Gm from './game.js';
import { ITEMS } from './data.js';
import { MAPN } from './ui.js';
import { card, bind, open, close } from './ui.js';

const CH = () => S.cheat || (S.cheat = {});
const q = (k, n) => { S.quests[k] = { ...(S.quests[k] || {}), st: n }; };
const F = (...ks) => { for (const k of ks) S.world.flags[k] = 1; };
const goSpot = (k, dz = 4) => { const s = G.cells.vale?.spots[k] || (k === 'halwick' ? { x: 0, z: 0 } : null); if (!s) return X.toast?.('No such place.'); Gm.enterCell('vale', { x: s.x, z: s.z + dz, yaw: Math.PI }); X.toast?.(MAPN[k] || k, 'place'); };
const LANDS = {
  'The Vale': ['halwick', 'hollin', 'graveyard', 'mill', 'tower', 'raid', 'ossuary', 'folly', 'dock', 'stones', 'shrine', 'varr', 'grael', 'sallow', 'wolfden', 'mines', 'hollowoak', 'bristle', 'islet', 'beastgraves'],
  'The Salt Coast': ['northgate', 'salt', 'gullsend', 'bramble', 'cragwick', 'lighthouse', 'fortkell', 'fortgrim', 'blackwater', 'shellhome', 'sealrock', 'gullisle', 'shoals', 'mourne'],
  'The Red Reach': ['lifthead', 'dustwell', 'ironwater', 'deepcut', 'redmesa', 'hollow', 'crater'],
  'The Thornwild': ['landing', 'stockade', 'itzala', 'moontemple', 'apes', 'sunshrine', 'throne'],
  'The Cinderlands': ['ashcircle', 'cragholm', 'lastember', 'deepforge', 'hydrashore', 'titanseat'],
};
const DUNGEONS = [['catacombs', 'Choir Catacombs'], ['mines', 'Mines under the Waste'], ['ossuary', 'The Ossuary'], ['oak', 'The Hollow Oak'], ['cellars', "Smugglers' Cellars"], ['millrace', 'The Mill Race'], ['lighthouse', 'Gullwatch Light'], ['kell', 'Fort Kell undercroft'], ['grim', 'Fort Grimhold cellars'], ['warshaft', 'The War Shaft'], ['undercity', 'The Undercity'], ['deepcut', 'Deepcut, below'], ['steps', 'The Drowned Steps'], ['thronedeep', 'Inside the Sunken Throne'], ['emberdeep', "The Ember Lord's Deep"], ['titanheart', 'The Heart of the Mountain']];
// story jumps: set everything before a point as done, so the next step is ready to play
const JUMPS = {
  'Salt Coast: at the North Gate (Act 1)': () => { S.lvl = Math.max(S.lvl, 5); q('salt1', 10); goSpot('halwick'); },
  'Salt Coast: Act 2 (allies)': () => { S.lvl = Math.max(S.lvl, 8); for (const k of ['salt1', 'salt2', 'salt3', 'salt4', 'salt5']) q(k, 100); q('salt6', 10); F('northOpen', 'lightLit'); S.world.adm = S.world.adm || { path: 'serve', rep: 0 }; goSpot('salt'); },
  'Salt Coast: the siege': () => { S.lvl = Math.max(S.lvl, 10); for (let i = 1; i <= 10; i++) q('salt' + i, 100); q('salt11', 10); F('northOpen', 'lightLit', 'allyPirates', 'allyMerfolk', 'warship', 'allyCompany', 'prenticeOurs'); S.world.shipName = S.world.shipName || 'The Lantern'; S.world.adm = { path: 'defy', rep: 0 }; S.world.siegeDay = Math.floor(S.clock / 1440); goSpot('salt'); },
  'Salt Coast: Act 3 (the Admiral\'s choice)': () => { S.lvl = Math.max(S.lvl, 12); for (let i = 1; i <= 11; i++) q('salt' + i, 100); F('northOpen', 'lightLit', 'allyPirates', 'allyMerfolk', 'warship', 'allyCompany', 'prenticeOurs'); S.world.shipName = S.world.shipName || 'The Lantern'; S.world.adm = { path: 'defy', rep: 0 }; if (!R.itemCount('k_mourne')) R.addItem('k_mourne', 1); X.saltAct3?.(); goSpot('salt'); },
  'Red Reach: at the Folly hatch': () => { S.lvl = Math.max(S.lvl, 5); q('folly', 100); S.world.flags.shaftOk = 1; goSpot('follyhatch', 0); },
  'Red Reach: top of the lift': () => { S.lvl = Math.max(S.lvl, 7); for (const k of ['west1', 'west2', 'west3']) q(k, 100); q('west4', 10); F('ellMet', 'ellRest', 'liftWorks'); goSpot('lifthead'); },
  'Red Reach: Act 2 (the three sides)': () => { S.lvl = Math.max(S.lvl, 9); for (const k of ['west1', 'west2', 'west3', 'west4']) q(k, 100); F('ellMet', 'ellRest', 'liftWorks', 'rubyMet', 'westSeen'); goSpot('ironwater'); },
  'Red Reach: the night Deepcut opens': () => { S.lvl = Math.max(S.lvl, 12); for (let i = 1; i <= 7; i++) q('west' + i, 100); q('west8', 20); F('ellMet', 'ellRest', 'liftWorks', 'rubyMet', 'westSeen'); S.world.westSide = S.world.westSide || 'combine'; S.world.flags.blastNight = Math.floor(S.clock / 1440); Gm.passTime?.(Math.max(0, 21 - Math.floor((S.clock % 1440) / 60)), true); goSpot('ironwater'); },
  'Thornwild: arrive (sworn)': () => { S.lvl = Math.max(S.lvl, 7); q('south1', 100); q('south2', 100); q('south3', 10); F('southSworn'); goSpot('landing'); },
  'Thornwild: Act 2 (the god\'s name)': () => { S.lvl = Math.max(S.lvl, 10); for (const k of ['south1', 'south2', 'south3', 'south4', 'south5']) q(k, 100); q('south6', 10); F('southSworn', 'metIxmel', 'metTahla'); (S.world.south = S.world.south || {}).seed = 'moon'; goSpot('sunshrine'); },
  'Thornwild: the Sunken Throne': () => { S.lvl = Math.max(S.lvl, 13); for (let i = 1; i <= 8; i++) q('south' + i, 100); q('south9', 10); F('southSworn', 'metIxmel', 'metTahla', 'godName'); (S.world.south = S.world.south || {}).seed = 'moon'; goSpot('throne'); },
  'Cinderlands: arrive (stranded)': () => { S.lvl = Math.max(S.lvl, 7); q('east1', 100); q('east2', 10); F('harronFight'); goSpot('ashcircle'); },
  'Cinderlands: pick a side': () => { S.lvl = Math.max(S.lvl, 12); for (let i = 1; i <= 8; i++) q('east' + i, 100); q('east9', 10); F('harronFight', 'circleLit', 'vossTrust', 'harronBack'); goSpot('cragholm'); },
  'Red Reach: Act 3 (Deepcut)': () => { S.lvl = Math.max(S.lvl, 14); for (let i = 1; i <= 9; i++) q('west' + i, 100); q('west10', 10); F('ellMet', 'ellRest', 'liftWorks', 'rubyMet', 'westSeen'); S.world.westSide = S.world.westSide || 'combine'; goSpot('deepcut'); },
};
function hp() { const p = G.player; p.hp = R.maxHp(); p.mp = R.maxMp(); p.st = R.maxSt(); }
function levelTo(n) { while ((S.lvl || 1) < n) { S.lvl = (S.lvl || 1) + 1; S.base.hp += 10; S.base.mp += 5; S.base.st += 5; } hp(); X.toast?.(`Level ${S.lvl}`, 'skill'); }
const named = () => Object.keys(ITEMS).filter(k => ITEMS[k].unique);
function body() {
  const c = CH(), on = v => v ? 'on' : 'off', row = (a, ic, n, small = '', id = '') => `<div class="row" data-a="${a}" data-id="${id}"><span class="n">${n}${small ? `<small>${small}</small>` : ''}</span></div>`;
  let h = `<p class="dim">For testing. A journey that uses this is marked as such.</p>`;
  h += `<h3>Switches</h3>` + row('t', '', `God mode: ${on(c.god)}`, 'Nothing hurts you; health, mana and stamina stay full.', 'god') + row('t', '', `One-hit kills: ${on(c.oneHit)}`, 'Anything you hit goes down.', 'oneHit') + row('t', '', `Triple speed: ${on(c.fast)}`, 'Run three times as fast.', 'fast') + row('t', '', `Unseen: ${on(c.ghost)}`, 'Nothing notices you unless you hit it.', 'ghost');
  h += `<h3>You</h3><div class="chips">${[5, 8, 10, 13, 16, 20].map(n => `<button data-a="lvl" data-id="${n}">Level ${n}</button>`).join('')}<button data-a="gold">+1000 coin</button><button data-a="heal">Heal</button><button data-a="kit">Potions and arrows</button><button data-a="named">All named items</button><button data-a="skills">All skills +20</button></div>`;
  h += `<h3>Time</h3><div class="chips">${[[6, 'Dawn'], [12, 'Noon'], [19, 'Dusk'], [23, 'Midnight']].map(([t, n]) => `<button data-a="time" data-id="${t}">${n}</button>`).join('')}<button data-a="day">Next day</button><button data-a="clear">Kill hostiles near me</button><button data-a="reveal">Reveal map</button></div>`;
  h += `<h3>Jump the story</h3>` + Object.keys(JUMPS).map((k, i) => row('jump', '', k, '', i)).join('');
  for (const [land, ks] of Object.entries(LANDS)) h += `<h3>Go to: ${land}</h3><div class="chips">${ks.map(k => `<button data-a="go" data-id="${k}">${MAPN[k] || k}</button>`).join('')}</div>`;
  h += `<h3>Go into</h3><div class="chips">${DUNGEONS.map(([k, n]) => `<button data-a="dun" data-id="${k}">${n}</button>`).join('')}</div>`;
  return h;
}
X.cheatMenu = () => {
  close(); const k = card({ title: 'Testing', cls: 'wide', body: body() }); const re = () => { close(); X.cheatMenu(); };
  bind(k, {
    t: d => { const c = CH(); c[d.id] = !c[d.id]; c.used = 1; re(); },
    lvl: d => { CH().used = 1; levelTo(+d.id); re(); }, gold: () => { CH().used = 1; S.gold += 1000; X.sfx?.('coin'); re(); }, heal: () => { hp(); re(); },
    kit: () => { CH().used = 1; R.addItem('p_heal2', 10); R.addItem('p_mana', 6); R.addItem('arrow_iron', 60); re(); },
    named: () => { CH().used = 1; for (const id of named()) if (!R.itemCount(id)) R.addItem(id, 1); X.toast?.(`${named().length} named items.`, 'loot'); re(); },
    skills: () => { CH().used = 1; for (const s in S.sk) S.sk[s] = Math.min(100, (S.sk[s] || 5) + 20); X.toast?.('Every skill +20.', 'skill'); re(); },
    time: d => { const day = Math.floor(S.clock / 1440); S.clock = day * 1440 + (+d.id) * 60; close(); Gm.passTime?.(0, true); },
    day: () => { close(); Gm.passTime?.(24, true); },
    clear: () => { let n = 0; for (const e of G.ents.slice()) if (e !== G.player && !e.dead && e.t === 'mob' && (e.hostilePC || e.ai?.tgt === G.player || e.def?.ai !== 'farm') && Math.hypot(e.x - G.player.x, e.z - G.player.z) < 40 && e.team !== 'summon') { Gm.removeEnt(e); n++; } X.toast?.(`${n} gone.`); re(); },
    reveal: () => { CH().used = 1; for (const ks of Object.values(LANDS)) for (const kk of ks) S.world.found[kk] = 1; X.toast?.('Every place is on your map.'); re(); },
    jump: d => { CH().used = 1; close(); const f = Object.values(JUMPS)[+d.id]; f(); hp(); X.toast?.('Story moved on. Check your journal.', 'quest'); },
    go: d => { close(); goSpot(d.id); }, dun: d => { close(); const s = G.cells.vale?.spots.halwick || { x: 0, z: 0 }; Gm.enterCell(d.id, { back: { x: G.player.x, z: G.player.z, yaw: 0 } }); },
  });
  open(k, { name: 'cheats' });
};
// the switches, every frame
{ const t0 = X.questTick; X.questTick = dt => { t0?.(dt); const c = S.cheat; if (!c || !G.player) return; if (c.god) hp(); }; }
