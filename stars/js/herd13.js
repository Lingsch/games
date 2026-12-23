// Stars Beneath, Build 13: every creature and machine in its own body and its own colours (look/beasts.js draws them; the shapes are in
// look/art/beast). One line each: which shape, [hide, underside, plates, what glows], how much bigger, and how it carries itself.
import { MOBS, PETS } from './data.js';
import { replaceKinds, addKinds, has } from './render.js';
import { prop } from './sets.js';
// how it moves: [writhing, how far it lunges, hovering, stride]
export const WALK = [0, 1, 0, 1], FLY = [0, 1, .05, .2], MACH = [0, .7, 0, 1], HOV = [0, .5, .06, 0], WORM = [.085, 1, 0, .4], REST = [0, .5, .04, 0];
export const live = (art, c, size = 1, move = WALK) => ({ live: art, col: c[0], col2: c[1], trim: c[2], orb: c[3], size, move });
const put = o => { for (const k in o) (has(k) ? replaceKinds : addKinds)({ [k]: o[k] }); };
// give a creature a body of its own: the kind is named after it
export const embody = (key, d) => { if (!MOBS[key]) return; const k = 'm_' + key; put({ [k]: d }); MOBS[key].kind = k; };
export const kind = (k, d) => put({ [k]: d });
const E = (rows) => { for (const [key, ...d] of rows) embody(key, live(...d)); };
E([
  // Dustfall
  ['jackal', 'c_hound', ['#a8603a', '#e0b88a', '#3d2c3e', '#ffb03a'], 1.02], ['skitter', 'c_skitter', ['#7a7a70', '#a8a090', '#d8c8a0', '#8affd8'], .95], ['glasswing', 'c_glasswing', ['#4a7a8a', '#a8d0c8', '#22343e', '#bff4ff'], 1, FLY],
  ['scrapdrone', 'c_drone', ['#b8763a', '#4a525e', '#d8d0bc', '#ffb03a'], .95, HOV], ['ratdrone', 'c_drone', ['#8a3a34', '#3a3434', '#d8b24a', '#ff4a3a'], .95, HOV], ['loader', 'c_loader', ['#d8982a', '#4a4e58', '#e8e0cc', '#ff5a3a'], .98, MACH],
  ['sprocket', 'c_loader', ['#a8502a', '#3a3a40', '#d8b24a', '#ff3a2a'], 1.02, MACH], ['glasseye', 'c_skitter', ['#b8a878', '#8a7a6a', '#8a4a5a', '#ffd84a'], 1.05], ['x_sump', 'c_skitter', ['#4a7a5a', '#8ab08a', '#2a3a34', '#6affe0'], 1.05],
  // Sunder
  ['strider', 'c_salter', ['#b89a78', '#e0ccb0', '#7a5a4a', '#8affff'], .92, [0, .5, 0, 1.2]], ['duneking', 'c_salter', ['#d8d0c0', '#f0e8d8', '#8a7a8a', '#ffb0ff'], 1, [0, .5, 0, 1.2]], ['crawler', 'c_crawler', ['#b88a4a', '#d8b888', '#5a4030', '#ffb347'], 1, WORM],
  ['x_long', 'c_crawler', ['#5a3a4a', '#a87a6a', '#d8a84a', '#ff8a5a'], 1.1, WORM], ['kite', 'c_kite', ['#a8643a', '#d8a070', '#3e2c28', '#ffd24a'], .95, FLY], ['mdrone', 'c_drone', ['#d8b83a', '#3a3e44', '#e8e8e0', '#6ad8ff'], .95, HOV],
  ['excavator', 'c_excavator', ['#d8982a', '#4a4e58', '#e8e4d8', '#ff5a3a'], .82, MACH], ['foreman7', 'c_excavator', ['#b84a2a', '#3a3a42', '#e8d8a8', '#6ad8ff'], .92, MACH], ['thresher', 'c_thresher', ['#b8a07a', '#e0d0a8', '#7a4a3a', '#ffd84a'], 1.05],
  // Cairn
  ['icejackal', 'c_hound', ['#dce6ee', '#f4f8fc', '#7a94b0', '#6ad8ff'], 1.04], ['rimecrawler', 'c_crawler', ['#b8d0e4', '#e4eef6', '#5a7a9a', '#8affff'], .95, WORM], ['sleetkite', 'c_kite', ['#8ab0d0', '#d8ecf8', '#4a6a8a', '#bff4ff'], .95, FLY],
  ['probe', 'c_probe', ['#24242c', '#4a4a58', '#8a2a2a', '#ff3a3a'], .92, HOV], ['frostmaw', 'c_mauler', ['#e0e8f0', '#b8ccdc', '#7a9ab8', '#6ad8ff'], .95, [0, 1, 0, 1.1]], ['x_pale', 'c_floater', ['#c8d8e8', '#f0f6fc', '#8aa8c8', '#bfe6ff'], .95, FLY],
  // Aurelis
  ['gdrone', 'c_drone', ['#5aa87a', '#e8ece8', '#d8b24a', '#ffe06a'], .95, HOV], ['servo', 'c_loader', ['#dce4ec', '#4a6a8a', '#d8b24a', '#6ad8ff'], .92, MACH], ['stalker', 'c_stalker', ['#6a4a8a', '#c8a8d8', '#2a2440', '#7affc0'], 1.05],
  ['bramble', 'c_brood', ['#5a7a4a', '#c8c890', '#8a4a6a', '#ff8ad8'], 1.08], ['x_tatter', 'c_stalker', ['#c8b8a8', '#e8e0d8', '#5a3a5a', '#ffd86a'], 1.05],
  // Cinder
  ['slagskitter', 'c_skitter', ['#3a3438', '#6a5a58', '#8a4a3a', '#ff7a2a'], .95], ['cinderhound', 'c_lurcher', ['#4a4044', '#8a5a4a', '#2a2228', '#ff6a2a'], 1], ['emberray', 'c_ray', ['#3a3034', '#8a4a3a', '#1e1a20', '#ff6a2a'], .95, FLY],
  ['provdrone', 'c_probe', ['#4a4238', '#2a2620', '#c8983a', '#ffb03a'], .92, HOV], ['cinderjaw', 'c_mauler', ['#4a3e3e', '#7a5a50', '#241e22', '#ff6a2a'], 1.04, [0, 1, 0, 1.1]], ['x_glass', 'c_ray', ['#4a3a6a', '#a87ad8', '#d8c8f0', '#ff8aff'], .95, FLY],
  // Hollow
  ['burrower', 'c_worm', ['#8a7a6a', '#c8a890', '#4a4a44', '#9affa0'], 1, WORM], ['deepburrower', 'c_worm', ['#c8c0b0', '#e8d8c8', '#6a7a6a', '#8aff6a'], 1, WORM], ['shaftfloater', 'c_floater', ['#4a6a6a', '#a8d0b8', '#2e4450', '#b8ff6a'], .95, FLY],
  ['broodfloater', 'c_floater', ['#5a8a5a', '#c8e8a8', '#2e4a34', '#8aff4a'], .98, FLY], ['hauler', 'c_hauler', ['#8a7a4a', '#4a4438', '#e8d8a8', '#ffcf6a'], .92, MACH], ['bigshift', 'c_hauler', ['#7a8a5a', '#3e3a30', '#f0e0a8', '#b8ff5a'], .98, MACH],
  ['deepmother', 'c_deepmother', ['#a8a89a', '#d8c8b8', '#4a5a4a', '#8aff6a'], 1.02], ['x_lantern', 'c_floater', ['#6a4a34', '#e8b87a', '#3a2a22', '#ffc84a'], .98, FLY],
  // Lanthorn and what came through the light
  ['mote', 'c_spindle', ['#16161c', '#34343e', '#ffffff', '#ffffff'], .92, HOV], ['herald', 'c_herald', ['#16161c', '#34343e', '#ffffff', '#ffffff'], 1, HOV], ['h_mote', 'c_spindle', ['#16161c', '#34343e', '#ffffff', '#ffffff'], .92, HOV],
  ['wa0', 'c_floater', ['#3a3a40', '#6a6a70', '#24242a', '#ffffff'], 1, FLY], ['wa1', 'c_lurcher', ['#5a5a5e', '#8a8a8e', '#2e2e34', '#ffffff'], 1.05], ['wa2', 'c_wirebeast', ['#7a5a4a', '#a88a7a', '#8a9098', '#ffb84a'], 1], ['wa3', 'c_mauler', ['#3e5a3a', '#8aa880', '#5a4a3a', '#ffffff'], 1, [0, 1, 0, 1.1]],
  // the Becalmed
  ['g_grazer', 'c_grazer', ['#a85a3a', '#d8a888', '#5a4a48', '#5affd8'], 1, [0, .6, 0, 1]], ['g_worm', 'c_worm', ['#7a6a8a', '#b8a0b0', '#4a4458', '#5affd8'], 1, WORM], ['g_ray', 'c_ray', ['#34303e', '#8a5ac0', '#a8a0c0', '#c08aff'], 1, FLY],
  ['g_walker', 'c_strider', ['#8a84a0', '#c8c0d8', '#4a4458', '#5affd8'], .98, [0, .5, 0, 1.4]], ['g_bell', 'c_bell', ['#34303e', '#8a6ac8', '#a8a0c0', '#5affd8'], .95, FLY],
  ['g_wake', 'c_thren', ['#8a84a0', '#34303e', '#d8d0f0', '#5affd8'], 1], ['g_wakeg', 'c_thren', ['#6a6284', '#22202a', '#a8a0c0', '#c08aff'], 1], ['g_cantor', 'c_cantor', ['#8a84a0', '#34303e', '#d8d0f0', '#5affd8'], 1.02, REST],
  // boardings
  ['b_drone', 'c_probe', ['#5a7a8a', '#34444e', '#c8d8e0', '#8dffef'], .9, HOV], ['b_loader', 'c_loader', ['#6a7a82', '#3a4248', '#c8782a', '#8dffef'], .95, MACH], ['b_mind', 'c_mind', ['#5a6a7a', '#3a4450', '#e8a03a', '#ffb84a'], .92, [0, 0, 0, 0]],
]);
// what is worn by more than one, or by somebody who is not an enemy
kind('wolf', live('c_hound', ['#6a4a7a', '#c8a8c8', '#d8d0b0', '#ff8aff'], 1.05)); kind('bear', live('c_mauler', ['#5a7a4a', '#a8b880', '#8a6a3a', '#ffe05a'], .95, [0, 1, 0, 1.1]));
kind('treant', live('c_brood', ['#6a4a8a', '#d0a0c8', '#e8d8b0', '#ff7ad8'], 1)); kind('mount_lurcher', live('c_lurcher', ['#4a4044', '#8a5a4a', '#8a1a24', '#ff3a2a'], .82));
kind('firepet', live('c_burner', ['#c8562a', '#4a4e58', '#e8e4d8', '#ffa03a'], 1, HOV)); kind('golempet', live('c_loader', ['#3a8a8a', '#34444e', '#e8e4d8', '#ffcf6a'], .9, MACH)); kind('waterpet', live('c_medic', ['#e8eef0', '#4a6a78', '#5ab0c8', '#6affc8'], 1, HOV)); kind('stormpet', live('c_arc', ['#4a5a9a', '#c8d0e8', '#e8c84a', '#9ad8ff'], 1, HOV));
kind('thren_n', live('c_thren', ['#c8c0e0', '#5a5470', '#ffffff', '#ffd86a'], 1)); kind('n_oolo', live('c_oolo', ['#8a5a4a', '#c8a088', '#4a2e2a', '#5affd8'], 1)); kind('sdrone', live('c_peg', ['#c8a86a', '#4a4e58', '#c8542a', '#8dffef'], .92, MACH));
{ const L = ['#f0ead8', '#9a8a6a', '#d8b24a', '#ffe9a0'], D = ['#2a2a34', '#4a3a44', '#8a1a1a', '#ff3a2a']; for (const [p, c] of [['l', L], ['d', D]]) { kind(`od_${p}_dps`, live('c_lamp', c, 1, HOV)); kind(`od_${p}_tank`, live('c_ward', c, 1, HOV)); kind(`od_${p}_healer`, live('c_mend', c, 1, HOV)); } }
// what lives between the lines depends on which front is open (front6.js)
kind('a_floater_war', live('c_floater', ['#4a4a50', '#8a8a90', '#2a2a30', '#ffffff'], .95, FLY)); kind('a_hound_war', live('c_lurcher', ['#5a5a58', '#8a8078', '#34343a', '#ffffff'], .98)); kind('a_skitter_war', live('c_wirebeast', ['#6a5a4a', '#a88a6a', '#5a6470', '#d8ff7a'], .85)); kind('a_mauler_war', live('c_mauler', ['#3e5a3a', '#8aa880', '#5a4a3a', '#c8ff8a'], .92, [0, 1, 0, 1.1]));
kind('corpse', prop('beacon', ['#e8eef0', '#4a6a78', '#5ab0c8', '#6affc8'], { size: .95 }));
for (const [k, c] of [['bike_j', ['#e8e2d0', '#4a5562', '#2e5a9e', '#6ad8ff']], ['bike_j2', ['#8a9098', '#4a5562', '#2e5a9e', '#6ad8ff']], ['bike_d2', ['#2a2a32', '#4a4450', '#8a1a24', '#ff3a2a']]]) kind(k, prop('speeder', c));
if (PETS.golempet) PETS.golempet.scale = .85;
