import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
out=sys.argv[1]; path=sys.argv[2] if len(sys.argv)>2 else None; regs=(sys.argv[3] if len(sys.argv)>3 else 'duhrmarrow,brannoch,glasmuir,vhalkenn,teskaroth,aurmouth').split(',')
SP={'duhrmarrow':(('firebolt','starshard'),('firering','windward')),'brannoch':(('galeblade','lance'),('cyclone','stoneskin')),'glasmuir':(('meteor','squall'),('gravity','quake')),'vhalkenn':(('firestorm','boulder'),('flamewall','timeslip')),'teskaroth':(('starfall','leech'),('firering','crimson')),'aurmouth':(('magmashard','starwind'),('cyclone','windward')),'vale':(('firestorm','starfall'),('cyclone','windward')),'shore':(('meteor','lance'),('firering','windward')),'tally':(('starwind','magmashard'),('quake','windward'))}
p=Play(390,844,True,2,path=path); p.ready(); ims=[]
for r in regs:
    a,d=SP[r]; p.start(r,floor=2,level=9,spells=a,defs=d)
    p.ev("""([r])=>{ const {G,RD,S}=__LL; return import('./js/data.js').then(D=>{ const R=D.REGIONS[r], M=R.mix[Math.min(2,R.mix.length-1)].map(x=>x[0]); const rm=G.map.rooms.filter(q=>q.type==='pack').sort((a,b)=>(b.x1-b.x0)-(a.x1-a.x0))[0]||G.map.rooms[1]; G.P.x=rm.cx; G.P.z=rm.cz+1.5; G.foes=G.foes.filter(e=>Math.hypot(e.x-G.P.x,e.z-G.P.z)>16); const L=[R.named[0],...M,...M,...M]; L.forEach((k,i)=>{ const a=i/L.length*6.283+.5, d=4.4+(i%3)*1.1; const e=G.spawnTest(k,Math.sin(a)*d*.72,-1.2+Math.cos(a)*d*.9); e.aggro=1; e.rise=0; e.cd=.8+(i%5)*.3; }); S.run.purse=184; }); }""",[r])
    p.ev("()=>{ window.__inp={mx:0,mz:0,aim:false,aimA:0,auto:true}; }")
    p.step(16,1/30,True,"G.P.hp=G.st.hp*.82; G.P.mana=G.st.mana*.7;"); p.ev("()=>{ __gm.defend(0); }"); p.step(9,1/30,True,"G.P.hp=G.st.hp*.82;"); p.ev("()=>__LL.UI.tickHud()"); p.shot(f'/tmp/sh_{r}.jpg',92); ims.append(Image.open(f'/tmp/sh_{r}.jpg').convert('RGB').copy()); print(r,[e[:200] for e in p.errs()[0]][:2])
w,h=585,1266; n=len(ims); c=3; S=Image.new('RGB',(w*c,h*((n+c-1)//c)))
for i,im in enumerate(ims): S.paste(im.resize((w,h),Image.LANCZOS),((i%c)*w,(i//c)*h))
S.save(out,quality=88); p.close()
