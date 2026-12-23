import { city } from './lib.mjs';
export default async T => { const { shot, wait, js } = T; await city(T, 'late'); await js(() => { const G = app.G, h = G.S.b.find(b => b.k === 'hearth'); G.S.ideas.wolf = true; app.view.tx = h.x + .5; app.view.ty = h.y - .5; app.view.zoom = 8; app.setSpeed(1); G.S.t = Math.floor(G.S.t) + .2; }); await wait(9000); await shot('x1'); };
