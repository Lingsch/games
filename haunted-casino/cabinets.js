// The game owns the wager and controls. Here we mount its moving parts inside
// the cabinet artwork and show the current setting in the player's sightline.
const models={
  2:{skin:'orchard',label:'Bone Orchard',aim:'70%',noun:'gate',eyes:[[46.8,4.6],[53,4.6],[14.3,49],[85.3,49]]},
  3:{skin:'shift',label:'Grave Shift',aim:'2',noun:'chute',eyes:[[22.4,14],[77.5,14],[50,8]]},
  4:{skin:'deposit',label:'Night Deposit',aim:'6',noun:'wedge',eyes:[[47.8,3.7],[52,3.7],[70,84.9]]}
};
export function casing(stage){
  const $=id=>document.getElementById(id);
  const housing=$('housing'),inset=$('inset'),img=$('cabinetArt'),bulbs=$('bulbs');
  const has=id=>!!models[id];
  function clear(){
    if(!stage.dataset.lobby)return;
    delete stage.dataset.lobby;
    stage.classList.remove('struck');
    if($('handle').parentElement===housing)stage.insertBefore($('handle'),$('feature'))
  }
  function fit(id,canvas){
    const m=models[id];
    if(!m)return clear();
    stage.classList.remove('struck');
    if(!inset.contains(canvas))inset.append(canvas);
    if(id===4)housing.append($('handle'));
    if(stage.dataset.lobby===m.skin)return;
    stage.dataset.lobby=m.skin;
    img.src=new URL(m.skin+'.webp',import.meta.url).href;
    img.alt=m.label;
    bulbs.replaceChildren();
    for(const [x,y] of m.eyes){
      const spark=document.createElement('b');
      spark.style.left=x+'%';spark.style.top=y+'%';bulbs.append(spark)
    }
    if(id===4)for(let j=0;j<50;j++){
      const p=document.createElement('i'),a=j*Math.PI/25;
      p.style.cssText='left:'+(49.6+41.26*Math.sin(a))+'%;top:'+(45.03-27.24*Math.cos(a))+'%;animation-delay:'+j*18+'ms';
      bulbs.append(p)
    }
  }
  function setting(id,insert,phase,hand){
    if(!has(id))return;
    const m=models[id],aim=insert.aimed(),inspect=phase==='clue';
    $('setting').textContent=inspect?hand?.label||'Rigged':insert.setting();
    $('target').textContent=inspect?'Inspect on this bet':hand?.outcome==='miss'?hand.label+' · $0':
       aim?'On target · +20% jackpot':'Aim for '+m.noun+' '+m.aim;
  }
  function strike(amount,money){
    stage.classList.add('struck');
    $('setting').textContent='Jackpot';
    $('target').textContent='Machine pays '+money(amount)
  }
  return {fit,has,clear,setting,strike}
}
