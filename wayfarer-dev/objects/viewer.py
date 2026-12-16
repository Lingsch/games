"""Repeated viewer opens using an isolated renderer and a shared source mesh."""
import functools,http.server,os,pathlib,threading
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[2]
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
 p=b.new_page()
 p.goto(f'http://127.0.0.1:{srv.server_port}/wayfarer/js/')
 result=p.evaluate("""async()=>{
 const T=await import('./three.js'),{examine}=await import('./examine.js');
 let r; const canvas=document.createElement('canvas');
 canvas.width=canvas.height=512;
 const g=new T.TorusKnotGeometry(.5,.15,96,16).toNonIndexed();
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.75),3));
 const source=new T.Mesh(g), stats=[], times=[];
 for(let i=0;i<16;i++){
   const start=performance.now();
   const v=examine(canvas,{source,range:i%2?{start:0,end:g.attributes.position.count/3}:null});
   r=v.renderer;
   await new Promise(requestAnimationFrame);
   if(!r.domElement.dataset.ready)throw Error("missing draw");
   times.push(performance.now()-start);
   v.dispose();
   if(r.getRenderTarget())throw Error('target still bound');
   stats.push([r.info.memory.geometries,r.info.memory.textures,r.info.programs.length]);
 }
 g.dispose();
 const remaining=r.info.memory.geometries;
 r.dispose();
 return {stats,remaining,times}
}""")
 print(result)
 assert result['remaining']==0 and all(a==[0,0,0] for a in result['stats'])
 b.close()
