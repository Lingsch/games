// Painted 4-by-4 sheets. Load the standard faces on arrival. The two boss
// sheets can wait until a player visits the hall or resumes at a boss.
const files=['crests.webp','hosts.webp','dealers.webp'];
const images=[],pending=[];
function load(i){
 if(pending[i])return pending[i];
 const img=new Image();
 img.src=new URL('./'+files[i],import.meta.url).href;
 return pending[i]=img.decode().then(()=>{
   if(i!==2)return images[i]=img;
   // Apply the same alpha test in both renderers to the pale haze around
   // this set of sculptures. Leave soft edges on the enamel.
   const mask=document.createElement('canvas');mask.width=img.naturalWidth;mask.height=img.naturalHeight;
   const g=mask.getContext('2d');g.drawImage(img,0,0);
   const pixels=g.getImageData(0,0,mask.width,mask.height);
   for(let a=3;a<pixels.data.length;a+=4)pixels.data[a]=(pixels.data[a]-122)*2.3;
   g.putImageData(pixels,0,0);
   return images[i]=mask
 }).catch(()=>null)
}
export const ready=k=>load(k>>4);
export const allFaces=()=>Promise.all(files.map((_,i)=>load(i)));
export function face(g,k,x,y,w,h){
 const sheet=images[k>>4];
 if(!sheet)return false;
 g.drawImage(sheet,k%4*384,(k>>2)%4*256,384,256,x,y,w,h);
 return true
}
