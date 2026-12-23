import { city } from './lib.mjs';
export default async T => {
  await city(T, 'ur14', 'Ur'); await T.js(() => { app.hud.panel(null); app.setSpeed(0); const G = app.G; let n = 0; while (G.S.t < 12 + 14 * 24 + 13.2 && n++ < 4000) G.step(.05); G.S.sl.fire = 2; for (let x = 0; x < 9; x++) G.tool('levee', 39, 22 + x, true); G.spread(.8, false); app.view.U.uFl.value = 1; }); await T.wait(1500); await T.shot('ur3_flood');
};
