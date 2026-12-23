import sys,time; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
b=B(390,844,8790,True,2); pg=b.pg; pg.set_default_timeout(90000); pg.goto(b.base+'/games/luckluster/'); pg.wait_for_function('window.__LL'); time.sleep(3); ims=[]
pg.evaluate("()=>{ const s=document.createElement('style'); s.textContent='.rgs-hint{display:none!important}'; document.head.appendChild(s); }")
def shot():
    pg.evaluate("()=>{ __LL.S.toasts.length=0; document.getElementById('toasts').innerHTML=''; }"); time.sleep(.6); pg.screenshot(path='/tmp/_g.png'); ims.append(Image.open('/tmp/_g.png').convert('RGB').resize((585,1266),Image.LANCZOS))
pg.evaluate("""async()=>{ const {S,UI,RD}=__LL, st=await import('./js/state.js'); S.meta=st.newMeta(); S.meta.glvl=8; S.meta.gold=2140; S.meta.returns=24; S.meta.deaths=11; S.meta.stranger=1; for(const k of ['duhrmarrow','brannoch','glasmuir']) S.meta.cleared[k]=3; for(const k of ['vhalkenn','teskaroth','aurmouth','vale']) S.meta.cleared[k]=1; S.char=st.newChar('Rod',RD.tidy({v:3,race:'varr',skin:0,hair:1,eye:1,style:1,beard:0,cloth:3,robe:0,hat:1,cloak:1,staff:0})); st.fillContracts(Math.random,true); for(const c of S.meta.board.slice(0,2)) st.acceptContract(c.id); st.newDoors(); st.newWear(); st.save(); UI.showGuild(); }"""); time.sleep(4); shot()
pg.evaluate("()=>{ __LL.UI.view.reg='vale'; __LL.UI.showGuild('gate'); }"); time.sleep(3.5); shot()
pg.evaluate("()=>{ __LL.UI.showGuild('board'); }"); time.sleep(3.5); shot()
pg.evaluate("()=>{ __LL.S.meta.ending='broken'; __LL.UI.showGuild(null); document.getElementById('tClose').click(); }"); time.sleep(.5); pg.evaluate("async()=>{ const T=await import('./js/street.js'); T.townGo('rewind'); T.townGo(null); }"); time.sleep(4); shot()
print([l for l in b.log if 'google' not in l and 'favicon' not in l and 'GPU stall' not in l][:4]); S=Image.new('RGB',(585*4,1266)); [S.paste(im,(585*i,0)) for i,im in enumerate(ims)]; S.save('/tmp/guild_sheet.jpg',quality=89); b.close()
