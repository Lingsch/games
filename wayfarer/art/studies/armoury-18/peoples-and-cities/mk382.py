# mk382.py OUT.json NAME 'JS rows' W H : a general strip maker. Rows are written in JS: {t, n, every, go(), tick(i), cam} ; rendering is off except for the frames kept
import json,sys
exec(open('/tmp/stage.py').read())
FAST="""window.R0=wf.G.renderer.render.bind(wf.G.renderer);window.quiet=v=>{wf.G.renderer.render=v?()=>{}:R0};quiet(1);window.w8=n=>new Promise(r=>setTimeout(r,n));
window.ARM=async w=>{STG(null,w);for(let i=0;i<60;i++){await w8(30);const m=wf.G.player.model.mounts.weapon;if(!w||(m&&i>12))break}};
window.STRIP3=(rows,W,H,name)=>{const {G,Gm}=wf;const cv=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];const cols=Math.max(...rows.map(r=>r.n)),out=document.createElement('canvas');out.width=W*cols;out.height=H*rows.length;const x=out.getContext('2d');rows.forEach((r,j)=>{r.go();for(let i=0;i<r.n;i++){if(!(r.first&&i===0))for(let k=0;k<(r.every||2);k++){if(window.FOE)window.FOE.cd=99;r.tick?.((r.first?i-1:i)*(r.every||2)+k);wf.step(1,1/60)}const cams=r.cams||[r.cam];const c=cams[i%cams.length];if(c)CAM(c);quiet(0);Gm.render();quiet(1);const s=cv.width/cv.height,t=W/H,sw=s>t?cv.height*t:cv.width,sh=s>t?cv.height:cv.width/t;x.drawImage(cv,(cv.width-sw)/2,(cv.height-sh)/2,sw,sh,i*W,j*H,W,H)}x.fillStyle='#fff';x.strokeStyle='#223';x.lineWidth=4;x.font='bold 15px sans-serif';x.strokeText(r.t,8,j*H+18);x.fillText(r.t,8,j*H+18)});out.id=name;out.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:'+out.width+'px;height:'+out.height+'px';document.getElementById(name)?.remove();document.body.append(out);return [out.width,out.height]};1"""
if __name__=='__main__':
    out,name,js,W,H,tw,th=sys.argv[1:8]
    s=[{"js":NG+STAGE+";"+FAST,"wait":3500},{"js":"(()=>{const {G,S}=wf;S.clock=Math.floor(S.clock/1440)*1440+660;return 1})()","wait":100}]
    s.append({"js":"(async()=>{"+js+"})()","wait":300,"shot":f"t382_{name}.png"})
    s.append({"js":"JSON.stringify((window.__errs||[]).slice(0,6))","wait":10})
    json.dump({"url":"wayfarer/index.html","viewport":[int(tw),int(th)],"ready":READY,"timeout":580,"steps":s},open('/home/claude/wftest/'+out,'w'))
