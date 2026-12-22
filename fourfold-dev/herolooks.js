// Fourfold: what each kind of tower wears. One line for the first pick, then two for each second pick: levels 2 and 3, and levels 4 and 5.
// weapon type:art, shield kite:art, then clothes by their art name; #colour dyes a plain piece. "fiddle" plays one instead of holding a weapon.
export const WEAR = {
  fighter: [
    { a: ['mace:w_mace_rusty kite:sh_shire a_mail_chain a_coif_chain', 'sword:w_sword_steel kite:sh_plains a_mail_brig a_kettle_watch'], b: [
      ['mace:w_mace_steel kite:sh_empire a_cuirass_iron a_helm_iron', 'mace:w_mace_machine kite:sh_machine a_cuirass_machine a_helm_machine'],
      ['sword:w_sword_steel kite:sh_bright a_cuirass_steel a_helm_steel c_cloak_plain#3a62a8', 'sword:w_sword_bright kite:sh_bright a_cuirass_bright a_helm_bright c_cloak_bright'],
      ['mace:w_mace_peaks round:sh_giant a_mail_peaks a_cap_peaks', 'mace:w_mace_godbones round:sh_godbones a_basaltplate a_helm_fire c_cloak_peaks'],
      ['mace:w_mace_bark kite:sh_elder a_bark_vest a_bark_cap', 'spear:w_spear_bark kite:sh_elder a_cuirass_elder a_helm_elder c_cloak_elder']] },
    { a: ['axe:w_axe_steel a_jerkin', 'axe:w_axe_shire a_padded x_redbandana'], b: [
      ['axe:w_axe_rusty a_coat_studded x_redbandana', 'axe:w_axe_dead a_mail_fire x_bonecrown c_cloak_plain#8a1a1a'], ['axe:w_axe_giant a_mail_frost a_cap_frost', 'axe:w_axe_frost a_mail_frost a_helm_giant c_cloak_frost'],
      ['axe:w_axe_bark a_jaguarhide', 'axe:w_axe_godbones a_jaguarcoat a_helm_godbones c_cloak_jungle'], ['axe:w_axe_canyon a_mail_canyon a_cap_canyon', 'axe:w_axe_empire a_mail_brig a_helm_dead c_cloak_godbones']] },
    { a: ['sword:w_sword_silver a_mail_scale a_cap_scale', 'spear:w_spear_steel a_mail_brig a_cap_plains'], b: [
      ['spear:w_spear_plains a_mail_plains a_cap_plains c_cloak_plains', 'spear:w_spear_empire a_cuirass_empire a_helm_empire c_cloak_empire'], ['sword:w_sword_empire a_tabard_watch a_kettle_watch c_cloak_plain#a02838', 'sword:w_sword_lamp a_cuirass_lamp a_helm_lamp c_cloak_ermine'],
      ['mace:w_mace_plains a_tabard_watch a_postcap', 'mace:w_mace_lamp a_gilt a_gilthelm c_cloak_plain#2a3a6a'], ['hammer:w_hammer_market a_mail_market a_cap_market', 'sword:w_sword_giant a_cuirass_sands a_helm_sands c_cloak_sands']] },
    { a: ['sword:w_sword_plains a_coat_river', 'sword:w_sword_rusty a_mail_shire a_cap_shire'], b: [
      ['sword:w_sword_river a_coat_river c_hat_river', 'sword:w_sword_dream a_cuirass_river a_helm_river'], ['hammer:w_hammer_steel a_coat_shire', 'hammer:w_hammer_storm a_cuirass_giant a_helm_giant'],
      ['spear:w_spear_silver a_mail_elder a_cap_sky', 'spear:w_spear_storm a_mail_sky a_helm_steel c_cloak_sky'], ['sword:w_sword_machine a_mail_brig a_coif_chain', 'sword:w_sword_under a_cuirass_under a_helm_under c_cloak_plain#30303c']] },
  ],
  rogue: [
    { a: ['dagger:w_dagger_steel a_coat_dark c_hood_dark', 'dagger:w_dagger_rusty a_coat_under c_hood_grey'], b: [
      ['dagger:w_dagger_dream a_coat_under c_hood_dark c_cloak_plain#3a3050', 'dagger:w_dagger_dream a_coat_dark c_hood_dead c_cloak_dream'], ['dagger:w_dagger_silver a_coat_sands c_hat_sands', 'dagger:w_dagger_sands a_mail_canyon c_hat_sands c_cloak_canyon'],
      ['dagger:w_dagger_market c_coat_town c_hat_scholar', 'dagger:w_dagger_lamp a_coat_dark c_hood_grey c_cloak_plain#1a1a22'], ['dagger:w_dagger_fire c_fine#8a1f30 c_circlet', 'dagger:w_dagger_godbones c_gown#8a1f30 x_redbandana c_cloak_plain#a01528']] },
    { a: ['bow:w_bow_plains a_coat_hunter c_hood', 'bow:w_bow_rusty a_jerkin a_cap'], b: [
      ['bow:w_bow_steel a_coat_canyon a_cap_canyon', 'bow:w_bow_sky a_coat_sky a_cap_sky c_cloak_sky'], ['bow:w_bow_jungle a_mail_jungle a_cap_jungle', 'bow:w_bow_jungle a_jaguarcoat a_cap_jungle c_cloak_jungle'],
      ['bow:w_bow_river a_coat_plains a_cap_plains', 'bow:w_bow_sands a_mail_plains a_cap_plains c_cloak_plains'], ['bow:w_bow_elder a_mail_elder c_hood#4a7a3a', 'bow:w_bow_elder a_mail_elder a_helm_elder c_cloak_elder']] },
    { a: ['dagger:w_dagger_fen a_coat_fen a_cap_fen', 'dagger:w_dagger_bark c_robe_fen'], b: [
      ['dagger:w_dagger_jungle c_coat_town#3a6a3a a_cap_sky', 'dagger:w_dagger_machine a_coat_shire a_cap_sky c_cloak_plain#5a8a2a'], ['dagger:w_dagger_rusty c_robe_dead c_hood_grey', 'dagger:w_dagger_fen c_robe_dead c_hood_dead c_cloak_dead'],
      ['dagger:w_dagger_jungle a_mail_jungle a_cap_isles', 'dagger:w_dagger_isles a_mail_isles a_cap_isles c_cloak_godbones'], ['dagger:w_dagger_hive a_mail_hive a_cap_hive', 'dagger:w_dagger_hive c_robe_hive a_cap_hive c_cloak_hive']] },
    { a: ['mace:w_mace_shire a_coat_shire c_hat_shire', 'dagger:w_dagger_shire c_shirt_apron c_kerchief'], b: [
      ['mace:w_mace_kiln a_coat_shire a_cap_sky', 'mace:w_mace_kiln a_cuirass_kiln a_kettle_watch c_cloak_travel'], ['hammer:w_hammer_shire a_coat_peaks a_cap_peaks', 'hammer:w_hammer_hive a_coat_hunter a_cap_canyon c_cloak_canyon'],
      ['hammer:w_hammer_machine a_coat_shire a_helm_machine', 'hammer:w_hammer_machine a_cuirass_machine a_cap_sky c_cloak_travel'], ['dagger:w_dagger_market c_fine a_cap_market', 'dagger:w_dagger_market a_mail_market a_cap_market c_cloak_market']] },
  ],
  mage: [
    { a: ['staff:w_staff_firebolt c_robe_fire', 'staff:w_staff_firebolt c_robe_plain#9a3a1a c_hood#d8502a'], b: [
      ['staff:w_staff_fireball c_robe_fire a_cap_peaks', 'staff:w_staff_fireball c_robe_fire a_tincrown c_cloak_plain#d8601a'], ['staff:w_staff_sands a_mail_fire a_helm_fire', 'staff:w_staff_sunlance a_basaltplate a_helm_fire c_cloak_plain#5a2a1c'],
      ['staff:w_staff_sunlance c_robe_peaks a_cap_jungle', 'staff:w_staff_sunlance c_robe_peaks a_cap_jungle c_cloak_plain#f0a030'], ['staff:w_staff_firebolt c_shirt_apron x_redbandana', 'staff:w_staff_fireball a_coat_river c_circlet c_cloak_plain#b82a1a']] },
    { a: ['staff:w_staff_frost c_robe_frost', 'staff:w_staff_icespear c_robe_blue c_hood#9ad0f0'], b: [
      ['staff:w_staff_frost c_robe_frost c_circlet', 'staff:w_staff_frost c_robe_frost c_hood_wool c_cloak_frost'], ['staff:w_staff_icespear c_robe_blue a_cap_frost', 'staff:w_staff_icespear c_robe_frost a_cap_frost c_cloak_sky'],
      ['staff:w_staff_frost a_mail_frost a_helm_steel', 'staff:w_staff_frost a_cuirass_under a_helm_under c_cloak_frost'], ['staff:w_staff_icespear c_robe_dead c_hood_grey', 'staff:w_staff_gravechill c_robe_frost c_hood_dead c_cloak_dead']] },
    { a: ['staff:w_staff_spark a_coat_storm c_hat_storm', 'staff:w_staff_spark c_robe_blue c_hood#e8c830'], b: [
      ['staff:w_staff_lightning c_robe_tide c_circlet', 'staff:w_staff_lightning a_cuirass_storm a_helm_storm c_cloak_storm'], ['staff:w_staff_sky a_coat_sky a_cap_sky', 'staff:w_staff_sky a_mail_sky c_circlet c_cloak_sky'],
      ['staff:w_staff_chainlight c_robe_scholar c_hat_scholar', 'staff:w_staff_machine c_robe_conj a_helm_machine c_cloak_plain#3a4a9a'], ['staff:w_staff_isles c_robe_tide c_hat_storm', 'staff:w_staff_river c_robe_tide a_cap_isles c_cloak_storm']] },
    { a: ['staff:w_staff_dream c_robe_conj c_hat_wizard#5a3a8a', 'staff:w_staff_under c_robe_scholar c_hat_scholar'], b: [
      ['staff:w_staff_machine c_robe_alter c_hat_scholar', 'staff:w_staff_machine c_robe_lamp c_hat_lamp c_cloak_plain#d0a830'], ['staff:w_staff_dream c_robe_dream c_hat_dream', 'staff:w_staff_dream c_robe_dream c_hat_dream c_cloak_dream'],
      ['staff:w_staff_under c_robe_illusion c_circlet', 'staff:w_staff_under a_cuirass_dream a_helm_dream c_cloak_plain#3a2460'], ['staff:w_staff_chainlight c_robe_conj c_hat_wizard#8a3a9a', 'staff:w_staff_callwolf c_robe_silk c_hat_wizard#c84aa0 c_cloak_market']] },
  ],
  healer: [
    { a: ['staff:w_staff_holyspark c_robe_plain#f0e8d0', 'mace:w_mace_lamp c_robe_lamp'], b: [
      ['staff:w_staff_holyspark c_robe_lamp c_hat_lamp', 'staff:w_staff_sunlance c_robe_lamp c_hat_lamp c_cloak_bright'], ['mace:w_mace_silver kite:sh_bright a_cuirass_lamp a_helm_lamp', 'mace:w_mace_lamp kite:sh_bright a_cuirass_bright a_helm_lamp c_cloak_plain#f0e8d0'],
      ['mace:w_mace_steel c_robe_plain#a82030 c_hood#a82030', 'mace:w_mace_lamp a_cuirass_lamp c_hood#8a1020 c_cloak_plain#8a1020'], ['staff:w_staff_sunlance c_robe_silk c_circlet', 'staff:w_staff_sunlance a_cuirass_bright c_circlet c_cloak_sky']] },
    { a: ['staff:w_staff_nettlelash c_robe_elder', 'staff:w_staff_shire c_smock#7a9a5a c_straw'], b: [
      ['staff:w_staff_mend c_robe_elder c_straw', 'staff:w_staff_mend c_robe_elder a_helm_elder c_cloak_shire'], ['staff:w_staff_nettlelash a_bark_vest a_bark_cap', 'staff:w_staff_nettlelash a_cuirass_elder a_bark_cap c_cloak_elder'],
      ['staff:w_staff_callwolf a_jaguarhide', 'staff:w_staff_callwolf a_redeyehide a_helm_godbones c_cloak_frost'], ['staff:w_staff_sky c_robe_silk c_veil', 'staff:w_staff_dream c_robe_silk a_helm_dream c_cloak_dream']] },
    { a: ['fiddle c_shirt#2a7a8a c_hat_shire', 'fiddle c_tunic#a85a2a c_cap_town#a82a5a'], b: [
      ['fiddle a_mail_scale a_cap_plains', 'fiddle a_cuirass_empire a_cap_plains c_cloak_empire'], ['fiddle c_fine#2a6a9a c_hat_scholar', 'fiddle c_fine#2a6a9a a_cap_market c_cloak_ermine'],
      ['fiddle c_shirt#d83a6a c_kerchief#e8b830', 'fiddle c_fine#d83a6a a_cap_hive c_cloak_market'], ['fiddle c_robe_dead c_hood_dark', 'fiddle c_robe_dead c_veil c_cloak_dead']] },
    { a: ['staff:w_staff_gravechill c_robe_grey c_hood_grey', 'staff:w_staff_under c_robe_dead'], b: [
      ['staff:w_staff_gravechill c_robe_plain#6a1a3a c_hood_dark', 'staff:w_staff_gravechill c_gown#6a1030 c_circlet c_cloak_plain#4a0a20'], ['staff:w_staff_under c_robe_fen c_hat_fen', 'staff:w_staff_nettlelash c_robe_fen c_hat_fen c_cloak_plain#4a3a70'],
      ['staff:w_staff_raiseskel c_robe_dead c_hood_dead', 'staff:w_staff_raiseskel a_cuirass_dead a_helm_dead c_cloak_dead'], ['staff:w_staff_under c_robe_illusion c_hood_dark', 'staff:w_staff_dream a_cuirass_dream x_bonecrown c_cloak_plain#2a1440']] },
  ],
};
export const LOOKS = 6;
// which people each of a branch's six looks belongs to: all sixteen peoples turn up in every class
const ORDER = [0, 6, 10, 3, 14, 7, 1, 15, 4, 12, 9, 2, 13, 5, 11, 8];
export const peopleOf = (ci, bi, k) => ORDER[(ci * 5 + bi * 6 + k) % 16];
const dye = { c_tunic: 0x5a7a4a, c_shirt: 0x7a4a2a, c_smock: 0xb8a888, c_robe_plain: 0x7a6a5a, c_gown: 0x7a2f5a, c_coat_town: 0x3a3a5a, c_shirt_apron: 0x8a9ab0, c_cloak_plain: 0x5a5a48, c_hat_wizard: 0x5a3a8a, c_hood: 0x5a6a4a, c_kerchief: 0xb8402a, c_cap_town: 0x5a5240, c_fine: 0x7a2f5a };
export function gearFrom(s) { const g = {}; for (const t of s.split(' ')) { if (t === 'fiddle') { g.fiddle = 1; continue; } if (t.includes(':')) { const [ty, art] = t.split(':'); if (ty === 'kite' || ty === 'round') g.shield = { type: ty, art, col: 0x3a62a8 }; else g.weapon = { type: ty, art }; continue; }
  const [art, c] = t.split('#'), col = c ? parseInt(c, 16) : dye[art] ?? 0x8a7a5a, o = { art, col, col2: 0xffffff, trim: 0xe8d49a }; if (/^c_cloak/.test(art)) g.back = { type: 'cloak', ...o }; else if (/^(a_helm|a_cap|a_coif|a_kettle|a_postcap|a_gilthelm|a_bark_cap|a_tincrown|a_padded_cap|x_|c_hat|c_hood|c_circlet|c_straw|c_veil|c_bonnet|c_kerchief|c_cap)/.test(art)) g.head = { type: /hood/.test(art) ? 'hood' : /helm|gilthelm/.test(art) ? 'helm' : /wizard/.test(art) ? 'wizard' : 'cap', ...o }; else g.chest = { cls: /robe|gown/.test(art) ? 'robe' : /cuirass|basalt|a_gilt/.test(art) ? 'heavy' : 'light', ...o }; } return g; }
