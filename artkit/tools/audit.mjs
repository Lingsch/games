// Asset check for the MMO: walks every land and instance, and reports which model every creature, person and prop gets.
import puppeteer from 'puppeteer-core'; import fs from 'node:fs'; import path from 'node:path';
const root = '/home/claude/games/mmo/js'; const cands = new Set(['vale']);
for (const f of fs.readdirSync(root)) if (f.endsWith('.js') && f !== 'three.js') for (const m of fs.readFileSync(path.join(root, f), 'utf8').matchAll(/['"`]([a-z][a-z0-9]{1,15})['"`]/g)) cands.add(m[1]);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'], protocolTimeout: 900000 });
const pg = await b.newPage(); const errs = []; pg.on('pageerror', e => errs.push('pageerror ' + e.message.slice(0, 240))); pg.on('console', m => { const t = m.text(); if (m.type() === 'error' || /art layer|art: /.test(t)) errs.push(t.slice(0, 240)); });
await pg.goto('http://localhost:8770/mmo/index.html'); await pg.waitForFunction('window.__ART && window.__G', { timeout: 90000 });
const out = await pg.evaluate(async (cands) => {
  const G = __G, A = __ART.G, R = A.R, W = await import('/mmo/js/world.js'), Dn = await import('/mmo/js/dungeons.js'), Bm = await import('/artkit/models/beasts.js'), P = await import('/artkit/models/people.js');
  G.Game.newGame('bulwark', 'Rod', 1234); document.getElementById('title').classList.add('hide');
  const lands = cands.filter(k => k === 'vale' || W.zoneGen(k)), insts = Object.keys(Dn.INSTANCES).filter(k => !lands.includes(k));
  const seen = {}, zoneErr = [], perZone = {};
  for (const z of [...lands, ...insts]) {
    try { G.Game.endScene && G.Game.endScene(); G.Game.travel(z, null, true); G.Game.endScene && G.Game.endScene(); } catch (e) { zoneErr.push(z + ': ' + e.message.slice(0, 120)); continue; }
    let n = 0;
    for (const e of G.S.ents) { if (e.isHero || !e.kind) continue; const k = e.artK0 || e.kind, nm = (e.mob && A.MOBS[e.mob] && A.MOBS[e.mob].name) || e.name || '';
      const s = seen[k] || (seen[k] = { n: 0, zones: {}, names: {}, mob: 0, npc: 0, pet: 0, other: 0 }); s.n++; s.zones[z] = 1; if (Object.keys(s.names).length < 400) s.names[nm] = (s.names[nm] || 0) + 1;
      if (e.mob) s.mob++; else if (e.pet || e.owner) s.pet++; else if (e.cls || e.npc || e.giver || e.vendor || e.talk || e.fake) s.npc++; else s.other++; n++; }
    perZone[z] = n;
  }
  // which plan builds each kind
  const plans = A.rigPlans, tagIdx = []; plans.forEach((p, i) => { plans[i] = (...a) => { const g = p(...a); if (g) g.userData.plan = i; return g; }; });
  const rig = __ART.parts.find(p => p.rigKind), kinds = {}, X = G.X;
  const allK = new Set([...Object.keys(R.kinds), ...Object.keys(seen)]);
  for (const k of allK) { if (k.startsWith('art:')) continue; let K = R.kinds[k]; try { if (!K && X.lazyKind) K = X.lazyKind(k); } catch (e) { } if (!K) { kinds[k] = 'missing'; continue; }
    try { if (!K.artRig) rig.rigKind(K, k); kinds[k] = K.artRig.skip ? 'asis' : ['new', 'oldquad', 'oldperson', 'oldsoft'][K.artRig.geo.userData.plan] || 'p' + K.artRig.geo.userData.plan; kinds[k] += ':' + K.mesh.geometry.attributes.position.count; } catch (e) { kinds[k] = 'error ' + e.message.slice(0, 80); } }
  // every creature the game defines
  const mobs = []; for (const id in A.MOBS) { const m = A.MOBS[id]; mobs.push({ id, name: m.name, kind: m.kind, lvl: m.lvl, boss: m.boss ? 1 : 0, elite: m.elite ? 1 : 0, rare: m.rare ? 1 : 0, scale: m.scale || 1, own: Bm.BEASTS[m.name] ? 1 : 0, fam: !Bm.BEASTS[m.name] && Bm.beastFor(m.name, m.kind) ? Bm.beastFor(m.name, m.kind) : '' }); }
  // abilities
  const abil = []; for (const ck in A.CLASSES) { const Ab = A.CLASSES[ck].abilities || {}; for (const k in Ab) { const a = Ab[k]; if (a && a.name) abil.push({ cls: ck, key: k, name: a.name, icon: a.icon, lvl: a.lvl, school: a.school || '', kind: a.kind || '' }); } }
  return { lands, insts, perZone, zoneErr, seen, kinds, mobs, abil, icons: A.theme.icons, classes: Object.keys(A.CLASSES), models: Object.fromEntries(Object.keys(A.CLASSES).map(c => [c, A.CLASSES[c].models])), folk: Object.keys(P.FOLK), beasts: Object.keys(Bm.BEASTS).length, landOf: Object.fromEntries([...lands, ...insts].map(z => [z, A.theme.landOf(z)])) };
}, [...cands]);
out.errs = errs; fs.writeFileSync('/home/claude/audit/mmo.json', JSON.stringify(out));
console.log('lands', out.lands.length, 'instances', out.insts.length, 'kinds seen', Object.keys(out.seen).length, 'mob defs', out.mobs.length, 'abilities', out.abil.length, 'zone errors', out.zoneErr.length, 'console', errs.length);
console.log(errs.slice(0, 8).join('\n')); console.log(out.zoneErr.slice(0, 8).join('\n'));
await b.close();
