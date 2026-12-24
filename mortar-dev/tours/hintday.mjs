// new city by the title, then the game is run without rendering; picture of the hint box at given days
export default async T => { const { js, shot, wait, text } = T, e = process.env, n = e.N || 'h';
  await text('New city'); await wait(500); await js(() => { [...document.querySelectorAll('.full .pick button')].find(b => b.textContent.includes('Home Front'))?.click(); }); await wait(400); if (await js(() => !!document.querySelector('.modal'))) await text('Try it'); await wait(900); await text('Start'); await wait(500); await js(a => [...document.querySelectorAll('.modal .lawb')][a]?.click(), +(e.A || 0)); await wait(3500);
  console.log(await js(() => JSON.stringify([app.G.S.sl, app.cfg.hints])));
  await js(() => app.setSpeed(0));
  for (const [i, d] of (e.D || '13,30').split(',').map(Number).entries()) {
    await js(d => { const G = app.G; while (G.S.t < d) G.step(.05); for (let m; (m = document.querySelector('.modal'));) m.shut(); app.cards = []; app.hud.panel(null); app.hud.nxT = 0; app.hud.nxG = null; app.hud.hint(); }, d); await wait(600);
    console.log(d, await js(() => { app.hud.nxT = 0; app.hud.hint(); return (document.querySelector('#hint')?.innerText || 'no hint') + ' || ' + app.G.S.log.slice(0, 5).map(l => l[1].slice(0, 70)).join(' / '); })); await shot('vh_' + n + i);
    await js(() => { if (app.hud.nx) app.G.S.c['h:' + app.hud.nx.id] = 1; });
  } };
