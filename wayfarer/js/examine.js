// Render on demand into one reusable panel canvas. Never reparent a world mesh,
// mutate its material or expose the contents of a closed container.
import * as T from './three.js';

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
    if (!node.isMesh || (chest && node!==chest.body && node!==chest.top)) return;
    let g=node.geometry;
    if (range) {
      // Fixed fixtures share an unindexed room buffer. Copy just this range.
      g=new T.BufferGeometry();
      for (const key of ['position','normal','color']) {
        const a=node.geometry.attributes[key];
        g.setAttribute(key,new T.BufferAttribute(a.array.slice(range.start*3*a.itemSize,
          range.end*3*a.itemSize),a.itemSize,a.normalized));
      }
    } else g=g.clone();
    geometries.push(g);
    const mesh=new T.Mesh(g,materials[+!!g.attributes.color]);
    mesh.applyMatrix4(node.matrixWorld);
    model.add(mesh);
  });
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
  }
  function refresh() { if (!frame) frame=requestAnimationFrame(draw); }
  function zoom(factor) {
    camera.zoom=T.MathUtils.clamp(camera.zoom*factor,.6,4);
    camera.updateProjectionMatrix();
    refresh();
  }
  function reset() {
    pivot.rotation.set(.28,-.45,0,'XYZ');
    camera.zoom=1;
    zoom(1);
  }
  canvas.onpointerdown=e=>{
    if (e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    active=e;
  };
  canvas.onlostpointercapture=()=>active=null;
  canvas.onpointermove=e=>{
    if (active?.pointerId!==e.pointerId) return;
    pivot.rotation.y+=(e.clientX-active.clientX)*.013;
    pivot.rotation.x+=(e.clientY-active.clientY)*.013;
    active=e;
    refresh();
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-.0015*e.deltaY));};
  reset();
  return {reset,zoom,renderer,dispose(){
    cancelAnimationFrame(frame);
    canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=canvas.onwheel=null;
    geometries.forEach(g=>g.dispose());
    renderer.renderLists.dispose();
    materials.forEach(m=>m.dispose());
  }};
}
