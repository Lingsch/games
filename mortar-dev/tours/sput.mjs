// The small light that crosses the sky over Los Angeles from October 1957 on. U how far it has come
import { city } from './lib.mjs';
export default async T => { const { js, shot, wait } = T, e = process.env; await city(T, e.C || 'a24', 'Los Angeles'); await js(() => { app.setSpeed(0); app.hud.panel(null); });
  await js((z, u) => { const S = app.G.S, c = app.G.L.start; app.view.zoom = z; app.view.tx = c.x + 4; app.view.ty = c.y; S.t += 96 * 1.62; S.t = Math.floor(S.t) + .85; app.light(1, true); app.town.sput = 1; const v = app.view, r = v.r, R = r.render; r.render = () => {}; for (let i = 0; i < 9 * u * 20; i++) { app.town.step(.05, 1, 1); v.draw(.05, .12); } r.render = R; }, +(e.Z || 12), +(e.U || .55)); await wait(400); await shot('sput'); console.log(await js(() => { const c = app.town.teams.get('sput'); return JSON.stringify({ u: c.u, id: !!c.id, d: app.G.dates(), night: app.town.night }); }));
};
