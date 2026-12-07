// Screens and the HUD: title, character creator, the guild (menus), level-up offers, the return and the fee.
import { PARTNERS, partnerShare, PERKS, PERK_SLOT_COST, SPELLS, COMBOS, UPGRADES, RUNES, SLOTS, SLOT_NAME, SLOT_ICON, RARITY, UNIQUES, SETS, FAMILIARS, REGIONS, REGION_ORDER, travelCost, FEES, FACTOR, CONTRACTS, CONTRACT_CUT, POTIONS, POTION_SLOTS, RESEARCH, FOES, STREAK, streakTier, contractSlots, CONTRACT_PAY, PRIZES } from './data.js';
import { S, save, wipe, newMeta, newChar, toast, stats, itemValue, affText, carried, payFee, fillContracts, takeLoan, bankSize, SHELVE_COST, spellKnown, upKnown, xpNeed, refreshMerchant, buyPotion, potionCount, research, runeFound, acceptContract, dropContract, prizeText, placeOpen, PLACE_NEED, newDoors } from './state.js';
import { G, startRun, resumeRun, startOffers, takeStart, levelOffers, takeOffer, offerText, roman, defend, descend, startRecall, build, newBuild, selectAttack, manaCost, pressOn, usePotion } from './game.js';
import * as RD from './render.js';
import { setVolume, sfx } from './audio.js';

const $ = id => document.getElementById(id);
export const ic = (n, cls = '') => `<i class="ic ${cls}" style="--i:url(../artkit/icons/${n}.svg)"></i>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ui = $('ui'), modal = $('modal');
export const view = { screen: 'title', tab: 'go', look: null, sel: null };
const setUI = h => { ui.innerHTML = h; document.body.classList.toggle('menu', view.screen !== 'run'); };
const openModal = h => { modal.innerHTML = h; modal.classList.remove('hide'); };
export const closeModal = () => { modal.classList.add('hide'); modal.innerHTML = ''; };
const on = (sel, ev, f, root = document) => root.querySelectorAll(sel).forEach(el => el.addEventListener(ev, f));

// ---- title
export function showTitle() {
  view.screen = 'title'; $('hud').classList.add('hide'); document.body.classList.remove('inroom'); RD.menu(true);
  const has = S.meta && S.char;
  setUI(`<div id="title" class="screen"><h1>Luckluster</h1><p>The Luckluster Clan will bring you back from the dead. They will also send you the bill.</p>
    <div class="row">${has ? `<button class="pri" id="tCont">${S.run ? 'Continue expedition' : 'Continue'}</button>` : ''}<button id="tNew" class="${has ? '' : 'pri'}">${has ? 'New wizard' : 'Join the guild'}</button></div>
    <p class="dim" style="font-size:12px;margin-top:6px">Build 5.2 · <a href="../" style="color:var(--dim)">Rod's Games</a></p></div>`);
  $('tNew').onclick = () => { if (has && !confirm('Start over with a new wizard? The guild forgets everything: knowledge, bank and records.')) return; wipe(); S.meta = newMeta(); fillContracts(); showCreator(false); };
  if (has) $('tCont').onclick = () => { if (S.run) beginRunView(true); else showGuild(); };
}

// ---- character creator
const L = () => view.look;
export function showCreator(edit) {
  if (edit === true) { view.edit = 1; view.look = { staff: 0, hood: 1, ...S.char.look, v2: 1 }; view.name = S.char.name; } else if (edit === false) { view.edit = 0; view.look = null; view.name = ''; }
  view.screen = 'create'; view.look = view.look || { v2: 1, race: 'human', face: 0, hair: 1, hairStyle: 0, skin: 1, robe: 0, hood: 1, staff: 0 };
  if (!$('cName')) { RD.town(true, Object.fromEntries(RD.PLACES.map(P => [P.k, P.k !== 'rewind'])) ); RD.townCreate(true); } RD.setHero(L());
  const keepTop = $('gBody') ? $('gBody').scrollTop : 0;
  const sw = (k, list, cls = 'sw') => list.map((c, i) => `<button class="${cls} ${L()[k] === i ? 'on' : ''}" data-k="${k}" data-v="${i}" style="background:${Array.isArray(c) ? `linear-gradient(90deg,${c[0]} 60%,${c[2]} 60%)` : c}"></button>`).join('');
  const b = (k, labels) => labels.map(([t, i]) => `<button class="${(L()[k] || 0) === i ? 'on' : ''}" data-k="${k}" data-v="${i}">${t}</button>`).join('');
  document.body.classList.add('inroom');
  setUI(`<div id="town"><div class="panel plate" id="tPanel"><div class="hd"><h2>${view.edit ? 'A new face' : 'A new wizard'}</h2><div class="factor">${view.edit ? '"The rewind can bring you back a little different. The records will be amended. There is a fee for amending."' : '"Name and face, for the records. We bill the dead by name."'}</div></div><div class="bd" id="gBody">
    <div class="lab" style="margin-top:0">Name</div><input id="cName" maxlength="18" placeholder="Name" value="${esc(view.name || '')}">
    <div class="lab">People</div><div class="opts">${RD.LOOK.races.map(r => `<button class="${L().race === r ? 'on' : ''}" data-race="${r}">${RD.LOOK.raceName[r]}</button>`).join('')}</div>
    <div class="lab">Hood</div><div class="opts">${b('hood', [['Up', 1], ['Thrown back', 0]])}</div>
    <div class="lab">Face</div><div class="opts">${b('face', [['Plain', 0], ['Bearded', 2], ['Scarred', 3], ['Old beard', 4], ['Sly', 5]])}</div>
    <div class="lab">Hair</div><div class="opts">${b('hairStyle', [['Short', 0], ['Long', 1], ['Bun', 2], ['None', 3]])}</div><div class="opts" style="margin-top:6px">${sw('hair', RD.LOOK.hair)}</div>
    <div class="lab">Skin</div><div class="opts">${sw('skin', RD.LOOK.skins[L().race])}</div>
    <div class="lab">Robe</div><div class="opts">${sw('robe', RD.LOOK.robes, 'sw2')}</div>
    <div class="lab">Staff</div><div class="opts">${b('staff', [['Caged light', 0], ['Crescent', 1], ['Lantern', 2], ['Skull', 3]])}</div>
    </div><div class="ft"><button id="cBack">Back</button><button class="pri" id="cGo">${view.edit ? 'Amend the records' : 'Sign the ledger'}</button></div></div></div>`);
  $('gBody').scrollTop = keepTop;
  $('cName').oninput = e => view.name = e.target.value;
  on('[data-k]', 'click', e => { const t = e.currentTarget; L()[t.dataset.k] = +t.dataset.v; if (/face|hair/.test(t.dataset.k) && L().hood) L().hood = 0; showCreator(); }, ui);
  on('[data-race]', 'click', e => { L().race = e.currentTarget.dataset.race; L().skin = 0; showCreator(); }, ui);
  $('cBack').onclick = () => { if (view.edit) { view.edit = 0; view.look = null; RD.townCreate(false); RD.setHero(S.char.look); showGuild('rewind'); } else showTitle(); };
  $('cGo').onclick = () => { if (view.edit) { view.edit = 0; S.char.look = { ...L() }; S.char.name = (view.name || '').trim() || S.char.name; view.look = null; save(); RD.townCreate(false); showGuild('rewind'); return; } const n = (view.name || '').trim() || 'Nameless'; S.meta = S.meta || newMeta(); S.char = newChar(n, { ...L() }); fillContracts(); newDoors(); save(); RD.townCreate(false); toast('Welcome to the Luckluster Clan. Your first expedition is on the house. The second one is not.'); showGuild('rewind'); };
}

