// One produce shipment follows the Shrine Road from Little Hollin to Halwick.
import * as THREE from './three.js';
import { G, S, X, dayOf, hourOf, on } from './core.js';
import { ROADS } from './world.js';
import { NPCS, npcAlive } from './people.js';
import { fallen } from './lands.js';
import { stock } from './shopstock.js';

const BUYER = 'fenna', CARRIER = 'linnetford';
const DEPART = 7, ARRIVE = 9, LATEST = 10;
const PRODUCE = new Set(['f_apple', 'f_turnip']);
const ROAD = ROADS.find(road => road.n === 'The Shrine Road').p.slice(0, 4).reverse()
  .concat([[-28, 0], [-5, 0], [-5.6, 10]]);
const [stallX, stallZ] = ROAD.at(-1);
const segments = ROAD.slice(1).map(([x, z], i) => Math.hypot(x - ROAD[i][0], z - ROAD[i][1]));
const length = segments.reduce((sum, span) => sum + span, 0);
const shipment = () => S.npc?.[BUYER]?.delivery;
const carried = route => route?.from === 'hollin' && Array.isArray(route.cargo);
const destinationOpen = () => !fallen('vale') && npcAlive(BUYER) && !S.world.moved?.[BUYER];
function available() {
  return destinationOpen() && npcAlive(CARRIER)
    && !(S.followers || []).includes(CARRIER) && S.follower !== CARRIER
    && !(S.npc[CARRIER]?.jail > dayOf()) && !S.npc[CARRIER]?.hostile
    && !S.world.moved?.[CARRIER];
}
X.planSupply = (npc, route, stockRows) => {
  if (npc.id !== BUYER || !available()) return;
  const cargo = stockRows.filter(([id, count]) => PRODUCE.has(id) && count > 0)
    .map(([id, count]) => [id, count]);
  if (!cargo.length) return;
  route.from = 'hollin';
  route.cargo = cargo;
};
X.supplyReady = (npc, route) => {
  if (npc.id !== BUYER || !carried(route) || !available()) return true;
  if (dayOf() !== route.day) return dayOf() > route.day;
  if (hourOf() < ARRIVE) return false;

  // While the player can watch the delivery, let the carrier reach the stall.
  // Away from Halwick the clock can settle an unseen delivery.
  const player = G.player;
  if (hourOf() < LATEST && G.cell?.id === 'vale' && player
      && Math.hypot(player.x - stallX, player.z - stallZ) < 45) {
    const actor = G.ents.find(e => e.key === CARRIER && !e.dead && !e.gone);
    if (actor) return Math.hypot(actor.x - stallX, actor.z - stallZ) < 2.4;
  }
  return true;
};
X.receiveSupply = (npc, state, route) => {
  if (npc.id !== BUYER || !carried(route) || !destinationOpen()) return;
  for (const [id, count] of route.cargo) {
    const row = state.stock.find(row => row[0] === id);
    if (row) row[1] = count;
  }
  S.stats.produceDeliveries = (S.stats.produceDeliveries || 0) + 1;
};

function roadPoint(hour) {
  let distance = Math.min(1, Math.max(0, (hour - DEPART) / (ARRIVE - DEPART))) * length;
  let i = 0;
  while (i < segments.length - 1 && distance > segments[i]) distance -= segments[i++];
  const [x, z] = ROAD[i], [endX, endZ] = ROAD[i + 1];
  const portion = Math.min(1, distance / segments[i]);
  return { cell: 'vale', x: x + portion * (endX - x), z: z + portion * (endZ - z),
    yaw: Math.atan2(endX - x, endZ - z) };
}
function carryingNow() {
  const route = shipment();
  const hour = hourOf();
  return carried(route) && dayOf() === route.day && hour >= DEPART && hour < LATEST && available()
    && !X.shopClosed?.(NPCS[BUYER]);
}
const where = X.whereOver;
X.whereOver = (npc, hour) => {
  const prior = where?.(npc, hour);
  if (prior || npc.id !== CARRIER || !carryingNow()) return prior;
  return roadPoint(hour);
};

const crateGeometry = new THREE.BoxGeometry(.62, .43, .41);
const crateMaterial = new THREE.MeshBasicMaterial({ color: 0x966542 });
const lidGeometry = new THREE.BoxGeometry(.66, .07, .45);
const lidMaterial = new THREE.MeshBasicMaterial({ color: 0xc08e59 });
function updateCrate() {
  const show = G.cell?.id === 'vale' && carryingNow();
  for (const actor of G.ents) {
    if (actor.key !== CARRIER) continue;
    if (show && !actor.dead && !actor.gone) {
      if (!actor.produceCrate) {
        const crate = new THREE.Group();
        crate.add(new THREE.Mesh(crateGeometry, crateMaterial));
        const lid = new THREE.Mesh(lidGeometry, lidMaterial);
        lid.position.y = .23;
        crate.add(lid);
        crate.position.set(0, 1, .58);
        actor.produceCrate = crate;
      }
      if (actor.produceCrate.parent !== actor.model.root) actor.model.root.add(actor.produceCrate);
      actor.bear = 'bear';
    } else if (actor.produceCrate) {
      actor.produceCrate.removeFromParent();
      actor.produceCrate = null;
      actor.bear = null;
    }
  }
}
function completeDueShipment() {
  const route = shipment(), npc = NPCS[BUYER];
  if (!carried(route)) return;
  // Keep the normal stock timer if the buyer can no longer receive a crate
  // at the Halwick stall. A displaced merchant may still trade elsewhere.
  if (!destinationOpen()) {
    delete route.from;
    delete route.cargo;
    return;
  }
  if (dayOf() < route.day) return;
  if (X.supplyReady(npc, route) && !X.shopClosed?.(npc)) stock({ key: BUYER, npc });
}
on('enter', () => { completeDueShipment(); updateCrate(); });
on('time', () => { completeDueShipment(); updateCrate(); });
let tick = 0;
const earlierTick = X.questTick;
X.questTick = dt => {
  earlierTick?.(dt);
  if (!S.world || (tick -= dt) > 0) return;
  tick = .6;
  completeDueShipment();
  updateCrate();
};
