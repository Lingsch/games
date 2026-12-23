// Stars Beneath, Build 14: things to ride. A stable-hand in each new port sells what the place has; the raids now and then give up something better.
import { S, X, chat } from './core.js';
import * as Loot5 from './loot5.js';
import * as Game from './game.js';
import * as UI from './ui.js';
import { kind, live } from './herd13.js';
import * as Rep from './rep6.js';
// key: [name, body, colours, size, how high you sit (about two thirds of the way up its back, less half a metre), speed, { zone, price, lvl } or { raid }, what is said about it]
export const RIDES = {
  mount_hound: ['Dust Hound', 'c_hound', ['#a8603a', '#e0b88a', '#3d2c3e', '#ffb03a'], 1.55, 0.65, .7, { zone: 'sunder', price: 120, lvl: 8 }, 'It has decided that you are part of its pack. You were not asked.'],
  mount_drifter: ['Market Drifter', 'c_floater', ['#8a6a9a', '#d8b8e0', '#4a3a5a', '#ffd88a'], 1.35, 1.55, .75, { zone: 'city', price: 160, lvl: 8 }, 'A slow and dignified animal, bred for carrying flowers.'],
  mount_ash: ['Ash Grazer', 'c_grazer', ['#5a4a4a', '#a87a5a', '#2a2226', '#ff7a3a'], 1.3, 0.32, .72, { zone: 'hollow', price: 140, lvl: 8 }, 'It eats slag, and it is always warm to sit on.'],
  mount_hull: ['Hull Skitter', 'c_skitter', ['#8a90a0', '#d8d0f0', '#4a5060', '#5affd8'], 1.9, 0.72, .8, { zone: 'grave', price: 400, lvl: 15 }, 'It will walk up a wall if you let it.'],
  mount_gust: ['Rope-Broken Gale', 'c_gale', ['#e8b04a', '#f0e0c0', '#8a3a5a', '#8dffe0'], 1.15, 0.82, .9, { zone: 'skerry', price: 900, lvl: 20 }, 'The rope-walkers raise them from the egg. It keeps close to the ground for your sake.'],
  mount_reef: ['Young Tidewalker', 'c_tidewalker', ['#8a9ab0', '#d8c8b8', '#e8806a', '#8affea'], .62, 0.8, .88, { zone: 'tide', price: 900, lvl: 20 }, 'It kneels when it hears a child laugh.'],
  mount_hart: ['Hand-raised Ironhart', 'c_ironhart', ['#8a969c', '#3a3438', '#b8603a', '#ffc86a'], 1.12, 0.73, .92, { zone: 'thole', price: 900, lvl: 20 }, 'The foresters found it beside a stump. It rings a little when it runs.'],
  mount_lantern: ['Tame Lantern Walker', 'c_lure', ['#4a5078', '#8a9ac8', '#2a2e4a', '#ffc86a'], .8, 0.76, .95, { zone: 'night', price: 1600, lvl: 25 }, 'Corin says that this one was brought up on soup. It carries its own light, and it means no harm by it.'],
  mount_spindle: ['Unsettled Account', 'c_ray', ['#24242e', '#4a4a5a', '#c8b070', '#fff0c0'], 1.5, 1.16, 1, { raid: 'r_lamp' }, 'It was built to count. It would rather fly.'],
  mount_fledge: ['Orphaned Herald', 'c_ray', ['#1a1420', '#3a2a4a', '#8a5ac8', '#ffffff'], 1.5, 1.16, 1, { raid: 'r_nest' }, 'It has never eaten a star, and it follows you everywhere. You had better keep it fed.'],
  mount_keel: ['Cask-lit Worm', 'c_worm', ['#9a7a8a', '#e8a8a0', '#4a4458', '#ffd88a'], 1.35, 0.15, .95, { raid: 'r_keel' }, 'It goes where it is warm. It has decided that you are warm.'],
};
export function addRide(key, [name, art, col, size, seat, spd, from, txt]) { kind(key, live(art, col, size)); Loot5.COLLECT[key] = { type: 'mount', name, kind: key, spd, ride: seat, scale: 1, from: from.raid || 'shop', desc: txt, sold: from.zone ? from : null }; RIDES[key] = RIDES[key] || [name, art, col, size, seat, spd, from, txt]; }
for (const k in RIDES) addRide(k, RIDES[k]);
const forSale = z => Object.entries(Loot5.COLLECT).filter(([, c]) => c.type === 'mount' && c.sold?.zone === z);
X.talk.push((k, n, api) => { const L = forSale(S.zone); if (!L.length || !n?.vendor) return null; return [['▸ Is there anything here that I could ride?', () => { api.close(); openStable(); }, 'hl']]; });
export function openStable() { UI.openSheet('Rides', body => { body.innerHTML = ''; for (const [k, c] of forSale(S.zone)) { const own = Loot5.owned(k), low = (S.hero?.lvl || 1) < c.sold.lvl, d = document.createElement('div'); d.className = 'card'; d.style.textAlign = 'left'; d.innerHTML = `<b>${c.name}</b> <span class="dim">· ${Math.round(c.spd * 100)}% faster than walking</span><p style="margin:4px 0 8px">${c.desc}</p>`; const b = document.createElement('button'); b.className = 'pri'; b.style.width = '100%'; b.disabled = own || low || S.gold < c.sold.price; b.textContent = own ? 'It is yours' : low ? `You can have it at level ${c.sold.lvl}` : `Buy it for ${c.sold.price} credits`; b.onclick = () => { if (own || low || S.gold < c.sold.price) return; S.gold -= c.sold.price; Loot5.collect(k); S.ext.mount = k; chat('sys', null, `${c.name} is yours. The ride button is beside your potions.`); Game.save(); UI.refreshSheet(); }; d.appendChild(b); body.appendChild(d); } }); }
// which of them to ride
X.book.push(['rides', 'Rides', body => { const { el, esc, toast, refreshSheet } = X.ui; body.appendChild(el('<p class="dim" style="margin:0 0 6px">Choose what you ride. The button beside your potions calls it.</p>')); for (const k of Rep.mounts()) { const c = Loot5.COLLECT[k], on = S.ext.mount === k, row = el(`<div class="who"><div><b>${esc(c.name)}</b> <small>${Math.round(c.spd * 100)}% faster${c.desc ? ' · ' + esc(c.desc) : ''}</small></div><button class="${on ? 'on' : ''}">${on ? Rep.riding() ? 'Get off' : 'Ride' : 'Choose'}</button></div>`); row.querySelector('button').onclick = () => { if (!on) { S.ext.mount = k; if (Rep.riding()) Rep.dismountAll(); refreshSheet(); return; } const m = Rep.mount(); if (m) toast(m); refreshSheet(); }; body.appendChild(row); } }, () => Rep.mounts().length > 0]);
X.kill.push(m => { if (!m.raidBoss) return; for (const k in RIDES) if (RIDES[k][6].raid === S.zone && !Loot5.owned(k) && X.raidLast(m) && Math.random() < .12) Loot5.collect(k); });
X.raidLast = m => { const L = S.ents.filter(e => e.raidBoss && !e.dead && !e.remove); return !L.length; };
