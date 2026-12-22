// Fourfold: what stands about on each map. big: things that leave no room for a tower (drawn to fit the space they take); small: odds and ends
// that lie flat; keep: what the road leads to. [model, radius in tiles, options for the model]
const T = (...c) => ({ t: c });
export const LAND = {
  frost: { keep: 'mk_tower', big: ['n_pine0', 'n_pine1', 'n_rock1', 'fp_ice', 'n_rock0'], small: [['v_moss', .3], ['n_rock2', .3], ['n_drift', .5], ['v_ore', .3]] },
  storm: { keep: 'k_light', big: ['n_searock0', 'n_searock1', 'n_seapine0', 'n_rock2', 'boat'], small: [['n_reeds', .45], ['s_shells', .3], ['n_drift', .5], ['s_anchor', .4]] },
  isles: { keep: 'c_isles', big: ['n_palm', 'n_palm', 'n_searock0', 'k_coral1', 'k_coral2', 'boat'], small: [['s_shells', .32], ['v_flower', .22], ['n_fern', .35], ['n_drift', .45]] },
  plains: { keep: 'c_plains', big: ['n_oak1', 'n_rock0', ['tent2', T(0xc8603a)], 'n_bush1', 'n_oak0'], small: [['v_wheat', .3], ['v_flower', .22], ['n_reeds', .35], ['n_rock2', .25]] },
  sands: { keep: 'c_sands', big: ['n_palm', 'n_hoodoo', 'pillarb', 'fp_cactus', 'n_palm'], small: [['n_scrub', .35], ['n_bones', .4], ['pot1', .18], ['n_spine', .5]] },
  canyon: { keep: 'x_mill', big: ['n_redrock0', 'n_redrock1', 'n_hoodoo', 'fp_cactus', 'x_cairn'], small: [['n_scrub', .35], ['n_spine', .5], ['n_bones', .4], ['x_stake', .35]] },
  jungle: { keep: 'j_pyramid', big: ['n_jtree0', 'n_jtree1', 'n_palm', 'j_altar', 's_jaguar'], small: [['n_fern', .4], ['v_flower', .24], ['j_fern', .35], ['v_bush', .3]] },
  river: { keep: 'c_river', big: ['n_willow', 'n_rock0', 'fp_bamboo', 'boat', 'n_willow'], small: [['n_reeds', .45], ['v_flower', .22], ['fp_reed', .4], ['n_rock2', .25]] },
  fen: { keep: 'c_fen', big: ['n_dead0', 'n_willow', 'fp_shroom', 'n_dead1', 'ff_hut'], small: [['n_reeds', .45], ['v_shroom', .22], ['fp_reed', .4], ['v_moss', .28]] },
  peaks: { keep: 'c_peaks', big: ['n_rock0', 'n_rock1', 'n_pine1', 'n_menhir', 'o_stones3'], small: [['n_heather', .32], ['v_moss', .3], ['n_rock2', .3], ['v_thistle', .22]] },
  fire: { keep: 'c_fire', big: ['n_spire', 'n_basalt', 'r_fire', 'n_spire', 'l_spikes'], small: [['l_crack', .6], ['v_thistle', .24], ['ff_burnt', .5], ['r_rubble', .35]] },
  sky: { keep: 'c_sky', big: ['n_birch', 'pillar', 'pillarb', 'n_ball', 'n_birch'], small: [['v_flower', .22], ['n_rock2', .28], ['v_moss', .3], ['n_ruinbit', .5]] },
  elder: { keep: 'c_elder', big: ['rv_tree', 'fp_giant', 'n_oak2', 'n_stump', 'n_oak0'], small: [['n_fern', .4], ['v_shroom', .22], ['n_log', .5], ['v_flower', .22]] },
  dead: { keep: 'c_dead', big: ['fp_dead', 'n_dead0', 'pillarb', 'ff_cairn', 'n_dead1'], small: [['headstone0', .3], ['n_bones', .45], ['ff_bones', .5], ['headstone2', .3]] },
  machine: { keep: 'mk_machine', big: ['fp_gear', 'x_tank', 's_orecart', 'h_coil', 'h_tank'], small: [['h_grate', .5], ['m_track', .6], ['s_wheel', .25], ['r_rubble', .35]] },
  under: { keep: 'c_under', big: ['fp_crystal', 'x_shard', 'fp_shroom', 'n_menhir', 'fp_crystal'], small: [['j_mush', .28], ['v_shroom', .22], ['f_rubble', .35, T(0x8a88a8)], ['r_candle', .22]] },
  shire: { keep: 'c_shire', big: ['n_apple', 'n_hay', 'cart', 'n_oak1', 'well'], small: [['v_wheat', .3], ['n_turnips', .5], ['v_flower', .22], ['k_bale', .35, T(0xe8c050)]] },
  empire: { keep: 'c_empire', big: ['pillar', 'pillarb', ['statue', T(0xd8d4c8)], 'n_oak0', 'o_folly'], small: [['n_ruinbit', .55], ['r_rubble', .35], ['f_slab', .4, T(0xd8d0c0)], ['v_flower', .22]] },
  giant: { keep: 'c_giant', big: ['fp_giant', 'n_rock1', 'n_oak2', 'n_menhir', 'n_rock0'], small: [['n_log', .55], ['n_fern', .42], ['v_shroom', .26], ['n_bones', .5]] },
  bright: { keep: 'c_bright', big: ['pillar', 'n_palm', 'boat', 'pillarb', 'n_searock1'], small: [['s_shells', .32], ['g_jar', .18], ['v_flower', .22], ['n_reeds', .4]] },
  market: { keep: 'c_market', big: [['stall', T(0xd04a3a)], ['tent2', T(0x8a3ac8)], 'cart', ['stall', T(0x2a8ac8)], 's_drum'], small: [['crate', .24], ['barrel', .2], ['sack', .2], ['g_jar', .2]] },
  dream: { keep: 'c_dream', big: ['fp_shroom', 'e_circle', 'n_ball', 'n_birch', 'fp_shroom'], small: [['j_mush', .3], ['v_flower', .24], ['r_candle', .24], ['v_shroom', .24]] },
  godbones: { keep: 'o_ossuary', big: ['n_searock1', 'fp_rock', 'o_nest', 'n_dead1', 'n_searock0'], small: [['n_bones', .6], ['ff_bones', .55], ['f_bones', .4], ['n_scrub', .35]] },
  hive: { keep: 'h_hive', big: ['fp_thorn', 'n_ball', 'n_hay', 'n_birch', 'fp_rock'], small: [['v_flower', .26], ['v_shroom', .24], ['n_scrub', .35], ['v_wheat', .3]] },
};
