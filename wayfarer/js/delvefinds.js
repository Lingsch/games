// The three rivets on a tally match the working face of its concealed door.
// All of this is optional. Main locks, quest notes and guardians work independently.
import { G, S, X } from './core.js';
import { GB } from './geo.js';
import { M } from './toon.js';
import { PH } from './places.js';
import { ITEMS } from './data.js';
import * as R from './rules.js';
import { V } from './vfx.js';

const iron = [0x252e39, 0x526273], brass = [0x9e4824, 0xf1ab52], lamp = 0x85f2dd;
const stone = {
  lava: [0x35303c, 0x77433d], jungle: [0x394b3b, 0x84906a], dead: [0x3a3845, 0x716783],
  white: [0x77818a, 0xc2bcb0], sea: [0x344856, 0x687c7d], hum: [0x534131, 0x897352]
};
const show = (title, lines) => X.say ? X.say(title, lines) : X.toast?.(lines.join(' '));
const light = (g, p, r = .075) => g.ico(r, 1, { p, col: lamp, glow: 1.4 });
function studs(g, y, z, gap) {
  for (const a of [-1, 0, 1]) {
    const x = gap * a, h = y + (a ? 0 : gap * .52);
    g.cyl(gap * .34, gap * .34, .09, 8, { p: [x, h, z], r: [Math.PI / 2, 0, 0], col: brass });
    light(g, [x, h, z + .055], gap * .145);
  }
}
function marker(c, x, z, rock, theme) {
  const g = c.gb;
  g.push(x, 0, z);
  for (let b = 0; b < 4; b++) {
    const r = .58 - .07 * b;
    g.cyl(r - .04, r, .23, 7, { p: [0, .115 + .23 * b, 0], r: [0, b * 1.34, 0], col: b === 2 ? brass : rock });
  }
  g.cyl(.4, .34, .13, 8, { p: [0, .985, 0], col: brass });
  for (let a = 0; a < 4; a++) {
    g.push(0, 0, 0, a * Math.PI / 2);
    studs(g, .78, .438, .16);
    g.box(.045, .52, .045, { p: [0, 1.3, .21], col: iron });
    g.pop();
  }
  light(g, [0, 1.31, 0], .17);
  g.cone(.39, .23, 8, { p: [0, 1.655, 0], col: theme === 'jungle' ? rock : brass });
  g.pop();
  c.col.add({ x, z, r: .5, low: true });
  c.fires.push({ x, y: 1.3, z, c: [.38, .84, .77] });
}
export const hasFlame = st => st.s.coal || R.isEquipped('torch') || R.isEquipped('lantern') ||
  R.itemCount('x_flint') > 0 || R.itemCount('torch') > 0 ||
  (S.spells || []).some(k => ['spark', 'firebolt', 'fireball', 'firespirit'].includes(k));
