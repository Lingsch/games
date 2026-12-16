// Art-only visibility adapter. Gameplay owns the placement state and the active slot.
// Use only with a complete replacement study. Never hide the base building for a front.
export function attachStudy(scene,doc) {
 const nodes=new Map(), children=new Map()
 for(const row of doc.objects){
  const node=scene.getObjectByName(row.node)
  if(!node||nodes.has(row.id))throw Error('Bad node '+row.node)
  nodes.set(row.id,node)
  if(row.parent){
   if(!children.has(row.parent))children.set(row.parent,[])
   children.get(row.parent).push(row.id)
  }
 }
 // Support is a resting relationship. Only attachments follow a moved parent.
 scene.updateMatrixWorld(true)
 for(const row of doc.objects)if(row.parent)nodes.get(row.parent).attach(nodes.get(row.id))
 const apply=(absent,active=true)=>{
  const hidden=new Set(absent)
  for(const id of hidden)for(const child of children.get(id)||[])hidden.add(child)
  for(const [id,node] of nodes)node.visible=!hidden.has(id)
  scene.visible=active
  return hidden
 }
 return {nodes,apply}
}
