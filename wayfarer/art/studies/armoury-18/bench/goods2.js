const Pl=await import('/games/wayfarer/js/places.js');const {ITEMS}=await import('/games/wayfarer/js/data.js');for(const f of ['crafts','armory','clothes','spellbook'])await import('/games/wayfarer/js/'+f+'.js');
S.eq=S.eq||{};S.opts=S.opts||{};const ids=('a_cuirass_steel a_mail_chain a_legs_chain a_gaunt_iron a_gaunt_dead a_gloves a_mitts_frost c_gloves_mage a_bracers_jungle c_cloak_storm c_cloak_dream c_cloak_jungle a_greaves_steel a_boots_storm c_circlet x_tincrown').split(' ');const o=[];
for(const id of ids){if(!ITEMS[id]){console.log('no',id);continue}const m=Pl.itemMesh(id);const g=new THREE.Group();g.add(m);o.push({o:g,id})}
await new Promise(r=>setTimeout(r,4000));
return sheet(o.map(q=>{const b=new THREE.Box3().setFromObject(q.o),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3());return {o:q.o,at:[c.x,c.y,c.z],R:s.length()*.56,a:.5,p:.75}}),240,240,8)
