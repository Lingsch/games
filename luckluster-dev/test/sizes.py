import sys; sys.path.insert(0,'/home/claude/llbake')
from play import Play
from PIL import Image
ims=[]
for (w,h) in ((375,667),(430,932),(667,375),(932,430)):
    p=Play(w,h,True,1); p.ready(); p.start('vhalkenn',floor=2,level=9,spells=('firebolt','galeblade','shard'),defs=('firering','windward'))
    p.ev("()=>{ const {G,S}=__LL; const rm=G.map.rooms.find(q=>q.type==='pack'); G.P.x=rm.cx; G.P.z=rm.cz+3; const e=G.spawnTest('thunderram',1.5,-4); e.rise=0; }"); p.step(24,1/30,True,"G.P.hp=G.st.hp; G.P.inv=9;"); p.ev("()=>{ __LL.S.toasts.length=0; __LL.UI.view.screen='run'; __LL.UI.tickHud(); }"); p.shot('/tmp/_z.jpg',90); ims.append(Image.open('/tmp/_z.jpg').convert('RGB').copy())
    print((w,h),p.ev("""()=>{ const ids=['bossBar','mini','pauseB','orbHp','orbMp','defs','atk','swapB','pots','where']; const R=ids.map(i=>[i,document.getElementById(i)]).filter(x=>x[1]&&x[1].offsetParent!==null||x[1]&&getComputedStyle(x[1]).position==='fixed').map(([i,e])=>[i,e.getBoundingClientRect()]).filter(x=>x[1].width>0); const hit=[]; for(let a=0;a<R.length;a++) for(let b=a+1;b<R.length;b++){ const p=R[a][1],q=R[b][1]; const ox=Math.min(p.right,q.right)-Math.max(p.left,q.left), oy=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top); if(ox>3&&oy>3) hit.push(R[a][0]+'/'+R[b][0]+' '+Math.round(ox)+'x'+Math.round(oy)); } return hit; }"""),p.errs()[0][:2]); p.close()
W=375+430+932; S=Image.new('RGB',(W,932)); S.paste(ims[0],(0,0)); S.paste(ims[1],(375,0)); S.paste(ims[3],(805,0)); S.paste(ims[2],(805,440)); S.save('/tmp/sizes.jpg',quality=86)
