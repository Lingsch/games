import json,sys
S=open('/home/claude/wftest/start.js').read(); seed=sys.argv[1]; S=S.replace("people: 'human', calling: 'sellsword', look: { seed: 'face1' }","people: Object.keys(window.PPL)[%s %% Object.keys(window.PPL).length], calling: Object.keys(window.CLL)[%s %% Object.keys(window.CLL).length], look: { seed: 'face%s' }"%(seed,seed,seed)); ms=int(sys.argv[2]); opt=(sys.argv[3] if len(sys.argv)>3 else '') or '{}'; how=sys.argv[4] if len(sys.argv)>4 else ''
MKJ=open('/home/claude/wftest/monkey.js').read()
IMP="(async()=>{const D=await import('/wayfarer/js/data.js');window.MOBSX=D.MOBS;window.ITEMSX=D.ITEMS;window.UIX=await import('/wayfarer/js/ui.js');window.QDX=(await import('/wayfarer/js/quests.js')).Q.QD;const {G,X}=wf;const L=[];for(const o of G.cells.vale.objs)if(typeof o.to==='string'&&!L.includes(o.to))L.push(o.to);window.DLX=L;return L.length})()"
L=[{"js":"location.reload()"},{"wait":2500},{"until":"!!window.wf && !!document.querySelector('#title button')","max":90},{"wait":1500},{"js":"(async()=>{const D=await import('/wayfarer/js/data.js');window.PPL=D.PEOPLES;window.CLL=D.CALLINGS;return 1})()"}]
def run(seed,ms,opt): return [{"js":MKJ},{"js":IMP},{"js":"(async()=>JSON.stringify(await MK(%s,%d,%s)))()"%(seed,ms,opt)}]
if how.startswith('test:'):
    _,name,k=(how.split(':')+['99'])[:3]; d=json.load(open(f'/home/claude/wftest/{name}.json'))
    for i,s in enumerate(d['steps'][:int(k)]):
        if 'reload' in s: L+=[{"reload":1},{"wait":2500},{"until":"!!window.wf && !!document.querySelector('#title button')","max":90},{"wait":1500}]
        if 'js' in s: L.append({"js":"(async()=>{try{return await ("+s['js'].strip().rstrip(';')+")}catch(e){return 'step %d: '+e.message}})()"%i if s['js'].lstrip().startswith('(') else s['js']})
        if s.get('wait'): L.append({"wait":min(s['wait'],600)})
    L+= [{"js":"'"+how+"'"}]+run(seed,ms,opt)
else:
    U="1"
    if how in ('choir','harron','river','folly'):
        U="(async()=>{const {S,X,Gm}=wf;S.world.fallOn=1;S.world.vfall={ends:[{line:'%s',day:1,grade:'well'}],due:1,seed:%s,doom:'%s'};Gm.enterCell('vale',{x:2,z:6,yaw:0});wf.step(5);const f=X.vfall.now();return f?JSON.stringify([f.line,f.exit]):'no fall'})()"%('river' if how=='choir' else 'choir',seed,how)
    if how=='mortal': U="(()=>{const {S}=wf;S.cheat=null;S.lvl=4;S.hp=80;S.gold=60;return 'mortal'})()"
    if how=='old': U="(()=>{const {S}=wf;S.clock=1440*200+600;S.lvl=45;S.gold=40000;for(const k in S.skills)S.skills[k].v=70;return 'old'})()"
    L+=[{"js":S},{"js":"(()=>{const K=%s;wf.S.hardy=K%%3===0?1:wf.S.hardy;wf.S.worldSize=['small','medium','large'][K%%3];return [wf.S.people,wf.S.calling,wf.S.worldSize,wf.S.hardy].join(' ')})()"%seed},{"wait":1500},{"js":U}]+run(seed,ms,opt)
import os; json.dump(L,open(os.environ.get('LIVE','/tmp/live')+'/go.json','w'))
