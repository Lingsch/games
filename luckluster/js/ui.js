// Screens and the HUD: title, character creator, the guild (menus), level-up offers, the return and the fee.
import { ALL_LANDS, OLD_LANDS, DISCOVERIES, ROADS, PARTNERS, partnerShare, PERKS, PERK_SLOT_COST, SPELLS, COMBOS, UPGRADES, RUNES, SLOTS, SLOT_NAME, SLOT_ICON, RARITY, UNIQUES, SETS, FAMILIARS, REGIONS, REGION_ORDER, travelCost, FEES, FACTOR, CONTRACTS, CONTRACT_CUT, POTIONS, RESEARCH, FOES, STREAK, streakTier, contractSlots, CONTRACT_PAY, PRIZES } from './data.js';
import { specOf, feeOf, loanRate, pct, regionOpen, roadsFrom, beltSize, newWear, comboKnown, runeKnown, canWear, WARDROBE, wearing, S, save, wipe, newMeta, newChar, toast, stats, itemValue, affText, carried, payFee, fillContracts, takeLoan, bankSize, SHELVE_COST, spellKnown, upKnown, xpNeed, refreshMerchant, buyPotion, potionCount, research, runeFound, acceptContract, dropContract, prizeText, placeOpen, PLACE_NEED, newDoors } from './state.js';
import { G, startRun, resumeRun, startOffers, takeStart, levelOffers, takeOffer, offerText, roman, defend, descend, startRecall, build, newBuild, selectAttack, manaCost, pressOn, usePotion } from './game.js';
import * as RD from './render.js';
import * as TN from './street.js';
import { NET, host as openGate, join as knock, letter, reply, open as openLetter, bye, send } from './net.js';
import { askOut, imReady, coopUI, alone, stay } from './coop.js';
import { HK } from './game.js';
import { setVolume, sfx } from './audio.js';

const $ = id => document.getElementById(id);
import { pic } from './pics.js';
import { picOf } from './gear.js';
import { face } from './faces.js';
import { NOTES } from './notes.js';
import { progress, AT_HOME, NTH } from './contracts.js';
import { SCENES, CLAUSES, STAGE_BARKS, ENDING_GIFT, UNDER, IDLE, stageOf, nextScene, openJob, jobCount, pagesOf } from './story.js';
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
  view.screen = 'title'; $('hud').classList.add('hide'); document.body.classList.remove('inroom'); TN.town(true, S.meta && S.char ? lockedMap() : {}); TN.townTitle(true); TN.townMood(S.meta && S.meta.ending);
  const has = S.meta && S.char;
  setUI(`<div id="title" class="screen"><h1>Luckluster</h1><p>The Luckluster Clan will bring you back from the dead. They will also send you the bill.</p>
    <div class="row">${has ? `<button class="pri" id="tCont">${S.run ? 'Continue expedition' : 'Continue'}</button>` : ''}<button id="tNew" class="${has ? '' : 'pri'}">${has ? 'New wizard' : 'Join the guild'}</button></div>
    ${view.knock ? `<p style="color:var(--ink)">A friend is holding a gate open for you${S.run ? '. You will have to be home first.' : '.'}</p>` : ''}<p class="dim" style="font-size:12px;margin-top:6px">Build 6.2 · <a href="../" style="color:var(--dim)">Rod's Games</a></p></div>`);
  $('tNew').onclick = () => { if (has && !confirm('Start over with a new wizard? The guild forgets everything: knowledge, bank and records.')) return; wipe(); S.meta = newMeta(); fillContracts(); showCreator(false); };
  if (has) $('tCont').onclick = () => { if (S.run) setOut(S.run.region, S.run.regionName, () => beginRunView(true), extras()); else showGuild(); };
  if (has && S.run) RD.fetchFor(S.run.region, extras()).catch(() => {});
}

// ---- character creator: the wizard stands in the rewind circle, and turns when you drag
const L = () => view.look;
const PAGES = [['body', 'People'], ['head', 'Head'], ['dress', 'Clothes']];
export function showCreator(edit) {
  if (edit === true) { view.edit = 1; view.look = { ...RD.tidy(S.char.look) }; view.name = S.char.name; view.page = 'body'; } else if (edit === false) { view.edit = 0; view.look = null; view.name = ''; view.page = 'body'; }
  const fresh = view.screen !== 'create' || !$('cName'); view.screen = 'create'; if (!view.look) view.look = { v: 3, race: 'human', skin: 1, hair: 1, eye: 0, style: 0, beard: 0, cloth: 0, robe: 0, hat: 2, cloak: 0, staff: 0 };
  if (fresh) { TN.town(true, Object.fromEntries(TN.PLACES.map(P => [P.k, P.k !== 'rewind']))); TN.townTitle(false); TN.townCreate(true); } RD.setHero(L());
  const K = RD.LOOK, l = L(), pg = view.page || 'body', keepTop = $('gBody') ? $('gBody').scrollTop : 0;
  const sw = (k, list, cls = 'sw') => `<div class="opts">${list.map((c, i) => `<button class="${cls} ${l[k] === i ? 'on' : ''}" data-k="${k}" data-v="${i}" style="background:${Array.isArray(c) ? `linear-gradient(90deg,${c[0]} 45%,${c[1]} 45% 72%,${c[2]} 72%)` : c}"></button>`).join('')}</div>`;
  const b = (k, labels) => `<div class="opts">${labels.map((t, i) => { const ok = canWear(k, i); return `<button class="${(l[k] || 0) === i ? 'on' : ''} ${ok ? '' : 'lk'}" data-k="${k}" data-v="${i}">${ok ? '' : ic('padlock')}${t}</button>`; }).join('')}</div>`;
  const P = { body: () => `<div class="lab" style="margin-top:0">Name</div><input id="cName" maxlength="18" placeholder="Name" value="${esc(view.name || '')}">
    <div class="lab">People</div><div class="opts">${K.races.map(r => `<button class="${l.race === r ? 'on' : ''}" data-race="${r}">${K.raceName[r]}</button>`).join('')}</div><div class="lab">${l.race === 'grael' ? 'Stone' : 'Skin'}</div>${sw('skin', K.skins[l.race])}<div class="lab">Eyes</div>${sw('eye', K.eyes)}`,
    head: () => `<input id="cName" type="hidden"><div class="lab" style="margin-top:0">${K.styleName[l.race]}</div>${b('style', K.styles[l.race])}${l.race === 'human' ? `<div class="lab">Hair colour</div>${sw('hair', K.hair)}<div class="lab">Beard</div>${b('beard', K.beards)}` : l.race === 'sallow' ? `<div class="lab">Hair colour</div>${sw('hair', K.hair)}` : ''}<div class="lab">Hat</div>${b('hat', K.hatNames)}`,
    dress: () => `<input id="cName" type="hidden"><div class="lab" style="margin-top:0">Cloth</div>${sw('cloth', K.cloth, 'sw2')}<div class="dim" style="margin-top:4px">Plain cloth, hoods and wizard hats take this colour. A robe or staff you find shows on you once you wear it.</div><div class="lab">Cloak</div>${b('cloak', K.cloakNames)}` };
  document.body.classList.add('inroom');
  setUI(`<div id="town"><div class="panel plate" id="tPanel"><div class="hd"><h2>${view.edit ? 'A new face' : 'A new wizard'}</h2><div class="factor">${view.edit ? 'The rewind can bring you back a little different. The records will be amended.' : 'Name and face, for the records. The guild bills the dead by name.'}</div><div class="tabs">${PAGES.map(([k, t]) => `<button data-page="${k}" class="${pg === k ? 'on' : ''}">${t}</button>`).join('')}</div></div><div class="bd" id="gBody">${P[pg]()}</div>
    <div class="ft"><button id="cBack">Back</button><button id="cRand">Surprise me</button><button class="pri" id="cGo">${view.edit ? 'Amend the records' : 'Sign the ledger'}</button></div></div></div>`);
  if (!fresh) $('gBody').scrollTop = keepTop; if (pg === 'body') $('cName').oninput = e => view.name = e.target.value;
  on('[data-page]', 'click', e => { view.page = e.currentTarget.dataset.page; showCreator(); $('gBody').scrollTop = 0; }, ui);
  on('[data-k]', 'click', e => { const { k, v } = e.currentTarget.dataset; if (!canWear(k, +v)) { toast(WARDROBE[k][v][0]); return; } l[k] = +v; if (k === 'style' && l.race !== 'varr' && l.hat) l.hat = 0; if (k === 'cloak') TN.townTurn(2.6 - ((view.turned || 0))); if (k === 'cloak') view.turned = 2.6; else if (view.turned) { TN.townTurn(-view.turned); view.turned = 0; } showCreator(); }, ui);
  on('[data-race]', 'click', e => { l.race = e.currentTarget.dataset.race; l.skin = l.race === 'varr' ? 0 : 0; l.style = 0; l.beard = 0; TN.townAct('cheer'); showCreator(); }, ui);
  $('cRand').onclick = () => { const r = n => (Math.random() * n) | 0, race = K.races[r(4)], pick = (k, n) => { let i, t = 0; do i = r(n); while (!canWear(k, i) && ++t < 40); return canWear(k, i) ? i : 0; }; view.look = { v: 3, race, skin: r(K.skins[race].length), hair: r(8), eye: r(6), style: r(K.styles[race].length), beard: race === 'human' ? r(3) : 0, cloth: r(8), robe: 0, hat: pick('hat', 16), cloak: Math.random() < .5 ? pick('cloak', 12) : 0, staff: 0 }; showCreator(); };
  $('cBack').onclick = () => { view.turned = 0; if (view.edit) { view.edit = 0; view.look = null; TN.townCreate(false); showGuild('rewind'); } else { TN.townCreate(false); showTitle(); } };
  $('cGo').onclick = () => { view.turned = 0; if (view.edit) { view.edit = 0; S.char.look = { ...L() }; S.char.name = (view.name || '').trim() || S.char.name; view.look = null; save(); TN.townCreate(false); showGuild('rewind'); return; } const n = (view.name || '').trim() || 'Nameless'; S.meta = S.meta || newMeta(); S.char = newChar(n, { ...L() }); fillContracts(); newDoors(); save(); TN.townCreate(false); toast('Welcome to the Luckluster Clan. Your first expedition costs nothing. Everything after it is charged to your account.'); showGuild('rewind'); };
}

