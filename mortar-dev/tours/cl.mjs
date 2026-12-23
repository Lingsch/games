// the three other cities of 500 AD: a new city, a town and a big city. O=place letters, P=which pictures
import { city } from './lib.mjs'; import { fresh } from './lk.mjs';
const N = { r: ['rav', 'ravenna', 'Classe'], c: ['cte', 'ctesiphon', 'Dastagird'], l: ['luo', 'luoyang', 'Mengjin'] };
export default async T => {
  const { js, shot, wait } = T, only = process.env.O || 'rcl', P = process.env.P || 'nab';
  for (const k of only) {
    const [s, place, name] = N[k]; if (P.includes('n')) { await fresh(T, 'const', place, 'purple dome'); await js(() => { app.setSpeed(0); app.view.zoom = 17; }); await wait(1200); await shot('cl_new_' + s); await js(() => { app.view.zoom = app.view.maxZoom; app.view.tx = app.G.n * .5; app.view.ty = app.G.n * .5; }); await wait(1200); await shot('cl_far_' + s); }
    if (P.includes('a')) { await city(T, `c_${s}9`, name); await js(() => { app.setSpeed(1); app.hud.panel(null); const c = app.G.L.start; app.view.tx = c.x; app.view.ty = c.y; app.view.zoom = 16; }); await wait(3500); await shot('cl_9_' + s); }
    if (P.includes('b')) { await city(T, `c_${s}20`, name); await js(() => { app.setSpeed(1); app.hud.panel(null); const c = app.G.L.start; app.view.tx = c.x; app.view.ty = c.y; app.view.zoom = 21; }); await wait(4500); await shot('cl_20_' + s); await js(() => { app.view.zoom = 34; }); await wait(1500); await shot('cl_20far_' + s); }
  }
};
