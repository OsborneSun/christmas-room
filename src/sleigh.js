// Decode and assemble the Blender-sculpted Santa Claus, Victorian sleigh, and articulated reindeer.
function mountSleigh(a,{win,sleighState}){
 const {T,group,mesh,tube,halo,basic,place,rgb}=a
 const sleigh=sleighState.sleigh
 function decode([verts,tris]){
  const bytes=asBytes(verts),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length)
  const count=bytes.length/12
  const positions=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3)
  const color=new T.Color()
  for(let k=0,i=0;k<bytes.length;k+=12,i+=3){
   positions[i]=view.getInt16(k,true)/32
   positions[i+1]=view.getInt16(k+2,true)/32
   positions[i+2]=view.getInt16(k+4,true)/32
   normals[i]=view.getInt8(k+6)/127
   normals[i+1]=view.getInt8(k+7)/127
   normals[i+2]=view.getInt8(k+8)/127
   color.setRGB(bytes[k+9]/255,bytes[k+10]/255,bytes[k+11]/255).convertSRGBToLinear().toArray(colors,i)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(positions,3))
  g.setAttribute('normal',new T.BufferAttribute(normals,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(tris).buffer),1))
  return g
 }
 const matSpec={
  velvet:{shininess:22,specular:0x4a1a1c},
  fur:{shininess:10,specular:0x2b2520},
  skin:{shininess:24,specular:0x442a22},
  gloss:{shininess:95,specular:0xd8d8e0},
  metal:{shininess:82,specular:0xffdf8e},
  hide:{shininess:18,specular:0x362214},
  antler:{shininess:36,specular:0x7a6544},
  nose_red:{shininess:90,specular:0xffb0a8,emissive:0xff2018,emissiveIntensity:.85}
 }
 const mats={}
 for(const [k,spec] of Object.entries(matSpec)){
  const m=new T.MeshPhongMaterial({
   vertexColors:true,
   shininess:spec.shininess,
   specular:rgb(spec.specular),
   emissive:rgb(spec.emissive||0x000000),
   emissiveIntensity:spec.emissiveIntensity||0
  })
  m.userData.finish=k==='metal'?'BRASS':'SLEIGH'
  mats[k]=m
 }
 const geos={}
 for(const [part,batches] of Object.entries(sleighGeometry)){
  geos[part]=Object.entries(batches).map(([matName,data])=>({mat:mats[matName]||mats.velvet,g:decode(data)}))
 }
 function addPart(parent,partName){
  for(const {g,mat} of geos[partName]){
   const o=mesh(parent,g,mat)
   o.receiveShadow=false
  }
 }

 // Sculpted sleigh body, gift sack, and Santa Claus
 addPart(sleigh,'sleigh_body')
 const wave=group(sleigh,-40,96,22)
 wave.name='santaWave'
 addPart(wave,'santa_wave_arm')
 sleighState.wave=wave

 // Dedicated warm storybook night-flight lights travelling with the sleigh
 const santaKey=place(sleigh,new T.PointLight(rgb(0xfff1dc),2.2,1750,1.25),60,260,520)
 const teamKey=place(sleigh,new T.PointLight(rgb(0xfff0d8),2.0,1750,1.25),560,240,500)
 const rimKey=place(sleigh,new T.PointLight(rgb(0x7be0ff),.75,1500,1.4),320,300,-340)
 sleighState.lights=[santaKey,teamKey,rimKey]

 // Three articulated sculpted reindeer (lead reindeer Rudolph has glowing nose + halo)
 const legSlots=[
  ['deer_leg_fl', 34,-10, 16, 1, 1],
  ['deer_leg_fr', 34,-10,-16,-1, 1],
  ['deer_leg_bl',-36,-10, 16, 1,-1],
  ['deer_leg_br',-36,-10,-16,-1,-1]
 ]
 for(let i=0;i<3;i++){
  const p=group(sleigh,275+215*i,14*i,0),legs=[]
  p.name='reindeer-'+i
  addPart(p,'reindeer_body')
  if(i===2){
   addPart(p,'rudolph_nose')
   halo(p,113,68,12,102,0xff4e2a,.95)
  }
  for(const [part,lx,ly,lz,k,j] of legSlots){
   const leg=group(p,lx,ly,lz)
   addPart(leg,part)
   legs.push({leg,k,j})
  }
  sleighState.deer.push({p,legs})
 }

 // Golden leather reins connecting Santa's left hand cleanly to all three reindeer collars
 const trim=basic(0xffd46d)
 for(const s of [1,-1]){
  const zOff=s>0?24:-22
  tube(sleigh,trim,[
   [74,73,s>0?25:15],
   [172,22,zOff],
   [318,38,zOff],
   [424,14,zOff],
   [533,52,zOff],
   [640,28,zOff],
   [748,66,zOff]
  ],2.3,56)
 }
}
