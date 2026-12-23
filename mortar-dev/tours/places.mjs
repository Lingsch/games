import { city } from './lib.mjs';
export default async T => { const { shot, wait, js } = T; let i = 1; for (const [c, z] of [['steppe', 17], ['shore', 17], ['red', 17]]) { await city(T, c); await js(z => { const G = app.G, h = G.S.b.find(b => b.k === 'hearth'); app.view.tx = h.x + 1; app.view.ty = h.y; app.view.zoom = z; }, z); await wait(2500); await shot('w' + i++); } };
