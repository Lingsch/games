const Pl=await import('/games/wayfarer/js/places.js');const {ITEMS}=await import('/games/wayfarer/js/data.js');for(const f of ['crafts','armory','clothes','spellbook'])await import('/games/wayfarer/js/'+f+'.js');
S.eq=S.eq||{};S.opts=S.opts||{};const ids=(window.NIDS||'p_heal g_iron st_spark st_meteor sc_lightning x_fiddle a_cuirass_steel c_robe_dream c_cloak_storm a_helm_dead a_boots a_gaunt_iron a_legs_chain c_hat_dream k_jail b_law m_wolfpelt gem_ruby x_barrel a_mail_jungle a_coat_storm c_dress a_mitts_frost x_tincrown').split(' ');const o=[];
for(const id of ids){if(!ITEMS[id]){console.log('no',id);continue}const m=Pl.itemMesh(id);const g=new THREE.Group();g.add(m);o.push({o:g,id})}
await new Promise(r=>setTimeout(r,4000));
return sheet(o.map(q=>{const b=new THREE.Box3().setFromObject(q.o),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());return {o:q.o,at:[c.x,c.y,c.z],R:s.length()*.56,a:.5,p:.75}}),240,240,8)
