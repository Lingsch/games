import { city } from './lib.mjs';
export default async T => { const { js, wait } = T; const s = await js(async () => { const m = await import('/mortar/js/ages/mills-folk.js'); return Object.keys(m.BEASTS).join(); }); console.log(s); await js(() => { const o = Object.prototype; }); await city(T, 'm6', 'Testing'); await wait(500); console.log(await js(() => app.town ? 'town' : 'no town')); };
