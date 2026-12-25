// A faceted enamel snow star in a warm brass frame, scaled at each branch.
function makeFrostStar(a){
 const {T,group,mesh,cyl,gold,rgb}=a
 const points=Array.from({length:12},(_,i)=>{
  const angle=PI/2+i*PI/6,r=i%2?.49:1
  return new T.Vector2(r*Math.cos(angle),r*Math.sin(angle))
 })
 const frame=new T.Shape(points)
 frame.holes.push(new T.Path(points.slice().reverse().map(p=>p.clone().multiplyScalar(.865))))
 const trim=new T.ExtrudeGeometry(frame,{depth:.125,steps:1,bevelEnabled:true,bevelThickness:.025,bevelSize:.024,bevelSegments:2})
 trim.translate(0,0,-.0625)
 const metal=new T.MeshPhongMaterial({color:rgb(0xe9b66a),specular:rgb(0xffe9ad),shininess:76,side:T.DoubleSide})
 const face=new T.MeshPhongMaterial({vertexColors:true,specular:rgb(0xd8f8ff),shininess:57,side:T.DoubleSide})
 const front=[]
 const colors=[]
 const shades=[0xa9f0f2,0x3bafba,0x81d9db,0x277d94,0xc5f1e9,0x459eae]
 for(const side of [-1,1]){
  for(let i=0;i<points.length;i++){
   const x=points[i],y=points[(i+1)%points.length],c=rgb(shades[i%shades.length])
   front.push(0,0,side*.195,x.x*.933,x.y*.933,side*.054,y.x*.933,y.y*.933,side*.054)
   colors.push(...c.clone().lerp(rgb(0xf0fef5),.38).toArray(),...c.toArray(),...c.toArray())
  }
 }
 const enamel=new T.BufferGeometry()
 enamel.setAttribute('position',new T.Float32BufferAttribute(front,3))
 enamel.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 enamel.computeVertexNormals()
 const jewel=new T.OctahedronGeometry(.142)
 const ivory=new T.MeshPhongMaterial({color:rgb(0xffe3a5),emissive:rgb(0x784b1e),emissiveIntensity:.29,shininess:82})
 const eyelet=new T.TorusGeometry(.112,.022,6,16)
 const collar=new T.CylinderGeometry(.06,.11,.105,9)

 return (parent,radius,branchIn,phi)=>{
  const charm=group(parent,0,-1.164*radius,0)
  charm.scale.setScalar(radius)
  mesh(charm,trim,metal)
  mesh(charm,enamel,face)
  mesh(charm,collar,metal,0,1.005,0)
  mesh(charm,eyelet,metal,0,1.164,0)
  for(const side of [-1,1]){
   const center=mesh(charm,jewel,ivory,0,0,side*.194)
   center.rotation.z=PI/4;center.scale.z=.55
  }

  const hookY=Math.max(28,radius*.42)
  cyl(parent,gold,0,hookY*.5,0,1.45,hookY,1.45,6)
  const bough=group(parent,0,hookY,0)
  bough.rotation.y=phi
  const stemLen=Math.max(95,branchIn+72)
  const stem=cyl(bough,0x1d3b24,0,stemLen*.09,-stemLen*.48,4.6,stemLen,8.5,6)
  stem.rotation.x=PI/2-.18
  for(let k=0;k<4;k++){
   const f=k/3.2,z=-14-f*Math.min(stemLen*.78,125),y=f*16
   const tuft=cyl(bough,k%2?0x183c24:0x274d2c,0,y,z,6+k*2,44+k*6,19+k*4,7)
   tuft.rotation.x=PI/2-.18
  }
  return charm
 }
}
