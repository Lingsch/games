// Stars Beneath: what things are called when a world wants one. Each function gives a description (look/props.js) that the world files put
// down like any other shape. A house, a lamp or a dome looks like the world it is on.
import { prop } from '../look/props.js';
import { world } from './world.js';
export { prop };
// per world: the second colour, what glows, how wide and deep its two sizes of house were made
const ST = {
  moon: { key: 'moon', dark: '#5a5a60', glow: '#8dffef', m: [8, 5], l: [11, 6], lamp: '#ffd890' }, sunder: { key: 'sunder', dark: '#8a7a62', glow: '#ffcf8a', m: [8, 5], l: [11, 6], lamp: '#ffc88a' },
  fort: { key: 'fort', dark: '#4a5058', glow: '#6ad8ff', m: [8, 5], l: [11, 6], lamp: '#bfe6ff' }, city: { key: 'city', dark: '#8a98a8', glow: '#ffe9a0', m: [8, 5], l: [12, 7], lamp: '#ffe9c0' },
  cinder: { key: 'cinder', dark: '#26262e', glow: '#ff3a2a', m: [8, 5], l: [11.5, 6.5], lamp: '#ff8a5a' }, hollow: { key: 'hollow', dark: '#4a4438', glow: '#ffcf6a', m: [9, 5], l: [12, 7], lamp: '#ffd08a' },
  front: { key: 'front', dark: '#34383e', glow: '#ffcf8a', m: [8, 5], l: [12, 7], lamp: '#ffd8a0' }, grave: { key: 'grave', dark: '#5a4a44', glow: '#5affd8', m: [8, 5], l: [12, 7], lamp: '#8dffe0' },
};
export const sets = ST;      // later worlds add their own
export const style = () => ST[world.zone] || ST.moon;
export const hab = (w = 7, d = 5, col = '#b8a888', trim = '#c8782a') => { const s = style(), big = w > 9.2, M = big ? s.l : s.m; return prop(`hab_${s.key}_${big ? 'l' : 'm'}`, [s.col || col, s.dark, trim, s.glow], { sx: w / M[0], sy: big ? 1 : Math.min(1.08, .5 + .5 * w / M[0]), sz: d / M[1] }); };
export const dome = (r = 4, col = '#c8c0a8') => { const s = style(); return s.key === 'fort' ? prop('chapel', [col, '#6a7480', '#d8b24a', '#ffe9a0'], { size: r / 4.4 }) : s.key === 'moon' ? prop('dome_moon', [col, s.dark, '#c8782a', s.glow], { size: r / 3.4 }) : prop('dome_sunder', [col, s.dark, '#c8542a', s.glow], { size: r / 3.5 }); };
const MAST = { moon: ['#c86a3a', '#8a8f96'], sunder: ['#c8b898', '#a83a2a'], fort: ['#8a96a4', '#2e5a9e'], city: ['#e8e4d8', '#d8b24a'], cinder: ['#34343e', '#8a1a24'], hollow: ['#e8a03a', '#4a4a44'], front: ['#5a6068', '#8a8f96'], grave: ['#8a84a0', '#5a5470'] };
export const mast = () => { const [a, b] = style().mast || MAST[style().key] || MAST.moon; return prop('mast', [a, b, b, '#ff4a3a']); };
export const lamp = () => { const s = style(); if (s.pole === 'lamp') return prop(s.lampArt, s.lampC, { lampCol: s.lamp }); return prop('lamp_moon', [s.pole ? s.pole : s.key === 'cinder' ? '#34343e' : s.key === 'city' ? '#e8e4d8' : s.key === 'grave' ? '#8a84a0' : '#8a8f96', s.dark, s.key === 'city' ? '#d8b24a' : '#c8782a', s.lamp], { lampCol: s.lamp }); };
const CR = { moon: ['#8a9aa0', '#c8782a'], sunder: ['#b8a078', '#a83a2a'], fort: ['#5a7a9a', '#e8e2d0'], city: ['#c8ccd4', '#2e5a9e'], cinder: ['#4a4650', '#c0392b'], hollow: ['#7a7a5a', '#e8a03a'], front: ['#6a7058', '#d8b24a'], grave: ['#8a7a8a', '#e8c86a'] };
export const crate = () => { const s = style(), [a, t] = s.crate || CR[s.key] || CR.moon; return prop(['crate', 'crate', 'crate', 'drum', 'stack'], [a, s.dark, t, s.glow], { size: .95 }); };
export const box = () => { const s = style(), [a, t] = s.crate || CR[s.key] || CR.moon; return prop('crate', [a, s.dark, t, s.glow]); };
// the three captains' ships, and everybody else's
export const SHIPS = { second: ['#a89a88', '#5a5a5e', '#c8682a', '#6ad8ff'], vigil: ['#dce4ec', '#5a6a7a', '#2e5a9e', '#8ae0ff'], even: ['#2c2c38', '#4a4450', '#8a1a24', '#ff3a3a'] };
export const shipKey = hull => !hull || hull === '#8a8e96' ? 'second' : hull === '#c8d0d8' ? 'vigil' : hull === '#2c2c34' ? 'even' : 'haul';
export const ship = (hull, trim = '#c8782a', o = {}) => { const k = shipKey(hull); return prop('ship_' + k + (o.fly ? '_f' : ''), SHIPS[k] || [hull, '#4a4a48', trim, '#ffcf6a'], o); };
// what rooms are walled with
export const WALLS = { ship: { art: 'wall_ship', c: ['#a89c8a', '#5a5a5e', '#c8682a', '#ffcf6a'] }, station: { art: 'wall_station', c: ['#8a98a8', '#4a5562', '#3a7ab8', '#6ad8ff'] }, wreck: { art: 'wall_wreck', c: ['#6a727a', '#3e444c', '#8a5a3a', '#ffffff'] }, grown: { art: 'wall_grown', c: ['#8a84a0', '#5a5470', '#e8c86a', '#5affd8'] }, rock: { art: 'wall_rock', c: ['#6a6a5a'], rock: true } };
export const PIECES = { light: c => prop('ceil_light', ['#8a9098', '#4a5058', '#c8782a', c || '#ffe0a0'], { lampCol: c || '#ffe0a0' }), post: (a = '#4a5058', g = '#6ad8ff') => prop('post_in', [a, a, a, g]) };
// stones and plants, one row for each world: how they are coloured
export const R = {
  moon: { rock: prop(['rock_moon_c', 'rock_moon_c', 'rock_moon_a', 'rock_moon_c', 'rock_moon_a', 'rock_moon_b'], ['#b88a5a', '#96704e'], { size: .95 }), spire: prop('spire_moon', ['#8ad0c8', '#96704e', null, '#bafff0']), pod: prop('plant_moon_a', ['#8a9a5a', null, '#d87a8a', '#ffe07a']), tuft: prop('plant_moon_b', ['#c86a5a', '#8a7a5a', '#e8c06a', '#ffe07a']) },
  sunder: { rock: prop(['rock_sunder_b', 'rock_sunder_a', 'rock_sunder_b', 'rock_sunder_a'], ['#d8b088', '#b8885a']), cactus: prop(['plant_sunder_a', 'tree_sunder', 'plant_sunder_a'], ['#7aa86a', '#8a6a4a', '#f8e8c0', '#ffd86a']), bone: prop('bits_sunder', ['#e8e0cc']), glass: prop('glass_sunder', ['#8ad8c8', '#c89a6a', null, '#c8fff0']) },
  fort: { rock: prop(['rock_fort_b', 'rock_fort_a', 'rock_fort_b'], ['#a8d0e8', '#5a626c', null, '#bfe6ff']), tree: prop(['tree_fort', 'tree_fort', 'plant_fort_a'], ['#c8dcf0', null, '#8ab8e0', '#9ae8ff']), ice: prop('rock_fort_a', ['#a8d0e8', null, null, '#bfe6ff']) },
  city: { tree: prop(['tree_city', 'tree_city', 'tree_city', 'plant_city_a'], ['#5ab88a', '#8a7a9a', '#c8f0a8', '#ffe9a0']), flower: prop('plant_city_a', ['#f0a8d8', '#5a9a6a', null, '#ffe9a0']) },
  cinder: { shard: prop('rock_cinder_a', ['#2c2a34']), slag: prop(['rock_cinder_b', 'rock_cinder_c', 'rock_cinder_c', 'vent_cinder'], ['#2c2a34', '#4a4044']), plant: prop(['plant_cinder_a', 'tree_cinder', 'plant_cinder_a'], ['#e8582a', '#4a3438', null, '#ffc84a']) },
  hollow: { rock: prop(['rock_hollow_b', 'rock_hollow_a', 'rock_hollow_b'], ['#d8c84a', '#5a5a48', null, '#e8ff5a']), plant: prop(['tree_hollow', 'plant_hollow_a', 'plant_hollow_a'], ['#c87a4a', '#7a7a5a', '#e8d89a', '#b8ff5a']) },
  front: { rock: prop(['rock_front_a', 'rock_front_a', 'tankwreck'], ['#4a5a70', '#5a4e40', '#e8e2d0']), snag: prop('snag', [null, '#3a322a']), tree: prop('tree_front', ['#3a8a6a', '#5a4a5a', '#8ae0c0', '#8dffef']) },
  grave: { bell: prop('bellstalk', ['#b87ae8', '#4a5a68', null, '#ffe0ff']), reed: prop('reed', ['#c8b0e0', '#5a5470', null, '#5affd8']), rock: prop('rock_grave_a', ['#c87ad8', '#5a5468', '#5ad8c8']) },
};
