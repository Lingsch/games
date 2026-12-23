import sys,time,json; sys.path.insert(0,'/home/claude/llbake')
from pw import B
from PIL import Image
path=sys.argv[1]; land=sys.argv[2]; b=B(390,844,8790,True,1); pg=b.pg; pg.set_default_timeout(60000); pg.goto(b.base+path); pg.wait_for_function('window.__LL'); time.sleep(2)
def modals():
    for i in range(14):
        if pg.query_selector('#modal:not(.hide) .offers [data-o]'): pg.click('#modal [data-o]'); time.sleep(.6)
        else: return
pg.evaluate("""async([land])=>{ const {S,UI,RD}=__LL, st=await import('./js/state.js'); S.meta=st.newMeta(); S.meta.gold=5000; S.meta.glvl=8; S.meta.returns=30; S.meta.deaths=5; S.meta.ending='broken'; for(const k of ['duhrmarrow','brannoch','glasmuir','vhalkenn','teskaroth','aurmouth']) S.meta.cleared[k]=1; S.char=st.newChar('Rod',RD.tidy({v:3,race:'human',skin:1,hair:1,eye:1,style:0,beard:0,cloth:0,robe:0,hat:2,cloak:0,staff:0})); st.newDoors(); st.newWear(); st.save(); UI.showGuild('gate'); }""",[land]); time.sleep(2.5)
nodes="[...document.querySelectorAll('.node')].map(n=>[n.dataset.reg,!n.classList.contains('shut')])"
print('map before',pg.evaluate(nodes)); pg.screenshot(path='/tmp/fo_map1.png')
if land=='tally': pg.evaluate("()=>{ __LL.S.meta.cleared.vale=1; __LL.S.meta.cleared.shore=1; __LL.UI.showGuild('gate'); }"); time.sleep(1.5); print('map with vale and shore done',pg.evaluate(nodes))
pg.evaluate("r=>document.querySelector(`.node[data-reg=\"${r}\"]`).click()",land); time.sleep(1.5); pg.evaluate("()=>{ const g=document.getElementById('gBody'); g.scrollTop=0; }"); pg.screenshot(path='/tmp/fo_map2.png'); print('depart says',pg.inner_text('#gGo')); pg.click('#gGo')
pg.wait_for_selector('#modal [data-o]'); pg.click('#modal [data-o]'); time.sleep(1); pg.click('#modal [data-o]'); time.sleep(1)
pg.evaluate("""async([land])=>{ const gm=await import('./js/game.js'), D=await import('./js/data.js'), {S,G}=__LL; S.run.floor=D.REGIONS[land].floors-1; G.stair={x:0,z:0}; gm.descend(); S.run.purse=200; const rm=G.map.rooms.find(x=>x.type==='boss'); G.P.x=rm.cx; G.P.z=rm.cz+3; window.__god=setInterval(()=>{ if(G.P){G.P.inv=9;} },100); }""",[land])
for i in range(60):
    modals()
    if pg.evaluate("!!(__LL.G.boss && !(__LL.G.boss.rise>0))"): break
    time.sleep(1)
name=pg.evaluate("__LL.G.boss&&__LL.G.boss.type"); pg.screenshot(path='/tmp/fo_boss.png')
for i in range(40):
    modals()
    if pg.evaluate("""()=>{const {G}=__LL,e=G.boss; if(!e||e.dead) return true; G.shots.push({x:e.x,z:e.z,vx:0,vz:0,r:2.5,dmg:1e6,rune:'flame',life:.6,hits:new Set(),pierce:0,size:.3,col:'#fff'}); return false; }"""): break
    time.sleep(1)
time.sleep(3); modals(); print('boss',name,pg.evaluate("[!!__LL.G.boss, !!__LL.G.active, __LL.G.stair]"),flush=True)
pg.evaluate("()=>{const {G}=__LL; G.P.x=G.stair.x; G.P.z=G.stair.z; }"); time.sleep(3); modals()
print('buttons',pg.evaluate("['stairB','pressB'].map(i=>{const e=document.getElementById(i); return [i,!e.classList.contains('hide'),e.innerText]})"),flush=True)
pg.click('#stairB'); pg.wait_for_selector('#rOk, #rDebt'); time.sleep(1); print('return',pg.inner_text('#modal')[:360].replace('\n',' | '),flush=True)
pg.click('#rOk' if pg.query_selector('#rOk') else '#rDebt'); time.sleep(3); pg.evaluate("__LL.UI.goPlaceTest('gate')"); time.sleep(2.5); pg.screenshot(path='/tmp/fo_map3.png'); print('map after',pg.evaluate(nodes),pg.evaluate("[__LL.S.meta.cleared,__LL.S.meta.gold,__LL.S.meta.debt]"))
print('errors',[l for l in b.log if l.startswith(('PAGEERR','warning','error')) and '404' not in l and 'google' not in l and 'GPU stall' not in l][:5]); b.close()
S=Image.new('RGB',(390*4,844)); [S.paste(Image.open(f'/tmp/fo_{n}.png').convert('RGB'),(390*i,0)) for i,n in enumerate(('map1','map2','boss','map3'))]; S.save(f'/tmp/fo_{land}.jpg',quality=87)
