// Optional observations. These are indexed by cabinet, independent of bets and tricks.
export const notes={
 3:{image:'hatch',where:'Service hatch',seat:'Grave Shift',title:'The empty chute',
    intro:'Three knocks. A pause. Three more. It’s his elbow hitting the panel every time he steals a brain.',
    alt:'A zombie reaching across an empty brass chute for the brains on the left shelf.',
    prompt:'Trace his reach',tip:'He reaches across the empty chute first. Drop a spare brain in there and he’ll leave the shelf alone.',
    detail:'Bait the side chute. He’ll grab the spare before he reaches the shelf.',
    drawing:'<path d="M4 40h18l2-19H8L4 40v8h18m2-8 7-19h23l6 19v9H24Zm0 0h36M36 43h12"/><path d="M10 32q-4-6 2-6 1-6 6-2 6 2 1 8Zm6-6-2 4M15 18Q28-4 43 26l-9-4m9 4 1-10"/>'},
 4:{image:'mirror',where:'Behind the bar',seat:'Night Deposit',title:'The scorched glove',
    intro:'“I used to cross the street to avoid these damn machines. Even the fire exit puts me back at one.” In the mirror, his glove starts to smoke.',
    alt:'A vampire pulling his gloved finger away from the wheel. Smoke curls up from his ring.',
    prompt:'Examine the ring',tip:'The silver ring burned straight through his glove. Put that same metal on the wheel and he can’t touch it.',
    detail:'Fit the silver rim. Even through his glove, silver burns his hand.',
    drawing:'<path d="M9 48 4 29q0-6 5-3l6 8-3-19q1-6 5-2l5 16-2-21q2-5 6-1l3 21 2-19q3-5 6 0l-1 21 4-13q5-4 5 2l-3 19-9 13H13ZM21 21l8-1m-8 5 8-1"/><path d="M32 22q11-5 10-12M48 11l4-6m-3 9 10-2m-9 5 6 3"/>'}
};
function sketch(n){
 return '<svg aria-hidden="true" viewBox="0 0 64 56" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+n.drawing+'</svg>'
}
export function margin(id){
 const n=notes[id];
 return '<div class="marginNote">'+sketch(n)+'<div><b>'+n.title+'</b><br>'+n.detail+'</div></div>'
}
export function notebook(found){
 const pages=[3,4].filter(found);
 if(!pages.length)return '';
 return '<h2>Lobby sketches</h2>'+pages.map(id=>{
   const n=notes[id];
   return '<button class="sketch" data-do="evidence-'+id+'">'+sketch(n)+'<span>'+n.title+'<small>#00'+id+' · '+n.seat+'</small></span>›</button>'
 }).join('')
}
export function sceneBody(id,known,review,action){
 const n=notes[id];
 const photo='<img src="'+n.image+'.webp" width="1536" height="1024" alt="'+n.alt+'">';
 const mark=known&&id===3?'<svg class="baitPath" aria-hidden="true" viewBox="0 0 480 320"><path d="M113 181 Q158 84 236 201M204 189 236 201 238 168"/></svg>':'<i aria-hidden="true"></i>';
 const pic=known?'<div class="snapshot marked">'+photo+mark+'</div>':
    '<button class="snapshot" aria-label="'+n.prompt+'" data-do="notice-'+id+'">'+photo+mark+'</button>';
 const result=known?'<p class="filed">'+(review?'Register':'Filed in register')+' · #00'+id+' '+n.seat+'</p><p>'+n.tip+'</p>':
    '<p>'+n.intro+'</p>'+action('notice-'+id,n.prompt,'','major');
 const nav=review?action('register','Back to register'):
   '<div class="returnWalk">'+action('close','Keep walking')+
   (known?action('shortcut-'+id,id===3?'Shortcut to #002':'Back to #004','','major'):'')+'</div>';
 return '<div class="observation '+n.image+'">'+pic+'<div class="finding">'+result+nav+'</div></div>'
}
// Short, irregular impacts from the service panel. Reuse the game's audio context.
export function knock(ctx){
 if(!ctx||ctx.state==='closed')return;
 const len=Math.round(.16*ctx.sampleRate),sound=ctx.createBuffer(1,len,ctx.sampleRate);
 const data=sound.getChannelData(0);
 for(let i=0;i<len;i++){
   const t=i/ctx.sampleRate;
   data[i]=(.5*Math.sin(t*1100)+.28*Math.sin(t*2120)+.22*Math.sin(t*5940))*Math.exp(-34*t)
 }
 for(const t of [0,.19,.5]){
   const src=ctx.createBufferSource();src.buffer=sound;
   src.playbackRate.value=t===.19?.88:1;src.connect(ctx.destination);src.start(ctx.currentTime+t)
 }
}
