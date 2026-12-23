import { city, panel } from './lib.mjs';
export default async T => {
  await city(T, 'ur6', 'Ur'); await T.js(() => { app.setSpeed(0); app.G.S.seal = { c: 0, m: [['bull', 1, 230, 230], ['palm', 1, 420, 220], ['man', 1, 600, 220], ['star', 0, 720, 90], ['goat', 1, 860, 270]] }; });
  for (const c of ['homes', 'food', 'makers', 'care', 'gods', 'land', 'beauty', 'works']) { await T.js(c => { app.hud.tab.build = c; app.hud.panel(null); app.hud.panel('build'); }, c); await T.wait(700); await T.shot('s2_b_' + c); }
  for (const [p, t] of [['people', 'mood'], ['people', 'customs'], ['people', 'shares'], ['people', 'nights'], ['ideas', ''], ['goals', 'asks'], ['goals', 'goals'], ['goals', 'jobs'], ['bands', 'trade'], ['bands', 'rivals'], ['more', ''], ['stores', '']]) { await panel(T, p, t); await T.wait(300); await T.shot('s2_' + p + (t && '_' + t)); }
  await T.js(() => { app.setTool({ mode: 'lay', k: 'canal' }); }); await T.wait(600); await T.shot('s2_canal'); await T.js(() => { app.setTool({ mode: 'up' }); }); await T.wait(600); await T.shot('s2_up'); await T.js(() => { app.setTool({ mode: 'build', k: 'field' }); }); await T.wait(900); await T.shot('s2_field'); await T.js(() => { app.setTool({ mode: 'build', k: 'mend' }); }); await T.wait(900); await T.shot('s2_mend');
};
