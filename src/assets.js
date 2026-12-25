// Bind the editable room hierarchy to the Blender meshes. Lighting and animated effects stay live.
function assetSlots(scene,ao){
 let nodes=[],geos=[],indices=new Map(),parent=new Map()
 scene.traverse(o=>{
 if(o.isScene||(!o.isMesh&&!o.isGroup)||o.material===ao||o.geometry?.userData.plush||o.material?.isShaderMaterial)return
 if(o.name==='cat'||o.parent&&o.parent!==scene&&!parent.has(o.parent))return
 let g=o.geometry,key=-1
 if(g){
 if(!indices.has(g)){indices.set(g,geos.length);geos.push(g)}
 key=indices.get(g)
 }
 parent.set(o,nodes.length)
 nodes.push({o,key,parent:parent.get(o.parent)??-1})
 })
 return {nodes,geos}
}
let roomAssets=null
async function readRoomKit(){
 if(!packedRoom||!window.DecompressionStream)return
 let stream=new Blob([asBytes(packedRoom)]).stream().pipeThrough(new DecompressionStream('gzip'))
 roomAssets=await new Response(stream).json()
}
function fitRoomKit(api){
 if(!roomAssets)return
 const {T,S,ao}=api,{nodes,geos}=assetSlots(S,ao)
 const {map,geometry,details}=roomAssets
 if(nodes.length!==map.length)throw Error('模型与场景结构不匹配，请重新导出房间')
 const cache=geometry.map(row=>{
 const g=new T.BufferGeometry()
 for(let [name,encoded] of Object.entries(row)){
 const bytes=asBytes(encoded)
 if(name==='index')g.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer),1))
 else g.setAttribute(name,new T.BufferAttribute(new Float32Array(bytes.buffer),name==='uv'?2:3))
 }
 g.userData.blender=true
 return g
 })
 nodes.forEach(({o,key},i)=>{
 if(key<0)return
 const old=geos[key],g=cache[map[i]]
 if(!g)return
 if(old.attributes.color&&!g.attributes.color&&old.attributes.position.count===g.attributes.position.count)g.setAttribute('color',old.attributes.color)
 o.geometry=g;o.userData.blender=true
 })
 // Box bevels share vertices across faces. Split their UVs at the edges so
 // that the front, sides and top can each use a full texture projection.
 const projected=new Map()
 for(const {o,key} of nodes){
 if(!o.material?.map||!o.userData.blender||o.geometry===undefined)continue
 if(geos[key]?.type!=='BoxGeometry')continue
 const g=o.geometry
 if(!projected.has(g)){
 const split=g.index?g.toNonIndexed():g.clone()
 const {position:p,uv}=split.attributes
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let j=0;j<p.count;j+=3){
 a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,j+1).sub(a);c.fromBufferAttribute(p,j+2).sub(a)
 const n=b.cross(c),x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
 for(let k=j;k<j+3;k++){
 if(y>x&&y>z)uv.setXY(k,.5+p.getX(k),.5-Math.sign(n.y)*p.getZ(k))
 else if(x>z)uv.setXY(k,.5-Math.sign(n.x)*p.getZ(k),.5+p.getY(k))
 else uv.setXY(k,.5+Math.sign(n.z)*p.getX(k),.5+p.getY(k))
 }
 }
 split.userData.blender=true
 projected.set(g,split)
 }
 o.geometry=projected.get(g)
 }
 const materials={}
 for(let [key,id,mat] of details){
 const parent=nodes[key].o
 let m=materials[mat]
 if(!m)materials[mat]=m=new T.MeshPhongMaterial({vertexColors:true,specular:mat==='metal'?0xb88953:0x100a0a,shininess:mat==='metal'?42:16,side:T.DoubleSide})
 if(mat==='spark')m=new T.MeshBasicMaterial({vertexColors:true})
 const obj=new T.Mesh(cache[id],m);obj.receiveShadow=true;obj.userData.blender=true;obj.name='Blender · '+mat
 parent.add(obj)
 }
}
