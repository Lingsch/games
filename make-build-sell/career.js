'use strict';
// Port briefs are drafts until the first paid workday is approved.
let portDraft;
function consoleArt(g,k){
 return '<img class="hardware" alt="'+Home.systems[k]+' console and cartridge" src="'+hardwareArt(k,brief(g).id,g.art)+'">'
}
function consoleBanner(g,k,subtitle){
 return '<div class="release-art">'+consoleArt(g,k)+'<div>'+line(Home.systems[k])+'<h2>'+esc(g.title)+'</h2>'+small(subtitle)+'</div></div>'
}
function careerButton(){
 if(s.studio){
  const available=s.library.some(g=>[0,1].some(k=>!Home.locked(s,g.no,k)));
  return available?btn('Port an arcade game','ports','dark'):!s.kit?btn('Unlock Vista 16','build','dark'):flat('Home catalog','ports')
 }
 if(s.library.length>=2)return btn('Move to the loft · '+money(Home.moveCost),'move','dark');
 return flat('Next studio · '+s.library.length+'/2 arcade releases','build')
}
function facilities(){
 const ready=Home.free(s);
 if(!s.studio)return box(line('Brick loft',Math.min(2,s.library.length)+' / 2 releases')+bar(s.library.length,2)+
  small('Ship two arcade games to open a cartridge lab. Keep your team and gear. Rent adds $5 a day.')+
  btn('Tour the loft · '+money(Home.moveCost),'move','slim',s.bankrupt));
 const price=Home.kits[s.kit];
 return box(line('Cartridge lab',s.kit+' / 2')+bar(s.kit,2)+
  (price?small(s.kit?'Press cartridges for $2 less each and highlight compatible button assignments. Ports take two fewer days and cost $35 less.':'Develop for Vista 16 and see controller conflicts as you work. Ports take two fewer days and cost $35 less.')+
   btn(['Adapter kit','Cartridge press'][s.kit]+' · '+money(price),'kit','slim',!ready||s.cash<price):small('Both platforms ready. Your press cuts the price of every cartridge.'))+
   btn('Home releases','ports','dark slim'))
}
function tour(){
 const cost=Home.moveCost,missing=cost-s.cash;
 show('move','Brick loft',line('Second location','Cartridge lab')+'<canvas width="400" height="340" id="tour" aria-label="The loft with your current equipment"></canvas>'+
  small('Move your whole studio here. Start adapting arcade games for Ember 8, then upgrade for Vista 16. You keep all staff, equipment and open orders.')+
  box(row('Arcade games shipped',Math.min(2,s.library.length)+' / 2')+row('Moving cost',money(cost))+row('Cash after move',money(s.cash-cost))+row('New daily overhead',money(E.cost(s)+5)))+
  (!Home.free(s)?small('Finish your current work before moving.'):s.library.length<2?small('Ship '+(2-s.library.length)+' more arcade '+(s.library.length?'game.':'games.')):
   missing>0?small('Earn another '+money(missing)+' to move.')+btn('Find work','jobs'):
   s.cash-cost<370?small('You will need a contract or loan before your first port.'):small('The move is permanent. Your first port starts at $370.'))+
  btn('Move for '+money(cost),'moveNow','main',!Home.free(s)||s.library.length<2||missing>0));
 drawStudio($('tour'),{...s,releases:s.library.length,ports:0,working:false},0)
}
function homeMarket(){
 if(!s.studio)return small('Home consoles open when you move to the brick loft. Check Build for the requirements.');
 return box(line('Home consoles')+small('Ember 8 households favor Family night. Vista 16 collectors want Challenge packs. Score attack travels well on both.')+btn('View home catalog','ports','slim'))
}
function homeShelf(){
 if(!s.studio)return '';
 return line('Home releases',s.ports.length+' shipped')+(s.port?mini(Home.source(s,s.port.source),Home.systems[s.port.platform]+' · In production'):'')+
  btn('Cartridge lab & reports','ports','dark')
}
function homeStatus(){
 const p=s.port||s.ports[0],g=Home.source(s,p.source);
 return line(s.port?'Home release':'Cartridge sales',Home.systems[p.platform])+consoleBanner(g,p.platform,Home.editions[p.edition])+
  (s.port?row('Controller fit',p.quality+'%')+row('Cost so far',money(p.expense))+small('The build is ready. Compare a license, an exclusive and your own print run.')+btn('Review offers','portOffers','main'):
   row('Cartridges sold',p.sold)+row('Project cash result',money(p.net),p.net<0?'bad':'good')+
   btn('Read the report','portResults:'+p.no,'main')+flat('Return to studio','dismissPort'))
}
function ports(){
 if(!s.studio)return;
 const list=s.library.map(g=>{
  const status=Home.systems.map((name,k)=>Home.locked(s,g.no,k));
  const ready=Home.systems.filter((_,k)=>!status[k]);
  const text=ready.length?ready.join(' or '):status.includes('Exclusive')?'Exclusive home rights sold':status.includes('Needs adapter kit')?'Upgrade to port to Vista 16':'Both versions released';
  return button(mini(g,g.rating.toFixed(1)+' / 10 · '+g.sold+' cabinets')+line(text,ready.length?'›':''),'portGame:'+g.no,'choice',!ready.length||!Home.free(s))
 }).join('');
 show('ports','Cartridge lab',line('Pick an arcade title')+small(Home.free(s)?'Keep selling arcade cabinets while you adapt a game for home. Each title can ship once per console.':'Start a new port between projects.')+
  (s.port&&!s.t&&!s.bankrupt?btn('Review offers','portOffers','main'):'')+list+(!s.kit?flat('Unlock Vista 16 in Build','build'):'')+
  (s.ports.length?title('Home releases')+s.ports.map(p=>button(consoleBanner(Home.source(s,p.source),p.platform,p.sold+' sold · '+money(p.net)+' net'),'portResults:'+p.no,'choice')).join(''):''))
}
function systems(no){
 const g=Home.source(s,no);
 if(!g||!Home.free(s))return;
 show('systems','Choose hardware',hero(g,brief(g).features[g.feature])+
  line(E.target[g.audience],g.rating.toFixed(1)+' / 10')+
  two(...Home.systems.map((name,k)=>{
   const lock=Home.locked(s,no,k),spec=Home.quote(s,k,0);
   return button(consoleArt(g,k)+'<b>'+name+'</b>'+small(k?'Two buttons. Built for enthusiasts.':'One button. Popular with families.')+
    small(lock||'From '+money(spec.fee)+' · '+spec.days+' days'),'portSystem:'+no+'-'+k,'choice system',!!lock)
  }))+(!s.kit?flat('Get the Vista adapter kit','build'):'')+
  small('Original audience, reviews and cabinet sales all affect demand at home. A publisher exclusive will close the other platform for this title.'))
}
function edition(no,k){
 const g=Home.source(s,no);
 if(!Home.free(s)||Home.locked(s,no,k))return;
 const best=Home.recommended(g,k);
 if(!Home.manual(s,0))return portPlan(no,k,best);
 show('edition','Design the port',consoleBanner(g,k,'Arcade fans · '+E.target[g.audience])+line('Choose the home edition')+
  Home.editions.map((name,i)=>{
   const q=Home.quote(s,k,i);
   return button(row('<b>'+name+'</b>',money(q.fee)+' · '+q.days+'d')+small(Home.formats[i])+(i===best?'<b class="good">Best audience fit</b>':''),'portEdition:'+[no,k,i].join('-'),'choice')
  }).join('')+flat('Delegate design','portEdition:'+[no,k,best].join('-')))
}
function portPlan(no,k,i){
 if(!Home.free(s)||Home.locked(s,no,k))return;
 const g=Home.source(s,no),q=Home.quote(s,k,i);
 portDraft={no,k,i};
 const manualCode=Home.manual(s,1),afford=s.cash>=q.fee&&s.cash-q.cost>=-180;
 show('portPlan','Approve the port',consoleBanner(g,k,Home.editions[i]+(Home.manual(s,0)?'':' · Team pick'))+small(Home.formats[i])+
  box(row('Due now',money(q.fee))+row(q.days+' days of overhead',money(q.cost-q.fee))+row('Cash before distribution',money(s.cash-q.cost)))+
  (afford?small(manualCode?'Adapt the cabinet controls to a gamepad. A responsive layout improves reviews and orders.':'Your team will map the controls. Programming is delegated for this port.'):
   small('You need '+money(Math.max(q.fee-s.cash,q.cost-s.cash-180))+' more to cover this work within your credit limit.')+btn('Find work','jobs'))+
  (!Home.manual(s,5)?small('Business is delegated. Your producer can fund a print run from reserves or keep both platforms open with Orchid.'):'')+
  (manualCode?btn('Map the controller','portMap','main',!afford):'')+
  btn((manualCode?'Delegate & begin':'Begin port')+' · '+money(q.fee),'portTeam',manualCode?'':'main',!afford))
}
function portMap(){
 const draft=portDraft,{no,k,i}=draft,g=Home.source(s,no),q=Home.quote(s,k,i);
 show('portMap','Map the controller','<div id="pad"></div>'+small('Using your layout starts the port for '+money(q.fee)+'.'));
 if(resumePanel?.modal==='portMap'&&resumePanel.portDraft===draft){restorePanel(resumePanel);resumePanel=null;return}
 mountPortWorkshop($('pad'),{genre:brief(g).id,feature:g.feature,difficulty:s.hard,seed:Home.seed(s,no,k),platform:k,kit:s.kit},r=>{
  if(portDraft===draft&&modal==='portMap')commit(()=>Home.start(s,no,k,i,r),'Controller fit · '+r.quality+'%')
 })
}
function careerAction(a,b){
 const i=Number(b);
 switch(a){
  case 'move':tour();break;
  case 'moveNow':if(modal==='move')commit(()=>Home.move(s),'Welcome to the brick loft');break;
  case 'kit':show('kit','Upgrade the lab',line('Level '+(s.kit+1),'Cartridge lab')+row('Cash remaining',money(s.cash-Home.kits[s.kit]))+btn('Install for '+money(Home.kits[s.kit]),'buyKit','main'));break;
  case 'buyKit':if(modal==='kit')commit(()=>Home.upgrade(s),'Lab upgraded');break;
  case 'ports':ports();break;
  case 'portGame':systems(i);break;
  case 'portSystem':edition(...b.split('-').map(Number));break;
  case 'portEdition':portPlan(...b.split('-').map(Number));break;
  case 'portMap':portMap();break;
  case 'portTeam':if(modal==='portPlan'){const {no,k,i}=portDraft;commit(()=>Home.start(s,no,k,i))}break;
  case 'portOffers':portOffers();break;
  case 'portResults':portResults(i);break;
  case 'dismissPort':commit(()=>s.portReport=null);break;
  default:return salesAction(a,b)
 }
 return true
}