// ---- the guild
// ---- the guild: a street of buildings (render.js draws it). Tap a building, or a name in the bar, to go in.
const PLACE_OF = { go: 'gate', gear: 'vault', jobs: 'board', rec: 'records', svc: null, town: null };
const placeLocked = P => !placeOpen(P.k);
export function showGuild(tab, keep = true) {
  const c = S.char, first = view.screen !== 'guild' || !$('town');
  if (tab !== undefined && tab !== null) { const p = tab in PLACE_OF ? PLACE_OF[tab] : tab; if (p !== view.place) { view.place = p; keep = false; } }
  if (view.place) { const P = TN.PLACES.find(q => q.k === view.place); if (!P || placeLocked(P)) view.place = null; }
  view.screen = 'guild'; $('hud').classList.add('hide'); RD.setHero(wearing());
  if (first) { TN.town(true, lockedMap()); TN.townTitle(false); TN.townGo(view.place || 'rewind', true); setUI(townHTML()); bindTown(); }
  else TN.town(true, lockedMap());
  TN.townGo(view.place); renderTop(); renderPlace(keep);
  TN.townMood(S.meta.ending); if (S.meta.endPending && !S.meta.ending) endingScene(); else if (view.knock) setTimeout(() => { if (view.screen === 'guild' && $('modal').classList.contains('hide')) askKnock(); }, 700);
  const nd = newDoors(); const nw = newWear(); nw.forEach(([k, i]) => toast('New in your wardrobe: ' + RD.LOOK[k === 'hat' ? 'hatNames' : 'cloakNames'][i] + '.', 'know'));
  if (nd.length || nw.length) { nd.forEach(t => toast(t, 'know')); save(); TN.town(true, lockedMap()); renderTop(); }
}
const lockedMap = () => Object.fromEntries(TN.PLACES.filter(placeLocked).map(P => [P.k, 1]));
function townHTML() {
  return `<div id="town"><div id="tTop" class="plate"></div><div id="tLabels">${TN.PLACES.map(P => `<button class="tLab" data-place="${P.k}">${P.name.replace('The ', '')}</button>`).join('')}</div>
    <div id="tBark" class="hide"></div><div id="tBar">${TN.PLACES.map(P => `<button data-place="${P.k}">${P.name.replace('The ', '').replace(' & Map Room', '')}</button>`).join('')}</div>
    <div class="panel plate hide" id="tPanel"><div class="hd"><button id="tClose" class="tClose">‹ Street</button><div class="clerk"><span id="tFace"></span><div><h2 id="tName"></h2><div class="factor" id="tSay"></div></div></div></div><div class="bd" id="gBody"></div><div class="ft" id="gFoot"></div></div></div>`; }
