import { city } from './lib.mjs';
export default async T => {
  for (const [f, n] of [['ur0', 'ur_a'], ['ur6', 'ur_b'], ['ur14', 'ur_c']]) { await city(T, f, 'Ur'); await T.js(() => { app.hud.panel(null); app.setSpeed(1); }); await T.wait(3500); await T.shot(n); console.log(await T.js(() => JSON.stringify([app.G.pop, app.G.yearName(app.G.year), app.G.season, app.town.w.length, app.town.boats.length, app.town.flock.length]))); }
  await T.js(() => { app.view.zoom = 26; }); await T.wait(900); await T.shot('ur_d');
};