// ---- the guild
// ---- the guild: a street of buildings (render.js draws it). Tap a building, or a name in the bar, to go in.
const PLACE_OF = { go: 'gate', gear: 'vault', jobs: 'board', rec: 'records', svc: null, town: null };
const placeLocked = P => !placeOpen(P.k);
export function showGuild(tab, keep = true) {
  const c = S.char, first = view.screen !== 'guild' || !$('town');
  if (tab !== undefined && tab !== null) { const p = tab in PLACE_OF ? PLACE_OF[tab] : tab; if (p !== view.place) { view.place = p; keep = false; } }
  if (view.place) { const P = RD.PLACES.find(q => q.k === view.place); if (!P || placeLocked(P)) view.place = null; }
  view.screen = 'guild'; $('hud').classList.add('hide');
  if (first) { RD.town(true, lockedMap()); RD.setHero(c.look); RD.townGo(view.place || 'rewind', true); setUI(townHTML()); bindTown(); }
  else RD.town(true, lockedMap());
  RD.townGo(view.place); renderTop(); renderPlace(keep);
  RD.townMood(S.meta.ending); if (S.meta.endPending && !S.meta.ending) endingScene();
  const nd = newDoors(); if (nd.length) { nd.forEach(t => toast(t, 'know')); save(); RD.town(true, lockedMap()); renderTop(); }
}
const lockedMap = () => Object.fromEntries(RD.PLACES.filter(placeLocked).map(P => [P.k, 1]));
function townHTML() {
  return `<div id="town"><div id="tTop" class="plate"></div><div id="tLabels">${RD.PLACES.map(P => `<button class="tLab" data-place="${P.k}">${P.name.replace('The ', '')}</button>`).join('')}</div>
    <div id="tBark" class="hide"></div><div id="tBar">${RD.PLACES.map(P => `<button data-place="${P.k}">${P.name.replace('The ', '').replace(' & Map Room', '')}</button>`).join('')}</div>
    <div class="panel plate hide" id="tPanel"><div class="hd"><button id="tClose" class="tClose">‹ Street</button><h2 id="tName"></h2><div class="factor" id="tSay"></div></div><div class="bd" id="gBody"></div><div class="ft" id="gFoot"></div></div></div>`; }
function renderTop() { const m = S.meta, c = S.char, say = FACTOR[(m.returns + m.deaths) % FACTOR.length];
  $('tTop').innerHTML = `<div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${esc(c.name)}</b> <span class="dim">level ${c.level} · guild ${m.glvl}</span><div class="factor tq">"${say}"</div></div>
    <span class="gold">${ic('coins')} ${m.gold}</span>${m.debt ? `<span class="bad" style="margin-left:8px">owes ${m.debt}</span>` : ''}<button id="gSet" class="gearB" title="Settings">${ic('cog')}</button></div>`;
  $('gSet').onclick = settingsModal;
  ui.querySelectorAll('#tBar [data-place]').forEach(b => { const P = RD.PLACES.find(q => q.k === b.dataset.place); b.classList.toggle('on', P.k === view.place); b.classList.toggle('locked', !!placeLocked(P)); });
}
function goPlace(k) { const P = RD.PLACES.find(q => q.k === k); if (placeLocked(P)) { RD.townGo(k); toast(PLACE_NEED[P.k].no); return; } sfx('ui'); showGuild(k, false); }
function renderPlace(keep) {
  const pan = $('tPanel'), bodyEl = $('gBody'), top = keep && bodyEl ? bodyEl.scrollTop : 0; document.body.classList.toggle('inroom', !!view.place);
  if (!view.place) { pan.classList.add('hide'); return; }
  const P = RD.PLACES.find(q => q.k === view.place); pan.classList.remove('hide'); $('tName').textContent = P.name; $('tSay').textContent = P.say;
  ({ rewind: tabRewind, board: tabJobs, records: tabRec, vault: tabGear, gate: tabGo, apoth: () => room('apoth'), count: () => room('count'), archive: () => room('archive'), merchant: () => room('merchant'), hire: tabHire })[P.k]();
  $('gBody').scrollTop = top;
}
let townBound = false;
function bindTown() {
  on('[data-place]', 'click', e => goPlace(e.currentTarget.dataset.place), ui);
  $('tClose').onclick = () => { view.place = null; RD.townGo(null); renderTop(); renderPlace(false); };
  if (townBound) return; townBound = true;
  const cv = $('c'); let down = null;
  cv.addEventListener('pointerdown', e => { if (view.screen !== 'guild') return; down = { x: e.clientX, y: e.clientY, cx: e.clientX, moved: 0 }; });
  addEventListener('pointermove', e => { if (!down || view.screen !== 'guild') return; const dx = e.clientX - down.cx; down.cx = e.clientX; if (Math.abs(e.clientX - down.x) > 8) down.moved = 1;
    if (down.moved && !view.place) RD.townScroll(-dx * (innerHeight > innerWidth ? .05 : .035)); });
  addEventListener('pointerup', e => { if (!down || view.screen !== 'guild') { down = null; return; } const d = down; down = null; if (d.moved) return; const P = RD.townPick(e.clientX, e.clientY); if (P) goPlace(P.k); });
  cv.addEventListener('wheel', e => { if (view.screen === 'guild' && !view.place) RD.townScroll((e.deltaX || e.deltaY) * .02); }, { passive: true });
}
// The ending (Rod, 2026-12-07): the Founder can die once his mark is broken; the player chooses what becomes of the guild; play goes on; the street changes.
const ENDINGS = {
  guild: { pick: 'Walk away. Let them find another Founder.', after: 'By the end of the month there is a new name on the door, and the fees have gone up to pay for the vacancy. Nobody thanks you. Your account remains open.' },
  chair: { pick: 'Take the chair.', after: 'The ledgers are heavier than they look. The clerks call you Founder before you have sat down. You tell yourself the fees will be fairer now. The first thing they bring you is a list of who owes.' },
  broken: { pick: 'Break the great mark. End the debts.', after: 'The great mark under the guild goes dark, and every debt it held goes with it. The rewind itself is older than the guild and does not care who collects. The clerks keep the chamber running. They do not know how to do anything else.' },
};
const END_BARKS = {
  guild: ['"New Founder, same fees. Higher, if anything."', '"They say somebody killed the old one. They do not say it loudly."', '"Nothing changed. That is the Luckluster way."'],
  chair: ['"Morning, Founder."', '"Is it true the Founder still goes out on expeditions? Mad."', '"The new one reads the ledgers personally. Hide yours."', '"Founder. Your share is waiting upstairs."'],
  broken: ['"No debts. I keep reaching for my ledger and there is nothing in it."', '"The mark is dark. The chamber still works. Nobody will say why."', '"I owed them forty years. Now I just owe rent."', '"They still charge. Habit, mostly."'],
};
function endingScene() { const m = S.meta;
  openModal(`<div class="box plate"><div class="hd"><h2>Beneath the guild</h2></div><div class="bd"><p>The Founder is dead, and this time the mark did not bring him back. You broke it yourself.</p><p>The chair at the bottom of the guild is empty. Upstairs they are already asking who will sign for it.</p><p class="dim">What do you do with the Luckluster Clan?</p></div><div class="ft" style="flex-direction:column;gap:8px">${Object.entries(ENDINGS).map(([k, e]) => `<button class="pri" data-end="${k}" style="width:100%">${e.pick}</button>`).join('')}</div></div>`);
  on('[data-end]', 'click', e => { const k = e.currentTarget.dataset.end; m.ending = k; m.endPending = 0; save(); RD.townMood(k);
    openModal(`<div class="box plate"><div class="hd"><h2>${k === 'chair' ? 'Founder' : k === 'broken' ? 'The mark goes dark' : 'Account open'}</h2></div><div class="bd"><p>${ENDINGS[k].after}</p><p class="dim">The regions are still out there, and so is the horde.</p></div><div class="ft"><button class="pri" id="eDone">Back to the street</button></div></div>`); $('eDone').onclick = closeModal; }, modal); }