const locks = {
  heat: [hasFlame, 'Warm the catch', 'Bring a flame. The green lamp holds a slow match.'],
  gate: [st => st.g[0], 'Slide the bolt', 'The chain is taut. Raise the main gate, then try again.'],
  key: [st => st.k[0], 'Turn the gate key', 'Two locks, one key. Find the plinth.'],
  token: [st => st.s.read, 'Fit the missing piece', 'A narrow slot. Look for a matching piece at the green lamp.'],
  return: [st => st.g.return, 'Lift the catch', 'A brass chain runs to the shortcut. Open it from the other side.']
};
function seal(c, st, T, rock, i, j, x, z, cid) {
  const [dx, dz] = T.discovery.face;
  const seam = T.seam = { x, z, i, j, open: !!st.s.seam };
  const lock = locks[T.discovery.lock];
  if (lock) {
    const plate = c.gb;
    plate.push(x, 0, z, Math.atan2(dx, dz));
    // The frame remains on the jamb after opening.
    for (const a of [-1, 1]) plate.box(.075, 2.35, .105, { p: [a * 1.76, 1.175, 2.04], col: brass });
    plate.pop();
  }
  if (seam.open) return;
  const g = new GB();
  g.box(4, 4.4, 3.95, { p: [0, 2.2, 0], col: iron });
  for (let k = 0; k < 6; k++) {
    const n = k % 2 ? 3 : 2, w = 4 / n;
    for (let a = 0; a < n; a++) g.box(w - .027, .71, .07, { p: [-2 + w * (a + .5), .367 + k * .734, 1.984], col: rock });
  }
  g.box(.86, .52, .05, { p: [0, 1.59, 2.04], col: iron });
  studs(g, 1.53, 2.09, .27);
  if (lock) {
    g.box(.35, .22, .06, { p: [0, 1.19, 2.05], col: brass });
    g.box(.2, .055, .04, { p: [0, 1.19, 2.09], col: iron });
  }
  const mesh = g.mesh(M.worldIn);
  mesh.position.set(x, 0, z); mesh.rotation.y = Math.atan2(dx, dz); c.group.add(mesh);
  const col = c.col.add({ x, z, hw: 2, hd: 2, yaw: 0 });
  const ob = { kind: 'touch', id: cid + '_seam', x: x + dx * 2.16, y: 0, z: z + dz * 2.16, r: 1.72,
    name: 'Three Copper Studs', get verb() { return lock ? (lock[0](st) ? lock[1] : 'Examine the catch') : 'Press the middle stud'; }, act() {
      if (seam.open) return;
      if (lock && !lock[0](st)) { X.toast?.(lock[2]); X.sfx?.('deny'); return; }
      st.s.seam = 1; seam.open = col.off = ob.gone = true; mesh.visible = false;
      T.revision++; T.cache.gone = false;
      V.dust(ob.x, .55, ob.z, 14); G.shake = .22;
      X.sfx?.('anvil'); X.toast?.('The stones slide apart. There’s a room behind them.', 'quest');
      S.stats.seams = (S.stats.seams || 0) + 1;
      T.syncMark();
    } };
  c.objs.push(ob);
}
// Tally lamps on the first floor count the opened walls in this dungeon.
// Include only floors on the new plan so an older save can never owe a missing wall.
function tally(id, D) {
  const all = S.world.dv || {}, eligible = [];
  for (let n = 1; n <= D.floors; n++) {
    const key = id + '_d' + n, floor = all[key];
    if (floor ? floor.routeVersion === 1 : !S.world.floors?.[key]) eligible.push(key);
  }
  return { first: eligible[0], total: eligible.length, found: eligible.filter(k => all[k]?.s?.seam).length };
}
function mark(c, T, id, D, st, cid, rock, x, z) {
  marker(c, x, z, rock, D.theme);
  const d = T.discovery, { total, first } = tally(id, D);
  const lamps = [];
  for (let a = 0; a < total; a++) {
    const g = new GB();
    light(g, [(a - (total - 1) / 2) * .22, 1.91, 0], .078);
    const mesh = g.mesh(M.worldIn);
    mesh.position.set(x, 0, z); c.group.add(mesh); lamps.push(mesh);
  }
  const ob = { kind: 'touch', id: cid + '_mark', x, y: 0, z, r: 2.15, name: d.mark, verb: 'Read', tally: true,
    act() {
      st.s.read = 1;
      const { found } = tally(id, D), lines = [d.clue];
      if ((T.braz.length || d.lock === 'heat') && !st.s.coal) {
        st.s.coal = 1;
        lines.push('You take a slow match from the lamp. It will burn until you leave these passages.');
      }
      if (total > 1 && !S.world.dv[first]?.s?.rune) {
        if (found === total && first === cid) {
          const reward = ({ lava: 'r_flame', dead: 'r_blood', jungle: 'r_wind', hum: 'r_star' })[D.theme] || 'r_stone';
          st.s.rune = 1; R.addItem(reward); X.sfx?.('quest');
          lines.push('The last light settles into the copper band. It slips off in your hand. You take the ' + ITEMS[reward].name + '.');
          T.syncMark();
        } else lines.push(found + ' of ' + total + ' lights. Open the copper wall on each floor, then return to the first lamp for the rune.');
      }
      show(d.mark, lines);
    } };
  c.objs.push(ob);
  T.syncMark = () => {
    const { found } = tally(id, D);
    lamps.forEach((m, k) => { m.visible = k < found; });
    ob.verb = total > 1 && found === total && first === cid && !st.s.rune ? 'Take the rune' : 'Read';
  };
  T.syncMark();
}
function haul(id, f, D) {
  const local = {
    mines: ['p_night'], ossuary: ['p_mind','p_vigor'], oak: ['p_regen'], lighthouse: ['p_mere'],
    grim: ['p_swift'], kell: ['k_armorkit'], seacave: ['p_mere'], mournkeep: ['p_mere','p_night','p_vigor'],
    warshaft: ['p_hide'], undercity: ['p_wind','k_armorkit'], deepcut: ['p_swift','p_night'],
    steps: ['p_mere'], thronedeep: ['p_wind','p_hide','p_regen'], emberdeep: ['p_fire','p_fire'],
    titanheart: ['p_fire','p_fire','k_whet']
  };
  const goods = {
    toll: ['lockpick', 2], catacombs: ['arrow_silver', 6], mines: ['k_whet', 2], oak: ['p_heal', 2],
    grim: ['f_ale', 3], lighthouse: ['x_flint', 1], kell: ['arrow_iron', 14], seacave: ['gem_pearl', 1],
    warshaft: ['k_bandage', 3], titanheart: ['k_armorkit', 1], emberdeep: ['p_heal', 1],
    dead: ['arrow_silver', 8], lava: ['p_fire', 1], jungle: ['p_heal', 1], hum: ['p_mana', 2]
  };
  const kit = goods[id] || goods[D.theme] || ['k_bandage', 2];
  return [['gold', 10 + 7 * f], [...kit], [local[id]?.[f - 1] || (f % 2 ? 'p_stam' : 'p_heal'), 1]];
}
export function discoveryTile(ctx, ch, i, j, x, z) {
  const { c, id, cid, st, T, map, D, f, gateMesh, openGate } = ctx;
  const d = T.discovery, rock = stone[D.theme] || [0x50515a, 0x898993];
  if (ch === 'S' && d.seam[0] === i && d.seam[1] === j) seal(c, st, T, rock, i, j, x, z, cid);
  else if (ch === '@') mark(c, T, id, D, st, cid, rock, x, z);
  else if (ch === '$') {
    const again = () => haul(id, f, D);
    const cache = PH.container('chest', 'chest', x, z, 0, { cell: c, y: 0, name: d.cache, id: cid + '_hide', items: again() });
    T.cache = Object.assign(cache, { again, secret: true, gone: !st.s.seam });
  } else if (ch === 'D') {
    const hz = map[j - 1][i] === '#', open = !!st.g.return, m = gateMesh('shortcut', hz);
    m.position.set(x, open ? 4.2 : 0, z); c.group.add(m);
    const col = c.col.add({ x, z, hw: hz ? .4 : 2, hd: hz ? 2 : .4, yaw: 0 });
    col.off = open;
    T.gates.push({ i, j, k: 'return', optional: true, type: 'shortcut', x, z, hz, open, m, col });
    c.objs.push({ kind: 'touch', id: cid + '_bars', x, y: 0, z, r: 2.2, get gone() { return !!st.g.return; },
      name: 'A Barred Passage', verb: 'Examine', act: () => X.toast?.('There’s a brass release on the far side. This will be a quicker way back.') });
  } else if (ch === '!') {
    const m = new GB();
    m.cyl(.19, .35, .95, 6, { p: [0, .475, 0], col: iron });
    m.cyl(.29, .24, .13, 8, { p: [0, .985, 0], col: brass });
    m.torus(.225, .063, 6, 12, { p: [0, 1.29, 0], col: brass });
    light(m, [0, 1.29, 0]);
    const handle = m.mesh(M.worldIn);
    handle.position.set(x, 0, z); c.group.add(handle); c.col.add({ x, z, r: .3, low: true });
    if (st.g.return) handle.position.y = -.56;
    c.objs.push({ kind: 'touch', id: cid + '_latch', x, y: 0, z, r: 1.75, latch: true, get gone() { return !!st.g.return; },
      name: 'Brass Release', verb: 'Open the shortcut', act() {
        if (st.g.return) return;
        handle.position.y = -.56; openGate(c, 'return', 'The bars lift. You can use the shortcut from either side now.');
      } });
  } else return false;
  return true;
}
