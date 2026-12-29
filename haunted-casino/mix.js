// Exactly one primary machine per seat. A room's final seat is its manual boss.
const counts={video:92,reels:64,pachinko:44,pachislot:44,pusher:44,spinner:40,craps:40,wheel:36,claw:36,hold:32,roulette:32,loteria:32,fruit:28,ladder:24,pinball:24,football:24};
const opening=['reels','pachinko','pusher','wheel','spinner','craps','loteria','football','video','claw','pachislot','fruit','hold','roulette','ladder','pinball'];
const order=[null];
let f=0,boss=0,seed=72;
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
for(let id=1;id<=666;id++){
 if(id>boss){boss+=[5,6,7,8,10][f%5]+6*Math.floor(f/5);f++}
 if(id===boss){order.push('reels');continue}
 let kind=opening.shift();
 if(!kind){
  const eligible=Object.keys(counts).filter(t=>counts[t]>0);
  const fresh=eligible.filter(t=>!order.slice(-3).includes(t));
  const options=fresh.length?fresh:eligible;
  let point=random()*options.reduce((a,k)=>a+counts[k],0);
  kind=options.find(k=>(point-=counts[k])<0);
 }
 order.push(kind);counts[kind]--;
}
export const typeOf=id=>order[id];
