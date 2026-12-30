import {floorFor} from './engine.js?v=170';

const pad=id=>String(id).padStart(3,'0');
const $=id=>document.getElementById(id);

// The ledger is a view of a settled death. Never re-count a live crew here.
// Every bulb has a machine number and its own cumulative luck, even after
// an out-of-order clear, a paused floor or an Ascension.
export function switchboard(curtain){
 const slip=$('obituary'),seal=slip.querySelector('.seal');
 const board=document.createElement('div');
 board.id='crewBoard';
 board.innerHTML='<div id="crewLamps" role="region" aria-label="Helper machines that gained one percent luck"></div>'+
   '<div class="crewActions"><select id="jumpCrew" aria-label="Jump to a floor with active helpers" aria-controls="crewLamps"></select>'+
   '<button id="crewZoom" type="button" aria-controls="crewLamps"></button></div>';
 seal.after(board);
 const lamps=$('crewLamps'),zoom=$('crewZoom'),jump=$('jumpCrew');
 // Only floors that actually received luck are listed.
 jump.onchange=()=>{
   const row=lamps.children[jump.value];
   if(!row)return;
   lamps.scrollTop=row.offsetTop;
   jump.value='';
   lamps.focus({preventScroll:true})
 };
 let helpers=0;
 const expand=on=>{
   slip.classList.toggle('full-ledger',on);
   zoom.setAttribute('aria-expanded',String(on));
   zoom.textContent=on?'Back to receipt':'All '+helpers+' helpers ›';
   lamps.tabIndex=on?0:-1;
   lamps.scrollTop=0;
   if(on)lamps.focus({preventScroll:true});
   curtain.scrollTop=0
 };
 zoom.onclick=()=>expand(!slip.classList.contains('full-ledger'));
 curtain.addEventListener('cancel',()=>{
   if(!slip.classList.contains('full-ledger'))return;
   expand(false);zoom.focus({preventScroll:true})
 });
 return fate=>{
   const {id,ids=[id]}=fate.death;
   helpers=ids.length-1;
   function bulb(n,i){
     const light=document.createElement('div');
     light.className='luckLamp '+(i?'crewLight':'myLight')+(i>3?' reserveLight':'');
     light.dataset.id=n;
     light.setAttribute('role','img');
     const total=fate.luck[n]||0;
     light.setAttribute('aria-label',(i?'Helper':'Your seat')+' #'+pad(n)+', gained one percent luck, now '+total+' percent total');
     const number=document.createElement('b'),balance=document.createElement('i');
     number.textContent='#'+pad(n);
     balance.textContent='+'+total+'% total';
     light.append(number,balance);
     if(i<=3)light.style.setProperty('--strike',(.65+i*.14)+'s');
     return light
   }
   seal.querySelector('.myLight')?.remove();
   seal.append(bulb(id,0));
   board.hidden=!helpers;
   zoom.hidden=helpers<=3;
   lamps.replaceChildren();
   jump.replaceChildren(new Option('Jump to floor',''));
   jump.firstChild.disabled=true;
   let floor=0,row;
   for(let i=1;i<ids.length;i++){
     const n=ids[i],f=floorFor(n);
     if(f!==floor){
       floor=f;
       row=document.createElement('section');
       const header=document.createElement('h2');
       header.textContent='Floor '+String(f).padStart(2,'0');
       jump.add(new Option(header.textContent,String(lamps.childElementCount)));
       row.append(header);lamps.append(row)
     }
     row.append(bulb(n,i))
   }
   jump.hidden=lamps.childElementCount<3;
   expand(false)
 }
}
