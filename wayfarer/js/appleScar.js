// The letters follow the shoulder of one apple. Project both edges of each
// narrow cut onto its actual peel, including the shallow hollow at the stalk.
import * as T from './three.js';

const glyphs = [
  [[[-1,-1],[-1,1]], [[1,-1],[1,1]], [[-1,0],[1,0]]],
  [[[-1,1],[0,-1],[1,1]], [[-.65,.3],[.65,.3]]],
  [[[-1,1],[-1,-1],[.5,-1],[1,-.6],[.8,-.1],[-1,.05]], [[-.6,.05],[.25,.7],[-.35,1]]],
  [[[-1,1],[-1,-1],[.5,-1],[1,-.6],[.8,-.1],[-1,.05]], [[-.6,.05],[1,1]]],
  [[[-1,-1],[0,0],[1,-1]], [[0,0],[0,1]]]
];
export function addAppleScar(mesh) {
  const skin = new T.Mesh(mesh.geometry,mesh.material);
  mesh.geometry.computeBoundingBox();
  const box=mesh.geometry.boundingBox, center=box.getCenter(new T.Vector3());
  const radius=(box.max.x-box.min.x)/2, verts=[], ray=new T.Raycaster();
  const down=new T.Vector3(0,-1,0);
  function contact(x,z) {
    ray.set(new T.Vector3(center.x+x*radius,box.max.y+radius,center.z+z*radius),down);
    const hit=ray.intersectObject(skin,false)[0];
    return hit && [hit.point.x,hit.point.y+radius*.004,hit.point.z];
  }
  glyphs.forEach((strokes,i)=>{
    const angle=Math.PI/2+(i-2)*.62, sin=Math.sin(angle), cos=Math.cos(angle);
    const point=([u,v])=>[.46*sin+u*.079*cos-v*.114*sin,
      -.46*cos+u*.079*sin+v*.114*cos];
    for(const stroke of strokes) for(let j=1;j<stroke.length;j++){
      const [x,z]=point(stroke[j-1]), [endX,endZ]=point(stroke[j]);
      const dx=endX-x,dz=endZ-z,length=Math.hypot(dx,dz);
      const ex=-dz/length*.014,ez=dx/length*.014;
      let previous;
      for(let step=0;step<=6;step++){
        const u=x+dx*step/6,v=z+dz*step/6;
        const edge=[contact(u+ex,v+ez),contact(u-ex,v-ez)];
        if(previous && previous.every(Boolean) && edge.every(Boolean))
          verts.push(...previous[0],...previous[1],...edge[0],...edge[0],...previous[1],...edge[1]);
        previous=edge;
      }
    }
  });
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  const scar=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xcf985e,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  scar.name='stalk-scar';
  scar.raycast=()=>{};
  mesh.add(scar);
  return scar;
}
