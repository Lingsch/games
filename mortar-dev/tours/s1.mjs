import { city, panel } from './lib.mjs';
export default async T => {
  await T.js(() => { app.scr.fresh(); }); await T.wait(1200); await T.shot('s1_new'); await T.js(() => { [...document.querySelectorAll('.pick button')].find(b => /Sumer/.test(b.textContent)).click(); }); await T.wait(500); await T.shot('s1_lock'); await T.js(() => { [...document.querySelectorAll('.modal button')].find(b => /Try it/.test(b.textContent)).click(); }); await T.wait(1800); await T.shot('s1_sumer');
  await T.js(() => { document.querySelector('.stick button').click(); }); await T.wait(2500); await T.shot('s1_start'); console.log(await T.js(() => JSON.stringify([app.G.S.name, app.G.S.trial, app.trial])));
  await city(T, 'ur14', 'Ur'); await T.js(() => { app.setSpeed(0); const G = app.G; let k = 0; for (const b of G.S.b) { if (b.k === 'field') { b.salt = [.05, .2, .4, .7][k++ % 4]; b.debt = 60; } else b.wear = (b.id % 10) / 10; } });
  for (const t of ['fields', 'debts', 'gods', 'walls']) { await panel(T, 'own', t); await T.wait(300); await T.shot('s1_' + t); }
  await T.js(() => { app.hud.panel(null); const b = app.G.S.b.find(b => b.k === 'field'); app.fly(b.x, b.y); app.select(b); }); await T.wait(900); await T.shot('s1_field'); await T.js(() => { app.select(app.G.S.b.find(b => b.k === 'shrine')); }); await T.wait(500); await T.shot('s1_shrine');
};
