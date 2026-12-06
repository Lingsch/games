// A tiny fight that plays by itself, so each art take can be judged in motion: a wizard walks, monsters close in, bolts fly, things die.
// It holds no art at all. Each take draws it its own way.
export function makeSim() {
  const s = { t: 0, wiz: { x: 0, z: 0, face: 0, cast: 0, walk: 0 }, mons: [], shots: [], events: [], id: 0, cd: .6 };
  const spawn = () => { const a = Math.random() * 6.283, brute = Math.random() < .3; s.mons.push({ id: s.id++, x: s.wiz.x + Math.sin(a) * 10, z: s.wiz.z + Math.cos(a) * 8, type: brute ? 'brute' : 'grunt', hp: brute ? 5 : 2, ph: Math.random() * 6, hurt: 0, face: 0 }); };
  for (let i = 0; i < 5; i++) spawn();
  s.step = dt => { s.t += dt; const w = s.wiz, px = w.x, pz = w.z;
    w.x = 3.6 * Math.sin(s.t * .32); w.z = 2.2 * Math.sin(s.t * .64); w.walk += Math.hypot(w.x - px, w.z - pz); w.cast = Math.max(0, w.cast - dt * 2.5);
    let near = null, nd = 1e9;
    for (const m of s.mons) { const dx = w.x - m.x, dz = w.z - m.z, d = Math.hypot(dx, dz) || 1, sp = m.type === 'brute' ? .95 : 1.7; m.face = Math.atan2(dx, dz); m.ph += dt * sp * 4; m.hurt = Math.max(0, m.hurt - dt * 4);
      if (d > 1.3) { m.x += dx / d * sp * dt; m.z += dz / d * sp * dt; } else { m.x -= dx / d * 2.2; m.z -= dz / d * 2.2; s.events.push({ k: 'bump', x: w.x, z: w.z }); }
      if (d < nd) { nd = d; near = m; } }
    if (near) { const ta = Math.atan2(near.x - w.x, near.z - w.z); let da = ta - w.face; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; w.face += da * Math.min(1, dt * 8); }
    if ((s.cd -= dt) <= 0 && near && nd < 9) { s.cd = .85; w.cast = 1; const a = Math.atan2(near.x - w.x, near.z - w.z); s.shots.push({ x: w.x + Math.sin(a) * .5, z: w.z + Math.cos(a) * .5, vx: Math.sin(a) * 11, vz: Math.cos(a) * 11, life: 1.2, id: s.id++ }); s.events.push({ k: 'cast', x: w.x, z: w.z }); }
    for (const b of s.shots) { b.x += b.vx * dt; b.z += b.vz * dt; b.life -= dt;
      for (const m of s.mons) if (m.hp > 0 && Math.hypot(m.x - b.x, m.z - b.z) < (m.type === 'brute' ? .9 : .6)) { b.life = 0; m.hp--; m.hurt = 1; s.events.push({ k: 'hit', x: b.x, z: b.z, n: 1 + Math.floor(Math.random() * 9) + (m.type === 'brute' ? 0 : 6) });
        if (m.hp <= 0) s.events.push({ k: 'die', x: m.x, z: m.z, type: m.type }); break; } }
    s.shots = s.shots.filter(b => b.life > 0); const n = s.mons.length; s.mons = s.mons.filter(m => m.hp > 0); for (let i = s.mons.length; i < n; i++) spawn(); };
  s.take = () => { const e = s.events; s.events = []; return e; };
  return s;
}
