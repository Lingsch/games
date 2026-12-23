import { city } from './lib.mjs';
export default async T => {
  await city(T, 'ur6', 'Ur'); console.log(await T.js(() => { app.hud.panel(null); app.setSpeed(0); const G = app.G, b = G.S.b.find(b => b.k === 'harbour'), [x, y] = G.mid(b), w = (dx, dy) => { let k = 0; const [a, c] = G.size(b.k, b.r); for (let i = 0; i < (dx ? c : a); i++) if (G.L.t[(b.y + (dy > 0 ? c : dy < 0 ? -1 : i)) * G.n + b.x + (dx > 0 ? a : dx < 0 ? -1 : i)] === 1) k++; return k; }; app.view.tx = x; app.view.ty = y; app.view.zoom = 9; return JSON.stringify({ r: b.r, E: w(1, 0), N: w(0, 1), W: w(-1, 0), S: w(0, -1) }); })); await T.wait(1500); await T.shot('hb');
};
