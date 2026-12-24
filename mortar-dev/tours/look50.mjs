// Pictures of a test town at given places. C town, CN name, P="name:x:y:zoom …", FL=1 the river is up, NT=1 night
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env; await city(T, e.C || 'a24x', e.CN || 'Los Angeles'); await js(fl => { app.setSpeed(0); app.hud.panel(null); if (fl) { app.G.S.wetU = app.G.S.t + 3; } if (window.NT) app.G.S.t = Math.floor(app.G.S.t) + .85; }, !!e.FL);
  const run = (s, k = 1) => js((s, k) => { const v = app.view, r = v.r, R = r.render; r.render = () => {}; for (let i = 0; i < s * 20; i++) { app.town.step(.05, k, 0); v.draw(.05, .12); } r.render = R; }, s, k); if (e.NT) await js(() => { app.G.S.t = Math.floor(app.G.S.t) + .85; });
  for (const p of e.P.split(' ')) { const [n, x, y, z] = p.split(':'); await js((x, y, z) => { app.view.zoom = z; app.view.tx = x; app.view.ty = y; app.light(1, true); }, +x, +y, +(z || 10)); await run(4); await wait(400); await shot('lk_' + n); }
};
