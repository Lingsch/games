// Scripted human adventurers for the Fair dungeon runs. Start a new game per
// dungeon, outfit it once, then carry that same save through every floor.
// These are comparison fixtures, not a claim that the quests grant these levels.
import { S } from '../wayfarer/js/core.js';
import { ITEMS, SPELLS, TIER_NEED } from '../wayfarer/js/data.js';
import * as R from '../wayfarer/js/rules.js';
import { canTake, takePerk } from '../wayfarer/js/perks.js';

// Vale jobs precede the regional entrances. The War Shaft leads to the
// Undercity. Westwar places the descent into Deepcut in the level 13–16 act.
// Columns: level, total healing draughts, total arrows (including starter kit).
const routes = {
  toll: [1], oak: [3, 4, 55], mines: [3, 4, 55],
  catacombs: [4, 5, 65], ossuary: [6, 7, 100],
  lighthouse: [5, 5, 70], kell: [7, 6, 80], grim: [9, 6, 85],
  seacave: [9, 6, 85], mournkeep: [13, 10, 150],
  warshaft: [5, 5, 70], undercity: [7, 7, 110], deepcut: [14, 8, 125],
  steps: [9, 6, 85], thronedeep: [13, 10, 155],
  emberdeep: [8, 7, 105], titanheart: [15, 10, 160]
};
const builds = {
  melee: {
    job: 'sellsword', stats: ['end', 'str', 'agi'],
    perks: ['bl2_hand', 'block_p1', 'blade_p1', 'heavy_p1', 'bk_wall', 'hv_jug',
      'blade_p2', 'block_p2', 'heavy_p2', 'bl2_cut']
  },
  ranged: {
    job: 'longwatch', stats: ['end', 'agi', 'spd'],
    perks: ['ar_hand', 'archery_p1', 'light_p1', 'lt_agile', 'sneak_p1',
      'athletics_p1', 'archery_p2', 'light_p2', 'ar_eye']
  },
  magic: {
    job: 'elementalist', stats: ['end', 'int', 'wil'],
    perks: ['blast_0', 'blast_1', 'bl_storm', 'bl_fire', 'bl_frost',
      'blast_2', 'shaping_0', 'shaping_1', 'touch_0', 'touch_1']
  }
};

export function calling(build) {
  if (!Object.hasOwn(builds, build)) throw new Error('Unknown build: ' + build);
  return builds[build].job;
}

function stock(id, total = 1) {
  if (!ITEMS[id]) throw new Error('Missing item: ' + id);
  const wanted = total - R.itemCount(id);
  if (wanted > 0) R.addItem(id, wanted);
}
function wear(...items) {
  for (const id of items) {
    stock(id);
    // Equipping an already worn piece of armour would take it off.
    if (!R.isEquipped(id)) R.equip(id, true);
    if (!R.isEquipped(id)) throw new Error('Could not equip ' + id);
  }
}

export function outfit(id, build) {
  if (!Object.hasOwn(routes, id)) throw new Error('Unknown dungeon: ' + id);
  if (calling(build) !== S.calling || S.lvl !== 1) throw new Error('Expected a fresh ' + calling(build));
  if (id === 'toll') return; // tut.js confiscates the native kit and restores it at the pegs.

  const [level, heals, arrows] = routes[id];
  const { stats, perks } = builds[build];
  // Nine major increases and two minor Lamp increases earn ten points.
  // Use the actual level-up handler for attribute caps and health growth.
  for (let step = 1; step < level; step++) {
    [3, 2, 2, 1, 1].forEach((n, i) => { S.skills[S.maj[i]].v += n; });
    S.skills.lamp.v += 2;
    S.skillUps = (S.skillUps || 0) + 11;
    S.perkBonus = Math.floor(S.skillUps / 25);
    S.lvlPts += 10;
    R.levelUp(step <= 12 ? stats : ['luk', 'per', build === 'magic' ? 'agi' : 'wil']);
  }
  for (const perk of [...perks, 'lamp_0', 'la_mend']) if (canTake(perk)) takePerk(perk);
  // Mend is available in the Halwick opening (t447_opening). Elementalists
  // learn higher bolts only at the proper rank. No free or over-rank casts.
  const learn = spell => {
    const sp = SPELLS[spell];
    if (R.sk(sp.sch) >= TIER_NEED[sp.tier] && !S.spells.includes(spell)) S.spells.push(spell);
  };
  learn('mend');
  const late = level >= 12;
  if (build === 'melee') {
    wear(level >= 5 ? 'sh_kite' : 'sh_round', level >= 5 ? 'a_helm_iron' : 'a_cap',
      level >= 5 ? 'a_cuirass_iron' : 'a_jerkin', level >= 7 ? 'a_greaves_iron' : 'a_breeches',
      level >= 7 ? 'a_sabatons_iron' : 'a_boots', level >= 7 ? 'a_gaunt_iron' : 'a_gloves');
    if (late) wear('a_cuirass_steel', 'a_helm_steel');
    wear(['ossuary','grim','mournkeep','seacave'].includes(id) ? 'w_sword_silver' : late ? 'w_sword_kiln' : level >= 4 ? 'w_sword_steel' : 'w_sword_iron');
  } else if (build === 'ranged') {
    wear('a_boots', 'a_breeches', 'a_gloves', level >= 7 ? 'a_bark_cap' : 'a_cap',
      level >= 8 ? 'a_bark_vest' : 'a_jerkin',
      late ? 'w_bow_kiln' : level >= 4 ? 'w_bow_steel' : 'w_bow_iron');
    const special = level >= 6 ? Math.floor(arrows / 3) : 0;
    stock('arrow_iron', arrows - special);
    if (special) {
      const ammo = ['ossuary', 'kell', 'grim', 'mournkeep', 'seacave'].includes(id) ? 'arrow_silver' : 'arrow_crow';
      stock(ammo, special);
      wear(ammo); // combat.js falls back to the remaining iron arrows.
    }
  } else {
    wear('c_robe_blue', 'a_boots', 'a_breeches', 'a_gloves', late ? 'w_staff_oak' : 'w_staff');
    if (level >= 5) wear('c_hat_wizard');
    for (const spell of ['frost', 'lightning', 'chainlight']) learn(spell);
    if (R.sk('blast') >= 50) learn('icespear');
    S.spell = 'lightning';
  }

  // Same health budget. Trade stamina tonics for mana where appropriate.
  stock('p_heal', heals);
  stock('p_mana', build === 'magic' ? heals : 2);
  stock('p_stam', build === 'magic' ? 2 : heals);
  stock('f_bread', 3);
  stock('lockpick', 3);
  stock('x_flint');
  S.hp = R.maxHp();
  S.mp = R.maxMp();
  S.st = R.maxSt();
}
