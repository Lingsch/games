// The collection, the draws and the list of cities. Shared by every age.
import { FX, RAR, ageOf } from './things.js';
import { CAVES } from './ages/caves.js'; import { SUMER } from './ages/sumer-game.js';
import { rng, hash } from './util.js';
export const SLOTS = 8, KEYS = ['mortar-meta', ...Array.from({ length: SLOTS }, (_, i) => 'mortar-c' + (i + 1))];
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { } } };
export { store };
export const AGES = [['caves', 'The Cave Age', 'The Ice Age'], ['sumer', 'Sumer', '2600 BC'], ['rome', 'Ancient Rome', '100 AD'], ['const', 'Constantinople', '500 AD'], ['cordoba', 'Moorish Spain', '1000 AD'], ['eliz', 'The Elizabethans', '1580'], ['mills', 'Industrial Revolution', '1810'], ['victoria', 'The Victorians', '1870'], ['1920', 'The Roaring Twenties', '1920s'], ['1930', 'The Thirties', '1930s'], ['1940', 'The Forties', '1940s'], ['1950', 'The Fifties', '1950s'], ['1960', 'The Sixties', '1960s'], ['1970', 'The Seventies', '1970s'], ['1980', 'The Eighties', '1980s'], ['1990', 'The Nineties', '1990s'], ['2000', 'The Two Thousands', '2000s'], ['2010', 'The Twenty Tens', '2010s'], ['2020', 'The Twenty Twenties', '2020s'], ['2050', 'The Space Race', '2050s']];
export const BUILT = { caves: CAVES, sumer: SUMER };
export const DRAWS = {
  ages: { n: 'Ages', ic: 'clock', d: 'New ages, and new places for ages you own.', sure: 'a new age', odds: [['A new age', .05], ['A place', .60], ['A decoration', .35]] }, decor: { n: 'Decorations', ic: 'flower', d: 'Things to put up for beauty.', sure: 'one of the finest', odds: [['Finest', .05], ['Fine', .25], ['Ordinary', .70]] }, special: { n: 'Special buildings', ic: 'works', d: 'Rare buildings with a real bonus. One of each to a city.', sure: 'one of the finest', odds: [['Finest', .05], ['Fine', .25], ['Ordinary', .70]] }, looks: { n: 'New looks', ic: 'paint', d: 'Another style for every home in a city.', sure: 'a fine look or better', odds: [['Finest', .05], ['Fine', .25], ['Ordinary', .70]] }, gifted: { n: 'Gifted people', ic: 'star', d: 'People who bring their gift to one city at a time.', sure: 'one of the finest', odds: [['Finest', .05], ['Fine', .25], ['Ordinary', .70]] }
};
export const PRICE = 100, PACK = 1000, SURE = 15;
const lists = { decor: () => Object.keys(FX.b).filter(k => FX.b[k].coll === 'decor' && !FX.b[k].free), special: () => Object.keys(FX.b).filter(k => FX.b[k].coll === 'special'), looks: () => Object.keys(FX.looks), gifted: () => Object.keys(FX.gifted) }, rarOf = (d, k) => d === 'looks' ? FX.looks[k][1] : d === 'gifted' ? FX.gifted[k].rar : FX.b[k].rar;
export class Meta {
  constructor() { let m = null; this.in = (d, l) => l.filter(k => this.m.own.ages.includes(ageOf(d, k)) || (this.m.own[d] || []).includes(k)); try { m = JSON.parse(store.get('mortar-meta')); } catch { } this.m = Object.assign({ v: 1, keys: 0, tokens: 0, own: { ages: ['caves'], places: ['caves.valley'], decor: [], special: [], looks: [], gifted: [] }, pity: {}, cities: [], set: { sound: 1, music: 1, gfx: 1, grid: 1, notes: 1 }, rs: (Math.random() * 1e9) | 0, seen: {}, earned: 0 }, m || {}); }
  // a place you have already settled in another city pays a quarter
  again(S) { const d = this.m.done?.[S.age + '.' + S.place]; return !!d && d !== S.uid; }
  settled(S) { (this.m.done ||= {})[S.age + '.' + S.place] ||= S.uid || 'x'; this.save(); }
  save() { store.set('mortar-meta', JSON.stringify(this.m)); }
  has(d, k) { return this.m.own[d].includes(k); }
  freeSlot() { for (let i = 1; i <= SLOTS; i++) if (!this.m.cities.some(c => c.id === i)) return i; return 0; }
  earn(n) { this.m.keys += n; this.m.earned += n; this.save(); }
  // one draw. Returns { d, k, rar, dup, back }
  one(d, R, forced) {
    const m = this.m, p = m.pity[d] = (m.pity[d] || 0) + 1, r = R(); if (d === 'ages') {
      if (forced || p >= SURE || r < .05) { m.pity.ages = 0; const open = AGES.filter(a => BUILT[a[0]] && !this.has('ages', a[0])); if (open.length) { const a = R.pick(open); m.own.ages.push(a[0]); const f = Object.keys(BUILT[a[0]].places)[0]; m.own.places.push(a[0] + '.' + f); return { d: 'age', k: a[0], rar: 4 }; } m.tokens++; return { d: 'token', k: 'token', rar: 4 }; }
      if (r < .65) { const l = m.own.ages.flatMap(a => Object.keys(BUILT[a]?.places || {}).map(q => a + '.' + q)).filter(q => !this.has('places', q)); if (l.length) { const k = R.pick(l); m.own.places.push(k); return { d: 'place', k, rar: 3 }; } } d = 'decor'; m.pity.ages = p; return this.item('decor', R, 0);
    }
    return this.item(d, R, forced || p >= SURE ? (d === 'looks' ? 2 : 3) : 0, d);
  }
  item(d, R, min, pd) { const r = R(), rar = Math.max(min, r < .05 ? 3 : r < .30 ? 2 : 1), l0 = this.lists(d); let l = l0.filter(k => rarOf(d, k) === rar); if (!l.length) l = l0.filter(k => rarOf(d, k) >= rar); if (!l.length) l = l0; const fresh = l.filter(k => !this.has(d, k)), k = min >= 2 && fresh.length ? R.pick(fresh) : R.pick(l), q = rarOf(d, k); if (pd && q >= (d === 'looks' ? 2 : 3)) this.m.pity[pd] = 0; if (this.has(d, k)) { const back = [0, 20, 40, 70][q]; this.m.keys += back; return { d, k, rar: q, dup: 1, back }; } this.m.own[d].push(k); return { d, k, rar: q }; }
  pull(d, pack) { const c = pack ? PACK : PRICE, m = this.m; if (m.keys < c) return null; m.keys -= c; const R = rng(m.rs), out = [], n = pack ? 11 : 1; for (let i = 0; i < n; i++) out.push(this.one(d, R, pack && i === n - 1 && !out.some(o => d === 'ages' ? o.rar === 4 : !o.dup && o.rar >= (d === 'looks' ? 2 : 3)))); m.rs = R.get(); this.save(); return R.mix(out).sort((a, b) => a.rar - b.rar || (a.dup || 0) - (b.dup || 0)); }
  useToken() { const m = this.m, open = AGES.filter(a => BUILT[a[0]] && !this.has('ages', a[0])); if (!m.tokens || !open.length) return null; const R = rng(m.rs), a = R.pick(open); m.rs = R.get(); m.tokens--; m.own.ages.push(a[0]); m.own.places.push(a[0] + '.' + Object.keys(BUILT[a[0]].places)[0]); this.save(); return { d: 'age', k: a[0], rar: 4 }; }
  // what a draw can give: the things of every age you own
  lists(d) { return this.in(d, lists[d]()); }
  nextAges() { return AGES.filter(a => BUILT[a[0]] && !this.has('ages', a[0])); }
}
