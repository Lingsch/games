#!/usr/bin/env python3
# dr.py OUT.png W H COLS 'JSON' : draw people in outfits. JSON: [[form, "id id id", {opts}]...]; opts a p R at sp (speed) wp (weapon item) kind, look
import sys,json,subprocess
out,w,h,c,js=sys.argv[1:6]
src=open('/home/claude/night/common.js').read()+'''
const {ITEMS}=await import('/games/wayfarer/js/data.js');await import('/games/wayfarer/js/crafts.js');await import('/games/wayfarer/js/armory.js');
const slot=id=>ITEMS[id]?.slot||(/cloak|cape/.test(id)?'back':/robe|cuirass|chest|coat|vest|plate|mail|jerkin|tunic|gambeson|tabard|hauberk|brig$|hide|leathers|doublet|harness/.test(id)?'chest':/helm|hood|hat|cap|crown|mask|veil|coif|kettle|turban|circlet/.test(id)?'head':/greave|breech|_legs|trous|chausse/.test(id)?'legs':/boot|clog|sabat|sandal|shoe|runner/.test(id)?'feet':/gaunt|glove|bracer|mitt|cuffs/.test(id)?'hands':'chest');
const L_='''+js+''';const o=[];
for(const [k,ids,q={}] of L_){const f=forms.find(f=>f.k===k||f.k.endsWith(k))||forms[0];const gear={};for(const id of ids.split(' ').filter(Boolean))gear[slot(id)]={art:id,cls:'light',type:'cap'};if(q.wp)gear.weapon=ITEMS[q.wp].look;if(q.sh)gear.shield=ITEMS[q.sh].look;
 let m;if(q.kind||q.look){const lk=C.makeLook('z'+k+(q.seed||''),{...(q.kind?{kind:q.kind,skin:q.skin||0xefe8d4}:{}),...(q.look||{})});await wait(()=>C.buildHuman&&(q.kind||CM.templateFor(lk,{})),200);m=C.buildHuman(lk,gear)}else m=await mk(f.k,gear,q.o||{},q.v||0);
 await wait(()=>!m.suit||m.suit.ready,160);for(let i=0;i<(q.n||10);i++)C.animate(m,.05,{speed:q.sp||0,...(q.st||{})});const n=+f.k.slice(0,2),small=n>10,mid=n===2||n===9;
 if(q.sp)m.root.position.y=0;const hd=q.head;o.push({o:m.root,at:q.at||(hd?[0,small?1.0:mid?1.15:1.4,0]:[0,small?.72:mid?.78:.95,0]),R:q.R||(hd?.42:small?.80:mid?.92:1.12),a:q.a??.45,p:q.p??.12})}
if(window.wfArtErrors?.length)console.log('ART',JSON.stringify(window.wfArtErrors).slice(0,700));
return sheet(o,'''+w+','+h+','+c+''')'''
open('/home/claude/night/_dr.js','w').write(src)
r=subprocess.run(['python3','lab.py','_dr.js',out],cwd='/home/claude/night',capture_output=True,text=True);t=r.stdout+r.stderr
print('\n'.join(l for l in t.split('\n') if 'ERR' in l or 'ART' in l or 'rror' in l and 'accounts' not in l and '404' not in l)[:1500] or 'drawn')
