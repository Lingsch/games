// Wayfarer: what fire, water, years and the dead leave on a house (Build 16.44). The marks have to lie on the walls and the
// roof as they really stand, whatever kind of house it is, so each is laid where a ray from outside first meets it.
import * as THREE from './three.js';

const RAY = new THREE.Raycaster(), RO = new THREE.Vector3(), RD = new THREE.Vector3(), I0 = new THREE.Matrix4();
// a ray in the house's own space, from (x, y, z) along (dx, dy, dz): where it meets the house and which way that face looks
export function meets(b, x, y, z, dx, dy, dz, far = 40) {
  const m = b.mesh; if (!m?.geometry) return null; const s = Math.sin(b.yaw || 0), c = Math.cos(b.yaw || 0);
  RO.set(b.x + x * c + z * s, b.y + y, b.z - x * s + z * c); RD.set(dx * c + dz * s, dy, -dx * s + dz * c).normalize(); RAY.set(RO, RD); RAY.far = far; if (!m.matrixWorld.equals(I0) || m.matrixWorldNeedsUpdate) m.updateMatrixWorld(true);
  const h = RAY.intersectObject(m, false)[0]; if (!h) return null; const px = h.point.x - b.x, pz = h.point.z - b.z, n = h.face.normal;
  return { x: px * c - pz * s, y: h.point.y - b.y, z: px * s + pz * c, nx: n.x * c - n.z * s, ny: n.y, nz: n.x * s + n.z * c };
}
// the four walls: their yaw and how long each is
export const SIDES = b => [[0, b.w, b.d], [Math.PI, b.w, b.d], [Math.PI / 2, b.d, b.w], [-Math.PI / 2, b.d, b.w]];
// a mark on a wall: u along it from its middle, y up it. `lay(name, x, y, z, yaw, scale, tilt)` puts it there. Only on a wall that stands upright and faces out
export function onWall(b, yaw, u, y, lay, name, scale, probe = y) { const w = Math.abs(Math.sin(yaw)) > .5 ? b.w : b.d, s = Math.sin(yaw), c = Math.cos(yaw), R = w / 2 + 6; let h = null;
  for (const p of [probe, probe + .6, probe - .45]) { h = meets(b, u * c + s * R, p, -u * s + c * R, -s, 0, -c, 12); if (h && h.nx * s + h.nz * c >= .8) break; h = null; } if (!h) return false; lay(name, h.x + s * .012, y, h.z + c * .012, yaw, scale, 0); return true; }
// a mark on the roof over (x, z), lying in its slope: moved down from the ridge and made smaller until that much roof is really there
export function onRoof(b, x, z, lay, name, scale, wide = 1.12) {
  for (let k = 0; k < 9; k++) { const h = meets(b, x, 40, z, 0, -1, 0, 60); if (!h || h.ny < .3 || h.ny > .985 && h.y < 2.2) return false; const q = Math.hypot(h.nx, h.nz), dx = q > .02 ? h.nx / q : 1, dz = q > .02 ? h.nz / q : 0, s = scale * (1 - k * .06), r = wide * s; let bad = 0, up = 0;
    for (const [d, e] of [[h.ny, 0], [-h.ny, 0], [0, .9], [0, -.9]]) { const ox = (dx * d - dz * e) * r, oz = (dz * d + dx * e) * r, t = meets(b, x + ox, 40, z + oz, 0, -1, 0, 60), y = h.y - (h.nx * ox + h.nz * oz) / h.ny; if (!t || Math.abs(t.y - y) > .16) { bad++; up += d > 0 ? -1 : d < 0 ? 1 : 0; } }
    if (!bad) { lay(name, h.x + h.nx * .02, h.y + h.ny * .02, h.z + h.nz * .02, Math.atan2(h.nx, h.nz), s, Math.acos(Math.min(1, h.ny))); return true; }
    x += dx * up * .45; z += dz * up * .45; if (!up) { x -= Math.sign(x) * .35; z -= Math.sign(z) * .2; } }
  return false; }
// a house that has burned: soot up its walls over the openings, and the roof gone through in places
export function scorch(b, lay, rn) { const H = (b.o?.h || 3) * (b.o?.floors || 1);
  for (const [yaw, L] of SIDES(b)) { const n = L > 6.5 ? 3 : 2; for (let i = 0; i < n; i++) { const u = ((i + .5) / n - .5) * L * .86 + (rn() - .5) * .5, k = .85 + rn() * .5; onWall(b, yaw, u, .35 + rn() * .5, lay, 'r_soot', [k, H / 3 * (.85 + rn() * .4), 1], 1.3); } }
  for (const [x, z] of [[-.24, .22], [.22, -.24], [.05, .30], [-.06, -.20]]) onRoof(b, x * b.w + (rn() - .5) * .6, z * b.d, lay, 'r_hole', .8 + rn() * .45); }
// what those look like from far off, and until the models have come
export const blob = P => P.map(([x, y]) => [x, y, 0]);
export const BURN = {
  r_soot: g => g.poly(blob([[-.55, .05], [.5, 0], [.66, .9], [.52, 1.6], [.3, 1.35], [.12, 2.25], [-.1, 1.6], [-.34, 2.0], [-.62, 1.1]]), { p: [0, 0, .02], col: 0x1a130d }),
  r_hole: g => { g.poly(blob([[-1.15, .2], [-.8, -.7], [-.1, -1.0], [.5, -.75], [1.2, -.3], [.9, .45], [.95, .8], [.2, .85], [-.6, 1.05]]), { p: [0, .05, 0], r: [-Math.PI / 2, 0, 0], col: 0x140e0a }); for (const [x, l] of [[-.6, 1.5], [-.1, 1.7], [.5, 1.3]]) g.box(.12, .08, l, { p: [x, .09, .05], r: [0, x * .1, 0], col: 0x3e2e24 }); },
};
