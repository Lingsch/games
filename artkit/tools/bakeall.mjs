import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const pg = await b.newPage(); await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART', { timeout: 60000 });
console.log(await pg.evaluate(async () => { const P = await import('/artkit/models/people.js'), Bm = await import('/artkit/models/beasts.js'), M = __ART.G.MOBS; let ok = 0, v = 0, bad = [], mx = ['', 0];
  P.setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .4 });
  for (const n in Bm.BEASTS) { try { const B = Bm.BEASTS[n]; for (let q = 0; q < (B[2] || 1); q++) { P.setStyle({ hue: 0, pal: null, ghost: 0, ink: false, det: .34 }); const g = P.bake(B[0](B[2] ? q : undefined), 1), c = g.attributes.position.count; ok++; v += c; if (c > mx[1]) mx = [n, c]; for (const a of ['position', 'normal']) for (const x of g.attributes[a].array) if (!isFinite(x)) throw new Error('NaN in ' + a + ' v' + q); } } catch (e) { bad.push(n + ': ' + e.message.slice(0, 80)); } }
  let un = []; const seen = new Set(); for (const k in M) { const m = M[k]; if (!m.beast && !/^(wolf|bear|boar|wasp|spider|crab|shark|harpy|leviathan|treant|golempet)/.test(m.kind)) continue; if (/pet/.test(m.kind) && !/golem/.test(m.kind)) continue; if (!Bm.BEASTS[m.name] && !seen.has(m.name)) { seen.add(m.name); un.push(m.name + '(' + m.kind + ')'); } }
  return 'built ' + ok + ', avg verts ' + Math.round(v / ok) + ', largest ' + mx.join(' ') + ', failed: ' + (bad.join(' | ') || 'none') + '\nno model of their own: ' + un.join(', '); }));
await b.close();
