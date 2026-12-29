// Render on demand into one reusable panel canvas. Never reparent a world mesh,
// mutate its material or expose the contents of a closed container.
import * as T from './three.js';

// One-sided type on the reverse of the brass plate. Keep this texture local
// to the examiner so it cannot leak to another instance of the catalog item.
function stamp(model,geometries,materials,mark) {
  const c=document.createElement('canvas');
  c.width=512; c.height=256;
  const g=c.getContext('2d');
  g.strokeStyle='#47321b'; g.lineWidth=6;
  g.strokeRect(9,9,494,238);
  g.textAlign='center'; g.textBaseline='middle'; g.font='bold 94px Georgia,serif';
  g.fillStyle='#ffe294'; g.fillText(mark.text,258,138);
  g.fillStyle='#281c10'; g.fillText(mark.text,256,134);
  const map=new T.CanvasTexture(c);
  const plane=mark.book ? new T.PlaneGeometry(.228,.114) : new T.PlaneGeometry(.16,.08);
  const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const label=new T.Mesh(plane,ink);
  label.rotation.x=Math.PI/2;
  label.position.y=mark.book?.0005:.0035;
  model.add(label);
  geometries.push(plane); materials.push(ink);
  return {label,map};
}
let preview;
export function examine(slot, selection) {
  // Keep the second context small and lazy. No GPU readback during dragging.
  const renderer=preview ||= new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=T.LinearSRGBColorSpace;
  const canvas=renderer.domElement;
  if (canvas.width!==512) renderer.setSize(512,512,false);
  canvas.style.cssText=slot.style.cssText;
  canvas.removeAttribute('data-ready');
  slot.replaceWith(canvas);
  const {source,range,chest}=selection;
  const scene=new T.Scene(), pivot=new T.Group(), model=new T.Group();
  const materials=[false,true].map(vertexColors=>new T.MeshStandardMaterial({
    vertexColors, roughness:.74, side:T.DoubleSide
  }));
  const geometries=[];
  source.updateWorldMatrix(true,true);
  source.traverse(node=>{
    if (!node.isMesh || (chest && node!==chest.body && !chest.movers.includes(node))) return;
    let g=node.geometry;
    if (range) {
      // Fixed fixtures share an unindexed room buffer. Copy just this range.
      g=new T.BufferGeometry();
      for (const key of ['position','normal','color']) {
        const a=node.geometry.attributes[key];
        const st=a.isInterleavedBufferAttribute?a.data.stride:a.itemSize, off=a.offset||0,
          from=range.start*3, n=(range.end-range.start)*3, out=new a.array.constructor(n*a.itemSize);
        for (let i=0;i<n;i++) for (let q=0;q<a.itemSize;q++) out[i*a.itemSize+q]=a.array[(from+i)*st+off+q];
        g.setAttribute(key,new T.BufferAttribute(out,a.itemSize,a.normalized));
      }
    } else g=g.clone();
    geometries.push(g);
    const mesh=new T.Mesh(g,materials[+!!g.attributes.color]);
    if (!selection.mark) mesh.applyMatrix4(node.matrixWorld);
    model.add(mesh);
  });
  const imprint=selection.mark && stamp(model,geometries,materials,selection.mark);
  const bounds=new T.Box3().setFromObject(model,true);
  model.position.copy(bounds.getCenter(new T.Vector3())).negate();
  pivot.scale.setScalar(2/Math.max(.0001,bounds.getSize(new T.Vector3()).length()));
  pivot.add(model);
  const camera=new T.PerspectiveCamera(36,1,.05,15);
  camera.position.z=3.6;
  const key=new T.DirectionalLight(0xffefd4,2.3), rim=new T.DirectionalLight(0xbdefff,1.8);
  key.position.set(-3,5,4);
  rim.position.set(3,1,-3);
  scene.add(pivot,key,rim,new T.HemisphereLight(0xfff6e4,0xabb6cf,1.55));
  scene.background=new T.Color(0x172d36);
  let frame=0, active=null;
  function draw() {
    frame=0;
    renderer.render(scene,camera);
    canvas.dataset.ready='yes';
    if (imprint) {
      const normal=imprint.label.getWorldDirection(new T.Vector3());
      selection.onRead?.(normal.z>.76 && camera.zoom>=1.2);
    }
  }
  function refresh() { if (!frame) frame=requestAnimationFrame(draw); }
  function zoom(factor) {
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,.6,4);
    camera.updateProjectionMatrix();
    refresh();
  }
  function reset() {
    if (imprint) pivot.rotation.set(1.25,0,0,'XYZ');
    else pivot.rotation.set(.28,-.45,0,'XYZ');
    camera.zoom=1;
    zoom(1);
  }
  function turn(x,y) {
    pivot.rotation.y+=x;
    pivot.rotation.x+=y;
    refresh();
  }
  canvas.onpointerdown=e=>{
    if (e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    active=e;
  };
  canvas.onlostpointercapture=()=>active=null;
  canvas.onpointermove=e=>{
    if (active?.pointerId!==e.pointerId) return;
    turn((e.clientX-active.clientX)*.013,(e.clientY-active.clientY)*.013);
    active=e;
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.0015*e.deltaY));};
  reset();
  return {reset,zoom,turn,renderer,dispose(){
    cancelAnimationFrame(frame);
    canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onwheel=null;
    if (imprint) imprint.map.dispose();
    geometries.forEach(g=>g.dispose());
    renderer.renderLists.dispose();
    materials.forEach(m=>m.dispose());
  }};
}