// what the street says when it thinks you are not listening
const BARKS = {
  rewind: ['"Mind the circle. It is still warm from the last one."', '"You were only dead a moment. We charge by the moment."', '"Hold still next time. It rewinds cleaner."'],
  hire: ['"All of them owe. That is what makes them reliable."', '"Pick one. They do not get a say."', '"Bring it back breathing or bring it back rewound. The price differs."'],
  gate: ['"Out is free. Back is where we make our money."', '"Road\'s open. It usually is, in that direction."', '"Try to die somewhere we can reach."'],
  vault: ['...', '*the keeper counts something you cannot see*'], records: ['"Every death has a page. Some of you have chapters."', '"Quiet, please. The dead are being filed."'],
  board: ['"Fresh work on the board. The pay is fair. Fair to us."', '"Sign anywhere. It all binds the same."', '"The last wizard on that contract left his boots. Good boots."'],
  apoth: ['"Red for the body, blue for the mind. Gold for me."', '"No refunds for the dead. You come back, the potion does not."'],
  count: ['"Interest is just patience, with teeth."', '"We never lose a debtor. That is rather the point of the rewind."', '"Your account is open. It is always open."'],
  archive: ['"A rune you do not want is a rune someone will pay to forget."', '"Shh. Some of these are still listening."'], merchant: ['"Barely used. The last owner barely lasted."', '"Everything here came back from somewhere. Unlike its owner."'],
  tf0: ['"Third death this week. I am beginning to think it is me."', '"Seventy-five in a hundred to walk home alive. Daylight robbery."'], tf1: ['"Brannoch again. I can still smell the smoke."', '"If the stag comes for you, do not run in a straight line."'],
  tf2: ['"I owe them more than I am worth. They find that funny."', '"Glass in the boots. Glass in everything."'], tf3: ['"Mind your backs. Dead man\'s gear coming through."', '"Vault\'s full again. It is always full again."'],
  tf4: ['"Lamps lit. Guild likes to see who is leaving."'], tf5: ['*bones click as it passes*'], tf6: ['"They rewound my brother nine times. He stopped thanking them at four."', '"Fee day. Hide your rings."'], tf7: ['"Ash on the step again. That will be the new one."', '"They track it in from everywhere they die."'],
};
export function tickTown() { if (view.screen !== 'guild' || !$('tLabels')) return; const hideAll = !!view.place;
  const bk = $('tBark'), now = performance.now(); if (bk) { if (hideAll) { bk.classList.add('hide'); view.bark = null; }
    else { if (!view.bark && now > (view.barkAt || now + 1500 * !view.barkAt)) { const sp = RD.townSpeakers().filter(q => BARKS[q.id] && q.id !== view.lastBark); if (sp.length) { const q = sp[(Math.random() * sp.length) | 0], EB = END_BARKS[S.meta.ending], L = EB && Math.random() < .5 ? EB : BARKS[q.id]; view.bark = { id: q.id, until: now + 4200 }; view.lastBark = q.id; bk.textContent = L[(Math.random() * L.length) | 0]; } view.barkAt = now + 6500 + Math.random() * 3500; }
      if (!view.barkAt) view.barkAt = now + 1500;
      if (view.bark) { const q = RD.townSpeakers().find(q => q.id === view.bark.id), p = q && now < view.bark.until ? RD.townPoint(q.x, q.y, q.z) : null; if (!p) { view.bark = null; bk.classList.add('hide'); } else { bk.classList.remove('hide'); bk.style.transform = `translate(${Math.max(110, Math.min(innerWidth - 110, p[0]))}px,${p[1]}px) translate(-50%,-100%)`; } } } }
  ui.querySelectorAll('.tLab').forEach(el => { const P = RD.PLACES.find(q => q.k === el.dataset.place), p = hideAll ? null : RD.townLabel(P);
    if (!p || p[0] < -80 || p[0] > innerWidth + 80) { el.style.display = 'none'; return; } el.style.display = ''; el.classList.toggle('locked', !!placeLocked(P)); el.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; }); }
function tabRewind() { const c = S.char, m = S.meta, b = c.build, st = stats();
  $('gBody').innerHTML = `<div class="card"><div class="lab" style="margin-top:0">${esc(c.name)}, level ${c.level}</div><div class="dim">${b ? 'Carries a developed build: ' + buildLine(b) : 'Freshly rewound. The guild will set its mark and you will choose your runes when you depart.'}</div>
    <div style="margin-top:6px">Health ${st.hp} · Mana ${st.mana} · ${st.aslots} attack and ${st.dslots} defensive slots</div></div>
    <div class="card"><div class="dim">The guild has pulled you back ${m.deaths} time${m.deaths === 1 ? '' : 's'}. ${m.deaths ? 'Every one of them is on the bill.' : 'It is looking forward to the first.'}</div>
    <div class="dim" style="margin-top:4px">Fees on everything you carry home: ${FEES.death * 100}% if you die, ${FEES.recall * 100}% if you recall, ${FEES.finish * 100}% if you finish a region.</div></div>
    <div class="card"><div class="dim">Your standing: <b>${streakTier(m.streak || 0).name}</b>${m.streak ? `, ${m.streak} clean contracts` : ''}. Best: ${m.bestStreak || 0}.</div></div>`;
  $('gFoot').innerHTML = `<button id="gMenu">Title</button><button id="gLook">Change your look</button><button class="pri" id="gToGate">To the gate</button>`; $('gMenu').onclick = showTitle; $('gLook').onclick = () => showCreator(true); $('gToGate').onclick = () => goPlace('gate'); }
