import {westPortrait} from './west-portraits.js';
// What everyone at the table looks like.
import { C, Brush, mural, canvas, pave, shade } from './kit.js';
import { bust } from './people.js';
import { P } from './props.js';

const K = C;
export const LOOKS = {
  ipuy: { bg: '#4a8ac8', skin: K.man, hair: 'wrap', old: 1, stubble: 1, collar: 0, nose: 2, hand: K.man },
  senu: { bg: '#e6ad95', skin: K.pale, hair: 'shaved', jowl: 9, lip: 2, chin: -3, collar: 0, wear: 'robe', hand: K.pale },
  baki: { bg: '#d2c6a9', skin: K.mandk, hair: 'curls', beard: 'full', nose: 4, browW: 3, band: K.brick, collar: 0, hand: K.mandk },
  kawit: { bg: '#8062ac', skin: K.woman, hair: 'bob', tips: K.gold, earring: K.turq, wear: 'dress', wearc: K.red, hand: K.woman },
  meru: { bg: '#9c9076', skin: K.man, hair: 'fringe', old: 2, beard: 'full', beardc: K.stone, nose: 6, droop: 4, collar: 0, wear: 'sash', wearc: K.dkstone, hand: K.man },
  merit: { bg: '#8f3f5b', skin: K.pale, hair: 'long', crown: 'cone', earring: K.gold, wear: 'dress', hand: K.pale },
  nebamun: { bg: '#f2e8cb', skin: K.man, hair: 'bob', nose: 2, wear: 'robe', collar: [K.lapis, K.gold, K.lapis], hand: K.man },
  paneb: { bg: '#322d28', skin: K.mandk, hair: 'shaved', beard: 'goat', scar: 1, collar: 0, wear: 'sash', hook: 3, hand: K.mandk },
  tiaa: { bg: '#4a3f78', skin: K.woman, hair: 'long', band: K.lime, wear: 'dress', wearc: K.dusk, collar: 0, droop: 2, hand: K.woman },
  huya: { bg: '#ecc264', skin: K.man, hair: 'curls', wear: 'robe', collar: [K.gold, K.red, K.gold], chin: 2, hand: K.man },
  sabu: { bg: '#c9603f', skin: K.mandk, hair: 'shaved', jowl: 11, stubble: 1, nose: 3, browW: 3.4, collar: 0, hand: K.mandk },
  nefer: { bg: '#55b8aa', skin: K.woman, hair: 'long', crown: 'lotus', earring: K.gold, wear: 'dress', wearc: K.turq, hand: K.woman },
  djau: { bg: '#1c2552', skin: K.man, hair: 'wrap', cloth: K.blue, old: 1, beard: 'goat', beardc: K.stone, collar: 0, nose: 3, hand: K.man },
  amenia: { bg: '#a4ab6b', skin: K.woman, hair: 'bob', band: K.turq, wear: 'dress', wearc: K.violet, hand: K.woman },
  khety: { bg: '#b23a24', skin: K.man, hair: 'curls', crown: 'helm', scar: 1, stubble: 1, chin: 2, collar: [K.red, K.ink, K.gold], hand: K.man },
  sennedjem: { bg: '#5b5048', skin: K.mandk, hair: 'wrap', cloth: K.brick, old: 1, hook: 4, nose: 4, collar: 0, hand: K.mandk },
  kenna: { bg: '#a9cfd6', skin: K.man, hair: 'wrap', cloth: K.turq, earring: K.gold, beard: 'goat', collar: 0, hand: K.man },
  pashed: { bg: '#ecd49b', skin: K.man, hair: 'curls', band: K.gold, nose: 4, collar: [K.turq, K.red, K.lapis], hand: K.man },
  roma: { bg: '#e6ad95', skin: K.man, hair: 'shaved', wear: 'leopard', chin: -2, lip: 1, collar: [K.gold, K.lapis, K.gold], hand: K.man },
  userhat: { bg: '#86ac5f', skin: K.man, hair: 'bob', hook: 5, nose: 5, jowl: 4, wear: 'robe', collar: [K.gold, K.gold, K.red], hand: K.man },
  tuya: { bg: '#d2c6a9', skin: K.mandk, hair: 'wrap', old: 1, wear: 'dress', earring: K.gold, collar: [K.red, K.bone, K.red], hand: K.mandk },
  tamit: { bg: '#d6a04a', skin: K.woman, hair: 'long', tips: K.gold, band: K.gold, earring: K.gold, wear: 'dress', wearc: K.ink, hand: K.woman },
  hori: { bg: '#4a8ac8', skin: K.man, hair: 'none', crown: 'blue', chin: 3, wear: 'sash', wearc: K.lapis, collar: [K.lapis, K.gold, K.red], hand: K.man },
  ankhu: { bg: '#232323', skin: K.pale, hair: 'shaved', hook: 2, chin: 3, nose: 3, collar: 0, wear: 'robe', wearc: K.black, hand: K.pale },
  iti: { bg: '#e3a93a', skin: K.man, hair: 'wrap', cloth: K.gold, jowl: 3, old: 1, collar: 0, hand: K.man },
  henut: { bg: '#2f7d55', skin: K.mandk, hair: 'long', crown: 'uraeus', earring: K.gold, wear: 'dress', wearc: K.reed, hand: K.mandk },
  neshi: { bg: '#24449c', skin: K.mandk, hair: 'curls', beard: 'full', band: K.red, earring: K.gold, wear: 'robe', wearc: K.red, collar: 0, hand: K.mandk },
  bunefer: { bg: '#c94f2c', skin: K.woman, hair: 'bob', crown: ['cone', 'lotus'], earring: K.gold, wear: 'dress', wearc: K.lime, hand: K.woman },
  naunakht: { bg: '#6d2442', skin: K.pale, hair: 'bob', hairc: K.grey, old: 2, hook: 4, earring: K.gold, wear: 'robe', wearc: K.wine, collar: [K.gold, K.wine, K.gold], hand: K.pale },
  djehuti: { bg: '#55b8aa', skin: K.man, hair: 'shaved', beard: 'goat', nose: 3, browW: 3, wear: 'robe', collar: [K.turq, K.gold, K.turq], hand: K.man },
  // Slap's gatekeepers
  sobek: { bg: '#2b7d78', beast: 'crocodile', crown: 'plumes', body: K.green, hand: K.green },
  bastet: { bg: '#e3a93a', beast: 'cat', crown: 'band', hairc: K.turq, body: K.woman, hand: K.black },
  khepri: { bg: '#ecc264', special: 'scarab', hand: K.lapis },
  taweret: { bg: '#c9603f', beast: 'hippo', crown: 'horns', hairc: K.ink, body: K.turq, hand: K.turq },
  serket: { bg: '#8f3a22', skin: K.woman, hair: 'long', crown: 'scorpion', earring: K.gold, wear: 'dress', wearc: K.red, hand: K.woman },
  wepwawet: { bg: '#a9cfd6', beast: 'jackal', c: '#6f6555', hairc: K.lapis, crown: 'uraeus', hand: K.grey },
  babi: { bg: '#b23a24', beast: 'baboon', hair: 'mane', hairc: K.stone, collar: 0, body: K.grey, hand: K.grey },
  heket: { bg: '#4a8ac8', beast: 'frog', hairc: K.lapis, body: K.reed, hand: K.reed },
  khnum: { bg: '#b86a4e', beast: 'ram', crown: 'atef', hairc: K.ink, hand: K.man },
  nephthys: { bg: '#4a3f78', skin: K.woman, hair: 'long', crown: 'house', earring: K.gold, wear: 'dress', wearc: K.violet, hand: K.woman },
  sekhmet: { bg: '#74301d', beast: 'lioness', crown: 'disc', hairc: K.red, roar: 1, body: K.woman, wear: 'dress', wearc: K.red, hand: K.ochre },
  set: { bg: '#322d28', beast: 'set', hairc: K.red, hand: K.rust },
  medjed: { bg: '#8062ac', special: 'medjed', hand: K.lime },
  geb: { bg: '#4c7438', skin: K.green, hair: 'bob', crown: 'goose', beard: 'false', collar: [K.brick, K.gold, K.brick], hand: K.green },
  apep: { bg: '#0f0d14', beast: 'serpent', hair: 'none', c: K.wine, body: K.wine, grin: 1, collar: 0, hand: K.wine },
  ammit: { bg: '#5a1d36', special: 'ammit', hand: K.ochre },
  osiris_boss: { bg: '#1c2552', skin: K.green, hair: 'none', crown: 'atef', beard: 'false', wear: 'wraps', hand: K.green },
  // Lie's gatekeepers
  nosey: { bg: '#86ac5f', skin: K.man, hair: 'bob', nose: 20, hook: 6, droop: 6, collar: [K.green, K.gold, K.green], hand: K.man },
  bonebreaker: { bg: '#5a1d36', beast: 'bull', hairc: K.ink, crown: 'band', body: K.brick, hand: K.brick },
  whiteteeth: { bg: '#d2c6a9', beast: 'hyena', hairc: K.wine, body: K.sand, hand: K.sand },
  farstrider: { bg: '#ecd49b', beast: 'hare', hairc: K.lapis, crown: 'band', body: K.sand, hand: K.sand },
  questioner: { bg: '#4a3f78', beast: 'vulture', hairc: K.ink, body: K.rose, hand: K.rose },
  shades: { bg: '#0f1430', skin: '#2d2a33', hair: 'none', crown: 'hood', crownc: '#1a1626', browc: K.lilac, iris: K.violet, collar: 0, wear: 'robe', wearc: '#1a1626', hand: '#2d2a33' },
  blood: { bg: '#74301d', beast: 'lioness', c: K.red, hairc: K.ink, body: K.red, roar: 1, hand: K.red },
  behind: { bg: '#4c7438', special: 'behind', hand: K.dead },
  fire: { bg: '#322d28', special: 'fire', hand: K.black },
  doorkeeper: { bg: '#b98128', beast: 'turtle', hairc: K.ink, crown: 'key', body: K.reed, hand: K.reed },
  quiet: { bg: '#4a8ac8', skin: K.pale, hair: 'none', crown: 'hood', crownc: K.lime, wear: 'robe', collar: 0, hand: K.pale },
  twins: { bg: '#ecc264', special: 'twins', hand: K.man },
  swallower: { bg: '#2b7d78', beast: 'hippo', c: '#7d5a8c', hairc: K.ink, body: '#7d5a8c', hand: '#7d5a8c' },
  weigher: { bg: '#24449c', beast: 'baboon', hair: 'long', hairc: K.lapis, crown: 'scales', body: K.grey, hand: K.grey },
  maat_boss: { bg: '#e9bd5a', skin: K.woman, hair: 'long', crown: 'feather', earring: K.gold, wear: 'dress', wearc: K.red, hand: K.woman },
  anubis_boss: { bg: '#1c2552', beast: 'jackal', hairc: K.lapis, crown: 'uraeus', hand: K.black },
  fortytwo: { bg: '#322d28', special: 'fortytwo', hand: K.man },
};
const tall = o => { const c = [].concat(o.crown || []); return c.some(k => ['plumes', 'atef', 'double', 'horns', 'house', 'disc', 'feather', 'scorpion', 'goose', 'key', 'scales', 'white', 'reeds', 'moon'].includes(k)) || o.special === 'fire' || o.beast === 'hare'; };
// Portrait in a painted niche. w,h in pixels.
export function portrait(x, w, h, id, mood = {}, o = {}) {
  if (o.game==='cheat') return westPortrait(x,w,h,id,mood,o);
  const L = LOOKS[id] || LOOKS.ipuy, u = 100, uh = h / w * 100, px = w / 100;
  x.save(); x.scale(px, px);
  if (o.bg !== 0) { x.fillStyle = o.plain ? '#3a332b' : L.bg; x.fillRect(0, 0, u, uh); const g = x.createLinearGradient(0, 0, 0, uh); g.addColorStop(0, 'rgba(0,0,0,.26)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, u, uh); }
  const s = tall(L) ? .8 : .96;
  mural(x, u, uh, px, id, a => { a.lw = o.lw || 1.9; a.at(47, uh - 54 * s, s, 0, b => { b.k = s; bust(b, L, mood); }, o.flip); }, { wear: o.wear ?? .28, grain: .45 });
  x.restore();
}
export function handArt(w, color, flip) { const c = canvas(w, w * 1.1), x = c.getContext('2d'); x.scale(w / 100, w / 100); const a = new Brush(x, 2.4); a.at(48, 54, .98, 0, b => P.hand(b, { c: color }), flip); return c; }
