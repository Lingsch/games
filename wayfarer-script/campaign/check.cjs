// Offline writing fixture only. node check.cjs /path/to/trusted/afdf364/wayfarer/js
// Run only against a trusted local checkout. Source lines below are specific to 16.27 and 16.28.
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path')
const src=(file,a,b=a)=>fs.readFileSync(path.join(process.argv[2],file+'.js'),'utf8').split('\n').slice(a-1,b).join('\n').replace(/^export /gm,'')
const v=(a,b)=>src('vfall',a,b)
function fixture(){
 const S={world:{fallOn:true,flags:{},lines:{},choir:{broke:{}},since:{}},fac:{},npc:{},quests:{},gold:40,seed:4,followers:[]}
 const X={}, G={}, R={gain(k,n){S.gain=[k,n]},journal(){},itemCount(){return 0}},dayOf=()=>6, QD={}, logs=[]
 const NPCS={ned:{...eval('({'+src('people',113,115)+'})').ned,id:'ned'}}
  for(const [k,n] of [['tam',83],['wenlock',56]]) NPCS[k]={...eval('({'+src('people',n,n===56?57:n)+'})')[k],id:k}
 const npcAlive=k=>!S.npc[k]?.dead,disp=(k,d)=>logs.push([k,d]),set=(k,st)=>S.quests[k]={st}
 const topic=(k,label,guard,reply,start,choices)=>{X[k]={guard,choices}}
 const landOf=()=> 'vale',move=(k,to)=>{(S.world.moved??={})[k]={to};return true}
 const CS=()=>S.world.choir,gradeOf=()=> 'well',lineBroke=()=>0,gone=()=>false
 const FOLLY=[],HARRON=[],RIVER=[],FOLLY_END={},HARRON_END={},RIVER_END={}
 const emit=()=>{}
 const code=[src('quests',src('quests',13).startsWith('const st =')?13:14),src('choir2',13),src('choir2',57,61),src('choir2',64,68),src('choir',107,112),src('choir',114,119),
 src('lives',173,174),src('lives',236),src('lines',260,270),src('lands',17,19),'const fall=(k,d)=>setFlag(FALL[k],d)',src('lands',43,49),
 v(27,47),v(108,125),v(137),v(155,168),v(171,179),v(187,199),
 '({checkEnds,doomed,exitLine,scatter,finish,LINE,LINES,resolveRegionalDeadline,suits,flag,setFlag,VF})'].join('\n')
 return {S,X,logs,set,...eval(code)}
}
const reload=x=>JSON.parse(JSON.stringify(x))
for(const [line,quests,dir] of [['choir',[],'north'],['folly',['folly','ledger','cellars','shore'],'west'],['harron',['east1'],'east'],['river',['bell','race','proof','flood'],'south']]){
 const f=fixture()
 if(line==='choir')f.finish()
 else{
   for(const q of quests){assert(!f.LINE[line].ends());f.set(q,100)}
   assert(f.LINE[line].ends())
   f.set(quests[0],99);assert.equal(f.LINE[line].ends(),line!=='harron')
   f.S.world.lines[line]={end:{kind:'held'}}
 }
 f.checkEnds();f.checkEnds()
 assert.equal(f.VF().ends.length,1);assert.equal(f.VF().due,13)
 assert.equal(f.LINES[f.exitLine()].exit,dir);assert.notEqual(f.doomed(),line)
 f.VF().fall={exit:dir,day:13};f.VF().regionalDue=43;f.resolveRegionalDeadline(f.VF())
 assert.equal(f.VF().regionalWaveDay,43)
 assert.deepEqual(Object.values(f.S.world.flags),[43,43,43])
}
for(const [seed,to] of [[1,'west'],[4,'north'],[13,'east'],[35,'south'],[20,'dead']]){
 for(const [i,result] of ['rebury','burn','left'].entries()){
   const f=fixture(),{S,X}=f;S.seed=seed;f.set('ned',20)
   assert(X.ned.guard());X.ned.choices()[i].then()
   assert.equal(f.flag('nedEnd'),result);assert(!X.ned.guard())
   assert.equal(S.gold,i===0?0:40)
   assert.deepEqual(f.logs,[[['ned',10],['wick',5]],[['ned',-15]],[]][i])
   f.set('ned',100);f.setFlag('bonesEnd','temple');f.finish()
   assert.equal(S.world.choir.end.proper,i===0?'rest':null)
   f.checkEnds();const doom=f.doomed()
   assert.equal(f.exitLine(),'choir');assert.notEqual(doom,'choir')
   const sc=f.scatter(doom,2,String(f.VF().seed))
   assert.equal(sc.dead.includes('ned')?'dead':sc.moved.ned,to)
   assert.equal(reload(S).world.flags.nedEnd,result)
   if(!i)console.log(seed,doom,to)
 }
}
for(const fail of ['cash','wick']){
 const f=fixture(); f.set('ned',20)
 if(fail==='cash')f.S.gold=39;else f.S.npc.wick={dead:true}
 f.X.ned.choices()[0].then();assert(!f.flag('nedEnd'));assert(f.X.ned.guard());assert(!f.logs.length)
}
{
 const f=fixture();assert.equal(f.doomed(),'harron');assert.equal(f.exitLine(),'choir')
 f.set('race',30);assert.equal(f.exitLine(),'river')
 f.finish();f.checkEnds();f.S.world.lines.folly={end:{}};f.checkEnds();assert.equal(f.exitLine(),'folly');assert.equal(f.VF().due,13)
 f.S.followers=['ned'];const sc=f.scatter('river',2,'1');assert(!sc.moved.ned&&!sc.dead.includes('ned'))
}
for (const [i,lesson] of ['me','tam',undefined].entries()){
 const f=fixture(); f.set('lamps',100);assert(f.X.wenlock.guard())
 f.X.wenlock.choices()[i].then();assert.equal(f.flag('lampsTaught'),lesson)
 assert.deepEqual(f.S.gain,i===0?['lamp',15]:undefined)
 assert.equal(f.X.wenlock.guard(),i===2)
 f.finish();f.checkEnds();const line=f.doomed();const sc=f.scatter(line,2,String(f.VF().seed))
 assert.equal(sc.moved.tam,'north');assert.equal(sc.moved.wenlock,'south');assert.equal(line,'folly')
 console.log(lesson||'defer',line,sc.moved,sc.dead)
 assert.equal(reload(f.S).world.flags.lampsTaught,lesson)
}
for(const state of [{dead:true},{jail:7}]){
 const f=fixture(); f.set('lamps',100);f.S.npc.tam=state;f.X.wenlock.choices()[1].then()
 assert(!f.flag('lampsTaught')&&f.X.wenlock.guard())
}
console.log('PASS: isolated source predicates and actions. No campaign playthrough.')
