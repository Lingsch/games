import { city } from './lib.mjs';
export default async T => {
  await city(T, 'ur14', 'Ur'); await T.js(() => { app.hud.panel(null); app.setSpeed(0); const G = app.G; let k = 0; for (const b of G.S.b) if (b.k === 'field') b.salt = [.05, .2, .4, .7][k++ % 4]; }); await T.wait(1500);
  for (const [t, n] of [[12 + 14 * 24 + 4, 'sow'], [12 + 14 * 24 + 9, 'win'], [12 + 14 * 24 + 13.2, 'har'], [12 + 14 * 24 + 20, 'sum']]) { await T.js(t => { const G = app.G; let n = 0; while (G.S.t < t && n++ < 4000) G.step(.05); }, t); await T.wait(1500); await T.shot('ur2_' + n); }
  await T.js(() => { const G = app.G; G.S.sl.fire = 2; G.spread(.8, false); }); await T.wait(4000); await T.shot('ur2_flood');
  await T.js(() => { const G = app.G, r = G.S.b.filter(b => G.muddy(b)); for (let i = 0; i < r.length; i++) { if (i % 5 === 0) G.crumble(r[i]); else r[i].wear = (i % 10) / 10; } for (let k = 0; k < 3; k++) G.raiseGround(r.slice(4, 16).flatMap(b => G.tiles(b))); }); await T.wait(2500); await T.shot('ur2_old');
};
