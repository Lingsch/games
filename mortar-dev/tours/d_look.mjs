// Chicago on screen: a test town from above at a few distances, by day and by night. C town, N name, Z zooms
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env, n = e.N || 'p'; await city(T, e.C || 'd14', 'Chicago'); await js(() => { app.setSpeed(0); app.hud.panel(null); });
  const run = (s, k = 1) => js((s, k) => { const v = app.view, r = v.r, R = r.render; r.render = () => {}; for (let i = 0; i < s * 20; i++) { app.town.step(.05, k, 0); v.draw(.05, .12); } r.render = R; }, s, k);
  for (const [i, z] of (e.Z || '26,14,8').split(',').entries()) { await js((z, x, y, hr) => { const S = app.G.S, c = app.G.L.start; app.view.zoom = z; app.view.tx = c.x + x; app.view.ty = c.y + y; app.light(1, true); }, +z, +(e.X || 0), +(e.Y || 0)); await run(5); await wait(500); await shot('dl_' + n + i); }
  if (e.NT) { await js(() => { const S = app.G.S; S.t = Math.floor(S.t) + .97; app.light(1, true); }); await run(4); await wait(500); await shot('dl_' + n + 'n'); }
  console.log(await js(() => JSON.stringify({ pop: app.G.pop, t: app.G.S.t, cars: app.G.cars, jam: +(app.G.jamAvg || 0).toFixed(2), b: app.G.S.b.length })));
};