function tabGo() {
  const m = S.meta, c = S.char, b = c.build; view.tiers = view.tiers || {}; view.horde = view.horde || {}; const partner = placeOpen('hire') && PARTNERS[m.partner] ? m.partner : null; view.reg = view.reg || 'duhrmarrow';
  const open = k => k === 'duhrmarrow' || (m.cleared[REGIONS[k].prev] || 0) >= 1;
  let h = '';
  for (const k of REGION_ORDER) { const R = REGIONS[k];
    if (!open(k)) { h += `<div class="card dim"><div class="region">${ic('scroll-unfurled')}<div><h3>${R.name}</h3>Beyond ${REGIONS[R.prev].name}. Beat its boss to open the road.</div></div></div>`; continue; }
    const best = m.cleared[k] || 0, tier = Math.min(view.tiers[k] || 1, best + 1), tiers = []; for (let t = 1; t <= best + 1; t++) tiers.push(t); view.tiers[k] = tier;
    const cost = travelCost(k, tier), sel = view.reg === k;
    h += `<div class="card" style="${sel ? 'border-color:var(--acc)' : ''}" data-reg="${k}"><div class="region">${ic({ brannoch: 'fire-wave', glasmuir: 'crystal-ball', vhalkenn: 'mountaintop', teskaroth: 'scroll-unfurled', aurmouth: 'coins' }[k] || 'tombstone')}<div><h3>${R.name}</h3><div class="dim">${R.blurb} ${R.floors} floors.</div></div></div>
      <div class="lab">Depth</div><div class="opts">${tiers.map(t => `<button class="${sel && tier === t ? 'on' : ''}" data-tier="${k}:${t}">${t === 1 ? 'Shallow' : 'Tier ' + roman(t)}</button>`).join('')}</div>
      ${best >= 1 ? `<div class="lab">Mode</div><div class="opts"><button class="${view.horde[k] ? '' : 'on'}" data-horde="${k}:0">Expedition</button><button class="${view.horde[k] ? 'on' : ''}" data-horde="${k}:1">Horde</button></div>${view.horde[k] ? `<div class="dim" style="margin-top:6px">No floors and no way out. They keep coming until you die or recall. ${m.horde && m.horde[k] ? `Your best: wave ${m.horde[k].wave}, ${m.horde[k].kills} kills, ${Math.floor(m.horde[k].time / 60)}:${String(m.horde[k].time % 60).padStart(2, '0')}.` : 'No one has timed you yet.'}</div>` : ''}` : ''}
      <div style="margin-top:8px">Travel: <b class="gold">${cost ? cost + ' gold' : 'free'}</b></div></div>`; }
  const reg = open(view.reg) ? view.reg : 'duhrmarrow', tier = view.tiers[reg] || 1, cost = travelCost(reg, tier), can = m.gold >= cost;
  if (view.horde[reg] && (m.cleared[reg] || 0) >= 1) { const pk = m.perks = m.perks || { owned: {}, on: [], slots: 2 };
    h += `<div class="card"><h3>Horde perks</h3><div class="dim">Bought once, kept for good. ${pk.on.length} of ${pk.slots} slots in use.</div>` + Object.entries(PERKS).map(([k, p]) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px"><div><b>${p.name}</b><div class="dim">${p.text}</div></div><div class="opts"><button data-perk="${k}" class="${pk.on.includes(k) ? 'on' : ''}" ${!pk.owned[k] && m.gold < p.cost ? 'disabled' : ''}>${pk.owned[k] ? (pk.on.includes(k) ? 'In use' : 'Use') : p.cost + ' gold'}</button></div></div>`).join('') + (pk.slots < 4 ? `<div class="opts" style="margin-top:10px"><button data-perkslot="1" ${m.gold < PERK_SLOT_COST[pk.slots] ? 'disabled' : ''}>Another slot: ${PERK_SLOT_COST[pk.slots]} gold</button></div>` : '') + `</div>`; }
  if (placeOpen('hire')) h += `<div class="card"><h3>Company</h3><div class="dim">${partner ? `${PARTNERS[partner].name} goes with you, for ${Math.round(PARTNERS[partner].share * 100)} in the hundred of what you carry home.` : 'You go alone.'} Company is arranged at the Debtors' Yard.</div></div>`;
  h += `<div class="card"><h3>Your wizard</h3>${b ? `<div class="dim">Carries a developed build into the field: ${buildLine(b)}</div>` : `<div class="dim">Freshly rewound. The guild will apply its mark and you will choose your runes at the start.</div>`}
    ${placeOpen('apoth') ? potionRow() : ''}
    <div class="dim" style="margin-top:6px">Everything you carry home is charged: ${FEES.death * 100}% if you die, ${FEES.recall * 100}% if you recall, ${FEES.finish * 100}% if you finish a region.</div></div>`;
  $('gBody').innerHTML = h;
  $('gFoot').innerHTML = `<button id="gMenu">Title</button><button class="pri" id="gGo" ${can ? '' : 'disabled'}>${view.horde[reg] && (m.cleared[reg] || 0) >= 1 ? 'Face the horde in ' : 'Depart for '}${REGIONS[reg].name}</button>`;
  on('[data-perk]', 'click', e => { const k = e.currentTarget.dataset.perk, pk = m.perks; if (!pk.owned[k]) { if (m.gold < PERKS[k].cost) return; m.gold -= PERKS[k].cost; pk.owned[k] = 1; if (pk.on.length < pk.slots) pk.on.push(k); } else if (pk.on.includes(k)) pk.on = pk.on.filter(x => x !== k); else if (pk.on.length >= pk.slots) { toast('No free slot. Take one out first.'); return; } else pk.on.push(k); save(); renderTop(); tabGo(); }, ui);
  on('[data-perkslot]', 'click', () => { const pk = m.perks, c = PERK_SLOT_COST[pk.slots]; if (m.gold < c) return; m.gold -= c; pk.slots++; save(); renderTop(); tabGo(); }, ui);
  on('[data-horde]', 'click', e => { e.stopPropagation(); const [k, v] = e.currentTarget.dataset.horde.split(':'); view.reg = k; view.horde[k] = +v; tabGo(); }, ui);
  on('[data-tier]', 'click', e => { e.stopPropagation(); const [k, t] = e.currentTarget.dataset.tier.split(':'); view.reg = k; view.tiers[k] = +t; tabGo(); }, ui);
  on('[data-reg]', 'click', e => { view.reg = e.currentTarget.dataset.reg; tabGo(); }, ui);
  bindPotions();
  $('gMenu').onclick = showTitle;
  $('gGo').onclick = () => { if (!can) return; m.gold -= cost; startRun(reg, tier, !!(view.horde[reg] && (m.cleared[reg] || 0) >= 1), partner); beginRunView(false); };
}
function tabHire() { const m = S.meta;
  let h = `<div class="card"><div class="dim">"They owe us. Soon you will owe them. It all comes back here in the end." A hired wizard fights beside you and takes a share of everything you carry home. If they go down, the guild rewinds them and their share goes up by five in the hundred each time.</div></div>`;
  for (const [k, p] of Object.entries(PARTNERS)) { const on = m.partner === k; h += `<div class="card" style="${on ? 'border-color:var(--acc)' : ''}"><h3>${p.name}</h3><div class="dim">${p.blurb}</div><div style="margin-top:6px">Share: <b class="gold">${Math.round(p.share * 100)} in the hundred</b></div><div class="opts" style="margin-top:8px"><button class="${on ? 'on' : ''}" data-hire="${k}">${on ? 'Hired. Tap to send away' : 'Hire'}</button></div></div>`; }
  $('gBody').innerHTML = h; $('gFoot').innerHTML = `<button class="pri" id="gToGate">To the gate</button>`; $('gToGate').onclick = () => goPlace('gate');
  on('[data-hire]', 'click', e => { const k = e.currentTarget.dataset.hire; m.partner = m.partner === k ? null : k; save(); renderPlace(true); }, ui); }
const buildLine = b => [...b.attack, ...b.def].map(id => (SPELLS[id] || COMBOS[id]).name + (SPELLS[id] ? ' ' + roman(b.ranks[id] || 1) : '')).join(', ') || 'nothing yet';
function tabGear() {
  const c = S.char, m = S.meta, st = stats();
  $('gBody').innerHTML = `<div class="lab">Wearing (goes with you, and is charged with everything else)</div><div class="slots">${SLOTS.map(sl => slotHTML(sl, c.equip[sl])).join('')}</div>
    <div class="dim" style="margin:8px 0;font-size:13px">Health ${st.hp} · Mana ${st.mana} · ${st.aslots} attack and ${st.dslots} defensive slots${st.dmg ? ' · +' + st.dmg + '% damage' : ''}</div>
    <div class="lab">Guild bank (${m.bank.length}/${bankSize()}) · safe while you are away</div><div class="items">${m.bank.map(it => itemTile(it)).join('') || '<span class="dim">Empty.</span>'}</div>`;
  $('gFoot').innerHTML = '';
  on('[data-slot]', 'click', e => { const it = c.equip[e.currentTarget.dataset.slot]; if (it) itemModal(it, { where: 'equip', sl: e.currentTarget.dataset.slot }); }, ui);
  on('[data-item]', 'click', e => { const it = m.bank.find(x => x.id === +e.currentTarget.dataset.item); if (it) itemModal(it, { where: 'bank' }); }, ui);
}
const slotHTML = (sl, it) => `<div class="slot ${it ? 'full' : ''}" data-slot="${sl}" style="${it ? 'border-color:' + RARITY[it.rar].col + ';color:' + RARITY[it.rar].col : ''}">${ic(it && it.fam ? 'plain-egg' : SLOT_ICON[sl])}<span>${it ? esc(short(it.name)) : SLOT_NAME[sl]}</span></div>`;
const short = n => n.length > 14 ? n.split(' ').slice(-1)[0] : n;
export const itemTile = (it, sel) => `<div class="item ${sel ? 'sel' : ''}" data-item="${it.id}" style="--rc:${RARITY[it.rar].col}">${ic(it.fam ? 'plain-egg' : SLOT_ICON[it.slot])}<span>${esc(short(it.name))}</span></div>`;
export function itemHTML(it) {
  const u = it.uniq && UNIQUES.find(x => x.id === it.uniq), set = it.set && SETS[it.set];
  return `<div class="tip"><div class="nm" style="color:${RARITY[it.rar].col}">${esc(it.name)}</div><div class="dim">${RARITY[it.rar].name} ${it.fam ? 'familiar · level ' + it.fam.lvl : SLOT_NAME[it.slot]}${it.tier > 1 ? ' · tier ' + roman(it.tier) : ''}</div>
    <ul>${Object.entries(it.aff).map(([k, v]) => `<li>${affText(k, v)}</li>`).join('')}${it.fam ? `<li>${FAMILIARS[it.fam.kind].desc}</li>` : ''}</ul>
    ${u ? `<div style="color:${RARITY[3].col}">${u.fx}</div>` : ''}${set ? `<div style="color:${RARITY[4].col}">${set.name}: 2 pieces ${set.two}; 3 pieces ${set.three}.</div>` : ''}
    <div class="gold" style="margin-top:4px">Worth ${itemValue(it)} gold</div></div>`;
}
function itemModal(it, ctx) {
  const c = S.char, m = S.meta, sl = it.slot === 'ring1' ? (ctx.sl || (!c.equip.ring1 ? 'ring1' : !c.equip.ring2 ? 'ring2' : 'ring1')) : it.slot, cur = c.equip[sl];
  const btn = [];
  if (ctx.where === 'bank') { btn.push(`<button class="pri" id="iEq">Wear</button>`); btn.push(`<button id="iSell">Sell for ${itemValue(it)}</button>`); }
  if (ctx.where === 'equip') btn.push(`<button class="pri" id="iOff" ${m.bank.length >= bankSize() ? 'disabled' : ''}>Take off</button>`);
  openModal(`<div class="box plate"><div class="bd">${itemHTML(it)}${ctx.where === 'bank' && cur ? `<div class="lab">Now wearing</div>${itemHTML(cur)}` : ''}</div><div class="ft"><button id="iX">Close</button>${btn.join('')}</div></div>`);
  $('iX').onclick = closeModal;
  if ($('iEq')) $('iEq').onclick = () => { m.bank.splice(m.bank.indexOf(it), 1); if (cur) m.bank.push(cur); c.equip[sl] = it; save(); closeModal(); showGuild('gear'); };
  if ($('iSell')) $('iSell').onclick = () => { m.bank.splice(m.bank.indexOf(it), 1); m.gold += itemValue(it); save(); closeModal(); showGuild('gear'); };
  if ($('iOff')) $('iOff').onclick = () => { c.equip[ctx.sl] = null; m.bank.push(it); save(); closeModal(); showGuild('gear'); };
}
// ---- contracts: a board of posted work. Accept up to your limit; each pays gold and a prize; a clean streak raises both.
function contractCard(ct, active, T) {
  const C = CONTRACTS.find(x => x.id === ct.id), pay = Math.round(C.gold * CONTRACT_PAY * T.k), P = PRIZES[ct.prize ? ct.prize.k : 'kn'];
  return `<div class="card contract ${active ? 'acc' : ''}"><div class="row" style="align-items:flex-start">${ic('scroll-unfurled')}<div style="flex:1"><b>${C.text}</b>
    <div class="row" style="margin-top:4px;gap:12px"><span class="gold">${ic('coins')} ${pay}</span><span>${ic(P.icon)} ${prizeText(ct.prize, T.rar)}${T.extra ? ' + egg' : ''}</span></div></div>
    ${active ? `<button data-drop="${ct.id}">Drop</button>` : `<button class="pri" data-acc="${ct.id}">Accept</button>`}</div></div>`; }
function tabJobs() {
  const m = S.meta; fillContracts(); const n = m.streak || 0, T = streakTier(n), next = STREAK.find(t => t.n > n), max = contractSlots(m.glvl);
  let h = `<div class="card streak"><div class="row" style="justify-content:space-between"><div><div class="lab" style="margin:0">Standing with the guild</div><h3>${T.name}${n ? ` · ${n} clean` : ''}</h3></div>${ic('crown')}</div>
    <div class="dim">${T.say}${next ? ` ${next.n - n} more without dying: <b>${next.name}</b>.` : ''} One death and it all starts over. Paid on any return, death included, less the guild's ${CONTRACT_CUT * 100}% cut; deeper tiers pay more.</div></div>`;
  h += `<div class="lab">Accepted (${m.contracts.length}/${max})</div>` + (m.contracts.length ? m.contracts.map(ct => contractCard(ct, 1, T)).join('') : '<div class="dim" style="margin-bottom:8px">Nothing accepted. Take work from the board below.</div>');
  h += `<div class="lab">The board</div>` + (m.board || []).map(ct => contractCard(ct, 0, T)).join('');
  $('gBody').innerHTML = h; $('gFoot').innerHTML = '';
  on('[data-acc]', 'click', e => { if (!acceptContract(e.currentTarget.dataset.acc)) return toast(`You can hold ${max} at a time. Drop one first.`); sfx('ui'); showGuild(); }, ui);
  on('[data-drop]', 'click', e => { dropContract(e.currentTarget.dataset.drop); showGuild(); }, ui);
}
function tabRec() {
  const m = S.meta;
  $('gBody').innerHTML = `<div class="dim" style="margin-bottom:8px">The hall of records. The rewind writes down every death. ${m.deaths ? '' : 'No deaths yet.'}</div>` +
    m.records.map(r => `<div class="card"><div class="row">${ic('death-skull')}<div style="flex:1"><b>${esc(r.name)}, level ${r.level}</b><div class="dim">${esc(r.where)}${r.tier > 1 ? ' (tier ' + roman(r.tier) + ')' : ''} · killed by ${esc(r.cause)} · ${new Date(r.at).toLocaleDateString()}</div>
      <div style="font-size:13px;margin-top:3px">${r.spells.map(([id, n]) => (SPELLS[id] || COMBOS[id]).name + (SPELLS[id] ? ' ' + roman(n || 1) : '')).join(', ') || 'no spells'} · ${r.kills} kills</div></div></div></div>`).join('');
  $('gFoot').innerHTML = '';
}
// ---- services: the guild's rooms. A short list; each room opens on its own.
const ROOMS = [
  { k: 'apoth', name: 'The Apothecary', icon: 'health-potion', say: 'Potions for your belt.', open: () => 1 },
  { k: 'count', name: 'The Counting House', icon: 'scales', say: 'Loans at fifty percent. Repayment.', open: () => 1 },
  { k: 'archive', name: 'The Archive', icon: 'open-book', say: 'Shelve offers out of the draw. Research found runes.', open: () => S.meta.glvl >= 2, lv: 2 },
  { k: 'merchant', name: 'The Merchant', icon: 'coins', say: 'New stock after every return.', open: () => S.meta.glvl >= 3, lv: 3 },
];
function tabSvc() {
  const m = S.meta;
  if (view.room) return room(view.room);
  $('gBody').innerHTML = ROOMS.map(R => R.open() ? `<button class="roomB" data-room="${R.k}">${ic(R.icon)}<span><b>${R.name}</b><small>${R.say}${R.k === 'count' && m.debt ? ` You owe ${m.debt}.` : ''}</small></span><b class="go">›</b></button>`
    : `<div class="roomB locked">${ic(R.icon)}<span><b>${R.name}</b><small>Opens at guild level ${R.lv}.</small></span></div>`).join('');
  $('gFoot').innerHTML = '';
  on('[data-room]', 'click', e => { view.room = e.currentTarget.dataset.room; showGuild(null, false); }, ui);
}
function potionRow() { const p = S.char.potions, m = S.meta;
  return `<div class="potrow"><div class="lab" style="margin:0 0 4px">Potion belt · ${potionCount()} of ${POTION_SLOTS} filled (${p.hp || 0} health, ${p.mp || 0} mana)</div><div class="row">${Object.entries(POTIONS).map(([k, P]) => `<button data-pot="${k}" ${potionCount() < POTION_SLOTS && m.gold >= P.price ? '' : 'disabled'}>${ic(P.icon)}<span>Buy ${P.name.toLowerCase()}<br><span class="gold">${P.price} gold</span></span></button>`).join('')}</div></div>`; }
function bindPotions() { on('[data-pot]', 'click', e => { if (buyPotion(e.currentTarget.dataset.pot)) { sfx('ui'); showGuild(); } }, ui); }
function room(k) {
  const m = S.meta; let h = '';
  if (k === 'apoth') h += potionRow() + `<div class="dim" style="margin-top:8px">${POTIONS.hp.desc} ${POTIONS.mp.desc} Carried potions count toward the guild's fee like anything else.</div>`;
  if (k === 'count') h += `<div class="dim">The guild lends at fifty percent. It collects half of what you bring home until you are clear.</div>
    <div class="row" style="margin-top:10px">${m.debt ? `<span class="bad">You owe ${m.debt}.</span>` : '<span class="good">You owe nothing.</span>'}</div>
    <div class="row" style="margin-top:10px"><button id="sLoan">Borrow</button>${m.debt && m.gold ? `<button class="pri" id="sPay">Repay ${Math.min(m.gold, m.debt)}</button>` : ''}</div>`;
  if (k === 'archive') {
    h += `<div class="dim">Shelve an offer and it cannot come up on an expedition. ${SHELVE_COST} gold each; taking one back is free. Tap to shelve or unshelve.</div>`;
    const groups = Object.keys(RUNES).map(r => [RUNES[r].name, RUNES[r].icon, Object.keys(SPELLS).filter(id => SPELLS[id].rune === r && spellKnown(id)).map(id => [id, SPELLS[id].name, SPELLS[id].icon])]).filter(g => g[2].length);
    groups.push(['Upgrades', 'arrow-turn-up', Object.keys(UPGRADES).filter(id => upKnown(id)).map(id => ['u:' + id, UPGRADES[id].name, UPGRADES[id].icon])]);
    for (const [name, icon, list] of groups) if (list.length) h += `<div class="lab">${ic(icon)} ${name}</div><div class="shelf">${list.map(([id, n, i]) => `<button class="shelfB ${m.shelved[id] ? 'off' : ''}" data-shelf="${id}">${ic(i)}<span>${n}</span></button>`).join('')}</div>`;
    const found = Object.keys(RESEARCH).filter(r => runeFound(r));
    if (found.length) h += `<div class="lab">Research · knowledge ${m.kp || 0}</div><div class="row">${found.map(r => m.research[r] ? `<span class="good">${RUNES[r].name}: known</span>` : `<button data-res="${r}" ${m.kp >= RESEARCH[r] ? '' : 'disabled'}>${ic(RUNES[r].icon)} Research ${RUNES[r].name} · ${RESEARCH[r]}</button>`).join('')}</div>`;
  }
  if (k === 'merchant') { if (!m.merchant.length) refreshMerchant(); h += `<div class="dim">Tap to look closer. Prices are what they are.</div><div class="wares">${m.merchant.map(it => `<div class="ware">${itemTile(it)}<span class="gold">${itemValue(it) * 3}</span></div>`).join('')}</div>`; }
  $('gBody').innerHTML = h; $('gFoot').innerHTML = '';
  bindPotions();
  on('[data-res]', 'click', e => { if (research(e.currentTarget.dataset.res)) showGuild(); }, ui);
  if ($('sLoan')) $('sLoan').onclick = () => { const a = takeLoan(); toast('The guild lends you ' + a + ' gold. It has written down a larger number.'); showGuild(); };
  if ($('sPay')) $('sPay').onclick = () => { const p = Math.min(m.gold, m.debt); m.gold -= p; m.debt -= p; save(); showGuild(); };
  on('[data-shelf]', 'click', e => { const id = e.currentTarget.dataset.shelf; if (m.shelved[id]) delete m.shelved[id]; else { if (m.gold < SHELVE_COST) return toast('Not enough gold.'); m.gold -= SHELVE_COST; m.shelved[id] = 1; } save(); showGuild(); }, ui);
  on('[data-item]', 'click', e => { const it = m.merchant.find(x => x.id === +e.currentTarget.dataset.item); if (!it) return; const price = itemValue(it) * 3;
    openModal(`<div class="box plate"><div class="bd">${itemHTML(it)}</div><div class="ft"><button id="iX">Close</button><button class="pri" id="iBuy" ${m.gold >= price && m.bank.length < bankSize() ? '' : 'disabled'}>Buy for ${price}</button></div></div>`);
    $('iX').onclick = closeModal; $('iBuy').onclick = () => { m.gold -= price; m.merchant.splice(m.merchant.indexOf(it), 1); m.bank.push(it); save(); closeModal(); showGuild(); }; }, ui);
}
function settingsModal() { openModal(`<div class="box plate"><div class="hd"><h2>Settings</h2></div><div class="bd">${volumeHTML()}</div><div class="ft"><button class="pri" id="sDone">Done</button></div></div>`); bindVolume(modal); $('sDone').onclick = closeModal; }

// ---- into the field
export function beginRunView(resume) {
  view.screen = 'run'; setUI(''); closeModal(); RD.menu(false); RD.setHero(S.char.look); $('hud').classList.remove('hide');
  if (resume) resumeRun(); buildDefs();
}
export function buildDefs() {
  const b = build(); const d = $('defs'); if (!b) { d.innerHTML = ''; return; }
  const keys = ['Space', 'Shift', 'F', 'G'];
  d.innerHTML = b.def.map((id, i) => `<button class="db" data-def="${i}">${ic((SPELLS[id] || COMBOS[id]).icon)}<b></b><small>${keys[i] || ''}</small></button>`).join('');
  on('[data-def]', 'pointerdown', e => { e.stopPropagation(); defend(+e.currentTarget.dataset.def); }, d);
  $('atk').innerHTML = b.attack.map((id, i) => `<div data-atk="${i}" style="color:${RUNES[(SPELLS[id] || COMBOS[id]).rune].col}">${ic((SPELLS[id] || COMBOS[id]).icon)}<b></b><small>${i + 1}</small></div>`).join('');
  on('[data-atk]', 'pointerdown', e => { e.stopPropagation(); selectAttack(+e.currentTarget.dataset.atk); }, $('atk'));
  const sw = $('swapB'); sw.classList.toggle('hide', b.attack.length < 2); sw.onpointerdown = e => { e.stopPropagation(); selectAttack((G.P ? G.P.sel : 0) + 1); };
  hud.sel = -1;
}
// opening offer: one attack, then one defence
export function startPickModal(step = 'p') {
  G.pause = 1; const offers = startOffers(step);
  openModal(`<div class="box plate"><div class="hd"><h2>${step === 'p' ? 'The rewind mark is set' : 'And a defence'}</h2><div class="dim">${step === 'p' ? 'Choose the rune you will fight with.' : 'Choose what will keep you alive.'}</div></div>
    <div class="bd"><div class="offers">${offers.map(id => offerCard(offerText({ kind: 'spell', id }), id)).join('')}</div></div></div>`);
  on('[data-o]', 'click', e => { takeStart(e.currentTarget.dataset.o); if (step === 'p') startPickModal('d'); else { closeModal(); G.pause = 0; buildDefs(); } }, modal);
}
const offerCard = (t, key, extra = '') => `<button class="offer ${extra}" data-o="${key}" style="--rc:${t.rune ? RUNES[t.rune].col : 'var(--acc)'}">${ic(t.icon)}<div><b>${esc(t.name)}</b><br><small>${esc(t.tag)}</small><p>${esc(t.desc)}</p></div></button>`;
let banMode = false;
export function levelUpModal() {
  if (!S.run || !S.run.picks.length) return; G.pause = 1; const run = S.run; let offers = view.offers || (view.offers = levelOffers());
  if (!offers.length) { run.picks.shift(); view.offers = null; G.pause = 0; closeModal(); return; }
  openModal(`<div class="box plate"><div class="hd"><h2>Level ${S.char.level - run.picks.length + 1}</h2><div class="dim">${banMode ? 'Tap an offer to ban it for the rest of this expedition.' : 'Choose one.'}</div></div>
    <div class="bd"><div class="offers">${offers.map((o, i) => offerCard(offerText(o), i)).join('')}</div></div>
    <div class="ft">${run.rerolls ? `<button id="lRe">${ic('return-arrow')} Reroll (${run.rerolls})</button>` : ''}${run.bans ? `<button id="lBan" class="${banMode ? 'on' : ''}">Ban (${run.bans})</button>` : ''}</div></div>`);
  on('[data-o]', 'click', e => { const o = offers[+e.currentTarget.dataset.o];
    if (banMode) { banMode = false; run.bans--; run.banned.push(o.k); view.offers = levelOffers(); return levelUpModal(); }
    takeOffer(o); view.offers = null; buildDefs(); if (run.picks.length) levelUpModal(); else { closeModal(); G.pause = 0; } }, modal);
  if ($('lRe')) $('lRe').onclick = () => { run.rerolls--; view.offers = levelOffers(); levelUpModal(); };
  if ($('lBan')) $('lBan').onclick = () => { banMode = !banMode; levelUpModal(); };
}
// pause: bag, build, recall, settings
export function pauseModal(tab = 'main') {
  G.pause = 1; const run = S.run, b = build();
  let body = '';
  if (tab === 'main') body = `<div class="row" style="flex-direction:column;align-items:stretch">
      <button id="pRes" class="pri">Resume</button><button id="pBag">Bag (${run.bag.length}/20)</button><button id="pBuild">Build</button>
      <button id="pRec">${ic('return-arrow')} Recall home (the guild keeps 75%)</button>
      <button id="pAim" class="${S.settings.autoAim ? 'on' : ''}">Auto-aim: ${S.settings.autoAim ? 'on' : 'off'}</button>${volumeHTML()}<button id="pQuit">Save and leave to title</button></div>`;
  else if (tab === 'bag') body = `<div class="dim" style="margin-bottom:6px">Found on this expedition. Wear something now, or unforge it: the item is destroyed and half again of its best stat lasts until you return.</div><div class="items">${run.bag.map(it => itemTile(it, view.sel === it.id)).join('') || '<span class="dim">Nothing yet.</span>'}</div>
      ${view.sel && run.bag.find(x => x.id === view.sel) ? '<div style="margin-top:10px">' + itemHTML(run.bag.find(x => x.id === view.sel)) + '</div>' : ''}${Object.keys(run.buffs).length ? `<div class="lab">Unforged</div>${Object.entries(run.buffs).map(([k, v]) => affText(k, Math.round(v))).join(' · ')}` : ''}`;
  else if (tab === 'build') body = `<div class="lab">Attacks</div>${b ? b.attack.map(id => spellLine(id)).join('') : ''}<div class="lab">Defences</div>${b ? b.def.map(id => spellLine(id)).join('') : ''}
      <div class="lab">Upgrades</div><div>${b ? Object.entries(b.ups).map(([k, n]) => UPGRADES[k].name + (n > 1 ? ' ' + roman(n) : '')).join(', ') || '<span class="dim">None yet.</span>' : ''}</div>`;
  const sel = view.sel && run.bag.find(x => x.id === view.sel);
  openModal(`<div class="box plate"><div class="hd"><h2>${tab === 'bag' ? 'Bag' : tab === 'build' ? 'Build' : 'Paused'}</h2><div class="dim">${esc(run.regionName)}, floor ${run.floor} · carrying <span class="gold">${run.purse}</span> gold</div></div><div class="bd">${body}</div>
    ${tab !== 'main' ? `<div class="ft"><button id="pBack">Back</button>${sel ? `<button id="pUnf">Unforge</button><button class="pri" id="pWear">Wear</button>` : ''}</div>` : ''}</div>`);
  const close = () => { closeModal(); G.pause = 0; view.sel = null; };
  if (tab === 'main') { $('pRes').onclick = close; $('pBag').onclick = () => pauseModal('bag'); $('pBuild').onclick = () => pauseModal('build');
    bindVolume(modal); $('pRec').onclick = () => { close(); startRecall(); }; $('pAim').onclick = () => { S.settings.autoAim = !S.settings.autoAim; save(); pauseModal(); };
    $('pQuit').onclick = () => { save(); close(); G.on = false; showTitle(); }; }
  else { $('pBack').onclick = () => { view.sel = null; pauseModal(); };
    on('[data-item]', 'click', e => { view.sel = +e.currentTarget.dataset.item; pauseModal('bag'); }, modal);
    if (sel) { $('pUnf').onclick = () => { const [k, v] = Object.entries(sel.aff).sort((a, b) => b[1] - a[1])[0] || []; if (k) run.buffs[k] = (run.buffs[k] || 0) + v * 1.5; run.bag.splice(run.bag.indexOf(sel), 1); G.st = stats(); view.sel = null; save(); pauseModal('bag'); };
      $('pWear').onclick = () => { const c = S.char, sl = sel.slot === 'ring1' ? (!c.equip.ring1 ? 'ring1' : !c.equip.ring2 ? 'ring2' : 'ring1') : sel.slot, cur = c.equip[sl]; run.bag.splice(run.bag.indexOf(sel), 1); if (cur) run.bag.push(cur); c.equip[sl] = sel; G.st = stats(); view.sel = null; save(); buildDefs(); pauseModal('bag'); }; } }
}
const spellLine = id => { const sp = SPELLS[id] || COMBOS[id], b = build(); return `<div class="row" style="margin:3px 0;color:${RUNES[sp.rune].col}">${ic(sp.icon)}<span style="color:var(--ink)">${sp.name}${SPELLS[id] ? ' ' + roman(b.ranks[id] || 1) : ' (' + COMBOS[id].parts.map(p => SPELLS[p].name + ' ' + roman(b.ranks[p] || 1)).join(' + ') + ')'}</span></div>`; };

// ---- coming home: what happened, and the fee
export function returnModal(sum) {
  $('hud').classList.add('hide'); const sel = new Set();
  const title = { death: 'Dead, and rewound', recall: 'Recalled', finish: (sum.region || 'The region') + ' cleared' }[sum.kind];
  const sub = { death: `Killed by ${esc(sum.cause || 'something in the dark')}. The guild pulls you back. Your spells and levels are gone; your possessions are not, less ${sum.rate * 100}%.`, recall: `You walk back through the guild's door with your build intact. The guild takes ${sum.rate * 100}% for the privilege.`, finish: `${esc(sum.bossName || 'The boss')} is down. The guild takes ${sum.rate * 100}% and calls it a bargain.` }[sum.kind];
  const draw = () => {
    const worn = sum.items.filter(x => x.where === 'equip').reduce((a, x) => a + itemValue(x.it), 0), bagV = sum.wealth - sum.purse - worn;
    const sold = sum.items.filter(x => sel.has(x.it.id)), saleV = sold.reduce((a, x) => a + itemValue(x.it), 0), left = Math.max(0, sum.fee - sum.purse - saleV), m = S.meta;
    openModal(`<div class="box plate"><div class="hd"><h2>${title}</h2><div class="dim">${sub}</div></div><div class="bd">
      <div class="card">Carried home: coin <b class="gold">${sum.purse}</b> · worn gear <b class="gold">${worn}</b> · bag <b class="gold">${bagV}</b> = <b class="gold">${sum.wealth}</b><br>
        The guild's fee, ${Math.round(sum.rate * 100)}% of everything carried: <b class="bad">${sum.fee}</b><br>Your purse covers <b>${Math.min(sum.purse, sum.fee)}</b>${left ? `, leaving <b class="bad">${left}</b>` : '. Paid in full.'}
        ${sum.done.length ? `<br>Contracts pay <b class="gold">${sum.done.reduce((a, d) => a + d.gold - d.cut, 0)}</b> on top, straight to your bank (only the guild's ${CONTRACT_CUT * 100}% cut is taken).` : ''}</div>
      ${sum.fee > sum.purse ? `<div class="lab">Sell to the guild to cover the rest</div>${sum.items.map(x => `<div class="sell ${sel.has(x.it.id) ? 'on' : ''}" data-sell="${x.it.id}">${ic(x.it.fam ? 'plain-egg' : SLOT_ICON[x.it.slot])}<span class="nm" style="color:${RARITY[x.it.rar].col}">${esc(x.it.name)}</span><span class="dim">${x.where === 'equip' ? 'worn' : x.where === 'egg' ? 'egg' : 'bag'}</span><span class="gold">${itemValue(x.it)}</span></div>`).join('') || '<div class="dim">You carry nothing to sell.</div>'}` : ''}
      ${sum.done.length ? `<div class="lab">Contracts</div>${sum.done.map(d => `<div>${ic('scroll-unfurled')} ${esc(d.text)} <span class="gold">+${d.gold - d.cut}</span> <span class="dim">(guild cut ${d.cut})</span>${d.prize ? `<div class="good" style="margin-left:26px">Prize: ${esc(d.prize)}</div>` : ''}</div>`).join('')}` : ''}
      ${sum.streakLost ? `<div class="bad" style="margin-top:6px">Your standing with the guild is gone: ${sum.streakLost} clean contracts, wiped by this death.</div>` : sum.done.length ? `<div class="good" style="margin-top:6px">Standing: ${streakTier(sum.streak).name}, ${sum.streak} clean.</div>` : ''}
      ${sum.waived ? `<div class="good" style="margin-top:6px">A contract prize halved the guild's fee this time.</div>` : ''}
      ${sum.know.length ? `<div class="lab">The guild has learned</div>${sum.know.map(t => `<div class="card" style="border-color:rgba(224,176,64,.5);color:#ffe8b0">${esc(t)}</div>`).join('')}` : ''}
      </div><div class="ft">${left ? `<button id="rBank" ${m.gold >= left ? '' : 'disabled'}>Pay ${left} from the bank</button><button id="rDebt">Put it on your debt</button>` : `<button class="pri" id="rOk">Settle and go in</button>`}</div></div>`);
    on('[data-sell]', 'click', e => { const id = +e.currentTarget.dataset.sell; sel.has(id) ? sel.delete(id) : sel.add(id); draw(); }, modal);
    const fin = fromBank => { const sold2 = sum.items.filter(x => sel.has(x.it.id)); payFee(sum, sold2, fromBank); closeModal(); S.toasts.length = 0; if (sum.collected) toast('The guild collected ' + sum.collected + ' toward your debt.'); showGuild('rewind'); };
    if ($('rOk')) $('rOk').onclick = () => fin(false); if ($('rBank')) $('rBank').onclick = () => fin(true); if ($('rDebt')) $('rDebt').onclick = () => fin(false);
  };
  S.toasts.length = 0; draw();
}

// ---- the HUD, every frame
const hud = {};
// volume sliders (pause menu and the guild's Services tab)
export const volumeHTML = () => `<div class="card" style="margin:0"><div class="row"><span style="width:78px">Effects</span><input type="range" min="0" max="100" value="${Math.round((S.settings.sfx ?? .7) * 100)}" data-vol="sfx" style="flex:1"></div>
  <div class="row" style="margin-top:6px"><span style="width:78px">Music</span><input type="range" min="0" max="100" value="${Math.round((S.settings.music ?? .35) * 100)}" data-vol="music" style="flex:1"></div>
  <div class="row" style="margin-top:6px"><span style="width:78px">Brightness</span><input type="range" min="0" max="100" value="${Math.round((S.settings.bright ?? .45) * 100)}" data-bright style="flex:1"></div>
  <div class="row" style="margin-top:6px"><span style="width:78px">Numbers</span><button data-nums class="${S.settings.nums === false ? '' : 'on'}" style="min-height:32px">${S.settings.nums === false ? 'Off' : 'On'}</button></div></div></div>`;
export function bindVolume(root) {
  root.querySelectorAll('[data-vol]').forEach(el => el.oninput = e => { const k = el.dataset.vol, v = +el.value / 100; S.settings[k] = v; setVolume(k, v); if (k === 'sfx') sfx('ui'); });
  root.querySelectorAll('[data-vol]').forEach(el => el.onchange = () => save());
  root.querySelectorAll('[data-gfx]').forEach(el => el.onclick = () => { S.settings.quality = S.settings.quality === 'low' ? 'high' : 'low'; save(); RD.setQuality(S.settings.quality);
    el.classList.toggle('on', S.settings.quality !== 'low'); el.textContent = S.settings.quality === 'low' ? 'Low' : 'High'; el.nextElementSibling.textContent = S.settings.quality === 'low' ? 'saves battery' : 'shadows, glow, shaped ground (next floor)'; });
  root.querySelectorAll('[data-art]').forEach(el => el.onclick = () => { save(); try { el.dataset.art === 'current' ? localStorage.removeItem('ll-art') : localStorage.setItem('ll-art', el.dataset.art); } catch (e) {} location.href = location.pathname; });
  root.querySelectorAll('[data-bright]').forEach(el => { el.oninput = () => { S.settings.bright = +el.value / 100; RD.setBright(S.settings.bright); }; el.onchange = () => save(); });
  root.querySelectorAll('[data-nums]').forEach(el => el.onclick = () => { S.settings.nums = S.settings.nums === false; save(); el.classList.toggle('on', S.settings.nums); el.textContent = S.settings.nums ? 'On' : 'Off'; });
}
// floating damage numbers: a pool of labels placed over the 3D view each frame
const numPool = []; const NV = new RD.THREE.Vector3();
function tickNums() {
  const box = $('nums'); if (!box) return; const on = S.settings.nums !== false, list = on ? G.nums || [] : [];
  while (numPool.length < Math.min(60, list.length)) { const d = document.createElement('div'); box.appendChild(d); numPool.push(d); }
  const W = innerWidth, H = innerHeight; let i = 0;
  for (const n of list) { if (i >= numPool.length) break; NV.set(n.x + n.dx * n.t, n.y + n.t * 1.4, n.z).project(RD.R.cam); if (NV.z > 1) continue;
    const el = numPool[i++], v = Math.round(n.v); el.style.display = 'block'; el.textContent = v; el.style.color = n.col;
    el.style.transform = `translate(${(NV.x * .5 + .5) * W}px,${(-NV.y * .5 + .5) * H}px) translate(-50%,-50%) scale(${Math.min(1.6, .8 + v / 60)})`; el.style.opacity = Math.min(1, (0.9 - n.t) * 3); }
  for (; i < numPool.length; i++) numPool[i].style.display = 'none';
}
export function tickHud() {
  tickNums();
  if (view.screen !== 'run' || !G.P || !S.run) return; const P = G.P, st = G.st, c = S.char, run = S.run;
  const set = (id, k, v) => { if (hud[id + k] !== v) { hud[id + k] = v; const el = $(id); if (k === 'w') el.style.width = v; else if (k === 't') el.textContent = v; else if (k === 'h') el.classList.toggle('hide', v); } };
  set('hName', 't', c.name); set('hLvl', 't', 'Level ' + c.level);
  set('hpB', 'w', (P.hp / st.hp * 100).toFixed(1) + '%'); set('hpT', 't', Math.ceil(P.hp) + ' / ' + st.hp);
  set('mpB', 'w', (P.mana / st.mana * 100).toFixed(1) + '%'); set('mpT', 't', Math.floor(P.mana) + ' / ' + st.mana);
  const hp$ = Math.round(P.hp / st.hp * 100) + '%', mp$ = Math.round(P.mana / st.mana * 100) + '%'; if (hud.hp$ !== hp$) { hud.hp$ = hp$; $('hud').style.setProperty('--hpP', hp$); } if (hud.mp$ !== mp$) { hud.mp$ = mp$; $('hud').style.setProperty('--mpP', mp$); }
  set('orbHpT', 't', Math.ceil(P.hp)); set('orbMpT', 't', Math.floor(P.mana)); $('orbMp').classList.toggle('focus', !!P.focus); $('orbMp').classList.toggle('dry', P.dry > 0);
  set('xpB', 'w', (c.xp / xpNeed(c.level) * 100).toFixed(1) + '%');
  set('purse', 't', run.purse + ' gold'); set('where', 't', run.regionName + (run.tier > 1 ? ' ' + roman(run.tier) : '') + (run.horde ? ' · horde · wave ' + (run.wave || 0) : ' · floor ' + run.floor));
  const boss = G.boss && !G.boss.dead ? G.boss : G.foes.find(e => e.named && !e.dead && e.rise <= 0);
  set('bossBar', 'h', !boss); if (boss) { set('bossN', 't', FOES[boss.type].name); set('bossB', 'w', (boss.hp / boss.max * 100).toFixed(1) + '%'); }
  set('stairB', 'h', !G.onStair); if (G.onStair) set('stairB', 't', G.stair.home ? 'Go home' : 'Descend');
  const canPress = !!(G.onStair && G.stair.home && G.stair.next); set('pressB', 'h', !canPress); if (canPress) set('pressB', 't', 'Press on to ' + REGIONS[G.stair.next].name);
  const pt = S.char.potions || {}; set('potHp', 't', pt.hp || 0); set('potMp', 't', pt.mp || 0);
  set('recallBar', 'h', !P.recall); if (P.recall) set('recB', 'w', ((2.5 - P.recall) / 2.5 * 100).toFixed(0) + '%');
  const b = build(); if (b) { const db = document.querySelectorAll('#defs .db b'); b.def.forEach((id, i) => { const cd = P.cds[id] || 0, mx = (P.cdMax || {})[id] || 1; if (db[i]) db[i].style.setProperty('--p', (cd / mx * 100).toFixed(0) + '%'); });
    const ab = document.querySelectorAll('#atk b'); b.attack.forEach((id, i) => { const sp = SPELLS[id] || COMBOS[id], cd = Math.max(0, P.atk[id] || 0), mx = sp.cd / (1 + st.cast / 100); if (ab[i]) ab[i].style.height = (P.mana < manaCost(id) ? 100 : cd / mx * 100).toFixed(0) + '%'; });
    if (hud.sel !== P.sel) { hud.sel = P.sel; document.querySelectorAll('#atk [data-atk]').forEach((el, i) => el.classList.toggle('sel', i === P.sel)); const id = b.attack[P.sel]; if (id) $('swapB').innerHTML = ic((SPELLS[id] || COMBOS[id]).icon) + '<small>swap</small>'; } }
  $('mpB').parentElement.classList.toggle('dry', P.dry > 0); $('mpB').parentElement.classList.toggle('focus', !!P.focus);
  if ((hud.mapT = (hud.mapT || 0) + 1) % 8 === 0) drawMini();
  $('hurt').style.opacity = P.fl > .3 ? .8 : P.hp < st.hp * .25 ? .35 : 0;
}
// the map: rooms you have seen, the ways between them, you, the stair, unopened chests
function drawMini() {
  const cv = $('mini'), m = G.map; if (!cv || !m) return; const g = cv.getContext('2d'), w = cv.width, k = w / Math.max(m.W, m.H), ox = (w - m.W * k) / 2, oy = (cv.height - m.H * k) / 2;
  g.clearRect(0, 0, w, cv.height); g.lineWidth = 2; g.strokeStyle = 'rgba(238,228,204,.35)';
  for (const [a, b] of m.links) { const A = m.rooms[a], B = m.rooms[b]; if (!A.seen && !B.seen) continue; g.beginPath(); g.moveTo(ox + A.cx * k, oy + A.cz * k); g.lineTo(ox + B.cx * k, oy + B.cz * k); g.stroke(); }
  for (const r of m.rooms) { if (!r.seen) continue; g.fillStyle = r === G.active ? 'rgba(180,140,255,.55)' : r.type === 'boss' ? 'rgba(200,60,50,.5)' : 'rgba(70,80,60,.9)'; g.fillRect(ox + r.x0 * k, oy + r.z0 * k, (r.x1 - r.x0) * k, (r.z1 - r.z0) * k);
    if ((r.type === 'trap' || r.type === 'elite') && !r.cleared) { g.strokeStyle = '#b48cff'; g.strokeRect(ox + r.x0 * k, oy + r.z0 * k, (r.x1 - r.x0) * k, (r.z1 - r.z0) * k); } }
  for (const c of G.chests) { const r = m.rooms[c.room]; if (c.open || !r || !r.seen) continue; g.fillStyle = '#ffcf3a'; g.fillRect(ox + c.x * k - 2, oy + c.z * k - 2, 4, 4); }
  if (G.stair) { const r = m.rooms.find(r => Math.abs(r.cx - G.stair.x) < 1 && Math.abs(r.cz - G.stair.z) < 1); if (r && r.seen) { g.fillStyle = G.stair.home ? '#ffd34d' : '#8affe0'; g.beginPath(); g.arc(ox + G.stair.x * k, oy + G.stair.z * k, 3.5, 0, 7); g.fill(); } }
  if (G.P) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ox + G.P.x * k, oy + G.P.z * k, 3, 0, 7); g.fill(); }
}
export function tickToasts() {
  while (S.toasts.length && view.screen !== 'run-return') { const t = S.toasts.shift(); const d = document.createElement('div'); d.className = 'plate ' + (t.kind || ''); d.textContent = t.t; $('toasts').appendChild(d); setTimeout(() => d.remove(), t.kind === 'know' ? 7000 : 3500); }
}
export function bindHud(h) { $('pauseB').onclick = () => { if (!G.pause) pauseModal(); }; $('stairB').onclick = () => { descend(); }; $('pressB').onclick = () => { pressOn(); };
  for (const k of ['hp', 'mp']) $('pot' + (k === 'hp' ? 'Hp' : 'Mp')).parentElement.onpointerdown = e => { e.stopPropagation(); usePotion(k); }; }