function renderTop() { const m = S.meta, c = S.char, say = FACTOR[(m.returns + m.deaths) % FACTOR.length];
  $('tTop').innerHTML = `<div class="row" style="flex-wrap:nowrap"><div style="flex:1;min-width:0"><b>${esc(c.name)}</b> <span class="dim">level ${c.level} · guild ${m.glvl}</span><div class="factor tq">"${say}"</div></div>
    <span class="gold">${ic('coins')} ${m.gold}</span>${m.debt ? `<span class="bad" style="margin-left:8px">owes ${m.debt}</span>` : ''}<button id="gSet" class="gearB" title="Settings">${ic('cog')}</button></div>`;
  $('gSet').onclick = settingsModal;
  ui.querySelectorAll('#tBar [data-place]').forEach(b => { const P = TN.PLACES.find(q => q.k === b.dataset.place); b.classList.toggle('on', P.k === view.place); b.classList.toggle('locked', !!placeLocked(P)); });
}
export const goPlaceTest = k => goPlace(k);
function goPlace(k) { if (k === 'stranger') { TN.townWalk && TN.townWalk(); sfx('ui'); return strangerScene(); } const P = TN.PLACES.find(q => q.k === k); if (placeLocked(P)) { TN.townGo(k); toast(PLACE_NEED[P.k].no); return; } sfx('ui'); showGuild(k, false); }
function renderPlace(keep) {
  const pan = $('tPanel'), bodyEl = $('gBody'), top = keep && bodyEl ? bodyEl.scrollTop : 0; document.body.classList.toggle('inroom', !!view.place);
  if (!view.place) { pan.classList.add('hide'); return; }
  const P = TN.PLACES.find(q => q.k === view.place); pan.classList.remove('hide'); $('tName').textContent = P.name; $('tSay').textContent = P.say; $('tFace').innerHTML = face('p_' + P.k);
  ({ rewind: tabRewind, board: tabJobs, records: tabRec, vault: tabGear, gate: tabGo, apoth: () => room('apoth'), count: () => room('count'), archive: () => room('archive'), merchant: () => room('merchant'), hire: tabHire })[P.k]();
  $('gBody').scrollTop = top;
}
let townBound = false, drag = null;
addEventListener('pointerdown', e => { if (view.screen === 'create' && e.target.id === 'c') drag = e.clientX; }); addEventListener('pointermove', e => { if (drag == null) return; TN.townTurn((e.clientX - drag) * .012); drag = e.clientX; }); addEventListener('pointerup', () => { drag = null; });
function bindTown() {
  on('[data-place]', 'click', e => goPlace(e.currentTarget.dataset.place), ui);
  $('tClose').onclick = () => { view.place = null; TN.townGo(null); renderTop(); renderPlace(false); };
  if (townBound) return; townBound = true;
  const cv = $('c'); let down = null;
  cv.addEventListener('pointerdown', e => { if (view.screen !== 'guild') return; down = { x: e.clientX, y: e.clientY, cx: e.clientX, moved: 0 }; });
  addEventListener('pointermove', e => { if (!down || view.screen !== 'guild') return; const dx = e.clientX - down.cx; down.cx = e.clientX; if (Math.abs(e.clientX - down.x) > 8) down.moved = 1;
    if (down.moved && !view.place) TN.townScroll(-dx * (innerHeight > innerWidth ? .05 : .035)); });
  addEventListener('pointerup', e => { if (!down || view.screen !== 'guild') { down = null; return; } const d = down; down = null; if (d.moved) return; const P = TN.townPick(e.clientX, e.clientY); if (P) goPlace(P.k); });
  cv.addEventListener('wheel', e => { if (view.screen === 'guild' && !view.place) TN.townScroll((e.deltaX || e.deltaY) * .02); }, { passive: true });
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
  openModal(`<div class="box plate"><div class="hd"><h2>Beneath the guild</h2></div><div class="bd"><p>The Founder is dead, and this time the mark did not bring him back. You broke it yourself.</p>${m.stranger ? `<div class="say">${face('p_stranger')}<div>${UNDER.map(t => `<p>${t}</p>`).join('')}</div></div>` : ''}<p>The chair at the bottom of the guild is empty. Upstairs they are already asking who will sign for it.</p><p class="dim">What do you do with the Luckluster Clan?</p></div><div class="ft" style="flex-direction:column;gap:8px">${Object.entries(ENDINGS).map(([k, e]) => `<button class="pri" data-end="${k}" style="width:100%">${e.pick}</button>`).join('')}</div></div>`);
  on('[data-end]', 'click', e => { const k = e.currentTarget.dataset.end; m.ending = k; m.endPending = 0; save(); TN.townMood(k);
    openModal(`<div class="box plate"><div class="hd"><h2>${k === 'chair' ? 'Founder' : k === 'broken' ? 'The mark goes dark' : 'Account open'}</h2></div><div class="bd"><p>${ENDINGS[k].after}</p><p class="good">${ENDING_GIFT[k]}</p><p class="dim">The lands are still out there, and so is the horde.</p></div><div class="ft"><button class="pri" id="eDone">Back to the street</button></div></div>`); $('eDone').onclick = closeModal; }, modal); }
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
  stranger: ['"You are the one who keeps coming back."', '*she writes something down, looks at you, and writes something else*', '"Do not stop. Walk past, and then come back."'], tf4: ['"Lamps lit. Guild likes to see who is leaving."'], tf5: ['*bones click as it passes*'], tf6: ['"They rewound my brother nine times. He stopped thanking them at four."', '"Fee day. Hide your rings."'], tf7: ['"Ash on the step again. That will be the new one."', '"They track it in from everywhere they die."'],
};
export function tickTown() { if (view.screen !== 'guild' || !$('tLabels')) return; const hideAll = !!view.place;
  const bk = $('tBark'), now = performance.now(); if (bk) { if (hideAll) { bk.classList.add('hide'); view.bark = null; }
    else { if (!view.bark && now > (view.barkAt || now + 1500 * !view.barkAt)) { const sp = TN.townSpeakers().filter(q => BARKS[q.id] && q.id !== view.lastBark); if (sp.length) { const q = sp[(Math.random() * sp.length) | 0], EB = END_BARKS[S.meta.ending], SB = STAGE_BARKS.filter(([n, o]) => n <= stageOf(S.meta) && o[q.id]).map(([, o]) => o[q.id]), L = EB && Math.random() < .5 ? EB : !EB && SB.length && Math.random() < .6 ? SB[SB.length - 1] : BARKS[q.id]; view.bark = { id: q.id, until: now + 4200 }; view.lastBark = q.id; bk.textContent = L[(Math.random() * L.length) | 0]; } view.barkAt = now + 6500 + Math.random() * 3500; }
      if (!view.barkAt) view.barkAt = now + 1500;
      if (view.bark) { const q = TN.townSpeakers().find(q => q.id === view.bark.id), p = q && now < view.bark.until ? TN.townPoint(q.x, q.y, q.z) : null; if (!p) { view.bark = null; bk.classList.add('hide'); } else { bk.classList.remove('hide'); bk.style.transform = `translate(${Math.max(110, Math.min(innerWidth - 110, p[0]))}px,${p[1]}px) translate(-50%,-100%)`; } } } }
  ui.querySelectorAll('.tLab').forEach(el => { const P = TN.PLACES.find(q => q.k === el.dataset.place), p = hideAll ? null : TN.townLabel(P);
    if (!p || p[0] < -80 || p[0] > innerWidth + 80) { el.style.display = 'none'; return; } el.style.display = ''; el.classList.toggle('locked', !!placeLocked(P)); el.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`; }); }
const feesLine = () => `${pct(feeOf('death'))} if you die, ${pct(feeOf('recall'))} if you recall, ${feeOf('finish') ? pct(feeOf('finish')) : 'nothing'} if you finish a land.`;
// the contract you signed. It has more in it every time you look
function deedModal() { const st = S.meta.ending ? 6 : stageOf(S.meta), L = CLAUSES.filter(c => c[0] <= st);
  openModal(`<div class="box plate deed"><div class="hd"><h2>Contract of return</h2><div class="dim">Between the Luckluster Clan and ${esc(S.char.name)}. ${st ? 'You do not remember it being this long.' : 'You signed it to get in.'}</div></div><div class="bd">${L.map(([n, k, t]) => `<div class="clause ${n === st && st ? 'new' : ''}"><b>${k}</b><span>${t}</span></div>`).join('')}<div class="clause dim"><b></b><span>Signed, <i>${esc(S.char.name)}</i>${S.meta.ending === 'broken' ? '. The ink has gone.' : ''}</span></div></div><div class="ft"><button class="pri" id="dX">Put it back</button></div></div>`); $('dX').onclick = closeModal; }
function tabRewind() { const c = S.char, m = S.meta, b = c.build, st = stats();
  $('gBody').innerHTML = `<div class="card"><div class="lab" style="margin-top:0">${esc(c.name)}, level ${c.level}</div><div class="dim">${b ? 'Carries a developed build: ' + buildLine(b) : 'Freshly rewound. The guild will set its mark and you will choose your runes when you depart.'}</div>
    <div style="margin-top:6px">Health ${st.hp} · Mana ${st.mana} · ${st.aslots} attack and ${st.dslots} defensive slots</div></div>
    <div class="card"><div class="dim">The guild has pulled you back ${m.deaths} time${m.deaths === 1 ? '' : 's'}. ${m.deaths ? 'Every one of them is on the bill.' : 'It is looking forward to the first.'}</div>
    <div class="dim" style="margin-top:4px">Fees on everything you carry home: ${feesLine()}</div><div class="row" style="margin-top:8px"><button id="gDeed">${ic('scroll-unfurled')} Read what you signed</button></div></div>
    <div class="card"><div class="dim">Your standing: <b>${streakTier(m.streak || 0).name}</b>${m.streak ? `, ${m.streak} clean contracts` : ''}. Best: ${m.bestStreak || 0}.</div></div>`;
  $('gFoot').innerHTML = `<button id="gMenu">Title</button><button id="gLook">Change your look</button><button class="pri" id="gToGate">To the gate</button>`; $('gMenu').onclick = showTitle; $('gLook').onclick = () => showCreator(true); $('gDeed').onclick = deedModal; $('gToGate').onclick = () => goPlace('gate'); }
// the map room: the lands as pictures, with the roads between them
const SPOT = { duhrmarrow: [0, .5], brannoch: [1, 0], glasmuir: [1, 1], vhalkenn: [2, 0], teskaroth: [2, 1], aurmouth: [3, .5] };
const land = (k, cls = '') => { const i = ALL_LANDS.indexOf(k), sq = cls === 'sq'; return `<i class="land ${cls}" style="background-position:${sq ? (i % 2 ? 86 : 14) : (i % 2) * 100}% ${(i >> 1) * 25}%"></i>`; };
Object.assign(SPOT, { vale: [.35, .5], tally: [1.5, .5], shore: [2.65, .5] });
function mapHTML(sel) { return mapOf(sel, REGION_ORDER, '') + (regionOpen('vale') ? `<div class="lab">Further back</div>` + mapOf(sel, OLD_LANDS, 'old') : ''); }
function mapOf(sel, set, cls) { const X = c => 12.5 + c * 25, Y = r => 25 + r * 50, lines = [];
  for (const a in ROADS) for (const b of ROADS[a]) if (set.includes(a) && set.includes(b)) lines.push(`<line x1="${X(SPOT[a][0])}" y1="${Y(SPOT[a][1])}" x2="${X(SPOT[b][0])}" y2="${Y(SPOT[b][1])}" class="${(S.meta.cleared[a] || 0) >= 1 ? 'on' : ''}"/>`);
  return `<div class="map ${cls}"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>${set.map(k => { const ok = regionOpen(k), b = S.meta.cleared[k] || 0; return `<button class="node ${ok ? '' : 'shut'} ${sel === k ? 'sel' : ''}" data-reg="${k}" style="left:${X(SPOT[k][0])}%;top:${Y(SPOT[k][1])}%">${ok ? land(k, 'sq') : `<i class="land none">${ic('padlock')}</i>`}<span>${ok ? REGIONS[k].short || REGIONS[k].name : 'Not yet'}</span>${b ? `<em>${roman(b) || b}</em>` : ''}</button>`; }).join('')}</div>`; }
const deeper = t => (t === 1 ? 'Shallow' : 'Depth ' + (roman(t) || t));
function tabGo() {
  const m = S.meta, c = S.char, b = c.build; view.tiers = view.tiers || {}; view.horde = view.horde || {}; const partner = placeOpen('hire') && PARTNERS[m.partner] ? m.partner : null;
  if (!view.reg || !regionOpen(view.reg)) view.reg = ALL_LANDS.filter(k => regionOpen(k) && !m.cleared[k])[0] || 'duhrmarrow';
  const reg = view.reg, R = REGIONS[reg], best = m.cleared[reg] || 0, tier = view.tiers[reg] = Math.min(view.tiers[reg] || Math.max(1, best ? best : 1), best + 1), hordeOn = !!(view.horde[reg] && best >= 1), cost = travelCost(reg, tier), can = m.gold >= cost, H = m.horde && m.horde[reg];
  let h = mapHTML(reg);
  h += `<div class="card here">${land(reg, 'wide')}<div class="in"><h3>${R.name}</h3><div>${R.blurb}</div><div class="dim">${R.floors} floors${best ? `. Finished to ${best === 1 ? 'the shallows' : 'depth ' + (roman(best) || best)}` : ''}.</div>
      <div class="step"><button data-dep="-1" ${tier <= 1 ? 'disabled' : ''}>‹</button><b>${deeper(tier)}</b><button data-dep="1" ${tier > best ? 'disabled' : ''}>›</button>${best >= 1 ? `<span class="opts"><button class="${hordeOn ? '' : 'on'}" data-horde="0">Expedition</button><button class="${hordeOn ? 'on' : ''}" data-horde="1">Horde</button></span>` : ''}</div>
      ${hordeOn ? `<div class="dim">No floors and no way out. They keep coming until you die or recall. ${H ? `Your best: wave ${H.wave}, ${H.kills} kills, ${Math.floor(H.time / 60)}:${String(H.time % 60).padStart(2, '0')}.` : 'No one has timed you yet.'}</div>` : tier > 1 ? '<div class="dim">Further down. They are stronger, and what they carry is better.</div>' : ''}</div></div>`;
  if (hordeOn) { const pk = m.perks = m.perks || { owned: {}, on: [], slots: 2 };
    h += `<div class="card"><h3>Horde perks</h3><div class="dim">Bought once, kept for good. ${pk.on.length} of ${pk.slots} slots in use.</div>` + Object.entries(PERKS).map(([k, p]) => `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px"><div><b>${p.name}</b><div class="dim">${p.text}</div></div><div class="opts"><button data-perk="${k}" class="${pk.on.includes(k) ? 'on' : ''}" ${!pk.owned[k] && m.gold < p.cost ? 'disabled' : ''}>${pk.owned[k] ? (pk.on.includes(k) ? 'In use' : 'Use') : p.cost + ' gold'}</button></div></div>`).join('') + (pk.slots < 4 ? `<div class="opts" style="margin-top:10px"><button data-perkslot="1" ${m.gold < PERK_SLOT_COST[pk.slots] ? 'disabled' : ''}>Another slot: ${PERK_SLOT_COST[pk.slots]} gold</button></div>` : '') + `</div>`; }
  h += `<div class="card"><h3>Your wizard</h3>${b ? `<div class="dim">Carries a developed build into the field: ${buildLine(b)}</div>` : `<div class="dim">Freshly rewound. The guild will apply its mark and you will choose your runes at the start.</div>`}
    ${placeOpen('hire') ? `<div class="row" style="margin-top:8px;flex-wrap:nowrap">${partner ? face('p_' + partner) : ''}<div class="dim">${partner ? `${PARTNERS[partner].name} goes with you, for ${Math.round(PARTNERS[partner].share * 100)} in the hundred of what you carry home.` : 'You go alone.'} Company is arranged at the Debtors' Yard.</div></div>` : ''}
    ${placeOpen('apoth') ? potionRow() : ''}
    <div class="row" style="margin-top:10px;flex-wrap:nowrap">${NET.on ? `<div style="flex:1"><b class="good">${esc(NET.f ? NET.f.name : 'A friend')}</b> <span class="dim">${NET.f && NET.f.out ? 'is still out there. Wait for them, or part ways and go alone.' : 'is at the gate with you' + (NET.host ? '. Choose a land.' : ', and is choosing where to go.')}</span></div><button id="coBye">Part ways</button>` : `<div class="dim" style="flex:1">Two can go out together. Each keeps their own loot, pays their own fee and dies their own death.</div><button id="coOpen">With a friend</button>`}</div>
    ${m.contracts.length ? `<div class="dim" style="margin-top:8px">Under contract: ${m.contracts.map(ct => specOf(ct).text).join(' ')}</div>` : ''}
    <div class="dim" style="margin-top:8px">Everything you carry home is charged: ${feesLine()}</div></div>`;
  $('gBody').innerHTML = h;
  $('gFoot').innerHTML = `<button id="gMenu">Title</button><button class="pri" id="gGo" ${can ? '' : 'disabled'}>${hordeOn ? 'Face the horde' : 'Depart'}${cost ? ` · ${cost} gold` : ''}</button>`;
  on('[data-perk]', 'click', e => { const k = e.currentTarget.dataset.perk, pk = m.perks; if (!pk.owned[k]) { if (m.gold < PERKS[k].cost) return; m.gold -= PERKS[k].cost; pk.owned[k] = 1; if (pk.on.length < pk.slots) pk.on.push(k); } else if (pk.on.includes(k)) pk.on = pk.on.filter(x => x !== k); else if (pk.on.length >= pk.slots) { toast('No free slot. Take one out first.'); return; } else pk.on.push(k); save(); renderTop(); again(); }, ui);
  on('[data-perkslot]', 'click', () => { const pk = m.perks, c = PERK_SLOT_COST[pk.slots]; if (m.gold < c) return; m.gold -= c; pk.slots++; save(); renderTop(); again(); }, ui);
  const again = () => { const t = $('gBody').scrollTop; tabGo(); $('gBody').scrollTop = t; };
  on('[data-horde]', 'click', e => { view.horde[reg] = +e.currentTarget.dataset.horde; again(); }, ui);
  on('[data-dep]', 'click', e => { view.tiers[reg] = Math.max(1, Math.min(best + 1, tier + +e.currentTarget.dataset.dep)); again(); }, ui);
  on('[data-reg]', 'click', e => { const k = e.currentTarget.dataset.reg; if (!regionOpen(k)) { toast(NEED_SAY[k] || 'There is no road there yet.'); return; } sfx('ui'); view.reg = k; again(); }, ui);
  bindPotions();
  $('gMenu').onclick = showTitle;
  if ($('coOpen')) $('coOpen').onclick = coopModal; if ($('coBye')) $('coBye').onclick = () => { bye(); alone(); RD.setFriend(null); again(); }; if (NET.on && (!NET.host || (NET.f && NET.f.out))) { $('gGo').disabled = true; $('gGo').textContent = 'Waiting for ' + (NET.f ? NET.f.name : 'your friend'); }
  $('gGo').onclick = () => { if (!can) return; if (NET.on) { if (!NET.host || (NET.f && NET.f.out)) return; m.gold -= cost; view.paid = cost; save(); askOut(reg, tier, hordeOn); goTogether(NET.go); return; } setOut(reg, R.name, () => { m.gold -= cost; startRun(reg, tier, hordeOn, partner); beginRunView(false); }, extras(hordeOn, partner)); };
  RD.fetchFor(reg, extras(hordeOn, partner)).catch(() => {});   // have the land ready before you ask for it
}
// ---- going out with a friend
function goTogether(g) { const R = REGIONS[g.region]; veilOn(R.name, `Waiting for ${esc(NET.f ? NET.f.name : 'your friend')}.`); Promise.all([RD.fetchFor(g.region, extras(g.horde, null)), RD.setFriend(NET.f && NET.f.look)]).then(() => { if (NET.go === g) imReady(); }).catch(() => { if (NET.go !== g) return; stay(); notGoing('That land would not load. Check your connection and try again.'); }); }
// the trip is off: the veil comes down and whoever paid gets it back. The two of you are still at the gate
function notGoing(say) { veilOff(); if (view.paid) { S.meta.gold += view.paid; view.paid = 0; save(); } if (say) toast(say); if (view.screen === 'guild') showGuild(); }
let veilEl = null; const veilOn = (h, t) => { veilOff(); veilEl = document.createElement('div'); veilEl.id = 'veil'; veilEl.innerHTML = `<h2>${esc(h)}</h2><div class="dim">${t}</div><button id="vStop">Never mind</button>`; document.body.appendChild(veilEl); $('vStop').onclick = () => { stay(); notGoing(); }; }, veilOff = () => { if (veilEl) veilEl.remove(); veilEl = null; };
coopUI({ start(g) { veilOff(); closeModal(); view.fare = view.paid || 0; view.paid = 0; startRun(g.region, g.tier, g.horde, null, g.seed); beginRunView(false); toast(`You go out with ${NET.f ? NET.f.name : 'your friend'}.`); }, asked(g) { if (view.screen !== 'guild' || !$('tTop')) { stay(1); return; } closeModal(); goTogether(g); }, stopped(t) { notGoing(t); }, undo(t) { G.on = false; G.pause = 0; S.run = null; closeModal(); if (view.fare) { S.meta.gold += view.fare; view.fare = 0; } save(); showGuild('gate'); toast(t); }, back(n) { if (view.screen === 'guild' && $('tTop')) { toast(`${n} is back at the gate.`); showGuild(); } },
  met() { closeModal(); sfx('level'); toast(`${NET.f.name} is at the gate.`); if (view.screen === 'guild') showGuild('gate'); }, left() { notGoing(); RD.setFriend(null); if (view.screen === 'guild' && $('tTop')) { toast('Your friend has gone.'); showGuild(); } }, state(s, t) { if (view.coop) coopModal(); else if (t && s === 'off') toast(t); },
  load(region, go) { G.pause = 1; setOut(region, REGIONS[region].name, () => { G.pause = 0; go(); }, extras()).then(() => { G.pause = 0; }); }, press(to) { if ((G.stair && G.stair.next || []).includes(to)) { G.pause = 1; setOut(to, REGIONS[to].name, () => { G.pause = 0; pressOn(to); }, extras()).then(() => { G.pause = 0; }); } } });
async function coopModal() { view.coop = 1; const s = NET.state, shut = () => { view.coop = 0; closeModal(); }, box = (b, f) => openModal(`<div class="box plate"><div class="hd"><h2>With a friend</h2></div><div class="bd">${b}</div><div class="ft">${f}<button id="cX">Close</button></div></div>`);
  if (NET.on) { shut(); return showGuild('gate'); }
  if (s === 'opening' || s === 'waiting' || (s === 'joining' && NET.host && NET.code)) box(`<p>Your gate is open. Give your friend these letters:</p><div class="code">${NET.code}</div><p class="dim">${s === 'opening' ? 'Asking the meeting service.' : s === 'joining' ? 'Somebody is coming in.' : 'They choose "With a friend" at their own gate and type the letters. Or send them a link that knocks for them. The gate stays open if you leave the page for a minute.'}</p>${s === 'joining' ? '' : `<div class="row"><button class="pri" id="cSh">${navigator.share ? 'Send the link' : 'Copy the link'}</button></div>`}`, '');
  else if (s === 'joining') box(`<p>Knocking at <b>${NET.code}</b>.</p>${NET.say ? `<p class="dim">${NET.say}</p>` : ''}`, '');
  else box(`${NET.say ? `<p class="bad">${NET.say}</p>` : ''}<p>One of you opens a gate and reads out the letters. The other types them.</p><div class="row"><button class="pri" id="cOpen">Open my gate</button></div><div class="lab">Or go to theirs</div><div class="row" style="flex-wrap:nowrap"><input id="cCode" maxlength="5" placeholder="Five letters" autocapitalize="characters" autocomplete="off"><button class="pri" id="cGo2">Knock</button></div>
    <div class="lab">If the letters do not work</div><div class="dim">Send each other two long messages instead. That does without the meeting service.</div><div class="row" style="margin-top:6px"><button id="cL1">Write a letter</button><button id="cL2">I was sent one</button></div>`, '');
  $('cX').onclick = () => { shut(); if (NET.state !== 'off' && !NET.on) bye(); };
  if ($('cSh')) $('cSh').onclick = () => { const url = location.origin + location.pathname + '?gate=' + NET.code, text = `Meet me at the gate in Luckluster. The letters are ${NET.code}.`, copied = () => { $('cSh') && ($('cSh').textContent = 'Copied'); }; if (navigator.share) navigator.share({ title: 'Luckluster', text, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(copied).catch(() => {}); };
  if ($('cOpen')) $('cOpen').onclick = () => { openGate(); }; if ($('cGo2')) $('cGo2').onclick = () => { const c = $('cCode').value.trim(); if (c.length === 5) knock(c); };
  if ($('cL1')) $('cL1').onclick = async () => { view.coop = 0; const t = await letter(); view.coop = 0; letterBox('Send this to your friend. When they send one back, paste it here.', t, async v => openLetter(v)); };
  if ($('cL2')) $('cL2').onclick = () => { view.coop = 0; letterBox('Paste the letter your friend sent you.', '', async v => { const t = await reply(v); letterBox('Now send this back to them, and wait.', t, null); }); }; }
// someone followed a friend's link: ?gate=ABCDE. It waits until they have a wizard and are standing in the guild
{ const q = new URLSearchParams(location.search), c = (q.get('gate') || '').toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 5) { view.knock = c; q.delete('gate'); const rest = q.toString(); try { history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '')); } catch (e) {} } }
function askKnock() { const c = view.knock; view.knock = null; if (!c || NET.on) return; openModal(`<div class="box plate"><div class="hd"><h2>With a friend</h2></div><div class="bd"><p>A friend is holding a gate open for you. The letters are <b>${c}</b>.</p></div><div class="ft"><button id="kNo">Not now</button><button class="pri" id="kGo">Knock</button></div></div>`); $('kNo').onclick = closeModal; $('kGo').onclick = () => { showGuild('gate'); view.coop = 1; knock(c); }; }
function letterBox(say, text, use) { openModal(`<div class="box plate"><div class="hd"><h2>By letter</h2></div><div class="bd"><p>${say}</p>${text ? `<textarea readonly id="lT">${text}</textarea><div class="row"><button class="pri" id="lC">Copy</button></div>` : ''}${use ? `<textarea id="lI" placeholder="Paste the letter here"></textarea>` : ''}</div><div class="ft"><button id="lX">Close</button>${use ? '<button class="pri" id="lU">Use it</button>' : ''}</div></div>`);
  $('lX').onclick = () => { closeModal(); if (!NET.on) bye(); }; if ($('lC')) $('lC').onclick = () => { const done = () => { $('lC').textContent = 'Copied'; }; navigator.clipboard ? navigator.clipboard.writeText(text).then(done).catch(() => { $('lT').select(); document.execCommand('copy'); done(); }) : ($('lT').select(), document.execCommand('copy'), done()); };
  if ($('lU')) $('lU').onclick = async () => { try { await use($('lI').value); } catch (e) { toast('That letter does not read right. Copy the whole of it.'); } }; }
const NEED_SAY = { brannoch: 'The road goes through Duhrmarrow.', glasmuir: 'The road goes through Duhrmarrow.', vhalkenn: 'The mountain road starts beyond Brannoch, or beyond Glasmuir.', teskaroth: 'The old road starts beyond Brannoch, or beyond Glasmuir.', aurmouth: 'The guild says there is nothing there. You would have to have seen both Vhalkenn and Teskaroth to know better.', tally: 'It is further back than the valley, and further back than the shore. You would have to have been to both.' };
function tabHire() { const m = S.meta;
  let h = `<div class="card"><div class="dim">"They owe us. Soon you will owe them. It all comes back here in the end." A hired wizard fights beside you and takes a share of everything you carry home. If they go down, the guild rewinds them and their share goes up by five in the hundred each time.</div></div>`;
  for (const [k, p] of Object.entries(PARTNERS)) { const on = m.partner === k; h += `<div class="card" style="${on ? 'border-color:var(--acc)' : ''}"><div class="who">${face('p_' + k, 'big')}<div><h3>${p.name}</h3><div class="dim">${p.blurb}</div></div></div><div style="margin-top:6px">Share: <b class="gold">${Math.round(p.share * 100)} in the hundred</b></div><div class="opts" style="margin-top:8px"><button class="${on ? 'on' : ''}" data-hire="${k}">${on ? 'Hired. Tap to send away' : 'Hire'}</button></div></div>`; }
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
const slotHTML = (sl, it) => `<div class="slot ${it ? 'full' : ''}" data-slot="${sl}" style="${it ? 'border-color:' + RARITY[it.rar].col + ';color:' + RARITY[it.rar].col : ''}">${it ? pic(picOf(it)) : ic(SLOT_ICON[sl])}<span>${it ? esc(short(it.name)) : SLOT_NAME[sl]}</span></div>`;
const short = n => n.length > 14 ? n.split(' ').slice(-1)[0] : n;
export const itemTile = (it, sel) => `<div class="item ${sel ? 'sel' : ''}" data-item="${it.id}" style="--rc:${RARITY[it.rar].col}">${pic(picOf(it))}<span>${esc(short(it.name))}</span></div>`;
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
const BADGE = { boss: c => face(c.foe), named: c => face(c.foe), foe: c => face(c.foe), rune: c => `<span style="color:${RUNES[c.rune].col}">${ic(RUNES[c.rune].icon, 'bdg')}</span>`, company: c => face('p_' + c.who), horde: () => face('p_bookmaker'), floor: c => land(c.reg, 'sq'), tier: c => land(c.reg, 'sq'), fast: c => land(c.reg, 'sq'), nohit: c => land(c.reg, 'sq'), dry: () => pic('p_heal'), chest: () => ic('coins', 'bdg'), coin: () => ic('coins', 'bdg'), mix: () => ic('rune-stone', 'bdg'), grave: c => land(c.reg, 'sq') };
const badge = c => (BADGE[c.kind] ? BADGE[c.kind](c) : ic('scroll-unfurled', 'bdg'));
function contractCard(ct, active, T) {
  const C = specOf(ct), pay = Math.round(C.gold * CONTRACT_PAY * T.k * (S.meta.ending === 'guild' ? 1.2 : 1)), P = PRIZES[ct.prize ? ct.prize.k : 'kn'];
  return `<div class="card contract ${active ? 'acc' : ''}"><div class="job">${badge(C)}<div><b>${C.text}</b>${C.why ? `<div class="why">${C.why}</div>` : ''}
    <div class="row" style="margin-top:4px;gap:4px 12px"><span class="gold">${ic('coins')} ${pay}</span><span>${ic(P.icon)} ${prizeText(ct.prize, T.rar)}${T.extra ? ' + egg' : ''}</span></div></div>
    ${active ? `<button data-drop="${ct.id}">Drop</button>` : `<button class="pri" data-acc="${ct.id}">Accept</button>`}</div></div>`; }
function tabJobs() {
  const m = S.meta; fillContracts(); const n = m.streak || 0, T = streakTier(n), next = STREAK.find(t => t.n > n), max = contractSlots(m.glvl);
  let h = `<div class="card streak"><div class="row" style="justify-content:space-between"><div><div class="lab" style="margin:0">Standing with the guild</div><h3>${T.name}${n ? ` · ${n} clean` : ''}</h3></div>${ic('crown')}</div>
    <div class="dim">${T.say}${next ? ` ${next.n - n} more without dying: <b>${next.name}</b>.` : ''} One death and it all starts over. Paid on any return, death included, less the guild's ${CONTRACT_CUT * 100}% cut; deeper tiers pay more.</div></div>`;
  h += `<div class="lab">Accepted (${m.contracts.length}/${max})</div>` + (m.contracts.length ? m.contracts.map(ct => contractCard(ct, 1, T)).join('') : '<div class="dim" style="margin-bottom:8px">Nothing accepted. Take work from the board below.</div>');
  h += `<div class="lab">The board</div>` + (m.board || []).map(ct => contractCard(ct, 0, T)).join('');
  { const q = openJob(m); if (q) h += `<div class="lab">Not posted</div><div class="card"><div class="job">${face('p_stranger')}<div><b>${q.job.text}</b><div class="why">${jobCount(m)} of ${q.job.n} so far. The guild does not know about this one.</div></div></div></div>`; }
  $('gBody').innerHTML = h; $('gFoot').innerHTML = '';
  on('[data-acc]', 'click', e => { if (!acceptContract(e.currentTarget.dataset.acc)) return toast(`You can hold ${max} at a time. Drop one first.`); sfx('ui'); showGuild(); }, ui);
  on('[data-drop]', 'click', e => { dropContract(e.currentTarget.dataset.drop); showGuild(); }, ui);
}
const RECS = [['dead', 'Deaths'], ['foes', 'Met'], ['lore', 'Learned'], ['pages', 'Pages']];
function tabRec() {
  const m = S.meta, pages = pagesOf(m), tab = view.rec === 'pages' && !pages.length ? 'dead' : view.rec || 'dead', tabs = RECS.filter(([k]) => k !== 'pages' || pages.length); let h = `<div class="tabs in">${tabs.map(([k, t]) => `<button data-rec="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  if (tab === 'dead') h += `<div class="dim" style="margin-bottom:8px">The rewind writes down every death. ${m.deaths ? '' : 'No deaths yet.'}</div>` + m.records.map(r => `<div class="card"><div class="row">${ic('death-skull')}<div style="flex:1"><b>${esc(r.name)}, level ${r.level}</b><div class="dim">${esc(r.where)}${r.tier > 1 ? ' (depth ' + (roman(r.tier) || r.tier) + ')' : ''} · killed by ${esc(r.cause)} · ${new Date(r.at).toLocaleDateString()}</div>
      <div style="font-size:13px;margin-top:3px">${r.spells.map(([id, n]) => { const sp = SPELLS[id] || COMBOS[id]; return sp ? sp.name + (SPELLS[id] ? ' ' + roman(n || 1) : '') : ''; }).filter(Boolean).join(', ') || 'no spells'} · ${r.kills} kills</div></div></div></div>`).join('');
  else if (tab === 'foes') { h += `<div class="dim" style="margin-bottom:4px">Everything you have put down, as far as the guild can tell one from another. Tap one to read its page.</div>`;
    for (const k of ALL_LANDS) { const R = REGIONS[k], L = [...new Set(R.mix.flat().map(x => x[0])), R.spawner, ...R.named, ...(R.mid ? [R.mid.boss] : []), R.boss]; if (!L.some(f => m.seen[f])) continue; h += `<div class="lab">${R.name}</div><div class="faces">${L.filter(f => !FOES[f].spawner).map(f => m.seen[f] ? `<button data-foe="${f}">${face(f)}</button>` : `<span class="un">${face(f)}</span>`).join('')}</div>`; } }
  else if (tab === 'lore') { const runes = Object.keys(RUNES).filter(runeKnown), cs = Object.keys(COMBOS).filter(comboKnown), ds = Object.keys(DISCOVERIES).filter(d => m.disc[d]);
    h += `<div class="lab">Runes</div><div class="opts">${runes.map(r => `<span class="tag" style="color:${RUNES[r].col}">${ic(RUNES[r].icon)} ${RUNES[r].name}</span>`).join('')}</div>${cs.length ? `<div class="lab">What can be combined</div>${cs.map(c => `<div class="mix"><span style="color:${RUNES[COMBOS[c].rune].col}">${ic(COMBOS[c].icon)}</span><div><b>${COMBOS[c].name}</b><div class="dim">${COMBOS[c].parts.map(p => SPELLS[p].name).join(' + ')}</div></div></div>`).join('')}` : ''}${ds.length ? `<div class="lab">What your deaths have taught</div>${ds.map(d => `<div class="card dim">${DISCOVERIES[d].say}</div>`).join('')}` : ''}`; }
  else h += `<div class="dim" style="margin-bottom:8px">These were not filed by the guild.</div>` + pages.map(s => `<div class="card page"><h3>${s.page.title}</h3><p>${s.page.text}</p></div>`).join('');
  $('gBody').innerHTML = h; $('gFoot').innerHTML = '';
  on('[data-rec]', 'click', e => { view.rec = e.currentTarget.dataset.rec; tabRec(); $('gBody').scrollTop = 0; }, ui);
  on('[data-foe]', 'click', e => { const f = e.currentTarget.dataset.foe, n = m.seen[f]; openModal(`<div class="box plate"><div class="bd foe">${face(f, 'huge')}<h2>${FOES[f].name}</h2><div class="dim">${n === 1 ? 'Put down once' : `Put down ${n} times`}</div><p>${NOTES[f] || ''}</p></div><div class="ft"><button class="pri" id="fX">Close</button></div></div>`); $('fX').onclick = closeModal; }, ui);
}
// ---- the woman on the street. She has something to say for every land you finish, and work that the guild has not posted
function strangerScene() {
  const m = S.meta, known = (m.scenes || []).length > 0, who = known ? 'Ysolde Marr' : 'A woman by the wall', job = openJob(m), at = jobCount(m);
  const box = (body, foot) => { const top = $('sBody') ? $('sBody').scrollTop : 0; openModal(`<div class="box plate talk"><div class="hd who">${face('p_stranger', 'big')}<div><h2>${who}</h2><div class="dim">${known ? 'Struck off the Hall of Records' : 'She has been watching you go past'}</div></div></div><div class="bd" id="sBody">${body}</div><div class="ft">${foot}</div></div>`); $('sBody').scrollTop = top; };
  if (job && at >= job.job.n) { m.pages.push(job.id); save(); box(job.thanks.map(t => `<p>${t}</p>`).join('') + `<p class="good">She gives you a page. It is in the Hall of Records, where nobody will think to look for it.</p>`, nextScene(m) ? '<button class="pri" id="sNext">Go on</button>' : '<button class="pri" id="sX">Good night</button>'); if ($('sX')) $('sX').onclick = closeModal; if ($('sNext')) $('sNext').onclick = strangerScene; renderTop(); return; }
  const s = nextScene(m);
  if (!s) { const L = IDLE[(m.returns + m.deaths) % IDLE.length]; box(L.map(t => `<p>${t}</p>`).join('') + (job ? `<p class="dim">${job.job.text} ${at} of ${job.job.n} so far.</p>` : ''), '<button class="pri" id="sX">Good night</button>'); $('sX').onclick = closeModal; return; }
  const text = Array.isArray(s.text) ? s.text : s.text[m.ending] || [], asked = []; let ended = null; const ch = s.choice && s.choice[m.ending];
  const finish = () => { if (!m.scenes.includes(s.id)) m.scenes.push(s.id); if (s.job) m.jobs[s.id] = m.jobs[s.id] || 0; else if (s.page) m.pages.push(s.id); save(); };
  const draw = () => { box(text.map(t => `<p>${t}</p>`).join('') + asked.map(i => `<p class="you">${s.ask[i][0]}</p><p>${s.ask[i][1]}</p>`).join('') + (ended ? `<p class="dim">${ended}</p>` : `<div class="asks">${s.ask.map((q, i) => asked.includes(i) ? '' : `<button data-ask="${i}">${q[0]}</button>`).join('')}</div>`) + (s.job && !ended ? `<div class="card" style="margin-top:10px"><b>${s.job.text}</b><div class="dim">It can take as many trips as it takes.</div></div>` : ''),
      ended ? '<button class="pri" id="sX">Leave</button>' : ch ? ch.map((c, i) => `<button class="${i ? '' : 'pri'}" data-ch="${i}">${c[0]}</button>`).join('') : s.job ? '<button id="sNo">Not now</button><button class="pri" id="sYes">I will do it</button>' : '<button class="pri" id="sX">Good night</button>');
    on('[data-ask]', 'click', e => { asked.push(+e.currentTarget.dataset.ask); draw(); const b = $('sBody'); b.scrollTop = b.scrollHeight; }, modal);
    on('[data-ch]', 'click', e => { const c = ch[+e.currentTarget.dataset.ch]; m.tam = c[1]; if (c[1] === 'cold') { m.stranger = 0; m.gone = 1; } ended = c[2]; finish(); draw(); }, modal);
    if ($('sNo')) $('sNo').onclick = closeModal; if ($('sYes')) $('sYes').onclick = () => { finish(); closeModal(); toast('She writes your name down. It is the first time anyone on this street has asked you how to spell it.'); }; if ($('sX')) $('sX').onclick = () => { if (!ended) finish(); closeModal(); }; };
  draw(); }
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
  return `<div class="potrow"><div class="lab" style="margin:0 0 4px">Potion belt · ${potionCount()} of ${beltSize()} filled (${p.hp || 0} health, ${p.mp || 0} mana)</div><div class="row">${Object.entries(POTIONS).map(([k, P]) => `<button data-pot="${k}" ${potionCount() < beltSize() && m.gold >= P.price ? '' : 'disabled'}>${pic(k === 'hp' ? 'p_heal' : 'p_mana', 'sm')}<span>Buy ${P.name.toLowerCase()}<br><span class="gold">${P.price} gold</span></span></button>`).join('')}</div></div>`; }
function bindPotions() { on('[data-pot]', 'click', e => { if (buyPotion(e.currentTarget.dataset.pot)) { sfx('ui'); showGuild(); } }, ui); }
function room(k) {
  const m = S.meta; let h = '';
  if (k === 'apoth') h += potionRow() + `<div class="dim" style="margin-top:8px">${POTIONS.hp.desc} ${POTIONS.mp.desc} Carried potions count toward the guild's fee like anything else.</div>`;
  if (k === 'count') h += `<div class="dim">${loanRate() ? 'The guild lends at fifty percent.' : 'The guild lends at nothing. The clerk has asked twice whether that is right.'} It collects half of what you bring home until you are clear.</div>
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
  if ($('sLoan')) $('sLoan').onclick = () => { const a = takeLoan(); toast('The guild lends you ' + a + ' gold. It has written down ' + (loanRate() ? 'a larger number.' : 'the same number.')); showGuild(); };
  if ($('sPay')) $('sPay').onclick = () => { const p = Math.min(m.gold, m.debt); m.gold -= p; m.debt -= p; save(); showGuild(); };
  on('[data-shelf]', 'click', e => { const id = e.currentTarget.dataset.shelf; if (m.shelved[id]) delete m.shelved[id]; else { if (m.gold < SHELVE_COST) return toast('Not enough gold.'); m.gold -= SHELVE_COST; m.shelved[id] = 1; } save(); showGuild(); }, ui);
  on('[data-item]', 'click', e => { const it = m.merchant.find(x => x.id === +e.currentTarget.dataset.item); if (!it) return; const price = itemValue(it) * 3;
    openModal(`<div class="box plate"><div class="bd">${itemHTML(it)}</div><div class="ft"><button id="iX">Close</button><button class="pri" id="iBuy" ${m.gold >= price && m.bank.length < bankSize() ? '' : 'disabled'}>Buy for ${price}</button></div></div>`);
    $('iX').onclick = closeModal; $('iBuy').onclick = () => { m.gold -= price; m.merchant.splice(m.merchant.indexOf(it), 1); m.bank.push(it); save(); closeModal(); showGuild(); }; }, ui);
}
function settingsModal() { openModal(`<div class="box plate"><div class="hd"><h2>Settings</h2></div><div class="bd">${volumeHTML()}<div class="card" style="margin-top:8px"><div class="row"><span style="flex:1">Show the robe and staff you wear on your wizard</span><button data-show class="${S.settings.showGear === false ? '' : 'on'}">${S.settings.showGear === false ? 'Off' : 'On'}</button></div></div></div><div class="ft"><button class="pri" id="sDone">Done</button></div></div>`); bindVolume(modal); $('sDone').onclick = closeModal; const b = modal.querySelector('[data-show]'); b.onclick = () => { S.settings.showGear = S.settings.showGear === false; save(); b.classList.toggle('on', S.settings.showGear); b.textContent = S.settings.showGear ? 'On' : 'Off'; RD.setHero(wearing()); }; }

// ---- into the field
// Every land's figures come in their own files. They are fetched while you look at the map; if they are not all here yet, this waits for them.
const extras = (horde = S.run && S.run.horde, partner = S.run && S.run.partner) => [...(horde || partner ? ['p'] : []), ...(S.char && S.char.equip.familiar ? ['fam'] : [])];
let setting = 0;
// (`tell` lets a friend's machine know that you are only loading)
export async function setOut(region, name, go, extra = []) { if (setting) return; const need = !RD.readyFor(region, extra); let v = null; const tell = HK.on ? setInterval(() => send({ k: 'still' }), 1500) : 0; if (need) { setting = 1; v = document.createElement('div'); v.id = 'veil'; v.innerHTML = `<h2>${esc(name || '')}</h2><div class="dim">${OLD_LANDS.includes(region) ? 'There is no road. There is only further back.' : ROAD[(Math.random() * ROAD.length) | 0]}</div><div class="bar"><i></i></div>`; document.body.appendChild(v); }
  try { await RD.fetchFor(region, extra, k => { if (v) v.querySelector('i').style.width = Math.round(k * 100) + '%'; }); if (v) await new Promise(r => setTimeout(r, 30)); go(); } catch (e) { console.warn(e); toast('The road to ' + (name || 'there') + ' is not answering. Check your connection and try again.'); } finally { setting = 0; clearInterval(tell); if (v) { v.classList.add('out'); setTimeout(() => v.remove(), 450); } } }
const ROAD = ['The guild is writing down what you are carrying.', 'The guild is setting its mark.', 'The guild wishes you a profitable journey.', 'The gate is being opened. Slowly. It is on the clock.', 'Your name is being entered in the ledger.'];
export function beginRunView(resume) {
  view.screen = 'run'; setUI(''); closeModal(); TN.leave(); RD.menu(false); RD.setHero(wearing()); $('hud').classList.remove('hide');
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
    <div class="bd"><div class="offers ${offers.length > 3 ? 'many' : ''}">${offers.map((o, i) => offerCard(offerText(o), i)).join('')}</div></div>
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
      <button id="pRes" class="pri">Resume</button><button id="pBag">Bag (${run.bag.length}/20)</button><button id="pBuild">Build</button>${S.meta.contracts.length || openJob(S.meta) ? '<button id="pJobs">Contracts</button>' : ''}
      <button id="pRec">${ic('return-arrow')} Recall home (${pct(feeOf('recall'))} fee)</button>
      <button id="pAim" class="${S.settings.autoAim ? 'on' : ''}">Auto-aim: ${S.settings.autoAim ? 'on' : 'off'}</button>${volumeHTML()}<button id="pQuit">Save and leave to title</button></div>`;
  else if (tab === 'bag') body = `<div class="dim" style="margin-bottom:6px">Found on this expedition. Wear something now, or unforge it: the item is destroyed and half again of its best stat lasts until you return.</div><div class="items">${run.bag.map(it => itemTile(it, view.sel === it.id)).join('') || '<span class="dim none">Nothing yet.</span>'}</div>
      ${view.sel && run.bag.find(x => x.id === view.sel) ? '<div style="margin-top:10px">' + itemHTML(run.bag.find(x => x.id === view.sel)) + '</div>' : ''}${Object.keys(run.buffs).length ? `<div class="lab">Unforged</div>${Object.entries(run.buffs).map(([k, v]) => affText(k, Math.round(v))).join(' · ')}` : ''}`;
  else if (tab === 'build') body = `<div class="lab">Attacks</div>${b ? b.attack.map(id => spellLine(id)).join('') : ''}<div class="lab">Defences</div>${b ? b.def.map(id => spellLine(id)).join('') : ''}
      <div class="lab">Upgrades</div><div>${b ? Object.entries(b.ups).map(([k, n]) => UPGRADES[k].name + (n > 1 ? ' ' + roman(n) : '')).join(', ') || '<span class="dim">None yet.</span>' : ''}</div>`;
  else if (tab === 'jobs') { const q = openJob(S.meta), row = (b, t, p, note) => `<div class="card"><div class="job">${b}<div><b>${t}</b>${p ? `<div class="${p[0] >= p[1] ? 'good' : 'dim'}">${p[0] >= p[1] ? 'Met' + (note ? ', if you get it home' : '') : p[1] === 1 ? 'Not yet' : `${Math.min(p[0], p[1])} of ${p[1]}`}</div>` : ''}</div></div></div>`;
    body = S.meta.contracts.map(ct => { const C = specOf(ct); return row(badge(C), C.text, progress(C, run), AT_HOME[C.kind]); }).join('') + (q ? row(face('p_stranger'), q.job.text, [Math.min(q.job.n, jobCount(S.meta) + (run.gravesBy[q.job.region] || 0)), q.job.n]) : ''); }
  const sel = view.sel && run.bag.find(x => x.id === view.sel);
  openModal(`<div class="box plate"><div class="hd"><h2>${tab === 'bag' ? 'Bag' : tab === 'build' ? 'Build' : tab === 'jobs' ? 'Contracts' : 'Paused'}</h2><div class="dim">${esc(run.regionName)}, floor ${run.floor} · carrying <span class="gold">${run.purse}</span> gold</div></div><div class="bd">${body}</div>
    ${tab !== 'main' ? `<div class="ft"><button id="pBack">Back</button>${sel ? `<button id="pUnf">Unforge</button><button class="pri" id="pWear">Wear</button>` : ''}</div>` : ''}</div>`);
  const close = () => { closeModal(); G.pause = 0; view.sel = null; };
  if (tab === 'main') { $('pRes').onclick = close; $('pBag').onclick = () => pauseModal('bag'); $('pBuild').onclick = () => pauseModal('build'); if ($('pJobs')) $('pJobs').onclick = () => pauseModal('jobs');
    bindVolume(modal); $('pRec').onclick = () => { close(); startRecall(); }; $('pAim').onclick = () => { S.settings.autoAim = !S.settings.autoAim; save(); pauseModal(); };
    $('pQuit').onclick = () => { if (NET.on) { bye(); alone(); RD.setFriend(null); } save(); close(); G.on = false; showTitle(); }; }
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
      ${sum.fee > sum.purse ? `<div class="lab">Sell to the guild to cover the rest</div>${sum.items.map(x => `<div class="sell ${sel.has(x.it.id) ? 'on' : ''}" data-sell="${x.it.id}">${pic(picOf(x.it), 'sm')}<span class="nm" style="color:${RARITY[x.it.rar].col}">${esc(x.it.name)}</span><span class="dim">${x.where === 'equip' ? 'worn' : x.where === 'egg' ? 'egg' : 'bag'}</span><span class="gold">${itemValue(x.it)}</span></div>`).join('') || '<div class="dim">You carry nothing to sell.</div>'}` : ''}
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
  <div class="row" style="margin-top:6px"><span style="width:78px">Numbers</span><button data-nums class="${S.settings.nums === false ? '' : 'on'}" style="min-width:52px">${S.settings.nums === false ? 'Off' : 'On'}</button></div></div>`;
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
  { const f = HK.on && HK.f; set('pal', 'h', !f); if (f) { set('palN', 't', f.name); set('palB', 'w', Math.round(f.hp * 100) + '%'); } }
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
  const roads = G.onStair && G.stair.home ? G.stair.next || [] : []; set('pressB', 'h', !roads.length); if (roads.length) set('pressB', 't', roads.length === 1 ? 'Press on to ' + REGIONS[roads[0]].name.replace(/^The /, 'the ') : 'Press on');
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
  if (HK.on && HK.f && HK.f.seen) { g.fillStyle = '#8affc8'; g.beginPath(); g.arc(ox + HK.f.x * k, oy + HK.f.z * k, 3, 0, 7); g.fill(); }
  if (G.P) { g.fillStyle = '#fff'; g.beginPath(); g.arc(ox + G.P.x * k, oy + G.P.z * k, 3, 0, 7); g.fill(); }
}
export function tickToasts() {
  const box = $('toasts'), most = innerHeight < 500 ? 2 : 3; while (S.toasts.length && view.screen !== 'run-return' && box.childElementCount < most) { const t = S.toasts.shift(); if (box.lastChild && box.lastChild.textContent === t.t) continue; const d = document.createElement('div'); d.className = 'plate ' + (t.kind || ''); d.textContent = t.t; box.appendChild(d); setTimeout(() => d.remove(), (t.kind === 'know' ? 5200 : 3500) * (S.toasts.length > 3 ? .6 : 1)); }
}
export function bindHud(h) { $('pauseB').onclick = () => { if (!G.pause) pauseModal(); }; $('stairB').onclick = () => { descend(); }; $('pressB').onclick = () => { const L = (G.stair && G.stair.next) || []; if (!L.length) return; G.pause = 1; const go = nx => { closeModal(); setOut(nx, REGIONS[nx].name, () => { G.pause = 0; pressOn(nx); }, extras()).then(() => { G.pause = 0; }); };
    if (L.length === 1) return go(L[0]);
    openModal(`<div class="box plate"><div class="hd"><h2>The road divides</h2><div class="dim">The guild takes its ${feeOf('finish') ? pct(feeOf('finish')) : 'share, which is nothing now,'} here and waits for you further on.</div></div><div class="bd">${L.map(k => `<button class="road" data-road="${k}">${land(k, 'wide')}<b>${REGIONS[k].name}</b><small>${REGIONS[k].blurb}</small></button>`).join('')}</div><div class="ft"><button id="roX">Stay a moment</button></div></div>`);
    on('[data-road]', 'click', e => go(e.currentTarget.dataset.road), modal); $('roX').onclick = () => { closeModal(); G.pause = 0; }; };
  for (const k of ['hp', 'mp']) $('pot' + (k === 'hp' ? 'Hp' : 'Mp')).parentElement.onpointerdown = e => { e.stopPropagation(); usePotion(k); }; }
