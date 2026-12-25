// Each Blender part is local to its pivot. Colours are painted on the mesh.
function winterFriends(api){
 const {T,S,bind,group,mesh,shade,tick,elapsed}=api
 const pieces={},mats={}
 const velvet=new T.MeshPhongMaterial({vertexColors:true,specular:0x0d0806,shininess:11})
 // Soft fleece grain in model space. No screen-space texture on the faces.
 velvet.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 fibrePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n fibrePos=position;')
  s.fragmentShader='varying vec3 fibrePos;\n'+s.fragmentShader.replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`
   // A softly combed nap follows the local part, including turning ears.
   vec3 fur=fibrePos;
   fur.x-=.28*fur.y*sin(.017*fur.x);
   fur.x+=2.7*sin(.031*fur.y+.009*fur.z);
   vec3 a=fract(floor(fur*vec3(.91,.22,.85))*.1031);
   a+=dot(a,a.yzx+33.33);
   float lint=fract((a.x+a.y)*a.z);
   float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);
   float fine=fract(sin(dot(floor(fibrePos*1.76),vec3(65.33,87.71,14.72)))*3893.51);
   float closeUp=1.-smoothstep(1250.,2300.,length(vViewPosition));
   outgoingLight*=1.+(.24*(lint-.5)+.12*(fine-.5))*closeUp;
   outgoingLight+=diffuseColor.rgb*(vec3(.12,.099,.088)+edge*vec3(.42,.31,.24));
   gl_FragColor = vec4( outgoingLight, diffuseColor.a );`)
 }
 Object.assign(mats,{
  velvet,
  thread:new T.MeshPhongMaterial({vertexColors:true,specular:0x080303,shininess:9}),
  glass:new T.MeshPhongMaterial({vertexColors:true,specular:0x2c160d,shininess:84}),
  metal:new T.MeshPhongMaterial({vertexColors:true,specular:0xeaa454,shininess:53}),
  spark:new T.MeshBasicMaterial({vertexColors:true})
 })
 for(const [name,part] of Object.entries(plushGeometry)){
  const node=pieces[name]=group(pieces[part.parent]||S,...part.center)
  node.name=name
  for(const [kind,[packed,indices]] of Object.entries(part.batches)){
   const bytes=asBytes(packed),buf=new DataView(bytes.buffer),num=bytes.length/12
   const pos=new Float32Array(3*num),nrm=new Float32Array(3*num),paint=new Float32Array(3*num)
   const color=new T.Color()
   for(let i=0;i<num;i++){
    for(let j=0;j<3;j++){
     pos[i*3+j]=buf.getInt16(12*i+2*j,true)/32
     nrm[i*3+j]=buf.getInt8(12*i+j+6)/127
    }
    color.setRGB(bytes[i*12+9]/255,bytes[i*12+10]/255,bytes[i*12+11]/255).convertSRGBToLinear().toArray(paint,3*i)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(pos,3))
   g.setAttribute('normal',new T.BufferAttribute(nrm,3))
   g.setAttribute('color',new T.BufferAttribute(paint,3))
   g.setIndex(new T.BufferAttribute(new Uint16Array(asBytes(indices).buffer),1))
   g.userData.plush=true
   const m=mesh(node,g,mats[kind]);m.castShadow=kind==='velvet';m.receiveShadow=kind==='velvet'
  }
 }
 const {kitten,catHead,catBody,catTail}=pieces
 bind(kitten,'cat','炉边橘猫',[95,297,133])
 kitten.position.set(273,10,542);kitten.scale.setScalar(.843);kitten.rotation.y=.09
 shade(273,542,1110,779)

 bind(catHead,'pet-head','摸摸头',[0,0,140])
 bind(catBody,'pet-body','摸摸身体',[0,80,100])
 bind(catTail,'pet-tail','摸摸尾巴',[-40,0,180])
 for(const o of kitten.children)if(o!==catHead&&o!==catBody&&o!==catTail&&o.isGroup)o.userData.hit='pet-body'

 function blink(part,amount){
  catHead.userData.aperture=amount
  for(const side of ['L','R']){
   const eye=pieces[part+'Eye'+side]
   eye.scale.y=Math.max(.008,amount);eye.visible=amount>.12
   pieces[part+'Lid'+side].visible=!eye.visible
  }
 }

 // The tail is a single loft ordered root to tip. Bend its free end only.
 const tailMesh=catTail.children[0],tailPos=tailMesh.geometry.attributes.position
 const rest=tailPos.array.slice()
 tailPos.setUsage(T.DynamicDrawUsage)
 tailMesh.geometry.computeBoundingSphere()
 tailMesh.geometry.boundingSphere.radius+=145
 let flexed=false
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const eyelids=(t,rate)=>smooth((Math.abs(Math.sin(t*rate))-.023)*12)
 catHead.userData.aperture=0
 catHead.userData.awake=0

 tick.push(t=>{
  const d=elapsed('cat',t),awake=smooth(elapsed('wake',t)*2.5)*smooth((4.7-d)*1.34)
  catHead.userData.awake=awake
  const response=(id,end)=>{
   const k=elapsed('pet-'+id,t)
   return smooth(k*2.9)*smooth((end-k)*1.7)
  }
  const head=response('head',2.68),body=response('body',3.22),tail=response('tail',2.66)
  const breath=reduced.matches?0:Math.sin(2.28*t),tilt=Math.sin(d*5.1),knead=Math.cos(d*7.2)
  catBody.scale.y=1+breath*.027+body*(.09+.031*knead)
  catHead.position.y=326+awake*48+breath*3+head*(9*tilt-17)-body*18+tail*7
  catHead.position.z=89+15*awake+body*21
  catHead.rotation.set(
   -.19-.042*awake-.16*head+.14*body,
   -.075+.19*head*tilt-tail*.81,
   -.12+awake*.18+head*.24*tilt+tail*.19+body*.047*knead
  )
  blink('catHead',smooth((awake-.18)*1.9)*eyelids(t,.83)*(1-smooth(head*1.65))*(1-.23*body))
  catTail.rotation.y=(reduced.matches?0:.013*Math.sin(t*1.85))+awake*.025*Math.sin(t*4)
  if(tail||flexed){
   flexed=tail>0
   for(let j=0;j<tailPos.count;j++){
    const q=smooth((j/(tailPos.count-1)-.52)/.48),swing=Math.sin(d*8.8-q*1.7)
    tailPos.setXYZ(j,rest[j*3]-tail*q*(40+25*swing),rest[j*3+1]+tail*q*(83+50*swing),rest[j*3+2]+tail*q*27)
   }
   tailPos.needsUpdate=true
   tailMesh.geometry.computeVertexNormals()
  }
  for(const i of [-1,1]){
   pieces['catEar'+i].rotation.z=i*((reduced.matches?0:.035*Math.sin(3*t))+awake*.14*Math.sin(16*d)*Math.exp(-Math.max(0,d-.5)*1.9))
   const paw=pieces['catPaw'+i],reach=body*(1+knead*i)*.5
   paw.rotation.x=-reach*.125
   paw.position.z=81+reach*35
   paw.position.y=233-body*3
  }
 })
 return pieces
}
